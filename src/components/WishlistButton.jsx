import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useWishlist, useWishlistMutation } from '../hooks/useStoreData';

export default function WishlistButton({ productId }) {
  const { status, user } = useSelector((state) => state.auth);
  const location = useLocation();
  const wishlistQuery = useWishlist(user?.id);
  const mutation = useWishlistMutation();
  const saved = (wishlistQuery.data ?? []).some((item) => item.product_id === productId);

  if (status === 'guest') {
    return (
      <Link
        to="/login"
        state={{
          from: `${location.pathname}${location.search}${location.hash}`,
          cameByLink: true,
        }}
        className="text-sm font-medium text-teal-700 hover:underline"
      >
        Add to wishlist
      </Link>
    );
  }
  if (status !== 'customer') return null;

  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={() => mutation.mutate({ userId: user.id, productId, shouldAdd: !saved })}
        disabled={mutation.isPending || wishlistQuery.isPending || wishlistQuery.isError}
        className="rounded-lg border border-teal-700 px-4 py-2 text-sm font-medium text-teal-800 hover:bg-teal-50 disabled:opacity-60"
        aria-pressed={saved}
      >
        {saved ? 'Remove from wishlist' : 'Add to wishlist'}
      </button>
      {wishlistQuery.isError && <p role="alert" className="text-xs text-red-700">{wishlistQuery.error.message}</p>}
    </div>
  );
}
