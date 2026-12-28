---
title: "Vista y diff JSON"
docId: "developer.components.json"
translationKey: "developer.components.json"
locale: "es"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "06949811040a896616691add1488b3fe1a68f17f662697fe3b80f9effc374d65"
translationRevision: "392bbeb311ca207d2441efcb5db7b07931e801f34ac72b4fa9e7fcd5fd3056ff"
---

# Vista y diff JSON {#json-view-and-diff}

<span id="purpose"></span>

Inspecciona JSON acotado como código o árbol y compara cambios. Los valores se escapan y los documentos grandes se truncan con aviso visible.

## Probar el ejemplo {#example}

Busca `enabled` en el árbol. Revisa el cambio de `false` a `true` y comprueba que `title` sigue igual.

<DemoFrame scenario="settings" locale="es" route="/components/json" title="Ejemplo de Vista y diff JSON" />

## Accesibilidad y recuperación {#accessibility}

Prueba con teclado y en una ventana estrecha. Si la vista se bloquea, reinicia la demo. [Todos los componentes](index.md)

## Código ejecutable {#source}

<<< @/../examples/json.vue

## API {#api}

<!--@include: @/../.generated/components/json.es.md-->
