// Emotion / mood palette aligned with calm therapeutic theme
export const EMOTIONS = [
  { id: "joy", label: "Joy", color: "#D9A778", description: "Warm, uplifting" },
  { id: "peace", label: "Peace", color: "#A3B28F", description: "Steady, grounded" },
  { id: "growth", label: "Growth", color: "#B5C19E", description: "Becoming, learning" },
  { id: "sadness", label: "Sadness", color: "#8FB7C5", description: "Heavy, tender" },
  { id: "fear", label: "Fear", color: "#A49BAE", description: "Unsettled, anxious" },
  { id: "anger", label: "Anger", color: "#C58F8F", description: "Fiery, fierce" },
  { id: "neutral", label: "Reflective", color: "#C9C0AE", description: "Unlabeled" },
];

export const EMOTIONS_BY_ID = EMOTIONS.reduce((acc, e) => {
  acc[e.id] = e;
  return acc;
}, {});

export const getEmotionColor = (id) =>
  EMOTIONS_BY_ID[id]?.color || EMOTIONS_BY_ID.neutral.color;
