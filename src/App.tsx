import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { DashboardPage } from './pages/DashboardPage'
import { InvoicePage } from './pages/InvoicePage'
import { LoginPage } from './pages/LoginPage'
import { POSPage } from './pages/POSPage'
import { PlaceholderPage } from './pages/PlaceholderPage'
import { SettingsPage } from './pages/SettingsPage'
import { placeholderContent } from './data/placeholders'

/**
 * Route table. Add a screen here and a matching entry in
 * `src/components/layout/navigation.ts` to extend the prototype.
 */
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/pos" element={<POSPage />} />
        <Route path="/invoice" element={<InvoicePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        {placeholderContent.map(({ path, titleKey, planned }) => (
          <Route key={path} path={path} element={<PlaceholderPage titleKey={titleKey} plannedContent={planned} />} />
        ))}
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
