import React, { useState } from "react";

const faqItems = [
  {
    q: "Do you charge for inspection/visit?",
    a: "Yes, we charge a small visit fee (displayed in pricing section). For most jobs this is adjusted in the final bill if you go ahead with the work. For big projects, site visit may be complimentary.",
  },
  {
    q: "Can you handle full plumbing for new building or villa?",
    a: "Absolutely. We work with architects and builders for full plumbing scope: water supply, drainage, bathroom layouts, tank & pump sizing, material selection and project execution.",
  },
  {
    q: "Who buys material — you or we?",
    a: "You can choose either option. We can supply material (with proper bill) or work with material supplied by you. In both cases, we help you decide the right brand/grade as per your budget.",
  },
  {
    q: "Do you provide bill and warranty?",
    a: "Yes. We provide digital invoice for all jobs and limited labour warranty on our workmanship. Material warranty depends on manufacturing company.",
  },
];

export default function FaqSection() {
  const [open, setOpen] = useState([false, false, false, false]);

  const toggle = (idx) =>
    setOpen((prev) => prev.map((v, i) => (i === idx ? !v : v)));

  return (
    <section id="faq">
      <div className="section-header">
        <h2>Frequently asked questions</h2>
        <p>
          Doubts about plumbing work, timelines or charges? Here are some quick
          answers. Still confused? Just WhatsApp us.
        </p>
      </div>

      <div className="faq-list">
        {faqItems.map((item, idx) => (
          <div key={idx} className={`faq-item ${open[idx] ? "open" : ""}`}>
            <button
              type="button"
              className="faq-question"
              onClick={() => toggle(idx)}
            >
              <span>{item.q}</span>
              <span>{open[idx] ? "−" : "＋"}</span>
            </button>
            <div className="faq-answer">{item.a}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
