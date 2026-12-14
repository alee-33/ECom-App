export default function Alert({ type = 'error', children }) {
  const color = type === 'success'
    ? 'border-green-200 bg-green-50 text-green-800'
    : 'border-red-200 bg-red-50 text-red-800';

  return (
    <div role={type === 'error' ? 'alert' : 'status'} className={`rounded border px-3 py-2 text-sm ${color}`}>
      {children}
    </div>
  );
}
