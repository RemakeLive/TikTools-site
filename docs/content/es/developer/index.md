---
title: "Desarrollar RemakeLive Studio"
docId: "developer.overview"
translationKey: "developer.overview"
locale: "es"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "a0b942619d24aee828c37df71baa8550baae1e4cf05e35e65932cf64f78feb68"
translationRevision: "8cee5ca84f0dcd9f4b4946c68384b86f441a575df689cbbc3fc66ae61a3b1666"
order: 0
---

# Desarrollar RemakeLive Studio {#develop-tiktools}

Abre el entorno más sencillo que permita comprobar tu cambio.

[preparación de desarrollo](setup.md)

## Elige una entrada {#choose-an-entry-point}

| Trabajo | Entrada | Qué comprueba |
| --- | --- | --- |
| Componentes Vue y stores | Vite, Vitest y ControlClient inyectado | Comportamiento de interfaz; no valida ventanas nativas. |
| Integración de escritorio | `bun run start` | WebView de desarrollo e integración IPC. |
| Servicios nativos | Tests Cargo enfocados | Contratos del núcleo, persistencia y servicios. |
| Acceso en navegador local | `bun run dev` | Host nativo, adaptador local y Vite con emparejamiento. |
| [remakelive-studio-site](https://github.com/RemakeLive/remakelive-studio-site) | `bun run docs:dev` | VizePress · `docs/content` |
| Demo pública | Entrada propia y transporte simulado | Escenarios ficticios deterministas, no servicios externos. |

## Responsabilidad del código {#source-ownership}

- `crates/tiktools-core`: servicios, operaciones y SQLite. No depende de una WebView.
- `crates/tiktools-control-api`: registro, JSON-RPC, IPC y descubrimiento.
- `crates/tiktools-desktop`: Winit/Wry, puente del hilo de interfaz, ciclo de vida y recursos empaquetados.
- `src/web/app`: arranque, router y shell. `pages` compone `widgets` y `features`; `entities` contiene stores y contratos de dominio; `shared` reúne interfaz e infraestructura reutilizables.
- `src/automation/contracts/generated`: contratos de eventos versionados para el frontend, generados desde Rust. No vuelvas a escribir esos schemas en la demo o las guías.
- [tiktools-plugin-sdk](https://github.com/RemakeLive/remakelive-studio-plugin-sdk) · [plugins-example-tiktools](https://github.com/RemakeLive/remakelive-studio-plugins)

## Límites de contribución {#contribution-boundary}

Mantén explícitas las entradas nativa, de navegador local, controller remoto y demo. La ausencia del host nativo debe producir un error en una entrada real; nunca debe activar un mock silenciosamente. Libera listeners, suscripciones y temporizadores con su scope propietario. Conserva los lockfiles de Rust/Bun y los checks obligatorios de CI.

La instalación para usuarios pertenece a su [guía](../user/installation.md). Estos checks de desarrollo no prueban por sí solos conectividad real con TikTok, revisualización en un programa de transmisión, compatibilidad de la WebView nativa o colaboración entre dos equipos.
