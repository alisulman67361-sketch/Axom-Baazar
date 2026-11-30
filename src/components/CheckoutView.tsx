import React, { useState } from 'react';
import {
  Banknote,
  Check,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Plus,
  Smartphone,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { formatINR } from '../data/catalog';
import { Address, CartItem, PaymentMethodId, Product } from '../types';

interface CheckoutViewProps {
  user: User | null;
  items: CartItem[];
  products: Product[];
  promoApplied: boolean;
  addresses: Address[];
  selectedAddressId: string;
  onSelectAddress: (id: string) => void;
  onAddAddress: (address: Omit<Address, 'id'>) => string;
  onGoToAuth: () => void;
  onPlaceOrder: (
    paymentMethod: PaymentMethodId,
    paymentLabel: string,
    paymentReference: string
  ) => Promise<void>;
}

function detectCardBrand(num: string): string {
  const digits = num.replace(/\D/g, '');
  if (digits.startsWith('4')) return 'Visa';
  if (digits.startsWith('5')) return 'Mastercard';
  if (digits.startsWith('6') || digits.startsWith('8')) return 'RuPay';
  return 'Card';
}

export const CheckoutView: React.FC<CheckoutViewProps> = ({
  user,
  items,
  products,
  promoApplied,
  addresses,
  selectedAddressId,
  onSelectAddress,
  onAddAddress,
  onGoToAuth,
  onPlaceOrder,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('upi');
  const [upiId, setUpiId] = useState('johndoe@okaxis');
  const [cardNumber, setCardNumber] = useState('4532 8910 3312 4242');
  const [cardExpiry, setCardExpiry] = useState('09/28');
  const [cardCvv, setCardCvv] = useState('418');
  const [paymentError, setPaymentError] = useState('');
  const [processingPayment, setProcessingPayment] = useState(false);

  const [editingAddress, setEditingAddress] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('');
  const [newPincode, setNewPincode] = useState('');
  const [addrError, setAddrError] = useState('');

  const activeAddress = addresses.find((a) => a.id === selectedAddressId) || addresses[0];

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

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newStreet.trim() || !newCity.trim() || !newPincode.trim()) {
      setAddrError('Please fill in name, street address, city, and PIN code.');
      return;
    }
    const id = onAddAddress({
      label: 'Other',
      name: newName.trim(),
      phone: newPhone.trim() || '+91 98640 00000',
      street: newStreet.trim(),
      city: newCity.trim(),
      state: newState.trim() || 'Assam',
      pincode: newPincode.trim(),
    });
    onSelectAddress(id);
    setEditingAddress(false);
    setAddrError('');
    setNewName('');
    setNewPhone('');
    setNewStreet('');
    setNewCity('');
    setNewState('');
    setNewPincode('');
  };

  const handleSubmitOrder = async () => {
    if (!user) {
      onGoToAuth();
      return;
    }
    setPaymentError('');

    if (paymentMethod === 'upi') {
      if (!upiId.trim().includes('@') || upiId.trim().length < 5) {
        setPaymentError('Please enter a valid UPI ID (e.g. name@okaxis).');
        return;
      }
    } else if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 12) {
        setPaymentError('Please enter a valid 16-digit card number.');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) {
        setPaymentError('Please enter expiry in MM/YY format.');
        return;
      }
      if (cardCvv.trim().length < 3) {
        setPaymentError('Please enter a valid 3-digit CVV.');
        return;
      }
    }

    setProcessingPayment(true);
    try {
      await new Promise((res) => setTimeout(res, 750));
      const digits = cardNumber.replace(/\D/g, '');
      const brand = detectCardBrand(cardNumber);
      const refCode =
        paymentMethod === 'cod'
          ? `COD-${Date.now().toString().slice(-6)}`
          : `TXN-${Date.now().toString().slice(-8)}`;
      const labels: Record<PaymentMethodId, string> = {
        upi: `UPI (${upiId.trim()})`,
        card: `${brand} •••• ${digits.slice(-4) || '4242'}`,
        cod: 'Cash on Delivery',
      };
      await onPlaceOrder(paymentMethod, labels[paymentMethod], refCode);
    } finally {
      setProcessingPayment(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="hidden md:block">
        <h2 className="font-display text-2xl font-bold text-[#141124] dark:text-white">
          Checkout
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Confirm customer details, delivery address, and payment method
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Delivery Address */}
          <section className="space-y-3">
            <h3 className="font-display text-base font-bold text-[#141124] dark:text-white">
              Delivery Address
            </h3>

            <div className="bg-white dark:bg-[#171524] rounded-2xl border border-[#E8E5F2] dark:border-[#28253A] p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] dark:bg-violet-950/70 text-[#5B21B6] dark:text-violet-300 flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-sm sm:text-base font-semibold text-[#141124] dark:text-white">
                      {activeAddress.name}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                      {activeAddress.street}, {activeAddress.city}, {activeAddress.state} -{' '}
                      <span className="tabular-nums">{activeAddress.pincode}</span>
                    </p>
                    <p className="text-xs text-slate-400 mt-1 tabular-nums">
                      {activeAddress.phone}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setEditingAddress((prev) => !prev)}
                  className="text-xs sm:text-sm font-semibold text-[#5B21B6] dark:text-violet-300 hover:underline shrink-0 cursor-pointer min-h-[36px] px-2"
                >
                  {editingAddress ? 'Done' : 'Change'}
                </button>
              </div>

              {editingAddress && (
                <div className="mt-4 pt-4 border-t border-[#E8E5F2] dark:border-[#28253A] space-y-4">
                  <div className="space-y-2">
                    {addresses.map((addr) => {
                      const active = addr.id === activeAddress.id;
                      return (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => {
                            onSelectAddress(addr.id);
                            setEditingAddress(false);
                          }}
                          className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                            active
                              ? 'border-[#5B21B6] bg-[#F5F3FF] dark:bg-violet-950/40'
                              : 'border-[#E8E5F2] dark:border-[#28253A] hover:border-violet-300'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#5B21B6] dark:text-violet-300">
                              {addr.label} · {addr.name}
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-300 truncate mt-0.5">
                              {addr.street}, {addr.city}, {addr.state} - {addr.pincode}
                            </p>
                          </div>
                          {active && <Check className="w-4 h-4 text-[#5B21B6] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  <form onSubmit={handleSaveAddress} className="space-y-3 pt-2">
                    <p className="text-xs font-semibold text-[#141124] dark:text-white flex items-center gap-1.5">
                      <Plus className="w-3.5 h-3.5" /> Add New Address
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        placeholder="Full Name"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        className="h-10 px-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-xs text-[#141124] dark:text-white focus:outline-none focus:border-[#5B21B6]"
                      />
                      <input
                        type="tel"
                        placeholder="Phone Number"
                        value={newPhone}
                        onChange={(e) => setNewPhone(e.target.value)}
                        className="h-10 px-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-xs text-[#141124] dark:text-white focus:outline-none focus:border-[#5B21B6]"
                      />
                      <input
                        type="text"
                        placeholder="Street Address"
                        value={newStreet}
                        onChange={(e) => setNewStreet(e.target.value)}
                        className="sm:col-span-2 h-10 px-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-xs text-[#141124] dark:text-white focus:outline-none focus:border-[#5B21B6]"
                      />
                      <input
                        type="text"
                        placeholder="City"
                        value={newCity}
                        onChange={(e) => setNewCity(e.target.value)}
                        className="h-10 px-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-xs text-[#141124] dark:text-white focus:outline-none focus:border-[#5B21B6]"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="State"
                          value={newState}
                          onChange={(e) => setNewState(e.target.value)}
                          className="h-10 px-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-xs text-[#141124] dark:text-white focus:outline-none focus:border-[#5B21B6]"
                        />
                        <input
                          type="text"
                          placeholder="PIN Code"
                          value={newPincode}
                          onChange={(e) => setNewPincode(e.target.value)}
                          className="h-10 px-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-xs text-[#141124] dark:text-white focus:outline-none focus:border-[#5B21B6]"
                        />
                      </div>
                    </div>
                    {addrError && <p className="text-xs text-rose-600">{addrError}</p>}
                    <button
                      type="submit"
                      className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#5B21B6] text-white text-xs font-semibold cursor-pointer"
                    >
                      Save & Use Address
                    </button>
                  </form>
                </div>
              )}
            </div>
          </section>

          {/* Payment Method */}
          <section className="space-y-3">
            <h3 className="font-display text-base font-bold text-[#141124] dark:text-white">
              Payment Method
            </h3>

            <div className="bg-white dark:bg-[#171524] rounded-2xl border border-[#E8E5F2] dark:border-[#28253A] divide-y divide-[#E8E5F2] dark:divide-[#28253A] overflow-hidden">
              {/* UPI */}
              <div className="p-4 sm:p-5">
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('upi');
                    setPaymentError('');
                  }}
                  className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        paymentMethod === 'upi'
                          ? 'border-[#5B21B6] dark:border-violet-400'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {paymentMethod === 'upi' && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#5B21B6] dark:bg-violet-400" />
                      )}
                    </span>
                    <span className="text-sm font-medium text-[#141124] dark:text-white">
                      UPI (Google Pay, PhonePe)
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold tracking-tight text-slate-700 dark:text-slate-200">
                    <Smartphone className="w-4 h-4 text-[#5B21B6] dark:text-violet-400" />
                    UPI
                  </span>
                </button>
                {paymentMethod === 'upi' && (
                  <div className="mt-3 pl-8 space-y-1.5">
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="Enter UPI ID (e.g. name@okaxis)"
                      aria-label="UPI ID"
                      className="w-full sm:max-w-xs h-10 px-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-xs text-[#141124] dark:text-white focus:outline-none focus:border-[#5B21B6]"
                    />
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Instant UPI verification via NPCI gateway
                    </p>
                  </div>
                )}
              </div>

              {/* Card */}
              <div className="p-4 sm:p-5">
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('card');
                    setPaymentError('');
                  }}
                  className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        paymentMethod === 'card'
                          ? 'border-[#5B21B6] dark:border-violet-400'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {paymentMethod === 'card' && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#5B21B6] dark:bg-violet-400" />
                      )}
                    </span>
                    <span className="text-sm font-medium text-[#141124] dark:text-white">
                      Credit / Debit Card
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    <CreditCard className="w-4 h-4" />
                    <span>{detectCardBrand(cardNumber)}</span>
                  </span>
                </button>
                {paymentMethod === 'card' && (
                  <div className="mt-3 pl-8 grid grid-cols-2 gap-2.5 sm:max-w-xs">
                    <input
                      type="text"
                      maxLength={19}
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="Card Number"
                      aria-label="Card number"
                      className="col-span-2 h-10 px-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-xs font-mono text-[#141124] dark:text-white focus:outline-none focus:border-[#5B21B6]"
                    />
                    <input
                      type="text"
                      maxLength={5}
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM/YY"
                      aria-label="Card expiry"
                      className="h-10 px-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-xs font-mono text-[#141124] dark:text-white focus:outline-none focus:border-[#5B21B6]"
                    />
                    <input
                      type="password"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      placeholder="CVV"
                      aria-label="Card CVV"
                      className="h-10 px-3 rounded-xl bg-[#F8F7FC] dark:bg-[#1F1C2E] border border-[#E8E5F2] dark:border-[#28253A] text-xs font-mono text-[#141124] dark:text-white focus:outline-none focus:border-[#5B21B6]"
                    />
                  </div>
                )}
              </div>

              {/* COD */}
              <div className="p-4 sm:p-5">
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('cod');
                    setPaymentError('');
                  }}
                  className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        paymentMethod === 'cod'
                          ? 'border-[#5B21B6] dark:border-violet-400'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {paymentMethod === 'cod' && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#5B21B6] dark:bg-violet-400" />
                      )}
                    </span>
                    <span className="text-sm font-medium text-[#141124] dark:text-white">
                      Cash on Delivery
                    </span>
                  </div>
                  <Banknote className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                </button>
                {paymentMethod === 'cod' && (
                  <p className="mt-2 pl-8 text-xs text-slate-500 dark:text-slate-400">
                    Pay {formatINR(total)} via cash or UPI QR to the courier upon delivery.
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Right: Order Review & Place Order CTA */}
        <div className="lg:col-span-5 bg-white dark:bg-[#171524] rounded-3xl border border-[#E8E5F2] dark:border-[#28253A] p-6 space-y-5 lg:sticky lg:top-24">
          <h3 className="font-display text-lg font-bold text-[#141124] dark:text-white">
            Order Review
          </h3>

          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {enrichedItems.map((item) => (
              <div
                key={`${item.productId}-${item.selectedVariant || 'default'}`}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <span className="text-slate-700 dark:text-slate-300 truncate">
                  {item.product.title}{' '}
                  <span className="text-slate-400 tabular-nums">× {item.quantity}</span>
                </span>
                <span className="font-semibold text-[#141124] dark:text-white tabular-nums shrink-0">
                  {formatINR(item.product.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-3 border-t border-[#E8E5F2] dark:border-[#28253A] text-sm">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <span>Subtotal</span>
              <span className="tabular-nums font-medium">{formatINR(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                <span>Discount</span>
                <span className="tabular-nums font-medium text-emerald-600 dark:text-emerald-400">
                  -{formatINR(discount)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <span>Delivery</span>
              <span className="tabular-nums font-medium text-emerald-600 dark:text-emerald-400">
                {deliveryFee === 0 ? 'Free' : formatINR(deliveryFee)}
              </span>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-[#E8E5F2] dark:border-[#28253A]">
              <span className="font-display text-base font-bold text-[#141124] dark:text-white">
                Total Payable
              </span>
              <span className="font-display text-xl font-extrabold text-[#141124] dark:text-white tabular-nums">
                {formatINR(total)}
              </span>
            </div>
          </div>

          {paymentError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
              {paymentError}
            </div>
          )}

          {!user ? (
            <div className="space-y-2.5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sign in with your Google account to confirm and save your order to your ShopEase profile.
              </p>
              <button
                type="button"
                onClick={onGoToAuth}
                className="w-full min-h-[48px] px-6 py-3 rounded-2xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm sm:text-base font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                <span>Sign In to Place Order</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={processingPayment}
              onClick={handleSubmitOrder}
              className="w-full min-h-[48px] px-6 py-3 rounded-2xl bg-[#5B21B6] hover:bg-[#4C1D95] disabled:opacity-60 text-white text-sm sm:text-base font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
            >
              {processingPayment ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Authorizing Payment...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Place Order</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
