import type { ModelClickLimits, ModelDef, ModelId, ModelRows } from "./types.js";

/** 990 OM §12.2 / §23.8: rear preload “10 different positions”. Damping totals often not spelled out in OM excerpts — null. */
const CLICK_990: ModelClickLimits = {
  rearPreloadPositions: 10,
  rearPreloadRingPositions: null,
  rearReboundClicksMax: null,
  rearCompressionClicksMax: null,
  forkCompressionClicksMax: null,
  forkReboundClicksMax: null,
};

/** 390 OM: rear ring “10 different positions”. Fork guideline clicks in §22.7; total click range not in excerpt — null. */
const CLICK_390: ModelClickLimits = {
  rearPreloadPositions: null,
  rearPreloadRingPositions: 10,
  rearReboundClicksMax: null,
  rearCompressionClicksMax: null,
  forkCompressionClicksMax: null,
  forkReboundClicksMax: null,
};

/** 790 family OMs: rear preload 10 positions (e.g. §12.2). Rebound total range not confirmed in excerpts used here — null. */
const CLICK_790: ModelClickLimits = {
  rearPreloadPositions: 10,
  rearPreloadRingPositions: null,
  rearReboundClicksMax: null,
  rearCompressionClicksMax: null,
  forkCompressionClicksMax: null,
  forkReboundClicksMax: null,
};

/** No reliable published max detents in the historical references for this tool — null (show “from hard stop” only). */
const CLICK_200: ModelClickLimits = {
  rearPreloadPositions: null,
  rearPreloadRingPositions: null,
  rearReboundClicksMax: null,
  rearCompressionClicksMax: null,
  forkCompressionClicksMax: null,
  forkReboundClicksMax: null,
};

/** KTM 990 Duke 2024 — Owner's Manual 3214936en — Technical specifications & tuning guidelines */
export const ROW_990: ModelRows = {
  comfort: { fc: 4, fr: 4, rc: null, rr: 4, rp: 3 },
  standard: { fc: 3, fr: 3, rc: null, rr: 3, rp: 3 },
  sport: { fc: 1, fr: 2, rc: null, rr: 2, rp: 4 },
  full: { fc: 3, fr: 3, rc: null, rr: 2, rp: 6 },
};

/** KTM 390 Duke 2024 — Owner's Manual 3214960en — Fork clicks; rear rebound not tabulated → mirror fork rebound */
export const ROW_390: ModelRows = {
  comfort: { fc: 5, fr: 4, rc: null, rr: 4, rp: "≈12 mm ring" },
  standard: { fc: 3, fr: 3, rc: null, rr: 3, rp: "11 mm ring" },
  sport: { fc: 2, fr: 2, rc: null, rr: 2, rp: "≈10 mm ring" },
  full: { fc: 3, fr: 3, rc: null, rr: 3, rp: "≈13 mm ring" },
};

/**
 * KTM 790 Duke — OM 3214948en: rear spring preload Standard 5 clicks (10 positions) is documented.
 * Fork (WP APEX 3043): manual lists oil volume & preload-spacer-related data only — no rider fork damping click table.
 * `fc` / `fr` anchor values are kept only so the blend pipeline stays numeric; they are not shown for the 790 when
 * `stockFrontForkClickDamping` is false. Rear `rr` / `rp` rows remain an approximate payload blend (verify shock insert).
 */
export const ROW_790: ModelRows = {
  comfort: { fc: 0, fr: 0, rc: null, rr: 4, rp: 4 },
  standard: { fc: 0, fr: 0, rc: null, rr: 3, rp: 5 },
  sport: { fc: 0, fr: 0, rc: null, rr: 2, rp: 6 },
  full: { fc: 0, fr: 0, rc: null, rr: 2, rp: 8 },
};

/** 200 Duke older manuals: rear preload Standard 3 / Full 6 clicks; fork open — use 390-like damping one step softer */
export const ROW_200: ModelRows = {
  comfort: { fc: 6, fr: 5, rc: null, rr: 5, rp: 3 },
  standard: { fc: 4, fr: 4, rc: null, rr: 4, rp: 3 },
  sport: { fc: 3, fr: 3, rc: null, rr: 3, rp: 4 },
  full: { fc: 4, fr: 4, rc: null, rr: 4, rp: 6 },
};

/** 890 / 890 R: WP APEX — published row set aligned to 990 Duke 2024 table (verify your manual). */
export const ROW_890: ModelRows = structuredClone(ROW_990);

export const MODELS: Record<ModelId, ModelDef> = {
  "990": {
    id: "990",
    label: "KTM 990 Duke",
    manual: "KTM 990 Duke (2024) OM 3214936en — full fork & shock click table",
    apex: true,
    stockFrontForkClickDamping: true,
    clickLimits: CLICK_990,
    rows: ROW_990,
    notes:
      "Fork/shock guideline clicks per OM §12 / §23.7–23.8. Rear HS/L compression not a single published click row on this model. Rear preload: 10 positions.",
  },
  "890": {
    id: "890",
    label: "KTM 890 Duke",
    manual: "Aligned to 990 Duke 2024 WP APEX published chart — confirm 890 OM",
    apex: true,
    stockFrontForkClickDamping: true,
    clickLimits: CLICK_990,
    rows: ROW_890,
    notes: "Chart values mirror 990 Duke 2024 WP APEX table used by this tool; confirm fork/shock part numbers and click tables for your 890 year/market.",
  },
  "890r": {
    id: "890r",
    label: "KTM 890 Duke R",
    manual: "Aligned to 990 Duke 2024 WP APEX published chart — confirm 890 R OM",
    apex: true,
    stockFrontForkClickDamping: true,
    clickLimits: CLICK_990,
    rows: ROW_890,
    notes: "Chart values mirror 990 Duke 2024 WP APEX table used by this tool; confirm for your 890 Duke R year/market.",
  },
  "790": {
    id: "790",
    label: "KTM 790 Duke",
    manual:
      "Rear spring preload Standard 5 clicks (OM 3214948en §12.1 / §23.8); fork §23.7 — no fork damping click table",
    apex: true,
    stockFrontForkClickDamping: false,
    clickLimits: CLICK_790,
    rows: ROW_790,
    notes:
      "Stock WP APEX 3043 fork: OM documents oil volume & preload-spacer-related data — not external fork compression/rebound click adjusters. Rear shock preload 5 clicks standard is documented; other rear damping figures are best-effort payload blend — confirm WP insert / dealer.",
  },
  "390": {
    id: "390",
    label: "KTM 390 Duke",
    manual: "KTM 390 Duke (2024) OM 3214960en — fork clicks; rear preload as ring extension (mm)",
    apex: false,
    stockFrontForkClickDamping: true,
    clickLimits: CLICK_390,
    rows: ROW_390,
    notes:
      "Rear spring preload in manual as 11 mm standard (ring), 10 positions on adjuster. Rear rebound not tabulated separately — this tool mirrors fork rebound for the rear display.",
  },
  "200": {
    id: "200",
    label: "KTM 200 Duke",
    manual: "Historical OM — rear preload 3 / 6 clicks; fork not from a published click chart",
    apex: false,
    stockFrontForkClickDamping: false,
    clickLimits: CLICK_200,
    rows: ROW_200,
    notes:
      "Older OMs documented rear spring preload clicks; fork external click damping is not taken from a verified Duke 200 factory chart here — verify your year’s manual or a suspension tech.",
  },
};

export const REF_TABLE_ORDER: ModelId[] = ["200", "390", "790", "890", "890r", "990"];

export function isModelId(value: string): value is ModelId {
  return value in MODELS;
}
