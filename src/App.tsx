import React, { useState, useEffect, useMemo } from 'react';
import {
  ShoppingBag,
  Search,
  ArrowRight,
  Menu,
  X,
  Check,
  Package
} from 'lucide-react';
import { US_STORE_PRODUCTS, type FulfillmentMode, type UsProduct } from './store/usProducts';
import { ProductDetailModal } from './components/storefront/ProductDetailModal';
import { CartDrawer, type CartItem, type OrderConfirmation } from './components/storefront/CartDrawer';
import { SellerPlaybookSection } from './components/storefront/SellerPlaybookSection';

type PolicyTopic = 'shipping' | 'payouts' | 'referral' | null;

const POLICY_MODAL_COPY: Record<
  Exclude<PolicyTopic, null>,
  { title: string; body: string[] }
> = {
  shipping: {
    title: 'US Shipping & 30-Day Returns',
    body: [
      'US Dropship & Print-on-Demand items (Heavyweight Cotton Crewneck, Acacia Charcuterie Board, Walnut MagSafe Dock) dispatch from domestic US facilities within 48 hours and arrive in 2–5 business days via USPS Priority or UPS Ground.',
      'Direct Export artisan goods (Golden Jute Baskets, Full-Grain Leather Weekender, Organic Kantha Quilt) ship via insured DHL Air Express from Dhaka (5–7 business days) or from our US 3PL fulfillment stock (2–3 business days).',
      'Orders of $75 or more qualify automatically for complimentary US Ground Shipping. Unused items in original packaging are eligible for a 30-day US return or exchange.'
    ]
  },
  payouts: {
    title: 'Operating & Receiving USD Payouts from Bangladesh',
    body: [
      'To collect USD cards, Apple Pay, and PayPal seamlessly from US shoppers while operating from Bangladesh, pair a registered US LLC / Stripe Atlas or Payoneer Commercial Account with Wise Business USD receiving details.',
      'Supplier payouts for US dropshipping (Printful, Printify, Zendrop) are settled automatically per order in USD; profits transfer smoothly to your Bangladeshi bank account (eligible for the statutory 2.5% remittance cash incentive through authorized channels).'
    ]
  },
  referral: {
    title: 'Affiliate & Reseller Partner Terms',
    body: [
      'Every product in the Mercer & Loom six-piece catalog includes a built-in 16%–22% partner referral commission. Adding ?ref=YOUR_CODE to any storefront URL attributes orders placed during that browser session.',
      'Resellers may also order wholesale export cartons at landed FOB/DHL rates for listing on Etsy US, Amazon FBA, or independent Shopify storefronts.'
    ]
  }
};

