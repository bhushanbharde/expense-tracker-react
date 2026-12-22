
import React from 'react';
import ReactDOM from 'react-dom/client';

import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';

import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';

import { AuthProvider } from './context/AuthContext';
import { ExpenseDataProvider } from './context/ExpenseDataContext';
import { SyncProvider } from './context/SyncContext';

import App from './App.jsx';


function registerServiceWorker() {
  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.log(
            '[PWA] Service worker registered:',
            registration.scope
          );
        })
        .catch((error) => {
          console.error(
            '[PWA] Service worker registration failed:',
            error
          );
        });
    });
  }
}

registerServiceWorker();


ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <ExpenseDataProvider>
        <SyncProvider>
          <App />
        </SyncProvider>
      </ExpenseDataProvider>
    </AuthProvider>
  </React.StrictMode>
);
