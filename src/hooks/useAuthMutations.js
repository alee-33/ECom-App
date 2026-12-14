import { useMutation } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { signIn, signOut, signUp } from '../services/authService';
import { saveGuestCartForMerge } from '../services/cartService';
import { showToast } from '../store/actions';

export function useLogin() {
  return useMutation({
    mutationFn: async ({ email, password }) => {
      await saveGuestCartForMerge();
      await signIn(email, password);
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: async ({ fullName, email, password }) => {
      await saveGuestCartForMerge();
      await signUp({ fullName, email, password });
    },
  });
}

export function useLogout() {
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: signOut,
    onError: (error) => dispatch(showToast(error.message, 'error')),
  });
}
