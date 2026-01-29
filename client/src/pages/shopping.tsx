import { Search, ShoppingCart, Package, Ticket, Store, Gift, ChevronLeft, X, ChevronRight, ArrowUpDown, SlidersHorizontal, ChevronDown, Clock, Heart, Pencil, Play, Copy, Check, Info, ThumbsDown, ThumbsUp, RefreshCw } from "lucide-react";
import { Link } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import type { Product, Promotion, CashbackBrand, Category, KevelProductAd } from "@shared/schema";
import { UserSettingsModal, loadUserSettings, saveUserSettings, type UserSettings } from "../components/UserSettingsModal";

// Default Kevel Ad Request configuration
const DEFAULT_AD_REQUEST = {
  user: {
    key: "abc123"
  },
  enableBotFiltering: true,
  consent: {
    gdpr: true
  },
  placements: [
    {
      divName: "products",
      networkId: 11853,
      siteId: 1307101,
      adTypes: [18],
      eventIds: [67],
      count: 5
    }
  ]
};

// Default Sponsored Brands Ad Request configuration
const DEFAULT_SPONSORED_BRANDS_REQUEST = {
  user: {
    key: "abc123"
  },
  enableBotFiltering: true,
  consent: {
    gdpr: true
  },
  placements: [
    {
      divName: "sponsored_brands",
      networkId: 11853,
      siteId: 1307101,
      adTypes: [8],
      eventIds: [67]
    }
  ]
};

// Store data for search page
const FEATURED_STORES = [
  { id: 1, name: "Samsung", color: "#1428A0", textColor: "white" },
  { id: 2, name: "Amazon", color: "#C9A227", textColor: "white", icon: "amazon" },
  { id: 3, name: "Magalu", color: "#0086FF", textColor: "white" },
  { id: 4, name: "Shopee", color: "#EE4D2D", textColor: "white" },
  { id: 5, name: "Casas Bahia", color: "#1E3A8A", textColor: "white", icon: "cb" },
  { id: 6, name: "Hype", color: "#1A2E35", textColor: "#00D9A5" },
  { id: 7, name: "Natura", color: "#FF6B00", textColor: "white" },
];

// Store logos for search results
const SEARCH_STORES = [
  { id: 1, name: "iPlace", logo: "iPlace", bgColor: "#000", cashback: "1% de cashback" },
  { id: 2, name: "Magazine Luiza", logo: "magalu", bgColor: "#0086FF", cashback: "10% de cashback (Era...)" },
  { id: 3, name: "Casas Bahia", logo: "CB", bgColor: "#1E3A8A", cashback: "Em até 10x sem juros" },
  { id: 4, name: "Amazon", logo: "amazon", bgColor: "#C9A227", cashback: "6% de cashback (Era 2..." },
];

// Sponsored Brands data (iPhone products from Casas Bahia)
const SPONSORED_BRAND = {
  logo: "https://imgs.casasbahia.com.br/images/CasasBahia/brand/logo.svg",
  name: "Casas Bahia",
  cta: "Confira os novos iPhones",
  products: [
    {
      id: "prod_021",
      name: "iPhone 17 Pro 256GB Laranja",
      price: 8499.00,
      originalPrice: 9499.00,
      discount: 11,
      installments: 12,
      image: "https://www.apple.com/v/iphone-17-pro/d/images/overview/contrast/iphone_17_pro__dwccrdina7qu_large_2x.jpg"
    },
    {
      id: "prod_022", 
      name: "iPhone 17 Air 256GB Cloud White",
      price: 7999.00,
      originalPrice: 8999.00,
      discount: 11,
      installments: 12,
      image: "https://www.apple.com/v/iphone-17-pro/d/images/overview/contrast/iphone_air__fe2gdmh5u5qy_large_2x.jpg"
    },
    {
      id: "prod_023",
      name: "iPhone 17 256GB Lavanda",
      price: 7499.00,
      originalPrice: 8499.00,
      discount: 12,
      installments: 12,
      image: "https://www.apple.com/v/iphone-17/d/images/overview/contrast/iphone_17__ck7zzemcw37m_large_2x.jpg"
    }
  ]
};

// Sample search results
const SAMPLE_PRODUCTS = [
  {
    id: 1,
    name: 'Apple iPhone 14 128GB 6,1" 12MP Meia-noite',
    originalPrice: 4786.22,
    price: 3719.00,
    discount: 22,
    installments: 24,
    image: "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-14-finish-select-202209-6-1inch-midnight?wid=400"
  },
  {
    id: 2,
    name: 'Apple iPhone 14 128GB 6,1" 12MP Estelar',
    originalPrice: 4786.22,
    price: 3719.00,
    discount: 22,
    installments: 24,
    image: "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-14-finish-select-202209-6-1inch-starlight?wid=400"
  },
  {
    id: 3,
    name: 'Apple iPhone 14 128GB 6,1" 12MP Verde',
    originalPrice: 4786.22,
    price: 3719.00,
    discount: 22,
    installments: 24,
    image: "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-14-finish-select-202209-6-1inch-green?wid=400"
  },
  {
    id: 4,
    name: 'Apple iPhone 14 128GB 6,1" 12MP Rosa',
    originalPrice: 4786.22,
    price: 3719.00,
    discount: 22,
    installments: 24,
    image: "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-14-finish-select-202209-6-1inch-pink?wid=400"
  },
  {
    id: 5,
    name: 'Apple iPhone 15 Pro 256GB Titânio Natural',
    originalPrice: 8999.00,
    price: 7499.00,
    discount: 17,
    installments: 12,
    image: "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-1inch-naturaltitanium?wid=400"
  },
  {
    id: 6,
    name: 'Apple iPhone 15 128GB Azul',
    originalPrice: 5999.00,
    price: 4999.00,
    discount: 17,
    installments: 12,
    image: "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-finish-select-202309-6-1inch-blue?wid=400"
  },
];

// Product type for PDP
type ProductForPDP = {
  id: string;
  name: string;
  brandName: string;
  price: number;
  cashPrice: number;
  installmentPrice: number;
  installmentTerm: number;
  image: string;
  badgeText?: string;
  clickUrl?: string;
};

