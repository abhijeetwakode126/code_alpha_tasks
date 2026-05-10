// ─── Polyfills — must be FIRST, before any other imports ─────────────────────
// simple-peer and randombytes need these Node.js globals in the browser
import { Buffer } from 'buffer';
import process from 'process';

window.global    = window;
window.Buffer    = Buffer;
window.process   = process;
// ─────────────────────────────────────────────────────────────────────────────

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);