import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'  // <--- এই লাইনটা না থাকলে ডিজাইন আসবে না!

// Add error boundary
console.log('🚀 App is loading...');
console.log('Environment:', import.meta.env.MODE);

const root = document.getElementById('root');
if (!root) {
  console.error('❌ Root element not found!');
} else {
  console.log('✅ Root element found, rendering app...');
  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
}
