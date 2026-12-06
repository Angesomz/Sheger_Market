import React from "react";
export default class ErrorBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed)
      return (
        <main className="form-panel">
          <h1>Something went wrong</h1>
          <p>Please reload the market to try again.</p>
          <a href="/" className="btn">
            Return home
          </a>
        </main>
      );
    return this.props.children;
  }
}
