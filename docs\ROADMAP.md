# Fases y límites de plataforma

## Fase 1 — Fundación: prototipo implementado, no nativo

- [x] Interfaz en español, rojo/negro, adaptable a móvil.
- [x] Historial y memoria local con operaciones básicas.
- [x] Comandos offline deterministas y honestos.
- [x] Ajustes de frase de activación y voz.
- [x] Caché del shell e integración opcional de Pages.
- [ ] Conectar y revisar el repositorio principal `modis-ai`.
- [ ] Probar instalación real en iPhone.

## Fase 2 — Voz nativa

Pendiente: permisos de micrófono y reconocimiento de Apple, reproducción de voz y manejo de interrupciones. El reconocimiento web actual es opt-in y dependiente del navegador; no se considera reconocimiento local garantizado.

## Fase 3 — Disponibilidad en segundo plano

Pendiente de implementar y probar en dispositivo Apple. Una web app no puede quedar escuchando cuando se suspende, termina o el teléfono se reinicia. Un cliente iOS deberá justificar el modo de fondo de audio, comenzar captura solo tras permiso/acción explícita y mostrar el indicador de micrófono de iOS.

La cobertura a validar por separado en un iPhone incluye app abierta, pantalla bloqueada tras activar la sesión, segundo plano, cierre forzado y reinicio. No se declara “siempre escuchando” ni se simula disponibilidad en esos estados. El reconocimiento de Siri/Atajos/App Intents es la alternativa menos intrusiva para invocar una acción cuando el usuario la configura.

## Fase 4 — IA local y remota

Pendiente: modelo iOS optimizado, importación controlada de GGUF, almacenamiento de modelos, presupuesto de memoria/temperatura y un router con endpoint. El estado actual solo ofrece reglas locales, no LLM local.

## Fase 5 — Memoria segura

Pendiente: SQLite nativo, migración, búsqueda/contexto, cifrado/protección del sistema, exportación y borrado verificable. La memoria actual es local pero no cifrada.

## Fase 6 — Herramientas

Pendiente: catálogo con permisos explícitos, esquemas tipados y aprobaciones para acciones sensibles. Sin capacidades ejecutables en la versión actual.

## Fase 7 — Servidor propio

Pendiente: configuración, TLS, autenticación rotatoria y pruebas del conector. No incluye credenciales ni backend.

## Fase 8 — Optimización

Pendiente: medición en dispositivo, accesibilidad, consumo, pruebas sin conexión y validación de seguridad.

## Limitación práctica de desarrollo

Este entorno no dispone de Mac, Xcode ni iPhone adjunto. Por eso se puede crear y revisar el prototipo web aquí, pero no compilar, firmar, instalar ni verificar comportamiento iOS en segundo plano o bloqueado. La compilación macOS remota será necesaria para la app nativa; no se ha contratado ningún servicio de pago.

## Referencias de plataforma consultadas

- Apple permite continuar captura de audio con permiso y el modo de fondo udio; las tareas de fondo deben corresponder al propósito aprobado y no se garantizan fuera de la sesión activa. Documentación: https://developer.apple.com/documentation/avfaudio/avaudiosession/category-swift.struct/record y https://developer.apple.com/documentation/xcode/configuring-background-execution-modes.
- App Intents permiten ofrecer frases de Siri y ejecutar intents apropiados en segundo plano según su modo declarado: https://developer.apple.com/documentation/appintents/getting-started-with-the-app-intents-framework.
- Apple indica que una app cerrada desde App Switcher puede dejar de ejecutar tareas de fondo hasta que se abra de nuevo: https://support.apple.com/en-gb/118408.
- Política de App Review sobre usos previstos de servicios de fondo: https://developer.apple.com/app-store/review/guidelines/.

