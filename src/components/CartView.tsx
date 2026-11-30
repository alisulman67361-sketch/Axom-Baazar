import React, { useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { formatINR } from '../data/catalog';
import { CartItem, Product } from '../types';
import { ProductMedia } from './StudioArt';

interface CartViewProps {
  items: CartItem[];
  products: Product[];
  promoApplied: boolean;
  onTogglePromo: (applied: boolean) => void;
  onUpdateQuantity: (productId: string, selectedVariant: string | undefined, delta: number) => void;
  onRemoveItem: (productId: string, selectedVariant: string | undefined) => void;
  onClearCart: () => void;
  onSelectProduct: (product: Product) => void;
  onProceedToCheckout: () => void;
  onBrowseDeals: () => void;
}

export const CartView: React.FC<CartViewProps> = ({
  items,
  products,
  promoApplied,
  onTogglePromo,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onSelectProduct,
  onProceedToCheckout,
  onBrowseDeals,
}) => {
  const [promoInput, setPromoInput] = useState('EASE300');
  const [promoError, setPromoError] = useState('');

  const enrichedItems = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is CartItem & { product: Product } => entry !== null);

  const subtotal = enrichedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const discount = promoApplied && subtotal >= 1000 ? 300 : 0;
  const deliveryFee = subtotal === 0 || subtotal >= 999 ? 0 : 79;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === 'EASE300') {
      if (subtotal < 1000) {
        setPromoError('Minimum order of ₹1,000 required for EASE300.');
        return;
      }
      setPromoError('');
      onTogglePromo(true);
    } else {
      setPromoError('Invalid code. Try EASE300 for ₹300 off orders above ₹1,000.');
    }
  };

  if (enrichedItems.length === 0) {
    return (
      <div className="max-w-lg mx-auto bg-white dark:bg-[#171524] rounded-3xl border border-[#E8E5F2] dark:border-[#28253A] p-8 sm:p-12 text-center">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#EDE9FE] dark:bg-violet-950/60 flex items-center justify-center text-[#5B21B6] dark:text-violet-300 mb-4">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="font-display text-xl font-bold text-[#141124] dark:text-white">
          Your cart is empty
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
          Explore our curated deals and add items to your cart when you are ready.
        </p>
        <button
          type="button"
          onClick={onBrowseDeals}
          className="mt-6 min-h-[44px] px-6 py-2.5 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm font-semibold cursor-pointer transition-colors"
        >
          Browse Best Deals
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="hidden md:flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#141124] dark:text-white">
            My Cart
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {enrichedItems.reduce((acc, i) => acc + i.quantity, 0)} items in your bag
          </p>
        </div>

        <button
          type="button"
          onClick={onClearCart}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 dark:text-slate-300 dark:hover:text-rose-400 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
          <span>Clear Cart</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Cart Items */}
        <div className="lg:col-span-7 space-y-3.5">
          {enrichedItems.map((item) => (
            <div
              key={`${item.productId}-${item.selectedVariant || 'default'}`}
              className="bg-white dark:bg-[#171524] rounded-2xl border border-[#E8E5F2] dark:border-[#28253A] p-4 flex items-center gap-4"
            >
              <button
                type="button"
                onClick={() => onSelectProduct(item.product)}
                className="w-24 h-20 sm:w-28 sm:h-24 rounded-xl bg-[#F5F4F8] dark:bg-[#1F1C2E] overflow-hidden shrink-0 cursor-pointer"
              >
                <ProductMedia
                  imageUrl={item.product.imageUrl}
                  illustrationKey={item.product.illustrationKey}
                  alt={item.product.title}
                />
              </button>

              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(item.product)}
                      className="text-left cursor-pointer"
                    >
                      <h3 className="font-display text-base font-semibold text-[#141124] dark:text-white truncate hover:text-[#5B21B6] dark:hover:text-violet-300">
                        {item.product.title}
                      </h3>
                    </button>
                    {item.selectedVariant && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Option: {item.selectedVariant}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.productId, item.selectedVariant)}
                    aria-label={`Remove ${item.product.title} from cart`}
                    className="w-9 h-9 -mr-1.5 -mt-1 flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="font-display text-base sm:text-lg font-bold text-[#141124] dark:text-white tabular-nums">
                    {formatINR(item.product.price * item.quantity)}
                  </span>

                  <div className="inline-flex items-center rounded-xl border border-[#E8E5F2] dark:border-[#28253A] bg-[#F8F7FC] dark:bg-[#1F1C2E]">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.productId, item.selectedVariant, -1)}
                      aria-label={`Decrease quantity of ${item.product.title}`}
                      className="w-9 h-9 flex items-center justify-center text-[#141124] dark:text-white hover:text-[#5B21B6] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-bold text-[#141124] dark:text-white tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.productId, item.selectedVariant, 1)}
                      aria-label={`Increase quantity of ${item.product.title}`}
                      className="w-9 h-9 flex items-center justify-center text-[#141124] dark:text-white hover:text-[#5B21B6] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5 bg-white dark:bg-[#171524] rounded-3xl border border-[#E8E5F2] dark:border-[#28253A] p-6 space-y-5 lg:sticky lg:top-24">
          <h3 className="font-display text-lg font-bold text-[#141124] dark:text-white">
            Order Summary
          </h3>

          {/* Promo Code */}
          <form onSubmit={handleApplyPromo} className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (EASE300)"
                  aria-label="Promo code"
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-xs font-mono uppercase text-[#141124] dark:text-white focus:outline-none focus:border-[#5B21B6]"
                />
              </div>
              {promoApplied ? (
                <button
                  type="button"
                  onClick={() => onTogglePromo(false)}
                  className="h-10 px-3.5 rounded-xl border border-[#E8E5F2] dark:border-[#28253A] text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-rose-600 cursor-pointer"
                >
                  Remove
                </button>
              ) : (
                <button
                  type="submit"
                  className="h-10 px-4 rounded-xl bg-[#EDE9FE] dark:bg-violet-950/70 text-[#5B21B6] dark:text-violet-300 text-xs font-semibold hover:bg-violet-200 cursor-pointer"
                >
                  Apply
                </button>
              )}
            </div>
            {promoError && <p className="text-xs text-rose-600 dark:text-rose-400">{promoError}</p>}
          </form>

          {/* Totals Breakdown */}
          <div className="space-y-2.5 pt-2 border-t border-[#E8E5F2] dark:border-[#28253A] text-sm">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <span>Subtotal</span>
              <span className="font-semibold text-[#141124] dark:text-white tabular-nums">
                {formatINR(subtotal)}
              </span>
            </div>

            {discount > 0 && (
              <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                <span>Discount (EASE300)</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  -{formatINR(discount)}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <span>Delivery</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {deliveryFee === 0 ? 'Free' : formatINR(deliveryFee)}
              </span>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#E8E5F2] dark:border-[#28253A]">
              <span className="font-display text-base font-bold text-[#141124] dark:text-white">
                Total
              </span>
              <span className="font-display text-xl font-extrabold text-[#141124] dark:text-white tabular-nums">
                {formatINR(total)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onProceedToCheckout}
            className="w-full min-h-[48px] px-6 py-3 rounded-2xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm sm:text-base font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
