import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import App from './App'
import ScrollMotion from './ScrollMotion'
import './styles.css'

const Router = location.protocol === 'file:' ? HashRouter : BrowserRouter

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Router>
      <App />
      <ScrollMotion />
    </Router>
  </React.StrictMode>
)
