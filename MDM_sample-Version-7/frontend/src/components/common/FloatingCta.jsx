
import React from "react";
import { scrollToSection } from "../../utils/scrollToSection";

export default function FloatingCta() {
  return (
    <div className="floating-buttons">
      <button
        className="fab"
        onClick={() =>
          (window.location.href =
            "https://wa.me/919876543210?text=Hi%2C%20I%20need%20plumbing%20help")
        }
      >
        <span className="icon">💬</span>
        WhatsApp us
      </button>
      <button
        className="fab secondary"
        onClick={() => scrollToSection("hero")}
      >
        <span className="icon">📅</span>
        Book a plumber
      </button>
    </div>
  );
}
