# Fases y límites de plataforma

## Fase 1 — Fundación: PWA implementada

- [x] Interfaz en español, rojo/negro, adaptada a iPhone.
- [x] Conversaciones persistentes, búsqueda y borrado confirmado.
- [x] Memoria categorizada, recuperación lexical y copia de respaldo JSON.
- [x] Comandos offline y acciones locales para tareas.
- [x] Ajustes de Wake Word Settings con frases personalizadas y restauración.
- [x] Router local/remoto, endpoint HTTPS compatible y token efímero.
- [x] Pruebas de router, memoria, tareas, selección de motor y conector.
- [x] Workflow de Pages preparado.
- [ ] Verificar visualmente en iPhone y completar despliegue real en Pages.

## Fase 2 — Voz nativa

Pendiente: permisos de micrófono, Apple Speech, Voice Processing y síntesis nativa con gestión de interrupciones. El reconocimiento web varía por navegador; puede procesar el audio con su proveedor y no se considera local garantizado.

## Fase 3 — Disponibilidad en segundo plano

Pendiente de implementar y probar en dispositivo Apple. Una web app no puede quedar escuchando cuando se suspende, termina o el teléfono reinicia. Una app iOS puede mantener una grabación activa si cuenta con permiso y declara el modo de audio de fondo; esa excepción tiene propósito limitado, consume batería y no promete reinicio tras cierre forzado. Atajos/App Intents son la alternativa compatible para invocar acciones desde Siri.

Cobertura nativa pendiente: app abierta, pantalla bloqueada tras activar sesión, segundo plano, cierre forzado y reinicio.

## Fase 4 — Inteligencia artificial

- [x] Enrutamiento determinista entre comandos locales y endpoint remoto HTTPS de chat compatible.
- [x] No se usa un servidor remoto sin habilitación explícita.
- [ ] LLM local, carga segura GGUF, inferencia en iOS y evaluación de memoria/temperatura.
- [ ] Configurar y probar un endpoint físico MODIS. La web actual no puede guardar claves en Keychain.

## Fase 5 — Memoria segura

- [x] Conversaciones, recuerdos y tareas persistentes en navegador.
- [ ] SQLite nativo, migración, índice semántico, cifrado/protección del sistema y exportación verificable.

## Fase 6 — Automatización

- [x] Acciones locales de tareas con controles de usuario.
- [ ] Catálogo de herramientas con permisos explícitos, App Intents y registro de auditoría.

## Fase 7 — Servidor propio

- [x] Contrato HTTP de chat compatible y configuración de endpoint HTTPS.
- [ ] Despliegue, autenticación del servidor, CORS allowlist, pruebas de carga/privacidad y sincronización.

## Fase 8 — Optimización

Pendiente: medición en iPhone, consumo energético de audio/modelos, accesibilidad, pruebas offline completas y auditoría de seguridad.

## Limitación práctica

Este entorno no dispone de Mac, Xcode ni iPhone adjunto. Por eso se puede implementar y probar la lógica del prototipo y publicar el contenido estático, pero no compilar, firmar ni validar el comportamiento nativo en segundo plano o bloqueado. La compilación macOS remota será necesaria para la app nativa; no se ha contratado un servicio de pago.

## Referencias de plataforma

- Apple permite continuar captura de audio con permiso y el modo de fondo `audio`; el uso debe corresponder al servicio declarado: https://developer.apple.com/documentation/avfaudio/avaudiosession/category-swift.struct/record y https://developer.apple.com/documentation/xcode/configuring-background-execution-modes.
- App Intents permiten ofrecer frases de Siri y ejecutar intents apropiados según el modo declarado: https://developer.apple.com/documentation/appintents/getting-started-with-the-app-intents-framework.
- Apple indica que una app cerrada en el App Switcher puede dejar de ejecutar tareas de fondo hasta que se abra de nuevo: https://support.apple.com/en-gb/118408.
- Política de App Review sobre usos previstos de servicios de fondo: https://developer.apple.com/app-store/review/guidelines/.
