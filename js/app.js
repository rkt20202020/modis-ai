import { loadState, saveState, storageKey } from "./storage.js";
import { routeLocalRequest } from "./router.js";
import { applyLocalAction } from "./actions.js";
import { selectEngine } from "./hybrid-router.js";
import { requestRemoteReply, validateEndpoint } from "./server-connector.js";

const $ = selector => document.querySelector(selector);
const state = loadState();
let toastTimer;
let sessionRemoteToken = "";
let requestInFlight = false;
const welcome = $("#welcome"), messages = $("#messages"), prompt = $("#prompt");

function persist() {
  try { saveState(state); }
  catch { showToast("No se pudo guardar: el almacenamiento del navegador está lleno."); }
}
function currentConversation() { return state.conversations.find(item => item.id === state.currentId); }
function createConversation() {
  const item = { id: crypto.randomUUID(), title: "Nueva conversación", createdAt: Date.now(), messages: [] };
  state.conversations.unshift(item); state.currentId = item.id; persist(); render(); prompt.focus(); closeMobileHistory();
}
function ensureConversation() { if (!currentConversation()) createConversation(); return currentConversation(); }
function formatTime(value) { return new Intl.DateTimeFormat("es-ES", { hour: "2-digit", minute: "2-digit" }).format(new Date(value)); }
function messageNode(message) {
  const article = document.createElement("article"); article.className = `message ${message.role}`;
  const avatar = document.createElement("div"); avatar.className = "message-avatar"; avatar.textContent = message.role === "assistant" ? "M" : "D";
  const body = document.createElement("div"), content = document.createElement("div"), meta = document.createElement("div");
  content.className = "message-card"; content.textContent = message.content;
  meta.className = "message-meta"; meta.textContent = `${message.role === "assistant" ? `MODIS · ${message.engine || "LOCAL"}` : "TÚ"} · ${formatTime(message.createdAt)}`;
  body.append(content, meta); article.append(avatar, body); return article;
}
function renderHistory() {
  const list = $("#history-list"), filter = $("#history-filter").value.trim().toLocaleLowerCase("es");
  list.replaceChildren();
  const conversations = state.conversations.filter(item => !filter || item.title.toLocaleLowerCase("es").includes(filter));
  if (!conversations.length) {
    const empty = document.createElement("div"); empty.className = "history-empty"; empty.textContent = filter ? "No hay conversaciones con ese texto." : "Tus conversaciones aparecerán aquí."; list.append(empty); return;
  }
  for (const conversation of conversations) {
    const row = document.createElement("div"); row.className = "history-row";
    const select = document.createElement("button"); select.className = `history-item${conversation.id === state.currentId ? " selected" : ""}`; select.textContent = conversation.title; select.title = conversation.title;
    select.addEventListener("click", () => { state.currentId = conversation.id; persist(); render(); closeMobileHistory(); });
    const remove = document.createElement("button"); remove.className = "history-delete"; remove.textContent = "×"; remove.title = `Eliminar ${conversation.title}`; remove.setAttribute("aria-label", `Eliminar conversación: ${conversation.title}`);
    remove.addEventListener("click", event => {
      event.stopPropagation();
      if (!confirm(`¿Eliminar la conversación «${conversation.title}»? Esta acción no se puede deshacer.`)) return;
      state.conversations = state.conversations.filter(item => item.id !== conversation.id);
      if (state.currentId === conversation.id) state.currentId = null;
      persist(); render(); showToast("Conversación eliminada.");
    });
    row.append(select, remove); list.append(row);
  }
}
function renderMemories() {
  const list = $("#memory-list"), filter = $("#memory-search").value.trim().toLocaleLowerCase("es");
  $("#memory-count").textContent = `${state.memories.length} ${state.memories.length === 1 ? "recuerdo" : "recuerdos"}`;
  list.replaceChildren();
  const found = state.memories.filter(item => `${item.text} ${item.category || "General"}`.toLocaleLowerCase("es").includes(filter));
  for (const item of found.slice(0, 30)) {
    const row = document.createElement("div"); row.className = "memory-row";
    const text = document.createElement("span"); text.textContent = `[${item.category || "General"}] ${item.text}`;
    const remove = document.createElement("button"); remove.textContent = "×"; remove.title = "Eliminar recuerdo"; remove.setAttribute("aria-label", `Eliminar recuerdo: ${item.text}`);
    remove.onclick = () => { if (!confirm("¿Eliminar este recuerdo de la memoria local?")) return; state.memories = state.memories.filter(memory => memory.id !== item.id); persist(); renderMemories(); showToast("Recuerdo eliminado."); };
    row.append(text, remove); list.append(row);
  }
  if (!found.length) { const empty = document.createElement("p"); empty.className = "history-empty"; empty.textContent = state.memories.length ? "No hay coincidencias." : "Aún no hay recuerdos."; list.append(empty); }
  if (found.length > 30) { const more = document.createElement("p"); more.className = "history-empty"; more.textContent = `Mostrando 30 de ${found.length}; afina la búsqueda.`; list.append(more); }
}
function renderTasks() {
  const list = $("#task-list"), pending = state.tasks.filter(item => !item.done), completed = state.tasks.filter(item => item.done);
  $("#task-count").textContent = `${pending.length} ${pending.length === 1 ? "tarea pendiente" : "tareas pendientes"}`;
  list.replaceChildren();
  const visible = [...pending.slice(0, 8), ...completed.slice(0, 3)];
  for (const task of visible) {
    const row = document.createElement("div"); row.className = `task-row${task.done ? " done" : ""}`;
    const toggle = document.createElement("button"); toggle.className = "task-toggle"; toggle.textContent = task.done ? "✓" : "○"; toggle.setAttribute("aria-label", task.done ? `Reabrir tarea: ${task.title}` : `Completar tarea: ${task.title}`);
    toggle.onclick = () => { const response = applyLocalAction(state, { kind: task.done ? "task.reopen" : "task.complete", id: task.id }); persist(); renderTasks(); showToast(response); };
    const title = document.createElement("span"); title.textContent = task.title;
    const remove = document.createElement("button"); remove.className = "task-delete"; remove.textContent = "×"; remove.setAttribute("aria-label", `Eliminar tarea: ${task.title}`);
    remove.onclick = () => { if (!confirm(`¿Eliminar la tarea «${task.title}»?`)) return; state.tasks = state.tasks.filter(item => item.id !== task.id); persist(); renderTasks(); };
    row.append(toggle, title, remove); list.append(row);
  }
  if (!visible.length) { const empty = document.createElement("p"); empty.className = "history-empty"; empty.textContent = "No hay tareas. Añade una desde el chat: «Añade una tarea: …»."; list.append(empty); }
}
function render() {
  const conversation = currentConversation(), hasMessages = !!conversation?.messages.length;
  welcome.hidden = hasMessages; messages.hidden = !hasMessages;
  messages.replaceChildren(...(conversation?.messages || []).map(messageNode));
  if (hasMessages) messages.scrollTop = messages.scrollHeight;
  renderHistory(); renderMemories(); renderTasks();
  $("#wake-phrase").value = state.settings.wakePhrase;
  $("#wake-engine").value = state.settings.wakeEngine;
  $("#speak-toggle").checked = state.settings.speakReplies;
  $("#remote-endpoint").value = state.settings.remoteEndpoint || "";
  $("#remote-model").value = state.settings.remoteModel || "";
  $("#remote-enabled").checked = !!state.settings.remoteEnabled;
  $("#server-status").textContent = state.settings.remoteEnabled ? (sessionRemoteToken ? "Servidor habilitado; el token solo vive en esta sesión." : "Servidor habilitado sin token en memoria. Si requiere autenticación, introduce el token de nuevo.") : "El motor remoto está desactivado; no se enviarán conversaciones.";
}
function addMessage(role, content, engine = "LOCAL") {
  const conversation = ensureConversation(), message = { role, content, engine, createdAt: Date.now() };
  conversation.messages.push(message);
  if (role === "user" && conversation.title === "Nueva conversación") conversation.title = content.slice(0, 42) + (content.length > 42 ? "…" : "");
  return message;
}
function speak(text) {
  if (!state.settings.speakReplies || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(text); utterance.lang = "es-ES"; speechSynthesis.speak(utterance);
}
function captureConversation() {
  const messages = (currentConversation()?.messages || []).filter(item => item.role === "user" || item.role === "assistant").slice(-8);
  const text = messages.map(item => `${item.role === "user" ? "Tú" : "MODIS"}: ${item.content}`).join("\n").slice(0, 1600);
  if (!text) return "No hay contenido que guardar todavía.";
  state.memories.unshift({ id: crypto.randomUUID(), text: `Resumen guardado de conversación:\n${text}`, category: "Conversación", createdAt: Date.now() });
  return "He guardado los últimos mensajes de esta conversación en la memoria local.";
}
async function send() {
  const text = prompt.value.trim();
  if (!text || requestInFlight) return;
  requestInFlight = true;
  $("#send-button").disabled = true;
  addMessage("user", text); prompt.value = ""; prompt.style.height = "auto";
  const routed = routeLocalRequest(text, state.memories, state.tasks.filter(item => !item.done));
  let response = routed.response, engine = "LOCAL";
  if (routed.type === "remember") {
    const memory = { id: crypto.randomUUID(), text: routed.content, category: routed.category, createdAt: Date.now() };
    state.memories.unshift(memory); response = `Lo recordaré en este dispositivo como «${memory.category}»: «${memory.text}».`;
  } else if (routed.type === "forget") state.memories = state.memories.filter(item => item.id !== routed.id);
  else if (routed.type === "capture-conversation") response = captureConversation();
  else if (routed.type === "action") response = applyLocalAction(state, routed.action);
  persist(); render();
  if (routed.type === "answer" && selectEngine({ text, settings: state.settings, online: navigator.onLine })) {
    try {
      validateEndpoint(state.settings.remoteEndpoint);
      $("#voice-status").textContent = "Consultando el servidor remoto…";
      const history = (currentConversation()?.messages || []).slice(-12).map(message => ({ role: message.role, content: message.content }));
      response = await requestRemoteReply({ endpoint: state.settings.remoteEndpoint, model: state.settings.remoteModel || "", token: sessionRemoteToken, messages: [
        { role: "system", content: "Eres MODIS, un asistente personal profesional y natural. Responde en español, distingue hechos de incertidumbre y no afirmes haber ejecutado herramientas." },
        ...history
      ] });
      engine = "REMOTO";
    } catch (error) {
      response = `El motor remoto no respondió (${error.message}). No se envió a otro servicio. ${routed.response}`;
    }
  }
  addMessage("assistant", response, engine); persist(); render(); speak(response); prompt.focus();
  $("#voice-status").textContent = ""; $("#send-button").disabled = false; requestInFlight = false;
}
function showToast(message) { const element = $("#toast"); element.textContent = message; element.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => element.classList.remove("show"), 2800); }
function setSettingsOpen(open) { $("#settings-overlay").hidden = !open; if (open) { render(); $("#close-settings").focus(); } }
function closeMobileHistory() { $(".history").classList.remove("open"); }
function dictate() {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) { showToast("El navegador no ofrece dictado por voz."); return; }
  const status = $("#voice-status"), button = $("#mic-button"), recognition = new Recognition();
  recognition.lang = "es-ES"; recognition.interimResults = true; recognition.continuous = false; button.classList.add("listening"); status.textContent = "Escuchando…";
  recognition.onresult = event => { const result = event.results[event.results.length - 1]; if (result?.[0]) { prompt.value = result[0].transcript; prompt.dispatchEvent(new Event("input")); if (result.isFinal) status.textContent = "Dictado listo"; } };
  recognition.onerror = event => { status.textContent = event.error === "not-allowed" ? "Permiso de micrófono denegado" : "Dictado no disponible"; };
  recognition.onend = () => { button.classList.remove("listening"); if (!status.textContent.includes("listo") && !status.textContent.includes("denegado")) status.textContent = ""; };
  recognition.start();
}
function testWakePhrase() {
  const phrase = $("#wake-phrase").value.trim(), output = $("#wake-result"), Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (phrase.length < 2) { output.textContent = "Escribe una frase de al menos 2 caracteres."; return; }
  if (!Recognition) { output.textContent = "Este navegador no ofrece reconocimiento; la frase se puede guardar, pero no probar aquí."; return; }
  const normalize = value => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
  const recognition = new Recognition(); recognition.lang = "es-ES"; recognition.interimResults = false; recognition.continuous = false; output.textContent = "Escuchando una vez…";
  recognition.onresult = event => { const heard = event.results?.[0]?.[0]?.transcript || ""; output.textContent = normalize(heard).includes(normalize(phrase)) ? `Coincide: «${heard}». Prueba en primer plano completada.` : `He oído «${heard}», que no coincide con «${phrase}».`; };
  recognition.onerror = event => { output.textContent = event.error === "not-allowed" ? "Permiso de micrófono denegado." : "No se pudo completar la prueba de voz."; };
  recognition.onend = () => { if (output.textContent === "Escuchando una vez…") output.textContent = "No se detectó una frase. Vuelve a probar cuando haya silencio."; };
  recognition.start();
}
function downloadBackup() {
  const backup = { format: "modis-ai-backup", version: 1, exportedAt: new Date().toISOString(), data: state };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" }), url = URL.createObjectURL(blob), link = document.createElement("a");
  link.href = url; link.download = `modis-ai-respaldo-${new Date().toISOString().slice(0, 10)}.json`; link.click(); URL.revokeObjectURL(url); showToast("Copia local descargada.");
}
async function importBackup(file) {
  if (!file) return;
  if (file.size > 5_000_000) { showToast("La copia supera el límite de 5 MB."); return; }
  try {
    const backup = JSON.parse(await file.text()), data = backup?.data;
    if (backup?.format !== "modis-ai-backup" || !data || !Array.isArray(data.conversations) || !Array.isArray(data.memories) || !Array.isArray(data.tasks)) throw new Error("El archivo no es una copia válida de MODIS AI.");
    if (!confirm("Importar esta copia reemplazará tus conversaciones, recuerdos, tareas y ajustes locales. ¿Continuar?")) return;
    state.conversations = data.conversations; state.currentId = data.currentId || data.conversations[0]?.id || null;
    state.memories = data.memories; state.tasks = data.tasks; state.settings = { ...state.settings, ...(data.settings || {}) };
    persist(); render(); showToast("Copia importada.");
  } catch (error) { showToast(error.message || "No se pudo leer la copia."); }
  finally { $("#import-backup").value = ""; }
}

