import { useState } from 'react';
import QueryError from '../../components/QueryError';
import Spinner from '../../components/Spinner';
import { useCustomers, useSetCustomerBlocked } from '../../hooks/useAdminStoreData';

export default function AdminCustomersPage() {
  const query = useCustomers();
  const blockMutation = useSetCustomerBlocked();
  const [errorMessage, setErrorMessage] = useState('');
  if (query.isPending) return <Spinner label="Loading customers..." />;
  if (query.isError) return <QueryError error={query.error} onRetry={query.refetch} />;
  const customers = query.data ?? [];

  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-semibold">Customers</h1><p className="mt-1 text-sm text-slate-600">{customers.length} registered customers</p></div>
      {errorMessage && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">{errorMessage}</p>}
      {blockMutation.isError && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">{blockMutation.error.message}</p>}
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Joined</th><th className="px-4 py-3">Access</th><th className="px-4 py-3">Action</th></tr></thead>
          <tbody className="divide-y divide-slate-200">
            {customers.map((customer) => (
              <tr key={customer.id}>
                <td className="px-4 py-3"><p className="font-medium">{customer.full_name || 'No name'}</p><p className="text-slate-500">{customer.email}</p></td>
                <td className="px-4 py-3">{new Date(customer.created_at).toLocaleDateString()}</td>
                <td className="px-4 py-3"><span className={customer.is_blocked ? 'text-red-700' : 'text-green-700'}>{customer.is_blocked ? 'Blocked' : 'Active'}</span></td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    disabled={blockMutation.isPending}
                    onClick={() => {
                      setErrorMessage('');
                      blockMutation.mutate({ id: customer.id, isBlocked: !customer.is_blocked }, {
                        onError: (error) => setErrorMessage(error.message),
                      });
                    }}
                    className={`rounded border px-3 py-1.5 text-xs font-medium disabled:opacity-60 ${customer.is_blocked ? 'border-green-200 text-green-700 hover:bg-green-50' : 'border-red-200 text-red-700 hover:bg-red-50'}`}
                  >{customer.is_blocked ? 'Unblock' : 'Block'}</button>
                </td>
              </tr>
            ))}
            {!customers.length && <tr><td colSpan="4" className="px-4 py-10 text-center text-slate-500">No registered customers yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
