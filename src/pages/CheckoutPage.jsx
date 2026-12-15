import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import QueryError from '../components/QueryError';
import Spinner from '../components/Spinner';
import { useCartItems } from '../hooks/useCart';
import { useCheckout } from '../hooks/useStoreData';
import { formatPrice } from '../utils/helpers';

const inputClass = 'w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700';

export default function CheckoutPage() {
  const user = useSelector((state) => state.auth.user);
  const cartQuery = useCartItems({ refetchOnMount: 'always' });
  const checkout = useCheckout();
  const navigate = useNavigate();
  const [formError, setFormError] = useState('');
  const [cardNumberInput, setCardNumberInput] = useState('');
  const [expiryInput, setExpiryInput] = useState('');

  if (cartQuery.isPending) return <Spinner label="Loading checkout..." />;
  if (cartQuery.isError) return <QueryError error={cartQuery.error} onRetry={cartQuery.refetch} />;
  const cart = cartQuery.data ?? [];
  if (!cart.length) {
    return <div className="rounded-lg border border-dashed border-slate-300 bg-white py-16 text-center"><h1 className="text-2xl font-semibold">Your cart is empty</h1><Link to="/" className="mt-4 inline-block text-teal-700 underline">Continue shopping</Link></div>;
  }

  function submit(event) {
    event.preventDefault();
    setFormError('');
    const form = new FormData(event.currentTarget);
    const cardNumber = String(form.get('cardNumber') ?? '').replace(/\D/g, '');
    const expiry = String(form.get('expiry') ?? '').trim();
    const cvv = String(form.get('cvv') ?? '').replace(/\D/g, '');
    if (cardNumber.length < 13 || cardNumber.length > 19) return setFormError('Enter a card number with 13 to 19 digits.');
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) return setFormError('Enter the expiry date as MM/YY.');
    if (cvv.length < 3 || cvv.length > 4) return setFormError('Enter a 3 or 4 digit security code.');

    const shipping = {
      name: String(form.get('name') ?? '').trim(),
      phone: String(form.get('phone') ?? '').trim(),
      address: String(form.get('address') ?? '').trim(),
      city: String(form.get('city') ?? '').trim(),
      postalCode: String(form.get('postalCode') ?? '').trim(),
      country: String(form.get('country') ?? '').trim(),
    };
    checkout.mutate(
      { shipping, cardLast4: cardNumber.slice(-4) },
      {
        onSuccess: () => navigate('/account/orders?placed=1', { replace: true }),
      }
    );
  }

  const total = cart.reduce((sum, item) => sum + Number(item.products.price) * item.quantity, 0);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div><h1 className="text-2xl font-semibold">Checkout</h1><p className="mt-1 text-sm text-slate-600">This is a simulated payment. Card details are not sent or stored; only the last four digits are recorded.</p></div>
      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6 rounded-lg border border-slate-200 bg-white p-5 md:p-7">
          {formError && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">{formError}</p>}
          {checkout.isError && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">{checkout.error.message}</p>}
          <section className="space-y-4">
            <h2 className="text-lg font-semibold">Shipping details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                ['name', 'Full name', 'text'],
                ['phone', 'Phone', 'tel'],
                ['address', 'Street address', 'text'],
                ['city', 'City', 'text'],
                ['postalCode', 'Postal code', 'text'],
                ['country', 'Country', 'text'],
              ].map(([name, label, type]) => (
                <label key={name} className="block text-sm font-medium">{label}<input required name={name} type={type} autoComplete={name === 'name' ? 'name' : undefined} className={`${inputClass} mt-1`} /></label>
              ))}
            </div>
          </section>
          <section className="space-y-4 border-t border-slate-200 pt-5">
            <h2 className="text-lg font-semibold">Simulated card payment</h2>
            <label className="block text-sm font-medium">Card number<input required name="cardNumber" inputMode="numeric" autoComplete="cc-number" value={cardNumberInput} onChange={(event) => {
              const digits = event.target.value.replace(/\D/g, '').slice(0, 19);
              setCardNumberInput(digits.replace(/(\d{4})(?=\d)/g, '$1 '));
            }} maxLength={23} placeholder="4242 4242 4242 4242" className={`${inputClass} mt-1`} /></label>
            <div className="grid grid-cols-2 gap-4">
              <label className="block text-sm font-medium">Expiry (MM/YY)<input required name="expiry" inputMode="numeric" autoComplete="cc-exp" value={expiryInput} onChange={(event) => {
                const digits = event.target.value.replace(/\D/g, '').slice(0, 4);
                setExpiryInput(digits.length === 2 ? `${digits}/` : digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits);
              }} maxLength={5} placeholder="MM/YY" className={`${inputClass} mt-1`} /></label>
              <label className="block text-sm font-medium">Security code<input required name="cvv" inputMode="numeric" autoComplete="cc-csc" maxLength={4} className={`${inputClass} mt-1`} /></label>
            </div>
            <p className="text-xs text-slate-500">Any valid-looking card details are accepted for this demo. Do not enter real card information.</p>
          </section>
        </div>
        <aside className="h-fit space-y-4 rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="font-semibold">Order summary</h2>
          {cart.map((item) => <div key={item.product_id} className="flex justify-between gap-3 text-sm"><span>{item.products.name} × {item.quantity}</span><span>{formatPrice(Number(item.products.price) * item.quantity)}</span></div>)}
          <div className="flex justify-between border-t border-slate-200 pt-4 font-semibold"><span>Total</span><span>{formatPrice(total)}</span></div>
          <button type="submit" disabled={checkout.isPending} className="w-full rounded bg-teal-700 px-4 py-3 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60">
            {checkout.isPending ? 'Placing order...' : 'Place order'}
          </button>
          <Link to="/cart" className="block text-center text-sm text-teal-700 hover:underline">Back to cart</Link>
        </aside>
      </form>
      {!user && <p role="alert" className="text-sm text-red-700">Sign in to continue to checkout.</p>}
    </div>
  );
}
