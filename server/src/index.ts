import cors from "cors";
import express from "express";
import type { SuspensionInput } from "@ktm-suspensions/shared";
import { computeSuspension, getRefTableRows } from "@ktm-suspensions/shared";

const PORT = Number(process.env.PORT) || 3001;

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "ktm-suspensions-api" });
});

app.get("/api/reference", (_req, res) => {
  res.json(getRefTableRows());
});

app.post("/api/calculate", (req, res) => {
  const body = req.body as Partial<SuspensionInput>;
  if (body == null || typeof body !== "object") {
    res.status(400).json({ error: "Expected JSON body" });
    return;
  }
  const input: SuspensionInput = {
    modelId: String(body.modelId ?? "790"),
    useCase: String(body.useCase ?? "daily"),
    scenarioKey: String(body.scenarioKey ?? "solo"),
    riderKg: Number(body.riderKg),
    pillionKg: Number(body.pillionKg),
    luggageKg: Number(body.luggageKg),
  };
  try {
    const result = computeSuspension(input);
    res.json(result);
  } catch {
    res.status(400).json({ error: "Invalid input" });
  }
});

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
