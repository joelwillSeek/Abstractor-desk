import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/alata'
import '@fontsource/instrument-sans/400.css'
import '@fontsource/instrument-sans/500.css'
import '@fontsource/instrument-sans/600.css'
import '@fontsource/source-code-pro/400.css'
import '@fontsource/source-code-pro/500.css'
import 'material-symbols/outlined.css'
import { App } from './App'
import { AppProviders } from './providers/AppProviders'
import './styles/theme.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders>
      <App />
    </AppProviders>
  </StrictMode>
)
