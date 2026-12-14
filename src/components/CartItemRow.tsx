import { Minus, Plus, Trash2 } from 'lucide-react';
import { Product } from '../types';
import { ResolvedCartItem } from '../utils/cart';
import { ResilientImage } from './ResilientImage';

interface CartItemRowProps {
  item: ResolvedCartItem;
  onUpdateQty: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
}

export function CartItemRow({
  item,
  onUpdateQty,
  onRemoveItem,
  onSelectProduct,
}: CartItemRowProps) {
  const { product, quantity, lineTotal } = item;
  const atMaxStock = quantity >= product.stockCount;

  return (
    <article className="border border-light-outline-variant rounded p-3.5 flex gap-3 bg-light-surface">
      <button
        type="button"
        onClick={() => onSelectProduct(product)}
        aria-label={`View ${product.name}`}
        className="w-18 h-18 rounded-xs border border-light-outline-variant bg-light-surface p-1 shrink-0 flex items-center justify-center cursor-pointer"
      >
        <ResilientImage
          src={product.image}
          alt={product.imageAlt}
          className="w-full h-full object-contain"
        />
      </button>

      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => onSelectProduct(product)}
            className="text-left text-[14px] font-semibold text-light-on-surface hover:text-light-secondary truncate cursor-pointer"
          >
            {product.name}
          </button>
          <button
            type="button"
            onClick={() => onRemoveItem(product.id)}
            aria-label={`Remove ${product.name}`}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-light-outline hover:text-light-error transition-colors cursor-pointer shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Remove</span>
          </button>
        </div>

        <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
          SKU {product.sku} · ${product.price.toFixed(2)} each
        </span>

        <div className="flex items-center justify-between pt-1.5 gap-2">
          <div className="inline-flex items-center border border-light-outline-variant rounded-sm bg-light-surface-container-low">
            <button
              type="button"
              onClick={() => onUpdateQty(product.id, quantity - 1)}
              aria-label={`Decrease ${product.name} quantity`}
              className="w-8 h-8 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span
              aria-live="polite"
              className="w-9 text-center font-mono text-[12px] font-bold text-light-on-surface tabular-nums"
            >
              {quantity}
            </span>
            <button
              type="button"
              disabled={atMaxStock}
              onClick={() => onUpdateQty(product.id, quantity + 1)}
              aria-label={`Increase ${product.name} quantity`}
              className="w-8 h-8 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-col items-end">
            <span className="font-mono text-[14px] font-bold text-light-on-surface tabular-nums">
              ${lineTotal.toFixed(2)}
            </span>
            {atMaxStock && (
              <span className="text-[11px] text-light-secondary">
                Max stock ({product.stockCount})
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
