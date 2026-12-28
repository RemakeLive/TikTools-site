---
title: "Consultar estadísticas por fechas"
docId: "user.points.statistics"
translationKey: "user.points.statistics"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "6f1793a73e4216e7aab714879acc299f7057086fa9735d81b8fe8ddaa9e13bb2"
translationRevision: "d08ac1ce5ce185165f459f99727ef3a3bec26bfb3fd06de41df6b8520d9f27c6"
order: 20
---

# Consultar estadísticas por fechas {#review-statistics-across-dates}

## Pruébalo aquí {#goal-and-prerequisites}

[Conexiones](../live/connections.md) → **Analíticas** → **Resumen**

<DemoFrame scenario="analytics" locale="es" title="Demo de analytics" />

## Consultar el período registrado {#query-the-recorded-period}

<TourFrame id="analytics" locale="es" title="Guía interactiva: Estadísticas" />

<DocSteps>

1. Escritorio → Usuario del creador → **Hoy** / **7 días** / **30 días** / **90 días**
2. Lee el intervalo mostrado y el número de sesiones antes de comparar resultados.
3. **Resumen** → **Regalos**
4. **Espectadores** → **Buscar espectadores…**
5. **Sesiones**

</DocSteps>

## Comprueba el resultado {#expected-result-and-status}

| Alcance | Resultado |
| --- | --- |
| Escritorio | Totales guardados por creador y fecha |
| Navegador | Sesión LIVE actual, hasta desconectar |
| **Puntos** | [tasas](rules.md) |

## Si algo falla {#recovery}

Si faltan datos, borra la búsqueda, amplía las fechas, confirma el creador y actualiza. Ante un error del host, conserva su código de diagnóstico y repite cuando se recupere la conexión. Vaciar el feed no borra estadísticas. Un directorio de datos nuevo no contiene historial anterior; consulta [copias de seguridad](../preferences/backups.md) para trasladar una instalación.

## Detalles y límites {#operational-details}

<details>
<summary>Cómo funciona</summary>

La página actual llama a la operación nativa `analytics.summary` con un creador y un intervalo. Lee agregados persistentes, incluidas sesiones registradas previamente; no se limita a los eventos que permanecen en el feed actual. La base de estadísticas guarda agregados y no una transcripción del chat.

En **Analíticas** verás a los 10 espectadores que más aportaron en el período elegido para ese creador. La búsqueda filtra ese subconjunto, no consulta todos los espectadores. Estos agregados persistentes tienen períodos y unidades distintos de los rankings de diamantes/likes de la sesión y del saldo de puntos. Conserva creador, fechas y métrica al exportar o comparar.

</details>
