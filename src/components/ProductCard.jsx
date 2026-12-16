import { memo } from 'react';
import { formatPrice } from '../utils/helpers';

function ProductCard({ product, footer }) {
  const images = product.images ?? [];

  return (
    <article className="h-full overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="relative aspect-square bg-slate-100">
        {images[0] ? (
          <img src={images[0]} alt={product.name} loading="lazy" decoding="async" className="h-full w-full object-contain p-2" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            No image available
          </div>
        )}
        {product.is_featured && (
          <span className="absolute left-2 top-2 rounded bg-teal-700 px-2 py-1 text-xs text-white">
            Featured
          </span>
        )}
      </div>
      <div className="grid h-12 grid-cols-3 gap-1 overflow-hidden px-3 pt-2" aria-hidden={images.length <= 1}>
        {Array.from({ length: 3 }, (_, index) => images[index + 1] ?? null).map((image, index) => (
          <div key={image ? `${image}-${index}` : `empty-${index}`} className="h-10 w-10">
            {image && (
              <img
                src={image}
                alt={`${product.name} thumbnail ${index + 2}`}
                loading="lazy"
                decoding="async"
                className="h-10 w-10 rounded object-contain"
              />
            )}
          </div>
        ))}
      </div>
      <div className="space-y-2 p-3">
        <p className="line-clamp-2 min-h-10 font-medium">{product.name}</p>
        <p className="font-semibold text-teal-700">{formatPrice(product.price)}</p>
        {footer}
      </div>
    </article>
  );
}

function areProductCardsEqual(previous, next) {
  const previousImages = previous.product.images ?? [];
  const nextImages = next.product.images ?? [];

  return previous.footer === next.footer
    && previous.product.id === next.product.id
    && previous.product.name === next.product.name
    && previous.product.price === next.product.price
    && previous.product.is_featured === next.product.is_featured
    && previousImages.length === nextImages.length
    && previousImages.every((image, index) => image === nextImages[index]);
}

export default memo(ProductCard, areProductCardsEqual);
