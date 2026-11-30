import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Box,
  Database,
  Edit3,
  Lock,
  Minus,
  Package,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { CATEGORIES, formatINR, getDiscountPercent, ORDER_STATUS_META } from '../data/catalog';
import {
  adjustProductStock,
  deleteProductInFirestore,
  fetchAllCustomersForAdmin,
  saveProductInFirestore,
  seedCatalogToFirestore,
  updateOrderStatusInFirestore,
} from '../services/firestoreService';
import { CategoryId, CustomerRecord, Order, OrderStatus, Product } from '../types';
import { ProductMedia } from './StudioArt';

type AdminTab = 'dashboard' | 'products' | 'orders' | 'customers';

interface AdminPanelViewProps {
  user: User | null;
  isAdmin: boolean;
  hasFirestoreCatalog: boolean;
  products: Product[];
  orders: Order[];
  onGoToAuth: () => void;
  onNotify: (msg: string) => void;
}

const STUDIO_PHOTO_OPTIONS = [
  { label: 'Sport Shoes', url: '/src/assets/images/product_sport_shoes_1796057025463.jpg' },
  { label: 'Smartwatch', url: '/src/assets/images/product_smartwatch_1796057026040.jpg' },
  { label: 'Headphones', url: '/src/assets/images/hero_headphones_1796057024835.jpg' },
  { label: 'Black T-Shirt', url: '/src/assets/images/product_black_tshirt_1796057025871.jpg' },
  { label: 'Women Dress', url: '/src/assets/images/product_women_dress_1796057027076.jpg' },
  { label: 'Denim Jeans', url: '/src/assets/images/product_denim_jeans_1796057026475.jpg' },
];

