# MODIS AI — prototipo 0.1.0

Primera base funcional, orientada a móvil y preparada para instalarse como web app. Está pensada como Fase 1; todavía no es una app iOS nativa ni un asistente generativo.

## Ejecutar

Abre `index.html` con un servidor local (por ejemplo, `python -m http.server 8080`) y visita `http://localhost:8080`. El service worker y la instalación como PWA requieren HTTPS o `localhost`. En iPhone, la instalación exige servirla por HTTPS y usar Safari → Compartir → Añadir a pantalla de inicio.

## Funciones que sí están implementadas

- Interfaz adaptable a escritorio y teléfono, con paleta oscura y roja basada en la identidad de MODIS.
- Conversaciones e historial persistentes mediante `localStorage` del navegador.
- Memoria local: “Recuerda que…”, “¿Qué recuerdas?” y “Olvida…”.
- Respuestas locales para fecha/hora, saludos, ayuda y cálculos aritméticos sencillos.
- Ajustes de Wake Word Settings, frases de ejemplo, prueba puntual por voz cuando el navegador lo soporta y restauración de la frase predeterminada.
- Dictado opcional iniciado por el usuario cuando el navegador ofrece `SpeechRecognition`; síntesis de voz opcional mediante `speechSynthesis`.
- Shell y módulos de aplicación disponibles sin red tras la primera carga (service worker).
- Flujo de GitHub Actions listo para publicar el contenido estático en Pages cuando el repositorio esté conectado y configure Pages con GitHub Actions.

## Límites deliberados

- La interfaz no integra un modelo de lenguaje. Solicitudes que no cubren las reglas locales reciben una respuesta explícita de capacidad pendiente.
- `localStorage` no es una bóveda cifrada ni un reemplazo de SQLite + protección del sistema. Evita guardar secretos y recuerda que borrar los datos del navegador elimina la memoria.
- El dictado web varía según navegador y puede procesar el audio con un proveedor externo. No se inicia al cargar la página ni permanece activo en segundo plano.
- No existe palabra de activación real todavía: el ajuste guarda la frase; la detección local continua requiere un motor nativo y permisos de iOS.
- Sin backend, sincronización, integraciones de herramientas ni carga GGUF.
- El service worker cachea la interfaz, no añade inteligencia que requiera red.

## Estructura

- `index.html`, `css/styles.css`: interfaz y comportamiento adaptable.
- `js/app.js`: estado de interfaz y coordinación de módulos.
- `js/storage.js`: persistencia local versionada.
- `js/router.js`: funciones deterministas sin red.
- `sw.js`, `manifest.webmanifest`: shell instalable y caché sin conexión.
- `.github/workflows/pages.yml`: despliegue estático futuro.
- `docs/`: arquitectura y límites/pliego por fases.


