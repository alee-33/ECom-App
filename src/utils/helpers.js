const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'PKR' });

export function formatPrice(value) {
  return currency.format(value);
}