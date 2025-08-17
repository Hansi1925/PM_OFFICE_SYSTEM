import React from 'react';
import './App.css';
import { Container } from '@mui/material';
import Appbar from './Appbar';
import FiltersPanel from './FiltersPanel.jsx';
import Details from './Details.js';
import Application from './Application.js';

export default function App() {
  return (
    <div className="app-wrapper">
      <Appbar />
      <div className="app-content">
        <div className="grid">
          <FiltersPanel />
          <div className="main-col">
          <div className="card">
            <div className="h1">Applications</div>
            <Application />
          </div>
          <div className="card">
            <div className="h1">Details</div>
            <Details />
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
