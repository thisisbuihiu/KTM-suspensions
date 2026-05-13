import { useMemo, useState } from "react";
import {
  computeSuspension,
  getLoadRangeMeta,
  getRefTableRows,
  MODELS,
  REF_TABLE_ORDER,
} from "@ktm-suspensions/shared";
import type { ModelId } from "@ktm-suspensions/shared";

const SCENARIO_BUTTONS = [
  { key: "solo" as const, title: "Solo", sub: "Rider only" },
  { key: "solo_lug" as const, title: "Solo + luggage", sub: "Rider + bags / boxes" },
  { key: "pillion" as const, title: "Rider + pillion", sub: "Two persons" },
  { key: "full" as const, title: "Rider + pillion + luggage", sub: "Two persons + bags / boxes" },
];

const COUNT_DIRECTION_DEFAULT =
  "Turn clockwise to the hard stop (last perceptible click), then count counterclockwise — softer is more turns out.";

function buildCopyText(params: {
  modelLabel: string;
  scenarioTitle: string;
  totalKg: number;
  rangeLabel: string;
  result: ReturnType<typeof computeSuspension>;
}): string {
  const { modelLabel, scenarioTitle, totalKg, rangeLabel, result } = params;
  return [
    "KTM Duke Suspension Calculator (UI after MFZstudio CFMOTO layout)",
    `Model: ${modelLabel}`,
    `Scenario: ${scenarioTitle}`,
    `Total load: ${totalKg} kg`,
    `Factory range used: ${rangeLabel}`,
    "",
    "Rear shock:",
    `- Spring preload: ${result.rearPreload}`,
    `- Compression: ${result.rearCompression}`,
    `- Rebound: ${result.rearRebound}`,
    "",
    "Front shock:",
    `- Spring preload: ${result.frontPreload}`,
    `- Compression: ${result.frontCompression}`,
    `- Rebound: ${result.frontRebound}`,
    "",
    "Notes:",
    result.modelLabel.startsWith("KTM 790")
      ? "790 Duke: no rider fork compression/rebound clickers in OM 3214948en §23.7 (WP APEX 3043)."
      : result.modelLabel.startsWith("KTM 200")
        ? "200 Duke: fork click damping not shown — verify your owner manual; rear preload uses historical anchors only."
        : "Factory-based starting point only.",
    "",
    "—",
    "Layout reference: https://www.mfzstudio.com/cfmoto/",
  ].join("\n");
}

