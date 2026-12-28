---
title: "Diagnosticar una operación fallida"
docId: "user.preferences.troubleshooting"
translationKey: "user.preferences.troubleshooting"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "219f29f73093c6fc891e78e2d0ba6397b9e870f54249cca12a6172492239c359"
translationRevision: "025578cc2bf47b939aa506ffd01f4494d68acff3f94febe0a4d85641f8988224"
order: 30
---

# Diagnosticar una operación fallida {#diagnose-a-failed-operation}

## Pruébalo aquí {#goal-and-prerequisites}

**Diagnósticos**

<TourFrame id="diagnostics" locale="es" title="Demo de diagnostics" />

[copia](backups.md)

## Inspeccionar la evidencia cercana {#inspect-the-nearest-evidence}

<DocSteps>

1. **Ver logs**
2. Filtra por origen, nivel o texto.
3. Selecciona la entrada pertinente y conserva hora, código, identificadores de solicitud/entidad y descripción breve. Despliega los detalles disponibles.
4. Copia los diagnósticos filtrados o exporta el informe de texto. Si falla el portapapeles o la exportación, utiliza el texto alternativo mostrado. Revísalo antes de compartir y elimina tokens, cookies, enlaces de invitación y contenido privado.
5. Incluye una reproducción breve: página, creador/perfil/plugin seleccionado, acción, resultado esperado y resultado real. Indica si ocurrió antes o después de actualizar.

</DocSteps>

## Aislar fallos comunes {#isolate-common-failures}

| Dónde | Qué hacer |
| --- | --- |
| **Feed en vivo** | **Todo** → **Reanudar desplazamiento automático** → [conexión](../live/connections.md) |
| **Automatizaciones** | Perfil activo → **Eventos** → **Acciones** → **Ejecuciones recientes** |
| **Plugins** | [Instalar y administrar plugins](../plugins/index.md) |
| **Actualizaciones de la aplicación** | [vía manual](../updates.md) |

## Comprueba el resultado {#expected-result-and-status}

Windows · WebView2 / Linux · WebKitGTK → [requisitos](../requirements.md)

## Si algo falla {#recovery}

Repite después de corregir la causa concreta. Ante conflictos de revisión, carga y revisa el estado guardado actual. Si una orden remota queda sin confirmar, inspecciona su historial/estado antes de enviarla otra vez: el efecto puede haberse producido pese al tiempo de espera. Si falla el inicio, informa de paquete, versión y registro; evita borrar el directorio de datos.

## Archivos de registro {#operational-details}

Si no aparece ventana, revisa `tiktools.log` nativo en `%LOCALAPPDATA%/TikTools/logs` en Windows o `${XDG_DATA_HOME:-~/.local/share}/TikTools/logs` en Linux. `TIKTOOLS_HOME` cambia la raíz y `TIKTOOLS_LOG_DIR` sustituye el directorio de logs. Si falla el propio registro, puede no existir archivo; conserva el error de terminal/inicio disponible. Los logs nativos no garantizan la redacción de la UI: revisa todo antes de compartir.

<details>
<summary>Retención y exportación</summary>

Diagnósticos es un registro UI en memoria, limitado a 2.000 entradas o 2 MiB. Agrupa repeticiones dentro de cinco segundos. Muestra inicialmente 100; exportar incluye todas las entradas filtradas, mientras **Limpiar** borra el registro entero. Copia/exporta antes de cerrar, reiniciar, limpiar o cambiar/cerrar una cuenta Cloud conocida: esos cambios vacían este historial.

</details>

## Operaciones de línea de comandos {#command-line-operations}

<details>
<summary>Ver comandos y opciones</summary>

[referencia completa de comandos](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-system.es.md-->

</details>
