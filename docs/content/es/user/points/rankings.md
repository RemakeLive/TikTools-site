---
title: "Entender rankings y competiciones"
docId: "user.points.rankings"
translationKey: "user.points.rankings"
locale: "es"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f9fada312e1b14d01b8a74f0a7b654ec2dade95617fee33b198353134da6c8d3"
translationRevision: "8e3dbc00f8d119a4fcb10b02396c63a092897e14159faf53a6c2af1efb03eb77"
order: 30
---

# Entender rankings y competiciones {#understand-rankings-and-competitions}

## Pruébalo aquí {#goal-and-prerequisites}

[Puntos](rules.md) · [feed LIVE](../live/feed.md)

<DemoFrame scenario="points" locale="es" panel="points" title="Prueba rankings y puntos de espectadores" />

## Elegir la vista {#use-the-right-view}

| Dónde | Qué hacer |
| --- | --- |
| **Puntos** | Busca un espectador y ordena por puntos, nivel o identificador. |
| **Feed en vivo** | Compara los rankings de diamantes y de Me gusta. |
| Fuente de navegador | [Superposiciones](../overlays/index.md) |

## Configurar un ranking experimental {#configure-an-experimental-ranking}

El espacio dedicado **Rankings y competiciones** es experimental. Su ruta de frontend es `#/rankings`, pero está oculto deliberadamente en la navegación principal y no se recupera como pestaña de inicio.

<details>
<summary>Más opciones</summary>

Si tu entorno permite acceder a ese espacio, comienza con un creador, una sala, agrupación por usuario y una ventana de sesión. Añade una métrica anunciada, como `live.like` / `like.count`, con peso `1`. Establece un límite de resultados moderado y crea la definición. El formulario también admite ventanas móviles y diarias, con límites de duración y eventos o un desplazamiento horario explícito.

Lee la instantánea resultante antes de añadir fuentes. Pausar y reanudar afectan a la recopilación; reiniciar borra intencionalmente el estado del ranking. Las opciones de competición y las fuentes de votos tienen restricciones de agrupación propias. No supongas que reiniciar puntos reinicia una competición ni que toda agrupación personalizada admite cualquier métrica.

</details>

## Comprueba el resultado {#expected-result-and-status}

Un chat puede sumar puntos sin aportar diamantes ni me gusta. Revisa la sala y el período antes de comparar totales.

## Si algo falla {#recovery}

Si no hay puntuaciones, revisa creador, sala, fuente activa, ventana y pausa. Retira combinaciones incompatibles en lugar de inventar campos. Conserva datos mediante [copias de seguridad](../preferences/backups.md) antes de reiniciar e incluye el ID de definición y el código de diagnóstico al informar de un fallo.

## Detalles y límites {#operational-details}

La tabla de Puntos solicita 100 espectadores y filtra/ordena solo las filas recibidas. Refrescar u ordenar por nombre no consulta toda la base. Los rankings del feed muestran 10 filas por sesión de creador/sala: diamantes de regalos en General y cantidades en Me gusta, con seguimiento limitado a 5.000 espectadores. No representan puntos guardados. Compara unidades y límites de sesión antes de comparar totales.

## Operaciones de línea de comandos {#command-line-operations}

<details>
<summary>Ver comandos y opciones</summary>

[referencia completa de comandos](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-ranking.es.md-->

<!--@include: @/../.generated/cli-domain-competition.es.md-->

</details>
