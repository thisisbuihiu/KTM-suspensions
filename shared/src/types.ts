export type ModelId = "200" | "390" | "790" | "890" | "890r" | "990";

export type UseCase = "daily" | "track";

export type ScenarioKey = "solo" | "solo_lug" | "pillion" | "full";

export interface AnchorRow {
  fc: number;
  fr: number;
  rc: number | null;
  rr: number;
  rp: string | number;
}

export interface ModelRows {
  comfort: AnchorRow;
  standard: AnchorRow;
  sport: AnchorRow;
  full: AnchorRow;
}

/** Documented adjustment ranges for `current/max` display (clicks CCW from full hard unless noted). */
export interface ModelClickLimits {
  /** Rear spring preload adjuster detents (KTM: “N clicks”, “10 different positions”). */
  rearPreloadPositions: number | null;
  /** 390 Duke rear ring: distinct extension positions on the adjuster. */
  rearPreloadRingPositions: number | null;
  /** Rear shock rebound: max clicks from full hard when stated in OM; otherwise null. */
  rearReboundClicksMax: number | null;
  rearCompressionClicksMax: number | null;
  forkCompressionClicksMax: number | null;
  forkReboundClicksMax: number | null;
}

export interface ModelDef {
  id: ModelId;
  label: string;
  manual: string;
  apex: boolean;
  /**
   * When true, the calculator may show fork compression/rebound as click counts from blended anchor rows.
   * When false (e.g. 790 Duke stock WP APEX 3043 in OM 3214948en), the owner manual does not document
   * rider-facing fork damping clickers — only service items such as oil volume and preload spacer setup.
   */
  stockFrontForkClickDamping: boolean;
  /** Optional published limits for `n/max` formatting; null fields mean total range not taken from OM here. */
  clickLimits: ModelClickLimits;
  rows: ModelRows;
  notes: string;
}

export interface ScenarioPreset {
  p: number;
  l: number;
  label: string;
}

/** Raw input from forms or JSON; validated in `normalizeInput` / `resolveModelId`. */
export interface SuspensionInput {
  modelId: string;
  useCase: string;
  scenarioKey: string;
  riderKg: number;
  pillionKg: number;
  luggageKg: number;
}

export interface BlendedRow {
  fc: number;
  fr: number;
  rc: number | null;
  rr: number;
  rp: string | number | null;
}

export interface SuspensionResult {
  modelLabel: string;
  useLabel: string;
  scenarioLabel: string;
  totalLoadKg: number;
  riderDisplayKg: number;
  pillionDisplayKg: number;
  luggageDisplayKg: number;
  rearPreload: string;
  rearCompression: string;
  rearRebound: string;
  frontPreload: string;
  frontCompression: string;
  frontRebound: string;
}

export interface RefTableRow {
  modelLabel: string;
  fc: string | number;
  fr: string | number;
  rc: string;
  rr: string;
  rp: string;
  notes: string;
}
