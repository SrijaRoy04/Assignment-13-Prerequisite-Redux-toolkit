/**
 * Custom Redux logger middleware.
 * Logs dispatched actions and monitors API request failures without
 * interfering with normal Redux state flow.
 */
const loggerMiddleware = (store) => (next) => (action) => {
  const isDev = typeof import.meta !== 'undefined' && import.meta.env?.DEV;
  const isTest = typeof process !== 'undefined' && process.env?.NODE_ENV === 'test';

  const result = next(action);

  if (action?.type && !isTest) {
    if (action.type.endsWith('/rejected')) {
      console.error(`[Redux Error] ${action.type}`, {
        payload: action.payload,
        error: action.error,
      });
    } else if (isDev) {
      // Compact structured logging in dev mode
      if (!action.type.startsWith('attendance/logActivityEvent')) {
        console.debug(`[Redux Action] ${action.type}`, action.payload !== undefined ? action.payload : '');
      }
    }
  }

  return result;
};

export default loggerMiddleware;
