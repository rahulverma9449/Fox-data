import React from "react";

export default function Testimonials() {
  return (
    <section id="testimonials">
      <div className="section-header">
        <h2>Customers who trust our work</h2>
        <p>
          Most of our business comes from repeat customers, builders and
          referrals — which is the best review any plumber can get.
        </p>
      </div>

      <div className="testimonials">
        <div className="quote-card">
          <div className="quote-icon">“</div>
          <div className="quote-text">
            “We had severe leakage in our apartment bathroom, water was coming
            into neighbour’s flat as well. ProFlow team found the exact
            pipeline, fixed it neatly and re-tiled the area. Both flats are
            happy now.”
          </div>
          <div className="quote-author">Ananya Sharma</div>
          <div className="quote-meta">Home owner · Bengaluru, Karnataka</div>

          <div className="badge-row">
            <div className="badge">4.9★ rating (Google)</div>
            <div className="badge">4000+ jobs completed</div>
            <div className="badge">100% invoice & GST billing</div>
          </div>
        </div>

        <div className="mini-review-list">
          <div className="mini-review">
            <strong>“Professional with new building plumbing”</strong>
            <span className="meta">
              “They handled full plumbing for our 20-flat project. Proper
              planning, clear drawing, and regular updates. Highly recommended
              for builders.”
              — Rajesh, Builder · Pune
            </span>
          </div>

          <div className="mini-review">
            <strong>“Same day solution for office washrooms”</strong>
            <span className="meta">
              “Office could not stop work. They came in evening, fixed all 3
              washrooms and cleaned properly. Good behaviour and neat work.”
            </span>
          </div>

          <div className="mini-review">
            <strong>“WhatsApp updates were very helpful”</strong>
            <span className="meta">
              “I was travelling. They sent before/after photos and videos for
              each stage. Payment & invoice all done online. Zero headache.”
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
