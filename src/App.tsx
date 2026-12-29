/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { DirectoryPage } from './pages/DirectoryPage';
import { ScholarshipDetailPage } from './pages/ScholarshipDetailPage';
import { GuidesPage } from './pages/GuidesPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { AdminPage } from './pages/AdminPage';

const AppRouter: React.FC = () => {
  const { view } = useStore();

  switch (view) {
    case 'directory':
      return <DirectoryPage />;
    case 'detail':
      return <ScholarshipDetailPage />;
    case 'guides':
      return <GuidesPage />;
    case 'about':
      return <AboutPage />;
    case 'contact':
      return <ContactPage />;
    case 'auth':
      return <AuthPage />;
    case 'dashboard':
      return <DashboardPage />;
    case 'admin':
      return <AdminPage />;
    case 'home':
    default:
      return <HomePage />;
  }
};

export default function App() {
  return (
    <StoreProvider>
      <Layout>
        <AppRouter />
      </Layout>
    </StoreProvider>
  );
}
