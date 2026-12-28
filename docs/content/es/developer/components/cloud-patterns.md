---
title: "Patrones de revisión Cloud"
docId: "developer.components.cloud-patterns"
translationKey: "developer.components.cloud-patterns"
locale: "es"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "74f2c58571d3a2b00bda5e9af5259d618e40e5fcd1665e6afc7e14f768f17014"
translationRevision: "e4e988cb7a6ae498e177eab70aba4a4e8f6f44a6f8677771667ce204474ed32d"
---

# Patrones de revisión Cloud {#cloud-review-patterns}

<span id="purpose"></span>

Revisa valores locales y remotos antes de una operación explícita. Los adaptadores reales controlan cuenta, revisión y rechazo de respuestas obsoletas.

## Probar el ejemplo {#example}

Abre la revisión. Compara los tres valores de **Rose** antes de resolver el conflicto. La prueba solo usa memoria.

<DemoFrame scenario="settings" locale="es" route="/components/cloud-patterns" title="Ejemplo de Patrones de revisión Cloud" />

## Accesibilidad y recuperación {#accessibility}

Prueba con teclado y en una ventana estrecha. Si la vista se bloquea, reinicia la demo. [Todos los componentes](index.md)

## Código ejecutable {#source}

<<< @/../examples/cloud-patterns.vue

## API {#api}

<!--@include: @/../.generated/components/cloud-patterns.es.md-->
