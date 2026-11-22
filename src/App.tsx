/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { LandingPage } from './pages/LandingPage';
import { ProjectWorkspacePage } from './pages/ProjectWorkspacePage';
import { MarketplacePage } from './pages/MarketplacePage';
import { TrustEscrowPage } from './pages/TrustEscrowPage';
import { PricingPage } from './pages/PricingPage';
import { InvestorDemoPage } from './pages/InvestorDemoPage';
import { LegalPage } from './pages/LegalPage';
import { SmartBriefWizardPage } from './pages/SmartBriefWizardPage';
import { AdminConsolePage } from './pages/AdminConsolePage';
import { KnowledgeBasePage } from './pages/KnowledgeBasePage';
import { ProjectDashboardPage } from './pages/ProjectDashboardPage';
import { BlueprintPage } from './pages/BlueprintPage';
import { SkillsPage } from './pages/SkillsPage';
import { SiteShowcasePage } from './pages/SiteShowcasePage';
import { FundiHomesPage } from './pages/FundiHomesPage';
import { SafetyCenterPage } from './pages/SafetyCenterPage';
import { api } from './lib/api';
import { UserRole, Language } from './types';
import { Building2 } from 'lucide-react';

const ScrollToTopOnRoute: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
};

export default function App() {
  const [currentRole, setCurrentRole] = useState<UserRole>(api.getActiveRole());
  const [currency, setCurrency] = useState<'KES' | 'USD'>(api.getCurrency());
  const [language, setLanguage] = useState<Language>('en');

  const handleLanguageToggle = () => {
    setLanguage((prev) => (prev === 'en' ? 'sw' : 'en'));
  };

  const handleRoleChange = (role: UserRole) => {
    setCurrentRole(role);
    api.setActiveRole(role);
  };

  const handleCurrencyToggle = () => {
    const nextCur = currency === 'KES' ? 'USD' : 'KES';
    setCurrency(nextCur);
    api.setCurrency(nextCur);
  };

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ScrollToTopOnRoute />
        <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#111827] w-full max-w-full overflow-x-clip">
          {/* Universal Frosted Glass Top Navigation */}
          <Navbar
            currentRole={currentRole}
            onRoleChange={handleRoleChange}
            currency={currency}
            onCurrencyToggle={handleCurrencyToggle}
            language={language}
            onLanguageToggle={handleLanguageToggle}
          />

          {/* Dynamic Route View */}
          <main className="flex-1 w-full max-w-full pb-16 md:pb-0 pt-20">
            <Routes>
              <Route
                path="/"
                element={<LandingPage currency={currency} onSelectRole={handleRoleChange} />}
              />
              <Route
                path="/dashboard"
                element={
                  <ProjectDashboardPage
                    currency={currency}
                    currentUserRole={currentRole}
                    onSelectRole={handleRoleChange}
                  />
                }
              />
              <Route
                path="/projects"
                element={
                  <ProjectDashboardPage
                    currency={currency}
                    currentUserRole={currentRole}
                    onSelectRole={handleRoleChange}
                  />
                }
              />
              <Route path="/blueprint" element={<BlueprintPage currency={currency} />} />
              <Route path="/design" element={<BlueprintPage currency={currency} />} />
              <Route path="/design-studio" element={<BlueprintPage currency={currency} />} />
              <Route path="/skills" element={<SkillsPage currency={currency} />} />
              <Route path="/instagram" element={<SiteShowcasePage currency={currency} />} />
              <Route path="/feed" element={<SiteShowcasePage currency={currency} />} />
              <Route path="/marketplace" element={<MarketplacePage currency={currency} />} />
              <Route path="/market" element={<MarketplacePage currency={currency} />} />
              <Route path="/homes" element={<FundiHomesPage currency={currency} />} />
              <Route path="/safe" element={<SafetyCenterPage />} />
              <Route path="/knowledge-base" element={<KnowledgeBasePage />} />
              <Route path="/learn/guides" element={<KnowledgeBasePage />} />
              <Route path="/trust" element={<TrustEscrowPage />} />
              <Route path="/vault" element={<TrustEscrowPage />} />
              <Route path="/pricing" element={<PricingPage />} />
              <Route path="/investors" element={<InvestorDemoPage />} />
              <Route path="/legal/*" element={<LegalPage />} />
              <Route path="/build/start" element={<SmartBriefWizardPage currency={currency} />} />
              <Route
                path="/app/projects/:id"
                element={<ProjectWorkspacePage currency={currency} currentUserRole={currentRole} />}
              />
              <Route path="/app/projects/new" element={<SmartBriefWizardPage currency={currency} />} />
              <Route
                path="/app/site"
                element={<ProjectWorkspacePage currency={currency} currentUserRole={currentRole} />}
              />
              <Route path="/app" element={<Navigate to="/app/projects/proj-karen-villa" replace />} />
              <Route path="/admin" element={<AdminConsolePage />} />

              {/* Custom Branded 404 Page */}
              <Route
                path="*"
                element={
                  <div className="min-h-[65vh] bg-[#121417] text-white flex items-center justify-center p-6 text-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-arch-grid opacity-50 pointer-events-none" />
                    <div className="relative glass-panel-dark rounded-2xl p-8 max-w-md w-full space-y-4">
                      <div className="w-12 h-12 rounded-xl bg-[#EA580C]/15 border border-[#EA580C]/40 text-[#EA580C] flex items-center justify-center mx-auto">
                        <Building2 className="w-6 h-6" />
                      </div>
                      <span className="text-xs font-mono font-semibold text-[#EA580C] uppercase block tracking-wider">
                        404 · Page Not Found
                      </span>
                      <h2 className="font-display font-bold text-xl text-white">
                        This page could not be located.
                      </h2>
                      <p className="text-xs text-gray-300">
                        Return to the homepage or open the active construction workspace.
                      </p>
                      <div className="pt-2 flex flex-col sm:flex-row gap-2">
                        <Link
                          to="/"
                          className="flex-1 py-2.5 px-3 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold rounded-lg transition-colors"
                        >
                          Back to Home
                        </Link>
                        <Link
                          to="/app/projects/proj-karen-villa"
                          className="flex-1 py-2.5 px-3 bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold rounded-lg transition-colors"
                        >
                          Open Workspace
                        </Link>
                      </div>
                    </div>
                  </div>
                }
              />
            </Routes>
          </main>

          <Footer />
        </div>
      </BrowserRouter>
    </MotionConfig>
  );
}