$("#send-button").addEventListener("click", send);
prompt.addEventListener("keydown", event => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); send(); } });
prompt.addEventListener("input", () => { prompt.style.height = "auto"; prompt.style.height = `${Math.min(prompt.scrollHeight, 140)}px`; });
$("#mic-button").addEventListener("click", dictate);
["#new-chat", "#mobile-new-chat", "#history-new"].forEach(selector => $(selector).addEventListener("click", createConversation));
["#open-settings", "#mobile-settings"].forEach(selector => $(selector).addEventListener("click", () => setSettingsOpen(true)));
$("#mobile-history").addEventListener("click", () => $(".history").classList.add("open"));
$("#history-close").addEventListener("click", closeMobileHistory);
$("#history-filter").addEventListener("input", renderHistory);
$("#memory-search").addEventListener("input", renderMemories);
$("#close-settings").addEventListener("click", () => setSettingsOpen(false));
$("#settings-overlay").addEventListener("click", event => { if (event.target === $("#settings-overlay")) setSettingsOpen(false); });
document.querySelectorAll(".suggestion").forEach(button => button.addEventListener("click", () => { prompt.value = button.dataset.prompt; send(); }));
document.querySelectorAll(".presets button").forEach(button => button.addEventListener("click", () => { $("#wake-phrase").value = button.dataset.wake; $("#wake-result").textContent = "Frase seleccionada. Guarda para aplicar."; }));
$("#test-wake").addEventListener("click", testWakePhrase);
$("#restore-wake").addEventListener("click", () => { $("#wake-phrase").value = "Hola, MODIS"; $("#wake-result").textContent = "Frase predeterminada restaurada. Guarda para aplicar."; });
$("#save-settings").addEventListener("click", () => {
  const phrase = $("#wake-phrase").value.trim(), endpoint = $("#remote-endpoint").value.trim(), remoteEnabled = $("#remote-enabled").checked;
  if (phrase.length < 2) { $("#save-status").textContent = "La frase debe tener al menos 2 caracteres."; return; }
  if (remoteEnabled) { try { validateEndpoint(endpoint); } catch (error) { $("#server-status").textContent = error.message; return; } }
  const enteredToken = $("#remote-token").value.trim();
  if (remoteEnabled && enteredToken) sessionRemoteToken = enteredToken;
  if (!remoteEnabled) sessionRemoteToken = "";
  $("#remote-token").value = "";
  state.settings = { ...state.settings, wakePhrase: phrase, wakeEngine: $("#wake-engine").value, speakReplies: $("#speak-toggle").checked, remoteEndpoint: endpoint, remoteModel: $("#remote-model").value.trim(), remoteEnabled };
  persist(); $("#save-status").textContent = "Cambios guardados en este dispositivo."; $("#server-status").textContent = remoteEnabled ? (sessionRemoteToken ? "Servidor remoto habilitado. Token retenido solo en memoria de esta sesión." : "Servidor habilitado sin token en memoria.") : "El motor remoto está desactivado; no se enviarán conversaciones."; showToast("Ajustes guardados.");
});
$("#forget-token").addEventListener("click", () => { sessionRemoteToken = ""; $("#remote-token").value = ""; $("#server-status").textContent = "Token eliminado de la memoria de esta sesión."; });
$("#test-server").addEventListener("click", async () => {
  const endpoint = $("#remote-endpoint").value.trim(), model = $("#remote-model").value.trim();
  try { validateEndpoint(endpoint); $("#server-status").textContent = "Enviando una prueba inocua al endpoint…"; const reply = await requestRemoteReply({ endpoint, model, token: $("#remote-token").value.trim() || sessionRemoteToken, messages: [{ role: "user", content: "Responde únicamente: conexión correcta." }] }); $("#server-status").textContent = `Conexión correcta. Respuesta: ${reply.slice(0, 100)}`; }
  catch (error) { $("#server-status").textContent = `No se pudo conectar: ${error.message}`; }
});
$("#clear-memory").addEventListener("click", () => {
  if (!state.memories.length) { showToast("La memoria ya está vacía."); return; }
  if (!confirm("¿Eliminar todos los recuerdos locales? Esta acción no se puede deshacer.")) return;
  state.memories = []; persist(); renderMemories(); showToast("Se eliminaron los recuerdos locales.");
});
$("#export-backup").addEventListener("click", downloadBackup);
$("#import-backup").addEventListener("change", event => importBackup(event.target.files?.[0]));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !$("#settings-overlay").hidden) setSettingsOpen(false);
  if (event.key === "Escape") closeMobileHistory();
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); prompt.focus(); }
});
window.addEventListener("storage", event => { if (event.key === storageKey) Object.assign(state, loadState()); render(); });
render();
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("./sw.js").catch(() => {});



