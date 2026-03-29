import React from "react";

interface HeaderProps {
  onBackendChange: (backend: "cpu" | "gpu") => void;
}

export const Header: React.FC<HeaderProps> = ({ onBackendChange }) => {
  return (
    <div className="header">
      <h1>AimApp Web</h1>
      <div className="toggle-switch-container">
        <span style={{ fontSize: "0.8rem", color: "#fff" }}>CPU</span>
        <button
          className="btn-toggle"
          onClick={() => {
            // In a full implementation we'd toggle state here. For now we just invoke gpu callback.
            onBackendChange("gpu");
          }}
          disabled
          style={{
            borderRadius: "20px",
            padding: "0.2rem 1rem",
            opacity: 0.5,
            cursor: "not-allowed",
            borderColor: "#555",
            color: "#555",
          }}
          title="GPU mode not currently available"
        >
          CPU
        </button>
        <span style={{ fontSize: "0.8rem", color: "#555" }}>GPU</span>
      </div>
    </div>
  );
};
