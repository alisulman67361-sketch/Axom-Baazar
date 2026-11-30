import React from 'react';
import { Heart, Plus } from 'lucide-react';
import { formatINR, getDiscountPercent } from '../data/catalog';
import { Product } from '../types';
import { ProductMedia } from './StudioArt';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onSelect: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onSelect,
  onToggleWishlist,
  onQuickAdd,
}) => {
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const outOfStock = product.stock <= 0 || !product.inStock;

  return (
    <article className="group bg-white dark:bg-[#171524] rounded-2xl border border-[#E8E5F2] dark:border-[#28253A] overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-violet-950/5 dark:hover:shadow-black/30">
      <div className="relative aspect-[4/3] bg-[#F5F4F8] dark:bg-[#1F1C2E] overflow-hidden">
        <button
          type="button"
          onClick={() => onSelect(product)}
          className="w-full h-full block cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-violet-600"
          aria-label={`View ${product.title}`}
        >
          <ProductMedia
            imageUrl={product.imageUrl}
            illustrationKey={product.illustrationKey}
            alt={product.title}
            className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
              outOfStock ? 'opacity-60 grayscale' : ''
            }`}
          />
        </button>

        {/* Wishlist Heart Button (>= 44x44px hitbox) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
          className="absolute top-1.5 right-1.5 w-11 h-11 flex items-center justify-center rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-violet-600"
        >
          <span
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors shadow-xs ${
              isWishlisted
                ? 'bg-rose-500 text-white'
                : 'bg-white/90 dark:bg-[#171524]/90 text-slate-600 dark:text-slate-300 hover:text-rose-500'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </span>
        </button>

        {discount > 0 && !outOfStock && (
          <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-[#5B21B6] text-white text-xs font-semibold tabular-nums pointer-events-none">
            -{discount}%
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 truncate">
            {product.subCategory} · {product.rating.toFixed(1)} ★ ·{' '}
            {outOfStock ? (
              <span className="text-rose-600 dark:text-rose-400 font-medium">Out of Stock</span>
            ) : product.stock <= 10 ? (
              <span className="text-amber-600 dark:text-amber-400 font-medium tabular-nums">
                {product.stock} left
              </span>
            ) : (
              <span>In Stock</span>
            )}
          </p>
          <button
            type="button"
            onClick={() => onSelect(product)}
            className="text-left w-full cursor-pointer"
          >
            <h3 className="font-display text-base font-semibold text-[#141124] dark:text-white leading-snug line-clamp-1 group-hover:text-[#5B21B6] dark:group-hover:text-violet-300 transition-colors">
              {product.title}
            </h3>
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="font-display text-base font-bold text-[#141124] dark:text-white tabular-nums">
              {formatINR(product.price)}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-slate-400 dark:text-slate-500 line-through tabular-nums">
                {formatINR(product.originalPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => onQuickAdd(product)}
            aria-label={`Add ${product.title} to cart`}
            className="inline-flex items-center justify-center gap-1 min-h-[36px] px-3 py-1.5 rounded-lg bg-[#EDE9FE] hover:bg-[#5B21B6] text-[#5B21B6] hover:text-white disabled:opacity-40 disabled:pointer-events-none dark:bg-violet-950/70 dark:text-violet-300 dark:hover:bg-violet-600 dark:hover:text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{outOfStock ? 'Sold Out' : 'Add'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
