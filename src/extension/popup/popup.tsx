// Popup Entry Point for WebNoteCollector Extension
// Main interface for the browser extension popup

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { PopupApp } from './PopupApp';
import './popup.css';

// Create root and render the popup app
const root = ReactDOM.createRoot(document.getElementById('root')!);

root.render(
  <React.StrictMode>
    <Router>
      <Routes>
        <Route path="/*" element={<PopupApp />} />
      </Routes>
    </Router>
  </React.StrictMode>
);

export {};