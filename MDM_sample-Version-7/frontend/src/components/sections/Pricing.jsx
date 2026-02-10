import React from "react";

export default function Pricing() {
  return (
    <section id="pricing">
      <div className="section-header">
        <h2>Transparent pricing, no hidden charges</h2>
        <p>
          Final quote depends on site condition and material quality chosen. We
          always share estimate & get your approval before starting work.
        </p>
      </div>

      <div className="pricing-grid">
        <div className="pricing-card">
          <div className="pricing-title">Basic visit & inspection</div>
          <div className="pricing-price">
            ₹299<span>/ visit (adjustable in bill)</span>
          </div>
          <p className="pricing-note">
            For simple issues like tap change, minor leaks, drain cleaning etc.
          </p>
          <ul>
            <li>Up to 45 min inspection</li>
            <li>Basic minor fixes included</li>
            <li>Estimate shared on WhatsApp</li>
          </ul>
        </div>

        <div className="pricing-card popular">
          <div className="pricing-title">Bathroom / kitchen repair</div>
          <div className="pricing-price">
            ₹899 – ₹2,999<span>/ bathroom (labour)</span>
          </div>
          <p className="pricing-note">
            For moderate repair jobs, 1–2 plumbers, same-day completion in most
            cases.
          </p>
          <ul>
            <li>Leak tracing & fixing</li>
            <li>Fitting replacement (customer material)</li>
            <li>Includes cleaning after work</li>
          </ul>
        </div>

        <div className="pricing-card">
          <div className="pricing-title">New building plumbing</div>
          <div className="pricing-price">
            Custom quote<span>/ per project</span>
          </div>
          <p className="pricing-note">
            Ideal for builders, architects, and villa/row house projects in
            India & abroad.
          </p>
          <ul>
            <li>Site visit & requirement study</li>
            <li>Detailed BOQ & proposal</li>
            <li>Dedicated project manager</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
