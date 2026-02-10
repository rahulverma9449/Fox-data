import React from "react";

export default function Areas() {
  return (
    <section id="areas">
      <div className="section-header">
        <h2>Service coverage — India & international projects</h2>
        <p>
          We are based in India and work with local teams across major cities.
          For large building projects, we also support international locations
          in partnership with local contractors.
        </p>
      </div>

      <div className="areas">
        <div>
          <h3 style={{ fontSize: "14px", marginBottom: "6px" }}>
            Major Indian cities
          </h3>
          <div className="tag-grid">
            <div className="tag-lg">Bengaluru</div>
            <div className="tag-lg">Hyderabad</div>
            <div className="tag-lg">Chennai</div>
            <div className="tag-lg">Mumbai</div>
            <div className="tag-lg">Pune</div>
            <div className="tag-lg">Delhi NCR</div>
            <div className="tag-lg">Kolkata</div>
            <div className="tag-lg">Ahmedabad</div>
            <div className="tag-lg">Tier-2 cities (on request)</div>
          </div>
        </div>

        <div>
          <h3 style={{ fontSize: "14px", marginBottom: "6px" }}>
            International support
          </h3>
          <p
            style={{
              fontSize: "12px",
              color: "var(--text-soft)",
              marginBottom: "6px",
            }}
          >
            For overseas projects, we offer:
          </p>
          <ul
            style={{
              fontSize: "12px",
              color: "var(--text-soft)",
              listStyle: "none",
            }}
          >
            <li>• Design & consultation with BOQ</li>
            <li>• Coordination with local plumbing teams</li>
            <li>• Online review of drawing & material selection</li>
            <li>• Remote video support during execution</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
