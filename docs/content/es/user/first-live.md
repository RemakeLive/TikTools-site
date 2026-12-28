---
title: "Primera conexión LIVE"
docId: "user.start.first-live"
translationKey: "user.start.first-live"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "65a2b36cd6d19fe68f4391e3b4fc9d6a51ab78bce04033c9ca953864df7dfae1"
translationRevision: "a59427c2b83993d7e815ca9852eb52c12893f2fff50fa56c57dc74ec41bdcdb1"
order: 30
---

# Primera conexión LIVE {#first-live-connection}

## Pruébalo aquí {#goal-and-prerequisites}

Cada panel usa datos ficticios independientes. Para seguir un LIVE público de TikTok, [conéctate desde la web](web-app.md#connect) con tu cuenta.

## Conectar {#connect}

**Conexiones** → `demo_creator` → **Conectar** → **En vivo**

<DemoFrame scenario="connection" locale="es" panel="connection" title="Practica tu primera conexión LIVE" />

## Comprueba el resultado {#expected-result}

**Feed en vivo** → Selecciona un comentario → Comprueba el espectador y la hora

<DemoFrame scenario="feed" locale="es" panel="feed" title="Reconoce los primeros eventos en el feed" />

## Monitoreo y reconexión {#monitoring-and-reconnecting}

| Dónde | Qué hacer |
| --- | --- |
| **Vigilar y conectar automáticamente** | **Esperando el LIVE** → **Consultando creador** |
| **Reconectar** | Mismo creador |
| **Desconectar** | Cambiar de creador |

## Si algo falla {#recovery}

Si el creador está desconectado, confirma que la sala está en directo antes de reintentar. Ante errores de autenticación o de límite de solicitudes, revisa **Diagnósticos** y sigue la condición de reintento indicada; repetir clics no repara una sesión caducada en el servicio.

<DocCallout title="Mantén privadas las cookies de sesión" tone="warning">

Si la sala requiere una cookie de sesión, introdúcela solo en el campo oculto del escritorio. Nunca la compartas.

</DocCallout>

[Administrar conexiones LIVE](live/connections.md) · [Leer e inspeccionar el feed LIVE](live/feed.md)
