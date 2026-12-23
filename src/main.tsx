import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { ErrorBoundary } from './components/ErrorBoundary';

(window as any).maplibregl = maplibregl;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary fallbackTitle="Animera Motion Studio Recovered">
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