export function App() {
  const [bannerVisible, setBannerVisible] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [filterModel, setFilterModel] = useState<'all' | FulfillmentMode>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'margin'>('featured');
  const [selectedProduct, setSelectedProduct] = useState<UsProduct | null>(null);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [policyModal, setPolicyModal] = useState<PolicyTopic>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('ml_us_cart_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });

  const [referralCode, setReferralCode] = useState<string>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = params.get('ref');
      if (fromUrl) {
        const clean = fromUrl.trim().toUpperCase().slice(0, 24);
        localStorage.setItem('ml_ref_code_v1', clean);
        return clean;
      }
      return localStorage.getItem('ml_ref_code_v1') || 'BDEXPORT26';
    } catch {
      return 'BDEXPORT26';
    }
  });

  const [ordersHistory, setOrdersHistory] = useState<OrderConfirmation[]>(() => {
    try {
      const saved = localStorage.getItem('ml_us_orders_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Deep-link support (?product=slug)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const prodSlug = params.get('product');
      if (prodSlug) {
        const match = US_STORE_PRODUCTS.find(p => p.slug === prodSlug);
        if (match) setSelectedProduct(match);
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('ml_us_cart_v1', JSON.stringify(cartItems));
    } catch {}
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem('ml_ref_code_v1', referralCode);
    } catch {}
  }, [referralCode]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(prev => (prev === msg ? null : prev));
    }, 2600);
  };

  const handleAddToBag = (product: UsProduct, variant: string, quantity = 1) => {
    setCartItems(prev => {
      const idx = prev.findIndex(
        item => item.product.id === product.id && item.variant === variant
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [...prev, { product, variant, quantity }];
    });
    showToast(`Added ${product.name} to your bag`);
  };

  const handleUpdateQty = (productId: string, variant: string, nextQty: number) => {
    if (nextQty <= 0) {
      handleRemoveItem(productId, variant);
      return;
    }
    setCartItems(prev =>
      prev.map(item =>
        item.product.id === productId && item.variant === variant
          ? { ...item, quantity: nextQty }
          : item
      )
    );
  };

  const handleRemoveItem = (productId: string, variant: string) => {
    setCartItems(prev =>
      prev.filter(item => !(item.product.id === productId && item.variant === variant))
    );
  };

  const handleOrderConfirmed = (confirmation: OrderConfirmation) => {
    setCartItems([]);
    setOrdersHistory(prev => {
      const updated = [confirmation, ...prev].slice(0, 20);
      try {
        localStorage.setItem('ml_us_orders_v1', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = US_STORE_PRODUCTS.filter(p => {
      if (filterModel !== 'all' && p.fulfillmentMode !== filterModel) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.fulfillmentLabel.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.priceUsd - b.priceUsd);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.priceUsd - a.priceUsd);
    if (sortBy === 'margin') {
      return [...list].sort((a, b) => {
        const mB = b.priceUsd - b.bangladeshPlaybook.landedCostUsd - b.bangladeshPlaybook.usShippingCostUsd;
        const mA = a.priceUsd - a.bangladeshPlaybook.landedCostUsd - a.bangladeshPlaybook.usShippingCostUsd;
        return mB - mA;
      });
    }
    return list;
  }, [filterModel, searchTerm, sortBy]);

  const totalBagItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const heroFeature = US_STORE_PRODUCTS[2];

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#111827]">
      {/* Slim Dismissible Top Announcement Strip (<= 36px, non-sticky) */}
      {bannerVisible && (
        <div className="h-9 bg-[#14532D] text-white px-4 flex items-center justify-center relative text-xs font-medium">
          <span className="truncate pr-6">
            Complimentary US Ground Shipping on orders $75+ · Fulfilled via US 3PL &amp; Direct Artisan Export
          </span>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label="Dismiss shipping announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/80 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Strictly 3-Zone Top Bar Contract (gap-8, single-row, single-element wordmark) */}
      <header className="sticky top-0 z-40 h-16 bg-[#FAF9F6]/95 backdrop-blur border-b border-slate-200">
        <div className="mx-auto max-w-7xl h-full px-6 lg:px-10 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Mercer &amp; Loom
          </a>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-700">
            <a
              href="#collection"
              className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Collection
            </a>
            <a
              href="#fulfillment"
              className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Fulfillment
            </a>
            <a
              href="#playbook"
              className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Seller Playbook
            </a>
            <a
              href="#referral"
              className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Referral Partner
            </a>
          </nav>

          {/* Zone 3: 1 primary action (+ clean mobile nav trigger under md) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F3F22] transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span className="tabular-nums">Bag ({totalBagItems})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen(v => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-800"
            >
              {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Clean Mobile Drawer */}
        {mobileNavOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 px-6 py-4 space-y-2 shadow-sm">
            {[
              { href: '#collection', label: 'Collection' },
              { href: '#fulfillment', label: 'Fulfillment' },
              { href: '#playbook', label: 'Seller Playbook' },
              { href: '#referral', label: 'Referral Partner' }
            ].map(link => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileNavOpen(false)}
                className="block py-2 text-sm font-medium text-slate-800 hover:text-[#14532D]"
              >
                {link.label}
              </a>
            ))}
          </div>
        )}
      </header>

      {/* Non-intrusive Add-to-Bag Feedback Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-40 rounded-lg bg-slate-900 text-white px-4 py-3 text-xs font-medium shadow-lg flex items-center gap-2">
          <Check className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <main className="flex-1">
        {/* Section 1: Storefront Hero Showcase (1440px Split Grid) */}
        <section className="mx-auto max-w-7xl px-6 lg:px-10 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                New York Direct · Operated from Bangladesh
              </p>

              <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-semibold text-slate-900 leading-[1.08] tracking-tight [text-wrap:balance]">
                Six Enduring Goods for Modern American Homes.
              </h1>

              <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                Curated apparel, natural jute storage, full-grain leather travel gear, hand-stitched Kantha throws, acacia serveware, and walnut desk essentials—built to sell in the US via domestic dropshipping, direct export, or referral links.
              </p>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <a
                  href="#collection"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0F3F22] transition-colors whitespace-nowrap"
                >
                  <span>Shop the 6 Essentials</span>
                  <ArrowRight className="h-4 w-4" />
                </a>

                <a
                  href="#playbook"
                  className="text-sm font-semibold text-slate-900 hover:text-[#14532D] hover:underline underline-offset-4 whitespace-nowrap"
                >
                  Explore BD Profit Margins
                </a>
              </div>

              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
                <span>6 Proven US Categories</span>
                <span aria-hidden="true">·</span>
                <span>2–5 Day US Dropship &amp; DHL Express</span>
                <span aria-hidden="true">·</span>
                <span>USD Payouts via Payoneer / Stripe</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <button
                type="button"
                onClick={() => setSelectedProduct(heroFeature)}
                className="group relative w-full h-full min-h-[340px] lg:min-h-[460px] overflow-hidden rounded-2xl bg-[#ECE9E2] text-left block"
              >
                {brokenImages[heroFeature.id] ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#ECE9E2]">
                    <Package className="h-10 w-10 text-slate-500 mb-3" />
                    <span className="font-display text-xl text-slate-800">{heroFeature.name}</span>
                  </div>
                ) : (
                  <img
                    src={heroFeature.image}
                    alt={heroFeature.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setBrokenImages(prev => ({ ...prev, [heroFeature.id]: true }))
                    }
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 sm:p-8 text-white">
                  <p className="text-xs uppercase tracking-widest text-white/80">
                    Flagship Release · Direct Export
                  </p>
                  <div className="mt-1 flex items-baseline justify-between gap-4">
                    <span className="font-display text-xl sm:text-2xl font-semibold">
                      {heroFeature.name}
                    </span>
                    <span className="text-base font-semibold tabular-nums shrink-0">
                      ${heroFeature.priceUsd.toFixed(2)}
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </section>

        {/* Section 2: Featured 6-Product Collection Grid */}
        <section id="collection" className="mx-auto max-w-7xl px-6 lg:px-10 py-14 lg:py-16 border-t border-slate-200 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#14532D]">
                The Collection
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900">
                Six High-Demand US Products
              </h2>
            </div>

            {/* Interactive Controls: Filter Tabs + Search + Sort */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex flex-wrap gap-1 p-1 bg-[#F3F1EC] rounded-lg">
                {[
                  { id: 'all' as const, label: 'All (6)' },
                  { id: 'dropship' as const, label: 'US Dropship' },
                  { id: 'export' as const, label: 'Direct Export' },
                  { id: 'referral' as const, label: 'Referral Hybrid' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterModel(tab.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      filterModel === tab.id
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Search goods..."
                  aria-label="Search the six products"
                  className="w-44 sm:w-52 rounded-lg border border-slate-200 bg-white pl-8 pr-3 py-2 text-xs text-slate-900 focus:border-[#14532D] focus:outline-none"
                />
              </div>

              <select
                value={sortBy}
                onChange={e =>
                  setSortBy(e.target.value as 'featured' | 'price_asc' | 'price_desc' | 'margin')
                }
                aria-label="Sort products"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-[#14532D] focus:outline-none"
              >
                <option value="featured">Sort: Curated</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="margin">Highest BD Margin</option>
              </select>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-3">
              <p className="text-sm font-medium text-slate-700">
                No products match your current filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilterModel('all');
                  setSearchTerm('');
                }}
                className="rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white"
              >
                Show All 6 Products
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProducts.map(product => {
                const netMarginUsd =
                  product.priceUsd -
                  product.bangladeshPlaybook.landedCostUsd -
                  product.bangladeshPlaybook.usShippingCostUsd;

                return (
                  <article
                    key={product.id}
                    className="group flex flex-col justify-between bg-white rounded-xl border border-slate-200/80 overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="block w-full aspect-[4/3] overflow-hidden bg-[#F3F1EC] text-left"
                      >
                        {brokenImages[product.id] ? (
                          <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center bg-[#F3F1EC]">
                            <Package className="h-8 w-8 text-slate-500 mb-2" />
                            <span className="text-xs font-semibold text-slate-700">
                              {product.name}
                            </span>
                          </div>
                        ) : (
                          <img
                            src={product.image}
                            alt={product.imageAlt}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setBrokenImages(prev => ({ ...prev, [product.id]: true }))
                            }
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        )}
                      </button>

                      <div className="p-5 space-y-2.5">
                        {/* Clean unboxed metadata with typographic separators */}
                        <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-slate-500">
                          <span>{product.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{product.fulfillmentLabel}</span>
                        </div>

                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="text-base font-semibold text-slate-900 leading-snug">
                            <button
                              type="button"
                              onClick={() => setSelectedProduct(product)}
                              className="text-left hover:text-[#14532D] transition-colors"
                            >
                              {product.name}
                            </button>
                          </h3>
                          <span className="text-[15px] font-semibold text-slate-900 tabular-nums shrink-0">
                            ${product.priceUsd.toFixed(2)}
                          </span>
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                          {product.tagline}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-[#14532D] tabular-nums">
                        Est. ${netMarginUsd} BD margin
                      </span>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-slate-400 hover:text-slate-950 transition-colors whitespace-nowrap"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleAddToBag(
                              product,
                              product.variants.options[0] || 'Standard',
                              1
                            )
                          }
                          className="rounded-lg bg-[#14532D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0F3F22] transition-colors whitespace-nowrap"
                        >
                          Add to Bag
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Section 3: Bangladesh Operator Playbook, Unit Economics & Referral Partner Hub */}
        <SellerPlaybookSection
          referralCode={referralCode}
          onReferralCodeChange={setReferralCode}
          recentOrdersCount={ordersHistory.length}
        />
      </main>

      {/* Quiet American Boutique Footer */}
      <footer className="border-t border-slate-200 bg-[#FAF9F6] text-slate-600">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2">
            <p className="font-display text-lg font-semibold text-slate-900">
              Mercer &amp; Loom
            </p>
            <p className="text-xs leading-relaxed max-w-xs">
              Curated six-piece collection crafted for American households and operated from Bangladesh via US 3PL fulfillment, direct DHL air export, and affiliate referrals.
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <p className="font-semibold uppercase tracking-wider text-slate-900">
              US Customer Care
            </p>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyModal('shipping')}
                  className="hover:text-slate-950 hover:underline underline-offset-4"
                >
                  US Shipping &amp; 30-Day Returns
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setIsBagOpen(true)}
                  className="hover:text-slate-950 hover:underline underline-offset-4"
                >
                  View Shopping Bag ({totalBagItems})
                </button>
              </li>
              <li>
                <a
                  href="#collection"
                  className="hover:text-slate-950 hover:underline underline-offset-4"
                >
                  Browse All 6 Essentials
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2 text-xs">
            <p className="font-semibold uppercase tracking-wider text-slate-900">
              Bangladesh Seller &amp; Partner Resources
            </p>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyModal('payouts')}
                  className="hover:text-slate-950 hover:underline underline-offset-4"
                >
                  US Payouts (Payoneer / Wise / Stripe)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyModal('referral')}
                  className="hover:text-slate-950 hover:underline underline-offset-4"
                >
                  Affiliate &amp; Wholesale Terms
                </button>
              </li>
              <li>
                <a
                  href="#referral"
                  className="hover:text-slate-950 hover:underline underline-offset-4"
                >
                  Generate Partner Link
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200 py-5 px-6 lg:px-10 mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>© {new Date().getFullYear()} Mercer &amp; Loom Goods. All rights reserved.</span>
          <span>USD Retail · Ships Across All 50 US States</span>
        </div>
      </footer>

      {/* Contiguous Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        referralCode={referralCode}
        onClose={() => setSelectedProduct(null)}
        onAddToBag={handleAddToBag}
      />

      {/* Slide-Over Shopping Bag & US Checkout Drawer */}
      <CartDrawer
        isOpen={isBagOpen}
        items={cartItems}
        referralCode={referralCode}
        onClose={() => setIsBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onOrderConfirmed={handleOrderConfirmed}
      />

      {/* Store Policy / Bangladesh Seller Setup Modal */}
      {policyModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPolicyModal(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-2xl space-y-4"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-display text-xl font-semibold text-slate-900">
                {POLICY_MODAL_COPY[policyModal].title}
              </h2>
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                aria-label="Close modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
              {POLICY_MODAL_COPY[policyModal].body.map(para => (
                <p key={para}>{para}</p>
              ))}
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                className="w-full rounded-lg bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F3F22] transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
