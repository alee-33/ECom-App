import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '../supabaseClient';
import { ensureProfile, getProfile } from '../services/authService';
import { mergePendingCart } from '../services/cartService';
import { queryKeys } from '../lib/queryKeys';
import { showToast } from '../store/actions';
import { setBlocked, setGuest, setUser } from '../store/authReducer';

export function useAuthListener() {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;
    let latestEvent = 0;
    let blockedUserId = null;
    let checkingProfile = false;
    const timers = new Set();

    async function handleAuthChange(event, session, eventId) {
      if (!session?.user || session.user.is_anonymous) {
        blockedUserId = null;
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
          blockedUserId = session.user.id;
          dispatch(setBlocked());
          return;
        }

        blockedUserId = null;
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

    async function checkBlockedStatus() {
      if (checkingProfile) return;
      checkingProfile = true;
      const eventId = latestEvent;

      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw new Error(error.message);
        const session = data.session;
        if (!session?.user || session.user.is_anonymous) return;

        const profile = await getProfile(session.user.id);
        if (!active || eventId !== latestEvent) return;
        if (!profile) throw new Error('Could not load your profile.');

        if (profile.is_blocked) {
          blockedUserId = session.user.id;
          dispatch(setBlocked());
        } else if (blockedUserId === session.user.id) {
          blockedUserId = null;
          dispatch(setUser(session.user, profile));
        } else if (blockedUserId && blockedUserId !== session.user.id) {
          blockedUserId = null;
        }
      } catch (error) {
        if (active && eventId === latestEvent) {
          dispatch(showToast(error.message, 'error'));
        }
      } finally {
        checkingProfile = false;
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

    const checkInterval = window.setInterval(() => {
      void checkBlockedStatus();
    }, 15000);
    window.addEventListener('focus', checkBlockedStatus);

    return () => {
      active = false;
      timers.forEach(window.clearTimeout);
      window.clearInterval(checkInterval);
      window.removeEventListener('focus', checkBlockedStatus);
      subscription.unsubscribe();
    };
  }, [dispatch, queryClient]);
}
