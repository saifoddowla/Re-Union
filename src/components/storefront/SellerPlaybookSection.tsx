import React, { useState } from 'react';
import { Copy, Check, Globe, Package, Repeat } from 'lucide-react';
import { US_STORE_PRODUCTS, type FulfillmentMode } from '../../store/usProducts';

interface SellerPlaybookSectionProps {
  referralCode: string;
  onReferralCodeChange: (nextCode: string) => void;
  recentOrdersCount: number;
}

const MODEL_GUIDES: Record<
  FulfillmentMode,
  {
    title: string;
    subtitle: string;
    summaryBn: string;
    steps: string[];
  }
> = {
  dropship: {
    title: 'US Warehouse Dropshipping & POD',
    subtitle: 'Zero Inventory Upfront · 2–4 Day Domestic Delivery',
    summaryBn:
      'পণ্য আগে কিনে স্টক না করেই Printful/Printify (পোশাক) বা US 3PL ওয়্যারহাউস (কাঠের বোর্ড ও ওয়ালনাট ডেস্ক ডক) দিয়ে সরাসরি আমেরিকান ক্রেতার ঠিকানায় ২–৪ দিনে ডেলিভারি।',
    steps: [
      'Connect Printful, Printify, or CJ US Warehouse to your Shopify / TikTok Shop US store.',
      'Collect USD payments through Stripe (US LLC) or Payoneer Checkout.',
      'Supplier prints, packs, and dispatches with USPS/UPS tracking automatically.'
    ]
  },
  export: {
    title: 'Direct Export & Reselling from Bangladesh',
    subtitle: 'Highest Profit Margin (40%–55%) · Authentic Made-in-BD Craft',
    summaryBn:
      'বাংলাদেশের নিজস্ব পাট, সাভারের চামড়া এবং রাজশাহী/যশোরের নকশিকাঁথা আমেরিকায় অত্যন্ত দামি—DHL Air Express বা US 3PL (Amazon FBA / ShipBob) দিয়ে সর্বোচ্চ লাভে রিসেল করা যায়।',
    steps: [
      'Source export-grade batches from Dhaka/Sylhet/Rajshahi workshops with barcode labels.',
      'Ship consolidated cartons by DHL/FedEx air freight to a US 3PL or Amazon FBA center.',
      'Fulfill prime 2-day US orders while retaining 40%+ net margin after ad spend.'
    ]
  },
  referral: {
    title: 'Affiliate Referral & Partner Reselling',
    subtitle: 'Zero Shipping Risk · 16%–22% Commission Per Sale',
    summaryBn:
      'নিজে কুরিয়ার বা রিটার্ন হ্যান্ডেল না করেই ব্লগ, পিন্টারেস্ট, ইউটিউব বা টিকটকে আপনার ইউনিক রেফারেল লিংক (?ref=CODE) শেয়ার করে প্রতি আমেরিকান অর্ডারে ডলার কমিশন আয়।',
    steps: [
      'Generate your trackable partner referral link below for any of the 6 flagship items.',
      'Publish curated US room tours, gift guides, or desk-setup content on Pinterest & YouTube.',
      'Receive monthly USD payouts directly to Payoneer, Wise, or a Bangladesh bank account (eligible for 2.5% remittance incentive).'
    ]
  }
};

