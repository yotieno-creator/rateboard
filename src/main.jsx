import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { FxProvider } from './store.jsx'
createRoot(document.getElementById('root')).render(
  <StrictMode><BrowserRouter><FxProvider><App /></FxProvider></BrowserRouter></StrictMode>
)
