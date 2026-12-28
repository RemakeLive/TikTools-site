---
title: "Leer e inspeccionar el feed LIVE"
docId: "user.live.feed"
translationKey: "user.live.feed"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "e6baa6972a22c3d56e9b7e7da61c40d192208e571ca9e7f5d95a329eb854abea"
translationRevision: "3a11db491eb6ac6e52290788e2fd1d1a01e1115a55f4ebf3c2bbe65a5cb9b63b"
order: 20
---

# Leer e inspeccionar el feed LIVE {#read-and-inspect-the-live-feed}

## Pruébalo aquí {#goal-and-prerequisites}

[conexión LIVE](connections.md) → **Feed en vivo** → **Chat** → `Luna`

<DemoFrame scenario="feed" locale="es" title="Demo de feed" />

## Inspeccionar la actividad {#inspect-activity}

<DocSteps>

1. **Pausar desplazamiento automático** → Se detiene el desplazamiento. Siguen llegando eventos y se ejecutan las reglas.
2. Selecciona un evento para abrir su inspector.
3. Selecciona el nombre o avatar de un espectador para revisar su perfil registrado.
4. **Todo** → **Reanudar desplazamiento automático**

</DocSteps>

## Comprueba el resultado {#expected-result-and-status}

Comprueba el evento y el espectador. Si falta una insignia, el rol puede ser desconocido.

[Analíticas](../points/statistics.md)

## Si algo falla {#recovery}

Si no ves eventos, elimina filtros, reanuda el desplazamiento y revisa la conexión. Una sala tranquila puede funcionar correctamente. Reconectar al mismo creador conserva el contexto; cambiarlo lo sustituye. **Limpiar feed** vacía el feed de trabajo y no reinicia puntos ni estadísticas. Investiga los avisos mediante [diagnósticos](../preferences/troubleshooting.md), sin asumir que cada fila ausente representa una pérdida del evento original.

## Detalles y límites {#operational-details}

<details>
<summary>Roles e historial</summary>

Las filas de chat, chat de emotes y regalos pueden mostrar insignias **MOD** o **SUB** cuando TikTok informa que esa persona es moderadora o suscriptora del creador actual. Una fila sin insignia no prueba el estado contrario porque la plataforma puede omitir un valor desconocido. Los filtros de automatización pueden inspeccionar `event.user.isModerator` y `event.user.isSubscriber`; un valor `null` o ausente significa desconocido, no falso.

Esta versión conserva hasta 300 eventos en pantalla y prepara hasta 900 mientras espera la presentación. Expulsa primero la fila no regalo más antigua; solo expulsa regalos cuando no quedan otros tipos. Un regalo antiguo puede permanecer más que un chat reciente. Pausar el desplazamiento no detiene la entrada ni garantiza conservarla. Los filtros no recuperan filas expulsadas; un aviso de pérdida indica una vista incompleta, no autorización para repetir puntos o acciones.

</details>
