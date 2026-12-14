import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  ShoppingCart,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { LOCAL_SHOPS } from '../data/catalog';
import { CartItem, OrderRecord, Product } from '../types';
import {
  calculateCartSummary,
  COURIER_SHIPPING_FEE,
  FREE_COURIER_THRESHOLD,
} from '../utils/cart';
import { CartItemRow } from './CartItemRow';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  products: Product[];
  selectedShopId: string;
  initialStep?: 'cart' | 'checkout';
  onClose: () => void;
  onUpdateQty: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onSelectShopId: (shopId: string) => void;
  onOrderPlaced: (order: OrderRecord) => void;
  onSelectProduct: (product: Product) => void;
}

export function CartDrawer({
  isOpen,
  items,
  products,
  selectedShopId,
  initialStep = 'cart',
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onSelectShopId,
  onOrderPlaced,
  onSelectProduct,
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>(initialStep);
  const [fulfillment, setFulfillment] = useState<'pickup' | 'courier'>('pickup');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [latestOrder, setLatestOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setStep('cart');
        setFormError(null);
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const {
    items: resolvedItems,
    totalQuantity,
    subtotal,
    shippingFee,
    total,
  } = calculateCartSummary(items, products, fulfillment);

  const selectedShop =
    LOCAL_SHOPS.find((s) => s.id === selectedShopId) ?? LOCAL_SHOPS[0];

  const handleConfirmOrder = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      setFormError('Please enter your full name and contact phone number.');
      return;
    }
    if (fulfillment === 'courier' && !shippingAddress.trim()) {
      setFormError('Please provide a delivery street address for same-day courier.');
      return;
    }
    setFormError(null);

    const orderNumber = `SO-${Math.floor(1000 + Math.random() * 9000)}`;
    const order: OrderRecord = {
      orderNumber,
      createdAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      fulfillmentMethod: fulfillment,
      pickupShopName: fulfillment === 'pickup' ? selectedShop.name : undefined,
      shippingAddress:
        fulfillment === 'courier' ? shippingAddress.trim() : undefined,
      items: resolvedItems.map((row) => ({
        productId: row.product.id,
        name: row.product.name,
        sku: row.product.sku,
        quantity: row.quantity,
        unitPrice: row.product.price,
      })),
      subtotal,
      shippingFee,
      total,
    };

    setLatestOrder(order);
    onOrderPlaced(order);
    setStep('confirmed');
  };

  const resetAndClose = () => {
    setStep('cart');
    setFormError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-light-primary/50"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      <div
        className="fixed inset-0"
        onClick={resetAndClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 w-full max-w-md bg-light-surface h-full flex flex-col border-l border-light-outline-variant shadow-xl">
        {/* Drawer Header */}
        <div className="bg-light-primary text-light-on-primary px-5 h-16 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <ShoppingCart className="w-5 h-5 text-light-secondary-container" aria-hidden="true" />
            <h2 className="font-headline text-[18px] font-semibold tabular-nums">
              {step === 'confirmed'
                ? 'Order Confirmed'
                : step === 'checkout'
                  ? 'Order Verification'
                  : `Your Cart${totalQuantity > 0 ? ` (${totalQuantity})` : ''}`}
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close shopping cart"
            className="w-9 h-9 rounded-sm bg-light-primary-container text-light-on-primary inline-flex items-center justify-center hover:border hover:border-light-secondary-container cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
          {step === 'confirmed' && latestOrder ? (
            <div className="flex flex-col gap-5">
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-4 flex items-start gap-3">
                <CheckCircle2
                  className="w-6 h-6 text-light-secondary shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-1">
                  <span className="font-mono text-[13px] font-bold text-light-primary tabular-nums">
                    Order #{latestOrder.orderNumber} Confirmed
                  </span>
                  <p className="text-[13px] text-light-on-surface-variant">
                    {latestOrder.fulfillmentMethod === 'pickup'
                      ? `Reserved for local pickup at ${latestOrder.pickupShopName}. Ready in ~45 min.`
                      : `Scheduled for same-day courier dispatch to ${latestOrder.shippingAddress}.`}
                  </p>
                </div>
              </div>

              <div className="border border-light-outline-variant rounded divide-y divide-light-outline-variant">
                {latestOrder.items.map((item) => (
                  <div
                    key={item.productId}
                    className="p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex flex-col">
                      <span className="text-[14px] font-semibold text-light-on-surface">
                        {item.name}
                      </span>
                      <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                        {item.quantity} × ${item.unitPrice.toFixed(2)} · SKU {item.sku}
                      </span>
                    </div>
                    <span className="font-mono text-[14px] font-bold text-light-on-surface tabular-nums">
                      ${(item.quantity * item.unitPrice).toFixed(2)}
                    </span>
                  </div>
                ))}
                <div className="p-3.5 bg-light-surface-container-low flex items-center justify-between">
                  <span className="text-[14px] font-semibold text-light-on-surface">
                    Total Paid on Pickup / Delivery
                  </span>
                  <span className="font-headline text-[18px] font-bold text-light-primary tabular-nums">
                    ${latestOrder.total.toFixed(2)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={resetAndClose}
                className="w-full py-3 rounded-sm bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : resolvedItems.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 py-12">
              <ShoppingCart
                className="w-10 h-10 text-light-outline"
                aria-hidden="true"
              />
              <p className="font-headline text-[18px] font-semibold text-light-on-surface">
                Your cart is empty
              </p>
              <p className="text-[14px] text-light-on-surface-variant max-w-xs">
                Add OEM brake pads, spark plugs, air filters, or CVT kits to reserve local stock or ship today.
              </p>
              <button
                type="button"
                onClick={resetAndClose}
                className="mt-2 px-5 py-2.5 rounded-sm bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                Browse Spare Parts
              </button>
            </div>
          ) : step === 'checkout' ? (
            <form
              id="checkout-form"
              onSubmit={handleConfirmOrder}
              className="flex flex-col gap-4"
            >
              <p className="text-[13px] text-light-on-surface-variant">
                Confirm your contact details to reserve inventory. No real payment card is required in this demo storefront.
              </p>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setFulfillment('pickup')}
                  className={`p-3 rounded-sm border text-left flex flex-col gap-1 cursor-pointer transition-colors ${
                    fulfillment === 'pickup'
                      ? 'border-light-secondary bg-light-surface-container-low'
                      : 'border-light-outline-variant bg-light-surface'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-[13px] font-semibold text-light-on-surface">
                    <Store className="w-4 h-4 text-light-secondary" aria-hidden="true" />
                    <span>Local Pickup</span>
                  </div>
                  <span className="text-[12px] text-light-on-surface-variant">
                    Ready in 45 min · Free
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setFulfillment('courier')}
                  className={`p-3 rounded-sm border text-left flex flex-col gap-1 cursor-pointer transition-colors ${
                    fulfillment === 'courier'
                      ? 'border-light-secondary bg-light-surface-container-low'
                      : 'border-light-outline-variant bg-light-surface'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-[13px] font-semibold text-light-on-surface">
                    <Truck className="w-4 h-4 text-light-secondary" aria-hidden="true" />
                    <span>Same-Day Courier</span>
                  </div>
                  <span className="text-[12px] text-light-on-surface-variant tabular-nums">
                    {subtotal >= FREE_COURIER_THRESHOLD
                      ? `Free over $${FREE_COURIER_THRESHOLD}`
                      : `$${COURIER_SHIPPING_FEE.toFixed(2)} flat rate`}
                  </span>
                </button>
              </div>

              {fulfillment === 'pickup' && (
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-light-on-surface-variant">
                    Pickup Partner Shop
                  </span>
                  <select
                    value={selectedShopId}
                    onChange={(e) => onSelectShopId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-sm bg-light-surface border border-light-outline-variant text-[14px] text-light-on-surface focus:border-light-secondary focus:outline-none"
                  >
                    {LOCAL_SHOPS.map((shop) => (
                      <option key={shop.id} value={shop.id}>
                        {shop.name} ({shop.distance})
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-light-on-surface-variant">
                  Full Name
                </span>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full px-3 py-2.5 rounded-sm bg-light-surface border border-light-outline-variant text-[14px] text-light-on-surface focus:border-light-secondary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-light-on-surface-variant">
                  Phone Number
                </span>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+1 (510) 555-0199"
                  className="w-full px-3 py-2.5 rounded-sm bg-light-surface border border-light-outline-variant text-[14px] text-light-on-surface focus:border-light-secondary focus:outline-none"
                />
              </label>

              {fulfillment === 'courier' && (
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-light-on-surface-variant">
                    Delivery Street Address
                  </span>
                  <input
                    type="text"
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="420 Grand Ave, Oakland, CA 94610"
                    className="w-full px-3 py-2.5 rounded-sm bg-light-surface border border-light-outline-variant text-[14px] text-light-on-surface focus:border-light-secondary focus:outline-none"
                  />
                </label>
              )}

              {formError && (
                <p role="alert" className="text-[12px] font-medium text-light-error">
                  {formError}
                </p>
              )}
            </form>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 pb-1">
                <span className="text-[12px] font-medium text-light-on-surface-variant tabular-nums">
                  {totalQuantity} {totalQuantity === 1 ? 'item' : 'items'} in cart
                </span>
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-[12px] font-semibold text-light-secondary hover:underline cursor-pointer"
                >
                  Clear cart
                </button>
              </div>
              {resolvedItems.map((item) => (
                <CartItemRow
                  key={item.productId}
                  item={item}
                  onUpdateQty={onUpdateQty}
                  onRemoveItem={onRemoveItem}
                  onSelectProduct={(product) => {
                    onSelectProduct(product);
                    resetAndClose();
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {resolvedItems.length > 0 && step !== 'confirmed' && (
          <div className="border-t border-light-outline-variant bg-light-surface-container-low p-5 flex flex-col gap-3 shrink-0">
            <div className="flex flex-col gap-1 text-[13px] tabular-nums">
              <div className="flex items-center justify-between text-light-on-surface-variant">
                <span>Subtotal</span>
                <span className="font-mono font-semibold text-light-on-surface">
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between text-light-on-surface-variant">
                <span>
                  {fulfillment === 'pickup' ? 'Local Shop Pickup' : 'Same-Day Courier'}
                </span>
                <span className="font-mono">
                  {shippingFee === 0 ? 'Free' : `$${shippingFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant text-[16px] font-bold text-light-on-surface">
                <span>Total</span>
                <span className="font-headline tabular-nums">
                  ${total.toFixed(2)}
                </span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 rounded-sm bg-light-secondary text-light-on-secondary text-[14px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                Proceed to Order Checkout
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setFormError(null);
                    setStep('cart');
                  }}
                  className="py-3 rounded-sm bg-light-surface border border-light-outline-variant text-light-on-surface text-[13px] font-semibold hover:bg-light-surface-container cursor-pointer"
                >
                  Back to Cart
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="py-3 rounded-sm bg-light-secondary text-light-on-secondary text-[13px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Place Demo Order
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
