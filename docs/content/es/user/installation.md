---
title: "Instalar en Windows o Linux"
docId: "user.start.installation"
translationKey: "user.start.installation"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "bfde662fa0d1a5901c516c3b916668fcd5d712be0b327b39f11736fa350a1b30"
translationRevision: "3be5fe863ff122d2df52e28d1782cd78c6dad72fd665266fe613b97d7df92212"
order: 20
---

# Instalar en Windows o Linux {#install-windows-or-linux}

## Antes de empezar {#goal-and-prerequisites}

[versiones de GitHub](https://github.com/RemakeLive/remakelive-studio/releases)

<DocRequirements title="Antes de empezar">

- Revisa los [requisitos del sistema](requirements.md) y elige un paquete compatible con tu equipo.
- Cierra cualquier instancia abierta de RemakeLive Studio antes de sustituir la aplicación.
- Lee las notas de la versión y conserva su `SHA256SUMS.txt` para verificar la descarga.
- Antes de probar otra versión, respalda el directorio de datos con la aplicación detenida.

</DocRequirements>

## Elige un paquete {#choose-a-package}

<DocTabs label="Elige tu sistema">

<template #windows>

| Paquete | Uso |
| --- | --- |
| `installer.exe` | Windows x86_64 · WebView2 |
| `ZIP` | Carpeta portátil |

[Instrucciones para Windows](#windows)

</template>

<template #linux>

| Paquete | Uso |
| --- | --- |
| `installer.AppImage` | Linux x86_64 · `chmod +x` |
| `installer.deb` | Debian / Ubuntu |
| `TAR.GZ` | Carpeta portátil |

[Instrucciones para Linux](#linux)

</template>

</DocTabs>

## Windows {#windows}

<DocSteps>

1. Descarga el instalador x86_64 y verifica su checksum.
2. Ejecuta el instalador con la cuenta de usuario que utilizará RemakeLive Studio. Instala WebView2 si se solicita.
3. Abre RemakeLive Studio. Entra en **Ajustes → General** para elegir el idioma de la interfaz.
4. Si usas un ZIP portátil, extrae todo el directorio. Conserva `web/` y los demás recursos empaquetados junto al ejecutable; no ejecutes un EXE copiado por separado.

</DocSteps>

## Linux {#linux}

<DocSteps>

1. Descarga el AppImage, DEB o archivo portátil correspondiente y verifica su checksum.
2. Para AppImage, permite su ejecución desde el gestor de archivos o aplica `chmod +x` al archivo descargado y ábrelo.
3. Para DEB, instálalo con el gestor de paquetes del sistema para que se resuelvan sus dependencias de ejecución.
4. Para TAR.GZ, extrae el directorio completo y ejecuta su ejecutable de escritorio con los recursos empaquetados intactos.

</DocSteps>

## Comprueba el resultado {#expected-result}

RemakeLive Studio abre sin conexión. Los datos se guardan aparte de la instalación, normalmente en `%LOCALAPPDATA%/TikTools` en Windows o `~/.local/share/TikTools` en Linux.

## Si algo falla {#recovery}

Si el paquete falla antes de mostrar una ventana, revisa los diagnósticos y los errores de bibliotecas ausentes antes de modificar cuentas o migraciones. Antes de probar otra versión, respalda el directorio de datos con la aplicación detenida. Reinstalar un ejecutable antiguo no revierte migraciones de la base de datos. Continúa con el [primer LIVE](first-live.md) o las [actualizaciones](updates.md).

## Detalles y límites {#operational-details}

Si la ventana no llega a abrirse, usa el log nativo `tiktools.log`: Windows `%LOCALAPPDATA%/TikTools/logs`, Linux `${XDG_DATA_HOME:-~/.local/share}/TikTools/logs`, salvo que `TIKTOOLS_HOME` o `TIKTOOLS_LOG_DIR` cambien la ubicación. La inicialización del registro puede fallar antes de que exista un archivo. Conserva el error de terminal disponible y revisa [retención y privacidad de diagnósticos](preferences/troubleshooting.md#operational-details) antes de compartir.
