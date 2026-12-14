import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AuthPages, type AuthPageMode } from './components/AuthPages';
import { CartDrawer } from './components/CartDrawer';
import { CustomerProfileView } from './components/CustomerProfileView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomepageView } from './components/HomepageView';
import { ProductDetailsView } from './components/ProductDetailsView';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ShopDetailsModal } from './components/ShopDetailsModal';
import { useAuth } from './context/AuthContext';
import { LOCAL_SHOPS, PRODUCTS } from './data/catalog';
import {
  CartItem,
  LocalShop,
  OrderRecord,
  Product,
  SavedVehicle,
  SearchFilters,
  VehicleType,
} from './types';
import {
  addItemToCart,
  calculateCartSummary,
  loadCartFromStorage,
  removeItemFromCart,
  saveCartToStorage,
  updateCartItemQuantity,
} from './utils/cart';
import {
  DEFAULT_SEARCH_FILTERS,
  filterSpareParts,
} from './utils/searchProducts';

const STORAGE_ORDERS_KEY = 'spares_out_orders_v1';
const STORAGE_VEHICLE_KEY = 'spares_out_garage_v1';

type AppPage = 'home' | 'product' | 'login' | 'register' | 'reset' | 'profile';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getInitialPageFromHash(): AppPage {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (hash === 'login') return 'login';
  if (hash === 'register') return 'register';
  if (hash === 'reset-password' || hash === 'reset') return 'reset';
  if (hash === 'profile') return 'profile';
  return 'home';
}

