import { Component, type ReactNode } from "react";

export default class ErrorBoundary extends Component<{ children: ReactNode }, { crashed: boolean }> {
  state = { crashed: false };
  static getDerivedStateFromError() {
    return { crashed: true };
  }
  componentDidCatch(err: unknown) {
    console.error("Shadow Protocol render error:", err);
  }
  render() {
    if (this.state.crashed) {
      return (
        <div
          style={{
            position: "fixed", inset: 0, background: "#040508", color: "#7dd3fc",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            gap: 16, fontFamily: "ui-monospace, monospace", letterSpacing: ".2em", fontSize: 13, textAlign: "center", padding: 24,
          }}
        >
          <div>SHADOW PROTOCOL</div>
          <div style={{ fontSize: 11, color: "#94a3b8" }}>Something glitched. Tap to reload.</div>
          <button
            onClick={() => location.reload()}
            style={{ border: "1px solid #22d3ee", borderRadius: 999, padding: "10px 26px", color: "#22d3ee", background: "transparent" }}
          >
            RELOAD
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
