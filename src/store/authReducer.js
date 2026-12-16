import { RESTORE_AUTH_STATE, SET_LOGGING_OUT } from './actionTypes';

const SET_USER = 'auth/setUser';
const SET_GUEST = 'auth/setGuest';
const SET_BLOCKED = 'auth/setBlocked';

const initialState = {
  status: 'loading',
  user: null,
  profile: null,
};

export function setUser(user, profile) {
  return {
    type: SET_USER,
    payload: {
      user: { id: user.id, email: user.email ?? null },
      profile,
    },
  };
}

export function setGuest() {
  return { type: SET_GUEST };
}

export function setBlocked() {
  return { type: SET_BLOCKED };
}
 
export function authReducer(state = initialState, action) {
  switch (action.type) {
    case SET_LOGGING_OUT:
      return { ...state, status: 'loggingOut' };
    case RESTORE_AUTH_STATE:
      return action.payload;
    case SET_USER:
      return {
        status: action.payload.profile.role === 'admin' ? 'admin' : 'customer',
        user: action.payload.user,
        profile: action.payload.profile,
      };
    case SET_GUEST:
      return { status: 'guest', user: null, profile: null };
    case SET_BLOCKED:
      return state.status === 'blocked'
        ? state
        : { status: 'blocked', user: null, profile: null };
    default:
      return state;
  }
}
