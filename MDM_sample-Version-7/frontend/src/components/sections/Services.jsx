import React from "react";

export default function Services() {
  return (
    <section id="services">
      <div className="section-header">
        <div>
          <h2>Plumbing services we offer</h2>
          <div className="pill-row">
            <div className="pill">Residential &nbsp;🏠</div>
            <div className="pill">Commercial &nbsp;🏢</div>
            <div className="pill">New Construction &nbsp;🏗️</div>
          </div>
        </div>
        <p>
          Single point solution for all plumbing work — from small repairs to
          full project execution for builders, offices and independent homes.
        </p>
      </div>

      <div className="grid-3">
        <article className="card">
          <div className="card-tag">Most booked</div>
          <h3>Leak & pipe repair</h3>
          <p>
            Fix hidden leaks, pipe bursts, low water pressure and noisy pipes
            without damaging your entire wall or tiles.
          </p>
          <ul>
            <li>Bathroom & kitchen leak repair</li>
            <li>Concealed pipeline tracing</li>
            <li>Corrosion & blockage fixing</li>
          </ul>
        </article>

        <article className="card">
          <div className="card-tag">Apartments</div>
          <h3>Bathroom & toilet setup</h3>
          <p>
            Complete bathroom plumbing including fittings, concealed lines,
            shower panels, WC, wash basin, geyser lines and more.
          </p>
          <ul>
            <li>New bathroom pipeline layout</li>
            <li>Renovation & re-routing</li>
            <li>Premium fittings installation</li>
          </ul>
        </article>

        <article className="card">
          <div className="card-tag">Builders</div>
          <h3>New building plumbing</h3>
          <p>
            End-to-end plumbing for villas, apartments and commercial projects,
            following IS code & safety standards.
          </p>
          <ul>
            <li>Water supply & drainage planning</li>
            <li>Site estimation & BOQ</li>
            <li>Coordination with architect & MEP</li>
          </ul>
        </article>

        <article className="card">
          <div className="card-tag">Safety</div>
          <h3>Water tanks & motor</h3>
          <p>
            Overhead tanks, underground sumps, pressure pumps and automatic
            water level controllers.
          </p>
          <ul>
            <li>New tank installation</li>
            <li>Motor fitting & maintenance</li>
            <li>Automatic cut-off systems</li>
          </ul>
        </article>

        <article className="card">
          <div className="card-tag">Comfort</div>
          <h3>Water heater / geyser</h3>
          <p>
            Reliable installation and repair for instant, storage and solar
            water heaters with proper safety norms.
          </p>
          <ul>
            <li>New geyser installation</li>
            <li>Hot & cold line setup</li>
            <li>Leak & scaling repair</li>
          </ul>
        </article>

        <article className="card">
          <div className="card-tag">Custom</div>
          <h3>Custom plumbing work</h3>
          <p>
            Grey water reuse, RO water connection, garden tap lines and any
            custom plumbing modifications.
          </p>
          <ul>
            <li>RO & filter connections</li>
            <li>Garden & balcony points</li>
            <li>Custom routing on request</li>
          </ul>
        </article>
      </div>
    </section>
  );
}
