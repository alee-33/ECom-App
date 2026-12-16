import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { signIn, signOut, signUp } from '../services/authService';
import { saveGuestCartForMerge } from '../services/cartService';
import {
  restoreAuthState,
  setLoggingOut,
  showToast,
} from '../store/actions';
import { setGuest } from '../store/authReducer';
import { resetAppState } from '../lib/resetAppState';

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
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const authState = useSelector((state) => state.auth);

  return useMutation({
    mutationFn: async () => {
      const previousAuthState = authState;
      dispatch(setLoggingOut());

      try {
        await signOut();
      } catch (error) {
        dispatch(restoreAuthState(previousAuthState));
        dispatch(showToast(error.message, 'error'));
        throw error;
      }

      let cleanupError;
      try {
        resetAppState({ dispatch, queryClient });
      } catch (error) {
        cleanupError = error;
      }

      navigate('/', { replace: true });
      dispatch(setGuest());
      if (cleanupError) {
        dispatch(showToast(cleanupError.message, 'error'));
        throw cleanupError;
      }
    },
  });
}
