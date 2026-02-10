import React from "react";
import "../styles/Card.css";

export default function Card({ 
  title, 
  subtitle, 
  children, 
  footer, 
  hoverable = false, 
  onClick 
}) {
  return (
    <div 
      className={`card ${hoverable ? "card-hover" : ""}`} 
      onClick={onClick}
    >
      {/* Header */}
      {(title || subtitle) && (
        <div className="card-header">
          {title && <h4 className="card-title">{title}</h4>}
          {subtitle && <p className="card-subtitle">{subtitle}</p>}
        </div>
      )}

      {/* Body */}
      <div className="card-body">{children}</div>

      {/* Footer */}
      {footer && <div className="card-footer">{footer}</div>}
    </div>
  );
}
