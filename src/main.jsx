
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
