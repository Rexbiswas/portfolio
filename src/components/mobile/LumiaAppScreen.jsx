import React, { Suspense } from 'react';
import { motion as Motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { getRegistryApp, formatMobileAppName } from '../../registry/appRegistry';
import { OsErrorBoundary } from '../os/OsErrorBoundary';
import {
  MobileAboutMeApp,
  MobileResumeApp,
  MobileProjectsApp,
  MobileSkillsApp,
  MobileExperienceApp,
  MobileEducationApp,
  MobileContactApp,
  MobileGitHubApp,
} from './LumiaPortfolioApps';
import {
  MobileOsAiApp,
  MobileSettingsApp,
  MobileFileExplorerApp,
  MobileTerminalApp,
  MobileAboutShellApp,
  MobileSearchOsApp,
  MobileCalculatorApp,
  MobileWeatherApp,
} from './LumiaSystemApps';
import { MobileTorchApp } from './MobileTorchApp';

const MobileGenericRegistryFallback = ({ appId }) => {
  const reg = getRegistryApp(appId);
  const Component = reg?.component;
  if (!Component) {
    return (
      <div className="lumia-card">
        Application &ldquo;{appId}&rdquo; is not available in mobile view.
      </div>
    );
  }
  return (
    <Suspense fallback={<div className="lumia-card">Loading {reg.title}...</div>}>
      <div style={{ background: '#ffffff', color: '#000000', padding: 8, overflowX: 'auto' }}>
        <Component />
      </div>
    </Suspense>
  );
};

export const LumiaAppScreen = ({ appId, reducedMotion, onBack, onOpenApp, onLockPhone }) => {
  const reg = getRegistryApp(appId);
  const title = reg ? formatMobileAppName(reg) : appId;
  const category = reg?.category || 'Application';

  const renderContent = () => {
    switch (appId) {
      case 'aboutMe':
        return <MobileAboutMeApp onOpenApp={onOpenApp} />;
      case 'resume':
        return <MobileResumeApp />;
      case 'projectShowcase':
        return <MobileProjectsApp />;
      case 'skills':
        return <MobileSkillsApp />;
      case 'experience':
        return <MobileExperienceApp />;
      case 'education':
        return <MobileEducationApp />;
      case 'contact':
        return <MobileContactApp />;
      case 'githubExplorer':
        return <MobileGitHubApp />;
      case 'orianAI':
        return <MobileOsAiApp onOpenApp={onOpenApp} />;
      case 'controlPanel':
      case 'displayProperties':
        return <MobileSettingsApp onLockPhone={onLockPhone} />;
      case 'fileExplorer':
      case 'myComputer':
        return <MobileFileExplorerApp onOpenApp={onOpenApp} />;
      case 'terminal':
        return <MobileTerminalApp onOpenApp={onOpenApp} />;
      case 'help':
        return <MobileAboutShellApp />;
      case 'searchOS':
        return <MobileSearchOsApp onOpenApp={onOpenApp} />;
      case 'calculator':
        return <MobileCalculatorApp />;
      case 'weather':
        return <MobileWeatherApp />;
      case 'torch':
        return <MobileTorchApp />;
      default:
        return <MobileGenericRegistryFallback appId={appId} />;
    }
  };

  return (
    <Motion.section
      key={`mobile-app-${appId}`}
      className="lumia-app-screen"
      initial={reducedMotion ? false : { opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, x: 24 }}
      transition={{ duration: reducedMotion ? 0 : 0.18, ease: 'easeOut' }}
      aria-label={title}
    >
      <header className="lumia-app-header">
        <div className="lumia-app-topbar">
          <button
            type="button"
            className="lumia-app-back-btn"
            onClick={onBack}
            aria-label="Back"
          >
            <ArrowLeft size={15} />
            <span>Back</span>
          </button>
          <span className="lumia-app-kicker">{category}</span>
        </div>
        <h1 className="lumia-app-title">{title}</h1>
      </header>

      <div className="lumia-app-body">
        <OsErrorBoundary isMobile appTitle={title} onClose={onBack}>
          {renderContent()}
        </OsErrorBoundary>
      </div>
    </Motion.section>
  );
};
