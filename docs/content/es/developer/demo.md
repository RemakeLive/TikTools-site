---
title: "Arquitectura y límites de la demo web"
docId: "developer.demo"
translationKey: "developer.demo"
locale: "es"
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "4a53c85f02746cd8d61600ee71b8ba9e72ae75e2cb5ee2212f2d6b59c3bf24e7"
translationRevision: "9694ec69f2a8942142d4041e253e5df558d123d1f828585b26dd7c27bfd2bb41"
order: 140
---

# Arquitectura y límites de la demo web {#browser-demo-architecture-and-limits}

<span id="goal-and-prerequisites"></span>

Prueba aquí los controles de conexión y eventos. La guía usa ejemplos locales del catálogo publicado, sin cargar la app ni llamar a la API.

<GuideWalkthrough ids="webConnection webEvents" />

## Componentes y Markdown {#components-and-markdown}

Pega este ejemplo en Markdown. La guía hereda el idioma de la página. Usa los ID de `api/v1/site-api.json`.

```vue
<GuideWalkthrough ids="webConnection webEvents" />
```

Para probar el panel de Vue con datos ficticios, añade un `DemoFrame`. Ajusta el idioma y elige un panel compatible con el escenario. Usa `TourFrame` para recorrer la interfaz.

```vue
<DemoFrame scenario="connection" locale="es" panel="connection" title="Practica tu primera conexión LIVE" />
```

## Compilar e inspeccionar {#build-and-inspect}

Edita las guías en `src/web/features/guided-help/tours/` de `TikTools-app`. Compila la demo y exporta el catálogo.

```sh
bun ci
bun scripts/task.ts demo build
bun scripts/build/generate-site-artifacts.ts
```

En `TikTools-site`, actualiza los datos de `docs/contracts/` y comprueba los seis idiomas.

```sh
bun ci
bun run docs:check
bun run site:build
```

## Conservar el límite de aplicación {#preserve-the-application-boundary}

Usa una instancia por marco. Verifica origen, ventana e instancia antes de aceptar un control de reproducción. Rechaza las llamadas RPC arbitrarias.

<span id="expected-result-and-status"></span>

## Recuperación y verificación {#recovery-and-verification}

Reinicia un marco. El otro debe conservar el progreso. Detén la prueba si la simulación envía eventos reales o contacta con un servicio en directo. [Pruebas](testing.md)
