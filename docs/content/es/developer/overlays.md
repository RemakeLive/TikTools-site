---
title: "SDK de widgets, gateway y límites de overlays"
docId: "developer.overlays"
translationKey: "developer.overlays"
locale: "es"
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "23fdfbf7a7f93a64920ca0019cfd14e3de5d3b6215cebd8e04da1f6a88eec6a8"
translationRevision: "c4b5b73ea28527125ab4eac3a3b444ef6506a2815c8609e3b05ccca034e752e1"
order: 170
---

# SDK de widgets, gateway y límites de overlays {#widget-sdk-gateway-and-overlay-boundaries}

## Objetivo y requisitos {#goal-and-prerequisites}

Se aplica a las versiones de escritorio que incluyen [#490](https://github.com/RemakeLive/TikTools-app/pull/490). Las anteriores pueden conservar el editor. Para OBS, instala el plugin opcional Event Gateway desde Plugins y actívalo. La app de escritorio no incluye un editor de widgets.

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

Mantén privadas las URL antiguas con tokens. En el gateway actual del mismo origen, conserva el ID y elimina el token del fragmento. Actualiza la fuente existente y verifica un evento de prueba en OBS. Evita incluir credenciales en la URL o las capturas.

## Recuperación {#recovery}

Antes de migrar un paquete antiguo, prepara todos los manifiestos y archivos JavaScript y CSS fuera del directorio activo. Al crear el directorio privado se cambia el origen de todos los ID. Los archivos ausentes devuelven 404 aunque sigan en el paquete anterior.

Si la salida está en blanco, revisa el puerto y restaura los archivos de una copia fiable con el mismo ID. Si no tienes copia, conserva los archivos originales y recopila diagnósticos.

## Detalles de operación {#operational-details}

Ejecuta la prueba del gateway real en el repositorio de plugins con Rust y Chromium instalados. Verifica la URL en OBS con eventos en vivo por separado.

```sh
bun x --no-install playwright test --config src/widgets/playwright.gateway.config.ts
```
