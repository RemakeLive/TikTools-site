---
title: "Menús"
docId: "developer.components.menus"
translationKey: "developer.components.menus"
locale: "es"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "d63613d38a102b6f2d1680a575b2ed36617931b212a5c1a9c2ae2c001b0ccab5"
translationRevision: "535fb494889702bec8ecbfc70fa25ed3fbdd7fd0384e47262c1b9f98a089f98e"
---

# Menús {#menus}

<span id="purpose"></span>

Agrupa comandos secundarios en un menú anclado. Mantén disponible el disparador y restaura el foco al cerrar.

## Probar el ejemplo {#example}

Elige Guardar y comprueba que aparece `save`. Abre el menú otra vez y pulsa <kbd>Esc</kbd>.

<DemoFrame scenario="settings" locale="es" route="/components/menus" title="Ejemplo de Menús" />

## Accesibilidad y recuperación {#accessibility}

Prueba con teclado y en una ventana estrecha. Si la vista se bloquea, reinicia la demo. [Todos los componentes](index.md)

## Detalles de operación {#keyboard-contract}

Revisa [teclado, excepciones del diálogo y nombres/tooltip](../i18n-accessibility.md#operational-details). Comprueba foco inicial/retorno en el flujo completo, incluidos diálogos no cerrables y borradores desmontados.

## Código ejecutable {#source}

<<< @/../examples/menus.vue

## API {#api}

<!--@include: @/../.generated/components/menus.es.md-->
