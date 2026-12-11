export function applyLocalAction(state, action, idFactory = () => crypto.randomUUID()) {
  if (action.kind === "task.add") {
    const title = action.title.trim();
    if (!title) return "Escribe el nombre de la tarea que quieres añadir.";
    if (state.tasks.some(task => !task.done && task.title.toLowerCase() === title.toLowerCase())) return `«${title}» ya está en tu lista de tareas.`;
    state.tasks.unshift({ id: idFactory(), title, done: false, createdAt: Date.now(), completedAt: null });
    return `Tarea añadida: «${title}». Puedes decir «mis tareas» o «completa tarea ${title}».`;
  }
  if (action.kind === "task.complete") {
    const task = state.tasks.find(item => item.id === action.id && !item.done);
    if (!task) return "No encuentro esa tarea pendiente.";
    task.done = true; task.completedAt = Date.now();
    return `Tarea completada: «${task.title}».`;
  }
  if (action.kind === "task.reopen") { const task = state.tasks.find(item => item.id === action.id && item.done); if (!task) return "No encuentro esa tarea completada."; task.done = false; task.completedAt = null; return `Tarea reabierta: «${task.title}».`; }
  return "No reconozco esa acción local.";
}


