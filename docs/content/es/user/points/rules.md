---
title: "Configurar reglas de puntos"
docId: "user.points.rules"
translationKey: "user.points.rules"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "ca0d6c1387483c298255d18520d0f830f6334ad72a897d17a9024af98db176bb"
translationRevision: "e7d1902e6e3361fcaffaf0f198c651c72127352361642959725b84a945ad219a"
order: 10
---

# Configurar reglas de puntos {#configure-point-rules}

## Prueba un mensaje {#goal-and-prerequisites}

**Puntos** → **Reglas de puntos** → **Mensajes de chat** → 1

<DemoFrame scenario="points" locale="es" panel="points" title="Explora las reglas y los saldos de puntos" />

## Definir cómo se obtienen puntos {#set-the-earning-policy}

<TourFrame id="points" locale="es" title="Guía interactiva: Puntos" />

| Ajuste | Ejemplo |
| --- | --- |
| **Nombre de la moneda** | `Stars` |
| **Mensajes de chat** | 1 |
| **Me gusta** | 0.1 |
| **Bono de suscriptor** | 0 % |
| **Puntos por nivel** | 100 |

**Guardar reglas** → **Reglas guardadas**

## Comprueba el resultado {#expected-result-and-status}

Conecta desde [Conexiones](../live/connections.md), observa un mensaje de chat nuevo en el [feed](../live/feed.md), pulsa **Actualizar clasificación** y busca a ese espectador.

| Prueba | Resultado |
| --- | --- |
| **Mensajes de chat** | 1 × 1 = **+1** |
| **Me gusta** | 10 × 0.1 = **+1** |

<DocCallout title="Compara el saldo resultante" tone="info">

Una automatización que también asigne puntos puede sumar una segunda asignación. Si un espectador recibe más que el punto aislado del chat, revisa las fuentes habilitadas y las automatizaciones activas.

</DocCallout>

## Si algo falla {#recovery}

Comprueba primero el interruptor de la fuente, la tasa guardada y el identificador del espectador. Los controles de reinicio se bloquean durante conexiones LIVE activas o en curso. Desconecta antes de un reinicio planificado, lee su confirmación y conserva una [copia con la aplicación cerrada](../preferences/backups.md) antes de borrar saldos acumulados.

## Restablecer puntos {#operational-details}

<DocCallout title="Entiende el alcance del reinicio" tone="warning">

El menú de una fila reinicia a un espectador a 0 puntos y nivel 1 y añade un marcador de reinicio. **Restablecer todos los puntos** afecta a todos los espectadores guardados en esta instalación, de todos los creadores: pone todos los saldos a 0 y los niveles a 1 y elimina el historial de transacciones de puntos. Conserva los registros de espectadores y los contadores acumulados, y no limpia el feed ni Analíticas. Desconecta el LIVE, exporta una copia con la aplicación cerrada y lee el alcance antes de confirmar.

</DocCallout>

<details>
<summary>Tarifas y ajustes</summary>

Las tasas de regalos y likes usan las cantidades de contribución recibidas. Por ejemplo, una contribución de `10` likes con una tasa de `0.1` puntos por like produce `1` punto antes de cualquier bonificación aplicable. Una fila mostrada en el feed no equivale necesariamente a una unidad de contribución. Cambiar las tasas establece la política de las asignaciones posteriores; no recalcula el pasado.

Los ajustes manuales positivos usan el bono de suscriptor guardado: +100 con un bono del 50 % otorga +150 a un suscriptor. Un ajuste de −100 no recibe ese bono; los saldos se detienen en cero. Comprueba el saldo resultante en lugar de asumir que el delta introducido es exacto. La tabla solo busca en su instantánea de los 100 primeros; no encontrar un nombre no demuestra que el espectador no tenga un registro guardado.

</details>

## Operaciones de línea de comandos {#command-line-operations}

<details>
<summary>Ver comandos y opciones</summary>

[referencia completa de comandos](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-points.es.md-->

</details>