export const SellerPlaybookSection: React.FC<SellerPlaybookSectionProps> = ({
  referralCode,
  onReferralCodeChange,
  recentOrdersCount
}) => {
  const [activeModel, setActiveModel] = useState<FulfillmentMode>('export');
  const [calcProductId, setCalcProductId] = useState<string>(US_STORE_PRODUCTS[2].id);
  const [monthlyUnits, setMonthlyUnits] = useState<number>(40);
  const [adCostPerOrder, setAdCostPerOrder] = useState<number>(14);
  const [fxRateBdt, setFxRateBdt] = useState<number>(120);
  const [copiedRef, setCopiedRef] = useState(false);

  const selectedProduct =
    US_STORE_PRODUCTS.find(p => p.id === calcProductId) || US_STORE_PRODUCTS[0];
  const grossRevenueUsd = selectedProduct.priceUsd * monthlyUnits;
  const perUnitNetBeforeAds =
    selectedProduct.priceUsd -
    selectedProduct.bangladeshPlaybook.landedCostUsd -
    selectedProduct.bangladeshPlaybook.usShippingCostUsd;
  const totalNetProfitUsd = (perUnitNetBeforeAds - adCostPerOrder) * monthlyUnits;
  const totalNetProfitBdt = Math.round(totalNetProfitUsd * fxRateBdt);
  const referralIncomeUsd = Math.round(
    ((selectedProduct.priceUsd * selectedProduct.bangladeshPlaybook.referralCommissionPct) / 100) *
      monthlyUnits
  );

  const cleanRef = (referralCode || 'BDEXPORT26').trim().toUpperCase();
  const partnerLink =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?ref=${encodeURIComponent(cleanRef)}`
      : `/?ref=${cleanRef}`;

  const handleCopyPartnerLink = async () => {
    try {
      await navigator.clipboard.writeText(partnerLink);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2200);
    } catch {
      setCopiedRef(true);
    }
  };

  const activeGuide = MODEL_GUIDES[activeModel];

  return (
    <section id="fulfillment" className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 py-16 lg:py-20 space-y-16">
        {/* Fulfillment Architecture Switcher */}
        <div id="playbook" className="space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#14532D]">
                Bangladesh-to-USA Operations Playbook
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 leading-tight [text-wrap:balance]">
                Three Ways to Sell These Six Goods from Bangladesh
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Switch between US warehouse dropshipping, direct artisan export, and zero-risk referral reselling to inspect real landed unit economics.
              </p>
            </div>

            <div className="inline-flex flex-wrap gap-1 p-1 bg-[#F3F1EC] rounded-lg self-start">
              <button
                type="button"
                onClick={() => setActiveModel('dropship')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  activeModel === 'dropship'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Package className="h-3.5 w-3.5" />
                <span>US Dropship &amp; POD</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveModel('export')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  activeModel === 'export'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                <span>Direct BD Export</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveModel('referral')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  activeModel === 'referral'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Repeat className="h-3.5 w-3.5" />
                <span>Referral &amp; Resell</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Active Model Brief */}
            <div className="lg:col-span-5 rounded-2xl bg-[#FAF9F6] border border-slate-200 p-6 sm:p-8 space-y-5">
              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-500">{activeGuide.subtitle}</p>
                <h3 className="font-display text-2xl font-semibold text-slate-900">
                  {activeGuide.title}
                </h3>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{activeGuide.summaryBn}</p>
              <ol className="space-y-2.5 text-xs text-slate-700 pt-2 border-t border-slate-200">
                {activeGuide.steps.map((stepText, idx) => (
                  <li key={stepText} className="flex items-start gap-2.5">
                    <span className="font-mono font-semibold text-[#14532D] shrink-0">
                      0{idx + 1}.
                    </span>
                    <span className="leading-relaxed">{stepText}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Unit Economics Matrix Across All 6 Products */}
            <div className="lg:col-span-7 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#FAF9F6] text-xs font-semibold text-slate-600">
                    <th className="py-3.5 px-4">Product</th>
                    <th className="py-3.5 px-3">Model</th>
                    <th className="py-3.5 px-3 text-right">US Retail</th>
                    <th className="py-3.5 px-3 text-right">Cost + Ship</th>
                    <th className="py-3.5 px-4 text-right">Net Margin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {US_STORE_PRODUCTS.map(item => {
                    const totalCost =
                      item.bangladeshPlaybook.landedCostUsd +
                      item.bangladeshPlaybook.usShippingCostUsd;
                    const margin = item.priceUsd - totalCost;
                    const isHighlighted = item.fulfillmentMode === activeModel;
                    return (
                      <tr
                        key={item.id}
                        onClick={() => setCalcProductId(item.id)}
                        className={`cursor-pointer transition-colors ${
                          isHighlighted ? 'bg-[#14532D]/[0.04]' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-3.5 px-4 font-semibold text-slate-900">{item.name}</td>
                        <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">
                          {item.fulfillmentLabel}
                        </td>
                        <td className="py-3.5 px-3 text-right tabular-nums text-slate-900">
                          ${item.priceUsd}
                        </td>
                        <td className="py-3.5 px-3 text-right tabular-nums text-slate-600">
                          ${totalCost}
                        </td>
                        <td className="py-3.5 px-4 text-right tabular-nums font-semibold text-[#14532D]">
                          ${margin} ({item.bangladeshPlaybook.referralCommissionPct}% ref)
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Interactive Margin Calculator + Referral Partner Link Builder */}
        <div
          id="referral"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-10 border-t border-slate-200"
        >
          {/* Profit Estimator */}
          <div className="lg:col-span-7 rounded-2xl bg-[#FAF9F6] border border-slate-200 p-6 sm:p-8 space-y-6">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#14532D]">
                Unit Economics Calculator
              </p>
              <h3 className="font-display text-2xl font-semibold text-slate-900">
                Estimate Monthly US Revenue &amp; BDT Profit
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Select Flagship Product
                </label>
                <select
                  value={calcProductId}
                  onChange={e => setCalcProductId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#14532D] focus:outline-none"
                >
                  {US_STORE_PRODUCTS.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} (${p.priceUsd} · {p.fulfillmentLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Monthly US Orders ({monthlyUnits} units)
                </label>
                <input
                  type="range"
                  min={5}
                  max={250}
                  step={5}
                  value={monthlyUnits}
                  onChange={e => setMonthlyUnits(Number(e.target.value))}
                  className="w-full accent-[#14532D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Meta / TikTok Ad CPA (${adCostPerOrder}/order)
                </label>
                <input
                  type="range"
                  min={0}
                  max={45}
                  step={1}
                  value={adCostPerOrder}
                  onChange={e => setAdCostPerOrder(Number(e.target.value))}
                  className="w-full accent-[#14532D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  USD to BDT Planning Rate (৳)
                </label>
                <input
                  type="number"
                  min={90}
                  max={150}
                  value={fxRateBdt}
                  onChange={e => setFxRateBdt(Math.max(80, Number(e.target.value) || 120))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-[#14532D] focus:outline-none"
                />
              </div>

              <div className="flex items-end">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Orders logged on this device/server:{' '}
                  <strong className="tabular-nums text-slate-900">{recentOrdersCount}</strong>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200">
              <div>
                <span className="text-xs text-slate-500 block">Gross Monthly Sales</span>
                <strong className="text-xl font-semibold text-slate-900 tabular-nums">
                  ${grossRevenueUsd.toLocaleString()}
                </strong>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Net Storefront Profit</span>
                <strong
                  className={`text-xl font-semibold tabular-nums ${
                    totalNetProfitUsd >= 0 ? 'text-[#14532D]' : 'text-red-700'
                  }`}
                >
                  ${totalNetProfitUsd.toLocaleString()}
                </strong>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Est. Net in BDT</span>
                <strong
                  className={`text-xl font-semibold tabular-nums ${
                    totalNetProfitBdt >= 0 ? 'text-[#14532D]' : 'text-red-700'
                  }`}
                >
                  ৳{totalNetProfitBdt.toLocaleString()}
                </strong>
              </div>
            </div>
          </div>

          {/* Referral Partner Link Builder */}
          <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#B45309]">
                Affiliate &amp; Reseller Program
              </p>
              <h3 className="font-display text-2xl font-semibold text-slate-900">
                Share Links &amp; Earn {selectedProduct.bangladeshPlaybook.referralCommissionPct}% Per Sale
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Prefer zero shipping logistics? Generate your partner link below. At {monthlyUnits} monthly referrals for{' '}
                <span className="font-medium text-slate-900">{selectedProduct.name}</span>, commission equals{' '}
                <strong className="tabular-nums text-slate-900">
                  ${referralIncomeUsd.toLocaleString()}
                </strong>{' '}
                (~৳{(referralIncomeUsd * fxRateBdt).toLocaleString()}).
              </p>

              <div className="pt-2 space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Your Partner Code
                </label>
                <input
                  type="text"
                  maxLength={24}
                  value={referralCode}
                  onChange={e => onReferralCodeChange(e.target.value.toUpperCase())}
                  placeholder="BDEXPORT26"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono uppercase text-slate-900 focus:border-[#14532D] focus:outline-none"
                />
              </div>

              <div className="rounded-lg bg-[#FAF9F6] border border-slate-200 px-3 py-2.5 text-xs font-mono text-slate-700 break-all">
                {partnerLink}
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyPartnerLink}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#14532D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0F3F22] transition-colors"
            >
              {copiedRef ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Partner Link Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy Partner Referral Link</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
