import test from "node:test";
import assert from "node:assert/strict";
import { routeLocalRequest } from "../js/router.js";
import { applyLocalAction } from "../js/actions.js";

test("responde a una operación aritmética sin red", () => assert.equal(routeLocalRequest("¿Cuánto es 19 * 4?", []).response, "El resultado es 76."));
test("recuerda el texto y su categoría", () => assert.deepEqual(routeLocalRequest("Recuerda preferencia: respuestas breves", []), { type: "remember", category: "preferencia", content: "respuestas breves" }));
test("recupera recuerdos existentes", () => assert.match(routeLocalRequest("¿Qué recuerdas?", [{ text: "Respuestas breves", category: "preferencia" }]).response, /Respuestas breves/));
test("busca recuerdos por palabras", () => assert.match(routeLocalRequest("Busca en mi memoria el horario", [{ text: "Mi horario empieza pronto" }]).response, /horario empieza pronto/));
test("prepara una acción para añadir una tarea", () => assert.deepEqual(routeLocalRequest("Añade una tarea: llamar a Ana", []).action, { kind: "task.add", title: "llamar a Ana" }));
test("lista tareas pendientes", () => assert.match(routeLocalRequest("¿Qué tengo pendiente?", [], [{ title: "Revisar el correo" }]).response, /Revisar el correo/));
test("prepara la acción para completar una tarea coincidente", () => assert.deepEqual(routeLocalRequest("Completa tarea llamar", [], [{ id: "t1", title: "Llamar a Ana" }]).action, { kind: "task.complete", id: "t1" }));
test("elimina un recuerdo por coincidencia", () => { const result = routeLocalRequest("Olvida mi ciudad", [{ id: "m1", text: "Mi ciudad es A Coruña" }]); assert.equal(result.type, "forget"); assert.equal(result.id, "m1"); });
test("explica límites en lugar de inventar una respuesta", () => assert.match(routeLocalRequest("Resume las noticias de hoy", []).response, /no tengo un modelo de lenguaje conectado/i));
test("crea y completa tareas con el motor local", () => { const state = { tasks: [] }; const response = applyLocalAction(state, { kind: "task.add", title: "Preparar la demo" }, () => "task-1"); assert.match(response, /Preparar la demo/); assert.equal(state.tasks[0].id, "task-1"); assert.match(applyLocalAction(state, { kind: "task.complete", id: "task-1" }), /completada/); assert.equal(state.tasks[0].done, true); });
test("reabre una tarea completada", () => { const state = { tasks: [{ id: "t1", title: "Pagar recibo", done: true }] }; applyLocalAction(state, { kind: "task.reopen", id: "t1" }); assert.equal(state.tasks[0].done, false); });

import { isComplexRequest, selectEngine } from "../js/hybrid-router.js";
import { chatCompletionsUrl, requestRemoteReply, validateEndpoint } from "../js/server-connector.js";

test("rutas peticiones sencillas a funciones locales", () => assert.equal(selectEngine({ text: "¿Qué hora es?", settings: { remoteEnabled: true, remoteEndpoint: "https://ai.example/v1" } }), "local"));
test("solo activa servidor con consentimiento, red y petición compleja", () => { const settings = { remoteEnabled: true, remoteEndpoint: "https://ai.example/v1" }; assert.equal(selectEngine({ text: "Analiza este código y explícame cómo mejorarlo", settings }), "remote"); assert.equal(selectEngine({ text: "Analiza este código y explícame cómo mejorarlo", settings, online: false }), "local"); assert.equal(selectEngine({ text: "Analiza este código y explícame cómo mejorarlo", settings: { ...settings, remoteEnabled: false } }), "local"); });
test("valida HTTPS y bloquea HTTP remoto", () => { assert.equal(validateEndpoint("https://ai.example/v1").protocol, "https:"); assert.throws(() => validateEndpoint("http://ai.example/v1"), /HTTPS/); });
test("construye ruta OpenAI compatible", () => { assert.equal(chatCompletionsUrl("https://ai.example/v1"), "https://ai.example/v1/chat/completions"); assert.equal(chatCompletionsUrl("https://ai.example"), "https://ai.example/v1/chat/completions"); });
test("envía la solicitud al endpoint elegido sin incrustar el token en el cuerpo", async () => { let captured; const reply = await requestRemoteReply({ endpoint: "https://ai.example/v1", model: "local-llm", token: "session-only", messages: [{ role: "user", content: "Hola" }], fetcher: async (url, options) => { captured = { url, options }; return { ok: true, json: async () => ({ choices: [{ message: { content: "Hola, ¿en qué te ayudo?" } }] }) }; } }); assert.equal(reply, "Hola, ¿en qué te ayudo?"); assert.equal(captured.url, "https://ai.example/v1/chat/completions"); assert.equal(captured.options.headers.Authorization, "Bearer session-only"); assert.equal(captured.options.body.includes("session-only"), false); });
test("reconoce solicitudes complejas para el enrutador híbrido", () => { assert.equal(isComplexRequest("Analiza este código"), true); assert.equal(isComplexRequest("¿Qué hora es?"), false); });
