import { Product, SearchFilters } from '../types';

export const DEFAULT_SEARCH_FILTERS: SearchFilters = {
  query: '',
  vehicleType: 'all',
  brand: 'all',
  model: 'all',
  year: 'all',
};

function normalizeCode(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function hasActiveSearchFilters(filters: SearchFilters): boolean {
  return (
    filters.query.trim() !== '' ||
    filters.vehicleType !== 'all' ||
    filters.brand !== 'all' ||
    filters.model !== 'all' ||
    filters.year !== 'all'
  );
}

export function filterSpareParts(
  products: Product[],
  filters: SearchFilters,
): Product[] {
  const rawQuery = filters.query.trim().toLowerCase();
  const normalizedQuery = normalizeCode(rawQuery);
  const parsedYear =
    filters.year !== 'all' ? Number.parseInt(filters.year, 10) : null;

  return products.filter((product) => {
    // 1. Vehicle type filter
    if (
      filters.vehicleType !== 'all' &&
      product.vehicleType.toLowerCase() !== filters.vehicleType.toLowerCase()
    ) {
      return false;
    }

    // 2. Combined Brand + Model + Year fitment filter on the SAME compatibility entry
    if (
      filters.brand !== 'all' ||
      filters.model !== 'all' ||
      parsedYear !== null
    ) {
      const matchesFitmentEntry = product.compatibility.some((entry) => {
        const brandMatch =
          filters.brand === 'all' ||
          entry.brand.toLowerCase() === filters.brand.toLowerCase();
        const modelMatch =
          filters.model === 'all' ||
          entry.model.toLowerCase() === filters.model.toLowerCase();
        const yearMatch =
          parsedYear === null || entry.years.includes(parsedYear);

        return brandMatch && modelMatch && yearMatch;
      });

      if (!matchesFitmentEntry) {
        return false;
      }
    }

    // 3. Case-insensitive text search by product name, OEM number, SKU, and vehicle terms
    if (rawQuery) {
      const nameMatches = product.name.toLowerCase().includes(rawQuery);
      const skuMatches =
        product.sku.toLowerCase().includes(rawQuery) ||
        (normalizedQuery.length > 0 &&
          normalizeCode(product.sku).includes(normalizedQuery));
      const oemMatches =
        product.oemNumber.toLowerCase().includes(rawQuery) ||
        (normalizedQuery.length > 0 &&
          normalizeCode(product.oemNumber).includes(normalizedQuery));

      if (nameMatches || skuMatches || oemMatches) {
        return true;
      }

      const secondaryHaystack = [
        product.shortSubtitle,
        product.vehicleType,
        product.system,
        product.certification,
        ...product.compatibility.map((c) => `${c.brand} ${c.model}`),
      ]
        .join(' ')
        .toLowerCase();

      if (!secondaryHaystack.includes(rawQuery)) {
        return false;
      }
    }

    return true;
  });
}
