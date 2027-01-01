import React, { useMemo, useState } from "react";

// === Utility helpers ===
const num = (v) => (isFinite(v) && v !== "" ? parseFloat(v) : 0);
const fmt = (v, digits = 2) =>
  isFinite(v) ? v.toLocaleString(undefined, { maximumFractionDigits: digits }) : "-";

// === Small UI atoms (no external libs) ===
const Section = ({ title, subtitle, children, id }) => (
  <section id={id} className="max-w-6xl mx-auto py-10 px-4">
    <div className="mb-6">
      <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">{title}</h2>
      {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
    </div>
    <div className="grid gap-6">{children}</div>
  </section>
);

const Card = ({ title, right, children }) => (
  <div className="bg-white/80 backdrop-blur border border-gray-200 rounded-2xl shadow-sm p-5">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-lg font-medium">{title}</h3>
      {right}
    </div>
    <div className="grid gap-3">{children}</div>
  </div>
);

const Row = ({ children }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-end">{children}</div>
);

const Input = ({ label, value, onChange, type = "number", step = "any", suffix }) => (
  <label className="text-sm">
    <div className="text-gray-600 mb-1">{label}</div>
    <div className="flex items-center gap-2">
      <input
        className="w-full border border-gray-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black/10"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        type={type}
        step={step}
      />
      {suffix && <span className="text-gray-500 text-sm">{suffix}</span>}
    </div>
  </label>
);

const Stat = ({ label, value }) => (
  <div className="bg-gray-50 rounded-xl p-3 border border-gray-200">
    <div className="text-xs text-gray-500">{label}</div>
    <div className="text-lg font-semibold">{value}</div>
  </div>
);

const Pill = ({ children }) => (
  <span className="text-xs bg-black text-white rounded-full px-2 py-1">{children}</span>
);

// === Finance Calculators ===
function FutureValueCalculator() {
  const [principal, setPrincipal] = useState("200000"); // THB
  const [rate, setRate] = useState("12"); // % per year
  const [years, setYears] = useState("10");
  const [monthly, setMonthly] = useState("3000");
  const [comp, setComp] = useState("12"); // compounding per year
  const r = num(rate) / 100;
  const n = num(comp);
  const t = num(years);
  const rm = r / n;
  const P0 = num(principal);
  const PMT = num(monthly);

  const fv = useMemo(() => {
    const fvLump = P0 * Math.pow(1 + rm, n * t);
    const fvAnnuity = PMT > 0 ? PMT * ((Math.pow(1 + rm, n * t) - 1) / rm) : 0;
    return fvLump + fvAnnuity;
  }, [P0, PMT, rm, n, t]);

  const totalContrib = useMemo(() => P0 + PMT * 12 * t, [P0, PMT, t]);
  const gain = fv - totalContrib;
  // Yearly growth rate once compounding is included; contributions don't affect it
  const effectiveRate = useMemo(() => (n > 0 ? Math.pow(1 + rm, n) - 1 : 0), [rm, n]);

  return (
    <Card title="Future Value (with monthly contributions)">
      <Row>
        <Input label="Initial amount (THB)" value={principal} onChange={setPrincipal} />
        <Input label="Monthly contribution (THB)" value={monthly} onChange={setMonthly} />
        <Input label="Expected annual return (%)" value={rate} onChange={setRate} />
        <Input label="Years" value={years} onChange={setYears} />
        <Input label="Compounds per year" value={comp} onChange={setComp} />
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Total contributed" value={`฿${fmt(totalContrib)}`} />
          <Stat label="Projected value" value={`฿${fmt(fv)}`} />
        </div>
      </Row>
      <Row>
        <Stat label="Estimated profit" value={`฿${fmt(gain)}`} />
        <Stat label="Effective annual return (after compounding)" value={`${(effectiveRate * 100).toFixed(2)}%`} />
      </Row>
      <p className="text-xs text-gray-500">Assumes constant returns; not financial advice. Adjust fees/taxes below if needed.</p>
    </Card>
  );
}

function DcaBreakevenCalculator() {
  const [avgCost, setAvgCost] = useState("25");
  const [currentPrice, setCurrentPrice] = useState("20");
  const [newBuyPrice, setNewBuyPrice] = useState("18");
  const [weightNow, setWeightNow] = useState("100");

  const avg = num(avgCost);
  const p0 = num(currentPrice);
  const pBuy = num(newBuyPrice);
  const w0 = num(weightNow);

  const xToBuy = useMemo(() => {
    if (pBuy <= 0) return 0;
    const xBreakEven = Math.max(0, (w0 * (avg - p0)) / max(p0 - pBuy, 1e-9));
    return xBreakEven;
  }, [avg, pBuy, p0, w0]);

  const avgNew = useMemo(() => (w0 + xToBuy > 0 ? (w0 * avg + xToBuy * pBuy) / (w0 + xToBuy) : avg), [w0, xToBuy, avg, pBuy]);

  return (
    <Card title="DCA Helper (reach break‑even at current price)">
      <Row>
        <Input label="Current average cost" value={avgCost} onChange={setAvgCost} suffix="฿" />
        <Input label="Current market price" value={currentPrice} onChange={setCurrentPrice} suffix="฿" />
        <Input label="New buy price" value={newBuyPrice} onChange={setNewBuyPrice} suffix="฿" />
        <Input label="Current units held" value={weightNow} onChange={setWeightNow} suffix="units" />
      </Row>
      <Row>
        <Stat label="Units to buy (≈ break‑even at current price)" value={`${fmt(xToBuy, 4)} units`} />
        <Stat label="New average cost (after DCA)" value={`฿${fmt(avgNew)}`} />
      </Row>
      <p className="text-xs text-gray-500">This simplifies DCA math. Markets are risky; consider fees/taxes and risk tolerance.</p>
    </Card>
  );
}

// fix missing max import by defining
const max = Math.max;

function CAGRCalculator() {
  const [pv, setPv] = useState("100000");
  const [fv, setFv] = useState("200000");
  const [years, setYears] = useState("5");
  const cagr = useMemo(() => (num(years) > 0 && num(pv) > 0 ? (Math.pow(num(fv) / num(pv), 1 / num(years)) - 1) * 100 : 0), [pv, fv, years]);
  return (
    <Card title="CAGR">
      <Row>
        <Input label="Starting value" value={pv} onChange={setPv} />
        <Input label="Ending value" value={fv} onChange={setFv} />
        <Input label="Years" value={years} onChange={setYears} />
        <Stat label="CAGR" value={`${cagr.toFixed(2)}%`} />
      </Row>
    </Card>
  );
}

// === Engineering Tools ===
function HeatCalc() {
  const [m, setM] = useState("1.0");
  const [c, setC] = useState("4.18");
  const [dT, setDT] = useState("20");
  const Q = useMemo(() => num(m) * num(c) * num(dT), [m, c, dT]);
  return (
    <Card title="Sensible Heat: Q = m c ΔT">
      <Row>
        <Input label="Mass (kg)" value={m} onChange={setM} />
        <Input label="Specific heat (kJ/kg·K)" value={c} onChange={setC} />
        <Input label="ΔT (K or °C)" value={dT} onChange={setDT} />
        <Stat label="Heat (kJ)" value={`${fmt(Q)}`} />
      </Row>
      <p className="text-xs text-gray-500">Use appropriate c for the material (e.g., water ≈ 4.18 kJ/kg·K near room temp).</p>
    </Card>
  );
}

function EfficiencyCalc() {
  const [wnet, setWnet] = useState("120");
  const [qin, setQin] = useState("300");
  const eta = useMemo(() => (num(qin) > 0 ? (num(wnet) / num(qin)) * 100 : 0), [wnet, qin]);
  return (
    <Card title="Thermal Efficiency η = W_net / Q_in">
      <Row>
        <Input label="W_net (kJ/kg or kW)" value={wnet} onChange={setWnet} />
        <Input label="Q_in (kJ/kg or kW)" value={qin} onChange={setQin} />
        <Stat label="η (percent)" value={`${eta.toFixed(2)}%`} />
      </Row>
    </Card>
  );
}

function UnitQuickies() {
  const [c, setC] = useState("25");
  const K = useMemo(() => num(c) + 273.15, [c]);
  const [kpa, setKpa] = useState("101.325");
  const Pa = useMemo(() => num(kpa) * 1000, [kpa]);
  return (
    <Card title="Unit Quick Converters">
      <Row>
        <Input label="Temperature (°C)" value={c} onChange={setC} />
        <Stat label="Kelvin" value={`${fmt(K, 2)} K`} />
        <Input label="Pressure (kPa)" value={kpa} onChange={setKpa} />
        <Stat label="Pa" value={`${fmt(Pa, 0)} Pa`} />
      </Row>
    </Card>
  );
}

// === Cheat Sheets (sample content) ===
const CheatSheet = ({ title, points }) => (
  <div className="border border-gray-200 rounded-2xl p-5 bg-white/60">
    <div className="flex items-center gap-2 mb-3">
      <h4 className="font-semibold">{title}</h4>
      <Pill>cheat‑sheet</Pill>
    </div>
    <ul className="list-disc ml-6 space-y-1 text-sm text-gray-700">
      {points.map((p, i) => (
        <li key={i}>{p}</li>
      ))}
    </ul>
  </div>
);

const sampleCheats = [
  {
    title: "Thermodynamics Quick Core",
    points: [
      "First Law (control volume): Ė_in - Ė_out = dE_sys/dt. For steady flow: Σṁ(h + V^2/2 + gz + q - w) const.",
      "Back‑work ratio (Brayton): BWR = W_c / W_t.",
      "Exergy balance (CV, steady): Ė_x,destr = T_0 S_gen.",
      "Isentropic compressor: s2 = s1 (ideal); η_c = (h2s - h1)/(h2 - h1).",
    ],
  },
  {
    title: "AC Circuits Snaps",
    points: [
      "Complex power: S = VI* (VA). P = Re(S), Q = Im(S).",
      "Apparent power |S| = V_rms I_rms.",
      "Two‑wattmeter method (3φ): P = W1 + W2, Q = √3 (W1 - W2).",
      "Z_L = jωL, Z_C = 1/(jωC).",
    ],
  },
];

// === Blog/Notes stub ===
function NewsletterCard() {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot: people never see it, bots fill it in
  const [status, setStatus] = useState("idle"); // idle | sending | done | error

  const subscribe = async (e) => {
    e.preventDefault();
    setStatus("sending");
    try {
      // Saved by Netlify Forms; field names must match the hidden form in index.html
      const res = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ "form-name": "newsletter", email, website }).toString(),
      });
      if (!res.ok) throw new Error(`Sign-up failed: ${res.status}`);
      setEmail("");
      setStatus("done");
    } catch {
      setStatus("error");
    }
  };

  return (
    <Card title="Newsletter (weekly)">
      <p className="text-sm text-gray-600">Short engineering explainers + investing calculators and case studies. Free. Unsubscribe anytime.</p>
      <form className="flex gap-2 mt-2" onSubmit={subscribe}>
        <input
          className="flex-1 min-w-0 border border-gray-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black/10"
          placeholder="you@example.com"
          aria-label="Email address"
          name="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          required
        />
        <input
          className="hidden"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className="rounded-2xl px-4 py-2 bg-black text-white hover:opacity-90 disabled:opacity-50"
        >
          {status === "sending" ? "Sending…" : "Subscribe"}
        </button>
      </form>
      <p className="text-sm" role="status">
        {status === "done" && <span className="text-green-700">Thanks! You're on the list.</span>}
        {status === "error" && <span className="text-red-700">Sorry, that didn't go through. Please try again.</span>}
      </p>
    </Card>
  );
}

// === Layout ===
export default function App() {
  const [activeTab, setActiveTab] = useState("engineering");
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <header className="sticky top-0 z-10 backdrop-blur bg-white/70 border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-2xl bg-black" />
            <div>
              <h1 className="text-xl font-semibold leading-none">MechMoney</h1>
              <p className="text-[11px] text-gray-500 -mt-0.5">Engineering study tools × investing calculators</p>
            </div>
          </div>
          <nav className="flex gap-2 text-sm">
            {[
              { id: "engineering", label: "Engineering Tools" },
              { id: "finance", label: "Finance Calculators" },
              { id: "notes", label: "Cheat Sheets & Notes" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`px-3 py-2 rounded-xl border ${
                  activeTab === t.id ? "bg-black text-white border-black" : "bg-white hover:bg-gray-50"
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Hero */}
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="bg-white border border-gray-200 rounded-3xl p-6 md:p-10 shadow-sm">
          <div className="grid md:grid-cols-5 gap-6 items-center">
            <div className="md:col-span-3">
              <h2 className="text-3xl md:text-4xl font-semibold leading-tight">Study smarter. Invest smarter.</h2>
              <p className="text-gray-600 mt-2">
                A focused hub for Thai university students: crisp engineering calculators, concise cheat sheets,
                and money tools that make compounding intuitive.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Pill>Thai/EN bilingual</Pill>
                <Pill>Mobile‑first</Pill>
                <Pill>No fluff</Pill>
              </div>
            </div>
            <div className="md:col-span-2">
              <div className="rounded-2xl border border-gray-200 p-4 bg-gray-50">
                <div className="text-sm text-gray-600">Quick calc: If you invest 200,000 THB and DCA 3,000 THB/mo at 12% for 10y →</div>
                <div className="text-2xl font-semibold mt-2">≈ ฿{
                  fmt(200000 * Math.pow(1 + 0.12 / 12, 12 * 10) + 3000 * ((Math.pow(1 + 0.12 / 12, 12 * 10) - 1) / (0.12 / 12)))
                } </div>
                <div className="text-xs text-gray-500 mt-1">(Illustrative only)</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      {activeTab === "engineering" && (
        <>
          <Section title="Engineering Tools" subtitle="Lightweight, exam‑friendly, opinionated." id="eng">
            <HeatCalc />
            <EfficiencyCalc />
            <UnitQuickies />
          </Section>
        </>
      )}
      {activeTab === "finance" && (
        <>
          <Section title="Finance Calculators" subtitle="Focus on what matters: contributions, time, and realistic expectations." id="fin">
            <FutureValueCalculator />
            <CAGRCalculator />
            <DcaBreakevenCalculator />
          </Section>
        </>
      )}
      {activeTab === "notes" && (
        <>
          <Section title="Cheat Sheets & Notes" subtitle="Short, dense, and exam‑useful. Add 1–2 per week." id="notes">
            <div className="grid md:grid-cols-2 gap-6">
              {sampleCheats.map((c, i) => (
                <CheatSheet key={i} title={c.title} points={c.points} />
              ))}
            </div>
            <NewsletterCard />
          </Section>
        </>
      )}

      <footer className="max-w-6xl mx-auto px-4 py-10 text-sm text-gray-500">
        <div className="border-t pt-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="font-medium text-gray-700">Disclaimer</div>
            <p>
              For education only. Not financial advice. Investing involves risk, including loss of principal. Calculators are
              simplified and may not include fees, taxes, or slippage.
            </p>
          </div>
          <div className="text-xs">
            © {new Date().getFullYear()} MechMoney. <span className="text-gray-400">Built fast for students in Thailand.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
