import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { removeToast } from '../store/actions';

export default function ToastContainer() {
  const toasts = useSelector((state) => state.ui.toasts);
  const dispatch = useDispatch();

  return (
    <div aria-live="polite" className="fixed right-4 top-4 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} dispatch={dispatch} />
      ))}
    </div>
  );
}

function Toast({ toast, dispatch }) {
  useEffect(() => {
    const timer = window.setTimeout(() => dispatch(removeToast(toast.id)), 3000);
    return () => window.clearTimeout(timer);
  }, [dispatch, toast.id]);

  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      className={`rounded-lg px-4 py-3 text-sm shadow-lg ${
        toast.type === 'error' ? 'bg-red-700 text-white' : 'bg-green-700 text-white'
      }`}
    >
      {toast.message}
    </div>
  );
}