const ILLUSTRATION_OPTIONS: NonNullable<Product['illustrationKey']>[] = [
  'hoodie',
  'sofa',
  'lamp',
  'serum',
  'football',
  'racket',
  'book',
  'sneaker_blue',
  'sunglasses',
  'tote',
  'earbuds',
  'jacket',
];

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  user,
  isAdmin,
  hasFirestoreCatalog,
  products,
  orders,
  onGoToAuth,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [loadingCustomers, setLoadingCustomers] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [productSearch, setProductSearch] = useState('');
  const [productCatFilter, setProductCatFilter] = useState<CategoryId | 'all'>('all');
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | 'all'>('all');

  // Product Form Modal State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCreatingProduct, setIsCreatingProduct] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState<CategoryId>('fashion');
  const [formSubCategory, setFormSubCategory] = useState('Men');
  const [formPrice, setFormPrice] = useState('999');
  const [formOriginalPrice, setFormOriginalPrice] = useState('1499');
  const [formStock, setFormStock] = useState('25');
  const [formDescription, setFormDescription] = useState('');
  const [formVariants, setFormVariants] = useState('S, M, L, XL');
  const [formVariantLabel, setFormVariantLabel] = useState('Size');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formIllustrationKey, setFormIllustrationKey] =
    useState<NonNullable<Product['illustrationKey']>>('hoodie');
  const [formIsBestDeal, setFormIsBestDeal] = useState(true);
  const [savingProduct, setSavingProduct] = useState(false);

  useEffect(() => {
    if (!isAdmin || activeTab !== 'customers') return;
    let cancelled = false;
    setLoadingCustomers(true);
    fetchAllCustomersForAdmin()
      .then((list) => {
        if (!cancelled) setCustomers(list);
      })
      .finally(() => {
        if (!cancelled) setLoadingCustomers(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isAdmin, activeTab]);

  const dashboardStats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const revenue = validOrders.reduce((sum, o) => sum + o.total, 0);
    const avgOrder = validOrders.length > 0 ? Math.round(revenue / validOrders.length) : 0;
    const lowStockItems = products.filter((p) => p.stock <= 10);

    const categoryRevenue: Record<string, number> = {};
    for (const cat of CATEGORIES) {
      categoryRevenue[cat.id] = 0;
    }
    for (const order of validOrders) {
      for (const item of order.items) {
        const prod = products.find((p) => p.id === item.productId);
        const catId = prod?.category || 'fashion';
        categoryRevenue[catId] = (categoryRevenue[catId] || 0) + item.price * item.quantity;
      }
    }
    const maxCatRev = Math.max(1, ...Object.values(categoryRevenue));

    return {
      revenue,
      totalOrders: orders.length,
      avgOrder,
      lowStockItems,
      categoryRevenue,
      maxCatRev,
    };
  }, [orders, products]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (productCatFilter !== 'all' && p.category !== productCatFilter) return false;
      if (q && !`${p.title} ${p.subCategory} ${p.category}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [products, productSearch, productCatFilter]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'all') return orders;
    return orders.filter((o) => o.status === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  if (!user || !isAdmin) {
    return (
      <div className="max-w-lg mx-auto py-8">
        <div className="bg-white dark:bg-[#171524] rounded-3xl border border-[#E8E5F2] dark:border-[#28253A] p-8 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EDE9FE] dark:bg-violet-950/70 text-[#5B21B6] dark:text-violet-300 flex items-center justify-center">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="font-display text-xl font-bold text-[#141124] dark:text-white">
            Business Admin Access Required
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {user
              ? `Signed in as ${user.email}. Only authorized store administrators can manage catalog inventory, orders, and customers.`
              : 'Sign in with an authorized store administrator Google account to manage products, inventory, orders, and sales analytics.'}
          </p>
          <button
            type="button"
            onClick={onGoToAuth}
            className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm font-semibold cursor-pointer"
          >
            {user ? 'Switch Account' : 'Sign In as Admin'}
          </button>
        </div>
      </div>
    );
  }

  const openCreateModal = () => {
    setEditingProduct(null);
    setIsCreatingProduct(true);
    setFormTitle('');
    setFormCategory('fashion');
    setFormSubCategory('Men');
    setFormPrice('999');
    setFormOriginalPrice('1499');
    setFormStock('20');
    setFormDescription('');
    setFormVariants('S, M, L, XL');
    setFormVariantLabel('Size');
    setFormImageUrl('');
    setFormIllustrationKey('hoodie');
    setFormIsBestDeal(true);
  };

  const openEditModal = (p: Product) => {
    setIsCreatingProduct(false);
    setEditingProduct(p);
    setFormTitle(p.title);
    setFormCategory(p.category);
    setFormSubCategory(p.subCategory);
    setFormPrice(String(p.price));
    setFormOriginalPrice(String(p.originalPrice));
    setFormStock(String(p.stock));
    setFormDescription(p.description);
    setFormVariants((p.variants || []).join(', '));
    setFormVariantLabel(p.variantLabel || 'Option');
    setFormImageUrl(p.imageUrl || '');
    setFormIllustrationKey(p.illustrationKey || 'hoodie');
    setFormIsBestDeal(Boolean(p.isBestDeal));
  };

  const closeProductModal = () => {
    setEditingProduct(null);
    setIsCreatingProduct(false);
  };

  const ensureSeededThenRun = async (fn: () => Promise<void>) => {
    if (!hasFirestoreCatalog) {
      await seedCatalogToFirestore();
    }
    await fn();
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    setSavingProduct(true);
    try {
      const slug = formTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 48);
      const id = isCreatingProduct
        ? `${slug || 'item'}-${Date.now().toString(36)}`
        : editingProduct!.id;

      const parsedPrice = Math.max(0, Math.round(Number(formPrice) || 0));
      const parsedOrig = Math.max(parsedPrice, Math.round(Number(formOriginalPrice) || parsedPrice));
      const parsedStock = Math.max(0, Math.floor(Number(formStock) || 0));
      const variantsArr = formVariants
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean);

      await ensureSeededThenRun(async () => {
        await saveProductInFirestore(
          {
            id,
            title: formTitle.trim(),
            category: formCategory,
            subCategory: formSubCategory.trim() || 'General',
            price: parsedPrice,
            originalPrice: parsedOrig,
            stock: parsedStock,
            rating: editingProduct?.rating ?? 4.6,
            reviewCount: editingProduct?.reviewCount ?? 0,
            description: formDescription.trim() || 'ShopEase quality essential.',
            imageUrl: formImageUrl.trim() || undefined,
            illustrationKey: formImageUrl.trim() ? undefined : formIllustrationKey,
            variants: variantsArr.length > 0 ? variantsArr : undefined,
            variantLabel: formVariantLabel.trim() || undefined,
            isBestDeal: formIsBestDeal,
            inStock: parsedStock > 0,
          },
          isCreatingProduct
        );
      });

      onNotify(isCreatingProduct ? 'Product added to Firestore catalog' : 'Product updated');
      closeProductModal();
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    await ensureSeededThenRun(async () => {
      await deleteProductInFirestore(product.id);
    });
    onNotify(`Deleted ${product.title}`);
  };

  const handleQuickStockChange = async (product: Product, delta: number) => {
    const next = Math.max(0, product.stock + delta);
    await ensureSeededThenRun(async () => {
      await adjustProductStock(product, next);
    });
    onNotify(`${product.title} stock updated to ${next}`);
  };

  const handleSeedCatalog = async () => {
    setSeeding(true);
    try {
      await seedCatalogToFirestore();
      onNotify('Synced 18 catalog products to Firestore');
    } finally {
      setSeeding(false);
    }
  };

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    await updateOrderStatusInFirestore(orderId, status);
    onNotify(`Order updated to ${ORDER_STATUS_META[status].label}`);
  };

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Sales Dashboard', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'products', label: 'Products & Inventory', icon: <Box className="w-4 h-4" /> },
    { id: 'orders', label: 'Orders', icon: <Package className="w-4 h-4" /> },
    { id: 'customers', label: 'Customers', icon: <Users className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6">
      {/* Admin Top Workspace Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#5B21B6] dark:text-violet-300">
            ShopEase Business Console · {user.email}
          </p>
          <h2 className="font-display text-2xl font-bold text-[#141124] dark:text-white mt-0.5">
            Store Operations & Analytics
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!hasFirestoreCatalog && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedCatalog}
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <Database className="w-4 h-4" />
              <span>{seeding ? 'Syncing...' : 'Sync Catalog to Firestore'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#5B21B6] text-white'
                  : 'bg-white dark:bg-[#171524] text-slate-600 dark:text-slate-300 border border-[#E8E5F2] dark:border-[#28253A] hover:border-violet-300'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: SALES DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[#171524] rounded-2xl border border-[#E8E5F2] dark:border-[#28253A] p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Total Revenue
              </p>
              <p className="font-display text-2xl font-extrabold text-[#141124] dark:text-white mt-1.5 tabular-nums">
                {formatINR(dashboardStats.revenue)}
              </p>
            </div>
            <div className="bg-white dark:bg-[#171524] rounded-2xl border border-[#E8E5F2] dark:border-[#28253A] p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Total Orders
              </p>
              <p className="font-display text-2xl font-extrabold text-[#141124] dark:text-white mt-1.5 tabular-nums">
                {dashboardStats.totalOrders}
              </p>
            </div>
            <div className="bg-white dark:bg-[#171524] rounded-2xl border border-[#E8E5F2] dark:border-[#28253A] p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Avg Order Value
              </p>
              <p className="font-display text-2xl font-extrabold text-[#141124] dark:text-white mt-1.5 tabular-nums">
                {formatINR(dashboardStats.avgOrder)}
              </p>
            </div>
            <div className="bg-white dark:bg-[#171524] rounded-2xl border border-[#E8E5F2] dark:border-[#28253A] p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Low Stock Alerts
              </p>
              <p className="font-display text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1.5 tabular-nums">
                {dashboardStats.lowStockItems.length}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Category Sales Chart */}
            <div className="lg:col-span-7 bg-white dark:bg-[#171524] rounded-2xl border border-[#E8E5F2] dark:border-[#28253A] p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-[#141124] dark:text-white">
                Revenue by Category
              </h3>
              <div className="space-y-3">
                {CATEGORIES.map((cat) => {
                  const val = dashboardStats.categoryRevenue[cat.id] || 0;
                  const pct = Math.max(4, Math.round((val / dashboardStats.maxCatRev) * 100));
                  return (
                    <div key={cat.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {cat.name}
                        </span>
                        <span className="font-mono font-semibold text-[#141124] dark:text-white tabular-nums">
                          {formatINR(val)}
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#F3F1FA] dark:bg-[#232033] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#5B21B6] dark:bg-violet-500 transition-all duration-300"
                          style={{ width: `${val === 0 ? 0 : pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Low Stock Watchlist */}
            <div className="lg:col-span-5 bg-white dark:bg-[#171524] rounded-2xl border border-[#E8E5F2] dark:border-[#28253A] p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-[#141124] dark:text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>Low Stock Inventory (≤ 10)</span>
              </h3>

              {dashboardStats.lowStockItems.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  All products are well stocked.
                </p>
              ) : (
                <div className="divide-y divide-[#E8E5F2] dark:divide-[#28253A]">
                  {dashboardStats.lowStockItems.slice(0, 6).map((item) => (
                    <div
                      key={item.id}
                      className="py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#141124] dark:text-white truncate">
                          {item.title}
                        </p>
                        <p className="text-xs text-amber-600 dark:text-amber-400 tabular-nums">
                          {item.stock} units remaining
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleQuickStockChange(item, 10)}
                        className="px-3 py-1.5 rounded-lg bg-[#EDE9FE] dark:bg-violet-950/70 text-[#5B21B6] dark:text-violet-300 text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        +10 Restock
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCTS & INVENTORY */}
      {activeTab === 'products' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full h-10 pl-10 pr-4 rounded-xl bg-white dark:bg-[#171524] border border-[#E8E5F2] dark:border-[#28253A] text-sm focus:outline-none focus:border-[#5B21B6]"
              />
            </div>

            <select
              value={productCatFilter}
              onChange={(e) => setProductCatFilter(e.target.value as CategoryId | 'all')}
              aria-label="Filter inventory by category"
              className="h-10 px-3 rounded-xl bg-white dark:bg-[#171524] border border-[#E8E5F2] dark:border-[#28253A] text-sm font-medium"
            >
              <option value="all">All Categories ({products.length})</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white dark:bg-[#171524] rounded-2xl border border-[#E8E5F2] dark:border-[#28253A] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E8E5F2] dark:border-[#28253A] text-xs font-semibold text-slate-500 dark:text-slate-400 bg-[#F8F7FC] dark:bg-[#1F1C2E]">
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4 text-right">Price</th>
                    <th className="py-3 px-4 text-right">Discount</th>
                    <th className="py-3 px-4 text-center">Stock</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E5F2] dark:divide-[#28253A] text-sm">
                  {filteredProducts.map((p) => {
                    const disc = getDiscountPercent(p.price, p.originalPrice);
                    return (
                      <tr
                        key={p.id}
                        className="hover:bg-[#F8F7FC]/70 dark:hover:bg-[#1F1C2E]/60 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3 min-w-[200px]">
                            <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                              <ProductMedia
                                imageUrl={p.imageUrl}
                                illustrationKey={p.illustrationKey}
                                alt={p.title}
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-[#141124] dark:text-white truncate">
                                {p.title}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {p.subCategory}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 capitalize text-slate-600 dark:text-slate-300">
                          {p.category}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#141124] dark:text-white">
                          {formatINR(p.price)}
                        </td>
                        <td className="py-3 px-4 text-right tabular-nums text-emerald-600 dark:text-emerald-400 font-medium">
                          {disc > 0 ? `-${disc}%` : '—'}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleQuickStockChange(p, -1)}
                              aria-label={`Decrease stock for ${p.title}`}
                              className="w-7 h-7 rounded-lg border border-[#E8E5F2] dark:border-[#28253A] flex items-center justify-center hover:border-[#5B21B6] cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span
                              className={`min-w-[32px] text-center font-mono text-xs font-bold tabular-nums ${
                                p.stock === 0
                                  ? 'text-rose-600'
                                  : p.stock <= 10
                                    ? 'text-amber-600'
                                    : 'text-[#141124] dark:text-white'
                              }`}
                            >
                              {p.stock}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQuickStockChange(p, 1)}
                              aria-label={`Increase stock for ${p.title}`}
                              className="w-7 h-7 rounded-lg border border-[#E8E5F2] dark:border-[#28253A] flex items-center justify-center hover:border-[#5B21B6] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditModal(p)}
                              aria-label={`Edit ${p.title}`}
                              className="w-8 h-8 rounded-lg text-slate-600 hover:text-[#5B21B6] hover:bg-violet-50 dark:text-slate-300 dark:hover:bg-violet-950/40 flex items-center justify-center cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p)}
                              aria-label={`Delete ${p.title}`}
                              className="w-8 h-8 rounded-lg text-slate-600 hover:text-rose-600 hover:bg-rose-50 dark:text-slate-300 dark:hover:bg-rose-950/40 flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MANAGE ORDERS */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(['all', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setOrderStatusFilter(st)}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    orderStatusFilter === st
                      ? 'bg-[#5B21B6] text-white'
                      : 'bg-white dark:bg-[#171524] border border-[#E8E5F2] dark:border-[#28253A] text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {st === 'all' ? 'All Orders' : ORDER_STATUS_META[st].label}
                </button>
              )
            )}
          </div>

          {filteredOrders.length === 0 ? (
            <div className="bg-white dark:bg-[#171524] rounded-2xl border border-[#E8E5F2] dark:border-[#28253A] p-8 text-center">
              <ShoppingBag className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                No orders match this status filter yet.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white dark:bg-[#171524] rounded-2xl border border-[#E8E5F2] dark:border-[#28253A] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-[#5B21B6] dark:text-violet-300">
                        #{order.orderNumber}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="font-semibold text-[#141124] dark:text-white">
                        {order.customerName}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-500">{order.createdAt}</span>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 truncate">
                      {order.items.map((i) => `${i.title} × ${i.quantity}`).join(', ')}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {order.address.city}, {order.address.state} · {order.paymentLabel} · Ref:{' '}
                      <span className="font-mono">{order.paymentReference}</span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-4 shrink-0">
                    <span className="font-display text-lg font-bold text-[#141124] dark:text-white tabular-nums">
                      {formatINR(order.total)}
                    </span>
                    <select
                      value={order.status}
                      onChange={(e) =>
                        handleOrderStatusChange(order.id, e.target.value as OrderStatus)
                      }
                      aria-label={`Update status for order ${order.orderNumber}`}
                      className="h-10 px-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-xs font-semibold text-[#141124] dark:text-white cursor-pointer"
                    >
                      <option value="confirmed">Confirmed</option>
                      <option value="packed">Packed</option>
                      <option value="shipped">Shipped</option>
                      <option value="out_for_delivery">Out for Delivery</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: MANAGE CUSTOMERS */}
      {activeTab === 'customers' && (
        <div className="bg-white dark:bg-[#171524] rounded-2xl border border-[#E8E5F2] dark:border-[#28253A] overflow-hidden">
          {loadingCustomers ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Loading customer directory...
            </div>
          ) : customers.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No registered customers yet. Customers appear here automatically after signing in.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E8E5F2] dark:border-[#28253A] text-xs font-semibold text-slate-500 dark:text-slate-400 bg-[#F8F7FC] dark:bg-[#1F1C2E]">
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4 text-right">Orders</th>
                    <th className="py-3 px-4 text-right">Total Spent</th>
                    <th className="py-3 px-4 text-right">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E5F2] dark:divide-[#28253A] text-sm">
                  {customers.map((c) => (
                    <tr key={c.uid}>
                      <td className="py-3 px-4 font-semibold text-[#141124] dark:text-white">
                        {c.displayName}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{c.email}</td>
                      <td className="py-3 px-4 text-right tabular-nums">{c.ordersCount}</td>
                      <td className="py-3 px-4 text-right font-semibold tabular-nums">
                        {formatINR(c.totalSpent)}
                      </td>
                      <td className="py-3 px-4 text-right text-xs text-slate-500 tabular-nums">
                        {c.joinedAt}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ADD / EDIT PRODUCT MODAL */}
      {(isCreatingProduct || editingProduct) && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-[#171524] rounded-3xl border border-[#E8E5F2] dark:border-[#28253A] max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#141124] dark:text-white">
                {isCreatingProduct ? 'Add New Product' : `Edit ${editingProduct?.title}`}
              </h3>
              <button
                type="button"
                onClick={closeProductModal}
                aria-label="Close product modal"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Product Title</label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g. Trail Running Sneakers"
                    className="w-full h-10 px-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as CategoryId)}
                    className="w-full h-10 px-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Sub-Category</label>
                  <input
                    type="text"
                    required
                    value={formSubCategory}
                    onChange={(e) => setFormSubCategory(e.target.value)}
                    placeholder="e.g. Men, Audio, Skincare"
                    className="w-full h-10 px-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Sale Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Original Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formOriginalPrice}
                    onChange={(e) => setFormOriginalPrice(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Variant Label</label>
                  <input
                    type="text"
                    value={formVariantLabel}
                    onChange={(e) => setFormVariantLabel(e.target.value)}
                    placeholder="Size / Color"
                    className="w-full h-10 px-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">
                    Variants (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={formVariants}
                    onChange={(e) => setFormVariants(e.target.value)}
                    placeholder="S, M, L, XL"
                    className="w-full h-10 px-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="Product specifications and materials..."
                    className="w-full p-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-sm"
                  />
                </div>

                <div className="sm:col-span-2 space-y-2">
                  <label className="block text-xs font-semibold">
                    Studio Visual (Select Photo, Illustration, or Custom URL)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {STUDIO_PHOTO_OPTIONS.map((opt) => (
                      <button
                        key={opt.url}
                        type="button"
                        onClick={() => setFormImageUrl(opt.url)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer ${
                          formImageUrl === opt.url
                            ? 'bg-[#5B21B6] text-white border-[#5B21B6]'
                            : 'bg-[#F8F7FC] dark:bg-[#1F1C2E] border-[#E8E5F2] dark:border-[#28253A]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                    placeholder="Optional image URL (leave blank to use Studio Illustration below)"
                    className="w-full h-10 px-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-xs"
                  />
                  {!formImageUrl.trim() && (
                    <select
                      value={formIllustrationKey}
                      onChange={(e) =>
                        setFormIllustrationKey(
                          e.target.value as NonNullable<Product['illustrationKey']>
                        )
                      }
                      className="w-full h-10 px-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-xs capitalize"
                    >
                      {ILLUSTRATION_OPTIONS.map((key) => (
                        <option key={key} value={key}>
                          Studio Illustration: {key.replace('_', ' ')}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <label className="sm:col-span-2 flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formIsBestDeal}
                    onChange={(e) => setFormIsBestDeal(e.target.checked)}
                    className="rounded accent-[#5B21B6]"
                  />
                  <span>Feature in Best Deals on Home page</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeProductModal}
                  className="min-h-[42px] px-4 py-2 rounded-xl border border-[#E8E5F2] dark:border-[#28253A] text-sm font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {savingProduct ? 'Saving...' : isCreatingProduct ? 'Create Product' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
