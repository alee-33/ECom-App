import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  useCanReviewProduct,
  useCustomerReview,
  useProductReviews,
  useSaveReview,
} from '../hooks/useStoreData';

const fieldClass = 'w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700';

function Stars({ rating }) {
  return <span aria-label={`${rating} out of 5 stars`} className="text-amber-500">{'★'.repeat(rating)}<span className="text-slate-300">{'★'.repeat(5 - rating)}</span></span>;
}

export default function ReviewSection({ productId }) {
  const { status, user, profile } = useSelector((state) => state.auth);
  const reviewsQuery = useProductReviews(productId);
  const canReviewQuery = useCanReviewProduct(productId, user?.id);
  const ownReviewQuery = useCustomerReview(productId, user?.id);
  const [savedDraftCleared, setSavedDraftCleared] = useState(false);
  const [ratingDraft, setRatingDraft] = useState(null);
  const [commentDraft, setCommentDraft] = useState(null);
  const saveMutation = useSaveReview(() => {
    setSavedDraftCleared(true);
    setRatingDraft('');
    setCommentDraft('');
  });
  const rating = savedDraftCleared ? ratingDraft ?? '' : ratingDraft ?? String(ownReviewQuery.data?.rating ?? 5);
  const comment = savedDraftCleared ? commentDraft ?? '' : commentDraft ?? ownReviewQuery.data?.comment ?? '';

  const reviews = reviewsQuery.data?.items ?? [];
  const average = reviewsQuery.data?.average;

  function submitReview(event) {
    event.preventDefault();
    saveMutation.mutate({
      productId,
      userId: user.id,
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
        <p className="text-sm text-slate-600"><Link to="/login" state={{ from: { pathname: `/products/${productId}` } }} className="font-medium text-teal-700 underline">Log in</Link> to review a product you have purchased.</p>
      ) : status === 'customer' && (canReviewQuery.data || ownReviewQuery.data) ? (
        <form onSubmit={submitReview} className="space-y-3 rounded bg-slate-50 p-4">
          <h3 className="font-medium">{ownReviewQuery.data ? 'Update your review' : 'Write a review'}</h3>
          <label className="block text-sm">
            Rating
            <select required className={`${fieldClass} mt-1`} value={rating} onChange={(event) => setRatingDraft(event.target.value)}>
              <option value="" disabled>Select a rating</option>
              {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} / 5</option>)}
            </select>
          </label>
          <label className="block text-sm">
            Review
            <textarea className={`${fieldClass} mt-1`} rows={3} maxLength={2000} value={comment} onChange={(event) => setCommentDraft(event.target.value)} />
          </label>
          {saveMutation.isError && <p role="alert" className="text-sm text-red-700">{saveMutation.error.message}</p>}
          <button type="submit" disabled={saveMutation.isPending || ownReviewQuery.isPending || canReviewQuery.isPending} className="rounded bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60">
            {saveMutation.isPending ? 'Saving...' : 'Save review'}
          </button>
        </form>
      ) : status === 'customer' && !canReviewQuery.isPending && !ownReviewQuery.isPending ? (
        <p className="text-sm text-slate-600">You can review this product after purchasing it.</p>
      ) : null}

      {canReviewQuery.isError && <p role="alert" className="text-sm text-red-700">{canReviewQuery.error.message}</p>}
      {ownReviewQuery.isError && <p role="alert" className="text-sm text-red-700">{ownReviewQuery.error.message}</p>}
      {reviewsQuery.isPending ? <p className="text-sm text-slate-500">Loading reviews...</p> : null}
      {reviewsQuery.isError ? <p role="alert" className="text-sm text-red-700">{reviewsQuery.error.message}</p> : null}
      <div className="divide-y divide-slate-200">
        {reviews.map((review) => (
          <article key={review.id} className="py-4 first:pt-0 last:pb-0">
            <div className="flex items-center justify-between gap-3">
              <p className="font-medium">{review.author_name}</p>
              <time className="text-xs text-slate-500" dateTime={review.created_at}>{new Date(review.created_at).toLocaleDateString()}</time>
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
