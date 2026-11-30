import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { purgeLegacyPrototypeStateOnce } from './utils/deviceCryptoVault';
import { clearAllSessionInquiryCaches } from './utils/instantCache';

clearAllSessionInquiryCaches();
void purgeLegacyPrototypeStateOnce();

const rootElement = document.getElementById('root');

if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
