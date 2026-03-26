// Client-side project store using localStorage
// Falls back gracefully on SSR

const KEYS = {
  b2c: "solarflow_b2c_projects",
  b2b: "solarflow_b2b_projects",
};

export function getStoredProjects(type) {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEYS[type]);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveProject(type, project) {
  if (typeof window === "undefined") return;
  const existing = getStoredProjects(type);
  localStorage.setItem(KEYS[type], JSON.stringify([...existing, project]));
}

export function generateB2CId() {
  const stored = getStoredProjects("b2c");
  const num = stored.length + 1;
  return `B2C-NEW-${String(num).padStart(3, "0")}`;
}

export function generateB2BId() {
  const stored = getStoredProjects("b2b");
  const num = stored.length + 1;
  return `B2B-NEW-${String(num).padStart(3, "0")}`;
}
