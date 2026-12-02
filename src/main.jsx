import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext'
import { CatalogosProvider } from './context/CatalogosContext'
import { AvisosProvider } from './componentes/comunes'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <CatalogosProvider>
        <AvisosProvider>
          <App />
        </AvisosProvider>
      </CatalogosProvider>
    </AuthProvider>
  </StrictMode>,
)
