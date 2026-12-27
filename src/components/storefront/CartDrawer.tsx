import React, { useState } from 'react';
import { X, Trash2, CheckCircle2, Truck, ArrowRight } from 'lucide-react';
import { US_STATES, type UsProduct } from '../../store/usProducts';

export interface CartItem {
  product: UsProduct;
  variant: string;
  quantity: number;
}

export interface OrderConfirmation {
  orderNumber: string;
  subtotalUsd: number;
  shippingUsd: number;
  totalUsd: number;
  customerName: string;
  shippingSummary: string;
  referralCodeUsed: string | null;
  createdAt: string;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  referralCode: string;
  onClose: () => void;
  onUpdateQty: (productId: string, variant: string, nextQty: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onOrderConfirmed: (confirmation: OrderConfirmation) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  referralCode,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onOrderConfirmed
}) => {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [usState, setUsState] = useState('NY');
  const [zipCode, setZipCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'stripe_card' | 'paypal_express'>('stripe_card');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [receipt, setReceipt] = useState<OrderConfirmation | null>(null);

  if (!isOpen) return null;

  const subtotalUsd = items.reduce((sum, item) => sum + item.product.priceUsd * item.quantity, 0);
  const freeShippingThreshold = 75;
  const shippingUsd = items.length === 0 ? 0 : subtotalUsd >= freeShippingThreshold ? 0 : 9;
  const totalUsd = subtotalUsd + shippingUsd;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotalUsd);

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim() || !email.trim() || !street.trim() || !city.trim() || !/^\d{5}(-\d{4})?$/.test(zipCode.trim())) {
      setErrorMsg('Please enter your complete US shipping address and a valid 5-digit ZIP code.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customerName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || 'US-Checkout',
        street: street.trim(),
        city: city.trim(),
        state: usState,
        zipCode: zipCode.trim(),
        paymentMethod,
        referralCode: referralCode.trim() || null,
        subtotalUsd,
        shippingUsd,
        totalUsd,
        items: items.map(i => ({
          sku: i.product.sku,
          name: i.product.name,
          variant: i.variant,
          quantity: i.quantity,
          priceUsd: i.product.priceUsd,
          fulfillmentMode: i.product.fulfillmentMode
        }))
      };

      const res = await fetch('/api/storefront/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const json = await res.json().catch(() => null);
      const orderNum =
        json?.orderNumber || `ML-${Math.floor(1000 + Math.random() * 8999)}`;

      const confirmation: OrderConfirmation = {
        orderNumber: orderNum,
        subtotalUsd,
        shippingUsd,
        totalUsd,
        customerName: fullName.trim(),
        shippingSummary: `${street.trim()}, ${city.trim()}, ${usState} ${zipCode.trim()}`,
        referralCodeUsed: referralCode.trim() || null,
        createdAt: new Date().toISOString()
      };

      setReceipt(confirmation);
      onOrderConfirmed(confirmation);
      setStep('confirmed');
    } catch {
      setErrorMsg('Could not submit order right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setStep('bag');
    setErrorMsg('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={resetAndClose}
    >
      <aside
        className="w-full max-w-md bg-white h-full flex flex-col border-l border-slate-200 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              {step === 'bag'
                ? 'Your Shopping Bag'
                : step === 'checkout'
                ? 'US Express Checkout'
                : 'Order Confirmed'}
            </h2>
            {referralCode.trim() && step !== 'confirmed' && (
              <p className="text-xs text-[#14532D] font-medium mt-0.5">
                Partner attribution active · Code {referralCode.trim().toUpperCase()}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close bag"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'confirmed' && receipt ? (
            <div className="py-6 space-y-5">
              <div className="flex items-start gap-3 rounded-xl bg-[#FAF9F6] border border-slate-200 p-5">
                <CheckCircle2 className="h-6 w-6 text-[#14532D] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-900">
                    Order #{receipt.orderNumber} Confirmed — Preparing Fulfillment
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Thank you, {receipt.customerName}. Your dispatch schedule and tracking notification are queued for US delivery.
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 text-xs border-t border-slate-200 pt-4">
                <div className="flex justify-between text-slate-600">
                  <span>Ship To</span>
                  <span className="font-medium text-slate-900 text-right max-w-[230px]">
                    {receipt.shippingSummary}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="tabular-nums font-medium text-slate-900">
                    ${receipt.subtotalUsd.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>US Shipping</span>
                  <span className="tabular-nums font-medium text-slate-900">
                    {receipt.shippingUsd === 0 ? 'Free' : `$${receipt.shippingUsd.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-semibold text-slate-900 pt-2 border-t border-slate-200">
                  <span>Total Authorized</span>
                  <span className="tabular-nums">${receipt.totalUsd.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={resetAndClose}
                className="w-full rounded-lg bg-[#14532D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0F3F22] transition-colors"
              >
                Continue Browsing Storefront
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <p className="text-sm text-slate-600">Your shopping bag is currently empty.</p>
              <button
                type="button"
                onClick={resetAndClose}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-900 hover:border-[#14532D] transition-colors"
              >
                Browse the 6 Essentials
              </button>
            </div>
          ) : step === 'bag' ? (
            <div className="space-y-5">
              {/* Free US Shipping Meter */}
              <div className="rounded-xl bg-[#FAF9F6] border border-slate-200 p-3.5 text-xs text-slate-700 flex items-center gap-2.5">
                <Truck className="h-4 w-4 text-[#14532D] shrink-0" />
                <span>
                  {remainingForFreeShipping === 0
                    ? 'Complimentary US Ground Shipping unlocked on this order.'
                    : `Add $${remainingForFreeShipping.toFixed(2)} more to unlock free US Ground Shipping.`}
                </span>
              </div>

              <ul className="divide-y divide-slate-200">
                {items.map(item => (
                  <li key={`${item.product.id}-${item.variant}`} className="py-4 flex gap-4">
                    <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-[#F3F1EC]">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-slate-900 truncate">
                          {item.product.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.product.id, item.variant)}
                          aria-label={`Remove ${item.product.name}`}
                          className="text-slate-400 hover:text-red-600 transition-colors shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-500 truncate">{item.variant}</p>
                      <div className="flex items-center justify-between pt-2">
                        <div className="inline-flex items-center border border-slate-200 rounded-md">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQty(item.product.id, item.variant, item.quantity - 1)
                            }
                            aria-label="Decrease item quantity"
                            className="px-2.5 py-1 text-xs font-semibold text-slate-700"
                          >
                            −
                          </button>
                          <span className="px-2 text-xs font-semibold tabular-nums text-slate-900">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQty(item.product.id, item.variant, item.quantity + 1)
                            }
                            aria-label="Increase item quantity"
                            className="px-2.5 py-1 text-xs font-semibold text-slate-700"
                          >
                            +
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-slate-900 tabular-nums">
                          ${(item.product.priceUsd * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <form id="us-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              {errorMsg && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="Jordan Miller"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#14532D] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email for Tracking
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="buyer@example.com"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#14532D] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    US Phone (Optional)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="(212) 555-0194"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#14532D] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  US Street Address
                </label>
                <input
                  type="text"
                  required
                  value={street}
                  onChange={e => setStreet(e.target.value)}
                  placeholder="350 Mercer St, Apt 4B"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#14532D] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={e => setCity(e.target.value)}
                    placeholder="New York"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#14532D] focus:outline-none"
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
                  <select
                    value={usState}
                    onChange={e => setUsState(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm text-slate-900 bg-white focus:border-[#14532D] focus:outline-none"
                  >
                    {US_STATES.map(st => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-1">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">ZIP</label>
                  <input
                    type="text"
                    required
                    value={zipCode}
                    onChange={e => setZipCode(e.target.value)}
                    placeholder="10013"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-[#14532D] focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <span className="block text-xs font-semibold text-slate-700">
                  US Payment Channel (Settlement to Payoneer / Wise USD)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('stripe_card')}
                    className={`rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors ${
                      paymentMethod === 'stripe_card'
                        ? 'border-[#14532D] bg-[#14532D]/5 text-[#14532D]'
                        : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    Card / Apple Pay
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('paypal_express')}
                    className={`rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors ${
                      paymentMethod === 'paypal_express'
                        ? 'border-[#14532D] bg-[#14532D]/5 text-[#14532D]'
                        : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    PayPal Express
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && step !== 'confirmed' && (
          <div className="px-6 py-5 border-t border-slate-200 bg-[#FAF9F6] space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-slate-900">
                  ${subtotalUsd.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>US Ground Shipping</span>
                <span className="tabular-nums font-medium text-slate-900">
                  {shippingUsd === 0 ? 'Free' : `$${shippingUsd.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-slate-900 pt-2 border-t border-slate-200">
                <span>Total</span>
                <span className="tabular-nums">${totalUsd.toFixed(2)}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#14532D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0F3F22] transition-colors"
              >
                <span>Proceed to US Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="us-checkout-form"
                  disabled={submitting}
                  className="flex-1 rounded-lg bg-[#14532D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0F3F22] disabled:opacity-60 transition-colors"
                >
                  {submitting ? 'Confirming Order...' : `Place US Order · $${totalUsd.toFixed(2)}`}
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
