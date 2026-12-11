const norm = value => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/^[¿¡]+/, "");
const clean = value => value.replace(/^[\s,:;.-]+/, "").replace(/[.!?\s]+$/, "").trim();
const dateFormatter = new Intl.DateTimeFormat("es-ES", { dateStyle: "full", timeStyle: "short" });
function calculate(text) {
  const match = text.match(/(-?\d+(?:[.,]\d+)?)\s*(\+|-|\*|×|x|\/|÷|\^|por|entre)\s*(-?\d+(?:[.,]\d+)?)/i);
  if (!match) return null;
  const a = Number(match[1].replace(",", ".")), b = Number(match[3].replace(",", ".")), op = match[2].toLowerCase();
  const value = op === "+" ? a + b : op === "-" ? a - b : ["*", "×", "x", "por"].includes(op) ? a * b : ["/", "÷", "entre"].includes(op) ? (b === 0 ? NaN : a / b) : a ** b;
  if (!Number.isFinite(value)) return "No puedo dividir entre cero ni devolver un resultado no finito.";
  return `El resultado es ${new Intl.NumberFormat("es-ES", { maximumFractionDigits: 8 }).format(value)}.`;
}
function tokens(value) { return norm(value).split(/[^a-z0-9ñ]+/).filter(word => word.length > 2); }
export function routeLocalRequest(raw, memories = [], tasks = []) {
  const text = raw.trim(), normalized = norm(text);
  let match = text.match(/^(?:recuerda(?:\s+que)?|guarda(?:\s+que)?|anota(?:\s+que)?)\s+(.+)$/i);
  if (match) {
    const categoryMatch = match[1].match(/^(preferencia|proyecto|personal|trabajo)\s*:\s*(.+)$/i);
    return { type: "remember", category: categoryMatch ? categoryMatch[1] : "General", content: clean(categoryMatch ? categoryMatch[2] : match[1]) };
  }
  if (/^(?:recuerda esta conversacion|guarda esta conversacion)[?.!]*$/.test(normalized)) return { type: "capture-conversation" };
  match = text.match(/^(?:busca|buscar|encuentra)\s+(?:en\s+)?(?:mi\s+)?memoria\s+(.+)$/i);
  if (match) {
    const wanted = tokens(match[1]), found = memories.filter(memory => wanted.some(word => norm(memory.text).includes(word)));
    return { type: "answer", response: found.length ? `He encontrado ${found.length} recuerdo(s):\n${found.map((memory, i) => `${i + 1}. [${memory.category || "General"}] ${memory.text}`).join("\n")}` : "No encuentro recuerdos relacionados en la memoria local." };
  }
  if (/^(?:que recuerdas|que recuerdas de mi|mis recuerdos|muestrame mis recuerdos|lista mis recuerdos)[?.!]*$/.test(normalized)) {
    return { type: "answer", response: memories.length ? `Esto es lo que guardo en la memoria local:\n${memories.map((memory, i) => `${i + 1}. [${memory.category || "General"}] ${memory.text}`).join("\n")}` : "Aún no guardo ningún recuerdo. Puedes decirme: «Recuerda preferencia: respuestas breves»." };
  }
  match = text.match(/^(?:olvida|elimina|borra)(?:\s+el recuerdo)?\s+(.+)$/i);
  if (match) {
    const found = memories.find(memory => norm(memory.text) === norm(match[1]) || norm(memory.text).includes(norm(match[1])));
    return found ? { type: "forget", id: found.id, response: `He eliminado de la memoria local: «${found.text}».` } : { type: "answer", response: "No encuentro ese recuerdo en la memoria local." };
  }
  match = text.match(/^(?:anade|añade|crea|apunta|agrega)(?:\s+una)?\s+tarea\s*:?\s*(.+)$/i);
  if (match) return { type: "action", action: { kind: "task.add", title: clean(match[1]) } };
  if (/^(?:mis tareas|lista mis tareas|que tengo pendiente|pendientes)[?.!]*$/.test(normalized)) return { type: "answer", response: tasks.length ? `Tienes ${tasks.length} tarea(s) pendiente(s):\n${tasks.map((task, i) => `${i + 1}. ${task.title}`).join("\n")}` : "No tienes tareas pendientes. Puedes decir «Añade una tarea: …»." };
  match = text.match(/^(?:completa|completar|termina|hecho|marca como hecha)(?:\s+la)?(?:\s+tarea)?\s+(.+)$/i);
  if (match) {
    const wanted = tokens(match[1]);
    const found = tasks.find(task => !task.done && wanted.some(word => norm(task.title).includes(word)));
    return found ? { type: "action", action: { kind: "task.complete", id: found.id } } : { type: "answer", response: "No encuentro una tarea pendiente que coincida. Escribe «mis tareas» para verlas." };
  }
  if (/^(?:que puedes hacer|ayuda|funciones disponibles|que puedes hacer sin conexion)[?.!]*$/.test(normalized)) return { type: "answer", response: "Puedo consultar la hora y fecha, hacer cálculos sencillos, guardar y buscar recuerdos locales, y crear o completar tareas en este dispositivo. Aún no tengo conectado un modelo generativo, un servidor remoto ni automatizaciones de iOS." };
  if (/\b(hora|fecha|dia es hoy)\b/.test(normalized)) return { type: "answer", response: `Ahora mismo es ${dateFormatter.format(new Date())}.` };
  const result = calculate(normalized);
  if (result) return { type: "answer", response: result };
  if (/^(hola|buenos dias|buenas tardes|buenas noches|hey|que tal)[!. ]*$/.test(normalized)) return { type: "answer", response: "Hola. Estoy aquí. En esta versión puedo ayudarte con funciones locales concretas; escribe «ayuda» para verlas." };
  return { type: "answer", response: "Aún no tengo un modelo de lenguaje conectado, así que no voy a inventar una respuesta. Por ahora puedo consultar la fecha y hora, resolver cálculos sencillos, gestionar recuerdos y organizar tareas locales. Escribe «ayuda» para ver ejemplos." };
}
