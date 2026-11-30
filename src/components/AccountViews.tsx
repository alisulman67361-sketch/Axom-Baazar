import React from 'react';
import {
  ChevronRight,
  Heart,
  LogIn,
  LogOut,
  MapPin,
  Moon,
  Package,
  ShieldCheck,
  ShoppingCart,
  Sun,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { formatINR } from '../data/catalog';
import { Address, Order, Product } from '../types';
import { ProductMedia } from './StudioArt';

interface WishlistViewProps {
  products: Product[];
  wishlistIds: string[];
  onSelectProduct: (product: Product) => void;
  onMoveToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onBrowseDeals: () => void;
}

export const WishlistView: React.FC<WishlistViewProps> = ({
  products,
  wishlistIds,
  onSelectProduct,
  onMoveToCart,
  onToggleWishlist,
  onBrowseDeals,
}) => {
  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  if (savedProducts.length === 0) {
    return (
      <div className="max-w-lg mx-auto bg-white dark:bg-[#171524] rounded-3xl border border-[#E8E5F2] dark:border-[#28253A] p-8 sm:p-12 text-center">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-50 dark:bg-rose-950/40 flex items-center justify-center text-rose-500 mb-4">
          <Heart className="w-8 h-8" />
        </div>
        <h2 className="font-display text-xl font-bold text-[#141124] dark:text-white">
          Your wishlist is empty
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
          Tap the heart icon on any product to save favorites for later.
        </p>
        <button
          type="button"
          onClick={onBrowseDeals}
          className="mt-6 min-h-[44px] px-6 py-2.5 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm font-semibold cursor-pointer"
        >
          Discover Products
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="hidden md:block">
        <h2 className="font-display text-2xl font-bold text-[#141124] dark:text-white">
          Saved Wishlist
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
          {savedProducts.length} saved {savedProducts.length === 1 ? 'item' : 'items'}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {savedProducts.map((product) => (
          <div
            key={product.id}
            className="bg-white dark:bg-[#171524] rounded-2xl border border-[#E8E5F2] dark:border-[#28253A] overflow-hidden flex flex-col"
          >
            <button
              type="button"
              onClick={() => onSelectProduct(product)}
              className="aspect-[4/3] bg-[#F5F4F8] dark:bg-[#1F1C2E] overflow-hidden cursor-pointer"
            >
              <ProductMedia
                imageUrl={product.imageUrl}
                illustrationKey={product.illustrationKey}
                alt={product.title}
              />
            </button>

            <div className="p-4 flex flex-col flex-1 justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                  {product.category} · {product.subCategory}
                </p>
                <h3 className="font-display text-base font-semibold text-[#141124] dark:text-white mt-0.5">
                  {product.title}
                </h3>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="font-display text-base font-bold text-[#141124] dark:text-white tabular-nums">
                    {formatINR(product.price)}
                  </span>
                  {product.originalPrice > product.price && (
                    <span className="text-xs text-slate-400 line-through tabular-nums">
                      {formatINR(product.originalPrice)}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => onMoveToCart(product)}
                  className="flex-1 min-h-[40px] px-3 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] disabled:opacity-40 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>{product.stock <= 0 ? 'Out of Stock' : 'Move to Cart'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label={`Remove ${product.title} from wishlist`}
                  className="w-10 h-10 rounded-xl border border-[#E8E5F2] dark:border-[#28253A] text-slate-500 hover:text-rose-600 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface ProfileViewProps {
  user: User | null;
  isAdmin: boolean;
  orders: Order[];
  addresses: Address[];
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onTrackOrder: (orderId: string) => void;
  onGoToAuth: () => void;
  onGoToAdmin: () => void;
  onSignOut: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  isAdmin,
  orders,
  addresses,
  darkMode,
  onToggleDarkMode,
  onTrackOrder,
  onGoToAuth,
  onGoToAdmin,
  onSignOut,
}) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* User Summary Card */}
      <div className="bg-white dark:bg-[#171524] rounded-3xl border border-[#E8E5F2] dark:border-[#28253A] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || 'Profile avatar'}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-[#E8E5F2] dark:border-[#28253A]"
            />
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-[#EDE9FE] dark:bg-violet-950/70 text-[#5B21B6] dark:text-violet-300 flex items-center justify-center shrink-0">
              <UserIcon className="w-7 h-7" />
            </div>
          )}
          <div>
            <h2 className="font-display text-xl font-bold text-[#141124] dark:text-white">
              {user ? user.displayName || 'ShopEase Member' : 'Guest Shopper'}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {user ? user.email : 'Sign in to sync orders, addresses, and reviews'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-[#E8E5F2] dark:border-[#28253A] bg-[#F8F7FC] dark:bg-[#1F1C2E] text-sm font-medium text-[#141124] dark:text-white cursor-pointer hover:border-violet-400 transition-colors"
          >
            {darkMode ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-[#5B21B6]" />
                <span>Dark Mode</span>
              </>
            )}
          </button>

          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-[#E8E5F2] dark:border-[#28253A] text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-rose-600 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoToAuth}
              className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm font-semibold cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In / Register</span>
            </button>
          )}
        </div>
      </div>

      {/* Business / Admin Panel Entry */}
      <div className="bg-white dark:bg-[#171524] rounded-3xl border border-[#E8E5F2] dark:border-[#28253A] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#EDE9FE] dark:bg-violet-950/70 text-[#5B21B6] dark:text-violet-300 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-[#141124] dark:text-white">
              Business & Admin Console
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {isAdmin
                ? 'Admin access verified · Manage products, inventory, orders, and sales metrics.'
                : 'Manage store catalog, stock levels, customer orders, and revenue analytics.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onGoToAdmin}
          className="min-h-[42px] px-5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm font-semibold whitespace-nowrap self-start sm:self-auto cursor-pointer"
        >
          Open Admin Panel
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Orders History */}
        <div className="md:col-span-7 bg-white dark:bg-[#171524] rounded-3xl border border-[#E8E5F2] dark:border-[#28253A] p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-[#141124] dark:text-white flex items-center gap-2">
            <Package className="w-4 h-4 text-[#5B21B6] dark:text-violet-400" />
            <span>Your Orders ({orders.length})</span>
          </h3>

          {orders.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No orders placed yet.
            </p>
          ) : (
            <div className="divide-y divide-[#E8E5F2] dark:divide-[#28253A]">
              {orders.map((order) => (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => onTrackOrder(order.id)}
                  className="w-full py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3 text-left hover:opacity-85 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#141124] dark:text-white">
                      Order #{order.orderNumber}{' '}
                      <span className="font-normal text-slate-500 dark:text-slate-400">
                        · {order.statusLabel}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {order.items.map((i) => i.title).join(', ')}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm font-bold text-[#141124] dark:text-white tabular-nums">
                      {formatINR(order.total)}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Saved Addresses */}
        <div className="md:col-span-5 bg-white dark:bg-[#171524] rounded-3xl border border-[#E8E5F2] dark:border-[#28253A] p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-[#141124] dark:text-white flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#5B21B6] dark:text-violet-400" />
            <span>Saved Addresses</span>
          </h3>

          <div className="space-y-3">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="p-3.5 rounded-2xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A]"
              >
                <p className="text-xs font-semibold text-[#5B21B6] dark:text-violet-300">
                  {addr.label} · {addr.name}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  {addr.street}, {addr.city}, {addr.state} - {addr.pincode}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
