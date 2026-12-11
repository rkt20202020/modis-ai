# Arquitectura inicial

```text
┌────────────────────── PWA (Fase 1) ────────────────────────┐
│ UI (HTML/CSS) → Coordinador de conversación (app.js)       │
│                           ├→ Hybrid Router (router.js)     │
│                           │    └→ reglas locales reales     │
│                           └→ Memory Core (storage.js)      │
│                                └→ localStorage del browser │
│ Service Worker → cachea solo el shell estático             │
└───────────────────────────────────────────────────────────┘
             futuro: APIs nativas / conector HTTPS
```

## Contratos de módulos previstos

- **User Interface:** representación, navegación y accesibilidad; sin credenciales.
- **AI Core:** contrato común `respond(request, context) -> response, usage, model`; enchufable por configuración.
- **Hybrid Router:** considera conectividad, sensibilidad, latencia, complejidad y disponibilidad de modelo. En esta versión ejecuta solo reglas locales deterministas.
- **Memory Core:** operaciones `remember`, `search`, `list`, `forget`; hoy usa almacenamiento web no cifrado. Portar a SQLite local cifrado/keychain para el cliente nativo.
- **Wake Word Engine:** interfaz futura `start`, `stop`, `phrase`, `permissionState`. No implementada por el navegador; el valor se guarda como preferencia.
- **Voice Engine / Speech Recognition / Speech Synthesis:** dictado web manual y síntesis opcional de pantalla abierta; AVAudioEngine/Speech/AVSpeechSynthesizer pendientes de implementación y validación nativa.
- **Action Engine:** registro de herramientas con esquema, permiso por acción, confirmación y registro de auditoría. Sin herramientas ejecutables todavía.
- **Security Core:** mínimo privilegio y secretos fuera del código. No guardar tokens de servidor en localStorage.
- **Server Connector:** cliente futuro HTTPS/WebSocket con TLS, timeout, límites, autenticación en Keychain e interruptor remoto.
- **Settings Manager:** ajustes persistidos; exportación/migración pendiente.

## Decisiones

1. Entregar primero una PWA ligera: el equipo disponible es Windows y no tiene Xcode. Esto permite validar UX móvil en iPhone sin afirmar que es la app nativa final.
2. No añadir una API comercial ni claves simuladas; el motor generativo se conecta cuando exista un servidor o proveedor elegido.
3. Mantener conversación offline para comandos pequeños y recordar preferencias sin enviar audio o texto.
4. Separar estado de interfaz, almacenamiento y enrutamiento para facilitar el port nativo.
5. Las acciones sensibles deberán pedir confirmación en una futura app, aunque se automaticen tareas sencillas.

## Privacidad y almacenamiento

`localStorage` conserva datos en texto legible para el perfil del navegador. La futura versión nativa debe migrar a SQLite, usar protección de archivos del sistema y cifrar datos sensibles con una clave protegida por Keychain. La opción de borrar todos los recuerdos elimina solo la memoria de MODIS; el historial puede limpiarse por conversación en una iteración posterior.
