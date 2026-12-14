import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  Shield,
  ShoppingCart,
  Store,
  Verified,
  Zap,
} from 'lucide-react';
import { LOCAL_SHOPS } from '../data/catalog';
import { LocalShop, Product } from '../types';
import { ResilientImage } from './ResilientImage';

interface ProductDetailsViewProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow: (product: Product, quantity: number) => void;
  onOpenCart: () => void;
  onSelectShop: (shop: LocalShop) => void;
}

export function ProductDetailsView({
  product,
  onBack,
  onAddToCart,
  onBuyNow,
  onOpenCart,
  onSelectShop,
}: ProductDetailsViewProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedModel, setSelectedModel] = useState('all');
  const [feedback, setFeedback] = useState<string | null>(null);

  const pickupShop =
    LOCAL_SHOPS.find((s) => s.id === product.pickupShopId) ?? LOCAL_SHOPS[0];

  const subtotal = (quantity * product.price).toFixed(2);
  const filteredFitment =
    selectedModel === 'all'
      ? product.compatibility
      : product.compatibility.filter(
          (entry) => `${entry.brand} ${entry.model}` === selectedModel,
        );

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setFeedback(`Added ${quantity} × ${product.name} to your cart.`);
  };

  const handleBuyNow = () => {
    onBuyNow(product, quantity);
  };

  return (
    <main className="flex-1">
      {/* Breadcrumb & Back Link */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-4 flex flex-wrap items-center justify-between gap-4">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-[12px] leading-[18px] text-light-on-surface-variant"
        >
          <button
            type="button"
            onClick={onBack}
            className="hover:text-light-primary transition-colors duration-150 cursor-pointer"
          >
            Home
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={onBack}
            className="hover:text-light-primary transition-colors duration-150 cursor-pointer"
          >
            {product.vehicleType}
          </button>
          <span aria-hidden="true">/</span>
          <span>{product.system}</span>
          <span aria-hidden="true">/</span>
          <span className="text-light-on-surface font-medium">{product.name}</span>
        </nav>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-light-primary hover:text-light-secondary transition-colors duration-150 whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Spare Parts</span>
        </button>
      </div>

      {/* Product Hero: Large Image + Core Purchase Details */}
      <section
        aria-label="Product details"
        className="max-w-7xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Left Column: Large Product Image Stage */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="bg-light-surface border border-light-outline-variant rounded-lg p-6 sm:p-8 flex flex-col gap-6">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[12px] font-semibold text-light-primary">
                  {product.certification}
                </span>
                <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                  SKU {product.sku} · OEM {product.oemNumber}
                </span>
              </div>

              <div className="flex items-center justify-center py-2 sm:py-4">
                <ResilientImage
                  src={product.image}
                  alt={product.imageAlt}
                  className="w-full h-72 sm:h-96 object-contain"
                />
              </div>

              <div className="pt-4 border-t border-light-outline-variant grid grid-cols-3 gap-4 text-center">
                {product.specs.map((spec, idx) => (
                  <div
                    key={spec.label}
                    className={`flex flex-col gap-0.5 ${
                      idx > 0 ? 'border-l border-light-outline-variant pl-2' : ''
                    }`}
                  >
                    <span className="text-[12px] font-semibold text-light-on-surface">
                      {spec.label}
                    </span>
                    <span className="text-[12px] text-light-on-surface-variant">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Title, Price, Stock, Description, Quantity & Purchase */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="bg-light-surface border border-light-outline-variant rounded-lg p-6 sm:p-8 flex flex-col gap-6">
              {/* Category & Rating */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[14px] font-semibold text-light-secondary">
                  {product.vehicleType} · {product.system} System
                </span>
                <div className="inline-flex items-center gap-1.5 text-[12px] tabular-nums">
                  <span className="font-mono font-bold text-light-on-surface">
                    {product.rating.toFixed(1)} ★
                  </span>
                  <span className="text-light-on-surface-variant">
                    · {product.reviewCount} verified reviews
                  </span>
                </div>
              </div>

              {/* Product Name */}
              <div className="flex flex-col gap-2">
                <h1 className="font-headline text-[28px] leading-[34px] sm:text-[34px] sm:leading-[40px] tracking-[-0.4px] font-bold text-light-on-surface text-balance">
                  {product.name}
                </h1>
                <p className="text-[14px] leading-[21px] text-light-on-surface-variant">
                  {product.shortSubtitle}
                </p>
              </div>

              {/* Price & Stock Availability */}
              <div className="py-4 border-y border-light-outline-variant flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-baseline gap-3">
                  <span className="font-headline text-[32px] sm:text-[34px] leading-[40px] font-bold text-light-on-surface tabular-nums">
                    ${product.price.toFixed(2)}
                  </span>
                  <span className="text-[12px] text-light-on-surface-variant">
                    {product.unitLabel}
                  </span>
                </div>

                <div className="flex flex-col sm:items-end gap-0.5">
                  <span
                    className={`text-[12px] font-semibold tabular-nums ${
                      product.isLowStock ? 'text-light-secondary' : 'text-light-primary'
                    }`}
                  >
                    {product.stockStatus} · {product.stockCount} units ready
                  </span>
                  <span className="text-[12px] text-light-on-surface-variant">
                    {product.shippingDetail}
                  </span>
                </div>
              </div>

              {/* Product Description */}
              <div className="flex flex-col gap-2">
                <h2 className="text-[16px] leading-[22px] font-semibold text-light-on-surface">
                  Product Description
                </h2>
                <p className="text-[14px] leading-[21px] text-light-on-surface-variant max-w-prose text-pretty">
                  {product.description}
                </p>
              </div>

              {/* Quantity Selector + Action Buttons */}
              <div className="flex flex-col gap-4 pt-1">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="text-[14px] font-semibold text-light-on-surface">
                      Quantity
                    </span>
                    <div className="inline-flex items-center border border-light-outline-variant rounded-sm bg-light-surface-container-low">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="w-10 h-10 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container transition-colors duration-150 cursor-pointer"
                      >
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <span className="w-12 text-center font-mono text-[14px] font-bold text-light-on-surface tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity((q) => Math.min(product.stockCount, q + 1))
                        }
                        aria-label="Increase quantity"
                        className="w-10 h-10 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container transition-colors duration-150 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <span className="text-[14px] text-light-on-surface-variant tabular-nums">
                    Subtotal:{' '}
                    <strong className="text-light-on-surface font-semibold">
                      ${subtotal}
                    </strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="py-3.5 px-6 rounded-sm bg-light-secondary text-light-on-secondary text-[14px] font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity duration-150 whitespace-nowrap cursor-pointer"
                  >
                    <Zap className="w-5 h-5" aria-hidden="true" />
                    <span>Buy Now</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleAdd}
                    className="py-3.5 px-6 rounded-sm bg-light-primary text-light-on-primary text-[14px] font-semibold inline-flex items-center justify-center gap-2 hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap cursor-pointer"
                  >
                    <ShoppingCart className="w-5 h-5" aria-hidden="true" />
                    <span>Add to Cart</span>
                  </button>
                </div>

                {feedback && (
                  <div
                    role="status"
                    className="px-4 py-2.5 rounded-sm bg-light-primary text-light-on-primary text-[13px] font-medium flex flex-wrap items-center justify-between gap-2"
                  >
                    <span>{feedback}</span>
                    <button
                      type="button"
                      onClick={onOpenCart}
                      className="font-mono text-[12px] text-light-secondary-container hover:underline cursor-pointer"
                    >
                      Open Cart →
                    </button>
                  </div>
                )}
              </div>

              {/* Fulfillment & Guarantee Highlights */}
              <div className="pt-4 border-t border-light-outline-variant grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex items-start gap-2.5">
                  <Verified
                    className="w-5 h-5 text-light-secondary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[12px] font-semibold text-light-on-surface">
                      100% Fitment
                    </span>
                    <span className="text-[12px] text-light-on-surface-variant">
                      Guaranteed OEM match
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectShop(pickupShop)}
                  className="flex items-start gap-2.5 text-left group cursor-pointer"
                >
                  <Store
                    className="w-5 h-5 text-light-secondary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[12px] font-semibold text-light-on-surface group-hover:text-light-secondary transition-colors">
                      Local Pickup
                    </span>
                    <span className="text-[12px] text-light-on-surface-variant">
                      {pickupShop.name.split(' ').slice(0, 2).join(' ')} ·{' '}
                      {pickupShop.distance}
                    </span>
                  </div>
                </button>

                <div className="flex items-start gap-2.5">
                  <Shield
                    className="w-5 h-5 text-light-secondary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[12px] font-semibold text-light-on-surface">
                      {product.warranty}
                    </span>
                    <span className="text-[12px] text-light-on-surface-variant">
                      {product.warrantySub}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vehicle Compatibility Section */}
      <section
        id="compatibility"
        className="bg-light-surface border-t border-b border-light-outline-variant py-12 sm:py-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-6 sm:gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <h2 className="font-headline text-[26px] leading-[32px] sm:text-[34px] sm:leading-[40px] tracking-tight font-bold text-light-on-surface">
                Vehicle Compatibility
              </h2>
              <p className="text-[14px] sm:text-[16px] leading-[21px] sm:leading-[24px] text-light-on-surface-variant">
                Verified direct-fit applications for SKU {product.sku}. Select your vehicle to confirm fitment.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <label htmlFor="fitment-check" className="sr-only">
                Check your vehicle compatibility
              </label>
              <select
                id="fitment-check"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="px-3.5 py-2.5 rounded-sm bg-light-surface-container-low border border-light-outline-variant text-light-on-surface text-[14px] focus:border-light-secondary focus:ring-1 focus:ring-light-secondary focus:outline-none"
              >
                <option value="all">
                  All Compatible Models ({product.compatibility.length})
                </option>
                {product.compatibility.map((entry) => {
                  const full = `${entry.brand} ${entry.model}`;
                  return (
                    <option key={full} value={full}>
                      {full} ({entry.yearRange})
                    </option>
                  );
                })}
              </select>
              <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-light-surface-container text-light-primary border border-light-outline-variant text-[12px] font-medium shrink-0">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Direct Fit</span>
              </span>
            </div>
          </div>

          {/* Mobile Compatibility Cards */}
          <div className="flex flex-col gap-3 md:hidden">
            {filteredFitment.map((entry) => (
              <div
                key={`${entry.brand}-${entry.model}`}
                className="bg-light-surface-container-low border border-light-outline-variant rounded p-4 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[16px] font-semibold text-light-on-surface">
                    {entry.brand} {entry.model}
                  </span>
                  <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                    {entry.yearRange}
                  </span>
                </div>
                <p className="text-[13px] text-light-on-surface-variant">
                  {entry.engineTrim} · {entry.position}
                </p>
                <span className="text-[12px] font-medium text-light-primary">
                  {entry.status}
                </span>
              </div>
            ))}
          </div>

          {/* Desktop Compatibility Table */}
          <div className="hidden md:block border border-light-outline-variant rounded-lg overflow-hidden bg-light-surface">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <th className="py-3.5 px-5 text-[12px] font-medium text-light-on-surface-variant">
                    Make &amp; Model
                  </th>
                  <th className="py-3.5 px-5 text-[12px] font-medium text-light-on-surface-variant">
                    Model Years
                  </th>
                  <th className="py-3.5 px-5 text-[12px] font-medium text-light-on-surface-variant">
                    Engine / Trim
                  </th>
                  <th className="py-3.5 px-5 text-[12px] font-medium text-light-on-surface-variant">
                    Position
                  </th>
                  <th className="py-3.5 px-5 text-[12px] font-medium text-light-on-surface-variant text-right">
                    Fitment Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filteredFitment.map((entry) => (
                  <tr
                    key={`${entry.brand}-${entry.model}`}
                    className="hover:bg-light-surface-container-low transition-colors duration-150"
                  >
                    <td className="py-4 px-5 text-[16px] font-semibold text-light-on-surface">
                      {entry.brand} {entry.model}
                    </td>
                    <td className="py-4 px-5 font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                      {entry.yearRange}
                    </td>
                    <td className="py-4 px-5 text-[14px] text-light-on-surface-variant">
                      {entry.engineTrim}
                    </td>
                    <td className="py-4 px-5 text-[14px] text-light-on-surface-variant">
                      {entry.position}
                    </td>
                    <td className="py-4 px-5 text-right text-[12px] font-semibold text-light-primary">
                      {entry.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}
