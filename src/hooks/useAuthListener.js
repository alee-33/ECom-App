import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '../supabaseClient';
import { ensureProfile, getProfile } from '../services/authService';
import { mergePendingCart } from '../services/cartService';
import { resetAppState } from '../lib/resetAppState';
import { store } from '../store';
import { showToast } from '../store/actions';
import { setBlocked, setGuest, setUser } from '../store/authReducer';

const userDataQueryKeys = [
  ['cart'],
  ['wishlist'],
  ['orders'],
  ['can-review'],
  ['customer-review'],
  ['customers'],
  ['admin'],
];

function resetUserData(queryClient) {
  return Promise.all(
    userDataQueryKeys.map((queryKey) => queryClient.resetQueries({ queryKey })),
  );
}

function recordIdentity(identity, lastIdentityRef) {
  if (lastIdentityRef.current === null) {
    lastIdentityRef.current = identity;
    return false;
  }
  if (identity === lastIdentityRef.current) return false;

  lastIdentityRef.current = identity;
  return true;
}

export function useAuthListener() {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const lastIdentityRef = useRef(null);

  useEffect(() => {
    let active = true;
    let latestEvent = 0;
    let blockedUserId = null;
    let checkingProfile = false;
    const timers = new Set();

    async function handleSession(event, session, eventId) {
      const identity = session && !session.user.is_anonymous ? session.user.id : 'guest';

      if (event === 'SIGNED_OUT') {
        if (store.getState().auth.status === 'loggingOut') {
          lastIdentityRef.current = 'guest';
          return;
        }

        const wasBlocked = Boolean(blockedUserId);
        blockedUserId = null;
        let cleanupError;
        try {
          resetAppState({ dispatch, queryClient });
        } catch (error) {
          cleanupError = error;
        }
        lastIdentityRef.current = 'guest';
        dispatch(setGuest());
        if (wasBlocked) dispatch(showToast('Your account has been blocked.', 'error'));
        if (cleanupError) dispatch(showToast(cleanupError.message, 'error'));
        return;
      }

      if (!session?.user || session.user.is_anonymous) {
        blockedUserId = null;
        dispatch(setGuest());
        if (recordIdentity(identity, lastIdentityRef)) await resetUserData(queryClient);
        return;
      }
 
      let profile;
      try {
        profile = await ensureProfile(session.user);
      } catch (error) {
        if (!active || eventId !== latestEvent) return;
        dispatch(setGuest());
        dispatch(showToast(error.message, 'error'));
        if (recordIdentity(identity, lastIdentityRef)) await resetUserData(queryClient);
        return;
      }

      if (!active || eventId !== latestEvent) return;
      if (profile.is_blocked) {
        blockedUserId = session.user.id;
        dispatch(setBlocked());
        if (recordIdentity(identity, lastIdentityRef)) await resetUserData(queryClient);
        return;
      }

      blockedUserId = null;
      dispatch(setUser(session.user, profile));

      let merged = 0;
      if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') {
        try {
          merged = await mergePendingCart();
        } catch (error) {
          if (active && eventId === latestEvent) {
            dispatch(showToast(error.message, 'error'));
          }
        }
      }

      if (!active || eventId !== latestEvent) return;
      const identityChanged = recordIdentity(identity, lastIdentityRef);
      if (identityChanged || merged > 0) await resetUserData(queryClient);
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
      if (event === 'SIGNED_OUT' && store.getState().auth.status === 'loggingOut') {
        latestEvent += 1;
        lastIdentityRef.current = 'guest';
        return;
      }
      const eventId = ++latestEvent;
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        if (active && eventId === latestEvent) {
          void handleSession(event, session, eventId);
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
