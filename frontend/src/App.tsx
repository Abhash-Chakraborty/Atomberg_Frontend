import { Navigate, Route, Routes } from 'react-router-dom';

import { AppShell } from './components/layout/AppShell';
import { DataProvider } from './lib/data';
import { BriefingPage } from './pages/BriefingPage';
import { CompetitorsPage } from './pages/CompetitorsPage';
import { OverviewPage } from './pages/OverviewPage';
import { PrioritiesPage } from './pages/PrioritiesPage';
import { SignalsPage } from './pages/SignalsPage';

export default function App() {
  return (
    <DataProvider>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<OverviewPage />} />
          <Route path="/signals" element={<SignalsPage />} />
          <Route path="/priorities" element={<PrioritiesPage />} />
          <Route path="/priorities/:clusterId" element={<PrioritiesPage />} />
          <Route path="/competitors" element={<CompetitorsPage />} />
          <Route path="/briefing" element={<BriefingPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </DataProvider>
  );
}
