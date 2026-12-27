import React, { useState, useEffect } from 'react';
import { X, Check, Copy, ExternalLink, Truck, ShieldCheck, ArrowRight } from 'lucide-react';
import type { UsProduct } from '../../store/usProducts';

interface ProductDetailModalProps {
  product: UsProduct | null;
  referralCode: string;
  onClose: () => void;
  onAddToBag: (product: UsProduct, variant: string, quantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  referralCode,
  onClose,
  onAddToBag
}) => {
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'shopper' | 'seller'>('shopper');
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants.options[0] || 'Standard');
      setQuantity(1);
      setActiveTab('shopper');
      setCopiedLink(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const netProfitUsd =
    product.priceUsd -
    product.bangladeshPlaybook.landedCostUsd -
    product.bangladeshPlaybook.usShippingCostUsd;
  const referralEarnUsd = Math.round(
    (product.priceUsd * product.bangladeshPlaybook.referralCommissionPct) / 100
  );
  const cleanCode = (referralCode || 'BDEXPORT26').trim().toUpperCase();
  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?product=${encodeURIComponent(product.slug)}&ref=${encodeURIComponent(cleanCode)}`
      : `/?product=${product.slug}&ref=${cleanCode}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[92vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 border border-slate-200 text-slate-700 hover:text-slate-950 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Sticky Photography Column */}
          <div className="lg:col-span-6 bg-[#F3F1EC] flex flex-col justify-between">
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECE9E2]">
              <img
                src={product.image}
                alt={product.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="p-6 border-t border-slate-200/80 space-y-2 text-xs text-slate-600">
              <div className="flex items-center gap-2 font-medium text-slate-900">
                <Truck className="h-4 w-4 text-[#14532D] shrink-0" />
                <span>{product.shippingSla}</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#14532D] shrink-0" />
                <span>30-day US returns · Insured dispatch · SKU {product.sku}</span>
              </div>
            </div>
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-wider text-slate-500">
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span>{product.fulfillmentLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#14532D] font-semibold">{product.stockLabel}</span>
              </div>

              <h2
                id="pdp-modal-title"
                className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 leading-tight"
              >
                {product.name}
              </h2>

              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-semibold text-slate-900 tabular-nums">
                  ${product.priceUsd.toFixed(2)}
                </span>
                {product.compareAtUsd && (
                  <span className="text-sm text-slate-400 line-through tabular-nums">
                    ${product.compareAtUsd.toFixed(2)}
                  </span>
                )}
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>

              {/* Variant Selector */}
              <div className="space-y-2 pt-1">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                  {product.variants.label}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {product.variants.options.map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedVariant(opt)}
                      className={`px-3 py-2.5 text-left text-xs font-medium rounded-lg border transition-colors ${
                        selectedVariant === opt
                          ? 'border-[#14532D] bg-[#14532D]/5 text-[#14532D]'
                          : 'border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity & Add to Bag */}
              <div className="flex items-center gap-3 pt-2">
                <div className="inline-flex items-center border border-slate-200 rounded-lg bg-[#FAF9F6]">
                  <button
                    type="button"
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="px-3 py-2.5 text-sm font-semibold text-slate-700 hover:text-slate-950"
                  >
                    −
                  </button>
                  <span className="px-3 text-sm font-semibold tabular-nums text-slate-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(q => Math.min(25, q + 1))}
                    aria-label="Increase quantity"
                    className="px-3 py-2.5 text-sm font-semibold text-slate-700 hover:text-slate-950"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onAddToBag(product, selectedVariant || product.variants.options[0], quantity);
                    onClose();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#14532D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0F3F22] transition-colors whitespace-nowrap"
                >
                  <span>Add to Bag · ${(product.priceUsd * quantity).toFixed(2)}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {/* Shopper Specs vs Bangladesh Seller Playbook Tabs */}
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <div className="inline-flex p-1 bg-[#F3F1EC] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setActiveTab('shopper')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      activeTab === 'shopper'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Specifications
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('seller')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      activeTab === 'seller'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    BD Seller &amp; Margin Guide
                  </button>
                </div>

                {activeTab === 'shopper' ? (
                  <ul className="space-y-1.5 text-xs text-slate-600 leading-relaxed">
                    {product.dimensionsOrSpecs.map(spec => (
                      <li key={spec} className="flex items-start gap-2">
                        <span className="text-[#14532D] font-bold">·</span>
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="rounded-xl bg-[#FAF9F6] border border-slate-200 p-4 space-y-3 text-xs">
                    <div className="grid grid-cols-3 gap-3 pb-3 border-b border-slate-200">
                      <div>
                        <span className="text-slate-500 block">Unit Cost</span>
                        <strong className="text-sm text-slate-900 tabular-nums">
                          ${product.bangladeshPlaybook.landedCostUsd}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block">US Freight</span>
                        <strong className="text-sm text-slate-900 tabular-nums">
                          ${product.bangladeshPlaybook.usShippingCostUsd}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Est. Net Profit</span>
                        <strong className="text-sm text-[#14532D] tabular-nums">
                          ${netProfitUsd} (~৳{(netProfitUsd * 120).toLocaleString()})
                        </strong>
                      </div>
                    </div>

                    <p className="text-slate-700 leading-relaxed">
                      <strong className="text-slate-900">Origin:</strong>{' '}
                      {product.bangladeshPlaybook.sourcingOrigin}
                    </p>
                    <p className="text-slate-700 leading-relaxed">
                      <strong className="text-slate-900">বাংলাদেশ থেকে কীভাবে চালাবেন:</strong>{' '}
                      {product.bangladeshPlaybook.howToOperateBn}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                      <span className="text-slate-600">
                        Partner Referral ({product.bangladeshPlaybook.referralCommissionPct}%):{' '}
                        <strong className="text-slate-900 tabular-nums">
                          ${referralEarnUsd}/sale
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyLink}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-[#14532D] transition-colors"
                      >
                        {copiedLink ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#14532D]" />
                            <span>Copied Referral Link</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy ?ref={cleanCode} Link</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Channels: {product.usTargetChannels.join(' · ')}</span>
              <a
                href="#referral"
                onClick={onClose}
                className="inline-flex items-center gap-1 font-semibold text-[#14532D] hover:underline whitespace-nowrap"
              >
                <span>Referral Hub</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
