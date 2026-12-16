import { useLogout } from '../hooks/useAuthMutations';
import ToastContainer from '../components/ToastContainer';

export default function BlockedAccountPage() {
  const logout = useLogout();

  return (
    <>
      <ToastContainer />
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 text-slate-900">
        <section className="w-full max-w-lg rounded-lg border border-red-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-semibold text-red-700">Your account has been blocked.</h1>
          <p className="mt-3 text-sm text-slate-600">
            You can’t use the store while your account is blocked. Contact support if you think this is a mistake.
          </p>
          {logout.isError && <p role="alert" className="mt-4 text-sm text-red-700">{logout.error.message}</p>}
          <button
            type="button"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
            className="mt-6 rounded bg-teal-700 px-5 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
          >
            {logout.isPending ? 'Logging out...' : 'Log out'}
          </button>
        </section>
      </main>
    </>
  );
}
