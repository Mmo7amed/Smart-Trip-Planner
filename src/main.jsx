import React from 'react'
import ReactDOM from 'react-dom/client'
import { TripProvider } from './context/TripProvider'
import ErrorBoundary from './components/ErrorBoundary'
import App from './App'
import './index.css'

async function startApp() {
  if (import.meta.env.DEV) {
    const { worker } = await import('./mocks/browser')
    await worker.start({ onUnhandledRequest: 'bypass' })
  }

  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <ErrorBoundary>
        <TripProvider>
          <App />
        </TripProvider>
      </ErrorBoundary>
    </React.StrictMode>,
  )
}

startApp()
