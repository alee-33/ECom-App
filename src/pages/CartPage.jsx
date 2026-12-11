
import { Link } from 'react-router-dom';

import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/helpers';

export default function CartPage() {
  const {
    cart,
    totalItems,
    totalPrice,
    updateQuantity,
    removeFromCart,
  } = useCart();

  if (cart.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-white py-16 text-center">

        <h1 className="mb-2 text-2xl font-semibold">
          Your Cart is Empty
        </h1>

        <p className="mb-6 text-slate-500">
          You haven't added any products to your cart yet.
        </p>

        <Link
          to="/"
          className="inline-block rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-800"
        >
          Continue Shopping
        </Link>

      </div>
    );
  }

  return (
    <div className="space-y-6">

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">
          Shopping Cart
        </h1>

        <span className="text-sm text-slate-500">
          {totalItems} items
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">

        
        <div className="space-y-4 lg:col-span-2">

          {cart.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row"
            >

              
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100">

                {item.images?.[0] ? (
                  <img
                    src={item.images[0]}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-slate-400">
                    No image
                  </div>
                )}

              </div>
              

             
              <div className="flex flex-1 flex-col justify-between gap-3">

                <div className="flex items-start justify-between gap-3">

                  <div>
                    <h2 className="font-semibold">
                      {item.name}
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      {formatPrice(item.price)} each
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    className="text-sm font-medium text-red-600 hover:text-red-800"
                  >
                    Remove
                  </button>

                </div>

                <div className="flex items-center justify-between">

                 
                  <div className="flex items-center gap-3">

                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.id, item.quantity - 1)
                      }
                      className="flex h-8 w-8 items-center justify-center rounded border border-slate-300 hover:bg-slate-100"
                    >
                      -
                    </button>

                    <span className="min-w-5 text-center text-sm font-semibold">
                      {item.quantity}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.id, item.quantity + 1)
                      }
                      disabled={item.quantity >= Number(item.stock)}
                      className="flex h-8 w-8 items-center justify-center rounded border border-slate-300 hover:bg-slate-100 disabled:opacity-40"
                    >
                      +
                    </button>

                  </div>

                  
                  <span className="font-semibold">
                    {formatPrice(Number(item.price) * item.quantity)}
                  </span>

                </div>

              </div>

            </div>
          ))}

        </div>

        
        <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5">

          <h2 className="mb-5 text-lg font-semibold">
            Order Summary
          </h2>

          <div className="flex justify-between border-b border-slate-200 pb-4 text-sm">
            <span className="text-slate-500">
              Total items
            </span>

            <span className="font-medium">
              {totalItems}
            </span>
          </div>

          <div className="flex justify-between py-4">
            <span className="font-semibold">
              Total
            </span>

            <span className="text-xl font-bold text-teal-700">
              {formatPrice(totalPrice)}
            </span>
          </div>

          <button
            type="button"
            disabled
            className="w-full cursor-not-allowed rounded-lg bg-slate-300 px-4 py-3 font-medium text-slate-600"
          >
            Checkout (Coming Soon)
          </button>

          <Link
            to="/"
            className="mt-4 block text-center text-sm font-medium text-teal-700 hover:underline"
          >
            Continue Shopping
          </Link>

        </aside>

      </div>

    </div>
  );
}
