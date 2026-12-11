# MODIS AI · prototipo 0.2.0

Primera base funcional del asistente MODIS, pensada para móvil y para instalarse como PWA. La carpeta se ha integrado en el repositorio GitHub `rkt20202020/modis-ai`.

## Ejecutar

Abre la carpeta desde un servidor local y visita `http://localhost:8080` (por ejemplo, con `python -m http.server 8080`). Para instalarla en iPhone, publícala en HTTPS y usa Safari → Compartir → Añadir a pantalla de inicio. El service worker almacena el shell para abrir la interfaz sin red después de la primera visita.

## Capacidades implementadas

- Interfaz responsive en español con identidad MODIS oscura y roja; panel de historial utilizable también en móvil.
- Conversaciones persistentes, búsqueda por título y eliminación confirmada.
- Memoria local categorizada: recordar, capturar el contexto reciente de una conversación, listar, buscar y eliminar.
- Copia de seguridad JSON con importar/exportar, límite de 5 MB y confirmación antes de reemplazar datos.
- Acciones locales: crear, listar, completar, reabrir y eliminar tareas.
- Respuestas offline deterministas para saludos, hora/fecha, aritmética sencilla y capacidades disponibles.
- Dictado por botón y voz sintetizada opcional en primer plano, según lo que ofrezca el navegador.
- Ajustes de *Wake Word Settings*, frase personalizada y restauración predeterminada. La prueba por voz es una captura puntual en primer plano; no es una escucha de fondo.
- Router híbrido: deja comandos sencillos y privados en local; puede dirigir solicitudes complejas a un endpoint HTTPS compatible con OpenAI si el usuario lo configura y activa.
- Server Connector: solo transmite a ese endpoint los últimos mensajes de la conversación, muestra errores y vuelve a la respuesta local. El token opcional vive solo en la memoria de la pestaña y desaparece al recargar; nunca se persiste ni se incluye en el repositorio. La conexión real depende de que el endpoint permita CORS y sea compatible.
- Workflow de GitHub Actions en `.github/workflows/pages.yml` para publicar estáticos con Pages.

## Uso del motor remoto

En Ajustes, introduce la URL base HTTPS (por ejemplo, `https://servidor.example/v1`), el nombre del modelo y, si el servidor lo exige, un token temporal. Activa expresamente el envío remoto y guarda. Cuando una petición se clasifique como compleja, MODIS enviará el mensaje actual y hasta seis interacciones recientes al endpoint configurado. No adjunta el almacén de memoria como contexto independiente; revisa el historial porque una respuesta anterior puede contener datos personales. El test de conexión envía un mensaje inocuo solo al endpoint elegido. La PWA no implementa Keychain y no guarda el token tras recargar.

## Cómo funciona offline

Sin una conexión remota habilitada, no se conecta a servicios externos. La interfaz puede responder consultas concretas y usar memoria/tareas, pero **no hay un LLM local, carga GGUF, búsqueda web ni generación de contenido**. Un mensaje que exceda estas funciones recibe una respuesta explícita de límite.

## Seguridad y almacenamiento

Las conversaciones, memoria, tareas y ajustes (excepto el token) se guardan en `localStorage` del navegador, sin cifrar. No guardes contraseñas ni información que requiera cifrado. Importar una copia sustituye los datos y requiere confirmación. Las actualizaciones futuras deberían migrar la memoria a SQLite protegida por el sistema y guardar credenciales nativas en Keychain.

## Pruebas

Ejecuta `node --test tests/router.test.js`. La suite comprueba el router local, memoria, tareas, selección del motor remoto, HTTPS, formato del endpoint y envío del token en el encabezado sin incluirlo en el cuerpo.

## Carpetas

- `index.html`, `css/styles.css`: UI responsive.
- `js/app.js`: coordinación de conversación y ajustes.
- `js/router.js`: comandos locales.
- `js/actions.js`: tareas y acciones locales.
- `js/hybrid-router.js`: selección local/remota.
- `js/server-connector.js`: cliente de chat compatible por HTTPS.
- `js/storage.js`: persistencia local versionada.
- `sw.js`, `manifest.webmanifest`: shell offline e instalación PWA.
- `tests/`: pruebas unitarias.
- `docs/`: arquitectura y límites/pliego por fases.
