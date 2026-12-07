# Revisión tras la publicación del 2026-12-07

Une lo que estaba repartido en otros sitios: el inventario de textos (`text-inventory.md`), las propuestas de 11 (`proposal.md`, `proposal-model-section.md`), los `TODO(ivan)` que hay dentro de las páginas y las preguntas que te he ido dejando en la conversación.

---

## 1. Páginas a revisar por texto mío (de más a menos)

Lo que importa es cuánta prosa y cuánta voz mía hay en la entrada de cada página: título, subtítulo, primeros párrafos y argumento.

| # | Página | Qué es mío | Cambio |
|---|---|---|---|
| 1 | [Overview](../../src/content/docs/ZenWave360/Docs-Index.mdx) `/docs/` | La introducción de las capas de visibilidad, los puntos Edit/Build/Connect, la sección "Shortening the DDD feedback loop" y los 6 pasos. Lo iteramos juntos y parte es tuya. | Reescrita |
| 2 | [Getting Started](../../src/content/docs/ZenWave360/Getting-Started.mdx) | Toda la página: la introducción, "Now break something…" y la sección 4, "Implement your model". El modelo de Order lo diseñamos juntos. | Nueva |
| 3 | [Events and commands](../../src/content/docs/ZenWave360/Events-And-Commands.mdx) | Toda la página. Se reescribió hoy: definición de evento y comando, eventos externos e internos, `@asyncapi` con y sin `api`, `@listener` con y sin `zdl`. | Nueva y reescrita hoy |
| 4 | [Existing projects](../../src/content/docs/ZenWave360/Existing-Projects.mdx) | Toda la página: "Code shows structure, not intent", la tabla de preguntas y "tools for the facts, the agent for the meaning". | Nueva |
| 5 | [Spec-Driven Development](../../src/content/docs/ZenWave360/Spec-Driven-Development.mdx) | Unas 80 líneas nuevas, con el primer párrafo, los principios 2, 5 y 6 y la comparación con MDA. Es la página con más opinión mía. | Reescrita |
| 6 | [AI-assisted domain modeling](../../src/content/docs/ZenWave360/Build-With-Agents.mdx) | Toda la página. Hay una frase que choca con tu posicionamiento (ver punto 2.1). | Nueva y renombrada |
| 7 | [ZenWave SDK](../../src/content/docs/SDK/ZenWaveSDK.mdx) | La introducción, "How generation works" y "Next steps". Ahora incluye "Generate your first service", que es tuya y está movida. Tiene el diagrama nuevo. | Fusionada hoy |
| 8 | [Platform: Architecture world model](../../src/content/docs/Platform-World-Model.mdx) | La introducción, "explicit, connected and navigable" y la tabla de consumidores. | Nueva |
| 9 | [Platform: overview](../../src/content/docs/zenwave-platform.mdx) y [For modeling](../../src/content/docs/Platform-Modeling.mdx) | Las introducciones y la frase de que IntelliJ está en mantenimiento. | Reescritas |
| 10 | [Home](../../src/pages/index.astro) | La sección "The proof", con las cifras y los 14k tokens, y el cierre "How can I help?". El hero es de los dos. | Cambiada hoy |
| 11 | [Modeling Aggregates](../../src/content/docs/SDK/Aggregates.mdx) | El subtítulo, la definición en 4 puntos y "The default: data-centric aggregates with rules". | Reescrita |
| 12 | [Backend Application](../../src/content/docs/SDK/BackendApplication.mdx) | El recorrido del shopping cart, unas 160 líneas. | Reescrita |
| 13 | [Build Your Own Customization](../../src/content/docs/SDK/BuildYourOwnCustomization.mdx) | Toda la guía, unas 115 líneas. | Nueva |
| 14 | Ejemplos de Arcadia (el overview y 4 páginas) | Las entradas. Puede que alguna frase venga de tus artículos. | Nuevas |
| 15 | [REST APIs](../../src/content/docs/SDK/Exposing-REST-API.mdx), [Persistence](../../src/content/docs/SDK/Persistence.mdx), [API Testing](../../src/content/docs/API-Testing/API-Testing.mdx) | El subtítulo, el primer párrafo y el aviso sobre los contratos de la API. | Retocadas |
| 16 | [API-First with AsyncAPI](../../src/content/docs/API-First/AsyncAPI.mdx) | Casi nada mío: es la fusión de tus tres páginas, reordenadas. | Fusionada hoy |

El detalle frase a frase está en [text-inventory.md](text-inventory.md), que es de antes de las fusiones de hoy.

---

## 2. Decisiones pendientes tuyas

### 2.1 Texto
1. **El papel de `rules`.** Tu posicionamiento es que los agentes construyen a partir de todo el modelo y que `rules` es una parte menor. Hay frases que dicen otra cosa:
   - AI-assisted domain modeling: "The business `rules` in the models are what it implements."
   - ZenWave SDK, en la introducción: "What the model states in plain language, the `rules`, is left for you or your coding agent to implement."
   - En el inventario aparecen más casos, por ejemplo Backend Application: "the rules in the model guide the last mile".
