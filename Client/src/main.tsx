import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import { BrowserRouter } from 'react-router';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
     <Toaster position="top-right" />
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
