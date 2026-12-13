import { EMOTIONS, FER_MODEL_NAME, type Emotion, type FERPrediction } from "../fer/types";

export type SimulationLabel = Emotion | "no_face" | "invalid_prediction" | "error";
export function createSyntheticPrediction(label: SimulationLabel, confidence = 0.82): FERPrediction | null {
  if (label === "error") return null;
  // Legacy Contempt scenarios are synthetic AUI tests, never RAF-DB model output.
  const model = label === "Contempt" ? "enet_b0_8_best_vgaf" as const : FER_MODEL_NAME;
  const metadata = { schema_version: 1 as const, timestamp: new Date().toISOString(), latency_ms: 0,
    face_count: label === "no_face" ? 0 : 1, model, detector: "haar" as const };
  if (label === "no_face") return { ...metadata, status: "no_face", face_detected: false, emotion: null, confidence: null, probabilities: null };
  if (label === "invalid_prediction") return { ...metadata, status: "invalid_prediction", face_detected: true, emotion: null, confidence: null, probabilities: null };
  const probabilities = Object.fromEntries(EMOTIONS.map((emotion) => [emotion,
    emotion === label ? confidence : emotion === "Contempt" ? 0 : (1 - confidence) / (label === "Contempt" ? 7 : 6),
  ])) as Record<Emotion, number>;
  return { ...metadata, status: "ok", face_detected: true, emotion: label, confidence, probabilities };
}
