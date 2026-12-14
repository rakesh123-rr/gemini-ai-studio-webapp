import type { FormEvent, KeyboardEvent, RefObject } from 'react';
import { hasActiveSearchFilters } from '../utils/searchProducts';
import {
  AddToCartIcon,
  BikeIcon,
  CarIcon,
  ScooterIcon,
} from './Icons';
import {
  FILTER_BRANDS,
  FILTER_MODELS,
  FILTER_YEARS,
  HERO_IMAGE,
  LOCAL_SHOPS,
  VEHICLE_CATEGORIES,
} from '../data/catalog';
import { LocalShop, Product, SearchFilters, VehicleType } from '../types';
import { ResilientImage } from './ResilientImage';
import { RotateCcw, Search, ShoppingCart } from 'lucide-react';

interface HomepageViewProps {
  products: Product[];
  filters: SearchFilters;
  savedVehicleLabel: string | null;
  cartToast: string | null;
  searchInputRef: RefObject<HTMLInputElement | null>;
  onFiltersChange: (next: SearchFilters) => void;
  onSearchSubmit: (next: SearchFilters) => void;
  onResetFilters: () => void;
  onSelectCategory: (category: 'all' | VehicleType) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  onSelectShop: (shop: LocalShop) => void;
}

function CategoryIcon({
  type,
  className,
}: {
  type: VehicleType;
  className?: string;
}) {
  if (type === 'Cars') return <CarIcon className={className} />;
  if (type === 'Bikes') return <BikeIcon className={className} />;
  return <ScooterIcon className={className} />;
}

