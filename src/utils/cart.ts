import { CartItem, Product } from '../types';

export const CART_STORAGE_KEY = 'spares_out_cart_v1';
export const FREE_COURIER_THRESHOLD = 75;
export const COURIER_SHIPPING_FEE = 6.95;

export interface ResolvedCartItem {
  productId: string;
  quantity: number;
  product: Product;
  lineTotal: number;
}

export interface CartSummary {
  items: ResolvedCartItem[];
  totalQuantity: number;
  subtotal: number;
  shippingFee: number;
  total: number;
}

export function sanitizeCartItems(
  raw: unknown,
  products: Product[],
): CartItem[] {
  if (!Array.isArray(raw)) return [];

  const productMap = new Map(products.map((p) => [p.id, p]));
  const merged = new Map<string, number>();

  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const { productId, quantity } = entry as Partial<CartItem>;
    if (typeof productId !== 'string' || typeof quantity !== 'number') continue;
    const product = productMap.get(productId);
    if (!product || !Number.isFinite(quantity)) continue;

    const wholeQty = Math.floor(quantity);
    if (wholeQty <= 0) continue;

    const current = merged.get(productId) ?? 0;
    merged.set(productId, Math.min(product.stockCount, current + wholeQty));
  }

  return Array.from(merged.entries()).map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
}

export function loadCartFromStorage(products: Product[]): CartItem[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeCartItems(JSON.parse(raw), products);
  } catch {
    return [];
  }
}

export function saveCartToStorage(cart: CartItem[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function addItemToCart(
  cart: CartItem[],
  product: Product,
  quantity = 1,
): CartItem[] {
  const safeAdd = Math.max(1, Math.floor(quantity));
  const existing = cart.find((item) => item.productId === product.id);

  if (existing) {
    return cart.map((item) =>
      item.productId === product.id
        ? {
            ...item,
            quantity: Math.min(product.stockCount, item.quantity + safeAdd),
          }
        : item,
    );
  }

  return [
    ...cart,
    {
      productId: product.id,
      quantity: Math.min(product.stockCount, safeAdd),
    },
  ];
}

export function updateCartItemQuantity(
  cart: CartItem[],
  productId: string,
  nextQuantity: number,
  products: Product[],
): CartItem[] {
  const wholeQty = Math.floor(nextQuantity);
  if (wholeQty <= 0) {
    return cart.filter((item) => item.productId !== productId);
  }

  const product = products.find((p) => p.id === productId);
  const clampedQty = product
    ? Math.min(product.stockCount, wholeQty)
    : wholeQty;

  return cart.map((item) =>
    item.productId === productId ? { ...item, quantity: clampedQty } : item,
  );
}

export function removeItemFromCart(
  cart: CartItem[],
  productId: string,
): CartItem[] {
  return cart.filter((item) => item.productId !== productId);
}

export function calculateCartSummary(
  cart: CartItem[],
  products: Product[],
  fulfillment: 'pickup' | 'courier' = 'pickup',
): CartSummary {
  const items: ResolvedCartItem[] = [];

  for (const entry of cart) {
    const product = products.find((p) => p.id === entry.productId);
    if (!product || entry.quantity <= 0) continue;
    const lineTotal = Number((product.price * entry.quantity).toFixed(2));
    items.push({
      productId: entry.productId,
      quantity: entry.quantity,
      product,
      lineTotal,
    });
  }

  const totalQuantity = items.reduce((sum, row) => sum + row.quantity, 0);
  const subtotal = Number(
    items.reduce((sum, row) => sum + row.lineTotal, 0).toFixed(2),
  );
  const shippingFee =
    fulfillment === 'courier' && subtotal > 0 && subtotal < FREE_COURIER_THRESHOLD
      ? COURIER_SHIPPING_FEE
      : 0;
  const total = Number((subtotal + shippingFee).toFixed(2));

  return {
    items,
    totalQuantity,
    subtotal,
    shippingFee,
    total,
  };
}