export default function App() {
  const { user, profile, logoutCustomer } = useAuth();

  const [page, setPage] = useState<AppPage>(() => getInitialPageFromHash());
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_SEARCH_FILTERS);

  const [cart, setCart] = useState<CartItem[]>(() =>
    loadCartFromStorage(PRODUCTS),
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStorage<OrderRecord[]>(STORAGE_ORDERS_KEY, []),
  );
  const [savedVehicle, setSavedVehicle] = useState<SavedVehicle | null>(() =>
    readStorage<SavedVehicle | null>(STORAGE_VEHICLE_KEY, null),
  );

  const [cartOpen, setCartOpen] = useState(false);
  const [cartInitialStep, setCartInitialStep] = useState<'cart' | 'checkout'>('cart');
  const [activeShop, setActiveShop] = useState<LocalShop | null>(null);
  const [selectedShopId, setSelectedShopId] = useState<string>(LOCAL_SHOPS[0].id);
  const [cartToast, setCartToast] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleHashChange = () => {
      const next = getInitialPageFromHash();
      if (next !== 'home') {
        setSelectedProductId(null);
        setPage(next);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    saveCartToStorage(cart);
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      if (savedVehicle) {
        window.localStorage.setItem(
          STORAGE_VEHICLE_KEY,
          JSON.stringify(savedVehicle),
        );
      } else {
        window.localStorage.removeItem(STORAGE_VEHICLE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [savedVehicle]);

  useEffect(() => {
    if (profile?.preferredShopId) {
      setSelectedShopId(profile.preferredShopId);
    }
  }, [profile?.preferredShopId]);

  const totalCartCount = useMemo(
    () => calculateCartSummary(cart, PRODUCTS).totalQuantity,
    [cart],
  );

  const activeProduct = useMemo(
    () => PRODUCTS.find((p) => p.id === selectedProductId) ?? null,
    [selectedProductId],
  );

  const filteredProducts = useMemo(
    () => filterSpareParts(PRODUCTS, filters),
    [filters],
  );

  const customerDisplayName = useMemo(() => {
    if (!user) return null;
    return (
      profile?.fullName?.trim() ||
      user.displayName?.trim() ||
      user.email?.split('@')[0] ||
      'Account'
    );
  }, [user, profile]);

  const triggerCartToast = (message: string) => {
    setCartToast(message);
    window.setTimeout(() => {
      setCartToast((curr) => (curr === message ? null : curr));
    }, 2400);
  };

  const handleAddToCart = (product: Product, quantity = 1) => {
    setCart((prev) => addItemToCart(prev, product, quantity));
    triggerCartToast(`Added ${product.name} to cart`);
  };

  const handleBuyNow = (product: Product, quantity = 1) => {
    handleAddToCart(product, quantity);
    setCartInitialStep('checkout');
    setCartOpen(true);
  };

  const handleUpdateQty = (productId: string, quantity: number) => {
    setCart((prev) => updateCartItemQuantity(prev, productId, quantity, PRODUCTS));
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => removeItemFromCart(prev, productId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleOrderPlaced = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
  };

  const handleNavigateHome = (sectionId?: string) => {
    setSelectedProductId(null);
    setPage('home');
    setAuthNotice(null);
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    if (!sectionId || sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.setTimeout(() => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 40);
  };

  const handleSearchClick = () => {
    setSelectedProductId(null);
    setPage('home');
    setAuthNotice(null);
    window.setTimeout(() => {
      searchInputRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      searchInputRef.current?.focus();
    }, 50);
  };

  const handleSelectCategory = (category: 'all' | VehicleType) => {
    setFilters((prev) => ({
      ...prev,
      vehicleType: category,
    }));
    const featured = document.getElementById('featured');
    if (featured) {
      featured.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProductId(product.id);
    setPage('product');
    setAuthNotice(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToAuth = useCallback((mode: AuthPageMode, notice?: string) => {
    setSelectedProductId(null);
    setAuthNotice(notice ?? null);
    setPage(mode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToProfile = useCallback(() => {
    setSelectedProductId(null);
    setAuthNotice(null);
    setPage('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleProtectedRedirect = useCallback(() => {
    navigateToAuth(
      'login',
      'Please sign in to access your SPARES OUT customer profile.',
    );
  }, [navigateToAuth]);

  const handleLogout = async () => {
    await logoutCustomer();
    setPage('home');
    setAuthNotice(null);
    triggerCartToast('Signed out securely');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const savedVehicleLabel = savedVehicle
    ? `${savedVehicle.year} ${savedVehicle.brand} ${savedVehicle.model}`
    : null;

  const headerActiveView: 'home' | 'product' | 'auth' | 'profile' =
    page === 'product' && activeProduct
      ? 'product'
      : page === 'profile'
        ? 'profile'
        : page === 'login' || page === 'register' || page === 'reset'
          ? 'auth'
          : 'home';

  return (
    <div className="min-h-screen flex flex-col bg-light-background text-light-on-surface">
      <Header
        cartCount={totalCartCount}
        activeView={headerActiveView}
        customerName={customerDisplayName}
        onNavigateHome={handleNavigateHome}
        onSearchClick={handleSearchClick}
        onOpenCart={() => {
          setCartInitialStep('cart');
          setCartOpen(true);
        }}
        onOpenAuthOrProfile={() => {
          if (user) {
            navigateToProfile();
          } else {
            navigateToAuth('login');
          }
        }}
        onOpenRegister={() => navigateToAuth('register')}
        onLogout={() => void handleLogout()}
      />

      {page === 'login' || page === 'register' || page === 'reset' ? (
        <AuthPages
          mode={page}
          notice={authNotice}
          onSwitchMode={(nextMode) => navigateToAuth(nextMode)}
          onSuccess={navigateToProfile}
          onBackHome={() => handleNavigateHome('home')}
        />
      ) : page === 'profile' ? (
        <ProtectedRoute onUnauthenticated={handleProtectedRedirect}>
          <CustomerProfileView
            savedVehicle={savedVehicle}
            orders={orders}
            selectedShopId={selectedShopId}
            onBackHome={() => handleNavigateHome('home')}
            onSaveVehicle={setSavedVehicle}
            onClearVehicle={() => setSavedVehicle(null)}
            onApplyVehicleFilter={(vehicle) => {
              setSelectedProductId(null);
              setPage('home');
              setFilters({
                query: '',
                vehicleType: vehicle.vehicleType,
                brand: vehicle.brand,
                model: vehicle.model,
                year: vehicle.year,
              });
              window.setTimeout(() => {
                document
                  .getElementById('featured')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 50);
            }}
            onSelectShopId={setSelectedShopId}
            onLoggedOut={() => {
              setPage('home');
              triggerCartToast('Signed out securely');
            }}
          />
        </ProtectedRoute>
      ) : page === 'product' && activeProduct ? (
        <ProductDetailsView
          key={activeProduct.id}
          product={activeProduct}
          onBack={() => handleNavigateHome('featured')}
          onAddToCart={(product, qty) => handleAddToCart(product, qty)}
          onBuyNow={(product, qty) => handleBuyNow(product, qty)}
          onOpenCart={() => {
            setCartInitialStep('cart');
            setCartOpen(true);
          }}
          onSelectShop={(shop) => setActiveShop(shop)}
        />
      ) : (
        <HomepageView
          products={filteredProducts}
          filters={filters}
          savedVehicleLabel={savedVehicleLabel}
          cartToast={cartToast}
          searchInputRef={searchInputRef}
          onFiltersChange={setFilters}
          onSearchSubmit={(submittedFilters) => {
            setFilters({
              ...submittedFilters,
              query: submittedFilters.query.trim(),
            });
            window.setTimeout(() => {
              document
                .getElementById('featured')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 30);
          }}
          onResetFilters={() => setFilters(DEFAULT_SEARCH_FILTERS)}
          onSelectCategory={handleSelectCategory}
          onSelectProduct={handleSelectProduct}
          onAddToCart={(product) => handleAddToCart(product, 1)}
          onBuyNow={(product) => handleBuyNow(product, 1)}
          onSelectShop={(shop) => setActiveShop(shop)}
        />
      )}

      <Footer />

      <CartDrawer
        key={`${cartOpen}-${cartInitialStep}`}
        isOpen={cartOpen}
        items={cart}
        products={PRODUCTS}
        selectedShopId={selectedShopId}
        initialStep={cartInitialStep}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onSelectShopId={setSelectedShopId}
        onOrderPlaced={handleOrderPlaced}
        onSelectProduct={handleSelectProduct}
      />

      <ShopDetailsModal
        shop={activeShop}
        products={PRODUCTS}
        selectedShopId={selectedShopId}
        onClose={() => setActiveShop(null)}
        onSelectForPickup={(shopId) => {
          setSelectedShopId(shopId);
          const shop = LOCAL_SHOPS.find((s) => s.id === shopId);
          if (shop) {
            triggerCartToast(`Pickup set to ${shop.name}`);
          }
        }}
        onSelectProduct={handleSelectProduct}
      />
    </div>
  );
}
