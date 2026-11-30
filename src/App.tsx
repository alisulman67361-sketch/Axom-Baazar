import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { Check } from 'lucide-react';
import {
  CATEGORIES,
  INITIAL_ADDRESSES,
  INITIAL_ORDERS,
  PRODUCTS as DEFAULT_PRODUCTS,
} from './data/catalog';
import { auth, testConnection } from './firebase';
import {
  checkIsAdminUser,
  createOrderInFirestore,
  ensureUserProfile,
  saveUserPrivateState,
  seedCatalogToFirestore,
  subscribeProducts,
  subscribeUserOrders,
} from './services/firestoreService';
import {
  Address,
  CartItem,
  CategoryId,
  Order,
  PaymentMethodId,
  Product,
  ViewName,
} from './types';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { CategoriesGridView, CatalogView } from './components/CatalogView';
import { ProductDetailView } from './components/ProductDetailView';
import { CartView } from './components/CartView';
import { CheckoutView } from './components/CheckoutView';
import { OrderPlacedView, OrderTrackingView } from './components/OrderStatusView';
import { ProfileView, WishlistView } from './components/AccountViews';
import { AuthView } from './components/AuthView';
import { AdminPanelView } from './components/AdminPanelView';

const STORAGE_KEYS = {
  cart: 'shopease_cart_v1',
  wishlist: 'shopease_wishlist_v1',
  addresses: 'shopease_addresses_v1',
  dark: 'shopease_dark_v1',
};

const DEFAULT_CART: CartItem[] = [
  { productId: 'sport-shoes', quantity: 1, selectedVariant: 'UK 8' },
  { productId: 'women-dress', quantity: 1, selectedVariant: 'M' },
];

