import { clearPendingCart } from '../services/cartService';
import { resetApp } from '../store/actions';

export function resetAppState({ dispatch, queryClient }) {
  dispatch(resetApp());
  queryClient.clear();
  clearPendingCart();
}
