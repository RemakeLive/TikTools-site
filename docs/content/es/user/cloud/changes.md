---
title: "Revisar cambios según el área"
docId: "user.cloud.changes"
translationKey: "user.cloud.changes"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "24e7a503001f5ebf207593019937b5b80d2cd47ba024cb494c81516ca42b0728"
translationRevision: "d2efec11638302f397c9236198a820b2a6fe095991a0b687ac668ddabeb1b388"
order: 20
---

# Revisar cambios según el área {#review-changes-by-area}

## Pruébalo aquí {#goal-and-prerequisites}

**Automatizaciones** → **Eventos** → **Cambios**

<TourFrame id="changes" locale="es" title="Demo de cloud" />

## Revisar Eventos y Acciones localmente {#review-events-and-actions-locally}

Lee el aviso: esta área compara las definiciones actuales con una referencia conservada en este dispositivo. La primera visita con datos cargados crea esa referencia, por lo que puede no mostrar diferencias.

<DocSteps>

1. Selecciona un registro añadido, modificado o eliminado e inspecciona los valores anterior y posterior.
2. Usa **Marcar como revisado** únicamente para convertir la sección actual en la nueva referencia local. No sube definiciones ni aprueba ejecución delegada.

</DocSteps>

[Respaldar y restaurar el trabajo local](../preferences/backups.md)

Usa **Restablecer a la versión sincronizada** solo si deseas recuperar la referencia. Para un registro recién añadido, lo elimina; para uno modificado o borrado, restaura la definición conservada. Exporta antes si necesitas guardar el estado actual.

## Revisar Variables y Plugins explícitamente {#review-variables-and-plugins-explicitly}

| Alcance | Resultado |
| --- | --- |
| **Variables** | [Variables](../automations/variables.md) → [cuenta autenticada](account.md) |
| **Plugins** | Revisa los plugins seleccionados y los ajustes pendientes antes de sincronizar. |
| [biblioteca y editor](../overlays/index.md) | Guardar revisión |

## Resolver un cambio de la biblioteca del propietario {#resolve-an-owner-library-change}

<DocSteps>

1. Lee la línea de la operación en la parte superior (por ejemplo, Importar perfil) y las tarjetas de antes/después. El texto indica cuántos eventos y acciones se ven afectados; se aplican juntos como una operación atómica. Un registro nuevo se puede renombrar antes de guardarlo.
2. Selecciona **Aplicar cambios revisados** para confirmar. Cambiar de perfil solo modifica qué registros están activos: los registros fuera del perfil elegido se desactivan, no se eliminan.

</DocSteps>

## Si algo falla {#expected-result-status-and-recovery}

No crees una operación sustituta para esquivar un resultado sin confirmar; lee primero la biblioteca actual.

| Dónde | Qué hacer |
| --- | --- |
| **Leer biblioteca actual** | **Usar esta biblioteca revisada** |
| Ya enviado | **Conservar resultado original y cerrar** |

## Detalles de operación {#operational-details}

<details>
<summary>v1 → v2</summary>

Antes de preparar/migrar v1 → v2, respalda datos y coordina versiones compatibles en todos los dispositivos. En setup prepara, comprueba compatibilidad y previsualiza; revisa conteos seleccionados, pendientes, conflictos y solo-v1 sin asumir sincronización. Exigir cabecera de época es irreversible para escrituras v2 de toda la cuenta y puede rechazar equipos antiguos. Un timeout de barrera es ambiguo; repetirla vuelve a avanzarla. Recarga estado de época/migración y vista previa antes de actuar. Leer época no prueba escrituras anteriores completadas.

En Eventos y Acciones, los cambios se comparan en este equipo. Si caduca una comparación de variables o plugins, vuelve a cargarla y verifica la cuenta y la revisión. Si falta un plugin, revisa el inventario y genera otra vista previa. Ante un resultado incierto, conserva el ID y consulta el historial. Revisa los datos originales y la versión en la nube antes de continuar. Reanudar la revisión no envía cambios. Si no puedes confirmar el resultado, detente sin repetir la operación.

</details>
