import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { FirebaseProvider } from './context/FirebaseContext';
import { I18nProvider }     from './context/I18nContext';
import { ConsentProvider }  from './context/ConsentContext';
import ProtectedRoute       from './layouts/ProtectedRoute';

import LoginPage           from './pages/Login/index';
import DriverDashboardPage from './pages/DriverDashboard/index';
import AdminDashboardPage  from './pages/AdminDashboard/index';
import DisplayPage         from './pages/Display/index';
import ForgotPasswordPage  from './pages/ForgotPassword/index';
import PrivacyPolicyPage   from './pages/PrivacyPolicy/index';
import TermsConditionsPage from './pages/TermsConditions/index';

import { ROUTES } from './constants';

function AppRouter() {
  return (
    <BrowserRouter>
      <ConsentProvider>
        <Routes>
          <Route path={ROUTES.LOGIN}            element={<LoginPage />} />
          <Route path={ROUTES.DASHBOARD}        element={<ProtectedRoute><DriverDashboardPage /></ProtectedRoute>} />
          <Route path={ROUTES.ADMIN}            element={<AdminDashboardPage />} />
          <Route path={ROUTES.DISPLAY}          element={<DisplayPage />} />
          <Route path={ROUTES.FORGOT_PASSWORD}  element={<ForgotPasswordPage />} />
          <Route path={ROUTES.PRIVACY_POLICY}   element={<PrivacyPolicyPage />} />
          <Route path={ROUTES.TERMS_CONDITIONS} element={<TermsConditionsPage />} />
          <Route path="*"                       element={<Navigate to={ROUTES.LOGIN} replace />} />
        </Routes>
      </ConsentProvider>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <FirebaseProvider>
      <I18nProvider>
        <AppRouter />
      </I18nProvider>
    </FirebaseProvider>
  );
}
