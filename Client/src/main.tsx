import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import axios from 'axios';
import { Toaster } from 'react-hot-toast';
import { BrowserRouter } from 'react-router';
import App from './App.tsx';
import './index.css';

const apiBaseUrl = import.meta.env.VITE_DEVELOPEMENT === 'local'
  ? 'http://localhost:5000/api'
  : import.meta.env.VITE_API_BASE_URL;

axios.interceptors.request.use((config) => {
  if (apiBaseUrl && config.url?.startsWith(apiBaseUrl)) {
    config.withCredentials = true;
  }
  return config;
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
     <Toaster position="top-right" />
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
