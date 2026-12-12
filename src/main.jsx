// src/main.jsx
// Entry point of the React app.
// index.html loads this file -> it mounts <App /> into <div id="root">.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css' // Tailwind + print styles
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
