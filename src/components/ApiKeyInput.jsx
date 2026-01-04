import React, { useState } from 'react';
import { setApiKey, getApiKey } from '../services/gemini';

export default function ApiKeyInput({ onKeySaved }) {
   const [apiKeyInput, setApiKeyInput] = useState('');
   const [showKeyPrompt, setShowKeyPrompt] = useState(false);

   const hasKey = !!getApiKey();
   const isDefaultKey = !!import.meta.env.VITE_GEMINI_API_KEY;

   const handleSaveKey = () => {
      if (apiKeyInput.trim()) {
         setApiKey(apiKeyInput.trim());
         setShowKeyPrompt(false);
         if (onKeySaved) onKeySaved();
      }
   };

   return (
      <>
         {(!hasKey || showKeyPrompt) && (
            <div style={{ background: '#e8f0fe', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.9rem' }}>
               <p style={{ margin: '0 0 8px 0' }}>💡 Tip: Enter your Gemini API Key for real AI generation. (Using offline mock mode)</p>
               <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                     type="password"
                     placeholder="Enter Gemini API Key"
                     value={apiKeyInput}
                     onChange={(e) => setApiKeyInput(e.target.value)}
                     style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #ccc', flex: 1 }}
                  />
                  <button onClick={handleSaveKey} style={{ padding: '4px 12px', borderRadius: '4px', background: 'var(--color-primary)', color: 'white', border: 'none' }}>Save</button>
                  {showKeyPrompt && <button onClick={() => setShowKeyPrompt(false)} style={{ padding: '4px 12px', borderRadius: '4px', background: '#ccc', border: 'none' }}>Cancel</button>}
               </div>
            </div>
         )}

         {hasKey && !showKeyPrompt && (
            <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'flex-end' }}>
               <span
                  onClick={() => setShowKeyPrompt(true)}
                  style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', cursor: 'pointer', textDecoration: 'underline' }}
               >
                  {isDefaultKey ? 'Using Default API Key' : 'Using Custom API Key'} (Change)
               </span>
            </div>
         )}
      </>
   );
}
