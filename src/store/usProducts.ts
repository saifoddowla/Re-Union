/**
 * Mercer & Loom — 6 Curated US-Market Products Operated from Bangladesh
 * Covers Dropshipping/POD, Direct Export/Reselling, and Partner Referral Models.
 */

import imgCrewneck from '../assets/images/prod_cotton_crewneck_1798062839242.jpg';
import imgJuteBaskets from '../assets/images/prod_jute_baskets_1798062839602.jpg';
import imgLeatherWeekender from '../assets/images/prod_leather_weekender_1798062838006.jpg';
import imgKanthaQuilt from '../assets/images/prod_kantha_quilt_1798062838381.jpg';
import imgAcaciaBoard from '../assets/images/prod_acacia_board_1798062841470.jpg';
import imgWalnutDock from '../assets/images/prod_walnut_desk_dock_1798062842137.jpg';

export type FulfillmentMode = 'dropship' | 'export' | 'referral';

export interface UsProduct {
  id: string;
  slug: string;
  sku: string;
  name: string;
  category: string;
  categoryBn: string;
  tagline: string;
  description: string;
  priceUsd: number;
  compareAtUsd?: number;
  image: string;
  imageAlt: string;
  stockLabel: string;
  variants: {
    label: string;
    options: string[];
  };
  fulfillmentMode: FulfillmentMode;
  fulfillmentLabel: string;
  fulfillmentLabelBn: string;
  shippingSla: string;
  dimensionsOrSpecs: string[];
  usTargetChannels: string[];
  bangladeshPlaybook: {
    sourcingOrigin: string;
    landedCostUsd: number;
    usShippingCostUsd: number;
    referralCommissionPct: number;
    whyItWinsUs: string;
    howToOperateBn: string;
  };
}

