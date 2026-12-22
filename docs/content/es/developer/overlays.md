---
title: "SDK de widgets, gateway y límites de overlays"
docId: "developer.overlays"
translationKey: "developer.overlays"
locale: "es"
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "67c8c1532f4009f8735fad9308dae59f1af33348a7c5a95f2b795e8276424874"
translationRevision: "5354f2d008c24e62c64e09a83e32f2c28818bf6680c137ec8fee5439e411b5df"
order: 170
---

# SDK de widgets, gateway y límites de overlays {#widget-sdk-gateway-and-overlay-boundaries}

## Objetivo y requisitos {#goal-and-prerequisites}

Para OBS, instala el plugin opcional Event Gateway desde Plugins y actívalo. La app de escritorio no incluye un editor de widgets.

## Añadir una plantilla {#add-a-template}

El editor del repositorio del plugin es experimental. Cada fuente necesita su manifiesto, JavaScript compilado y CSS. Iniciar el gateway no recupera un documento perdido.

Compila y prueba el entorno de widgets en el repositorio del plugin. Los comportamientos se definen en `src/widgets/runtime/behavior/factory.ts`

[RemakeLive/plugins-example-tiktools](https://github.com/RemakeLive/plugins-example-tiktools)

```sh
bun install --frozen-lockfile
bun run widgets
bun run test
```

## Protocolo del gateway {#gateway-protocol}

`src/widgets/shared/gateway-client.ts` controla autenticación, suscripciones, latido, reconexión y huecos. Los widgets consumen sobres canónicos, sin conectarse directamente a TikTok. `/ws/widgets` es distinto de la superficie completa para clientes externos. Analiza los mensajes mediante el módulo compartido y conserva el límite de credenciales sin pasar un token completo por la WebView principal.

## Resultado esperado y estado {#expected-result-and-status}

Actualiza la fuente existente y verifica un evento de prueba en OBS. Evita incluir credenciales en la URL o las capturas.

## Recuperación {#recovery}

Si la salida está en blanco, revisa el puerto y restaura los archivos de una copia fiable con el mismo ID. Si no tienes copia, conserva los archivos originales y recopila diagnósticos.

## Detalles de operación {#operational-details}

Ejecuta la prueba del gateway real en el repositorio de plugins con Rust y Chromium instalados. Verifica la URL en OBS con eventos en vivo por separado.

```sh
bun x --no-install playwright test --config src/widgets/playwright.gateway.config.ts
```
