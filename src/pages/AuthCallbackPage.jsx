import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';

export default function AuthCallbackPage() {
  const status = useSelector((state) => state.auth.status);

  if (status === 'loading') return <Spinner label="Verifying your email..." />;
  if (status === 'customer' || status === 'admin') {
    return (
      <div className="mx-auto max-w-lg space-y-4">
        <Alert type="success">Email verified, you are signed in.</Alert>
        <Link to="/" className="font-medium text-teal-700 underline">Continue to the store</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <Alert>We couldn't sign you in from this link. It may have expired, or you opened it in a different browser.</Alert>
      <Link to="/login" className="font-medium text-teal-700 underline">Go to log in</Link>
    </div>
  );
}
