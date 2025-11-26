import { configureStore } from '@reduxjs/toolkit';
import suggestionsReducer from './suggestionsSlice';

const store = configureStore({
  reducer: {
    suggestions: suggestionsReducer
  }
});

export default store;
