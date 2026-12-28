---
title: "Importar plantillas y administrar perfiles"
docId: "user.automations.templates"
translationKey: "user.automations.templates"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "21980d7265394aee9c2a9f676bd6f94e4b8ece3679bd2d4510bcb32eff04a414"
translationRevision: "fa748ca04a504ea3308901910a712390bcc4aa2878f1f9ba980cdffa3f1b9300"
order: 50
---

# Importar plantillas y administrar perfiles {#import-templates-and-manage-profiles}

## Pruébalo aquí {#goal-and-prerequisites}

**Automatizaciones**

<DemoFrame scenario="automation" locale="es" panel="automation" title="Prueba el espacio de automatizaciones" />

## Elegir la superficie adecuada {#choose-the-right-surface}

| Archivo | Contenido |
| --- | --- |
| `.tiktemplate.json` | **Evento** → **Acciones** |
| `.tikprofile.json` | Grupo de plantillas |

## Revisar e importar {#review-and-import}

<TourFrame id="automationTemplates" locale="es" title="Guía interactiva: Plantillas de reglas" />

<DocSteps>

1. Abre el diálogo correspondiente y elige un archivo o pega JSON compatible. Comprueba el nombre preparado y su origen antes de continuar.
2. Para una plantilla, inspecciona disparador, tipos de acción y parámetros. Para un perfil, revisa también el número de entradas y los parámetros comunes.
3. Sustituye destinos de ejemplo, rutas de medios e identificadores por valores adecuados a tu instalación. No pegues credenciales en archivos que vayas a compartir.
4. Comprueba cada interruptor antes de aplicar. Si falta `enabled`, el registro puede quedar activo.
5. Aplica/importa explícitamente y espera el resultado.
6. Comienza con una prueba que solo registre texto o inspecciona primero las definiciones. Las pruebas de HTTP, audio, puntos y plugins pueden ejecutar efectos.
7. Antes de confirmar perfil, revisa que se habilitan miembros destino y deshabilitan los demás, incluidos registros sueltos y miembros antes desactivados.

</DocSteps>

## Comprueba el resultado {#expected-result-and-status}

Parámetros como <code v-pre>{{ params.giftName }}</code> se resuelven al aplicar la plantilla. Referencias como <code v-pre>{{ event.user.uniqueId }}</code> permanecen para cada evento; las [variables globales](variables.md) aportan valores compartidos durante la ejecución.

## Si algo falla {#recovery}

Si el JSON es inválido, sigue los errores del analizador y comprueba el tipo de documento: renombrar cualquier JSON no lo convierte. Ante conflictos de revisión, actualiza la biblioteca antes de repetir. Conserva el perfil exportado conocido y consulta [copias de seguridad](../preferences/backups.md) para los datos que la exportación no incluye.

## Detalles y límites {#operational-details}

<details>
<summary>Importación y activación</summary>

Importar plantilla manual primero guarda un documento de catálogo; aplicarla crea acciones/eventos enlazados. El parser usa true si falta `enabled` y la aplicación conserva esos valores. Importar perfil manual también prepara sus entradas para revisión del propietario. El catálogo Cloud guarda plantillas; un perfil Cloud prepara mutación con procedencia. Ni el origen ni una vista previa correcta garantizan desactivación universal. Revisa comparación final y estados guardados. En CLI usa expresamente `tiktools template import file.tiktemplate.json --disabled` o `tiktools template profile-import file.tikprofile.json --disabled`.

Cambiar perfil modifica activación: confirmar habilita miembros destino y deshabilita todas las acciones/eventos ajenos, incluidos registros sueltos. Miembros destino previamente desactivados pueden activarse. Revisa ambas listas antes de confirmar. Los efectos requieren disparadores, condiciones y runtime; el cambio no envía sincronización Cloud por sí mismo.

</details>

<details>
<summary>Plantillas de plugins</summary>

Los plugins instalados también pueden aportar plantillas de reglas de solo lectura a este catálogo. Se fusionan mientras el plugin está instalado, activado y disponible, aparecen junto a las plantillas del host sin convertirse en copias del usuario y desaparecen cuando el plugin se desactiva o desinstala. Gestiónalas desde el plugin en lugar de borrar una plantilla personalizada. En ventanas de menos de 600 px, las tarjetas de plantillas se reducen a sus iconos; usa la búsqueda o amplía la ventana cuando necesites comparar descripciones.

</details>

## Operaciones de línea de comandos {#command-line-operations}

<details>
<summary>Ver comandos y opciones</summary>

[referencia completa de comandos](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-template.es.md-->

</details>
