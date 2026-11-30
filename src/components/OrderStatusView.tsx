import React from 'react';
import { Check, MapPin, PackageCheck, Truck } from 'lucide-react';
import { formatINR } from '../data/catalog';
import { Order } from '../types';
import { ProductMedia } from './StudioArt';

interface OrderPlacedViewProps {
  order: Order;
  onTrackOrder: (orderId: string) => void;
  onContinueShopping: () => void;
}

export const OrderPlacedView: React.FC<OrderPlacedViewProps> = ({
  order,
  onTrackOrder,
  onContinueShopping,
}) => {
  return (
    <div className="max-w-lg mx-auto py-6 sm:py-10">
      <div className="relative bg-white dark:bg-[#171524] rounded-3xl border border-[#E8E5F2] dark:border-[#28253A] p-7 sm:p-10 text-center overflow-hidden">
        <svg
          viewBox="0 0 360 120"
          className="w-72 h-24 mx-auto -mt-2 mb-1 pointer-events-none"
          aria-hidden="true"
        >
          <rect x="44" y="20" width="8" height="14" rx="2" transform="rotate(-24 44 20)" fill="#F43F5E" />
          <rect x="92" y="10" width="8" height="12" rx="2" transform="rotate(20 92 10)" fill="#F59E0B" />
          <rect x="262" y="14" width="8" height="14" rx="2" transform="rotate(-18 262 14)" fill="#3B82F6" />
          <rect x="304" y="24" width="8" height="12" rx="2" transform="rotate(32 304 24)" fill="#8B5CF6" />
          <circle cx="70" cy="70" r="4" fill="#10B981" />
          <circle cx="292" cy="76" r="4" fill="#F43F5E" />
          <circle cx="180" cy="60" r="44" fill="#22C55E" />
          <path
            d="M160 61L173 74L201 46"
            stroke="white"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>

        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141124] dark:text-white">
          Order Placed!
        </h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2">
          Your order has been placed successfully.
        </p>

        <div className="mt-6 rounded-2xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] p-4 text-left space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400">Order Reference</span>
            <span className="font-mono font-semibold text-[#141124] dark:text-white">
              #{order.orderNumber}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400">Payment Ref</span>
            <span className="font-mono text-xs text-slate-700 dark:text-slate-200">
              {order.paymentReference}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400">Amount</span>
            <span className="font-display font-bold text-[#141124] dark:text-white tabular-nums">
              {formatINR(order.total)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400">Estimated Delivery</span>
            <span className="font-medium text-emerald-600 dark:text-emerald-400">
              {order.estimatedDelivery}
            </span>
          </div>
        </div>

        <div className="mt-7 space-y-3">
          <button
            type="button"
            onClick={() => onTrackOrder(order.id)}
            className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm sm:text-base font-semibold transition-colors shadow-sm cursor-pointer"
          >
            Track Order
          </button>
          <button
            type="button"
            onClick={onContinueShopping}
            className="w-full min-h-[48px] px-6 py-3 rounded-full bg-white dark:bg-[#1F1C2E] border border-[#5B21B6]/30 dark:border-violet-500/40 hover:bg-violet-50 dark:hover:bg-violet-950/50 text-[#141124] dark:text-white text-sm sm:text-base font-semibold transition-colors cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};

interface OrderTrackingViewProps {
  order: Order;
  onContinueShopping: () => void;
}

const TRACKING_STEPS = [
  { title: 'Order Confirmed', subtitle: 'Payment verified and order received by ShopEase' },
  { title: 'Packed at Fulfillment Center', subtitle: 'Quality checked and sealed for dispatch' },
  { title: 'Shipped via Express Courier', subtitle: 'In transit to regional sorting hub' },
  { title: 'Out for Delivery', subtitle: 'Courier is on the way to your address' },
  { title: 'Delivered', subtitle: 'Handed over at delivery location' },
];

export const OrderTrackingView: React.FC<OrderTrackingViewProps> = ({
  order,
  onContinueShopping,
}) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-mono text-[#5B21B6] dark:text-violet-300 font-semibold">
            Order #{order.orderNumber}
          </p>
          <h2 className="font-display text-2xl font-bold text-[#141124] dark:text-white mt-0.5">
            {order.statusLabel}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Placed {order.createdAt} · {order.estimatedDelivery}
          </p>
        </div>

        <button
          type="button"
          onClick={onContinueShopping}
          className="min-h-[42px] px-5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm font-semibold whitespace-nowrap self-start sm:self-auto cursor-pointer"
        >
          Continue Shopping
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white dark:bg-[#171524] rounded-3xl border border-[#E8E5F2] dark:border-[#28253A] p-6">
          <h3 className="font-display text-base font-bold text-[#141124] dark:text-white mb-5 flex items-center gap-2">
            <Truck className="w-5 h-5 text-[#5B21B6] dark:text-violet-400" />
            <span>Shipment Progress</span>
          </h3>

          {order.status === 'cancelled' ? (
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300">
              This order has been cancelled. Any prepaid amount is automatically refunded within 3–5 business days.
            </div>
          ) : (
            <ol className="space-y-5">
              {TRACKING_STEPS.map((step, index) => {
                const completed = index <= order.statusStep;
                const current = index === order.statusStep;
                return (
                  <li key={step.title} className="relative flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          completed
                            ? 'bg-[#5B21B6] text-white'
                            : 'bg-[#F3F1FA] dark:bg-[#232033] text-slate-400'
                        }`}
                      >
                        {completed ? <Check className="w-4 h-4" /> : index + 1}
                      </span>
                      {index < TRACKING_STEPS.length - 1 && (
                        <span
                          className={`w-0.5 h-8 mt-1 ${
                            index < order.statusStep
                              ? 'bg-[#5B21B6]'
                              : 'bg-[#E8E5F2] dark:bg-[#28253A]'
                          }`}
                        />
                      )}
                    </div>
                    <div className="pt-0.5">
                      <p
                        className={`text-sm font-semibold ${
                          current
                            ? 'text-[#5B21B6] dark:text-violet-300'
                            : completed
                              ? 'text-[#141124] dark:text-white'
                              : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {step.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {step.subtitle}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-[#171524] rounded-3xl border border-[#E8E5F2] dark:border-[#28253A] p-5 space-y-3">
            <h3 className="font-display text-sm font-bold text-[#141124] dark:text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#5B21B6] dark:text-violet-400" />
              <span>Delivery Details</span>
            </h3>
            <div className="text-sm text-slate-600 dark:text-slate-300">
              <p className="font-semibold text-[#141124] dark:text-white">{order.address.name}</p>
              <p className="mt-0.5">
                {order.address.street}, {order.address.city}, {order.address.state} -{' '}
                {order.address.pincode}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {order.paymentLabel} · {order.paymentReference}
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-[#171524] rounded-3xl border border-[#E8E5F2] dark:border-[#28253A] p-5 space-y-3">
            <h3 className="font-display text-sm font-bold text-[#141124] dark:text-white flex items-center gap-2">
              <PackageCheck className="w-4 h-4 text-[#5B21B6] dark:text-violet-400" />
              <span>Items ({order.items.length})</span>
            </h3>

            <div className="space-y-3">
              {order.items.map((item) => (
                <div
                  key={`${item.productId}-${item.selectedVariant || 'def'}`}
                  className="flex items-center gap-3"
                >
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                    <ProductMedia
                      imageUrl={item.imageUrl}
                      illustrationKey={item.illustrationKey}
                      alt={item.title}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#141124] dark:text-white truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      Qty {item.quantity} {item.selectedVariant ? `· ${item.selectedVariant}` : ''}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-[#141124] dark:text-white tabular-nums">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#E8E5F2] dark:border-[#28253A] flex items-center justify-between text-sm font-bold text-[#141124] dark:text-white">
              <span>Order Total</span>
              <span className="tabular-nums">{formatINR(order.total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
