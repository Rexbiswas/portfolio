import React from 'react';
import './PortfolioBootLoader.css';

export const PortfolioBootLoader = ({ logo }) => (
  <div className="xp-boot-screen" role="status" aria-live="polite" aria-label="Starting Portfolio OS">
    <div className="xp-boot-center">
      <div className="xp-boot-logo-stack">
        <div className="xp-boot-flag-wrap">
          {logo}
        </div>
        <div className="xp-boot-brand-block">
          <span className="xp-boot-owner">Rishi Biswas</span>
          <div className="xp-boot-title-row">
            <span className="xp-boot-title">Portfolio OS</span>
            <span className="xp-boot-retro-sup">retro</span>
          </div>
        </div>
      </div>

      <div className="xp-boot-loader-wrap">
        <div className="xp-boot-track" aria-hidden="true">
          <div className="xp-boot-segments">
            <span className="xp-boot-segment" />
            <span className="xp-boot-segment" />
            <span className="xp-boot-segment" />
          </div>
        </div>
      </div>
    </div>

    <div className="xp-boot-bottom-left">Starting Portfolio OS...</div>
    <div className="xp-boot-bottom-right">Portfolio OS retro</div>
  </div>
);
