---
title: "Diagnósticos y evidencia segura"
docId: "developer.diagnostics"
translationKey: "developer.diagnostics"
locale: "es"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "2e3ecc443a7575455d7e3e948a7f0255cfbc2f1b3af0ccb005fcfdf3784e38ae"
translationRevision: "dfa6bbc5ae67567d9e9ef529b344f8c93527a8461943aa556ec271a485cb403a"
order: 130
---

# Diagnósticos y evidencia segura {#diagnostics-and-safe-evidence}

<span id="goal-and-prerequisites"></span>

Reproduce el fallo en un host privado. Anota el transporte y elimina las credenciales de los registros.

[transporte](transports.md)

## Inspeccionar un fallo {#inspect-a-failure}

<DocSteps>

1. Abre la acción contextual del estado de la conexión, plugin, sincronización o actualizador afectado. El foco de teclado muestra la acción de registros igual que el cursor.
2. Filtra por origen, nivel y texto; inspecciona contexto y número de repeticiones.
3. Copia las entradas seleccionadas o filtradas que expliquen el problema. Revisa las exportaciones antes de compartirlas.
4. Compara la salud nativa con lo observado en el frontend:

</DocSteps>

```sh
target/debug/tiktools --json system info
target/debug/tiktools --json system health
target/debug/tiktools --json system doctor
```

La comprobación de LIVE desconectado puede omitirse. Una capacidad compilada no demuestra disponibilidad real. En escritorio el panel no es modal; las pantallas estrechas usan `/debug` con destino de regreso. La exportación nativa utiliza `system.saveFile`; el navegador descarga localmente.

## Entender la retención {#understand-retention}

`src/web/shared/diagnostics/log.ts` limita el historial a 2.000 entradas y 2 MiB de UTF-8 serializado. Eventos consecutivos iguales de un origen/entidad en cinco segundos se combinan con un contador. La ocultación ocurre antes de retener datos e incluye credenciales reconocibles y secretos de URL; no siempre detecta valores arbitrarios sin etiqueta de terceros. No añadas ajustes completos, cookies, parámetros RPC ni cuerpos HTTP al recolector.

## Resultado esperado y estado {#expected-result-and-status}

El visor ofrece historial acotado de sesión y navegación contextual, no auditoría duradera. Recargar o desmontar libera la memoria. Borrar el historial no elimina el error de conexión ni repara su causa. Los identificadores de solicitud Cloud ayudan a correlacionar sobres seguros; la cobertura depende de los recolectores instalados y no garantiza capturar todo error nativo o de registro.

## Verificación y recuperación {#verify-and-recover}

Ejecuta `bun scripts/task.ts test web diagnostics` y consulta el [código del recolector](https://github.com/RemakeLive/TikTools-app/tree/remake/src/web/shared/diagnostics). Reproduce ocultación, descarte y repeticiones con valores sintéticos. Ante conflictos, órdenes inciertas o credenciales vencidas, vuelve al flujo propietario de recuperación. Copiar un diagnóstico recoge evidencia; nunca repite acciones ni aprueba confianza nueva.
