import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { combineReducers, createStore } from 'redux';
import ToastContainer from '../components/ToastContainer';
import { uiReducer } from '../store/uiReducer';

afterEach(cleanup);

describe('ToastContainer', () => {
  test('renders success and error toasts with their accessible roles', () => {
    const store = createStore(
      combineReducers({ ui: uiReducer }),
      {
        ui: {
          toasts: [
            { id: 'success-1', type: 'success', message: 'Product saved.' },
            { id: 'error-1', type: 'error', message: 'Could not save product.' },
          ],
        },
      },
    );

    render(
      <Provider store={store}>
        <ToastContainer />
      </Provider>,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Product saved.');
    expect(screen.getByRole('alert')).toHaveTextContent('Could not save product.');
  });
});
