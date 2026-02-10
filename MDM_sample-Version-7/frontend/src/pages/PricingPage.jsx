// src/pages/PricingPage.jsx
import React from "react";
import Pricing from "../components/sections/Pricing";
import FaqSection from "../components/sections/FaqSection";

export default function PricingPage() {
  return (
    <>
      <section className="page-hero">
        <h1>Pricing & Packages</h1>
        <p>
          Transparent labour charges, itemized material cost and no surprise
          fees. Get a clear quote before we start work.
        </p>
      </section>

      <Pricing />
      <FaqSection />
    </>
  );
}
