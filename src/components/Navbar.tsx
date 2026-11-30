import React from 'react';
import {
  ArrowLeft,
  Grid2x2,
  Heart,
  Home,
  Search,
  ShoppingCart,
  Trash2,
  User,
} from 'lucide-react';
import { ViewName } from '../types';
import { ShopEaseLogo } from './StudioArt';

interface NavbarProps {
  currentView: ViewName;
  pageTitle: string;
  cartCount: number;
  wishlistCount: number;
  canGoBack: boolean;
  onNavigate: (view: ViewName) => void;
  onBack: () => void;
  onOpenSearch: () => void;
  onClearCart?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  pageTitle,
  cartCount,
  wishlistCount,
  canGoBack,
  onNavigate,
  onBack,
  onOpenSearch,
  onClearCart,
}) => {
  const desktopNavItems: { label: string; view: ViewName }[] = [
    { label: 'Home', view: 'home' },
    { label: 'Categories', view: 'categories' },
    { label: 'Wishlist', view: 'wishlist' },
    { label: 'Admin', view: 'admin' },
    { label: 'Account', view: 'profile' },
  ];

  const mobileTabs: { label: string; view: ViewName; icon: React.ReactNode; badge?: number }[] = [
    { label: 'Home', view: 'home', icon: <Home className="w-5 h-5" /> },
    { label: 'Categories', view: 'categories', icon: <Grid2x2 className="w-5 h-5" /> },
    {
      label: 'Cart',
      view: 'cart',
      icon: <ShoppingCart className="w-5 h-5" />,
      badge: cartCount,
    },
    {
      label: 'Wishlist',
      view: 'wishlist',
      icon: <Heart className="w-5 h-5" />,
      badge: wishlistCount,
    },
    { label: 'Profile', view: 'profile', icon: <User className="w-5 h-5" /> },
  ];

  const isNavActive = (view: ViewName) => {
    if (view === 'profile' && currentView === 'auth') return true;
    return currentView === view;
  };

  return (
    <>
      {/* Desktop Top Bar — Strict 3-Zone Contract */}
      <header className="hidden md:block sticky top-0 z-40 bg-white/95 dark:bg-[#13111C]/95 backdrop-blur-md border-b border-[#E8E5F2] dark:border-[#28253A]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-600 rounded-lg cursor-pointer"
          >
            <ShopEaseLogo size="sm" />
            <span className="font-display text-xl font-bold tracking-tight text-[#141124] dark:text-white">
              ShopEase
            </span>
          </button>

          {/* Zone 2: 5 Concise Single-Line Nav Links */}
          <nav aria-label="Primary navigation" className="flex items-center gap-7">
            {desktopNavItems.map((item) => {
              const active = isNavActive(item.view);
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => onNavigate(item.view)}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-600 rounded ${
                    active
                      ? 'text-[#5B21B6] dark:text-violet-300'
                      : 'text-slate-600 hover:text-[#141124] dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-[#5B21B6] dark:bg-violet-400 rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action Button */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('cart')}
              className="inline-flex items-center gap-2.5 px-4 py-2 min-h-[40px] rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>My Cart</span>
              <span className="tabular-nums text-violet-200">({cartCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Top App Bar */}
      <header className="md:hidden sticky top-0 z-40 h-14 px-4 bg-white/95 dark:bg-[#13111C]/95 backdrop-blur-md border-b border-[#E8E5F2] dark:border-[#28253A] flex items-center justify-between gap-3">
        <div className="flex items-center min-w-[44px]">
          {canGoBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center rounded-xl text-[#141124] dark:text-white active:bg-violet-50 dark:active:bg-violet-950/50 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('home')}
              aria-label="ShopEase Home"
              className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center cursor-pointer"
            >
              <ShopEaseLogo size="sm" />
            </button>
          )}
        </div>

        <h1 className="font-display text-base font-bold text-[#141124] dark:text-white truncate">
          {pageTitle}
        </h1>

        <div className="flex items-center justify-end min-w-[44px]">
          {currentView === 'cart' && onClearCart ? (
            <button
              type="button"
              onClick={onClearCart}
              aria-label="Clear cart"
              className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-600 hover:text-rose-600 dark:text-slate-300 cursor-pointer"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search products"
              className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#141124] dark:text-white active:bg-violet-50 dark:active:bg-violet-950/50 cursor-pointer"
            >
              <Search className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 dark:bg-[#13111C]/95 backdrop-blur-md border-t border-[#E8E5F2] dark:border-[#28253A] grid grid-cols-5 items-center"
      >
        {mobileTabs.map((tab) => {
          const active = currentView === tab.view;
          return (
            <button
              key={tab.view}
              type="button"
              onClick={() => onNavigate(tab.view)}
              className={`relative flex flex-col items-center justify-center h-full min-h-[44px] cursor-pointer transition-colors ${
                active
                  ? 'text-[#5B21B6] dark:text-violet-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <div className="relative">
                {tab.icon}
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-medium mt-0.5 leading-none whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
