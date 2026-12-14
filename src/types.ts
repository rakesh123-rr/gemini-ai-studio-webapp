export type VehicleType = 'Cars' | 'Bikes' | 'Scooters';

export interface SpecHighlight {
  label: string;
  value: string;
}

export interface FitmentEntry {
  brand: string;
  model: string;
  years: number[];
  yearRange: string;
  engineTrim: string;
  position: string;
  status: string;
}

export interface Product {
  id: string;
  sku: string;
  oemNumber: string;
  name: string;
  shortSubtitle: string;
  vehicleType: VehicleType;
  system: string;
  price: number;
  unitLabel: string;
  rating: number;
  reviewCount: number;
  stockStatus: string;
  stockCount: number;
  isLowStock?: boolean;
  fulfillmentNote: string;
  shippingDetail: string;
  certification: string;
  image: string;
  imageAlt: string;
  description: string;
  pickupShopId: string;
  warranty: string;
  warrantySub: string;
  specs: SpecHighlight[];
  compatibility: FitmentEntry[];
}

export interface CategorySummary {
  type: VehicleType;
  title: string;
  description: string;
  countDesktop: string;
  countMobile: string;
}

export interface LocalShop {
  id: string;
  name: string;
  distance: string;
  address: string;
  hours: string;
  phone: string;
  vehicleCoverage: string;
  rating: number;
  reviewCount: number;
  serviceLabel: string;
  stockedProductIds: string[];
}

export interface SearchFilters {
  query: string;
  vehicleType: 'all' | VehicleType;
  brand: string;
  model: string;
  year: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface SavedVehicle {
  vehicleType: VehicleType;
  brand: string;
  model: string;
  year: string;
}

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  fulfillmentMethod: 'pickup' | 'courier';
  pickupShopName?: string;
  shippingAddress?: string;
  items: Array<{
    productId: string;
    name: string;
    sku: string;
    quantity: number;
    unitPrice: number;
  }>;
  subtotal: number;
  shippingFee: number;
  total: number;
}
