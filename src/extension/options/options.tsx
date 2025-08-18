// Options Entry Point for WebNoteCollector Extension
// Main interface for the browser extension options/settings page

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { OptionsApp } from './OptionsApp';
import './options.css';

// Create root and render the options app
const root = ReactDOM.createRoot(document.getElementById('root')!);

root.render(
  <React.StrictMode>
    <Router>
      <Routes>
        <Route path="/*" element={<OptionsApp />} />
      </Routes>
    </Router>
  </React.StrictMode>
);

export {};