export default function Shopping() {
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAdRequestEditor, setShowAdRequestEditor] = useState(false);
  const [showClickNotification, setShowClickNotification] = useState(false);
  const [showBlockNotification, setShowBlockNotification] = useState(false);
  const [showLikeNotification, setShowLikeNotification] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductForPDP | null>(null);
  const [userSettings, setUserSettings] = useState<UserSettings>(loadUserSettings);
  const [adRequestConfig, setAdRequestConfig] = useState(() => {
    try {
      const saved = localStorage.getItem("kevel_ad_request");
      return saved ? JSON.parse(saved) : DEFAULT_AD_REQUEST;
    } catch { return DEFAULT_AD_REQUEST; }
  });
  const [sponsoredBrandsConfig, setSponsoredBrandsConfig] = useState(() => {
    try {
      const saved = localStorage.getItem("kevel_sponsored_brands_request");
      return saved ? JSON.parse(saved) : DEFAULT_SPONSORED_BRANDS_REQUEST;
    } catch { return DEFAULT_SPONSORED_BRANDS_REQUEST; }
  });
  const [lastAdResponse, setLastAdResponse] = useState<unknown>(null);
  const [searchMode, setSearchMode] = useState<'closed' | 'open' | 'results'>('closed');
  const [searchQuery, setSearchQuery] = useState("");
  const [searchHistory, setSearchHistory] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("search_history") || "[]");
    } catch { return []; }
  });
  const queryClient = useQueryClient();

  // Show click tracked notification
  const handleAdClick = () => {
    setShowClickNotification(true);
    setTimeout(() => setShowClickNotification(false), 5000);
  };

  const handleSearch = (query: string) => {
    if (!query.trim()) return;
    setSearchQuery(query);
    setSearchMode('results');
    // Add to history
    const newHistory = [query, ...searchHistory.filter(h => h !== query)].slice(0, 10);
    setSearchHistory(newHistory);
    localStorage.setItem("search_history", JSON.stringify(newHistory));
  };

  const clearHistoryItem = (item: string) => {
    const newHistory = searchHistory.filter(h => h !== item);
    setSearchHistory(newHistory);
    localStorage.setItem("search_history", JSON.stringify(newHistory));
  };

  const closeSearch = () => {
    setSearchMode('closed');
    setSearchQuery("");
  };

  // Save settings to localStorage when they change
  const handleSaveSettings = (settings: UserSettings) => {
    setUserSettings(settings);
    saveUserSettings(settings);
    // Invalidate ads query to refetch with new user key
    queryClient.invalidateQueries({ queryKey: ["/api/ads/products"] });
  };

  // Block advertiser - add to user.custom.blockedAdvertisers and sync to Kevel
  const handleBlockAdvertiser = async (advertiserId: number) => {
    if (!advertiserId) return;
    
    const currentBlocked = Array.isArray(userSettings.custom?.blockedAdvertisers) 
      ? (userSettings.custom.blockedAdvertisers as number[]) 
      : [];
    
    const newBlocked = [...currentBlocked, advertiserId].filter((v, i, a) => a.indexOf(v) === i);
    
    const updatedCustom = {
      ...userSettings.custom,
      blockedAdvertisers: newBlocked
    };
    
    const updatedSettings = {
      ...userSettings,
      custom: updatedCustom
    };
    
    setUserSettings(updatedSettings);
    saveUserSettings(updatedSettings);
    
    // Sync to Kevel UserDB using the same sync endpoint as User Settings
    if (userSettings.key) {
      try {
        await fetch('/api/userdb/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userKey: userSettings.key,
            custom: updatedCustom
          })
        });
      } catch (e) {
        console.error('Failed to sync blockedAdvertisers to Kevel:', e);
      }
    }
    
    // Show notification
    setShowBlockNotification(true);
    setTimeout(() => setShowBlockNotification(false), 3000);
    
    // Refetch ads to exclude the blocked advertiser
    queryClient.invalidateQueries({ queryKey: ["/api/ads/products"] });
  };

  // Like advertiser - could be used for personalization
  const handleLikeAdvertiser = (advertiserId: number) => {
    if (!advertiserId) return;
    
    const currentLiked = Array.isArray(userSettings.custom.likedAdvertisers) 
      ? (userSettings.custom.likedAdvertisers as number[]) 
      : [];
    
    const updatedSettings = {
      ...userSettings,
      custom: {
        ...userSettings.custom,
        likedAdvertisers: [...currentLiked, advertiserId].filter((v, i, a) => a.indexOf(v) === i)
      }
    };
    
    setUserSettings(updatedSettings);
    saveUserSettings(updatedSettings);
    
    // Show notification
    setShowLikeNotification(true);
    setTimeout(() => setShowLikeNotification(false), 3000);
  };

  // Get blocked advertisers from custom properties
  const blockedAdvertisers = Array.isArray(userSettings.custom?.blockedAdvertisers) 
    ? (userSettings.custom.blockedAdvertisers as number[]) 
    : [];

  // Stringify blocked advertisers for stable query key comparison
  const blockedAdvertisersKey = JSON.stringify(blockedAdvertisers);

  // Fetch product ads from Kevel API with custom config
  const { data: adProducts = [], isLoading: adsLoading, refetch: refetchAds } = useQuery<KevelProductAd[]>({
    queryKey: ["/api/ads/products", JSON.stringify(adRequestConfig), userSettings.key, blockedAdvertisersKey],
    queryFn: async () => {
      // Build request with user key and blocked advertisers
      const adConfigWithBlock = adRequestConfig as typeof adRequestConfig & { block?: { advertisers?: number[] } };
      const requestBody = {
        ...adRequestConfig,
        user: { ...adRequestConfig.user, key: userSettings.key || adRequestConfig.user.key },
        ...(blockedAdvertisers.length > 0 && {
          block: {
            ...(adConfigWithBlock.block || {}),
            advertisers: blockedAdvertisers
          }
        })
      };
      
      const response = await fetch("/api/ads/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customRequest: requestBody })
      });
      if (!response.ok) throw new Error("Failed to fetch ads");
      const data = await response.json();
      return data;
    }
  });
  
  // Save ad request config and optionally set ads from response
  const handleSaveAdRequest = (config: typeof DEFAULT_AD_REQUEST, rawResponse?: unknown) => {
    setAdRequestConfig(config);
    localStorage.setItem("kevel_ad_request", JSON.stringify(config));
    
    // If we have a raw response, transform it and set it directly
    if (rawResponse && typeof rawResponse === 'object' && rawResponse !== null) {
      const resp = rawResponse as { decisions?: { products?: Array<{ adId: number; advertiserId: number; clickUrl: string; impressionUrl: string; contents: Array<{ data: Record<string, unknown> }> }> } };
      if (resp.decisions?.products) {
        const products: KevelProductAd[] = resp.decisions.products.map((ad) => {
          const data = ad.contents[0]?.data || {};
          return {
            id: (data.ctproduct_id as string) || String(ad.adId),
            name: (data.ctproduct_name as string) || "Product",
            price: ((data.ctretail_price as number) || 0) / 100,
            cashPrice: ((data.ctcash_price as number) || 0) / 100,
            installmentPrice: ((data.ctinstallment_price as number) || 0) / 100,
            installmentTerm: (data.ctinstallment_term as number) || 12,
            image: (data.ctproduct_image_url as string) || "",
            brandName: (data.ctbrand_name as string) || "",
            badgeText: data.ctbadge_text as string | undefined,
            clickUrl: ad.clickUrl,
            impressionUrl: ad.impressionUrl,
            advertiserId: ad.advertiserId || 0
          };
        });
        // Update the query cache directly with the new products
        queryClient.setQueryData(["/api/ads/products", JSON.stringify(config), userSettings.key, blockedAdvertisersKey], products);
      }
    } else {
      // Otherwise invalidate to refetch
      queryClient.invalidateQueries({ queryKey: ["/api/ads/products"] });
    }
  };

  // Fetch sponsored brands from Kevel API
  const { data: sponsoredBrandsData, isLoading: sponsoredBrandsLoading } = useQuery({
    queryKey: ["/api/ads/sponsored-brands", JSON.stringify(sponsoredBrandsConfig), userSettings.key, blockedAdvertisersKey],
    queryFn: async () => {
      // Build request with user key and blocked advertisers
      const sbConfigWithBlock = sponsoredBrandsConfig as typeof sponsoredBrandsConfig & { block?: { advertisers?: number[] } };
      const requestBody = {
        ...sponsoredBrandsConfig,
        user: { ...sponsoredBrandsConfig.user, key: userSettings.key || sponsoredBrandsConfig.user.key },
        ...(blockedAdvertisers.length > 0 && {
          block: {
            ...(sbConfigWithBlock.block || {}),
            advertisers: blockedAdvertisers
          }
        })
      };
      
      const response = await fetch("/api/ads/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customRequest: requestBody, returnRaw: true })
      });
      if (!response.ok) throw new Error("Failed to fetch sponsored brands");
      return response.json();
    }
  });

  // Save sponsored brands config
  const handleSaveSponsoredBrands = (config: typeof DEFAULT_SPONSORED_BRANDS_REQUEST, rawResponse?: unknown) => {
    setSponsoredBrandsConfig(config);
    localStorage.setItem("kevel_sponsored_brands_request", JSON.stringify(config));
    
    if (rawResponse) {
      queryClient.setQueryData(["/api/ads/sponsored-brands", JSON.stringify(config), userSettings.key, blockedAdvertisersKey], rawResponse);
    } else {
      queryClient.invalidateQueries({ queryKey: ["/api/ads/sponsored-brands"] });
    }
  };

  // Transform sponsored brands response to display format
  const sponsoredBrands = sponsoredBrandsData?.decisions?.sponsored_brands || [];

  const { data: promotions = [], isLoading: promotionsLoading } = useQuery<Promotion[]>({
    queryKey: ["/api/promotions"],
  });

  const { data: cashbackBrands = [], isLoading: brandsLoading } = useQuery<CashbackBrand[]>({
    queryKey: ["/api/cashback-brands"],
  });

  const { data: categories = [], isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  // If product is selected, show Product Detail Page
  if (selectedProduct) {
    return (
      <ProductDetailPage 
        product={selectedProduct}
        userKey={userSettings.key}
        onBack={() => setSelectedProduct(null)}
        onAdClick={handleAdClick}
      />
    );
  }

  // Slide container for search views
  if (searchMode !== 'closed') {
    return (
      <div className="relative w-full h-screen overflow-hidden">
        {/* Search Page */}
        <div 
          className="absolute inset-0 transition-transform duration-300 ease-out"
          style={{ 
            transform: searchMode === 'results' ? 'translateX(-100%)' : 'translateX(0)'
          }}
        >
          <SearchPage 
            searchHistory={searchHistory}
            onSearch={handleSearch}
            onClose={closeSearch}
            onClearHistoryItem={clearHistoryItem}
          />
        </div>
        
        {/* Search Results */}
        <div 
          className="absolute inset-0 transition-transform duration-300 ease-out"
          style={{ 
            transform: searchMode === 'results' ? 'translateX(0)' : 'translateX(100%)'
          }}
        >
          <SearchResults 
            query={searchQuery}
            onBack={() => setSearchMode('open')}
            onClose={closeSearch}
            sponsoredBrandsData={sponsoredBrandsData}
            sponsoredBrandsLoading={sponsoredBrandsLoading}
            sponsoredBrandsConfig={sponsoredBrandsConfig}
            onSaveSponsoredBrands={(config, rawResponse) => handleSaveSponsoredBrands(config as typeof DEFAULT_SPONSORED_BRANDS_REQUEST, rawResponse)}
            userKey={userSettings.key}
            onAdClick={handleAdClick}
            blockedAdvertisers={blockedAdvertisers}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#f0f1f5]" data-testid="page-shopping">
      {/* User Settings Modal */}
      {showSettingsModal && (
        <UserSettingsModal 
          settings={userSettings} 
          onSave={handleSaveSettings}
          onClose={() => setShowSettingsModal(false)} 
        />
      )}

      {/* Purple Header Section */}
      <div className="bg-[#820AD1] px-5 pt-14 pb-4">
        {/* Top Icons Row */}
        <div className="flex items-center justify-between mb-4">
          <button 
            className="w-[52px] h-[52px] rounded-full bg-[#9B2DD6]/60 flex items-center justify-center"
            data-testid="button-profile-shopping"
            onClick={() => setShowSettingsModal(true)}
          >
            <div className="relative">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" className="text-white">
                <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M5 20c0-4 3.5-6 7-6s7 2 7 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              <div className="absolute -top-0.5 right-0 w-2.5 h-2.5 bg-[#FF5722] rounded-full border-[1.5px] border-[#820AD1]"></div>
            </div>
          </button>
          
          <div className="flex items-center gap-7">
            <button className="text-white/95" data-testid="button-visibility">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            </button>
            <button className="text-white/95" data-testid="button-help-shopping">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10"/>
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
                <circle cx="12" cy="17" r="0.5" fill="currentColor"/>
              </svg>
            </button>
            <button className="text-white/95" data-testid="button-tasks-shopping">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2"/>
                <path d="m9 12 2 2 4-4"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Search Bar - Clickable to open search */}
        <div className="flex items-center gap-3">
          <button 
            className="flex-1 bg-white rounded-full px-4 py-3 flex items-center gap-3 text-left"
            onClick={() => setSearchMode('open')}
          >
            <Search size={20} className="text-gray-400" />
            <span className="flex-1 text-gray-400 text-[15px]">Busque no Shopping do Nu</span>
          </button>
          <button className="relative p-0.5" data-testid="button-cart">
            <ShoppingCart size={28} className="text-white" />
          </button>
        </div>

        {/* Category Icons */}
        <div className="flex justify-around mt-5 pb-1">
          <CategoryIcon icon={<Package size={24} />} label="Pedidos" testId="button-orders" />
          <CategoryIcon icon={<Ticket size={24} />} label="Cupons" testId="button-coupons" />
          <CategoryIcon icon={<Store size={24} />} label="Lojas" testId="button-stores" />
          <CategoryIcon icon={<Gift size={24} />} label="Gift Cards" testId="button-gift-cards" />
        </div>
      </div>

      {/* Ad Request Editor Modal */}
      {showAdRequestEditor && (
        <AdRequestEditorModal
          config={adRequestConfig}
          userKey={userSettings.key}
          blockedAdvertisers={blockedAdvertisers}
          onSave={handleSaveAdRequest}
          onClose={() => setShowAdRequestEditor(false)}
        />
      )}


      {/* Main Content */}
      <div className="flex-1 bg-white">
        {/* Additional Limit Section */}
        <div className="px-5 py-5">
          <div className="flex items-start justify-between mb-2">
            <h2 className="text-[20px] font-bold text-gray-900 leading-tight flex-1" data-testid="text-limit-header">
            Até R$ 3.400 de limite adicional
          </h2>
            {/* ADR Editor Button */}
            <button
              onClick={() => setShowAdRequestEditor(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#820AD1] text-white rounded-lg text-[11px] font-medium shadow-sm hover:bg-[#6B08B0] transition-colors"
              title="Edit Ad Decision Request"
            >
              <Pencil size={14} />
              <span>ADR</span>
            </button>
          </div>
          <p className="text-gray-600 text-[14px] mb-4 leading-snug">
            Até 36x na opção <span className="font-bold">Limite adicional de NuPay</span> para ter mais crédito nestes produtos.
          </p>

          {/* Products Horizontal Scroll - Kevel Ads */}
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide -mx-1 px-1">
            {adsLoading ? (
              <>
                <ProductSkeleton />
                <ProductSkeleton />
                <ProductSkeleton />
              </>
            ) : (
              adProducts.map((ad) => (
                <AdProductCard 
                  key={ad.id} 
                  ad={ad} 
                  onAdClick={handleAdClick} 
                  onProductClick={setSelectedProduct}
                  onBlockAdvertiser={handleBlockAdvertiser}
                  onLikeAdvertiser={handleLikeAdvertiser}
                />
              ))
            )}
          </div>
        </div>

        {/* Promotions Section */}
        <div className="px-5 py-5 bg-[#f0f1f5]">
          <h2 className="text-[20px] font-bold text-gray-900 mb-4" data-testid="text-promotions-header">
            Promoções da semana
          </h2>
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide -mx-1 px-1">
            {promotionsLoading ? (
              <>
                <PromotionSkeleton />
                <PromotionSkeleton />
                <PromotionSkeleton />
              </>
            ) : (
              promotions.map((promo) => (
                <PromotionCard key={promo.id} promo={promo} />
              ))
            )}
          </div>
        </div>

        {/* Recently Viewed */}
        <div className="px-5 py-5 bg-white">
          <h2 className="text-[20px] font-bold text-gray-900 mb-1">Últimos vistos</h2>
          <p className="text-gray-500 text-[14px]">Aproveite e continue suas compras</p>
        </div>

        {/* Cashback Brands */}
        <div className="px-5 py-5 bg-white">
          <h2 className="text-[20px] font-bold text-gray-900 mb-4">Cashbacks em destaque</h2>
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide -mx-1 px-1">
            {brandsLoading ? (
              <>
                <BrandSkeleton />
                <BrandSkeleton />
                <BrandSkeleton />
                <BrandSkeleton />
              </>
            ) : (
              cashbackBrands.map((brand) => (
                <CashbackBrandCard key={brand.id} brand={brand} />
              ))
            )}
          </div>
        </div>

        {/* Categories Section */}
        <div className="px-5 py-5 bg-white">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[20px] font-bold text-gray-900">Categorias</h2>
            <button className="text-[#820AD1] font-semibold text-[14px]" data-testid="button-all-categories">
              Todas as categorias
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide -mx-1 px-1">
            {categoriesLoading ? (
              <>
                <CategorySkeleton />
                <CategorySkeleton />
                <CategorySkeleton />
                <CategorySkeleton />
              </>
            ) : (
              categories.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))
            )}
          </div>
        </div>

        {/* Promo Banner at Bottom */}
        <div className="px-5 py-4 bg-[#f0f1f5]">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-1 px-1">
            <div className="min-w-[120px] bg-[#820AD1] rounded-xl px-3 py-2.5 flex items-center">
              <span className="text-white text-[12px] font-semibold">Tem no Magalu</span>
            </div>
            <div className="min-w-[100px] bg-[#0066CC] rounded-xl px-3 py-2.5 flex items-center">
              <span className="text-white text-[12px] font-semibold">magalu</span>
            </div>
            <div className="min-w-[100px] bg-white border border-gray-200 rounded-xl px-3 py-2.5 flex items-center">
              <span className="text-gray-800 text-[12px] font-semibold">Gift Cards</span>
            </div>
          </div>
        </div>

        {/* Bottom Padding for Nav */}
        <div className="h-24"></div>
      </div>

      {/* Click Tracked Notification */}
      {showClickNotification && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom">
          <div className="bg-gray-900 text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2">
            <Check size={18} className="text-green-400" />
            <span className="text-[14px] font-medium">Click tracked</span>
          </div>
        </div>
      )}

      {/* Blocked Advertiser Notification */}
      {showBlockNotification && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom">
          <div className="bg-gray-900 text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2">
            <ThumbsDown size={18} className="text-red-400" />
            <span className="text-[14px] font-medium">Anunciante bloqueado</span>
          </div>
        </div>
      )}

      {/* Liked Advertiser Notification */}
      {showLikeNotification && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom">
          <div className="bg-gray-900 text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2">
            <ThumbsUp size={18} className="text-green-400" />
            <span className="text-[14px] font-medium">Preferência salva</span>
          </div>
        </div>
      )}

      {/* Bottom Navigation - hidden when modal is open */}
      <BottomNav activeTab="shopping" hidden={showAdRequestEditor || showSettingsModal} />
    </div>
  );
}

