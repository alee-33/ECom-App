import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '../supabaseClient';
import { ensureProfile, signOut } from '../services/authService';
import { mergePendingCart } from '../services/cartService';
import { queryKeys } from '../lib/queryKeys';
import { showToast } from '../store/actions';
import { setGuest, setUser } from '../store/authReducer';

export function useAuthListener() {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;
    let latestEvent = 0;
    const timers = new Set();

    async function handleAuthChange(event, session, eventId) {
      if (!session?.user || session.user.is_anonymous) {
        dispatch(setGuest());
        if (event === 'SIGNED_OUT') {
          queryClient.removeQueries({ queryKey: queryKeys.cart });
        }
        return;
      }
 
      try {
        const profile = await ensureProfile(session.user);
        if (!active || eventId !== latestEvent) return;

        if (profile.is_blocked) {
          dispatch(showToast('Your account has been blocked.', 'error'));
          await signOut();
          return;
        }

        dispatch(setUser(session.user, profile));
        
        if (event === 'SIGNED_IN') {
          const merged = await mergePendingCart();
          if (active && eventId === latestEvent && merged > 0) {
            await queryClient.invalidateQueries({ queryKey: queryKeys.cart });
          }
        }
      } catch (error) {
        if (!active || eventId !== latestEvent) return;
        dispatch(setGuest());
        dispatch(showToast(error.message, 'error'));
      }
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'TOKEN_REFRESHED') return;
      const eventId = ++latestEvent;
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        if (active && eventId === latestEvent) {
          void handleAuthChange(event, session, eventId);
        }
      }, 0);
      timers.add(timer);
    });

    return () => {
      active = false;
      timers.forEach(window.clearTimeout);
      subscription.unsubscribe();
    };
  }, [dispatch, queryClient]);
}
