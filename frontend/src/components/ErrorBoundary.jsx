import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);
    this.setState({ error, errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '40px 24px',
          maxWidth: 800,
          margin: '40px auto',
          background: 'rgba(13, 22, 44, 0.95)',
          border: '1px solid #ef4444',
          borderRadius: 16,
          color: '#ffffff',
          fontFamily: 'monospace'
        }}>
          <h2 style={{ color: '#f87171', marginBottom: 12 }}>Render Error Detected</h2>
          <div style={{ color: '#00f0ff', marginBottom: 16, fontWeight: 'bold' }}>
            {this.state.error?.toString()}
          </div>
          <pre style={{
            background: 'rgba(0,0,0,0.5)',
            padding: 16,
            borderRadius: 8,
            overflowX: 'auto',
            fontSize: '0.82rem',
            color: '#94a3b8'
          }}>
            {this.state.errorInfo?.componentStack || this.state.error?.stack}
          </pre>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: 20,
              padding: '10px 20px',
              borderRadius: 8,
              background: '#2563eb',
              color: '#fff',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
