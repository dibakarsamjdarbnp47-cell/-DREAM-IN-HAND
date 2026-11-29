import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, setAuthToken } from '../lib/api.ts';
import type {
  AuthUser,
  CartItem,
  Language,
  NavPage,
  ProductItem,
  RankRow,
  RankVerificationFlag,
  TourItem,
} from '../types/index.ts';

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  page: NavPage;
  navigate: (page: NavPage) => void;
  user: AuthUser | null;
  setSession: (token: string | null, user: AuthUser | null) => void;
  logout: () => Promise<void>;
  settings: Record<string, string>;
  ranks: RankRow[];
  verificationFlags: RankVerificationFlag[];
  allRanksVerified: boolean;
  tours: TourItem[];
  products: ProductItem[];
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: ProductItem, qty?: number) => void;
  updateCartQty: (productId: number, qty: number) => void;
  clearCart: () => void;
  refreshPublicData: () => Promise<void>;
  toast: { type: 'success' | 'error' | 'info'; message: string } | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Language>('en');
  const [page, setPage] = useState<NavPage>('home');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [ranks, setRanks] = useState<RankRow[]>([]);
  const [verificationFlags, setVerificationFlags] = useState<RankVerificationFlag[]>([]);
  const [allRanksVerified, setAllRanksVerified] = useState(false);
  const [tours, setTours] = useState<TourItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  }, []);

  const navigate = useCallback((target: NavPage) => {
    setPage(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const setSession = useCallback((token: string | null, authUser: AuthUser | null) => {
    setAuthToken(token);
    setUser(authUser);
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore if session already expired
    }
    setAuthToken(null);
    setUser(null);
    showToast('Signed out securely.', 'info');
    setPage('home');
  }, [showToast]);

  const refreshPublicData = useCallback(async () => {
    try {
      const [settingsRes, ranksRes, toursRes, productsRes] = await Promise.all([
        apiRequest<{ settings: Record<string, string> }>('/api/public/settings'),
        apiRequest<{
          ranks: RankRow[];
          verificationFlags: RankVerificationFlag[];
          allVerified: boolean;
        }>('/api/public/ranks'),
        apiRequest<{ tours: TourItem[] }>('/api/public/tours'),
        apiRequest<{ products: ProductItem[] }>('/api/products'),
      ]);
      setSettings(settingsRes.settings || {});
      setRanks(ranksRes.ranks || []);
      setVerificationFlags(ranksRes.verificationFlags || []);
      setAllRanksVerified(Boolean(ranksRes.allVerified));
      setTours(toursRes.tours || []);
      setProducts(productsRes.products || []);
    } catch (err) {
      console.error('Failed loading public data:', err);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  const addToCart = useCallback(
    (product: ProductItem, qty = 1) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.product.id === product.id);
        if (existing) {
          return prev.map((i) =>
            i.product.id === product.id
              ? { ...i, quantity: Math.min(product.stock, i.quantity + qty) }
              : i
          );
        }
        return [...prev, { product, quantity: Math.min(product.stock, qty) }];
      });
      setCartOpen(true);
      showToast(`${product.name} added to cart.`, 'success');
    },
    [showToast]
  );

  const updateCartQty = useCallback((productId: number, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId ? { ...i, quantity: Math.min(i.product.stock, qty) } : i
      )
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        page,
        navigate,
        user,
        setSession,
        logout,
        settings,
        ranks,
        verificationFlags,
        allRanksVerified,
        tours,
        products,
        cart,
        cartOpen,
        setCartOpen,
        addToCart,
        updateCartQty,
        clearCart,
        refreshPublicData,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