const DEFAULT_WISHLIST: string[] = ['smartwatch-pro', 'studio-headphones'];

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [viewHistory, setViewHistory] = useState<ViewName[]>(['home']);
  const currentView = viewHistory[viewHistory.length - 1];

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [dbOrders, setDbOrders] = useState<Order[]>([]);
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null);

  const [activeCategory, setActiveCategory] = useState<CategoryId | 'all'>('all');
  const [activeSubFilter, setActiveSubFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProductId, setSelectedProductId] = useState<string>('sport-shoes');

  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.cart, DEFAULT_CART)
  );
  const [promoApplied, setPromoApplied] = useState<boolean>(true);
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.wishlist, DEFAULT_WISHLIST)
  );
  const [addresses, setAddresses] = useState<Address[]>(() =>
    readStorage<Address[]>(STORAGE_KEYS.addresses, INITIAL_ADDRESSES)
  );
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    INITIAL_ADDRESSES[0].id
  );
  const [activeOrderId, setActiveOrderId] = useState<string>(INITIAL_ORDERS[0].id);

  const [darkMode, setDarkMode] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.dark, false)
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Boot Firestore connection check & public catalog listener
  useEffect(() => {
    testConnection();
    const unsubProducts = subscribeProducts((list) => {
      setDbProducts(list);
    });
    return () => unsubProducts();
  }, []);

  // Auth state listener & user profile hydration
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const adminFlag = await checkIsAdminUser(nextUser);
        setIsAdmin(adminFlag);
        const profile = await ensureUserProfile(nextUser);
        if (profile.addresses.length > 0) {
          setAddresses(profile.addresses);
          setSelectedAddressId(profile.addresses[0].id);
        }
        if (profile.wishlistIds.length > 0) {
          setWishlistIds(profile.wishlistIds);
        }
      } else {
        setIsAdmin(false);
        setDbOrders([]);
      }
      setAuthReady(true);
    });
    return () => unsubAuth();
  }, []);

  // Auto-seed catalog once when verified Admin connects to empty Firestore catalog
  useEffect(() => {
    if (authReady && isAdmin && dbProducts.length === 0) {
      seedCatalogToFirestore().catch(() => {
        // Error surfaced by ErrorBoundary if unexpected
      });
    }
  }, [authReady, isAdmin, dbProducts.length]);

  // Subscribe to orders only when authReady & user is signed in
  useEffect(() => {
    if (!authReady || !user) return;
    const unsubOrders = subscribeUserOrders(user.uid, isAdmin, (list) => {
      setDbOrders(list);
    });
    return () => unsubOrders();
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.addresses, JSON.stringify(addresses));
    } catch {
      // Ignore storage quota errors
    }
  }, [addresses]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.dark, JSON.stringify(darkMode));
    } catch {
      // Ignore storage quota errors
    }
  }, [darkMode]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2400);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const products = dbProducts.length > 0 ? dbProducts : DEFAULT_PRODUCTS;
  const orders = user ? dbOrders : INITIAL_ORDERS;

  const navigate = (nextView: ViewName) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setViewHistory((prev) => {
      if (nextView === 'home') return ['home'];
      if (prev[prev.length - 1] === nextView) return prev;
      return [...prev.slice(-8), nextView];
    });
  };

  const handleBack = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setViewHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : ['home']));
  };

  const handleTopNav = (view: ViewName) => {
    if (view === 'catalog') {
      setActiveCategory('all');
      setActiveSubFilter('All');
      setSearchQuery('');
    }
    navigate(view);
  };

  const handleSelectCategory = (categoryId: CategoryId) => {
    setActiveCategory(categoryId);
    setActiveSubFilter('All');
    setSearchQuery('');
    navigate('catalog');
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProductId(product.id);
    navigate('product');
  };

  const handleAddToCart = (
    product: Product,
    quantity = 1,
    selectedVariant?: string
  ) => {
    if (product.stock <= 0) {
      showToast(`${product.title} is currently out of stock`);
      return;
    }
    const variant = selectedVariant ?? product.variants?.[0];
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.productId === product.id &&
          (item.selectedVariant || '') === (variant || '')
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: Math.min(product.stock, Math.min(10, updated[idx].quantity + quantity)),
        };
        return updated;
      }
      return [
        ...prev,
        {
          productId: product.id,
          quantity: Math.min(product.stock, quantity),
          selectedVariant: variant,
        },
      ];
    });
    showToast(`Added ${product.title} to cart`);
  };

  const handleUpdateCartQuantity = (
    productId: string,
    selectedVariant: string | undefined,
    delta: number
  ) => {
    const product = products.find((p) => p.id === productId);
    const maxAllowed = product ? Math.max(1, product.stock) : 10;
    setCart((prev) =>
      prev
        .map((item) => {
          if (
            item.productId === productId &&
            (item.selectedVariant || '') === (selectedVariant || '')
          ) {
            return { ...item, quantity: Math.min(maxAllowed, item.quantity + delta) };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (
    productId: string,
    selectedVariant: string | undefined
  ) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(
            item.productId === productId &&
            (item.selectedVariant || '') === (selectedVariant || '')
          )
      )
    );
    showToast('Removed item from cart');
  };

  const handleClearCart = () => {
    if (cart.length === 0) return;
    setCart([]);
    showToast('Cart cleared');
  };

  const handleToggleWishlist = (productId: string) => {
    const exists = wishlistIds.includes(productId);
    const nextWishlist = exists
      ? wishlistIds.filter((id) => id !== productId)
      : [...wishlistIds, productId];
    setWishlistIds(nextWishlist);
    const product = products.find((p) => p.id === productId);
    if (product) {
      showToast(
        exists
          ? `Removed ${product.title} from wishlist`
          : `Saved ${product.title} to wishlist`
      );
    }
    if (user) {
      saveUserPrivateState(
        user.uid,
        user.email || 'user@shopease.in',
        addresses,
        nextWishlist
      );
    }
  };

  const handleAddAddress = (addressData: Omit<Address, 'id'>) => {
    const newId = `addr-${Date.now()}`;
    const nextAddresses = [...addresses, { ...addressData, id: newId }];
    setAddresses(nextAddresses);
    showToast('Delivery address saved');
    if (user) {
      saveUserPrivateState(
        user.uid,
        user.email || 'user@shopease.in',
        nextAddresses,
        wishlistIds
      );
    }
    return newId;
  };

  const handlePlaceOrder = async (
    paymentMethod: PaymentMethodId,
    paymentLabel: string,
    paymentReference: string
  ) => {
    if (!user) {
      navigate('auth');
      return;
    }

    const address =
      addresses.find((a) => a.id === selectedAddressId) || addresses[0];
    const snapshotItems = cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return {
          productId: product.id,
          title: product.title,
          price: product.price,
          quantity: item.quantity,
          selectedVariant: item.selectedVariant,
          imageUrl: product.imageUrl,
          illustrationKey: product.illustrationKey,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (snapshotItems.length === 0) return;

    const subtotal = snapshotItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const discount = promoApplied && subtotal >= 1000 ? 300 : 0;
    const deliveryFee = subtotal >= 999 ? 0 : 79;
    const total = Math.max(0, subtotal - discount + deliveryFee);

    const created = await createOrderInFirestore(
      user,
      {
        orderNumber: `SE-${Math.floor(10000 + Math.random() * 90000)}`,
        customerName: address.name,
        status: 'confirmed',
        statusStep: 0,
        statusLabel: 'Confirmed',
        estimatedDelivery: 'Arriving in 3–4 days',
        address,
        paymentMethod,
        paymentStatus: paymentMethod === 'cod' ? 'pending_cod' : 'paid',
        paymentLabel,
        paymentReference,
        subtotal,
        discount,
        deliveryFee,
        total,
        items: snapshotItems,
      },
      dbProducts
    );

    setLastPlacedOrder(created);
    setActiveOrderId(created.id);
    setCart([]);
    navigate('order-placed');
  };

  const handleSignOut = async () => {
    await signOut(auth);
    showToast('Signed out of ShopEase');
    navigate('home');
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const selectedProduct =
    products.find((p) => p.id === selectedProductId) || products[0];
  const activeOrder =
    orders.find((o) => o.id === activeOrderId) ||
    lastPlacedOrder ||
    orders[0] ||
    INITIAL_ORDERS[0];

  const pageTitle = useMemo(() => {
    switch (currentView) {
      case 'home':
        return 'ShopEase';
      case 'categories':
        return 'Categories';
      case 'catalog': {
        const cat = CATEGORIES.find((c) => c.id === activeCategory);
        return cat ? cat.name : 'Best Deals';
      }
      case 'product':
        return selectedProduct.title;
      case 'cart':
        return 'My Cart';
      case 'checkout':
        return 'Checkout';
      case 'order-placed':
        return 'Confirmation';
      case 'order-tracking':
        return `Order #${activeOrder.orderNumber}`;
      case 'wishlist':
        return 'Wishlist';
      case 'profile':
        return 'Profile';
      case 'auth':
        return 'Account';
      case 'admin':
        return 'Admin Console';
    }
  }, [currentView, activeCategory, selectedProduct, activeOrder]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7FC] dark:bg-[#0E0D15] text-[#141124] dark:text-[#F4F3FA]">
      <Navbar
        currentView={currentView}
        pageTitle={pageTitle}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        canGoBack={viewHistory.length > 1 && currentView !== 'home'}
        onNavigate={handleTopNav}
        onBack={handleBack}
        onOpenSearch={() => {
          setActiveCategory('all');
          setActiveSubFilter('All');
          navigate('catalog');
        }}
        onClearCart={currentView === 'cart' ? handleClearCart : undefined}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-24 md:pb-14">
        {currentView === 'home' && (
          <HomeView
            products={products}
            wishlistIds={wishlistIds}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSearchSubmit={(q) => {
              setSearchQuery(q);
              setActiveCategory('all');
              setActiveSubFilter('All');
              navigate('catalog');
            }}
            onSelectCategory={handleSelectCategory}
            onSeeAllCategories={() => navigate('categories')}
            onSeeAllDeals={() => {
              setActiveCategory('all');
              setActiveSubFilter('All');
              setSearchQuery('');
              navigate('catalog');
            }}
            onSelectProduct={handleSelectProduct}
            onToggleWishlist={handleToggleWishlist}
            onQuickAdd={(product) => handleAddToCart(product, 1)}
          />
        )}

        {currentView === 'categories' && (
          <CategoriesGridView
            products={products}
            onSelectCategory={handleSelectCategory}
          />
        )}

        {currentView === 'catalog' && (
          <CatalogView
            products={products}
            activeCategory={activeCategory}
            activeSubFilter={activeSubFilter}
            searchQuery={searchQuery}
            wishlistIds={wishlistIds}
            onCategoryChange={setActiveCategory}
            onSubFilterChange={setActiveSubFilter}
            onSearchChange={setSearchQuery}
            onSelectProduct={handleSelectProduct}
            onToggleWishlist={handleToggleWishlist}
            onQuickAdd={(product) => handleAddToCart(product, 1)}
          />
        )}

        {currentView === 'product' && (
          <ProductDetailView
            key={selectedProduct.id}
            product={selectedProduct}
            user={user}
            hasFirestoreCatalog={dbProducts.length > 0}
            isWishlisted={wishlistIds.includes(selectedProduct.id)}
            onBack={handleBack}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
            onGoToAuth={() => navigate('auth')}
            onNotify={showToast}
          />
        )}

        {currentView === 'cart' && (
          <CartView
            items={cart}
            products={products}
            promoApplied={promoApplied}
            onTogglePromo={setPromoApplied}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveCartItem}
            onClearCart={handleClearCart}
            onSelectProduct={handleSelectProduct}
            onProceedToCheckout={() => navigate('checkout')}
            onBrowseDeals={() => {
              setActiveCategory('all');
              setActiveSubFilter('All');
              navigate('catalog');
            }}
          />
        )}

        {currentView === 'checkout' && (
          <CheckoutView
            user={user}
            items={cart}
            products={products}
            promoApplied={promoApplied}
            addresses={addresses}
            selectedAddressId={selectedAddressId}
            onSelectAddress={setSelectedAddressId}
            onAddAddress={handleAddAddress}
            onGoToAuth={() => navigate('auth')}
            onPlaceOrder={handlePlaceOrder}
          />
        )}

        {currentView === 'order-placed' && activeOrder && (
          <OrderPlacedView
            order={activeOrder}
            onTrackOrder={(orderId) => {
              setActiveOrderId(orderId);
              navigate('order-tracking');
            }}
            onContinueShopping={() => navigate('home')}
          />
        )}

        {currentView === 'order-tracking' && activeOrder && (
          <OrderTrackingView
            order={activeOrder}
            onContinueShopping={() => navigate('home')}
          />
        )}

        {currentView === 'wishlist' && (
          <WishlistView
            products={products}
            wishlistIds={wishlistIds}
            onSelectProduct={handleSelectProduct}
            onMoveToCart={(product) => {
              handleAddToCart(product, 1);
              handleToggleWishlist(product.id);
            }}
            onToggleWishlist={handleToggleWishlist}
            onBrowseDeals={() => {
              setActiveCategory('all');
              setActiveSubFilter('All');
              navigate('catalog');
            }}
          />
        )}

        {currentView === 'profile' && (
          <ProfileView
            user={user}
            isAdmin={isAdmin}
            orders={orders}
            addresses={addresses}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((d) => !d)}
            onTrackOrder={(orderId) => {
              setActiveOrderId(orderId);
              navigate('order-tracking');
            }}
            onGoToAuth={() => navigate('auth')}
            onGoToAdmin={() => navigate('admin')}
            onSignOut={handleSignOut}
          />
        )}

        {currentView === 'auth' && (
          <AuthView
            onSuccess={() => {
              showToast('Signed in to ShopEase');
              handleBack();
            }}
            onContinueAsGuest={() => navigate('home')}
          />
        )}

        {currentView === 'admin' && (
          <AdminPanelView
            user={user}
            isAdmin={isAdmin}
            hasFirestoreCatalog={dbProducts.length > 0}
            products={products}
            orders={orders}
            onGoToAuth={() => navigate('auth')}
            onNotify={showToast}
          />
        )}
      </main>

      {/* Quiet Desktop Footer */}
      <footer className="hidden md:block border-t border-[#E8E5F2] dark:border-[#28253A] bg-white dark:bg-[#13111C]">
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} ShopEase · Shop Smart. Live Better.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => navigate('categories')}
              className="hover:text-[#5B21B6] dark:hover:text-violet-300 cursor-pointer"
            >
              Categories
            </button>
            <button
              type="button"
              onClick={() => handleTopNav('catalog')}
              className="hover:text-[#5B21B6] dark:hover:text-violet-300 cursor-pointer"
            >
              Best Deals
            </button>
            <button
              type="button"
              onClick={() => navigate('cart')}
              className="hover:text-[#5B21B6] dark:hover:text-violet-300 cursor-pointer"
            >
              My Cart
            </button>
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="hover:text-[#5B21B6] dark:hover:text-violet-300 cursor-pointer"
            >
              Admin Console
            </button>
          </div>
        </div>
      </footer>

      {/* Non-intrusive Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 bg-[#141124] dark:bg-white text-white dark:text-[#141124] px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 text-xs sm:text-sm font-medium"
        >
          <Check className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
