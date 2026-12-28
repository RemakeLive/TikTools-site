---
title: "Listas y tablas"
docId: "developer.components.collections"
translationKey: "developer.components.collections"
locale: "es"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "fc5444b035386095310ebdee2a871812570bfbabb062e34d3ac0e70670b2c333"
translationRevision: "b38f979099a7b0a90714d0e9df6f8bc59c182dbeacb14e46a60ecdfe11a44ed9"
---

# Listas y tablas {#lists-and-tables}

<span id="purpose"></span>

Selecciona claves estables y activa registros con teclado o puntero. Ordenar cambia el modelo; el responsable entrega las filas ordenadas.

## Probar el ejemplo {#example}

Selecciona una fila y ordena por **#**. La lista y la tabla deben conservar la misma selección.

<DemoFrame scenario="settings" locale="es" route="/components/collections" title="Ejemplo de Listas y tablas" />

## Accesibilidad y recuperación {#accessibility}

Prueba con teclado y en una ventana estrecha. Si la vista se bloquea, reinicia la demo. [Todos los componentes](index.md)

## Detalles de operación {#operational-details}

El ejemplo conserva estado en el padre. Sort de tabla es modelo enlazado que ordena tres filas mediante computed; el encabezado cambia orden y selección conserva ID. Los editores de pestañas guardan borradores fuera del hijo con key: escribir, cambiar y volver conserva cada borrador. Pestaña/diálogo no los persisten. Elige estado padre, contenido montado o KeepAlive expresamente.

## Código ejecutable {#source}

<<< @/../examples/collections.vue

## API {#api}

<!--@include: @/../.generated/components/collections.es.md-->
