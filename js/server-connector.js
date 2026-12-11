export function validateEndpoint(value, pageOrigin = globalThis.location?.origin || "https://localhost") {
  let url;
  try { url = new URL(value); } catch { throw new Error("Introduce una URL de servidor válida."); }
  const local = ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
  if (url.protocol !== "https:" && !(local && url.protocol === "http:")) throw new Error("El servidor debe usar HTTPS. HTTP solo se permite para localhost.");
  if (url.username || url.password) throw new Error("No incluyas credenciales dentro de la URL.");
  if (url.origin === pageOrigin && url.pathname === "/") throw new Error("Introduce la ruta base de la API, por ejemplo /v1.");
  return url;
}
export function chatCompletionsUrl(endpoint) {
  const url = new URL(endpoint), base = url.pathname.replace(/\/+$/, "");
  url.pathname = base.endsWith("/chat/completions") ? base : `${base}${base.endsWith("/v1") ? "" : "/v1"}/chat/completions`;
  return url.toString();
}
export async function requestRemoteReply({ endpoint, model, token = "", messages, fetcher = fetch, timeoutMs = 30000 }) {
  validateEndpoint(endpoint);
  if (!model.trim()) throw new Error("Indica el nombre del modelo configurado en el servidor.");
  const controller = new AbortController(), timer = setTimeout(() => controller.abort(), timeoutMs);
  const headers = { "Content-Type": "application/json", Accept: "application/json" };
  if (token.trim()) headers.Authorization = `Bearer ${token.trim()}`;
  try {
    const response = await fetcher(chatCompletionsUrl(endpoint), {
      method: "POST", headers, signal: controller.signal,
      body: JSON.stringify({ model: model.trim(), messages, stream: false })
    });
    if (!response.ok) throw new Error(`El servidor respondió ${response.status}.`);
    const data = await response.json(), content = data?.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) throw new Error("El servidor no devolvió una respuesta de chat válida.");
    return content.trim();
  } catch (error) {
    if (error?.name === "AbortError") throw new Error("El servidor tardó demasiado y se canceló la solicitud.");
    throw error;
  } finally { clearTimeout(timer); }
}

