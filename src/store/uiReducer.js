import { REMOVE_TOAST, RESET_APP, SHOW_TOAST } from './actionTypes';

const initialState = { toasts: [], resetKey: 0 };

export function uiReducer(state = initialState, action) {
  switch (action.type) {
    case SHOW_TOAST:
      return { ...state, toasts: [...state.toasts, action.payload] };
    case REMOVE_TOAST:
      return { ...state, toasts: state.toasts.filter((toast) => toast.id !== action.payload) };
    case RESET_APP:
      return { toasts: [], resetKey: state.resetKey + 1 };
    default:
      return state;
  }
}
