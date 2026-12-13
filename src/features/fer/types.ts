export const FER_MODEL_NAME = "emotions_rafdb" as const;

// Stable LMS vocabulary. RAF-DB maps Angry/Happy/Sad and always sets Contempt to 0.
export const EMOTIONS = [
  "Anger", "Contempt", "Disgust", "Fear", "Happiness", "Neutral", "Sadness", "Surprise",
] as const;

export type Emotion = (typeof EMOTIONS)[number];

type PredictionMetadata = {
  schema_version: 1;
  timestamp: string;
  latency_ms: number;
  face_count: number;
  // Preserve the identifier on historical samples; live responses require FER_MODEL_NAME.
  model: typeof FER_MODEL_NAME | "enet_b0_8_best_vgaf";
  detector: "haar" | "mediapipe";
};

export type FERPrediction = PredictionMetadata & (
  | {
      status: "ok";
      face_detected: true;
      emotion: Emotion;
      confidence: number;
      probabilities: Record<Emotion, number>;
    }
  | {
      status: "no_face";
      face_detected: false;
      emotion: null;
      confidence: null;
      probabilities: null;
    }
  | {
      status: "invalid_prediction";
      face_detected: true;
      emotion: null;
      confidence: null;
      probabilities: null;
    }
);

// Browser monotonic capture time shares performance.now() with the AUI clock.
export type FERSample = {
  sessionId: string;
  courseId: string;
  materialId: string;
  sequence: number;
  capturedAt: string;
  capturedAtMonotonicMs: number;
  receivedAt: string;
  prediction: FERPrediction;
};

export type FERSnapshot = {
  status: "inactive" | "starting" | "active" | "error";
  sample: FERSample | null;
  error: string | null;
};