2. **Enlaces que siguen diciendo "Build with agents".** Están en las cards del Overview, en "Where to start" y en "Learn more". ¿Se renombran a "AI-assisted domain modeling"?
3. **Cierre de la home.** "Get in touch" sale dos veces, en el párrafo y en el botón. Propuesta: dejar el párrafo en "Want help bringing this approach to your team?" y el botón en "Get in touch →".
4. **Decisiones de producto escritas como hechos. Confírmalas:**
   - "IntelliJ is in maintenance and will not get feature parity with VS Code" (Platform).
   - "The old generators are going to be deprecated" (Existing projects).
   - "Klinical: migrated to Spring Boot 4, some tests still fail" (ejemplos).

### 2.2 Contenido técnico
5. **API-First with AsyncAPI documenta `spring-cloud-streams3`.** Ese plugin está sustituido por AsyncAPI Generator y se va a retirar. Hay que pasar la configuración de Maven y los ejemplos al plugin nuevo.
6. **Regresión en la sincronización de plugins.** En `asyncapi-spring-cloud-streams3`, un enlace relativo ahora apunta a GitHub develop. Hay que arreglarlo en `scripts/sync-plugin-docs.mjs` o en el README.
7. **13 páginas de plugins que solo cambian en saltos de línea (LF/CRLF).** Decidir si entran en el commit.
8. **Diagrama de "data on the inside / data on the outside"** con ZFL arriba, en versiones light y dark. Sustituiría a `SDK-ModelingLanguages.png` en `/docs/` y en el post del overview original.

### 2.3 Propuesta 11 sin cerrar
9. **Platform:** el nombre de la tercera página y si hace falta una cuarta, "For generating".
10. **AI-assisted domain modeling:** el paso de los datos de test y un aviso de que zenwave-sdd es nuevo.
11. **README de zenwave-sdd (11c):** el enlace de la CLI tiene que ir a `/docs/zenwave-sdk/#generate-your-first-service`, y la rama `spec/l-sync-from-site` está sin push.

### 2.4 Otros
12. **El documento sobre el landing de agentic-engineering** sigue pendiente de revisar: https://claude.ai/artifact/LcDDM1ize9fgqdufY7USWY. Trata de dónde colocarlo y de qué le falta a ZenWave.

---

## 3. TODO(ivan) dentro de las páginas (comentarios que no se ven)

| Página | Qué hay que confirmar |
|---|---|
| [ddd-examples.mdx:35](../../src/content/docs/Examples/ddd-examples.mdx#L35) | Si la imagen `customer-address-jpa` sirve para el ejemplo de outbox, y el texto "Kotlin version of…" de Kustomer. |
| [eda-examples.mdx:101](../../src/content/docs/Examples/eda-examples.mdx#L101) | La sintaxis de `@zdl` con varios valores y la ruta del `.http`. |
| [Platform-Modeling.mdx:28](../../src/content/docs/Platform-Modeling.mdx#L28) | Si existe el autocompletado de ZDL/ZFL. Ahora mismo se describe como objetivo. |
| [Platform-Modeling.mdx:81-82](../../src/content/docs/Platform-Modeling.mdx#L81) | Los nombres de los comandos de la versión publicada, y las capturas. |
| [Platform-World-Model.mdx:62](../../src/content/docs/Platform-World-Model.mdx#L62) | Si se pone un manifest de ejemplo o se enlaza a arcadia-editions-architecture. |
| [Platform-World-Model.mdx:97-98](../../src/content/docs/Platform-World-Model.mdx#L97) | "Without installing anything" en web, y las diferencias entre escritorio y navegador. |
| [Platform-World-Model.mdx:108-109](../../src/content/docs/Platform-World-Model.mdx#L108) | El nombre de la CLI para agentes y la instalación del MCP. |
| [Platform-World-Model.mdx:121](../../src/content/docs/Platform-World-Model.mdx#L121) | "Provision infrastructure": si se enlaza a una herramienta o se quita. |
| [BuildYourOwnCustomization.mdx:48](../../src/content/docs/SDK/BuildYourOwnCustomization.mdx#L48) | No hay ninguna customización para lenguajes fuera de la JVM probada de principio a fin. |
| [BuildYourOwnCustomization.mdx:228](../../src/content/docs/SDK/BuildYourOwnCustomization.mdx#L228) | Cómo se ejecuta la generación fuera de la JVM: `MainGenerator` o jbang. |
| [BuildYourOwnCustomization.mdx:248](../../src/content/docs/SDK/BuildYourOwnCustomization.mdx#L248) | Repositorio para publicar customizaciones y si se resuelven desde `~/.m2` o desde repositorios propios. |

---

## 4. Para el commit de hoy

- **Ficheros nuevos que tienen que entrar:** `public/images/sdk/`, con los SVG del árbol del SDK y sus `.mmd`.
- **Ficheros que no son míos y no deberían entrar:** `.serena/` y `TransactionalOutBoxWithAsyncAPIAndSpringModulith.excalidraw.svg`.
- **Documentos de trabajo:** `specs/11-entry-points/text-inventory.md` y este fichero. Entran solo si quieres tenerlos en el repo.
- **Verificación pendiente:** compilar y pasar `check:links` después de los cambios de la home de hoy.
