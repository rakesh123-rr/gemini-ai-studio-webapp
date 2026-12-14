import { useState, type FormEvent } from 'react';
import { Car, PackageCheck, X } from 'lucide-react';
import { FILTER_BRANDS, FILTER_MODELS, FILTER_YEARS } from '../data/catalog';
import { OrderRecord, SavedVehicle, VehicleType } from '../types';

interface GarageAccountDrawerProps {
  isOpen: boolean;
  savedVehicle: SavedVehicle | null;
  orders: OrderRecord[];
  onClose: () => void;
  onSaveVehicle: (vehicle: SavedVehicle) => void;
  onClearVehicle: () => void;
  onApplyVehicleFilter: (vehicle: SavedVehicle) => void;
}

export function GarageAccountDrawer({
  isOpen,
  savedVehicle,
  orders,
  onClose,
  onSaveVehicle,
  onClearVehicle,
  onApplyVehicleFilter,
}: GarageAccountDrawerProps) {
  const [vehicleType, setVehicleType] = useState<VehicleType>(
    savedVehicle?.vehicleType ?? 'Cars',
  );
  const [brand, setBrand] = useState(savedVehicle?.brand ?? 'Honda');
  const [model, setModel] = useState(savedVehicle?.model ?? 'Civic');
  const [year, setYear] = useState(savedVehicle?.year ?? '2024');

  if (!isOpen) return null;

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const next: SavedVehicle = { vehicleType, brand, model, year };
    onSaveVehicle(next);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-light-primary/50"
      role="dialog"
      aria-modal="true"
      aria-label="My Vehicle Garage and Orders"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 w-full max-w-md bg-light-surface h-full flex flex-col border-l border-light-outline-variant shadow-xl">
        <div className="bg-light-primary text-light-on-primary px-5 h-16 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <Car className="w-5 h-5 text-light-secondary-container" aria-hidden="true" />
            <h2 className="font-headline text-[18px] font-semibold">
              My Garage &amp; Orders
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close garage drawer"
            className="w-9 h-9 rounded-sm bg-light-primary-container text-light-on-primary inline-flex items-center justify-center hover:border hover:border-light-secondary-container cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-6">
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[16px] font-semibold text-light-on-surface">
                Saved Vehicle Fitment
              </h3>
              {savedVehicle && (
                <button
                  type="button"
                  onClick={onClearVehicle}
                  className="text-[12px] font-medium text-light-secondary hover:underline cursor-pointer"
                >
                  Remove
                </button>
              )}
            </div>
            <p className="text-[13px] text-light-on-surface-variant">
              Save your vehicle locally in this browser to quickly filter compatible OEM parts.
            </p>

            <form
              onSubmit={handleSave}
              className="bg-light-surface-container-low border border-light-outline-variant rounded p-4 flex flex-col gap-3"
            >
              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-light-on-surface-variant">
                    Vehicle Type
                  </span>
                  <select
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value as VehicleType)}
                    className="w-full px-2.5 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-[14px] text-light-on-surface"
                  >
                    <option value="Cars">Cars</option>
                    <option value="Bikes">Bikes</option>
                    <option value="Scooters">Scooters</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-light-on-surface-variant">
                    Brand
                  </span>
                  <select
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-[14px] text-light-on-surface"
                  >
                    {FILTER_BRANDS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-light-on-surface-variant">
                    Model
                  </span>
                  <select
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-[14px] text-light-on-surface"
                  >
                    {FILTER_MODELS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-light-on-surface-variant">
                    Year
                  </span>
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-sm bg-light-surface border border-light-outline-variant font-mono text-[13px] text-light-on-surface tabular-nums"
                  >
                    {FILTER_YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="submit"
                  className="py-2.5 rounded-sm bg-light-primary text-light-on-primary text-[13px] font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
                >
                  Save Vehicle
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const v = { vehicleType, brand, model, year };
                    onSaveVehicle(v);
                    onApplyVehicleFilter(v);
                    onClose();
                  }}
                  className="py-2.5 rounded-sm bg-light-secondary text-light-on-secondary text-[13px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Find Parts
                </button>
              </div>
            </form>
          </section>

          <section className="flex flex-col gap-3 pt-4 border-t border-light-outline-variant">
            <h3 className="text-[16px] font-semibold text-light-on-surface">
              Recent Demo Orders ({orders.length})
            </h3>
            {orders.length === 0 ? (
              <div className="border border-light-outline-variant rounded p-4 text-[13px] text-light-on-surface-variant">
                No orders placed yet. Items checked out from your cart will appear here.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {orders.map((order) => (
                  <div
                    key={order.orderNumber}
                    className="border border-light-outline-variant rounded p-3.5 flex flex-col gap-1.5 bg-light-surface-container-low"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[12px] font-bold text-light-primary tabular-nums">
                        <PackageCheck className="w-4 h-4 text-light-secondary" aria-hidden="true" />
                        #{order.orderNumber}
                      </span>
                      <span className="font-mono text-[13px] font-bold text-light-on-surface tabular-nums">
                        ${order.total.toFixed(2)}
                      </span>
                    </div>
                    <span className="text-[12px] text-light-on-surface-variant">
                      {order.fulfillmentMethod === 'pickup'
                        ? `Pickup at ${order.pickupShopName}`
                        : `Courier to ${order.shippingAddress}`}
                    </span>
                    <span className="text-[12px] text-light-on-surface">
                      {order.items
                        .map((i) => `${i.quantity}× ${i.name}`)
                        .join(', ')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
}
