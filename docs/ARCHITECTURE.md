# Arquitectura · MODIS AI 0.2.0

```text
┌────────────────────── PWA ──────────────────────────────────────┐
│ UI (HTML/CSS) ──→ Conversation Controller (app.js)               │
│                     ├→ Hybrid Router (hybrid-router.js)          │
│                     │    ├→ reglas deterministas (router.js)     │
│                     │    └→ HTTPS opt-in → Server Connector      │
│                     ├→ Action Engine (actions.js) → tareas       │
│                     └→ Memory Core (storage.js) → localStorage   │
│ Service Worker → cachea solo el shell estático                    │
└───────────────────────────────────────────────────────────────────┘
             futuro: app iOS / SQLite protegida / Keychain
```

## Módulos actuales

- **User Interface:** representación, navegación adaptable y controles accesibles; genera texto con `textContent` para contenido dinámico.
- **AI Core:** contrato aún no implementado como paquete independiente. Las funciones locales son deterministas; el endpoint externo responde mediante esquema OpenAI-compatible.
- **Hybrid Router:** usa local por omisión. Solo elige remoto si hay conexión, endpoint configurado, interruptor explícito activo y petición clasificada como compleja. No envía memoria como objeto independiente. El historial reciente puede contener información personal.
- **Memory Core:** `remember`, captura de conversación, `list`, búsqueda lexical y `forget`. Hoy está en localStorage sin cifrar; SQLite protegido y búsqueda contextual semántica quedan pendientes.
- **Wake Word Engine:** la frase se guarda en ajustes y se puede probar con una captura de voz puntual. No detecta continuamente y no se ejecuta en segundo plano.
- **Voice / Speech:** dictado web activado por el usuario y síntesis opcional durante el uso en primer plano. No se garantiza reconocimiento local.
- **Action Engine:** tareas locales con alta, finalización, reapertura y eliminación con confirmación. No hay acceso a archivos del sistema, aplicaciones ni acciones externas.
- **Security Core:** CSP básica, validación de HTTPS, token remoto efímero en memoria y confirmación al importar o borrar. No sustituye una auditoría ni el almacenamiento cifrado.
- **Server Connector:** `POST /v1/chat/completions`, timeout de 30 s, token bearer opcional, salida validada, sin credenciales persistidas. El servidor debe permitir CORS solo desde el origen del frontend y servir HTTPS válido.
- **Settings Manager:** frase, voz y endpoint/modelo con consentimiento persistente; token remoto solo en memoria de la pestaña.

## Límites

- `localStorage` almacena texto legible en el perfil del navegador. La copia JSON es legible y debe tratarse como dato privado.
- El token remoto permanece en memoria de la pestaña mientras no se elimine o recargue; no se guarda en localStorage, archivos ni git.
- La petición remota puede incluir hasta 12 mensajes recientes para continuidad. La memoria no se adjunta automáticamente, aunque el propio historial puede contener datos personales.
- El servidor debe tener un nombre de modelo válido y CORS compatible. No se ha configurado ni verificado un servidor físico en este proyecto.
- El workflow de Pages está en el repo. El despliegue depende de que GitHub Actions/Pages estén habilitados para el repositorio y de que el workflow complete.

## Decisiones

1. Entregar una PWA ligera mientras el desarrollo se realiza desde Windows sin Xcode.
2. Mantener el modo remoto apagado de inicio, sin proveedor de IA comercial por defecto.
3. No guardar secretos en el repositorio ni en el almacenamiento persistente del navegador.
4. Separar comandos deterministas, acciones, memoria, selección de motor y conector para facilitar el port nativo.
5. No declarar GGUF, razonamiento local generativo, escucha continua ni ejecución de herramientas no implementados.
