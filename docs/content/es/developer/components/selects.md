---
title: "ComboBox y SearchSelect"
docId: "developer.components.selects"
translationKey: "developer.components.selects"
locale: "es"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "8effc4d2fc192cf5eda7c3bda3ff8684472e5b1cf3bd07c2497768f55bfbab9c"
translationRevision: "98bf2409e0c02c510b85e5a97cda495da0f3e9094cf906274b7e1cf05ad4c24a"
---

# ComboBox y SearchSelect {#combobox-and-searchselect}

<span id="purpose"></span>

Elige un valor estable entre opciones etiquetadas. SearchSelect busca etiquetas y valores; un valor seleccionado desconocido se muestra tal cual.

## Probar el ejemplo {#example}

Elige la segunda opción. El buscador y el desplegable comparten el valor. Cambia uno y comprueba el otro.

<DemoFrame scenario="settings" locale="es" route="/components/selects" title="Ejemplo de ComboBox y SearchSelect" />

## Accesibilidad y recuperación {#accessibility}

Prueba con teclado y en una ventana estrecha. Si la vista se bloquea, reinicia la demo. [Todos los componentes](index.md)

## Detalles de operación {#operational-details}

Incluye la opción seleccionada durante carga para mostrar su etiqueta; si falta se ve el valor crudo. `search` emite la consulta para búsqueda remota opcional del propietario, manteniendo búsqueda interna por etiqueta/valor. Flechas/Home/End recorren opciones activas y Enter elige la fila. Con `allowCustom`, confirmar texto lo recorta; Escape cancela la edición. Prueba ID sin cargar, filas deshabilitadas y valor personalizado además de selección correcta.

## Detalles de operación {#keyboard-contract}

Revisa [teclado, excepciones del diálogo y nombres/tooltip](../i18n-accessibility.md#operational-details). Comprueba foco inicial/retorno en el flujo completo, incluidos diálogos no cerrables y borradores desmontados.

## Código ejecutable {#source}

<<< @/../examples/selects.vue

## API {#api}

<!--@include: @/../.generated/components/selects.es.md-->
