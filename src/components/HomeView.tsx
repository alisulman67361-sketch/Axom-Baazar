import React, { useMemo, useState } from 'react';
import { ArrowRight, ChevronRight, Search, X } from 'lucide-react';
import { CATEGORIES, formatINR } from '../data/catalog';
import { CategoryId, Product } from '../types';
import { ProductCard } from './ProductCard';
import { CategoryArtwork, ProductMedia } from './StudioArt';

interface HomeViewProps {
  products: Product[];
  wishlistIds: string[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: (q: string) => void;
  onSelectCategory: (categoryId: CategoryId) => void;
  onSeeAllCategories: () => void;
  onSeeAllDeals: () => void;
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  products,
  wishlistIds,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onSelectCategory,
  onSeeAllCategories,
  onSeeAllDeals,
  onSelectProduct,
  onToggleWishlist,
  onQuickAdd,
}) => {
  const [searchFocused, setSearchFocused] = useState(false);

  const bestDeals = useMemo(
    () => products.filter((p) => p.isBestDeal).slice(0, 8),
    [products]
  );

  const quickResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.subCategory.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [products, searchQuery]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    onSearchSubmit(searchQuery);
  };

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Search Bar */}
      <div className="relative max-w-2xl mx-auto md:max-w-none">
        <form onSubmit={handleFormSubmit} className="relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
            placeholder="Search for products, brands, or categories..."
            aria-label="Search for products"
            className="w-full h-12 pl-11 pr-12 rounded-2xl bg-white dark:bg-[#171524] border border-[#E8E5F2] dark:border-[#28253A] text-sm text-[#141124] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-600/30 focus:border-[#5B21B6] transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>

        {searchFocused && quickResults.length > 0 && (
          <div className="absolute left-0 right-0 top-14 z-30 bg-white dark:bg-[#171524] rounded-2xl border border-[#E8E5F2] dark:border-[#28253A] shadow-xl overflow-hidden divide-y divide-[#F1EFF8] dark:divide-[#28253A]">
            {quickResults.map((item) => (
              <button
                key={item.id}
                type="button"
                onMouseDown={() => onSelectProduct(item)}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F8F7FC] dark:hover:bg-[#1F1C2E] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                    <ProductMedia
                      imageUrl={item.imageUrl}
                      illustrationKey={item.illustrationKey}
                      alt={item.title}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#141124] dark:text-white truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                      {item.category} · {item.subCategory}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-bold text-[#5B21B6] dark:text-violet-300 tabular-nums shrink-0">
                  {formatINR(item.price)}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Big Sale Hero Banner */}
      <section aria-label="Featured seasonal promotion">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#EDE9FE] via-[#DDD6FE] to-[#C4B5FD] dark:from-[#261B4D] dark:via-[#1F173E] dark:to-[#16112B] border border-violet-200/70 dark:border-violet-800/40">
          <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
            <div className="md:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
              <p className="text-xs font-semibold tracking-wide text-[#5B21B6] dark:text-violet-300 mb-2">
                ShopEase Seasonal Event · Shop Smart. Live Better.
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#141124] dark:text-white leading-[1.1] tracking-tight text-balance">
                Big Sale
                <span className="block text-[#5B21B6] dark:text-violet-300 mt-1">
                  Up to 70% OFF
                </span>
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-700 dark:text-slate-300 max-w-md">
                Studio audio, everyday footwear, and curated wardrobe staples with instant savings.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onSeeAllDeals}
                  className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm font-semibold whitespace-nowrap transition-colors shadow-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700"
                >
                  <span>Shop Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const hp = products.find((p) => p.id === 'studio-headphones');
                    if (hp) onSelectProduct(hp);
                  }}
                  className="inline-flex items-center min-h-[44px] px-4 py-2.5 rounded-full bg-white/75 hover:bg-white dark:bg-white/10 dark:hover:bg-white/15 text-[#141124] dark:text-white text-sm font-medium whitespace-nowrap transition-colors cursor-pointer"
                >
                  View Headphones
                </button>
              </div>
            </div>

            <div className="md:col-span-5 relative min-h-[210px] sm:min-h-[260px] lg:min-h-[310px]">
              <img
                src="/src/assets/images/hero_headphones_1796057024835.jpg"
                alt="Studio Wireless Headphones featured in ShopEase Big Sale"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover md:absolute md:inset-0"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Categories Strip */}
      <section aria-labelledby="home-categories-heading">
        <div className="flex items-center justify-between mb-4">
          <h2
            id="home-categories-heading"
            className="font-display text-lg sm:text-xl font-bold text-[#141124] dark:text-white"
          >
            Categories
          </h2>
          <button
            type="button"
            onClick={onSeeAllCategories}
            className="inline-flex items-center gap-1 min-h-[36px] text-sm font-semibold text-[#5B21B6] dark:text-violet-300 hover:underline cursor-pointer"
          >
            <span>See All</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className="group flex flex-col items-center gap-2 p-2 rounded-2xl hover:bg-white dark:hover:bg-[#171524] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-violet-600"
            >
              <div
                className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full ${cat.tintLight} ${cat.tintDark} flex items-center justify-center transition-transform duration-200 group-hover:scale-105`}
              >
                <CategoryArtwork categoryId={cat.id} className="w-10 h-10 sm:w-11 sm:h-11" />
              </div>
              <span className="text-xs sm:text-sm font-medium text-[#141124] dark:text-slate-200 text-center whitespace-nowrap truncate max-w-full">
                {cat.shortName}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Best Deals Grid */}
      <section aria-labelledby="home-deals-heading">
        <div className="flex items-center justify-between mb-4">
          <h2
            id="home-deals-heading"
            className="font-display text-lg sm:text-xl font-bold text-[#141124] dark:text-white"
          >
            Best Deals
          </h2>
          <button
            type="button"
            onClick={onSeeAllDeals}
            className="inline-flex items-center gap-1 min-h-[36px] text-sm font-semibold text-[#5B21B6] dark:text-violet-300 hover:underline cursor-pointer"
          >
            <span>See All</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
          {bestDeals.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlistIds.includes(product.id)}
              onSelect={onSelectProduct}
              onToggleWishlist={onToggleWishlist}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      </section>
    </div>
  );
};
