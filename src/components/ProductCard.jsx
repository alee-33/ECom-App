
import { formatPrice } from '../utils/helpers';

export default function ProductCard({ product, footer }) {
  const images = (product.images ?? []).slice(0, 4);
  const image = images[0];
  const outOfStock = product.stock === 0;

  return (
    <article className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="relative aspect-square bg-slate-100">
        {image ? (
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            No image
          </div>
        )}

        {product.is_featured && (
          <span className="absolute left-2 top-2 rounded bg-teal-700 px-2 py-0.5 text-xs font-medium text-white">
            Featured
          </span>
        )}
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-1.5 border-t border-slate-100 p-2">
          {images.map((url, index) => (
            <div
              key={url}
              className={`aspect-square overflow-hidden rounded bg-slate-100 ${
                index === 0 ? 'ring-2 ring-teal-700' : ''
              }`}
            >
              <img
                src={url}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </div>
      )}

      <div className="space-y-1 p-3">

        <h3 className="truncate font-medium" title={product.name}>
          {product.name}
        </h3>

        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold">
            {formatPrice(product.price)}
          </span>

          <span className={outOfStock ? 'text-red-600' : 'text-slate-500'}>
            {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
          </span>
        </div>
      </div>

      {footer && (
        <div className="border-t border-slate-100 p-3">
          {footer}
        </div>
      )}
    </article>
  );
}
