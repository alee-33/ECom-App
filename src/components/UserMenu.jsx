import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useLogout } from '../hooks/useAuthMutations';

export default function UserMenu() {
  const status = useSelector((state) => state.auth.status);
  const profile = useSelector((state) => state.auth.profile);
  const navigate = useNavigate();
  const logout = useLogout();

  function handleLogout() {
    // Leave the admin layout before its auth guard redirects on Supabase's sign-out event.
    navigate('/');
    logout.mutate();
  }

  if (status === 'loading') return null;
  if (status === 'guest') {
    return (
      <div className="flex items-center gap-3 text-sm">
        <Link to="/login" className="font-medium text-teal-700 hover:underline">Log in</Link>
        <Link to="/register" className="font-medium text-teal-700 hover:underline">Sign up</Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      {profile?.avatar_url && <img src={profile.avatar_url} alt="" className="h-8 w-8 rounded-full object-cover" />}
      <span className="max-w-40 truncate text-slate-700">{profile?.full_name || profile?.email}</span>
      {status === 'customer' && <Link to="/account/profile" className="font-medium text-teal-700 hover:underline">Account</Link>}
      {status === 'admin' && <Link to="/admin" className="font-medium text-teal-700 hover:underline">Admin panel</Link>}
      <button type="button" onClick={handleLogout} disabled={logout.isPending} className="font-medium text-slate-700 hover:underline disabled:opacity-60">
        {logout.isPending ? 'Logging out...' : 'Log out'}
      </button>
    </div>
  );
}
