import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES, getDiscountPercent } from '../data/catalog';
import { CategoryId, Product } from '../types';
import { ProductCard } from './ProductCard';
import { CategoryArtwork } from './StudioArt';

interface CategoriesGridViewProps {
  products: Product[];
  onSelectCategory: (categoryId: CategoryId) => void;
}

export const CategoriesGridView: React.FC<CategoriesGridViewProps> = ({
  products,
  onSelectCategory,
}) => {
  const [filterText, setFilterText] = useState('');

  const filteredCategories = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return CATEGORIES;
    return CATEGORIES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.shortName.toLowerCase().includes(q)
    );
  }, [filterText]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#141124] dark:text-white">
            All Categories
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Explore {CATEGORIES.length} curated collections across ShopEase
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter categories..."
            aria-label="Filter categories"
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-white dark:bg-[#171524] border border-[#E8E5F2] dark:border-[#28253A] text-sm text-[#141124] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-600/30 focus:border-[#5B21B6]"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {filteredCategories.map((cat) => {
          const count = products.filter((p) => p.category === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className="group bg-white dark:bg-[#171524] rounded-2xl border border-[#E8E5F2] dark:border-[#28253A] p-4 sm:p-5 flex flex-col items-center text-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-violet-950/5 cursor-pointer focus-visible:outline-2 focus-visible:outline-violet-600"
            >
              <div
                className={`w-full aspect-[4/3] rounded-xl ${cat.tintLight} ${cat.tintDark} flex items-center justify-center mb-3.5 transition-transform duration-200 group-hover:scale-[1.02]`}
              >
                <CategoryArtwork categoryId={cat.id} className="w-20 h-20 sm:w-24 sm:h-24" />
              </div>
              <h3 className="font-display text-base font-semibold text-[#141124] dark:text-white">
                {cat.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {count} {count === 1 ? 'item' : 'items'}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'discount';

interface CatalogViewProps {
  products: Product[];
  activeCategory: CategoryId | 'all';
  activeSubFilter: string;
  searchQuery: string;
  wishlistIds: string[];
  onCategoryChange: (cat: CategoryId | 'all') => void;
  onSubFilterChange: (sub: string) => void;
  onSearchChange: (q: string) => void;
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  products,
  activeCategory,
  activeSubFilter,
  searchQuery,
  wishlistIds,
  onCategoryChange,
  onSubFilterChange,
  onSearchChange,
  onSelectProduct,
  onToggleWishlist,
  onQuickAdd,
}) => {
  const [sortBy, setSortBy] = useState<SortKey>('featured');

  const categoryMeta = CATEGORIES.find((c) => c.id === activeCategory);
  const subFilters = categoryMeta
    ? categoryMeta.subFilters
    : ['All', 'Fashion', 'Electronics', 'Footwear', 'Home', 'Beauty', 'Sports', 'Books', 'Accessories'];

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      if (activeCategory !== 'all' && p.category !== activeCategory) {
        return false;
      }
      if (activeSubFilter !== 'All') {
        if (activeCategory === 'all') {
          const catObj = CATEGORIES.find((c) => c.shortName === activeSubFilter || c.name === activeSubFilter);
          if (catObj && p.category !== catObj.id) return false;
        } else if (p.subCategory !== activeSubFilter) {
          return false;
        }
      }
      if (q) {
        const hay = `${p.title} ${p.category} ${p.subCategory} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    if (sortBy === 'discount') {
      sorted.sort(
        (a, b) =>
          getDiscountPercent(b.price, b.originalPrice) -
          getDiscountPercent(a.price, a.originalPrice)
      );
    }
    return sorted;
  }, [products, activeCategory, activeSubFilter, searchQuery, sortBy]);

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#141124] dark:text-white">
            {categoryMeta ? categoryMeta.name : searchQuery ? `Results for "${searchQuery}"` : 'Best Deals & Catalog'}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:flex-initial sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search items..."
              aria-label="Search catalog"
              className="w-full h-11 pl-10 pr-9 rounded-xl bg-white dark:bg-[#171524] border border-[#E8E5F2] dark:border-[#28253A] text-sm text-[#141124] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-600/30 focus:border-[#5B21B6]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="inline-flex items-center gap-2 h-11 px-3 rounded-xl bg-white dark:bg-[#171524] border border-[#E8E5F2] dark:border-[#28253A]">
            <SlidersHorizontal className="w-4 h-4 text-slate-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Sort products"
              className="bg-transparent text-sm font-medium text-[#141124] dark:text-white focus:outline-none cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="discount">Biggest Savings</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Sub-Category Interactive Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {activeCategory !== 'all' && (
          <button
            type="button"
            onClick={() => {
              onCategoryChange('all');
              onSubFilterChange('All');
            }}
            className="min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-medium border border-[#E8E5F2] dark:border-[#28253A] bg-white dark:bg-[#171524] text-slate-600 dark:text-slate-300 hover:border-[#5B21B6] whitespace-nowrap shrink-0 cursor-pointer"
          >
            All Categories
          </button>
        )}
        {subFilters.map((tab) => {
          const active = activeSubFilter === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => onSubFilterChange(tab)}
              className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#5B21B6] text-white shadow-xs'
                  : 'bg-white dark:bg-[#171524] text-slate-700 dark:text-slate-300 border border-[#E8E5F2] dark:border-[#28253A] hover:border-violet-300'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Product Grid or Empty State */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white dark:bg-[#171524] rounded-3xl border border-[#E8E5F2] dark:border-[#28253A] p-10 text-center">
          <p className="font-display text-lg font-bold text-[#141124] dark:text-white">
            No matching products found
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Try adjusting your category filter or clearing your search query.
          </p>
          <button
            type="button"
            onClick={() => {
              onCategoryChange('all');
              onSubFilterChange('All');
              onSearchChange('');
            }}
            className="mt-5 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
          {filteredProducts.map((product) => (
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
      )}
    </div>
  );
};
