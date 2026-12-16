import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useLogout } from '../hooks/useAuthMutations';

export default function UserMenu() {
  const status = useSelector((state) => state.auth.status);
  const profile = useSelector((state) => state.auth.profile);
  const location = useLocation();
  const logout = useLogout();

  const loginState = {
    from: `${location.pathname}${location.search}${location.hash}`,
    cameByLink: true,
  };

  if (status === 'loading' || status === 'loggingOut') return null;
  if (status === 'guest') {
    return (
      <div className="flex items-center gap-3 text-sm">
        <Link to="/login" state={loginState} className="font-medium text-teal-700 hover:underline">Log in</Link>
        <Link to="/register" state={loginState} className="font-medium text-teal-700 hover:underline">Sign up</Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      {profile?.avatar_url && <img src={profile.avatar_url} alt="" className="h-8 w-8 rounded-full object-cover" />}
      <span className="max-w-40 truncate text-slate-700">{profile?.full_name || profile?.email}</span>
      {status === 'customer' && <Link to="/account/profile" className="font-medium text-teal-700 hover:underline">Account</Link>}
      <button type="button" onClick={() => logout.mutate()} disabled={logout.isPending} className="font-medium text-slate-700 hover:underline disabled:opacity-60">
        {logout.isPending ? 'Logging out...' : 'Log out'}
      </button>
    </div>
  );
}
