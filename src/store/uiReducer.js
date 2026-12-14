import { REMOVE_TOAST, SHOW_TOAST } from './actionTypes';

const initialState = { toasts: [] };

export function uiReducer(state = initialState, action) {
  switch (action.type) {
    case SHOW_TOAST:
      return { ...state, toasts: [...state.toasts, action.payload] };
    case REMOVE_TOAST:
      return { ...state, toasts: state.toasts.filter((toast) => toast.id !== action.payload) };
    default:
      return state;
  }
}
