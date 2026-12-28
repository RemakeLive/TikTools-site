---
title: "Respaldar y restaurar el trabajo local"
docId: "user.preferences.backups"
translationKey: "user.preferences.backups"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "fdd61ff0ec05b8e7a129025689ca9d1dc95b56a8160b8fcfe2574fa28caa6603"
translationRevision: "f52d5296e2086c0a6a21210d63f2fc0360368b510905035f8be8613efb35ab47"
order: 20
---

# Respaldar y restaurar el trabajo local {#back-up-and-restore-local-work}

## Antes de empezar {#goal-and-prerequisites}

Exporta los perfiles con la app abierta. Cierra RemakeLive Studio antes de copiar la carpeta de datos.

[copias en la nube](../cloud/account.md#back-up-to-your-account)

## Exportar definiciones reutilizables {#export-reusable-definitions}

| Exportar | Archivo |
| --- | --- |
| **Automatizaciones** · Perfil activo | `.tikprofile.json` |
| [Importar plantillas y administrar perfiles](../automations/templates.md) | `.tiktemplate.json` |

Inspecciona el archivo antes de compartirlo. Las plantillas pueden contener destinos y valores de configuración. Exportar un perfil no copia saldos, estadísticas, variables de ejecución, medios ni credenciales de cuenta.

## Copiar los datos locales {#copy-the-local-data}

| Sistema | Carpeta de datos |
| --- | --- |
| Windows | `%LOCALAPPDATA%\TikTools` |
| Linux | `${XDG_DATA_HOME:-~/.local/share}/TikTools` |

<DocSteps>

1. Detén la actividad LIVE y el servicio de colaboración y sal de RemakeLive Studio normalmente. Espera a que el host termine de escribir.
2. Copia la raíz y los directorios de datos, plugins, datos de plugins y almacén de plugins que se hayan configurado por separado a una carpeta fechada. Copia el directorio completo de bases cerradas, incluidos los archivos auxiliares SQLite presentes, en lugar de seleccionar solo un `.db`.
3. Conserva aparte los archivos de audio referenciados: las acciones guardan rutas, no los bytes del sonido. Anota versión y ubicaciones personalizadas junto a la copia.
4. Protege el respaldo porque la configuración puede incluir valores privados. La autenticación de Cloud permanece en el almacén del sistema operativo y no se transporta mediante esta copia.

</DocSteps>

## Restaurar y verificar {#restore-and-verify}

<DocSteps>

1. Conserva aparte la carpeta actual por si necesitas volver atrás.
2. Restaura con RemakeLive Studio cerrado. Abre una versión compatible.
3. Perfil activo → **Puntos** → **Variables** → [Configurar sonidos y voz](../plugins/audio.md)

</DocSteps>

## Si algo falla {#expected-result-status-and-recovery}

Las copias con la aplicación cerrada y las superficies indicadas están disponibles, sin garantía universal entre versiones. Cambios de Cloud no es un respaldo completo. Si la versión rechaza los datos, detente y recupera la copia preservada; reinstalar un ejecutable anterior no revierte una migración. Consulta [actualizaciones](../updates.md) y [solución de problemas](troubleshooting.md).

## Rutas predeterminadas {#operational-details}

<details>
<summary>Carpetas personalizadas</summary>

Los overrides individuales prevalecen sobre `TIKTOOLS_HOME`: `TIKTOOLS_DATA_DIR` contiene bases; `TIKTOOLS_PLUGINS_DIR`, paquetes; `TIKTOOLS_PLUGIN_DATA_DIR`, estado de plugins; `TIKTOOLS_PLUGIN_STORE_DIR`, almacén de paquetes. `TIKTOOLS_LOG_DIR` y `TIKTOOLS_TEMP_DIR` eligen logs y temporales. Los valores relativos parten del directorio de lanzamiento. Antes de copiar, consulta rutas efectivas con `tiktools api call system.info --json` y anota overrides heredados; copia datos/paquetes/estado con el host detenido, incluidos WAL/SHM existentes. Los logs son evidencia de soporte, no sustituyen las bases.

`system.info` informa home/dataDir efectivos; resuelve los demás directorios con el entorno real de lanzamiento del host, no otra terminal. Usa `system.health` para ready/pendientes analíticos y contadores de ingreso LIVE.

</details>
