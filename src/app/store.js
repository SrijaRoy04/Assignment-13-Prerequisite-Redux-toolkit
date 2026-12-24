import { configureStore } from '@reduxjs/toolkit';
import rootReducer from './rootReducer';
import loggerMiddleware from './middleware/loggerMiddleware';
import attendanceMiddleware from './middleware/attendanceMiddleware';
import { getInitialPreloadedState, persistenceMiddleware } from './persistence';

export function createAppStore(preloadedState) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: true,
        immutableCheck: true,
      }).concat(loggerMiddleware, attendanceMiddleware, persistenceMiddleware),
  });
}

export const store = createAppStore(getInitialPreloadedState());

export default store;
