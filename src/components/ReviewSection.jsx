import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  useCanReviewProduct,
  useProductReviews,
  useSaveReview,
} from '../hooks/useStoreData';

const fieldClass = 'w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700';

function Stars({ rating }) {
  return <span aria-label={`${rating} out of 5 stars`} className="text-amber-500">{'★'.repeat(rating)}<span className="text-slate-300">{'★'.repeat(5 - rating)}</span></span>;
}

export default function ReviewSection({ productId }) {
  const { status, user, profile } = useSelector((state) => state.auth);
  const location = useLocation();
  const reviewsQuery = useProductReviews(productId);
  const canReviewQuery = useCanReviewProduct(productId, user?.id);
  const [rating, setRating] = useState('');
  const [comment, setComment] = useState('');
  const [editingReviewId, setEditingReviewId] = useState(null);

  const saveMutation = useSaveReview(() => {
    setRating('');
    setComment('');
    setEditingReviewId(null);
  });

  const reviews = reviewsQuery.data?.items ?? [];
  const ownReviews = reviews.filter((review) => review.user_id === user?.id);
  const average = reviewsQuery.data?.average;

  function editReview(review) {
    saveMutation.reset();
    setEditingReviewId(review.id);
    setRating(String(review.rating));
    setComment(review.comment ?? '');
  }

  function cancelEdit() {
    saveMutation.reset();
    setEditingReviewId(null);
    setRating('');
    setComment('');
  }

  function submitReview(event) {
    event.preventDefault();
    saveMutation.mutate({
      productId,
      userId: user.id,
      reviewId: editingReviewId,
      authorName: profile?.full_name,
      rating: Number(rating),
      comment,
    });
  }

  return (
    <section className="space-y-5 rounded-lg border border-slate-200 bg-white p-5 md:p-7">
      <div>
        <h2 className="text-xl font-semibold">Customer reviews</h2>
        <p className="mt-1 text-sm text-slate-600">
          {average === null || average === undefined
            ? 'No ratings yet.'
            : <><Stars rating={Math.round(average)} /> <span className="ml-2">{average.toFixed(1)} / 5 ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})</span></>}
        </p>
      </div>

      {status === 'guest' ? (
        <p className="text-sm text-slate-600">
          <Link
            to="/login"
            state={{
              from: `${location.pathname}${location.search}${location.hash}`,
              cameByLink: true,
            }}
            className="font-medium text-teal-700 underline"
          >
            Log in
          </Link>{' '}
          to review a product you have purchased.
        </p>
      ) : status === 'customer' && (canReviewQuery.data || editingReviewId) ? (
        <form onSubmit={submitReview} className="space-y-3 rounded bg-slate-50 p-4">
          <h3 className="font-medium">{editingReviewId ? 'Edit your review' : 'Write a review'}</h3>
          <label className="block text-sm">
            Rating
            <select required className={`${fieldClass} mt-1`} value={rating} onChange={(event) => setRating(event.target.value)}>
              <option value="" disabled>Select a rating</option>
              {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} / 5</option>)}
            </select>
          </label>
          <label className="block text-sm">
            Review
            <textarea className={`${fieldClass} mt-1`} rows={3} maxLength={2000} value={comment} onChange={(event) => setComment(event.target.value)} />
          </label>
          {saveMutation.isError && <p role="alert" className="text-sm text-red-700">{saveMutation.error.message}</p>}
          <div className="flex gap-2">
            <button type="submit" disabled={saveMutation.isPending || canReviewQuery.isPending} className="rounded bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60">
              {saveMutation.isPending ? 'Saving...' : editingReviewId ? 'Save changes' : 'Save review'}
            </button>
            {editingReviewId && (
              <button type="button" onClick={cancelEdit} disabled={saveMutation.isPending} className="rounded border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60">
                Cancel
              </button>
            )}
          </div>
        </form>
      ) : status === 'customer' && !canReviewQuery.isPending && !canReviewQuery.data && ownReviews.length === 0 && !reviewsQuery.isPending && !reviewsQuery.isError ? (
        <p className="text-sm text-slate-600">You can review this product after purchasing it.</p>
      ) : null}

      {canReviewQuery.isError && <p role="alert" className="text-sm text-red-700">{canReviewQuery.error.message}</p>}
      {reviewsQuery.isPending ? <p className="text-sm text-slate-500">Loading reviews...</p> : null}
      {reviewsQuery.isError ? <p role="alert" className="text-sm text-red-700">{reviewsQuery.error.message}</p> : null}
      <div className="divide-y divide-slate-200">
        {reviews.map((review) => (
          <article key={review.id} className="py-4 first:pt-0 last:pb-0">
            <div className="flex items-center justify-between gap-3">
              <p className="font-medium">{review.author_name}</p>
              <div className="flex items-center gap-3">
                <time className="text-xs text-slate-500" dateTime={review.created_at}>{new Date(review.created_at).toLocaleDateString()}</time>
                {status === 'customer' && review.user_id === user?.id && (
                  <button type="button" onClick={() => editReview(review)} disabled={saveMutation.isPending} className="text-sm font-medium text-teal-700 hover:underline disabled:opacity-60">
                    Edit
                  </button>
                )}
              </div>
            </div>
            <Stars rating={review.rating} />
            {review.comment && <p className="mt-2 whitespace-pre-line text-sm text-slate-600">{review.comment}</p>}
          </article>
        ))}
        {!reviewsQuery.isPending && !reviewsQuery.isError && reviews.length === 0 && <p className="text-sm text-slate-500">Be the first to review this product after purchasing it.</p>}
      </div>
    </section>
  );
}