export const US_STORE_PRODUCTS: UsProduct[] = [
  {
    id: 'prod-1',
    slug: 'heritage-heavyweight-cotton-crewneck',
    sku: 'ML-APP-400',
    name: '400gsm Heritage Cotton Crewneck',
    category: 'Apparel',
    categoryBn: 'পোশাক ও স্ট্রিটওয়্যার',
    tagline: 'Garment-dyed combed ring-spun fleece with structured drop-shoulder fit.',
    description:
      'Cut from 400gsm brushed organic-blend ring-spun fleece, pre-shrunk and enzyme-washed for broken-in softness from day one. Designed for everyday American casualwear without synthetic sheen.',
    priceUsd: 54,
    compareAtUsd: 72,
    image: imgCrewneck,
    imageAlt: 'Folded olive-charcoal 400gsm heavyweight cotton crewneck sweatshirt beside dark oak hanger on limestone surface',
    stockLabel: 'In Stock · Ships in 48h',
    variants: {
      label: 'Size & Wash',
      options: ['Medium · Washed Olive', 'Large · Washed Olive', 'Large · Charcoal Ink', 'XL · Oatmeal Heather']
    },
    fulfillmentMode: 'dropship',
    fulfillmentLabel: 'US Dropship / POD',
    fulfillmentLabelBn: 'আমেরিকান ওয়্যারহাউস ড্রপশিপ / POD',
    shippingSla: '2–4 Business Days (USPS / UPS Ground from NC & CA)',
    dimensionsOrSpecs: [
      '400gsm 85% Combed Ring-Spun Cotton / 15% Recycled Poly',
      'Double-needle ribbed cuffs and collar',
      'Machine wash cold, tumble dry low',
      'Free 30-day US exchanges'
    ],
    usTargetChannels: ['Shopify US D2C', 'TikTok Shop US', 'Printful / Printify POD'],
    bangladeshPlaybook: {
      sourcingOrigin: 'US Print-on-Demand Fulfillment or Gazipur Knitwear Bulk to US 3PL',
      landedCostUsd: 21,
      usShippingCostUsd: 6,
      referralCommissionPct: 18,
      whyItWinsUs: 'US consumers pay $48–$68 easily for 400gsm boxy basics; zero expiry and high repeat orders.',
      howToOperateBn: 'আমেরিকান Printful/Printify দিয়ে পুঁজি ছাড়া ড্রপশিপ করা যায়, অথবা গাজীপুর/নারায়ণগঞ্জ থেকে প্রাইভেট লেবেল বাল্ক পাঠিয়ে Amazon FBA-তে বিক্রি করা যায়।'
    }
  },
  {
    id: 'prod-2',
    slug: 'sylhet-woven-jute-basket-trio',
    sku: 'ML-HOM-302',
    name: 'Hand-Woven Golden Jute Basket Trio',
    category: 'Home Decor',
    categoryBn: 'ইকো হোম ডেকোর',
    tagline: 'Three nested architectural storage baskets braided from natural golden jute.',
    description:
      'Sustainably harvested golden jute fiber spun into thick braided cord and coiled by master weavers. Sized for throws, nursery toys, indoor planters, and open-shelf organization.',
    priceUsd: 68,
    compareAtUsd: 92,
    image: imgJuteBaskets,
    imageAlt: 'Three nested hand-woven golden jute storage baskets with braided handles on sunlit warm plaster floor',
    stockLabel: 'In Stock · Artisan Batch',
    variants: {
      label: 'Finish Trim',
      options: ['Natural Golden Jute (Set of 3)', 'Natural + Ivory Stitch (Set of 3)', 'Natural + Charcoal Base (Set of 3)']
    },
    fulfillmentMode: 'export',
    fulfillmentLabel: 'Direct BD Export',
    fulfillmentLabelBn: 'বাংলাদেশ থেকে সরাসরি এক্সপোর্ট',
    shippingSla: '5–7 Business Days (DHL Express) or 2–3 Days (US 3PL)',
    dimensionsOrSpecs: [
      'Large 16" × 14" · Medium 13" × 12" · Small 10" × 10"',
      '100% biodegradable Bengal golden jute',
      'Nests flat inside 1 compact carton to cut air freight',
      'Reinforced double-braided carry handles'
    ],
    usTargetChannels: ['Etsy US', 'Amazon Home', 'Shopify Boutique', 'Faire Wholesale'],
    bangladeshPlaybook: {
      sourcingOrigin: 'Bogura / Faridpur / Dhaka Jute Craft Clusters (Direct Artisan Export)',
      landedCostUsd: 16,
      usShippingCostUsd: 14,
      referralCommissionPct: 20,
      whyItWinsUs: 'Plastic-free eco home organization is booming in the US (Target/West Elm look); nests tightly for low freight.',
      howToOperateBn: 'বিশ্বসেরা সোনালি পাট বাংলাদেশের একচেটিয়া শক্তি। নেস্টেড (একটার ভেতর একটা) প্যাকেজিংয়ে শিপিং খরচ কম এবং আমেরিকায় ৩–৪ গুণ লাভে বিক্রি হয়।'
    }
  },
  {
    id: 'prod-3',
    slug: 'atelier-full-grain-leather-weekender',
    sku: 'ML-TRV-108',
    name: 'Full-Grain Leather Weekender Duffel',
    category: 'Travel Goods',
    categoryBn: 'লেদার ট্রাভেল ব্যাগ',
    tagline: 'Vegetable-tanned cowhide cabin duffel fitted with solid cast brass hardware.',
    description:
      'Built for overhead bins and weekend road trips. Hand-cut from rich vegetable-tanned full-grain hides that develop a warm patina over decades, lined in heavy cotton twill with a padded 16" laptop sleeve.',
    priceUsd: 185,
    compareAtUsd: 260,
    image: imgLeatherWeekender,
    imageAlt: 'Cognac brown full-grain vegetable-tanned leather weekender bag with solid brass buckles on travertine bench',
    stockLabel: 'Limited Run · In Stock',
    variants: {
      label: 'Leather Hide',
      options: ['Cognac Chestnut · Brass', 'Espresso Saddle · Brass', 'Black Onyx · Brushed Nickel']
    },
    fulfillmentMode: 'export',
    fulfillmentLabel: 'Direct Export / Private Label',
    fulfillmentLabelBn: 'এক্সপোর্ট গ্রেড প্রাইভেট লেবেল',
    shippingSla: '4–6 Business Days (DHL Air Express Insured)',
    dimensionsOrSpecs: [
      '21" L × 11" W × 10.5" H (TSA Carry-On Compliant)',
      '100% Vegetable-Tanned Full-Grain Cowhide',
      'Solid brass buckles, YKK metal zippers & luggage pass-through',
      '5-Year stitching and hardware guarantee'
    ],
    usTargetChannels: ['Shopify Luxury D2C', 'Amazon Handmade', 'Corporate Gift B2B'],
    bangladeshPlaybook: {
      sourcingOrigin: 'Savar BSCIC / Hazaribagh Export Leather Workshops',
      landedCostUsd: 46,
      usShippingCostUsd: 24,
      referralCommissionPct: 16,
      whyItWinsUs: 'American buyers regularly pay $180–$320 for genuine full-grain leather bags; unbeatable Bangladeshi leather margin.',
      howToOperateBn: 'সাভারের এক্সপোর্ট-গ্রেড চামড়া কারখানা থেকে নিজস্ব ব্র্যান্ড নামে অর্ডার তৈরি করে সরাসরি আমেরিকান ক্রেতা বা বুটিক স্টোরে উচ্চ মুনাফায় বিক্রি সম্ভব।'
    }
  },
  {
    id: 'prod-4',
    slug: 'nakshi-kantha-organic-quilt-throw',
    sku: 'ML-TEX-204',
    name: 'Hand-Stitched Organic Kantha Throw',
    category: 'Bedding & Throws',
    categoryBn: 'হস্তশিল্প কাঁথা ও বেডিং',
    tagline: 'Reversible three-layer organic cotton quilt finished with fine running stitches.',
    description:
      'Every throw takes an artisan up to seven days of quiet hand-stitching. Crafted from breathable organic cotton muslin in indigo and warm bone tones—lightweight enough for summer nights and ideal as a textured sofa layer.',
    priceUsd: 98,
    compareAtUsd: 135,
    image: imgKanthaQuilt,
    imageAlt: 'Indigo and ivory hand-stitched organic Kantha cotton quilt throw draped over light oak bench in sunlit loft',
    stockLabel: 'In Stock · Artisan Signed',
    variants: {
      label: 'Colorway & Size',
      options: ['Indigo / Warm Ivory · Throw (60"×80")', 'Indigo / Warm Ivory · Queen (90"×108")', 'Terracotta / Ivory · Throw (60"×80")']
    },
    fulfillmentMode: 'export',
    fulfillmentLabel: 'Artisanal Resell & Export',
    fulfillmentLabelBn: 'হস্তশিল্প রিসেলিং ও এক্সপোর্ট',
    shippingSla: '5–7 Business Days (Tracked Air Express)',
    dimensionsOrSpecs: [
      '100% GOTS-grade breathable organic cotton voile',
      'Reversible dual-tone indigo and natural ivory face',
      'Authentic running-stitch quilting by Rajshahi & Jessore artisans',
      'Lightweight 2.4 lbs folded parcel for economical air shipping'
    ],
    usTargetChannels: ['Etsy US', 'Anthropologie-Style Boutiques', 'Pinterest Shopping'],
    bangladeshPlaybook: {
      sourcingOrigin: 'Rajshahi / Jessore / Jamalpur Women Artisan Cooperatives',
      landedCostUsd: 22,
      usShippingCostUsd: 16,
      referralCommissionPct: 22,
      whyItWinsUs: 'Authentic hand-quilted Kantha commands premium boutique prices in the US because machines cannot replicate its drape.',
      howToOperateBn: 'রাজশাহী ও যশোরের ঐতিহ্যবাহী নকশিকাঁথা ওজনে হালকা হওয়ায় এয়ার শিপিং সাশ্রয়ী এবং আমেরিকার Etsy/বোহো হোম ডেকোর মার্কেটে দারুণ চাহিদাসম্পন্ন।'
    }
  },
  {
    id: 'prod-5',
    slug: 'live-edge-acacia-charcuterie-board',
    sku: 'ML-KIT-512',
    name: 'Live-Edge Acacia Charcuterie Board',
    category: 'Kitchen & Dining',
    categoryBn: 'কিচেন ও ডাইনিং ওয়্যার',
    tagline: 'Hand-carved solid hardwood serving paddle sealed in food-safe beeswax.',
    description:
      'Finished with organic beeswax and cold-pressed mineral oil to showcase natural golden-brown grain. Sized generously for cheese spreads, sourdough, and weekend hosting.',
    priceUsd: 52,
    compareAtUsd: 68,
    image: imgAcaciaBoard,
    imageAlt: 'Hand-carved live-edge acacia wood charcuterie serving board on matte marble counter in morning light',
    stockLabel: 'In Stock · Ships in 48h',
    variants: {
      label: 'Edition',
      options: ['18" Live-Edge Paddle + Brass Knife', '22" Entertainer Board', '18" Board (Custom Laser Monogram)']
    },
    fulfillmentMode: 'dropship',
    fulfillmentLabel: 'US 3PL / Dropship Ready',
    fulfillmentLabelBn: 'আমেরিকান ওয়্যারহাউস / গিফট ড্রপশিপ',
    shippingSla: '2–5 Business Days (US Fulfillment Partner)',
    dimensionsOrSpecs: [
      '18" × 10" × 0.85" sustainably harvested acacia hardwood',
      '100% food-safe raw beeswax & mineral oil seal',
      'Includes solid brass cheese spreader and leather hang loop',
      'Gift-boxed for US weddings and housewarmings'
    ],
    usTargetChannels: ['Amazon Gifts', 'Etsy Custom Engraving', 'Shopify Wedding Registry'],
    bangladeshPlaybook: {
      sourcingOrigin: 'US Kitchenware Dropship Hub or Chattogram / Dhaka Hardwood Woodcraft',
      landedCostUsd: 15,
      usShippingCostUsd: 7,
      referralCommissionPct: 18,
      whyItWinsUs: 'Housewarming, wedding, and Q4 holiday gifting keeps charcuterie boards a top evergreen US bestseller.',
      howToOperateBn: 'কাস্টম নাম খোদাই (Laser Engraving) বা ব্রাস ছুরি সেটসহ গিফট বক্স হিসেবে US ওয়্যারহাউস ড্রপশিপিং বা Etsy-তে সারা বছর বিক্রি হয়।'
    }
  },
  {
    id: 'prod-6',
    slug: 'walnut-magsafe-ergonomic-desk-dock',
    sku: 'ML-WFM-601',
    name: 'Walnut & Aluminum MagSafe Desk Dock',
    category: 'Workspace Tech',
    categoryBn: 'ওয়ার্ক ফ্রম হোম টেক',
    tagline: 'Solid walnut base with anodized aluminum laptop riser and 15W magnetic charger.',
    description:
      'Unclutter modern home offices with an elevated aluminum laptop deck paired with an integrated 15W Qi2 magnetic phone mount. Weighted walnut timber anchors cables neatly out of sight.',
    priceUsd: 79,
    compareAtUsd: 105,
    image: imgWalnutDock,
    imageAlt: 'Minimalist American walnut wood and brushed aluminum MagSafe charging desk dock and laptop stand on concrete desk',
    stockLabel: 'In Stock · Fast US Dispatch',
    variants: {
      label: 'Finish & Adapter',
      options: ['American Walnut · Silver Aluminum', 'American Walnut · Space Black', 'Dock + Braided 60W USB-C Cable']
    },
    fulfillmentMode: 'referral',
    fulfillmentLabel: 'Dropship & Referral Hybrid',
    fulfillmentLabelBn: 'ড্রপশিপিং ও অ্যাফিলিয়েট রেফারেল',
    shippingSla: '2–4 Business Days (Domestic US Warehouse / Partner)',
    dimensionsOrSpecs: [
      'Fits MacBook & Windows laptops 13" to 16"',
      'Qi2 / MagSafe 15W fast wireless magnetic alignment',
      'FSC-certified American black walnut + bead-blasted 6061 aluminum',
      'Includes 1-year US replacement coverage'
    ],
    usTargetChannels: ['US Dropship (Zendrop/CJ)', 'Amazon Associates Referral', 'YouTube / Tech Setup Links'],
    bangladeshPlaybook: {
      sourcingOrigin: 'US Warehouse Dropship (CJ / Zendrop) + Direct Partner Affiliate Program',
      landedCostUsd: 29,
      usShippingCostUsd: 6,
      referralCommissionPct: 20,
      whyItWinsUs: 'Remote workers and Apple users in the US actively buy clean desk setups via search, Instagram Reels, and setup guides.',
      howToOperateBn: 'বাংলাদেশ থেকে কোনো পণ্য শিপ না করেই সরাসরি US ওয়্যারহাউস ড্রপশিপিং বা Amazon/ব্র্যান্ড রেফারেল লিংকের মাধ্যমে প্রতি সেলে ডলার ইনকাম করা যায়।'
    }
  }
];

export const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY', 'DC'
];
