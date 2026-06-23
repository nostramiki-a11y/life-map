const STORAGE_KEY = "lifemap.v1";

const defaultBirthNode = () => ({
  id: "birth",
  type: "birth",
  side: "center",
  title: "Birth",
  date: "",
  description: "",
  emotion: "joy",
  tags: [],
  photo: null,
  x: 0,
  y: 0,
});

export const loadState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        nodes: [defaultBirthNode()],
        viewport: { x: 0, y: 0, zoom: 1 },
        meta: { firstLaunch: true },
      };
    }
    const parsed = JSON.parse(raw);
    if (!parsed.nodes || !parsed.nodes.find((n) => n.id === "birth")) {
      parsed.nodes = [defaultBirthNode(), ...(parsed.nodes || [])];
    }
    parsed.viewport = parsed.viewport || { x: 0, y: 0, zoom: 1 };
    parsed.meta = parsed.meta || {};
    return parsed;
  } catch (e) {
    return {
      nodes: [defaultBirthNode()],
      viewport: { x: 0, y: 0, zoom: 1 },
      meta: { firstLaunch: true },
    };
  }
};

export const saveState = (state) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    // Storage quota exceeded or serialization failure — silently fail; UI continues to work in-memory.
  }
};

export const clearState = () => {
  localStorage.removeItem(STORAGE_KEY);
};

export const exportStateAsJSON = (state) => {
  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `lifemap-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const importStateFromJSON = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed || !Array.isArray(parsed.nodes)) {
          return reject(new Error("Invalid file format"));
        }
        if (!parsed.nodes.find((n) => n.id === "birth")) {
          parsed.nodes.unshift(defaultBirthNode());
        }
        parsed.viewport = parsed.viewport || { x: 0, y: 0, zoom: 1 };
        parsed.meta = parsed.meta || {};
        resolve(parsed);
      } catch (e) {
        reject(e);
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
