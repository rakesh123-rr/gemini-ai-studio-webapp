import { Clock, MapPin, Phone, Store, X } from 'lucide-react';
import { LocalShop, Product } from '../types';

interface ShopDetailsModalProps {
  shop: LocalShop | null;
  products: Product[];
  selectedShopId: string;
  onClose: () => void;
  onSelectForPickup: (shopId: string) => void;
  onSelectProduct: (product: Product) => void;
}

export function ShopDetailsModal({
  shop,
  products,
  selectedShopId,
  onClose,
  onSelectForPickup,
  onSelectProduct,
}: ShopDetailsModalProps) {
  if (!shop) return null;

  const stockedProducts = products.filter((p) =>
    shop.stockedProductIds.includes(p.id),
  );
  const isPreferred = selectedShopId === shop.id;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-primary/50"
      role="dialog"
      aria-modal="true"
      aria-label={shop.name}
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-lg bg-light-surface border border-light-outline-variant rounded-lg shadow-xl overflow-hidden flex flex-col">
        <div className="bg-light-primary text-light-on-primary px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Store className="w-5 h-5 text-light-secondary-container" aria-hidden="true" />
            <div>
              <h2 className="font-headline text-[18px] font-semibold">
                {shop.name}
              </h2>
              <span className="font-mono text-[12px] text-light-on-primary-container tabular-nums">
                {shop.distance} away · {shop.rating.toFixed(1)} ★ ({shop.reviewCount} reviews)
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shop details"
            className="w-9 h-9 rounded-sm bg-light-primary-container text-light-on-primary inline-flex items-center justify-center hover:border hover:border-light-secondary-container cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-5">
          <div className="flex flex-col gap-2 text-[14px] text-light-on-surface">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
              <span>{shop.address}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
              <span>{shop.hours} · {shop.serviceLabel}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
              <span className="font-mono text-[13px] tabular-nums">{shop.phone}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 pt-4 border-t border-light-outline-variant">
            <h3 className="text-[14px] font-semibold text-light-on-surface">
              In-Stock Spare Parts at This Location
            </h3>
            <div className="flex flex-col gap-2">
              {stockedProducts.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => {
                    onSelectProduct(product);
                    onClose();
                  }}
                  className="p-3 rounded-sm border border-light-outline-variant bg-light-surface-container-low hover:border-light-secondary flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                >
                  <div>
                    <div className="text-[14px] font-semibold text-light-on-surface">
                      {product.name}
                    </div>
                    <div className="font-mono text-[11px] text-light-on-surface-variant">
                      SKU {product.sku} · {product.vehicleType}
                    </div>
                  </div>
                  <span className="font-mono text-[14px] font-bold text-light-primary tabular-nums">
                    ${product.price.toFixed(2)} →
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-sm border border-light-outline-variant text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectForPickup(shop.id);
                onClose();
              }}
              className="px-5 py-2.5 rounded-sm bg-light-secondary text-light-on-secondary text-[13px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              {isPreferred ? 'Selected as Pickup Shop' : 'Set as Pickup Shop'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