export default function App() {
  const [modelId, setModelId] = useState<ModelId>("790");
  const [useCase, setUseCase] = useState<"daily" | "track">("daily");
  const [scenario, setScenario] = useState<(typeof SCENARIO_BUTTONS)[number]["key"]>("solo");
  const [rider, setRider] = useState(78);
  const [pillion, setPillion] = useState(0);
  const [luggage, setLuggage] = useState(0);
  const [copyLabel, setCopyLabel] = useState("📋 Copy Result");

  const showPillion = scenario !== "solo" && scenario !== "solo_lug";
  const showLuggage = scenario !== "solo" && scenario !== "pillion";

  const result = useMemo(
    () =>
      computeSuspension({
        modelId,
        useCase,
        scenarioKey: scenario,
        riderKg: rider,
        pillionKg: pillion,
        luggageKg: luggage,
      }),
    [modelId, useCase, scenario, rider, pillion, luggage],
  );

  const { rangeLabel, heavy } = useMemo(
    () => getLoadRangeMeta(modelId, result.totalLoadKg),
    [modelId, result.totalLoadKg],
  );

  const refRows = useMemo(() => getRefTableRows(), []);

  const scenarioTitle = SCENARIO_BUTTONS.find((s) => s.key === scenario)!.title;

  const warningBase =
    "Factory-based starting point only. Adjust by sag, test ride and preference.";
  const warning790 =
    modelId === "790"
      ? " 790 fork: no external compression/rebound clickers (OM 3214948en §23.7, WP APEX 3043)."
      : "";
  const warning200 =
    modelId === "200"
      ? " 200 Duke: fork damping clicks are not taken from a verified factory chart in this tool — verify your manual."
      : "";
  const warningNote = heavy
    ? "Above factory load chart. Use the maximum factory starting point and check sag/spring rate with a professional."
    : warningBase + warning790 + warning200;

  const countDirectionText = COUNT_DIRECTION_DEFAULT;

  const calculationMini =
    modelId === "790"
      ? "790 rear preload is documented in the owner manual; fork damping is workshop-only on stock hardware. Other models blend Comfort / Standard / Sport / Full anchors where published."
      : modelId === "200"
        ? "200: rear preload from historical OM anchors; fork external click damping is not shown (verify your manual)."
        : "Duke models blend the four factory anchor rows (Comfort / Standard / Sport / Full payload) using total load and primary use (daily vs track).";

  async function handleCopy() {
    const text = buildCopyText({
      modelLabel: result.modelLabel,
      scenarioTitle,
      totalKg: Math.round(result.totalLoadKg),
      rangeLabel,
      result,
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopyLabel("✓ Copied");
      setTimeout(() => setCopyLabel("📋 Copy Result"), 1600);
    } catch {
      window.alert("Could not copy — select text manually.");
    }
  }

  return (
    <main className="mfz-suspension-wrap" id="ktm-duke-suspension-calculator">
      <section className="mfz-hero">
        <div className="mfz-kicker">🏍️ Factory chart based • Duke family</div>
        <h1>KTM Duke Suspension Calculator</h1>
        <p>
          Calculate estimated suspension starting settings for KTM Duke 200, 390, 790, 890, 890&nbsp;R and 990 based on
          factory suspension chart data from KTM owner manuals (where published) and your real riding load.
        </p>
        <div className="mfz-hero-actions">
          <button className="mfz-btn mfz-btn-soft" type="button" onClick={() => window.print()}>
            🖨️ Print Result
          </button>
          <button className="mfz-btn mfz-btn-soft" type="button" onClick={() => void handleCopy()}>
            {copyLabel}
          </button>
        </div>
      </section>

      <section className="mfz-grid">
        <div className="mfz-panel">
          <div className="mfz-panel-head">
            <h2>1) Enter your setup</h2>
            <span className="mfz-chip">kg only</span>
          </div>
          <div className="mfz-panel-body">
            <div className="mfz-form-grid">
              <div className="mfz-field">
                <label htmlFor="model">Motorcycle model</label>
                <select
                  id="model"
                  value={modelId}
                  onChange={(e) => setModelId(e.target.value as ModelId)}
                >
                  {REF_TABLE_ORDER.map((id) => (
                    <option key={id} value={id}>
                      {MODELS[id].label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mfz-field">
                <label htmlFor="useCase">Primary use</label>
                <select id="useCase" value={useCase} onChange={(e) => setUseCase(e.target.value as "daily" | "track")}>
                  <option value="daily">Daily / street</option>
                  <option value="track">Track / fast road</option>
                </select>
              </div>
            </div>

            <div className="mfz-scenarios" role="group" aria-label="Riding scenario">
              {SCENARIO_BUTTONS.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  className={`mfz-scenario${scenario === s.key ? " is-active" : ""}`}
                  data-mode={s.key}
                  onClick={() => setScenario(s.key)}
                >
                  <strong>{s.title}</strong>
                  <span>{s.sub}</span>
                </button>
              ))}
            </div>

            <div className="mfz-form-grid" style={{ marginTop: 16 }}>
              <div className="mfz-field">
                <label htmlFor="riderKg">Rider weight kg</label>
                <input
                  id="riderKg"
                  type="number"
                  inputMode="decimal"
                  min={40}
                  max={140}
                  step={1}
                  value={rider}
                  onChange={(e) => setRider(Number(e.target.value))}
                />
              </div>
              <div className={`mfz-field${showPillion ? "" : " mfz-hidden"}`}>
                <label htmlFor="pillionKg">Pillion weight kg</label>
                <input
                  id="pillionKg"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={120}
                  step={1}
                  value={pillion}
                  onChange={(e) => setPillion(Number(e.target.value))}
                />
              </div>
              <div className={`mfz-field${showLuggage ? "" : " mfz-hidden"}`}>
                <label htmlFor="luggageKg">Luggage / boxes kg</label>
                <input
                  id="luggageKg"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={80}
                  step={1}
                  value={luggage}
                  onChange={(e) => setLuggage(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="mfz-guide">
              <div className="mfz-mini">
                <strong>Count direction</strong>
                <span>{countDirectionText}</span>
              </div>
              <div className="mfz-mini">
                <strong>Calculation</strong>
                {calculationMini}
              </div>
              <div className="mfz-mini">
                <strong>Fine tune</strong>
                If bouncy, add +1 rebound. If harsh, reduce -1 compression. If rear sits low, add rear preload.
              </div>
            </div>
          </div>
        </div>

        <aside className="mfz-panel">
          <div className="mfz-panel-head">
            <h3>2) Recommended starting point</h3>
            <span className="mfz-chip">{rangeLabel}</span>
          </div>
          <div className="mfz-panel-body mfz-result-main">
            <div className="mfz-total-card">
              <div className="mfz-total-label">Total load</div>
              <div className="mfz-total-value">
                <span>{Math.round(result.totalLoadKg)}</span> <small>kg</small>
              </div>
              <div style={{ color: "var(--mfz-muted)", marginTop: 8, fontSize: 13 }}>
                {result.modelLabel} • {scenarioTitle}
              </div>
            </div>

            <div className="mfz-result-cards">
              <div className="mfz-result-card">
                <h4>
                  Rear shock <span className="mfz-chip">Main</span>
                </h4>
                <div className="mfz-setting-row">
                  <span>Spring preload</span>
                  <b>{result.rearPreload}</b>
                </div>
                <div className="mfz-setting-row">
                  <span>Compression</span>
                  <b>{result.rearCompression}</b>
                </div>
                <div className="mfz-setting-row">
                  <span>Rebound</span>
                  <b>{result.rearRebound}</b>
                </div>
              </div>
              <div className="mfz-result-card">
                <h4>
                  Front shock <span className="mfz-chip">Auxiliary</span>
                </h4>
                <div className="mfz-setting-row">
                  <span>Spring preload</span>
                  <b>{result.frontPreload}</b>
                </div>
                <div className="mfz-setting-row">
                  <span>Compression</span>
                  <b>{result.frontCompression}</b>
                </div>
                <div className="mfz-setting-row">
                  <span>Rebound</span>
                  <b>{result.frontRebound}</b>
                </div>
              </div>
            </div>

            <div
              className={`mfz-note${
                heavy || warningNote.toLowerCase().includes("warning") ? " mfz-note-red" : ""
              }`}
            >
              {warningNote}
            </div>
          </div>
        </aside>
      </section>

      <details className="mfz-details">
        <summary>Factory reference data used by this calculator</summary>
        <div className="mfz-details-inner">
          <p style={{ color: "var(--mfz-muted)", lineHeight: 1.55, marginTop: 0 }}>
            These are indicative anchor values (Standard row) used for blending. KTM manuals differ by model year —
            always verify against your owner manual.
          </p>
          <div className="mfz-table-wrap">
            <table className="mfz-table">
              <thead>
                <tr>
                  <th>Model</th>
                  <th>Base kg</th>
                  <th>Condition</th>
                  <th>Rear preload</th>
                  <th>Rear comp.</th>
                  <th>Rear rebound</th>
                  <th>Front preload</th>
                  <th>Front comp.</th>
                  <th>Front rebound</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                {refRows.map((row) => (
                  <tr key={row.modelLabel}>
                    <td>
                      <b>{row.modelLabel}</b>
                    </td>
                    <td>—</td>
                    <td>Standard row</td>
                    <td>{row.rp}</td>
                    <td>{row.rc}</td>
                    <td>{row.rr}</td>
                    <td>—</td>
                    <td>{row.fc}</td>
                    <td>{row.fr}</td>
                    <td>{row.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </details>

      <section className="mfz-disclaimer">
        <strong>Disclaimer:</strong> This calculator uses published KTM owner manual suspension tables where available,
        and transparent interpolation for load and use case. Recommended settings are{" "}
        <em>estimated starting points only</em> and may not suit every rider, riding style, tyre setup, road surface,
        luggage load, pillion weight, or suspension wear. Always count adjustments from the stated starting position in
        the manual for your model year and market. Actual click ranges may differ by model year, region, suspension
        supplier, or previous owner setup. Perform a proper sag check, test ride safely, and consult a professional
        suspension technician if unsure. Use at your own risk.
        <br />
        <br />
        UI layout after <strong>MFZstudio</strong> —{" "}
        <a href="https://www.mfzstudio.com/cfmoto/" target="_blank" rel="noopener noreferrer" style={{ color: "#fff", fontWeight: 900 }}>
          www.mfzstudio.com/cfmoto/
        </a>
        . This tool is not an official KTM product and is not affiliated with KTM Sportmotorcycle AG.
      </section>

      <div className="mfz-footer">
        <span>
          KTM Duke calculator — UI after <strong>MFZstudio</strong>.
        </span>
      </div>

      <section className="mfz-print-sheet" aria-label="Printable A4 suspension result">
        <div className="mfz-print-header">
          <div>
            <h2 className="mfz-print-title">KTM Duke Suspension Setup</h2>
            <p className="mfz-print-subtitle">Factory chart based calculator • Recommended starting point only</p>
          </div>
          <div className="mfz-print-brand">
            <strong>KTM-suspensions</strong>
            mfzstudio.com layout
          </div>
        </div>

        <div className="mfz-print-grid mfz-print-no-break">
          <div className="mfz-print-box">
            <h3>Rider Setup</h3>
            <div className="mfz-print-box-body">
              <div className="mfz-print-line">
                <span className="mfz-print-label">Model</span>
                <span className="mfz-print-value">{result.modelLabel}</span>
              </div>
              <div className="mfz-print-line">
                <span className="mfz-print-label">Scenario</span>
                <span className="mfz-print-value">{scenarioTitle}</span>
              </div>
              <div className="mfz-print-line">
                <span className="mfz-print-label">Factory range</span>
                <span className="mfz-print-value">{rangeLabel}</span>
              </div>
              <div className="mfz-print-line">
                <span className="mfz-print-label">Total load</span>
                <span className="mfz-print-value">
                  <span className="mfz-print-total">{Math.round(result.totalLoadKg)} kg</span>
                </span>
              </div>
            </div>
          </div>

          <div className="mfz-print-box">
            <h3>Input Weight</h3>
            <div className="mfz-print-box-body">
              <div className="mfz-print-line">
                <span className="mfz-print-label">Rider</span>
                <span className="mfz-print-value">{result.riderDisplayKg} kg</span>
              </div>
              <div className="mfz-print-line">
                <span className="mfz-print-label">Pillion</span>
                <span className="mfz-print-value">{result.pillionDisplayKg} kg</span>
              </div>
              <div className="mfz-print-line">
                <span className="mfz-print-label">Luggage / boxes</span>
                <span className="mfz-print-value">{result.luggageDisplayKg} kg</span>
              </div>
              <div className="mfz-print-line">
                <span className="mfz-print-label">Primary use</span>
                <span className="mfz-print-value">{result.useLabel}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mfz-print-grid mfz-print-no-break">
          <div className="mfz-print-box">
            <h3>Rear Shock Absorber</h3>
            <div className="mfz-print-box-body">
              <div className="mfz-print-line">
                <span className="mfz-print-label">Spring preload</span>
                <span className="mfz-print-value">{result.rearPreload}</span>
              </div>
              <div className="mfz-print-line">
                <span className="mfz-print-label">Compression damping</span>
                <span className="mfz-print-value">{result.rearCompression}</span>
              </div>
              <div className="mfz-print-line">
                <span className="mfz-print-label">Rebound damping</span>
                <span className="mfz-print-value">{result.rearRebound}</span>
              </div>
            </div>
          </div>

          <div className="mfz-print-box">
            <h3>Front Shock Absorber</h3>
            <div className="mfz-print-box-body">
              <div className="mfz-print-line">
                <span className="mfz-print-label">Spring preload</span>
                <span className="mfz-print-value">{result.frontPreload}</span>
              </div>
              <div className="mfz-print-line">
                <span className="mfz-print-label">Compression damping</span>
                <span className="mfz-print-value">{result.frontCompression}</span>
              </div>
              <div className="mfz-print-line">
                <span className="mfz-print-label">Rebound damping</span>
                <span className="mfz-print-value">{result.frontRebound}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mfz-print-note">{warningNote}</div>

        <div className="mfz-print-count">
          <div className="mfz-print-mini">
            <strong>Count direction</strong>
            <span>{countDirectionText}</span>
          </div>
          <div className="mfz-print-mini">
            <strong>Fine tune</strong>
            If bouncy, add +1 rebound. If harsh, reduce -1 compression.
          </div>
          <div className="mfz-print-mini">
            <strong>Hardware variation</strong>
            If actual clicks differ, use nearest available click/position.
          </div>
          <div className="mfz-print-mini">
            <strong>Sag check</strong>
            If rear sits too low or front feels light, check sag and preload.
          </div>
        </div>

        <div className="mfz-print-disclaimer">
          <strong>Disclaimer:</strong> This calculator uses published KTM owner manual suspension tables where available,
          and transparent interpolation for load and use case. Recommended settings are estimated starting points only
          and may not suit every rider&apos;s preference, riding style, tyre setup, road condition, luggage load,
          pillion weight, or suspension wear condition. Always count the adjustment from the stated starting position in
          the relevant manual. Actual click/turn range may differ by model year, market, suspension supplier or
          previous owner setup. Where possible, perform a proper sag check, test ride safely, and consult a professional
          suspension technician if unsure. Use at your own risk. This calculator is not an official KTM product and is
          not affiliated with KTM Sportmotorcycle AG.
        </div>

        <div className="mfz-print-footer">
          <span>
            <strong>KTM-suspensions</strong> — UI after MFZstudio
          </span>
        </div>
      </section>
    </main>
  );
}
