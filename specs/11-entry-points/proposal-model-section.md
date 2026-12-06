# Propuesta: grupo Model del sidebar

Continúa `proposal.md` (punto 5, sidebar por intención). Hecho ya en local, sin commit: hub `/docs/getting-started/`, `/docs/build-with-agents/`, landing `/docs/`, guía del SDK movida a `/docs/zenwave-sdk/getting-started/`, sidebar mínimo (Start · Model · Build with Agents · Generate).

## Problema

- En Model están `/API-First/OpenAPI/` y `/API-First/AsyncAPI/`, pero son páginas de generación (OpenAPI Generator, controladores, WebTestClient, Karate, generador AsyncAPI). Ninguna explica el contrato como parte del modelo.
- Varias páginas del grupo ZenWave SDK son de modelado, no de generación.

## Decisiones

### Model queda así

1. ZFL Flow Language (sin cambios)
2. ZDL Domain Language (sin cambios)
3. Modeling Aggregates (sube desde SDK y se reescribe, ver abajo)
4. REST APIs (OpenAPI): la actual "Exposing a REST API", movida y renombrada
5. Events and commands (AsyncAPI): página nueva con la parte de modelado de "Producing Domain Events" y "Consuming Async Commands"

### Exposing a REST API → Model

- 11 de sus 12 ejemplos son ZDL → OpenAPI (yaml); solo 1 genera Java.
- `@rest`, `@get/@post/@put/@delete/@patch`, `@paginated`, uploads y downloads: es modelado del contrato.
- Sustituye a la página "OpenAPI and AsyncAPI" que se había planteado: no hay que escribirla.

### Producing Domain Events y Consuming Async Commands → se parten

- Su primera sección ("ZDL as Definition Language for AsyncAPI") va a la página nueva de Model, "Events and commands (AsyncAPI)": `withEvents`, `@asyncapi`, comandos recibidos.
- El resto (plugin Maven, productores, captor en memoria, listeners y tests) se queda en Generate, más corto, enlazando a la de Model.
- Es lo que más reescritura pide.

### Entities with JPA y Entities with MongoDB → se quedan en Generate

- Enseñan mapeo de persistencia (`relationship`, `@MapsId`, `@DBRef`, anidados), no dominio. La propia doc de ZDL dice que las relaciones son de persistencia.
- Se agrupan como "Persistence: JPA" y "Persistence: MongoDB".
- Su parte de dominio ("Relationships Between Aggregates") se enlaza desde Modeling Aggregates.

### API-First (OpenAPI, AsyncAPI) → bajan a Generate

- Como "API-First with OpenAPI" y "API-First with AsyncAPI".

### Modeling Aggregates: contenido

Mensaje: el estilo por defecto es data-centric con `rules`; rich aggregates es un patrón avanzado cuyo coste casi nunca compensa.

1. **Qué es un aggregate, en ZDL.** Raíz, frontera de consistencia, referencia por id, pequeño (los 7 puntos actuales, reducidos a 3–4). `@aggregate` y `service ... for (X)`.
2. **Por defecto: data-centric con rules.**
   - Aggregate con datos, service con los comandos, lógica en `rules` y `@invariant`.
   - `@lifecycle` / `@transition` para la state machine, sin pasar a rich.
   - El SDK genera la estructura y las guardas; las `rules` son la spec del agente; las invariantes quedan en el modelo.
   - Ejemplo completo (el `Order` de Getting Started o Arcadia).
3. **Rich domain aggregates (advanced).**
   - Qué son: `aggregate X (Entity) { ... }` con comandos y eventos dentro.
   - Cuándo: core subdomain complejo, invariantes que solo el aggregate puede proteger, mucha transición de estado.
   - Coste explícito: más clases (aggregate, mappers, eventos acumulados), carga y persistencia del aggregate entero, más curva de aprendizaje; en la mayoría de microservicios, sin beneficio frente a service + rules.
   - Comparación del mismo comando en los dos estilos (en `<details>` si es larga). El Java actual sirve para el lado rich.
   - Se mantiene: "If you don't know if you need it, you probably don't."
4. **Event sourced aggregates.** Breve, como variante de rich: comandos como handlers de eventos que reconstruyen el estado. Decir que no cubre el almacenamiento. Puede ser una nota dentro de 3.
5. **Cómo elegir.** Tabla: data-centric / rich / event sourced × cuándo / qué escribes en ZDL / qué implica en el código.
6. **Relaciones entre aggregates.** Referencia por id frente a relación; enlace a la sección de la página de JPA.
7. **Siguiente.** Qué genera el SDK para cada estilo (Backend Application) y cómo implementa el agente las `rules` (Build with agents).

Además:
- Reparto con la referencia de ZDL: esta página es el "cuándo"; ZDL es la sintaxis. Enlaces cruzados.
- Enfoque de modelo, no de SDK: "ZDL models three kinds of aggregates", no "ZenWave SDK supports…".
- Limpieza: quitar emojis 💡 y corregir erratas ("genereate", "stepper", "This is and extension").

