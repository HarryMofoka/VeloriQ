import { useSyncExternalStore } from 'react';
import { products } from './data';

export interface CartItem {
  productId: number;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  email: string;
  items: CartItem[];
  totalUSD: number;
  status: 'Confirmed';
  createdAt: string;
}

export interface UserProfile {
  name: string;
  email: string;
}

interface UIState {
  isCartOpen: boolean;
  isMenuOpen: boolean;
  isSearchOpen: boolean;
  isUserOpen: boolean;
  cartItems: CartItem[];
  orders: OrderRecord[];
  user: UserProfile | null;
}

const CART_KEY = 'veloriq.cart.v1';
const ORDERS_KEY = 'veloriq.orders.v1';
const USER_KEY = 'veloriq.user.v1';

function readStorage<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Ignore quota errors
  }
}

let state: UIState = {
  isCartOpen: false,
  isMenuOpen: false,
  isSearchOpen: false,
  isUserOpen: false,
  cartItems: readStorage<CartItem[]>(CART_KEY, []),
  orders: readStorage<OrderRecord[]>(ORDERS_KEY, []),
  user: readStorage<UserProfile | null>(USER_KEY, null),
};

const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) listener();
}

export function scrollToProductIndex(index: number) {
  const clamped = Math.max(0, Math.min(products.length - 1, index));
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const targetY = products.length > 1 ? (clamped / (products.length - 1)) * maxScroll : 0;
  window.scrollTo({ top: targetY, behavior: 'smooth' });
}

export const uiActions = {
  toggleCart: () => {
    state = { ...state, isCartOpen: !state.isCartOpen, isMenuOpen: false, isSearchOpen: false, isUserOpen: false };
    emitChange();
  },
  closeCart: () => { state = { ...state, isCartOpen: false }; emitChange(); },

  toggleMenu: () => {
    state = { ...state, isMenuOpen: !state.isMenuOpen, isCartOpen: false, isSearchOpen: false, isUserOpen: false };
    emitChange();
  },
  closeMenu: () => { state = { ...state, isMenuOpen: false }; emitChange(); },

  toggleSearch: () => {
    state = { ...state, isSearchOpen: !state.isSearchOpen, isCartOpen: false, isMenuOpen: false, isUserOpen: false };
    emitChange();
  },
  closeSearch: () => { state = { ...state, isSearchOpen: false }; emitChange(); },

  toggleUser: () => {
    state = { ...state, isUserOpen: !state.isUserOpen, isCartOpen: false, isMenuOpen: false, isSearchOpen: false };
    emitChange();
  },
  closeUser: () => { state = { ...state, isUserOpen: false }; emitChange(); },

  closeAll: () => {
    state = { ...state, isCartOpen: false, isMenuOpen: false, isSearchOpen: false, isUserOpen: false };
    emitChange();
  },

  addToCart: (productId: number) => {
    const existing = state.cartItems.find((i) => i.productId === productId);
    const nextItems = existing
      ? state.cartItems.map((i) => (i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i))
      : [...state.cartItems, { productId, quantity: 1 }];
    state = { ...state, cartItems: nextItems, isCartOpen: true };
    writeStorage(CART_KEY, nextItems);
    emitChange();
  },

  updateQuantity: (productId: number, delta: number) => {
    const nextItems = state.cartItems
      .map((i) => (i.productId === productId ? { ...i, quantity: i.quantity + delta } : i))
      .filter((i) => i.quantity > 0);
    state = { ...state, cartItems: nextItems };
    writeStorage(CART_KEY, nextItems);
    emitChange();
  },

  removeFromCart: (productId: number) => {
    const nextItems = state.cartItems.filter((i) => i.productId !== productId);
    state = { ...state, cartItems: nextItems };
    writeStorage(CART_KEY, nextItems);
    emitChange();
  },

  clearCart: () => {
    state = { ...state, cartItems: [] };
    writeStorage(CART_KEY, []);
    emitChange();
  },

  placeOrder: (email: string): OrderRecord => {
    const totalUSD = state.cartItems.reduce((acc, item) => {
      const p = products.find((prod) => prod.id === item.productId);
      return acc + (p ? p.basePrice * item.quantity : 0);
    }, 0);
    const order: OrderRecord = {
      id: `VLQ-${Math.floor(100000 + Math.random() * 900000)}`,
      email: email.trim().toLowerCase(),
      items: [...state.cartItems],
      totalUSD,
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
    };
    const nextOrders = [order, ...state.orders].slice(0, 20);
    state = { ...state, orders: nextOrders, cartItems: [] };
    writeStorage(ORDERS_KEY, nextOrders);
    writeStorage(CART_KEY, []);
    emitChange();
    return order;
  },

  signIn: (name: string, email: string) => {
    const profile = { name: name.trim() || 'VeloriQ Member', email: email.trim().toLowerCase() };
    state = { ...state, user: profile };
    writeStorage(USER_KEY, profile);
    emitChange();
  },

  signOut: () => {
    state = { ...state, user: null };
    writeStorage(USER_KEY, null);
    emitChange();
  },
};

export function useUIState() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => state
  );
}
