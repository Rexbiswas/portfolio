import React from 'react';
import { notify } from '../../store';

export class OsErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error) {
    notify({
      type: 'error',
      title: this.props.appTitle || 'Application Error',
      message: error?.message || 'The application encountered a runtime error.',
    });
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const { isMobile, appTitle, onClose } = this.props;
    if (isMobile) {
      return (
        <div className="lumia-card" style={{ borderLeftColor: '#e51400', margin: 8 }}>
          <div className="lumia-app-kicker">APPLICATION RECOVERY</div>
          <div style={{ fontSize: 16, fontWeight: 500, marginTop: 4 }}>
            {appTitle || 'Application'} encountered an error
          </div>
          <div style={{ fontSize: 13, color: 'var(--lumia-text-muted)', margin: '6px 0 12px' }}>
            {this.state.errorMessage}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="lumia-metro-btn primary" onClick={this.handleRetry}>
              Retry
            </button>
            {onClose && (
              <button type="button" className="lumia-metro-btn" onClick={onClose}>
                Back
              </button>
            )}
          </div>
        </div>
      );
    }

    return (
      <div style={{ padding: 14, fontFamily: '"MS Sans Serif", Tahoma, sans-serif', fontSize: 11, color: '#000' }}>
        <div style={{ fontWeight: 'bold', marginBottom: 6, color: '#8b0000' }}>
          {appTitle || 'Application'} could not be displayed
        </div>
        <div style={{ marginBottom: 10 }}>{this.state.errorMessage}</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="win-border-outset" style={{ padding: '3px 10px', cursor: 'pointer' }} onClick={this.handleRetry}>
            Retry
          </button>
          {onClose && (
            <button type="button" className="win-border-outset" style={{ padding: '3px 10px', cursor: 'pointer' }} onClick={onClose}>
              Close
            </button>
          )}
        </div>
      </div>
    );
  }
}
