import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PreferencesProvider } from '../context/PreferencesContext.jsx';
import AdminApp from './AdminApp.jsx';
import '../styles/styles.css';
import './styles/admin.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PreferencesProvider>
      <AdminApp />
    </PreferencesProvider>
  </StrictMode>,
);
