const STORAGE_KEY = 'pm_sensei_progress_v1';

export const storage = {
   save: (state) => {
      try {
         localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {
         console.error('Failed to save progress', e);
      }
   },

   load: () => {
      try {
         const data = localStorage.getItem(STORAGE_KEY);
         return data ? JSON.parse(data) : null;
      } catch (e) {
         console.error('Failed to load progress', e);
         return null;
      }
   },

   clear: () => {
      localStorage.removeItem(STORAGE_KEY);
   }
};
