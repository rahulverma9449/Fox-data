import React from "react";
import "../styles/IconButton.css";

export default function IconButton({ title, children, onClick, variant = "default" }) {
  return (
    <button
      className={`icon-btn ${variant}`}
      title={title}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
