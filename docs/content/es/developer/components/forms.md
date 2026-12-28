---
title: "Formularios"
docId: "developer.components.forms"
translationKey: "developer.components.forms"
locale: "es"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "03012440d572ceb96a61ec06cc2830789e6836d4bb70f38c35898dddaa37856d"
translationRevision: "efdc840a5f9de3b96ec641f546aa0e0bf572d7ed6e19cc06a27cf45990266f27"
---

# Formularios {#forms}

<span id="purpose"></span>

Asocia etiquetas, ayudas y errores al control real. Las filas admiten asociación automática y atributos explícitos del slot.

## Probar el ejemplo {#example}

Elige el estado de error. Enfoca el campo obligatorio y verifica que el error llega al control mediante `controlAttrs`.

<DemoFrame scenario="settings" locale="es" route="/components/forms" title="Ejemplo de Formularios" />

## Accesibilidad y recuperación {#accessibility}

Prueba con teclado y en una ventana estrecha. Si la vista se bloquea, reinicia la demo. [Todos los componentes](index.md)

## Detalles de operación {#operational-details}

`BaseSchemaForm` controla modelo JSON, no persistencia. Pasa schema, `uiHints.fields`, `fieldOptions`, `fieldErrors`, `suggestionsFor` y `openMediaPicker` opcionales. Un hint usa `showIf:{key,equals,notEquals}` para visibilidad; `advanced` agrupa campos opcionales. El propietario carga opciones dinámicas y conserva selección. Errores van por campo; seleccionar medios reales necesita picker suministrado. El ejemplo combina textarea/media condicional y grupo. Los valores aceptados actualizan modelo; al guardar sigue validación de dominio/host.

`BaseFormRow` infiere un input salvo `group=true`. El slot publica `controlAttrs:{id,aria-describedby,aria-invalid,aria-required}` para el control real. Con varios usa `group`, nombra cada hijo y no repitas el mismo id; ayuda/error se asocian al grupo. `useSplitAttrs` dirige class/style al contenedor y demás atributos/listeners al control. File upload acepta un archivo y comprueba tamaño/tipo configurados; falla limpiando modelo y mostrando error. Seleccionar archivo no es subirlo remotamente.

## Código ejecutable {#source}

<<< @/../examples/forms.vue

## API {#api}

<!--@include: @/../.generated/components/forms.es.md-->