### Persistence: una sola página

- JPA y MongoDB no dan para dos páginas: se unifican en "Persistence" (en Generate), con una sección por cada una.

### API Testing: sin grupo propio

- El grupo "ZenWave & API Testing" desaparece.
- Spring WebTestClient y KarateDSL pasan a ser secciones de una sola página "API Testing" dentro de Generate.

### Platform: grupo propio, desplegable con tres páginas

1. **Overview.** Qué es ZenWave Platform y cómo instalarla: VS Code, vscode.dev (y github.dev), IntelliJ.
2. **For modeling.** Casi un manual de usuario con screenshots: primero qué puedes hacer, luego cómo conseguirlo. Editar y validar ZDL/ZFL, qué diagramas se pueden visualizar (preview como documento, diagramas de clases y state machines, EventFlow, sequence diagrams por outcome), lanes, vistas de flujo y de sistemas, etc.
3. **For navigating** (o "Architecture World Model", nombre por decidir). Cómo conectarla con el YAML maestro (architecture manifest) de tu organización, o cómo crear uno, y visualizarlo. Qué tiene en VS Code instalado y qué en vscode.dev, y las diferencias entre ambos.

- Posible cuarta, **For generating**: no está claro que haga falta. Solo explicaría los botones Run encima de la configuración de los plugins, en VS Code e IntelliJ, que generan el código. Probablemente no da para página propia; queda como duda.
- Hoy todo está en una sola página, `/zenwave-platform/`: se reparte en estas tres.
- El enlace "IDE" de la cabecera y del footer ya apunta a `/zenwave-platform/`; se revisa si cambia a "Platform" o a la Overview.

### La página "ZenWave SDK" sale de Generate

- Es una presentación general (modelos, DDD, API-First, data on the inside/outside, flujo de trabajo) más que una página de generación. Tiene contenido valioso: no se borra.
- **La página se mantiene**, con su URL `/docs/zenwave-sdk/`. No se elimina ni se redirige.
- Su parte conceptual se puede reutilizar en `/docs/` (ver Start). Dónde queda la página en el sidebar y qué se hace con su parte práctica (instalación, lista de plugins, features, estructura del código generado): pendiente.

### Start: estructura de las dos primeras páginas

1. **Documentation (`/docs/`): overview y mapa de navegación.**
   - Qué es ZenWave: un modelo, tres usos (escribirlo y verlo, generarlo, implementarlo con agentes).
   - Los lenguajes y su papel: ZFL para flujos de negocio, ZDL para cada bounded context (data on the inside), OpenAPI/AsyncAPI para los contratos (data on the outside). Diagrama de lenguajes actualizado con ZFL. Reutiliza la parte conceptual de la página ZenWave SDK.
   - El flujo de trabajo: descubrir → modelar → validar y ver → generar la estructura (opcional) → implementar las `rules` con agentes → tests.
   - Cómo está organizada la doc: una línea y tarjeta por grupo del sidebar.
   - Por dónde empezar según quién eres.
2. **Getting Started (`/docs/getting-started/`)**: como está ahora (instalar Platform, `orders.zdl`, verlo y romperlo con lint, elegir camino), con una línea al principio que enlaza a `/docs/`.

## Sidebar resultante

```
Start         Documentation · Getting Started
Model         ZFL · ZDL · Modeling Aggregates · REST APIs (OpenAPI) · Events and commands (AsyncAPI)
Build with Agents   Build with agents · Spec-Driven Development
Generate      Generate your first service · Backend Application
              Producing Domain Events · Consuming Async Commands
              Persistence (JPA, MongoDB) · API Testing (WebTestClient, Karate)
              API-First with OpenAPI · API-First with AsyncAPI
              Customizing Generated Code · Build Your Own Customization
SDK Plugins   (sin cambios)
Platform      Overview · For modeling · For navigating / Architecture World Model  (¿For generating?)
Examples      (sin cambios)
```

## URLs

- Las páginas que cambian de grupo conservan su URL (solo cambia el sidebar), salvo decisión contraria. Si se mueven URLs, redirects en `src/redirects.json`.

## TODO

- [ ] Crear un diagrama nuevo de "data on the inside / data on the outside" (ZFL arriba, ZDL dentro de cada bounded context, OpenAPI/AsyncAPI entre ellos) que sustituya a `/images/SDK-ModelingLanguages.{light,dark}.png`, versiones light y dark. Lo usan `/docs/` y el post del overview original del SDK.

## Pendiente de decidir

- Si "Events and commands (AsyncAPI)" se escribe antes o después de reescribir Modeling Aggregates.
- Dónde va la página ZenWave SDK en el sidebar y qué se hace con su parte práctica.
- Platform: nombre de la tercera página y si hace falta "For generating".
- TODOs de `/docs/build-with-agents/`: paso de test data y aviso de que zenwave-sdd es nuevo.
- README de zenwave-sdd: enlace a la CLI apunta a `/docs/getting-started/`, debería ir a `/docs/zenwave-sdk/getting-started/` (11c).
