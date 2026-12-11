const KEY = "modis-ai.v1";
const defaults = () => ({ conversations: [], currentId: null, memories: [], tasks: [], settings: { wakePhrase: "Hola, MODIS", wakeEngine: "manual", speakReplies: false, remoteEndpoint: "", remoteModel: "", remoteEnabled: false } });
export function loadState() {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) || "null");
    if (!stored || typeof stored !== "object") return defaults();
    return {
      ...defaults(), ...stored,
      conversations: Array.isArray(stored.conversations) ? stored.conversations : [],
      memories: Array.isArray(stored.memories) ? stored.memories : [],
      tasks: Array.isArray(stored.tasks) ? stored.tasks : [],
      settings: { ...defaults().settings, ...(stored.settings || {}) }
    };
  } catch { return defaults(); }
}
export function saveState(state) { localStorage.setItem(KEY, JSON.stringify(state)); }
export const storageKey = KEY;


