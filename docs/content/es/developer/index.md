---
title: "Desarrollar TikTools"
docId: "developer.overview"
translationKey: "developer.overview"
locale: "es"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "3aca8ab5cd308855f57e5e9e8ff6b81bb3b3ff37253c545b75271ffd5aa2533e"
translationRevision: "c7517de69a16b0c739b5a75045c4f3cbff2d620b0d47ce338a3dbe701059a766"
order: 0
---

# Desarrollar TikTools {#develop-tiktools}

Abre el entorno más sencillo que permita comprobar tu cambio.

[preparación de desarrollo](setup.md)

## Elige una entrada {#choose-an-entry-point}

| Trabajo | Entrada | Qué comprueba |
| --- | --- | --- |
| Componentes Vue y stores | Vite, Vitest y ControlClient inyectado | Comportamiento de interfaz; no valida ventanas nativas. |
| Integración de escritorio | `bun run start` | WebView de desarrollo e integración IPC. |
| Servicios nativos | Tests Cargo enfocados | Contratos del núcleo, persistencia y servicios. |
| Acceso en navegador local | `bun run dev` | Host nativo, adaptador local y Vite con emparejamiento. |
| [TikTools-site](https://github.com/RemakeLive/TikTools-site) | `bun run docs:dev` | VizePress · `docs/content` |
| Demo pública | Entrada propia y transporte simulado | Escenarios ficticios deterministas, no servicios externos. |

## Responsabilidad del código {#source-ownership}

- `crates/tiktools-core`: servicios, operaciones y SQLite. No depende de una WebView.
- `crates/tiktools-control-api`: registro, JSON-RPC, IPC y descubrimiento.
- `crates/tiktools-desktop`: Winit/Wry, puente del hilo de interfaz, ciclo de vida y recursos empaquetados.
- `src/web/app`: arranque, router y shell. `pages` compone `widgets` y `features`; `entities` contiene stores y contratos de dominio; `shared` reúne interfaz e infraestructura reutilizables.
- `src/automation/contracts/generated`: contratos de eventos versionados para el frontend, generados desde Rust. No vuelvas a escribir esos schemas en la demo o las guías.
- [tiktools-plugin-sdk](https://github.com/RemakeLive/tiktools-plugin-sdk) · [plugins-example-tiktools](https://github.com/RemakeLive/plugins-example-tiktools)

## Límites de contribución {#contribution-boundary}

Mantén explícitas las entradas nativa, de navegador local, controller remoto y demo. La ausencia del host nativo debe producir un error en una entrada real; nunca debe activar un mock silenciosamente. Libera listeners, suscripciones y temporizadores con su scope propietario. Conserva los lockfiles de Rust/Bun y los checks obligatorios de CI.

La instalación para usuarios pertenece a su [guía](../user/installation.md). Estos checks de desarrollo no prueban por sí solos conectividad real con TikTok, representación en OBS, compatibilidad de la WebView nativa o colaboración entre dos equipos.
