import test from "node:test";
import assert from "node:assert/strict";
import { routeLocalRequest } from "../js/router.js";

test("responde a una operación aritmética sin red", () => {
  assert.equal(routeLocalRequest("¿Cuánto es 19 * 4?", []).response, "El resultado es 76.");
});
test("recuerda el texto solicitado", () => {
  assert.deepEqual(routeLocalRequest("Recuerda que prefiero respuestas breves", []), {
    type: "remember", content: "prefiero respuestas breves"
  });
});
test("recupera recuerdos existentes", () => {
  const result = routeLocalRequest("¿Qué recuerdas?", [{ text: "Prefiero respuestas breves" }]);
  assert.match(result.response, /Prefiero respuestas breves/);
});
test("elimina un recuerdo por coincidencia", () => {
  const result = routeLocalRequest("Olvida mi ciudad", [{ id: "1", text: "Mi ciudad es A Coruña" }]);
  assert.equal(result.type, "forget");
  assert.equal(result.id, "1");
});
test("explica límites en lugar de inventar una respuesta", () => {
  const result = routeLocalRequest("Resume las noticias de hoy", []);
  assert.match(result.response, /no tengo un modelo de lenguaje conectado/i);
});
