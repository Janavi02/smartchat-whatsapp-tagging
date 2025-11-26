import { createSlice } from '@reduxjs/toolkit';

const suggestionsSlice = createSlice({
  name: 'suggestions',
  initialState: {
    items: [],
    lastUpdatedAt: null
  },
  reducers: {
    setSuggestions(state, action) {
      state.items = action.payload;
      state.lastUpdatedAt = Date.now();
    },
    addSuggestion(state, action) {
      state.items.push(action.payload);
      state.lastUpdatedAt = Date.now();
    }
  }
});

export const { setSuggestions, addSuggestion } = suggestionsSlice.actions;
export default suggestionsSlice.reducer;
