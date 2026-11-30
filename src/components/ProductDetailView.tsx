import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Heart,
  MessageSquarePlus,
  Minus,
  Plus,
  Share2,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { formatINR, getDiscountPercent, INITIAL_REVIEWS } from '../data/catalog';
import { addProductReview, subscribeProductReviews } from '../services/firestoreService';
import { Product, ProductReview } from '../types';
import { ProductMedia } from './StudioArt';

interface ProductDetailViewProps {
  product: Product;
  user: User | null;
  hasFirestoreCatalog: boolean;
  isWishlisted: boolean;
  onBack: () => void;
  onAddToCart: (product: Product, quantity: number, variant?: string) => void;
  onToggleWishlist: (productId: string) => void;
  onGoToAuth: () => void;
  onNotify: (message: string) => void;
}

const ANGLE_PRESETS = [
  { label: 'Front', scaleClass: 'scale-100' },
  { label: 'Profile', scaleClass: 'scale-110 -translate-x-2' },
  { label: 'Detail', scaleClass: 'scale-125 translate-y-1' },
];

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  user,
  hasFirestoreCatalog,
  isWishlisted,
  onBack,
  onAddToCart,
  onToggleWishlist,
  onGoToAuth,
  onNotify,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(
    product.variants?.[0]
  );
  const [activeThumb, setActiveThumb] = useState(0);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const [dbReviews, setDbReviews] = useState<ProductReview[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const unsub = subscribeProductReviews(product.id, setDbReviews);
    return () => unsub();
  }, [product.id]);

  const displayedReviews =
    dbReviews.length > 0 ? dbReviews : INITIAL_REVIEWS[product.id] || [];

  const computedRating =
    dbReviews.length > 0
      ? dbReviews.reduce((s, r) => s + r.rating, 0) / dbReviews.length
      : product.rating;

  const discount = getDiscountPercent(product.price, product.originalPrice);
  const outOfStock = product.stock <= 0 || !product.inStock;
  const maxQty = Math.max(1, Math.min(10, product.stock));

  const handleAdd = () => {
    if (outOfStock) return;
    onAddToCart(product, Math.min(quantity, maxQty), selectedVariant);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  const handleShare = async () => {
    const shareText = `${product.title} — ${formatINR(product.price)} on ShopEase`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
      }
      onNotify('Product details copied to clipboard');
    } catch {
      onNotify('Ready to share: ' + product.title);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onGoToAuth();
      return;
    }
    if (!hasFirestoreCatalog) {
      onNotify('Catalog must be synced by an admin before saving reviews to Firestore.');
      return;
    }
    if (reviewComment.trim().length < 2) return;
    setSubmittingReview(true);
    try {
      await addProductReview(product.id, user, reviewRating, reviewComment);
      setReviewComment('');
      setReviewRating(5);
      onNotify('Review published');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="space-y-6">
        {/* Desktop Breadcrumb Back */}
        <div className="hidden md:flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 min-h-[40px] px-3 -ml-3 rounded-xl text-sm font-medium text-slate-600 hover:text-[#141124] dark:text-slate-300 dark:hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to browsing</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Left: Product Gallery */}
          <div className="lg:col-span-6 space-y-3 lg:sticky lg:top-24">
            <div className="relative aspect-[4/3] rounded-3xl bg-white dark:bg-[#171524] border border-[#E8E5F2] dark:border-[#28253A] overflow-hidden">
              <div
                className={`w-full h-full transition-transform duration-300 ${ANGLE_PRESETS[activeThumb].scaleClass}`}
              >
                <ProductMedia
                  imageUrl={product.imageUrl}
                  illustrationKey={product.illustrationKey}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="absolute top-3 right-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                  className="w-11 h-11 rounded-full bg-white/90 dark:bg-[#171524]/90 border border-[#E8E5F2] dark:border-[#28253A] flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-rose-500 transition-colors cursor-pointer"
                >
                  <Heart
                    className={`w-5 h-5 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`}
                  />
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share product"
                  className="w-11 h-11 rounded-full bg-white/90 dark:bg-[#171524]/90 border border-[#E8E5F2] dark:border-[#28253A] flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-[#5B21B6] transition-colors cursor-pointer"
                >
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Thumbnail Selector */}
            <div className="flex items-center gap-3">
              {ANGLE_PRESETS.map((preset, idx) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setActiveThumb(idx)}
                  aria-label={`View ${preset.label} angle`}
                  className={`relative w-20 h-16 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    activeThumb === idx
                      ? 'border-[#5B21B6] dark:border-violet-400 shadow-xs'
                      : 'border-[#E8E5F2] dark:border-[#28253A] opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className={`w-full h-full ${preset.scaleClass}`}>
                    <ProductMedia
                      imageUrl={product.imageUrl}
                      illustrationKey={product.illustrationKey}
                      alt={`${product.title} ${preset.label}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="lg:col-span-6 bg-white dark:bg-[#171524] rounded-3xl border border-[#E8E5F2] dark:border-[#28253A] p-6 sm:p-8 space-y-6">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 capitalize mb-1.5">
                {product.category} · {product.subCategory} ·{' '}
                {outOfStock ? (
                  <span className="text-rose-600 dark:text-rose-400 font-semibold">
                    Out of Stock
                  </span>
                ) : (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold tabular-nums">
                    In Stock ({product.stock} available)
                  </span>
                )}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#141124] dark:text-white text-balance">
                {product.title}
              </h2>

              <div className="mt-2.5 flex items-center gap-2 text-sm">
                <span className="inline-flex items-center gap-1 font-semibold text-[#141124] dark:text-white tabular-nums">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  {computedRating.toFixed(1)}
                </span>
                <span className="text-slate-400" aria-hidden="true">
                  ·
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  ({dbReviews.length > 0 ? `${dbReviews.length} verified reviews` : product.reviewCountLabel || `${product.reviewCount} reviews`})
                </span>
              </div>
            </div>

            {/* Price Block */}
            <div className="flex items-baseline gap-3 pb-5 border-b border-[#E8E5F2] dark:border-[#28253A]">
              <span className="font-display text-3xl font-extrabold text-[#141124] dark:text-white tabular-nums">
                {formatINR(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <span className="text-base text-slate-400 line-through tabular-nums">
                  {formatINR(product.originalPrice)}
                </span>
              )}
              {discount > 0 && (
                <span className="px-2.5 py-0.5 rounded-md bg-[#EDE9FE] dark:bg-violet-950/70 text-[#5B21B6] dark:text-violet-300 text-xs font-bold tabular-nums">
                  -{discount}%
                </span>
              )}
            </div>

            {/* Description */}
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {product.description}
            </p>

            {/* Variant Selector */}
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-2.5">
                <p className="text-sm font-semibold text-[#141124] dark:text-white">
                  {product.variantLabel || 'Option'}:{' '}
                  <span className="font-normal text-slate-600 dark:text-slate-300">
                    {selectedVariant}
                  </span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const active = selectedVariant === variant;
                    return (
                      <button
                        key={variant}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#5B21B6] text-white'
                            : 'bg-[#F8F7FC] dark:bg-[#1F1C2E] text-[#141124] dark:text-slate-200 border border-[#E8E5F2] dark:border-[#28253A] hover:border-violet-400'
                        }`}
                      >
                        {variant}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity Stepper */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-sm font-semibold text-[#141124] dark:text-white">
                Quantity:
              </span>
              <div className="inline-flex items-center rounded-xl border border-[#E8E5F2] dark:border-[#28253A] bg-[#F8F7FC] dark:bg-[#1F1C2E]">
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-11 h-11 flex items-center justify-center text-[#141124] dark:text-white hover:text-[#5B21B6] cursor-pointer disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold text-[#141124] dark:text-white tabular-nums">
                  {outOfStock ? 0 : Math.min(quantity, maxQty)}
                </span>
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  aria-label="Increase quantity"
                  className="w-11 h-11 flex items-center justify-center text-[#141124] dark:text-white hover:text-[#5B21B6] cursor-pointer disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Primary Actions */}
            <div className="space-y-3 pt-2">
              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAdd}
                className="w-full min-h-[48px] px-6 py-3 rounded-2xl bg-[#5B21B6] hover:bg-[#4C1D95] disabled:opacity-50 text-white text-sm sm:text-base font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
              >
                {outOfStock ? (
                  <span>Currently Out of Stock</span>
                ) : addedFeedback ? (
                  <>
                    <Check className="w-5 h-5" />
                    <span>Added to Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-5 h-5" />
                    <span>Add to Cart</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                className="w-full min-h-[48px] px-6 py-3 rounded-2xl bg-white dark:bg-[#1F1C2E] border border-[#5B21B6]/30 dark:border-violet-500/40 hover:bg-violet-50 dark:hover:bg-violet-950/50 text-[#5B21B6] dark:text-violet-300 text-sm sm:text-base font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current text-rose-500' : ''}`} />
                <span>{isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
              </button>
            </div>

            <div className="pt-2 flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
              <Truck className="w-4 h-4 text-[#5B21B6] dark:text-violet-400 shrink-0" />
              <span>Free express delivery on orders above ₹999 · 7-day easy returns</span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Reviews Section */}
      <section
        aria-labelledby="product-reviews-heading"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        <div className="lg:col-span-5 bg-white dark:bg-[#171524] rounded-3xl border border-[#E8E5F2] dark:border-[#28253A] p-6 space-y-4">
          <h3
            id="product-reviews-heading"
            className="font-display text-lg font-bold text-[#141124] dark:text-white flex items-center gap-2"
          >
            <MessageSquarePlus className="w-5 h-5 text-[#5B21B6] dark:text-violet-400" />
            <span>Write a Review</span>
          </h3>

          {!user ? (
            <div className="space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Sign in with your ShopEase account to share a verified product review.
              </p>
              <button
                type="button"
                onClick={onGoToAuth}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm font-semibold cursor-pointer"
              >
                Sign In to Review
              </button>
            </div>
          ) : (
            <form onSubmit={handleReviewSubmit} className="space-y-3.5">
              <div>
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Your Rating
                </p>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= reviewRating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="review-comment"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
                >
                  Review Comment
                </label>
                <textarea
                  id="review-comment"
                  rows={3}
                  required
                  minLength={2}
                  maxLength={800}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share fit, build quality, or everyday experience..."
                  className="w-full p-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-sm text-[#141124] dark:text-white focus:outline-none focus:border-[#5B21B6]"
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
              >
                {submittingReview ? 'Publishing...' : 'Submit Review'}
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-[#171524] rounded-3xl border border-[#E8E5F2] dark:border-[#28253A] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-[#141124] dark:text-white">
              Customer Reviews
            </h3>
            <span className="text-sm font-semibold text-[#5B21B6] dark:text-violet-300 tabular-nums">
              {computedRating.toFixed(1)} ★ ({displayedReviews.length})
            </span>
          </div>

          {displayedReviews.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No reviews yet. Be the first to review {product.title}.
            </p>
          ) : (
            <div className="divide-y divide-[#E8E5F2] dark:divide-[#28253A]">
              {displayedReviews.map((rev) => (
                <div key={rev.id} className="py-4 first:pt-1 last:pb-1 space-y-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-[#141124] dark:text-white">
                      {rev.authorName}
                    </p>
                    <span className="text-xs text-slate-400 tabular-nums">
                      {rev.createdAtLabel}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= rev.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300 dark:text-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
