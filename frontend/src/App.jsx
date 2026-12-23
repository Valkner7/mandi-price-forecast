import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import VoicePage from './pages/VoicePage';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';

// The map page pulls in Leaflet, which the dashboard never uses, so it is
// loaded on demand instead of being shipped with the main bundle.
const NearbyPage = lazy(() => import('./pages/NearbyPage'));

const SellPage = lazy(() => import('./pages/SellPage'));

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<p style={{ padding: '1rem' }}>Loading…</p>}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/mandibol" element={<VoicePage />} />
          <Route path="/forecast" element={<DashboardPage />} />
          <Route path="/nearby" element={<NearbyPage />} />
          <Route path="/profit" element={<SellPage mode="profit" />} />
          <Route path="/storage" element={<SellPage mode="storage" />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
