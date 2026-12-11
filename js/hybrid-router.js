const COMPLEX = /\b(programa|programar|codigo|código|analiza|analizar|resume|resumir|redacta|redactar|explica|explicar|compara|comparar|documento|informe|planifica|razona|desarrolla|idea|ideas|escribe|escribir|traducir|traduce)\b/i;
export function isComplexRequest(text) { return text.trim().length > 120 || COMPLEX.test(text); }
export function selectEngine({ text, settings, online = true }) {
  const endpoint = (settings?.remoteEndpoint || "").trim();
  if (!online || !settings?.remoteEnabled || !endpoint || !isComplexRequest(text)) return "local";
  return "remote";
}