export function HomepageView({
  products,
  filters,
  savedVehicleLabel,
  cartToast,
  searchInputRef,
  onFiltersChange,
  onSearchSubmit,
  onResetFilters,
  onSelectCategory,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
  onSelectShop,
}: HomepageViewProps) {
  const hasActiveFilter = hasActiveSearchFilters(filters);

  const handleHeroSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit(filters);
  };

  const handleFormKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
    if (e.key === 'Enter' && (e.target as HTMLElement).tagName !== 'BUTTON') {
      e.preventDefault();
      onSearchSubmit(filters);
    }
  };

  const filterSummaryText = (() => {
    if (!hasActiveFilter) {
      return 'Top-rated OEM replacements ready for instant dispatch or local pickup.';
    }
    const parts: string[] = [];
    if (filters.vehicleType !== 'all') parts.push(filters.vehicleType);
    if (filters.brand !== 'all') parts.push(filters.brand);
    if (filters.model !== 'all') parts.push(filters.model);
    if (filters.year !== 'all') parts.push(filters.year);
    if (filters.query.trim()) parts.push(`"${filters.query.trim()}"`);
    return `Showing ${products.length} matching part${products.length === 1 ? '' : 's'} for ${parts.join(' · ')}.`;
  })();

  return (
    <main className="flex-1">
      {/* Dark Navy Hero Section */}
      <section
        id="home"
        className="bg-light-primary text-light-on-primary border-b border-light-primary-container"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 flex flex-col gap-5 lg:gap-6">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-medium text-light-on-primary-container">
              <span>OEM &amp; Aftermarket Parts</span>
              <span aria-hidden="true">·</span>
              <span>Same-Day Local Dispatch</span>
              {savedVehicleLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-light-secondary-container font-mono">
                    Garage: {savedVehicleLabel}
                  </span>
                </>
              )}
            </div>

            <h1 className="font-display text-[32px] leading-[38px] lg:text-[48px] lg:leading-[54px] tracking-[-0.5px] lg:tracking-[-0.75px] font-bold text-light-on-primary text-balance">
              Find the Right Spare Parts for Your Vehicle
            </h1>

            <p className="text-[14px] leading-[21px] sm:text-[16px] sm:leading-[24px] text-light-on-primary-container max-w-prose text-pretty">
              Precision-matched components for cars, bikes, and scooters. Verify OEM fitment in seconds, compare nearby shop stock, and order with guaranteed compatibility.
            </p>

            {/* Structured Vehicle Fitment & Search Card */}
            <form
              id="hero-search-form"
              onSubmit={handleHeroSubmit}
              onKeyDown={handleFormKeyDown}
              className="bg-light-surface rounded-md p-3.5 sm:p-4 flex flex-col gap-3 border border-light-outline-variant"
            >
              <div className="relative flex items-center border border-light-outline-variant rounded-sm bg-light-surface-container-low focus-within:border-light-secondary focus-within:ring-1 focus-within:ring-light-secondary">
                <label htmlFor="part-search" className="sr-only">
                  Search spare parts by name, vehicle, or SKU
                </label>
                <Search
                  className="w-[18px] h-[18px] sm:w-5 sm:h-5 text-light-on-surface-variant absolute left-3 sm:left-3.5 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  id="part-search"
                  type="search"
                  value={filters.query}
                  onChange={(e) =>
                    onFiltersChange({ ...filters, query: e.target.value })
                  }
                  placeholder="Search by part name, OEM number, or SKU..."
                  className="w-full pl-9 sm:pl-11 pr-3 py-2.5 rounded-sm border-0 bg-transparent text-light-on-surface text-[14px] leading-[21px] placeholder:text-light-outline focus:ring-0 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] leading-[16px] font-medium text-light-on-surface-variant">
                    Vehicle Type
                  </span>
                  <select
                    id="filter-type"
                    value={filters.vehicleType}
                    onChange={(e) =>
                      onFiltersChange({
                        ...filters,
                        vehicleType: e.target.value as 'all' | VehicleType,
                      })
                    }
                    className="w-full px-2.5 sm:px-3 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-light-on-surface text-[14px] leading-[21px] focus:border-light-secondary focus:ring-1 focus:ring-light-secondary focus:outline-none"
                  >
                    <option value="all">All Vehicles</option>
                    <option value="Cars">Cars</option>
                    <option value="Bikes">Bikes</option>
                    <option value="Scooters">Scooters</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] leading-[16px] font-medium text-light-on-surface-variant">
                    Brand
                  </span>
                  <select
                    id="filter-brand"
                    value={filters.brand}
                    onChange={(e) =>
                      onFiltersChange({ ...filters, brand: e.target.value })
                    }
                    className="w-full px-2.5 sm:px-3 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-light-on-surface text-[14px] leading-[21px] focus:border-light-secondary focus:ring-1 focus:ring-light-secondary focus:outline-none"
                  >
                    <option value="all">All Brands</option>
                    {FILTER_BRANDS.map((brand) => (
                      <option key={brand} value={brand}>
                        {brand}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] leading-[16px] font-medium text-light-on-surface-variant">
                    Model
                  </span>
                  <select
                    id="filter-model"
                    value={filters.model}
                    onChange={(e) =>
                      onFiltersChange({ ...filters, model: e.target.value })
                    }
                    className="w-full px-2.5 sm:px-3 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-light-on-surface text-[14px] leading-[21px] focus:border-light-secondary focus:ring-1 focus:ring-light-secondary focus:outline-none"
                  >
                    <option value="all">All Models</option>
                    {FILTER_MODELS.map((model) => (
                      <option key={model} value={model}>
                        {model}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] leading-[16px] font-medium text-light-on-surface-variant">
                    Year
                  </span>
                  <select
                    id="filter-year"
                    value={filters.year}
                    onChange={(e) =>
                      onFiltersChange({ ...filters, year: e.target.value })
                    }
                    className="w-full px-2.5 sm:px-3 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-light-on-surface font-mono text-[12px] leading-[21px] tabular-nums focus:border-light-secondary focus:ring-1 focus:ring-light-secondary focus:outline-none"
                  >
                    <option value="all">All Years</option>
                    {FILTER_YEARS.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="submit"
                  className="flex-1 py-3 px-6 rounded-sm bg-light-secondary text-light-on-secondary text-[14px] font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity duration-150 whitespace-nowrap cursor-pointer"
                >
                  <Search className="w-[18px] h-[18px] sm:w-5 sm:h-5" aria-hidden="true" />
                  <span>Search Spare Parts</span>
                </button>
                <button
                  type="button"
                  onClick={onResetFilters}
                  aria-label="Reset search filters"
                  className={`py-3 px-3.5 sm:px-4 rounded-sm border text-[13px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    hasActiveFilter
                      ? 'bg-light-surface-container text-light-primary border-light-primary/30 hover:bg-light-surface-container-high'
                      : 'bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant hover:bg-light-surface-container'
                  }`}
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </form>

            <div className="grid grid-cols-3 gap-3 sm:gap-6 pt-4 sm:pt-6 mt-1 sm:mt-2 border-t border-light-primary-container tabular-nums">
              <div className="flex flex-col gap-0.5">
                <span className="font-headline text-[18px] sm:text-[24px] leading-[24px] sm:leading-[30px] font-semibold text-light-on-primary">
                  28,400+
                </span>
                <span className="text-[12px] leading-[18px] text-light-on-primary-container">
                  Verified OEM SKUs
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-headline text-[18px] sm:text-[24px] leading-[24px] sm:leading-[30px] font-semibold text-light-on-primary">
                  100%
                </span>
                <span className="text-[12px] leading-[18px] text-light-on-primary-container">
                  Fitment Guarantee
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-headline text-[18px] sm:text-[24px] leading-[24px] sm:leading-[30px] font-semibold text-light-on-primary">
                  45 min
                </span>
                <span className="text-[12px] leading-[18px] text-light-on-primary-container">
                  Local Shop Pickup
                </span>
              </div>
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-5">
            <div className="rounded-lg overflow-hidden border border-light-primary-container bg-light-primary-container">
              <ResilientImage
                src={HERO_IMAGE}
                alt="Precision automotive spare parts including brake rotor, spark plug, and oil filter"
                className="w-full h-96 object-cover"
                fallbackLabel="OEM Spare Parts Bench"
                darkSurface
              />
            </div>
          </div>
        </div>
      </section>

      {/* Vehicle Categories: Cars, Bikes, Scooters */}
      <section
        id="categories"
        className="max-w-7xl mx-auto px-4 sm:px-6 pt-9 pb-9 sm:py-16 flex flex-col gap-4 sm:gap-8"
      >
        <div className="flex flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col gap-1 sm:gap-2">
            <h2 className="font-headline text-[26px] leading-[32px] sm:text-[34px] sm:leading-[40px] tracking-tight font-bold text-light-on-surface">
              Shop by Vehicle Category
            </h2>
            <p className="hidden sm:block text-[16px] leading-[24px] text-light-on-surface-variant">
              Select your vehicle type to filter compatible spare parts.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className={`self-center sm:self-auto px-3 sm:px-4 py-2 sm:py-2.5 rounded-sm text-[12px] sm:text-[14px] font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              filters.vehicleType === 'all'
                ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                : 'bg-light-surface text-light-primary border border-light-outline-variant hover:border-light-primary'
            }`}
          >
            Show All Vehicles
          </button>
        </div>

        {/* Mobile Compact Category Strip (matches Mobile Stitch screen) */}
        <div className="grid grid-cols-3 gap-2.5 sm:hidden">
          {VEHICLE_CATEGORIES.map((cat) => {
            const isActive = filters.vehicleType === cat.type;
            return (
              <button
                key={cat.type}
                type="button"
                onClick={() => onSelectCategory(cat.type)}
                className={`bg-light-surface border rounded p-3 flex flex-col items-center gap-1.5 text-center transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'border-light-secondary ring-1 ring-light-secondary'
                    : 'border-light-outline-variant hover:border-light-secondary'
                }`}
              >
                <span className="w-9 h-9 rounded-sm bg-light-secondary/10 flex items-center justify-center text-light-secondary">
                  <CategoryIcon type={cat.type} className="w-5 h-5" />
                </span>
                <span className="text-[15px] font-semibold text-light-on-surface">
                  {cat.title}
                </span>
                <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                  {cat.countMobile}
                </span>
              </button>
            );
          })}
        </div>

        {/* Desktop Spacious Category Cards (matches Desktop Stitch screen) */}
        <div className="hidden sm:grid grid-cols-1 md:grid-cols-3 gap-6">
          {VEHICLE_CATEGORIES.map((cat) => {
            const isActive = filters.vehicleType === cat.type;
            return (
              <button
                key={cat.type}
                type="button"
                onClick={() => onSelectCategory(cat.type)}
                className={`text-left bg-light-surface border rounded p-7 flex flex-col justify-between gap-5 transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'border-light-secondary ring-1 ring-light-secondary'
                    : 'border-light-outline-variant hover:border-light-secondary'
                }`}
              >
                <div className="flex flex-col gap-3 w-full">
                  <div className="flex items-center justify-between gap-3 w-full">
                    <h3 className="font-headline text-[24px] leading-[30px] font-semibold text-light-on-surface">
                      {cat.title}
                    </h3>
                    <span className="w-12 h-12 rounded-sm bg-light-secondary/10 flex items-center justify-center text-light-secondary shrink-0">
                      <CategoryIcon type={cat.type} className="w-6 h-6" />
                    </span>
                  </div>
                  <p className="text-[14px] leading-[21px] text-light-on-surface-variant">
                    {cat.description}
                  </p>
                </div>
                <span className="font-mono text-[12px] leading-[16px] text-light-secondary tabular-nums pt-2 border-t border-light-outline-variant w-full">
                  {cat.countDesktop} →
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Spare Parts */}
      <section
        id="featured"
        aria-label="Featured spare parts"
        className="max-w-7xl mx-auto px-4 sm:px-6 pb-9 sm:pb-16 flex flex-col gap-4 sm:gap-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="flex flex-col gap-1 sm:gap-2">
            <h2 className="font-headline text-[26px] leading-[32px] sm:text-[34px] sm:leading-[40px] tracking-tight font-bold text-light-on-surface">
              Featured Spare Parts
            </h2>
            <p className="text-[14px] sm:text-[16px] leading-[21px] sm:leading-[24px] text-light-on-surface-variant">
              {filterSummaryText}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {cartToast && (
              <span
                role="status"
                className="px-3.5 py-1.5 rounded-sm bg-light-primary text-light-on-primary text-[12px] font-medium whitespace-nowrap"
              >
                {cartToast}
              </span>
            )}
            {hasActiveFilter && (
              <button
                type="button"
                onClick={onResetFilters}
                className="text-[13px] font-semibold text-light-secondary hover:underline whitespace-nowrap cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {products.length === 0 ? (
          <div className="bg-light-surface border border-light-outline-variant rounded-lg p-8 sm:p-12 text-center flex flex-col items-center gap-4">
            <p className="font-headline text-[20px] font-semibold text-light-on-surface">
              No products found
            </p>
            <p className="text-[14px] text-light-on-surface-variant max-w-md">
              No spare parts match your current search or vehicle fitment filters. Try adjusting your keyword or reset filters to view all parts.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="px-5 py-2.5 rounded-sm bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
            >
              Reset Search &amp; Filters
            </button>
          </div>
        ) : (
          <>
            {/* Mobile Compact Horizontal Product Cards */}
            <div className="flex flex-col gap-3.5 sm:hidden">
              {products.map((product) => (
                <article
                  key={product.id}
                  className="bg-light-surface border border-light-outline-variant rounded p-3.5 flex flex-col gap-3"
                >
                  <div className="flex items-start gap-3.5">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="w-24 h-24 rounded-xs border border-light-outline-variant bg-light-surface p-1.5 shrink-0 flex items-center justify-center cursor-pointer"
                    >
                      <ResilientImage
                        src={product.image}
                        alt={product.imageAlt}
                        className="w-full h-full object-contain"
                      />
                    </button>
                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-medium text-light-secondary truncate">
                          {product.vehicleType} · {product.system}
                        </span>
                        <span className="font-mono text-[12px] text-light-on-surface tabular-nums shrink-0">
                          {product.rating.toFixed(1)} ★
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="text-left text-[16px] leading-[22px] font-semibold text-light-on-surface hover:text-light-secondary transition-colors cursor-pointer"
                      >
                        {product.name}
                      </button>
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <span className="font-headline text-[20px] leading-[26px] font-semibold text-light-on-surface tabular-nums">
                          ${product.price.toFixed(2)}
                        </span>
                        <span
                          className={`text-[12px] font-medium ${
                            product.isLowStock
                              ? 'text-light-secondary'
                              : 'text-light-on-surface-variant'
                          }`}
                        >
                          {product.stockStatus}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-light-outline-variant">
                    <button
                      type="button"
                      onClick={() => onAddToCart(product)}
                      className="py-2.5 rounded-sm bg-light-primary text-light-on-primary text-[12px] font-medium inline-flex items-center justify-center gap-1.5 hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
                    >
                      <AddToCartIcon className="w-4 h-4" />
                      <span>Add to Cart</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onBuyNow(product)}
                      className="py-2.5 rounded-sm bg-light-secondary text-light-on-secondary text-[12px] font-medium hover:opacity-90 transition-opacity duration-150 cursor-pointer"
                    >
                      Buy Now
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Desktop & Tablet 4-Column Product Grid */}
            <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
              {products.map((product) => (
                <article
                  key={product.id}
                  className="h-full bg-light-surface border border-light-outline-variant rounded overflow-hidden flex flex-col justify-between hover:border-light-primary transition-colors duration-150 group"
                >
                  <div className="flex flex-col flex-1">
                    <div className="bg-light-surface p-5 border-b border-light-outline-variant flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2 text-[12px] font-medium">
                        <span
                          className={
                            product.isLowStock
                              ? 'text-light-secondary'
                              : 'text-light-primary'
                          }
                        >
                          {product.stockStatus}
                        </span>
                        <span className="font-mono text-light-on-surface-variant tabular-nums">
                          {product.sku}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="w-full h-44 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-light-secondary"
                        aria-label={`View details for ${product.name}`}
                      >
                        <ResilientImage
                          src={product.image}
                          alt={product.imageAlt}
                          className="w-full h-44 object-contain transition-transform duration-150 group-hover:scale-[1.02]"
                        />
                      </button>
                    </div>

                    <div className="p-5 flex flex-col gap-2 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-medium text-light-secondary">
                          {product.vehicleType} · {product.system}
                        </span>
                        <span className="font-mono text-[12px] text-light-on-surface tabular-nums">
                          {product.rating.toFixed(1)} ★ ({product.reviewCount})
                        </span>
                      </div>
                      <h3 className="text-[18px] leading-[24px] font-semibold text-light-on-surface">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="text-left hover:text-light-secondary transition-colors duration-150 cursor-pointer"
                        >
                          {product.name}
                        </button>
                      </h3>
                      <p className="text-[12px] leading-[18px] text-light-on-surface-variant">
                        {product.shortSubtitle}
                      </p>
                      <div className="mt-auto pt-3 flex items-baseline justify-between gap-2">
                        <span className="font-headline text-[24px] leading-[30px] font-semibold text-light-on-surface tabular-nums">
                          ${product.price.toFixed(2)}
                        </span>
                        <span className="text-[12px] leading-[18px] text-light-on-surface-variant">
                          {product.fulfillmentNote}
                        </span>
                      </div>
                    </div>
                  </div>

                  <footer className="px-5 pb-5 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onAddToCart(product)}
                      className="px-3 py-2.5 rounded-sm bg-light-primary text-light-on-primary text-[12px] font-medium inline-flex items-center justify-center gap-1.5 hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap cursor-pointer"
                    >
                      <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Add to Cart</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onBuyNow(product)}
                      className="px-3 py-2.5 rounded-sm bg-light-secondary text-light-on-secondary text-[12px] font-medium hover:opacity-90 transition-opacity duration-150 whitespace-nowrap cursor-pointer"
                    >
                      Buy Now
                    </button>
                  </footer>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Nearby Automobile Shops */}
      <section
        id="about"
        className="bg-light-surface border-t border-b border-light-outline-variant py-10 sm:py-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-5 sm:gap-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
            <div className="flex flex-col gap-1 sm:gap-2">
              <h2 className="font-headline text-[26px] leading-[32px] sm:text-[34px] sm:leading-[40px] tracking-tight font-bold text-light-on-surface">
                Nearby Automobile Shops
              </h2>
              <p className="text-[14px] sm:text-[16px] leading-[21px] sm:leading-[24px] text-light-on-surface-variant">
                Verified local stockists and installation partners ready for same-day pickup.
              </p>
            </div>
            <span className="font-mono text-[12px] leading-[16px] text-light-secondary tabular-nums">
              {LOCAL_SHOPS.length} partners within 3 miles
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {LOCAL_SHOPS.map((shop) => (
              <article
                key={shop.id}
                className="bg-light-surface-container-low border border-light-outline-variant rounded p-4 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5"
              >
                <div className="flex flex-col gap-1.5 sm:gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[16px] sm:text-[18px] leading-[22px] sm:leading-[24px] font-semibold text-light-on-surface">
                      {shop.name}
                    </h3>
                    <span className="font-mono text-[12px] leading-[16px] text-light-secondary tabular-nums shrink-0">
                      {shop.distance}
                    </span>
                  </div>
                  <p className="text-[12px] leading-[18px] text-light-on-surface-variant">
                    {shop.address.split(',')[0]} · {shop.hours}
                  </p>
                  <p className="text-[14px] leading-[21px] text-light-on-surface pt-0.5 tabular-nums">
                    {shop.vehicleCoverage} · {shop.rating.toFixed(1)} ★ ({shop.reviewCount} reviews)
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 sm:pt-4 border-t border-light-outline-variant">
                  <span className="text-[12px] font-medium text-light-primary">
                    {shop.serviceLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectShop(shop)}
                    className="text-[13px] sm:text-[14px] font-semibold text-light-secondary hover:underline whitespace-nowrap cursor-pointer"
                  >
                    View Shop →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
