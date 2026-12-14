import { Link } from 'react-router-dom';

export default function ForbiddenPage() {
  return (
    <div className="mx-auto max-w-xl rounded-lg border border-slate-200 bg-white p-8 text-center">
      <h1 className="text-2xl font-semibold">You don't have access to this page</h1>
      <p className="mt-2 text-sm text-slate-600">Your account does not have permission to view this page.</p>
      <Link to="/" className="mt-4 inline-block font-medium text-teal-700 underline">Return to the store</Link>
    </div>
  );
}
