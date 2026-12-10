export const IDENTITY_DURATION = 10;

export const IDENTITY_PROMPTS = [
  {
    at: 0,
    title: "Look straight ahead",
    instruction: "Centre your face in the oval.",
    icon: "scan-outline",
  },
  {
    at: 3,
    title: "Slowly turn left",
    instruction: "Keep your face inside the oval.",
    icon: "arrow-back-outline",
  },
  {
    at: 6,
    title: "Slowly turn right",
    instruction: "Keep looking towards the camera.",
    icon: "arrow-forward-outline",
  },
  {
    at: 8.5,
    title: "Face the camera",
    instruction: "Hold still until the session finishes.",
    icon: "scan-outline",
  },
];

export const identityPrompt = (elapsed) =>
  IDENTITY_PROMPTS.filter((prompt) => elapsed >= prompt.at).at(-1) ||
  IDENTITY_PROMPTS[0];

export const completeIdentityCapture = (clip) =>
  typeof clip?.uri === "string" &&
  clip.uri.length > 0 &&
  clip.kind === "video" &&
  Number.isFinite(clip.duration) &&
  clip.duration >= 9.5 &&
  clip.duration <= 20;
