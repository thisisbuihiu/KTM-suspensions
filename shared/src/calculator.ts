import type {
  AnchorRow,
  BlendedRow,
  ModelDef,
  ModelId,
  ModelRows,
  RefTableRow,
  ScenarioKey,
  SuspensionInput,
  SuspensionResult,
} from "./types.js";
import { MODELS, REF_TABLE_ORDER } from "./models.js";

export const scenarioPreset: Record<
  ScenarioKey,
  { p: number; l: number; label: string }
> = {
  solo: { p: 0, l: 0, label: "Solo rider only" },
  solo_lug: { p: 0, l: 12, label: "Solo + luggage / top box" },
  pillion: { p: 65, l: 0, label: "Rider + pillion" },
  full: { p: 65, l: 15, label: "Rider + pillion + luggage" },
};

export function clamp(n: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, n));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

function lerpRow(a: AnchorRow, b: AnchorRow, t: number, allowRc: boolean): BlendedRow {
  const tt = smoothstep(t);
  const num = (x: number, y: number) => Math.round(lerp(x, y, tt));
  return {
    fc: num(a.fc, b.fc),
    fr: num(a.fr, b.fr),
    rc: allowRc && a.rc != null && b.rc != null ? num(a.rc, b.rc) : null,
    rr: num(a.rr, b.rr),
    rp: typeof a.rp === "number" && typeof b.rp === "number" ? num(a.rp, b.rp) : null,
  };
}

/** Blend four anchor rows by synthetic load position 0–1 along comfort→full */
export function blendFourRows(rows: ModelRows, tLoad: number, useTrack: boolean): BlendedRow {
  const t = clamp(tLoad, 0, 1);
  const bias = useTrack ? 0.22 : -0.12;
  const te = clamp(t + bias, 0, 1);
  if (te < 1 / 3) {
    return lerpRow(rows.comfort, rows.standard, te * 3, false);
  }
  if (te < 2 / 3) {
    return lerpRow(rows.standard, rows.sport, (te - 1 / 3) * 3, false);
  }
  return lerpRow(rows.sport, rows.full, (te - 2 / 3) * 3, false);
}

export function totalLoadKg(
  rider: number,
  pillion: number,
  luggage: number,
  scenarioKey: ScenarioKey,
): number {
  const pr = scenarioPreset[scenarioKey] ?? scenarioPreset.solo;
  const p = Math.max(pillion, pr.p);
  const l = Math.max(luggage, pr.l);
  return rider + p + l;
}

export function loadT(total: number, modelId: ModelId): number {
  const soft = modelId === "200" ? 58 : 62;
  const hard = modelId === "200" ? 100 : 115;
  return clamp((total - soft) / (hard - soft), 0, 1);
}

/** KTM procedure: full hard = clockwise to last perceptible click; guideline = turns CCW from there. */
export function formatClickFromHard(n: number, max: number | null): string {
  if (max != null && max > 0) return `${n}/${max}`;
  return `${n} (from hard stop)`;
}

export function formatRearPreload(
  modelId: ModelId,
  row: BlendedRow,
  totalKg: number,
  limits: ModelDef["clickLimits"],
): string {
  if (modelId === "390") {
    const base = 11;
    const mm = clamp(base + (totalKg - 80) * 0.07, 9, 15);
    const ringMax = limits.rearPreloadRingPositions;
    const ringNote =
      ringMax != null ? ` · adjuster ring has ${ringMax} positions (OM)` : "";
    return `≈ ${mm.toFixed(1)} mm ring (std 11 mm @ ~80 kg rider)${ringNote}`;
  }
  if (typeof row.rp === "number") {
    return formatClickFromHard(row.rp, limits.rearPreloadPositions);
  }
  if (row.rp != null) {
    return String(row.rp);
  }
  return "—";
}

export function formatFrontPreload(modelDef: ModelDef): string {
  if (!modelDef.stockFrontForkClickDamping) {
    if (modelDef.id === "790") {
      return "OM §23.7 — spacer / internal preload (not fork-cap ring). Check sag with dealer.";
    }
    if (modelDef.id === "200") {
      return "Fork spring / spacer setup per your model year’s manual (no fork click chart in this tool).";
    }
    return "Check owner manual for fork spring & damping service limits.";
  }
  if (modelDef.apex) {
    return "Sag-based — manual / dealer baseline (no front preload click row on 990 chart)";
  }
  return "Sag-based — open cartridge; set per manual spring line";
}

export function formatFrontForkCompression(modelDef: ModelDef, row: BlendedRow): string {
  if (!modelDef.stockFrontForkClickDamping) {
    if (modelDef.id === "790") {
      return "— No external compression (OM 3214948en §23.7, WP APEX 3043). Workshop for damping.";
    }
    if (modelDef.id === "200") {
      return "— No verified external fork click damping table in the historical OMs used here. Verify OM / tuner.";
    }
    return "— External fork damping clicks not documented for this model in this tool.";
  }
  return formatClickFromHard(row.fc, modelDef.clickLimits.forkCompressionClicksMax);
}

