import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Alert from '../Alert';
import FormField from '../FormField';
import { useLogin } from '../../hooks/useAuthMutations';
import { validateLogin } from '../../utils/authValidation';

export default function LoginForm() {
  const location = useLocation();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const login = useLogin();

  function updateField(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
    login.reset();
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateLogin(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    login.mutate(values);
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      {login.isError && <Alert>{login.error.message}</Alert>}
      <FormField id="login-email" label="Email" type="email" autoComplete="email" value={values.email} onChange={(event) => updateField('email', event.target.value)} error={errors.email} />
      <FormField id="login-password" label="Password" type="password" autoComplete="current-password" value={values.password} onChange={(event) => updateField('password', event.target.value)} error={errors.password} />
      <button type="submit" disabled={login.isPending} className="w-full rounded bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60">
        {login.isPending ? 'Logging in...' : 'Log in'}
      </button>
      <p className="text-sm text-slate-600">
        New here? <Link to="/register" replace state={location.state} className="font-medium text-teal-700 underline">Sign up</Link>
      </p>
    </form>
  );
}
