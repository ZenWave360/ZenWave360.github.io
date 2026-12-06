# Propuesta: puntos de entrada y CTAs (para hablar mañana)

## Diagnóstico

- No son tres productos en paralelo. Es **un artefacto (el modelo)** y tres formas de usarlo:
  - **escribirlo y verlo**: los lenguajes ZDL/ZFL/OpenAPI/AsyncAPI más el editor de Platform;
  - **generarlo**: el SDK, determinista;
  - **implementarlo con agentes**: `rules` + zenwave-sdd.
  - El navegador del world model es otra capa: para equipos y arquitectura, no para empezar.
- Hoy el embudo está invertido:
  - la CTA principal ("Generate your first service") pide JDK, Maven y Spring Boot antes de que el usuario haya visto un modelo;
  - Getting Started se titula "with ZenWave SDK" y dice "Editor support is optional", pero el editor de VS Code ya tiene release y es lo más visual que tenemos;
  - no existe `/docs/` como landing, así que cada componente entra por una puerta distinta.
- Referencias:
  - **Prisma** tiene el mismo problema (ORM OSS + Postgres + Studio + hosting). Lo resuelve con una sola frase de plataforma y el ORM como "shared contract" que une el resto. Nuestro análogo es el modelo.
  - **Kiro** no vende SDD como producto: es una sección transversal ("Verified against your intent") que enlaza a `/docs/specs`. Es justo lo que pides: SDD en primer plano, pero sin ser la puerta.
  - **Supabase** tiene una landing de docs con caminos por intención ("Connect a framework", "Build your backend"…), no por producto.

## Propuesta

### 1. Hero de la home
- H1 sin cambios: "Model your domain. / Generate the boring parts."
- Subtítulo destacado: "Use your domain models as specs for your agents."
- Eyebrow: cambiar "Model-driven development for Spring Boot" por "Domain models as specs". Spring Boot baja al bloque del SDK.
- **CTA primaria: "Write your first model →"**, que lleva a un quickstart nuevo, *model-first*. Sin JDK. Sale en unos 5 minutos.
- **CTA secundaria: "See a model become a service"**, al ejemplo shopping-cart, que ya está enriquecido con `rules`. Enseña el resultado sin mandar a la página agéntica.
- Status line: Plugins · Build your own generator · Spec-Driven Development (como enlace pequeño, no como puerta).

### 2. Sección justo debajo: "One model, three uses"
Tres tarjetas, en este orden:

| | Qué | CTA |
|---|---|---|
| **Model** | ZDL/ZFL, `rules`, editor y visualizador en VS Code | Write your first model |
| **Generate** | Anti-slop: "the way to avoid AI slop code is to generate less code with AI". El SDK hace el ~80% aburrido de forma determinista, sin tokens. Java/Kotlin/Quarkus beta, o build your own | Generate a service |
| **Build with agents** | `rules` como spec de la última milla; zenwave-sdd instala skills para Claude/Codex/Grok | Hand it to your agent |

- Esto sustituye la sección anti-slop separada que pedía la spec 09: el argumento vive en la tarjeta Generate o en una banda corta debajo.
- La página SDD queda como el "por qué" detrás de la tercera tarjeta, no como entrada.

### 3. Platform (world model) se queda donde está
- Sigue siendo "Building in public" y "Get in touch", más abajo en la home.
- La parte del editor del modelo ya aparece en la tarjeta Model y enlaza a `/zenwave-platform/#domain-model-editor-and-visualizer`.

### 4. Getting Started pasa a ser un hub con bifurcación
- `/docs/getting-started/` (nuevo y corto):
  1. instalar ZenWave Platform en VS Code (o vscode.dev);
  2. escribir un ZDL pequeño con `rules` y verlo como diagrama;
  3. **elegir camino**:
     - **A. Generate**: el contenido actual se mueve a `/docs/zenwave-sdk/getting-started/` ("Generate your first service"), con redirect de anclas si hace falta;
     - **B. Agents**: instalar zenwave-sdd y pasarle el modelo al agente (el bloque de instalación del README).
- Así nadie necesita JDK para "empezar", y los dos caminos parten del mismo modelo.

### 5. Sidebar por intención, no por producto

```
Start         Getting Started · Write your first model
Model         ZDL · ZFL · OpenAPI · AsyncAPI   (API-First se absorbe aquí)
Generate      ZenWave SDK · Generate your first service · Backend Application · … · Customizing · Build your own generator
              SDK Plugins (subgrupo)
Agents        Spec-Driven Development · zenwave-sdd · (Testing con agentes, si aplica)
Platform      Editor & visualizer · World model navigator
Examples      DDD · EDA: Arcadia · EDA Examples
```

### 6. Landing `/docs/`
Una página tipo Supabase con las mismas tres tarjetas y Examples. Es la puerta que hoy falta, y la home y el sidebar apuntan a ella.

### 7. Meta y title
- Title: "ZenWave 360 | Domain models as specs, for agents and generators".
- Description: modelo → spec → código determinista + agentes.

## Decisiones para mañana (con mi recomendación)

1. **CTA primaria model-first** (sin JDK) en vez de la instalación del SDK. → **Sí.**
2. **El quickstart exige VS Code + Platform.** → **Sí**: ya tiene release, y vscode.dev sirve sin instalar nada. Alternativa: cualquier editor + `jbang zw -p Lint`.
3. **Tres puertas: Model / Generate / Build with agents.** El world model queda como capa aparte. → **Sí.**
4. **zenwave-sdd está listo para ser una puerta pública.** → **Confirmar.** Su README enlaza a `/docs/ai-assisted-model-driven-development/` (redirect viejo); habría que apuntarlo a `/docs/spec-driven-development/`. Además, la rama `spec/l-sync-from-site` está sin push.
5. **Reestructurar el sidebar por intención.** Toca muchas URLs, pero con redirects es seguro. Alternativa mínima: solo renombrar los grupos y añadir Start/Agents.
6. **Spec 09 (F) se reescribe** con esto antes de que tú hagas la home. → **Sí**: yo hago F0 (quickstart, hub, `/docs/` y sidebar) y tú la home.

## Si apruebas: specs paralelizables
- **11a** quickstart model-first + hub Getting Started + mover la guía SDK (agente).
- **11b** landing `/docs/` + sidebar por intención + redirects (agente).
- **11c** README de zenwave-sdd: enlaces y push de la rama (agente, pequeño).
- **09** home: tú, sobre los URLs de 11a y 11b.