function CategoryIcon({ icon, label, testId }: { icon: React.ReactNode; label: string; testId: string }) {
  return (
    <button className="flex flex-col items-center gap-1.5" data-testid={testId}>
      <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center text-white">
        {icon}
      </div>
      <span className="text-white text-[12px] font-medium">{label}</span>
    </button>
  );
}

// Ad Product Card with impression tracking
function AdProductCard({ 
  ad, 
  onAdClick, 
  onProductClick,
  onBlockAdvertiser,
  onLikeAdvertiser
}: { 
  ad: KevelProductAd; 
  onAdClick?: () => void; 
  onProductClick?: (product: ProductForPDP) => void;
  onBlockAdvertiser?: (advertiserId: number) => void;
  onLikeAdvertiser?: (advertiserId: number) => void;
}) {
  const [showOptions, setShowOptions] = useState(false);

  // Fire impression pixel when component mounts
  useEffect(() => {
    if (ad.impressionUrl) {
      const img = new Image();
      img.src = ad.impressionUrl;
    }
  }, [ad.impressionUrl]);

  const handleClick = () => {
    // Fire click tracking pixel
    if (ad.clickUrl) {
      fetch(ad.clickUrl, { mode: 'no-cors' }).catch(() => {});
    }
    // Show notification
    onAdClick?.();
    // Open product detail page if handler provided
    if (onProductClick) {
      onProductClick({
        id: ad.id,
        name: ad.name,
        brandName: ad.brandName,
        price: ad.price,
        cashPrice: ad.cashPrice,
        installmentPrice: ad.installmentPrice,
        installmentTerm: ad.installmentTerm,
        image: ad.image,
        badgeText: ad.badgeText,
        clickUrl: ad.clickUrl
      });
    }
  };

  const handleBlock = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onBlockAdvertiser && ad.advertiserId) {
      onBlockAdvertiser(ad.advertiserId);
    }
    setShowOptions(false);
  };

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onLikeAdvertiser && ad.advertiserId) {
      onLikeAdvertiser(ad.advertiserId);
    }
    setShowOptions(false);
  };

  return (
    <div 
      className="min-w-[155px] max-w-[155px] bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer relative group"
      onClick={handleClick}
      onMouseEnter={() => setShowOptions(true)}
      onMouseLeave={() => setShowOptions(false)}
      data-testid={`card-ad-${ad.id}`}
    >
      <div className="h-[120px] bg-gray-50 p-2 relative overflow-hidden">
        <img 
          src={ad.image} 
          alt={ad.name}
          className="w-full h-full object-cover rounded-lg"
        />
        {ad.badgeText && (
          <div className="absolute top-2 left-2 bg-[#820AD1] text-white text-[10px] font-semibold px-2 py-0.5 rounded">
            {ad.badgeText}
          </div>
        )}
        {/* Like/Block options on hover */}
        {showOptions && (
          <div className="absolute top-2 right-2 flex gap-1">
            {onLikeAdvertiser && (
              <button
                onClick={handleLike}
                className="bg-white/90 hover:bg-green-50 text-gray-500 hover:text-green-500 p-1.5 rounded-full shadow-sm transition-colors"
                title="Gostei deste anúncio"
              >
                <ThumbsUp size={14} />
              </button>
            )}
            {onBlockAdvertiser && (
              <button
                onClick={handleBlock}
                className="bg-white/90 hover:bg-red-50 text-gray-500 hover:text-red-500 p-1.5 rounded-full shadow-sm transition-colors"
                title="Não quero ver anúncios deste anunciante"
              >
                <ThumbsDown size={14} />
              </button>
            )}
          </div>
        )}
      </div>
      <div className="p-3">
        <p className="text-[12px] text-gray-500">A partir de</p>
        <p className="text-[18px] font-bold text-gray-900 -mt-0.5">
          R$ {ad.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
        </p>
        <div className="bg-[#E8F5E9] text-[#2E7D32] text-[11px] font-semibold px-2 py-1 rounded-md inline-block mt-1.5">
          Com limite adicional
        </div>
        <p className="text-[12px] text-gray-500 mt-2">
          Ou R$ {ad.cashPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} sem juros
        </p>
        <p className="text-[12px] text-gray-700 mt-1.5 line-clamp-2 leading-snug">{ad.name}</p>
        <p className="text-[10px] text-gray-400 mt-1">{ad.brandName}</p>
      </div>
    </div>
  );
}