export function formatFrontForkRebound(modelDef: ModelDef, row: BlendedRow): string {
  if (!modelDef.stockFrontForkClickDamping) {
    if (modelDef.id === "790") {
      return "— No external rebound (§23.7). Workshop for damping.";
    }
    if (modelDef.id === "200") {
      return "— No verified external fork click damping table in the historical OMs used here. Verify OM / tuner.";
    }
    return "— External fork damping clicks not documented for this model in this tool.";
  }
  return formatClickFromHard(row.fr, modelDef.clickLimits.forkReboundClicksMax);
}

export function formatComp(rc: number | null, rearCompressionMax: number | null): string {
  if (rc != null) return `${formatClickFromHard(rc, rearCompressionMax)} · rear`;
  return "— Not in chart — sag / tuner";
}

export function formatRearRebound(modelId: ModelId, model: ModelDef, row: BlendedRow): string {
  const base = formatClickFromHard(row.rr, model.clickLimits.rearReboundClicksMax);
  if (modelId === "390") {
    return `${base} · same count as fork rebound (rear not tabulated)`;
  }
  return base;
}

export interface NormalizedSuspensionInput {
  modelId: ModelId;
  useCase: "daily" | "track";
  scenarioKey: ScenarioKey;
  riderKg: number;
  pillionKg: number;
  luggageKg: number;
}

const DEFAULT_MODEL: ModelId = "790";

export function resolveModelId(value: string): ModelId {
  return value in MODELS ? (value as ModelId) : DEFAULT_MODEL;
}

export function normalizeInput(input: SuspensionInput): NormalizedSuspensionInput {
  const scenarioKey: ScenarioKey =
    input.scenarioKey in scenarioPreset ? (input.scenarioKey as ScenarioKey) : "solo";
  const modelId = resolveModelId(input.modelId);
  return {
    modelId,
    useCase: input.useCase === "track" ? "track" : "daily",
    scenarioKey,
    riderKg: clamp(Number(input.riderKg) || 0, 40, 140),
    pillionKg: clamp(Number(input.pillionKg) || 0, 0, 120),
    luggageKg: clamp(Number(input.luggageKg) || 0, 0, 80),
  };
}

export function computeSuspension(raw: SuspensionInput): SuspensionResult {
  const input = normalizeInput(raw);
  const modelId = input.modelId;
  const model = MODELS[modelId];
  const pr = scenarioPreset[input.scenarioKey] ?? scenarioPreset.solo;
  const rider = input.riderKg;
  const pillion = input.pillionKg;
  const luggage = input.luggageKg;
  const total = totalLoadKg(rider, pillion, luggage, input.scenarioKey);
  const tL = loadT(total, modelId);
  const row = blendFourRows(model.rows, tL, input.useCase === "track");

  return {
    modelLabel: model.label,
    useLabel: input.useCase === "track" ? "Track / fast road" : "Daily / street",
    scenarioLabel: pr.label,
    totalLoadKg: total,
    riderDisplayKg: rider,
    pillionDisplayKg: Math.max(pillion, pr.p),
    luggageDisplayKg: Math.max(luggage, pr.l),
    rearPreload: formatRearPreload(modelId, row, total, model.clickLimits),
    rearCompression: formatComp(row.rc, model.clickLimits.rearCompressionClicksMax),
    rearRebound: formatRearRebound(modelId, model, row),
    frontPreload: formatFrontPreload(model),
    frontCompression: formatFrontForkCompression(model, row),
    frontRebound: formatFrontForkRebound(model, row),
  };
}

export function getRefTableRows(): RefTableRow[] {
  return REF_TABLE_ORDER.map((id) => {
    const m = MODELS[id];
    const r = m.rows.standard;
    const L = m.clickLimits;
    const rp =
      typeof r.rp === "number" && L.rearPreloadPositions != null
        ? formatClickFromHard(r.rp, L.rearPreloadPositions)
        : typeof r.rp === "number"
          ? formatClickFromHard(r.rp, null)
          : String(r.rp);
    const fc = m.stockFrontForkClickDamping
      ? formatClickFromHard(r.fc, L.forkCompressionClicksMax)
      : "—";
    const fr = m.stockFrontForkClickDamping
      ? formatClickFromHard(r.fr, L.forkReboundClicksMax)
      : "—";
    return {
      modelLabel: m.label,
      fc,
      fr,
      rc: r.rc != null ? formatClickFromHard(r.rc, L.rearCompressionClicksMax) + " · rear" : "—",
      rr: formatClickFromHard(r.rr, L.rearReboundClicksMax),
      rp,
      notes: m.notes,
    };
  });
}

export function useCaseLabel(use: string): string {
  return use === "track" ? "Track / fast road" : "Daily / street";
}

/** Labels for the factory-range chip (MFZ-style “range used” indicator). */
export function getLoadRangeMeta(
  modelId: ModelId,
  totalKg: number,
): { rangeLabel: string; heavy: boolean } {
  const soft = modelId === "200" ? 58 : 62;
  const hard = modelId === "200" ? 100 : 115;
  if (totalKg > hard) {
    return { rangeLabel: "Above factory load chart", heavy: true };
  }
  if (totalKg < soft) {
    return { rangeLabel: "Light / low-load base", heavy: false };
  }
  return { rangeLabel: "Factory interpolation", heavy: false };
}
