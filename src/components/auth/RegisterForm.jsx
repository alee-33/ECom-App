import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Alert from '../Alert';
import FormField from '../FormField';
import { useRegister } from '../../hooks/useAuthMutations';
import { validateRegistration } from '../../utils/authValidation';

export default function RegisterForm() {
  const location = useLocation();
  const [values, setValues] = useState({ fullName: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const register = useRegister();

  function updateField(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
    register.reset();
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateRegistration(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    register.mutate(values);
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      {register.isError && <Alert>{register.error.message}</Alert>}
      {register.isSuccess && (
        <Alert type="success">
          We sent a verification link to {values.email}. Open it to activate your account, then log in.{' '}
          <Link to="/login" replace state={location.state} className="font-medium underline">Log in</Link>
        </Alert>
      )}
      <FormField id="register-name" label="Full name" autoComplete="name" value={values.fullName} onChange={(event) => updateField('fullName', event.target.value)} error={errors.fullName} />
      <FormField id="register-email" label="Email" type="email" autoComplete="email" value={values.email} onChange={(event) => updateField('email', event.target.value)} error={errors.email} />
      <FormField id="register-password" label="Password" type="password" autoComplete="new-password" value={values.password} onChange={(event) => updateField('password', event.target.value)} error={errors.password} />
      <FormField id="register-confirm-password" label="Confirm password" type="password" autoComplete="new-password" value={values.confirmPassword} onChange={(event) => updateField('confirmPassword', event.target.value)} error={errors.confirmPassword} />
      <button type="submit" disabled={register.isPending} className="w-full rounded bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60">
        {register.isPending ? 'Creating account...' : 'Sign up'}
      </button>
      <p className="text-sm text-slate-600">
        Already registered? <Link to="/login" replace state={location.state} className="font-medium text-teal-700 underline">Log in</Link>
      </p>
    </form>
  );
}