function ProductCard({ product }: { product: Product }) {
  return (
    <div 
      className="min-w-[155px] max-w-[155px] bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
      data-testid={`card-product-${product.id}`}
    >
      <div className="aspect-square bg-gray-50 p-2">
        <img 
          src={product.image} 
          alt={product.name}
          className="w-full h-full object-cover rounded-lg"
        />
      </div>
      <div className="p-3">
        <p className="text-[12px] text-gray-500">A partir de</p>
        <p className="text-[18px] font-bold text-gray-900 -mt-0.5">
          R$ {product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
        </p>
        <div className="bg-[#E8F5E9] text-[#2E7D32] text-[11px] font-semibold px-2 py-1 rounded-md inline-block mt-1.5">
          Com limite adicional
        </div>
        <p className="text-[12px] text-gray-500 mt-2">
          Ou R$ {product.installmentPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} sem juros
        </p>
        <p className="text-[12px] text-gray-700 mt-1.5 line-clamp-2 leading-snug">{product.name}</p>
      </div>
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className="min-w-[155px] max-w-[155px] bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="aspect-square bg-gray-200 animate-pulse"></div>
      <div className="p-3">
        <div className="h-3 w-14 bg-gray-200 rounded animate-pulse"></div>
        <div className="h-5 w-20 bg-gray-200 rounded animate-pulse mt-2"></div>
        <div className="h-5 w-24 bg-gray-200 rounded animate-pulse mt-2"></div>
        <div className="h-3 w-16 bg-gray-200 rounded animate-pulse mt-2"></div>
        <div className="h-6 w-full bg-gray-200 rounded animate-pulse mt-2"></div>
      </div>
    </div>
  );
}

function PromotionCard({ promo }: { promo: Promotion }) {
  return (
    <div 
      className="min-w-[180px] max-w-[180px] rounded-xl overflow-hidden relative h-[200px]"
      style={{ backgroundColor: promo.bgColor }}
      data-testid={`card-promo-${promo.id}`}
    >
      <div className="p-3.5 relative z-10 h-full flex flex-col">
        {promo.brand && (
          <div className="bg-white/20 rounded-md px-2 py-0.5 inline-block self-start mb-2">
            <span className="text-white text-[11px] font-semibold">{promo.brand}</span>
          </div>
        )}
        <p className="text-white text-[13px] mb-1 leading-tight">{promo.title}</p>
        <div className="flex items-end gap-1 flex-1">
          <span className="text-white text-[42px] font-bold leading-none">{promo.discount}</span>
          <div className="pb-1.5">
            {promo.discountLabel && <span className="text-white text-[13px] block">{promo.discountLabel}</span>}
            <p className="text-white text-[13px] font-medium leading-tight">{promo.subtitle}</p>
          </div>
        </div>
        {promo.note && (
          <p className="text-white/70 text-[11px] mt-1">{promo.note}</p>
        )}
        {promo.buttonText && (
          <button className="mt-3 bg-white/25 text-white text-[13px] font-semibold px-4 py-2 rounded-full self-start">
            {promo.buttonText}
          </button>
        )}
      </div>
    </div>
  );
}

function PromotionSkeleton() {
  return (
    <div className="min-w-[180px] max-w-[180px] h-[200px] bg-gray-200 rounded-xl animate-pulse"></div>
  );
}

function CashbackBrandCard({ brand }: { brand: CashbackBrand }) {
  return (
    <div className="flex flex-col items-center min-w-[68px]" data-testid={`brand-${brand.id}`}>
      <div 
        className="w-[60px] h-[60px] rounded-full flex items-center justify-center border border-gray-100 shadow-sm"
        style={{ backgroundColor: brand.color }}
      >
        <span className={`text-[20px] font-bold ${brand.color === '#E0E0E0' || brand.color === '#FFD700' ? 'text-gray-800' : 'text-white'}`}>
          {brand.letter}
        </span>
      </div>
      <span className="text-[12px] text-gray-800 mt-2 text-center truncate max-w-[68px] font-medium">{brand.name}</span>
      <span className="text-[12px] text-[#2E7D32] font-semibold">{brand.percentage}</span>
    </div>
  );
}

function BrandSkeleton() {
  return (
    <div className="flex flex-col items-center min-w-[68px]">
      <div className="w-[60px] h-[60px] rounded-full bg-gray-200 animate-pulse"></div>
      <div className="h-3 w-12 bg-gray-200 rounded animate-pulse mt-2"></div>
      <div className="h-3 w-6 bg-gray-200 rounded animate-pulse mt-1"></div>
    </div>
  );
}

function CategoryCard({ category }: { category: Category }) {
  return (
    <div 
      className="min-w-[100px] flex flex-col items-center"
      data-testid={`category-${category.id}`}
    >
      <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-100 shadow-sm">
        <img 
          src={category.image} 
          alt={category.name}
          className="w-full h-full object-cover"
        />
      </div>
      <span className="text-[12px] text-gray-700 mt-2 text-center max-w-[90px] line-clamp-2 leading-snug font-medium">{category.name}</span>
    </div>
  );
}

function CategorySkeleton() {
  return (
    <div className="min-w-[100px] flex flex-col items-center">
      <div className="w-20 h-20 rounded-xl bg-gray-200 animate-pulse"></div>
      <div className="h-6 w-16 bg-gray-200 rounded animate-pulse mt-2"></div>
    </div>
  );
}

function BottomNav({ activeTab, hidden }: { activeTab: string; hidden?: boolean }) {
  if (hidden) return null;
  
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
      <div className="bg-[#F5F5F5] rounded-full px-4 py-2 flex items-center gap-3 shadow-lg">
        {/* Transfer Icon */}
        <Link href="/">
          <button 
            className={`p-3 rounded-full ${activeTab === 'home' ? 'bg-[#E8DEF8]' : ''}`}
            data-testid="nav-home"
          >
              <svg 
                width="24" 
                height="24" 
                viewBox="0 0 24 24" 
                fill="none" 
              stroke={activeTab === 'home' ? '#820AD1' : '#6B7280'}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M7 10l5-5 5 5"/>
              <path d="M7 14l5 5 5-5"/>
              </svg>
          </button>
        </Link>
        
        {/* Dollar Sign Icon */}
        <button 
          className="p-3"
          data-testid="nav-money"
        >
          <svg 
            width="24" 
            height="24" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="#6B7280"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="12" y1="2" x2="12" y2="22"/>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
            </svg>
        </button>
        
        {/* Padlock Icon - Shopping */}
        <Link href="/shopping">
          <button 
            className={`p-3 rounded-full ${activeTab === 'shopping' ? 'bg-[#E8DEF8]' : ''}`}
            data-testid="nav-shopping"
          >
              <svg 
                width="24" 
                height="24" 
                viewBox="0 0 24 24" 
                fill="none" 
              stroke={activeTab === 'shopping' ? '#820AD1' : '#6B7280'}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
          </button>
        </Link>
        
        {/* Cards Icon with Notification Dot */}
        <button 
          className="p-3 relative"
          data-testid="nav-cards"
        >
          <svg 
            width="24" 
            height="24" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="#6B7280"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="2" y="4" width="14" height="18" rx="2"/>
            <rect x="8" y="2" width="14" height="18" rx="2"/>
            </svg>
          {/* Purple notification dot */}
          <div className="absolute top-2 right-2 w-2.5 h-2.5 bg-[#820AD1] rounded-full"></div>
        </button>
          </div>
    </div>
  );
}

// Search Page Component
function SearchPage({ 
  searchHistory, 
  onSearch, 
  onClose,
  onClearHistoryItem 
}: { 
  searchHistory: string[]; 
  onSearch: (query: string) => void;
  onClose: () => void;
  onClearHistoryItem: (item: string) => void;
}) {
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) onSearch(query);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f0f1f5]">
      {/* Search Header */}
      <div className="bg-white px-4 pt-14 pb-4 shadow-sm">
        <form onSubmit={handleSubmit} className="flex items-center gap-3">
          <button type="button" onClick={onClose} className="p-1">
            <ChevronLeft size={24} className="text-gray-600" />
        </button>
          <div className="flex-1 bg-[#f0f1f5] rounded-full px-4 py-3 flex items-center gap-3">
            <input 
              type="text" 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Busque no Shopping do Nu"
              className="flex-1 bg-transparent outline-none text-gray-700 text-[15px] placeholder:text-gray-400"
              autoFocus
            />
            {query && (
              <button type="button" onClick={() => setQuery("")}>
                <X size={18} className="text-gray-400" />
              </button>
            )}
          </div>
          <button type="button" className="p-1">
            <ShoppingCart size={24} className="text-gray-600" />
          </button>
        </form>

        {/* Quick Filter Pills */}
        <div className="flex gap-2 mt-4 overflow-x-auto pb-2 scrollbar-hide">
          {["Gift Cards", "iPhone", "Cupons", "Categorias"].map((filter) => (
            <button
              key={filter}
              onClick={() => onSearch(filter)}
              className="px-4 py-2 bg-[#f0f1f5] rounded-full text-gray-700 text-[14px] font-medium whitespace-nowrap"
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 bg-[#f0f1f5]">
        {/* Stores You Might Like */}
        <div className="px-4 pt-6 pb-4">
          <h3 className="text-gray-500 text-[14px] mb-4">Lojas que você pode gostar</h3>
          <div className="grid grid-cols-5 gap-3">
            {FEATURED_STORES.map((store) => (
              <button
                key={store.id}
                onClick={() => onSearch(store.name)}
                className="flex flex-col items-center"
              >
                <div 
                  className="w-14 h-14 rounded-xl flex items-center justify-center shadow-sm"
                  style={{ backgroundColor: store.color }}
                >
                  {store.icon === "amazon" ? (
                    <svg width="28" height="28" viewBox="0 0 24 24" fill={store.textColor}>
                      <path d="M15.5 10.5c-.1 1.4-.8 2.1-1.6 2.1-.4 0-.7-.1-.9-.4-.2-.3-.3-.6-.3-1.1v-2c0-.4.1-.8.3-1 .2-.3.5-.4.9-.4.8 0 1.5.8 1.6 2.1v.7z"/>
                    </svg>
                  ) : store.icon === "cb" ? (
                    <div className="flex flex-col">
                      <div className="w-3 h-2 bg-white rounded-sm"></div>
                      <div className="w-3 h-2 bg-red-500 rounded-sm mt-0.5"></div>
                    </div>
                  ) : (
                    <span className="text-[10px] font-bold" style={{ color: store.textColor }}>
                      {store.name.split(' ')[0].toUpperCase()}
                    </span>
                  )}
                </div>
              </button>
            ))}
            {/* Lojas button */}
            <button className="flex flex-col items-center">
              <div className="w-14 h-14 rounded-xl bg-white flex flex-col items-center justify-center shadow-sm gap-0.5">
                <div className="flex gap-1">
                  <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                  <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                </div>
                <div className="flex gap-1">
                  <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                  <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                </div>
                <span className="text-[9px] text-gray-500 mt-0.5">Lojas</span>
              </div>
            </button>
          </div>
        </div>

        {/* Search History */}
        {searchHistory.length > 0 && (
          <div className="px-4 pt-2 bg-white">
            <h3 className="text-gray-900 text-[16px] font-semibold mb-3">Encontre novamente</h3>
            {searchHistory.map((item, index) => (
              <div 
                key={index}
                className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0"
              >
                <button 
                  onClick={() => onSearch(item)}
                  className="flex items-center gap-3 flex-1"
                >
                  <Clock size={20} className="text-gray-400" />
                  <span className="text-gray-700 text-[15px]">{item}</span>
                </button>
                <button onClick={() => onClearHistoryItem(item)} className="p-1">
                  <X size={18} className="text-gray-400" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Search Results Component
function SearchResults({ 
  query, 
  onBack,
  onClose,
  sponsoredBrandsData,
  sponsoredBrandsLoading,
  sponsoredBrandsConfig,
  onSaveSponsoredBrands,
  userKey,
  onAdClick,
  blockedAdvertisers = []
}: { 
  query: string;
  onBack: () => void;
  onClose: () => void;
  sponsoredBrandsData: unknown;
  sponsoredBrandsLoading: boolean;
  sponsoredBrandsConfig: Record<string, unknown>;
  onSaveSponsoredBrands: (config: Record<string, unknown>, rawResponse?: unknown) => void;
  userKey: string;
  onAdClick: () => void;
  blockedAdvertisers?: number[];
}) {
  const [showSponsoredBrandsEditor, setShowSponsoredBrandsEditor] = useState(false);
  
  // Get sponsored brands from response - it's a single object, not an array
  type SponsoredBrandsResponse = {
    decisions?: {
      sponsored_brands?: {
        adId: number;
        clickUrl: string;
        impressionUrl: string;
        contents: Array<{
          data: {
            cta?: string;
            ctbrandlogo?: string;
            ctproduct_name?: string[];
            ctproduct_image_url?: string[];
            ctretail_price?: number[];
            ctcash_price?: number[];
            ctinstallment_term?: string[];
            ctinstallment_price?: number[];
            ctbadge_text?: string[];
          }
        }>;
      };
    };
  };
  
  const sponsoredBrandsAd = (sponsoredBrandsData as SponsoredBrandsResponse)?.decisions?.sponsored_brands;
  const sponsoredData = sponsoredBrandsAd?.contents?.[0]?.data;
  return (
    <div className="h-screen flex flex-col bg-[#f5f5f5]">
      {/* Search Header - Fixed */}
      <div className="flex-shrink-0 bg-white px-4 pt-14 pb-3 shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-1">
            <ChevronLeft size={24} className="text-gray-600" />
          </button>
          <div className="flex-1 bg-[#f0f1f5] rounded-full px-4 py-3 flex items-center gap-3">
            <span className="flex-1 text-gray-700 text-[15px]">{query}</span>
            <button onClick={onClose}>
              <X size={18} className="text-gray-400" />
            </button>
          </div>
          <button className="p-1">
            <ShoppingCart size={24} className="text-gray-600" />
          </button>
        </div>
      </div>

      {/* Sponsored Brands Editor Modal - Outside scrollable area for proper positioning */}
      {showSponsoredBrandsEditor && (
        <AdRequestEditorModal
          config={sponsoredBrandsConfig as typeof DEFAULT_AD_REQUEST}
          userKey={userKey}
          blockedAdvertisers={blockedAdvertisers}
          onSave={(config, rawResponse) => onSaveSponsoredBrands(config, rawResponse)}
          onClose={() => setShowSponsoredBrandsEditor(false)}
        />
      )}

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Filter Bar */}
        <div className="px-4 py-3 flex gap-2 overflow-x-auto scrollbar-hide bg-white">
        <button className="p-2.5 rounded-full border border-gray-200">
          <ArrowUpDown size={18} className="text-gray-600" />
        </button>
        <button className="p-2.5 rounded-full border border-gray-200">
          <SlidersHorizontal size={18} className="text-gray-600" />
        </button>
        <button className="px-4 py-2 rounded-full border border-gray-200 flex items-center gap-1.5">
          <span className="text-gray-700 text-[14px]">Preço</span>
          <ChevronDown size={16} className="text-gray-500" />
        </button>
        <button className="px-4 py-2 rounded-full border border-gray-200 flex items-center gap-1.5">
          <span className="text-gray-700 text-[14px]">Marcas</span>
          <ChevronDown size={16} className="text-gray-500" />
        </button>
        <button className="px-4 py-2 rounded-full border border-gray-200 flex items-center gap-1.5">
          <span className="text-gray-700 text-[14px]">Características</span>
          <ChevronDown size={16} className="text-gray-500" />
        </button>
      </div>

      {/* Sponsored Brands Section - API Powered (only show if there's data) */}
      {(sponsoredBrandsLoading || sponsoredData?.ctproduct_name?.length) && (
        <div className="my-3 bg-white overflow-hidden shadow-sm border-y border-gray-100">
          {/* Header with ADR button */}
          <div className="px-4 pt-3 flex items-center justify-between">
            {sponsoredData?.ctbrandlogo && (
              <img 
                src={sponsoredData.ctbrandlogo} 
                alt="Sponsored Brand"
                className="h-4 w-auto object-contain"
              />
            )}
            <button
              onClick={() => setShowSponsoredBrandsEditor(true)}
              className="flex items-center gap-1.5 px-2 py-1 bg-[#820AD1] text-white rounded-md text-[10px] font-medium shadow-sm hover:bg-[#6B08B0] transition-colors"
              title="Edit Sponsored Brands Request"
            >
              <Pencil size={12} />
              <span>ADR</span>
            </button>
          </div>
          
          {/* Products Row */}
          <div className="flex gap-3 px-4 py-3 overflow-x-auto scrollbar-hide">
            {sponsoredBrandsLoading ? (
              <>
                <div className="flex-1 min-w-0 bg-gray-200 rounded-xl h-[180px] animate-pulse"></div>
                <div className="flex-1 min-w-0 bg-gray-200 rounded-xl h-[180px] animate-pulse"></div>
                <div className="flex-1 min-w-0 bg-gray-200 rounded-xl h-[180px] animate-pulse"></div>
              </>
            ) : (
              // Map over the product arrays from the API response
              sponsoredData?.ctproduct_name?.map((name, index) => {
                const retailPrice = (sponsoredData.ctretail_price?.[index] || 0) / 100;
                const cashPrice = (sponsoredData.ctcash_price?.[index] || 0) / 100;
                const discount = retailPrice > 0 ? Math.round((1 - cashPrice / retailPrice) * 100) : 0;
                const installmentTerm = sponsoredData.ctinstallment_term?.[index] || "12";
                
                return (
                  <div 
                    key={index} 
                    className="flex-1 min-w-0 bg-[#f5f5f5] rounded-xl overflow-hidden cursor-pointer"
                    onClick={() => {
                      if (sponsoredBrandsAd?.clickUrl) fetch(sponsoredBrandsAd.clickUrl, { mode: 'no-cors' }).catch(() => {});
                      onAdClick();
                    }}
                  >
                    <div className="aspect-square p-2 flex items-center justify-center">
                      <img 
                        src={sponsoredData.ctproduct_image_url?.[index] || ""} 
                        alt={name}
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                    <div className="p-2 bg-white">
                      <div className="flex items-center gap-1">
                        <span className="text-gray-400 text-[9px] line-through">
                          R$ {retailPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                        {discount > 0 && (
                          <span className="text-green-600 text-[8px] font-medium">
                            ↓ {discount}%
                          </span>
                        )}
                      </div>
                      <p className="text-gray-900 text-[13px] font-bold mt-0.5">
                        R$ {cashPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </p>
                      <p className="text-gray-500 text-[9px] mt-0.5">
                        Em até {installmentTerm}x
                      </p>
                      <p className="text-gray-600 text-[9px] mt-1 line-clamp-2 leading-snug">
                        {name}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
          
          {/* CTA - Only show if there's API data */}
          {sponsoredData?.cta && (
            <div className="px-4 pb-3">
              <button 
                className="w-full py-2.5 bg-[#820AD1] hover:bg-[#6B08B0] text-white rounded-lg text-[13px] font-medium transition-colors"
                onClick={() => {
                  if (sponsoredBrandsAd?.clickUrl) fetch(sponsoredBrandsAd.clickUrl, { mode: 'no-cors' }).catch(() => {});
                  onAdClick();
                }}
              >
                {sponsoredData.cta}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Products Grid */}
      <div className="flex-1 p-4 bg-white">
        <div className="grid grid-cols-2 gap-3">
          {SAMPLE_PRODUCTS.map((product) => (
            <div 
              key={product.id}
              className="bg-[#f5f5f5] rounded-xl overflow-hidden"
            >
              <div className="aspect-square p-4 flex items-center justify-center">
                <img 
                  src={product.image} 
                  alt={product.name}
                  className="max-w-full max-h-full object-contain"
                />
              </div>
              <div className="p-3 bg-white">
                <div className="flex items-center gap-2">
                  <span className="text-gray-400 text-[13px] line-through">
                    R$ {product.originalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-green-600 text-[12px] font-medium flex items-center gap-0.5">
                    ↓ {product.discount}%
                  </span>
                </div>
                <p className="text-gray-900 text-[18px] font-bold mt-0.5">
                  R$ {product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
                <p className="text-gray-500 text-[13px] mt-0.5">
                  Em até {product.installments}x
                </p>
                <p className="text-gray-600 text-[13px] mt-2 line-clamp-2 leading-snug">
                  {product.name}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Store Logos Section */}
      <div className="bg-white px-4 py-5 mt-3">
        <h3 className="text-gray-700 text-[14px] font-semibold mb-4">Lojas disponíveis</h3>
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {SEARCH_STORES.map((store) => (
            <div key={store.id} className="flex flex-col items-center min-w-[75px]">
              <div 
                className="w-14 h-14 rounded-full flex items-center justify-center"
                style={{ backgroundColor: store.bgColor }}
              >
                {store.logo === "iPlace" ? (
                  <div className="w-11 h-11 rounded-full bg-black flex items-center justify-center">
                    <span className="text-yellow-400 text-[9px] font-bold border border-yellow-400 rounded-full px-1">iPlace</span>
                  </div>
                ) : store.logo === "magalu" ? (
                  <span className="text-white text-[10px] font-bold">magalu</span>
                ) : store.logo === "CB" ? (
                  <div className="flex flex-col items-center">
                    <div className="w-3.5 h-2.5 bg-white rounded-sm"></div>
                    <div className="w-3.5 h-2.5 bg-red-500 rounded-sm mt-0.5"></div>
                  </div>
                ) : (
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="white">
                    <path d="M15.5 10.5c-.1 1.4-.8 2.1-1.6 2.1-.4 0-.7-.1-.9-.4-.2-.3-.3-.6-.3-1.1v-2c0-.4.1-.8.3-1 .2-.3.5-.4.9-.4.8 0 1.5.8 1.6 2.1v.7z"/>
                  </svg>
                )}
              </div>
              <span className="text-gray-800 text-[11px] font-medium mt-1.5 text-center">{store.name}</span>
              <span className="text-gray-500 text-[10px] text-center leading-tight">{store.cashback}</span>
            </div>
          ))}
        </div>

        {/* Show Stores Button */}
        <button className="w-full mt-4 py-3.5 border border-gray-200 rounded-xl flex items-center justify-center gap-2 bg-white">
          <span className="text-gray-700 text-[14px] font-medium">Mostrar lojas 7</span>
          <ChevronRight size={18} className="text-gray-500" />
        </button>
      </div>

        {/* Bottom padding */}
        <div className="h-24"></div>
      </div>

      {/* Feedback Bar - Fixed at bottom */}
      <div className="flex-shrink-0 p-4 bg-white border-t border-gray-100">
        <button className="w-full bg-[#820AD1] text-white py-3.5 rounded-full flex items-center justify-center gap-2 shadow-lg">
          <Heart size={18} className="text-white" />
          <span className="text-[14px] font-medium">O que achou desta experiência?</span>
        </button>
      </div>
    </div>
  );
}

// JSON Syntax Highlighter Component with editable contenteditable div
function JsonHighlight({ json, editable, onChange }: { json: string; editable?: boolean; onChange?: (value: string) => void }) {
  const highlightJson = (text: string) => {
    // Escape HTML first
    const escaped = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    
    return escaped
      .replace(/"([^"]+)":/g, '<span class="text-[#820AD1]">"$1"</span>:') // keys - purple
      .replace(/: "([^"]*)"/g, ': <span class="text-[#22863A]">"$1"</span>') // string values - green
      .replace(/: (\d+\.?\d*)/g, ': <span class="text-[#0550AE]">$1</span>') // numbers - blue
      .replace(/: (true)/g, ': <span class="text-[#0550AE]">$1</span>') // true - blue
      .replace(/: (false)/g, ': <span class="text-[#CF222E]">$1</span>') // false - red
      .replace(/: (null)/g, ': <span class="text-[#6E7781]">$1</span>'); // null - gray
  };

  if (editable && onChange) {
    return (
      <div className="relative w-full h-full">
        {/* Highlighted display layer */}
        <pre 
          className="absolute inset-0 text-[12px] font-mono leading-relaxed whitespace-pre pointer-events-none overflow-auto p-0 m-0"
          dangerouslySetInnerHTML={{ __html: highlightJson(json) }}
        />
        {/* Editable textarea layer - transparent text */}
        <textarea
          value={json}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 w-full h-full bg-transparent text-[12px] font-mono text-transparent caret-gray-800 focus:outline-none resize-none leading-relaxed selection:bg-purple-200 p-0 m-0"
          spellCheck={false}
        />
      </div>
    );
  }

  return (
    <pre 
      className="text-[12px] font-mono leading-relaxed whitespace-pre"
      dangerouslySetInnerHTML={{ __html: highlightJson(json) }}
    />
  );
}

// Ad Request Editor Modal - Full screen editor for Kevel Decision API
// Explain result type
interface ExplainResult {
  phase: string;
  channel: number;
  priority: number;
  advertiser: number;
  campaign: number;
  flight: number;
  ad: number;
  ecpm: number;
  weight: number;
  flightWeight: number;
  useFlightWeight: boolean;
  info: string;
  creative?: string;
  adType?: number;
}

interface ExplainResponse {
  [divName: string]: {
    placement: Record<string, unknown>;
    buckets: unknown[];
    rtb_log: unknown[];
    results: ExplainResult[];
  };
}

// Explain Card Component
function ExplainCard({ result, index }: { result: ExplainResult; index: number }) {
  const isSelected = result.info?.toLowerCase().includes('selected to serve');
  const isNotSelected = result.info?.toLowerCase().includes('not selected');
  
  return (
    <div className={`bg-white rounded-xl border ${isSelected ? 'border-green-300 bg-green-50/30' : 'border-gray-200'} p-4 mb-3`}>
      {/* Campaign Header */}
      <div className="text-gray-500 text-[11px] mb-1">
        Campaign ID: {result.campaign} 
        <a href={`#`} className="ml-1 text-[#820AD1]">↗</a>
      </div>
      
      {/* Ad ID */}
      <h3 className="text-[18px] font-bold text-gray-900 mb-3">
        Ad: {result.ad}
      </h3>
      
      {/* Info Banner */}
      {result.info && (
        <div className={`px-3 py-2 rounded-lg mb-3 ${
          isSelected ? 'bg-green-100 text-green-800' : 
          isNotSelected ? 'bg-amber-100 text-amber-800' : 
          'bg-blue-100 text-blue-800'
        }`}>
          <span className="font-semibold text-[12px]">Info: </span>
          <span className="text-[12px]">{result.info}</span>
        </div>
      )}
      
      {/* Phase & AdType */}
      <div className="mb-3">
        <div className="text-gray-600 text-[12px]">
          <span className="font-semibold">Phase:</span> {result.phase}
        </div>
        {result.adType && (
          <div className="text-gray-600 text-[12px]">
            <span className="font-semibold">AdType:</span> {result.adType}
          </div>
        )}
      </div>
      
      {/* Details Grid */}
      <div className="grid grid-cols-3 gap-x-4 gap-y-2 text-[11px]">
        <div>
          <div className="text-gray-500 font-semibold">Flight</div>
          <div className="text-gray-800">(ID: {result.flight})</div>
        </div>
        <div>
          <div className="text-gray-500 font-semibold">Advertiser</div>
          <div className="text-gray-800">(ID: {result.advertiser})</div>
        </div>
        <div>
          <div className="text-gray-500 font-semibold">Channel</div>
          <div className="text-gray-800">(ID: {result.channel})</div>
        </div>
        <div>
          <div className="text-gray-500 font-semibold">Priority</div>
          <div className="text-gray-800">(ID: {result.priority})</div>
        </div>
        <div>
          <div className="text-gray-500 font-semibold">ECPM</div>
          <div className="text-gray-800">{result.ecpm}</div>
        </div>
        <div>
          <div className="text-gray-500 font-semibold">Flight Weight</div>
          <div className="text-gray-800">{result.flightWeight}</div>
        </div>
      </div>
    </div>
  );
}

function AdRequestEditorModal({ 
  config, 
  userKey,
  blockedAdvertisers = [],
  onSave, 
  onClose 
}: { 
  config: typeof DEFAULT_AD_REQUEST;
  userKey: string;
  blockedAdvertisers?: number[];
  onSave: (config: typeof DEFAULT_AD_REQUEST, rawResponse?: unknown) => void;
  onClose: () => void;
}) {
  // Initialize request with current user key and blocked advertisers
  const configWithBlock = config as typeof config & { block?: { advertisers?: number[] } };
  const initialConfig = {
    ...config,
    user: { ...config.user, key: userKey || config.user.key },
    ...(blockedAdvertisers.length > 0 && {
      block: {
        ...(configWithBlock.block || {}),
        advertisers: blockedAdvertisers
      }
    })
  };
  
  const [activeTab, setActiveTab] = useState<'request' | 'explain'>('request');
  const [requestJson, setRequestJson] = useState(() => JSON.stringify(initialConfig, null, 2));
  const [responseJson, setResponseJson] = useState<string>("");
  const [explainData, setExplainData] = useState<ExplainResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExplainLoading, setIsExplainLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<'request' | 'response' | null>(null);

  // Fetch initial response on mount
  useEffect(() => {
    handleTest();
  }, []);

  const handleTest = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const parsedRequest = JSON.parse(requestJson);
      const response = await fetch("/api/ads/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customRequest: parsedRequest, returnRaw: true })
      });
      
      if (!response.ok) throw new Error(`API error: ${response.status}`);
      
      const data = await response.json();
      setResponseJson(JSON.stringify(data, null, 2));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to fetch");
    } finally {
      setIsLoading(false);
    }
  };

  const handleExplain = async () => {
    setIsExplainLoading(true);
    setError(null);
    try {
      const parsedRequest = JSON.parse(requestJson);
      const response = await fetch("/api/ads/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customRequest: parsedRequest, returnRaw: true, explain: true })
      });
      
      if (!response.ok) throw new Error(`API error: ${response.status}`);
      
      const data = await response.json();
      console.log('Raw explain response:', data);
      
      // The explain data might come in different formats:
      // 1. { explain: { div0: { results: [...] } } }
      // 2. { div0: { results: [...] } } - when explain header changes response format
      // 3. { decisions: {...}, div0: { results: [...] } } - mixed format
      
      if (data.explain) {
        setExplainData(data.explain);
      } else {
        // Filter out non-explain fields like 'decisions', 'user', etc.
        // and keep only div results
        const explainFields: Record<string, unknown> = {};
        Object.entries(data).forEach(([key, value]) => {
          // Skip known non-explain fields
          if (['decisions', 'user', 'consent'].includes(key)) return;
          // Keep fields that look like explain data (have results array)
          if (value && typeof value === 'object' && 'results' in (value as object)) {
            explainFields[key] = value;
          }
        });
        
        // If we found explain fields, use them; otherwise use the whole response
        if (Object.keys(explainFields).length > 0) {
          setExplainData(explainFields as ExplainResponse);
        } else {
          setExplainData(data);
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to fetch explain data");
    } finally {
      setIsExplainLoading(false);
    }
  };

  // Load explain data when switching to explain tab
  useEffect(() => {
    if (activeTab === 'explain' && !explainData && !isExplainLoading) {
      handleExplain();
    }
  }, [activeTab]);

  const handleSave = () => {
    try {
      const parsedConfig = JSON.parse(requestJson);
      // Also pass the response so ads update immediately
      const parsedResponse = responseJson ? JSON.parse(responseJson) : undefined;
      onSave(parsedConfig, parsedResponse);
      onClose();
    } catch (e) {
      setError("Invalid JSON format");
    }
  };

  const handleCopy = async (type: 'request' | 'response') => {
    const text = type === 'request' ? requestJson : responseJson;
    await navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleReset = () => {
    const resetConfig = {
      ...DEFAULT_AD_REQUEST,
      user: { ...DEFAULT_AD_REQUEST.user, key: userKey || DEFAULT_AD_REQUEST.user.key }
    };
    setRequestJson(JSON.stringify(resetConfig, null, 2));
  };

  // Get all explain results from all divs - handle various response formats
  const getAllExplainResults = (): ExplainResult[] => {
    if (!explainData) return [];
    const results: ExplainResult[] = [];
    
    // Helper to extract results from an object
    const extractResults = (obj: unknown): void => {
      if (!obj || typeof obj !== 'object') return;
      
      const data = obj as Record<string, unknown>;
      
      // Direct results array
      if (Array.isArray(data.results)) {
        results.push(...(data.results as ExplainResult[]));
      }
      
      // Check nested objects (for div0, products, etc.)
      Object.entries(data).forEach(([key, value]) => {
        if (key === 'results') return; // Already handled
        if (value && typeof value === 'object' && !Array.isArray(value)) {
          const nested = value as Record<string, unknown>;
          if (Array.isArray(nested.results)) {
            results.push(...(nested.results as ExplainResult[]));
          }
        }
      });
    };
    
    extractResults(explainData);
    
    console.log('Explain data:', explainData);
    console.log('Extracted results:', results);
    
    return results;
  };

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center py-10 px-[120px] bg-black/40 backdrop-blur-sm">
      {/* Modal Container with 3D effect */}
      <div 
        className="w-full h-full max-h-[85vh] bg-white rounded-2xl flex flex-col overflow-hidden"
        style={{
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.05), 0 10px 15px -3px rgba(130, 10, 209, 0.1)'
        }}
      >
        {/* Header with Tabs */}
        <div className="bg-gradient-to-b from-white to-gray-50/50 px-5 pt-5 pb-0 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <button onClick={onClose} className="p-2 -ml-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={22} className="text-gray-500" />
            </button>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 bg-[#820AD1] text-white text-[11px] font-bold rounded-md shadow-sm">POST</span>
              <span className="text-gray-700 text-[15px] font-semibold">Decision API</span>
            </div>
            <button 
              onClick={handleSave}
              className="px-5 py-2 bg-[#820AD1] hover:bg-[#6B08B0] rounded-lg text-white text-[13px] font-semibold transition-colors shadow-sm"
            >
              Salvar
            </button>
          </div>
          
          {/* Tabs */}
          <div className="flex gap-1">
            <button
              onClick={() => setActiveTab('request')}
              className={`px-4 py-2.5 text-[13px] font-medium rounded-t-lg transition-colors ${
                activeTab === 'request' 
                  ? 'bg-white text-[#820AD1] border-t border-x border-gray-200' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              Request / Response
            </button>
            <button
              onClick={() => setActiveTab('explain')}
              className={`px-4 py-2.5 text-[13px] font-medium rounded-t-lg transition-colors flex items-center gap-2 ${
                activeTab === 'explain' 
                  ? 'bg-white text-[#820AD1] border-t border-x border-gray-200' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Info size={14} />
              Explain
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'request' ? (
          /* Request/Response Tab */
          <div className="flex-1 flex overflow-hidden">
            {/* Request Panel */}
            <div className="w-1/2 flex flex-col border-r border-gray-200">
              <div className="flex items-center justify-between px-4 py-3 bg-gray-50/80 border-b border-gray-100">
                <span className="text-gray-700 text-[13px] font-semibold">Request</span>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={handleReset}
                    className="px-2.5 py-1 text-gray-500 text-[11px] hover:bg-gray-200 rounded-md transition-colors"
                  >
                    Reset
                  </button>
                  <button 
                    onClick={() => handleCopy('request')}
                    className="p-1.5 hover:bg-gray-200 rounded-md transition-colors"
                  >
                    {copied === 'request' ? <Check size={16} className="text-green-600" /> : <Copy size={16} className="text-gray-400" />}
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-auto p-4 bg-[#FAFBFC]">
                <JsonHighlight json={requestJson} editable onChange={setRequestJson} />
              </div>
              
              {/* Test Button */}
              <div className="p-4 bg-white border-t border-gray-100">
                <button
                  onClick={handleTest}
                  disabled={isLoading}
                  className="w-full py-3 bg-[#820AD1] hover:bg-[#6B08B0] text-white rounded-xl font-semibold flex items-center justify-center gap-2 disabled:opacity-50 text-[14px] transition-colors shadow-md hover:shadow-lg"
                >
                  <Play size={16} />
                  {isLoading ? "Enviando..." : "Executar Request"}
                </button>
              </div>
            </div>

            {/* Response Panel */}
            <div className="w-1/2 flex flex-col">
              <div className="flex items-center justify-between px-4 py-3 bg-gray-50/80 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <span className="text-gray-700 text-[13px] font-semibold">Response</span>
                  {responseJson && !error && (
                    <span className="px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-semibold rounded-md">200 OK</span>
                  )}
                  {error && (
                    <span className="px-2 py-0.5 bg-red-100 text-red-700 text-[10px] font-semibold rounded-md">Error</span>
                  )}
                </div>
                <button 
                  onClick={() => handleCopy('response')}
                  className="p-1.5 hover:bg-gray-200 rounded-md transition-colors"
                  disabled={!responseJson}
                >
                  {copied === 'response' ? <Check size={16} className="text-green-600" /> : <Copy size={16} className="text-gray-400" />}
                </button>
              </div>
              <div className="flex-1 overflow-auto p-4 bg-[#FAFBFC]">
                {isLoading ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-gray-400 text-[13px]">Carregando...</div>
                  </div>
                ) : error ? (
                  <div className="text-red-600 text-[13px] font-mono">{error}</div>
                ) : responseJson ? (
                  <JsonHighlight json={responseJson} />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-gray-400 text-[13px]">Clique em "Executar Request"</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Explain Tab */
          <div className="flex-1 flex flex-col overflow-hidden bg-[#F5F7FA]">
            {/* Explain Header */}
            <div className="px-4 py-3 bg-white border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-gray-700 text-[13px] font-semibold">Ad Selection Explain</span>
                <span className="px-2 py-0.5 bg-[#820AD1]/10 text-[#820AD1] text-[10px] font-semibold rounded-md">
                  X-Adzerk-Explain
                </span>
              </div>
              <button
                onClick={handleExplain}
                disabled={isExplainLoading}
                className="px-3 py-1.5 bg-[#820AD1] hover:bg-[#6B08B0] text-white rounded-lg text-[12px] font-medium flex items-center gap-1.5 disabled:opacity-50"
              >
                <RefreshCw size={12} className={isExplainLoading ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>
            
            {/* Explain Content */}
            <div className="flex-1 overflow-auto p-4">
              {isExplainLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-gray-400 text-[13px]">Carregando dados de explain...</div>
                </div>
              ) : error ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="text-red-600 text-[13px]">{error}</div>
                </div>
              ) : getAllExplainResults().length > 0 ? (
                <div className="max-w-3xl mx-auto">
                  <div className="mb-4 text-gray-500 text-[12px]">
                    {getAllExplainResults().length} ad(s) avaliado(s)
                  </div>
                  {getAllExplainResults().map((result, index) => (
                    <ExplainCard key={`${result.ad}-${index}`} result={result} index={index} />
                  ))}
                </div>
              ) : explainData ? (
                <div className="max-w-3xl mx-auto space-y-4">
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                    <p className="text-amber-700 text-[12px]">
                      Não foi possível extrair os resultados estruturados. Mostrando resposta raw.
                    </p>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-200 p-4">
                    <JsonHighlight json={JSON.stringify(explainData, null, 2)} />
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <Info size={32} className="text-gray-300 mx-auto mb-2" />
                    <div className="text-gray-400 text-[13px]">Clique em "Refresh" para carregar dados de explain</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer Info */}
        <div className="px-5 py-3 bg-gradient-to-t from-gray-50 to-white border-t border-gray-100 flex items-center justify-between">
          <span className="text-gray-500 text-[11px]">
            User Key: <span className="text-[#820AD1] font-mono font-medium">{userKey || 'não definido'}</span>
          </span>
          <span className="text-gray-400 text-[11px]">
            {activeTab === 'request' ? 'Salvar aplica as mudanças e atualiza os produtos' : 'Explain mostra detalhes da seleção de ads'}
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
}

// Product Detail Page (PDP) Component
function ProductDetailPage({ 
  product, 
  userKey,
  onBack,
  onAdClick
}: { 
  product: ProductForPDP;
  userKey: string;
  onBack: () => void;
  onAdClick: () => void;
}) {
  const [purchaseState, setPurchaseState] = useState<'idle' | 'loading' | 'success'>('idle');
  const [attributionResult, setAttributionResult] = useState<{ attributed: boolean; message: string } | null>(null);

  const handlePurchase = async () => {
    setPurchaseState('loading');
    
    // Fire click tracking if available
    if (product.clickUrl) {
      fetch(product.clickUrl, { mode: 'no-cors' }).catch(() => {});
    }
    onAdClick();

    try {
      // Call purchase attribution API
      const response = await fetch('/api/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userKey: userKey || 'anonymous',
          productId: product.id,
          quantity: 1,
          price: product.cashPrice / 100 // Convert from cents
        })
      });
      
      const result = await response.json();
      setAttributionResult(result);
    } catch (error) {
      console.error('Purchase error:', error);
      setAttributionResult({ attributed: false, message: 'Erro ao processar compra' });
    }

    // Wait 2 seconds then show confirmation
    setTimeout(() => {
      setPurchaseState('success');
    }, 2000);
  };

  const discount = product.price > 0 
    ? Math.round((1 - product.cashPrice / product.price) * 100) 
    : 0;

  // Loading State
  if (purchaseState === 'loading') {
    return (
      <div className="h-screen bg-white flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-4 border-[#820AD1] border-t-transparent rounded-full animate-spin mb-6"></div>
        <p className="text-gray-600 text-[16px]">Processando sua compra...</p>
        <p className="text-gray-400 text-[14px] mt-2">Verificando atribuição do anúncio</p>
      </div>
    );
  }

  // Success/Confirmation State
  if (purchaseState === 'success') {
    return (
      <div className="h-screen bg-white flex flex-col">
        {/* Header */}
        <div className="flex-shrink-0 bg-white px-4 pt-14 pb-3 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <button onClick={onBack} className="p-1">
              <ChevronLeft size={24} className="text-gray-600" />
            </button>
            <span className="text-[17px] font-semibold text-gray-900">Shopping do Nu</span>
            <div className="w-8"></div>
          </div>
        </div>

        {/* Success Content */}
        <div className="flex-1 flex flex-col items-center justify-center px-6">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
            <Check size={40} className="text-green-600" />
          </div>
          <h2 className="text-[22px] font-bold text-gray-900 mb-2 text-center">Compra Confirmada!</h2>
          <p className="text-gray-500 text-[15px] text-center mb-6">
            Seu pedido foi realizado com sucesso
          </p>

          {/* Product Summary */}
          <div className="w-full bg-gray-50 rounded-xl p-4 mb-6">
            <div className="flex gap-4">
              <img 
                src={product.image} 
                alt={product.name}
                className="w-20 h-20 object-contain bg-white rounded-lg"
              />
              <div className="flex-1">
                <p className="text-gray-600 text-[12px] mb-1">{product.brandName}</p>
                <p className="text-gray-900 text-[14px] font-medium line-clamp-2">{product.name}</p>
                <p className="text-[#820AD1] text-[16px] font-bold mt-1">
                  R$ {(product.cashPrice / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>

          {/* Attribution Result */}
          {attributionResult && (
            <div className={`w-full rounded-xl p-4 mb-6 ${attributionResult.attributed ? 'bg-purple-50 border border-purple-200' : 'bg-gray-50'}`}>
              <div className="flex items-center gap-3">
                {attributionResult.attributed ? (
                  <>
                    <div className="w-10 h-10 bg-[#820AD1] rounded-full flex items-center justify-center">
                      <Check size={20} className="text-white" />
                    </div>
                    <div>
                      <p className="text-[#820AD1] text-[14px] font-semibold">Conversão Atribuída</p>
                      <p className="text-gray-500 text-[12px]">Esta compra foi atribuída a um anúncio</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                      <Info size={20} className="text-gray-500" />
                    </div>
                    <div>
                      <p className="text-gray-700 text-[14px] font-semibold">Sem Atribuição</p>
                      <p className="text-gray-500 text-[12px] line-clamp-2">{attributionResult.message}</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Back Button */}
          <button 
            onClick={onBack}
            className="w-full py-4 bg-[#820AD1] text-white rounded-xl text-[16px] font-semibold"
          >
            Voltar às Compras
          </button>
        </div>
      </div>
    );
  }

  // Main PDP View
  return (
    <div className="h-screen bg-white flex flex-col">
      {/* Header */}
      <div className="flex-shrink-0 bg-white px-4 pt-14 pb-3 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <button onClick={onBack} className="p-1">
            <ChevronLeft size={24} className="text-gray-600" />
          </button>
          <span className="text-[17px] font-semibold text-gray-900">Shopping do Nu</span>
          <div className="flex items-center gap-4">
            <button className="p-1">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
                <polyline points="16 6 12 2 8 6"/>
                <line x1="12" y1="2" x2="12" y2="15"/>
              </svg>
            </button>
            <button className="p-1">
              <ShoppingCart size={24} className="text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Product Image */}
        <div className="bg-white p-8 flex items-center justify-center">
          <img 
            src={product.image} 
            alt={product.name}
            className="max-w-full max-h-[300px] object-contain"
          />
        </div>

        {/* Image Dots Indicator */}
        <div className="flex justify-center gap-1.5 py-3 bg-white">
          <div className="w-2 h-2 rounded-full bg-[#820AD1]"></div>
          <div className="w-2 h-2 rounded-full bg-gray-300"></div>
          <div className="w-2 h-2 rounded-full bg-gray-300"></div>
          <div className="w-2 h-2 rounded-full bg-gray-300"></div>
          <div className="w-2 h-2 rounded-full bg-gray-300"></div>
          <div className="w-2 h-2 rounded-full bg-gray-300"></div>
        </div>

        {/* Product Info */}
        <div className="bg-white px-5 pb-5">
          <p className="text-gray-500 text-[14px] mb-1">{product.brandName}</p>
          <h1 className="text-gray-900 text-[18px] font-semibold mb-1">
            {product.name.length > 40 ? `${product.name.substring(0, 40)}...` : product.name}
            <span className="text-[#820AD1] underline ml-2 text-[14px] font-normal">Ler mais</span>
          </h1>
          <p className="text-gray-400 text-[13px] mb-4">Cód. Item {product.id.replace('prod_', '')}</p>

          {/* Price */}
          <div className="flex items-center gap-3 mb-2">
            <span className="text-gray-400 text-[16px] line-through">
              R$ {(product.price / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
            {discount > 0 && (
              <span className="bg-gray-100 text-gray-700 text-[13px] px-2 py-0.5 rounded-md flex items-center gap-1">
                <span>↓</span> {discount}%
              </span>
            )}
          </div>
          <p className="text-gray-900 text-[32px] font-bold">
            R$ {(product.cashPrice / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>

        {/* Delivery Info */}
        <div className="bg-white mx-5 mb-5 p-4 rounded-xl border border-gray-200">
          <p className="text-gray-600 text-[13px] mb-2">Entrega em</p>
          <div className="flex items-start gap-3">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#820AD1" strokeWidth="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            <div className="flex-1">
              <p className="text-gray-900 text-[14px]">Estrada Samambaia, 507, Samambaia, Petrópolis - RJ, 2571...</p>
              <div className="mt-3 bg-gray-100 rounded-lg px-4 py-2.5 inline-block">
                <span className="text-gray-700 text-[13px]">Chegará em 13 dias úteis por R$ 66,78</span>
              </div>
              <p className="text-gray-500 text-[13px] mt-3">Vendido e entregue por {product.brandName}</p>
            </div>
            <button className="p-1">
              <Pencil size={20} className="text-[#820AD1]" />
            </button>
          </div>
        </div>

        {/* Related Products Section */}
        <div className="bg-white px-5 py-5 border-t border-gray-100">
          <h3 className="text-gray-900 text-[18px] font-bold mb-4">Confira mais produtos como esse</h3>
          <div className="flex gap-3 overflow-x-auto scrollbar-hide">
            <div className="min-w-[140px] h-[100px] bg-gray-100 rounded-lg"></div>
            <div className="min-w-[140px] h-[100px] bg-gray-100 rounded-lg"></div>
            <div className="min-w-[140px] h-[100px] bg-gray-100 rounded-lg"></div>
          </div>
        </div>
      </div>

      {/* Fixed Bottom Buttons */}
      <div className="flex-shrink-0 bg-white px-5 py-4 border-t border-gray-100 space-y-3">
        <button 
          onClick={handlePurchase}
          className="w-full py-4 bg-[#820AD1] text-white rounded-xl text-[16px] font-semibold"
        >
          Comprar agora
        </button>
        <button className="w-full py-4 bg-white border-2 border-gray-200 text-gray-700 rounded-xl text-[16px] font-semibold">
          Adicionar ao carrinho
        </button>
      </div>
    </div>
  );
}
