---
title: "Requisitos"
docId: "user.start.requirements"
translationKey: "user.start.requirements"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "792b14c9cabe3349c330b498e48bcdcdfd778c8652a6dfa4c541729d5ba93ab1"
translationRevision: "4bb40c5ea4343711d6ea27d2276acd1c3e2264cccb8b73d9bcf89399b1c8a57e"
order: 10
---

# Requisitos {#requirements}

## Antes de empezar {#goal}

Usa una sesión gráfica en Windows o Linux. Los paquetes de escritorio son para x86_64.

## Qué necesitas {#what-you-need}

| Plataforma | Entorno |
| --- | --- |
| Windows | Microsoft WebView2 |
| Linux | GTK · WebKitGTK |
| TikTok LIVE | Internet · sala en directo |

- Espacio fuera de la instalación para SQLite, plugins y registros. La aplicación utiliza un directorio de datos por usuario; mover el ejecutable no mueve esos datos.

<details>
<summary>Más opciones</summary>

La cuenta Cloud es necesaria para operaciones de catálogo o colaboración basadas en cuenta, no para todos los editores locales. Para mostrar un overlay web, elige un programa de transmisión con fuente de navegador o enlace. Las integraciones de audio/TTS pueden requerir un plugin separado y su propio proveedor o servicio.

</details>

## Comprueba el entorno {#check-the-environment}

<DocSteps>

1. En Windows, instala WebView2 si el instalador indica que falta. En Linux, resuelve bibliotecas de ejecución ausentes con el gestor de paquetes de tu distribución.
2. Continúa con la [instalación](installation.md) y el [primer LIVE](first-live.md).

</DocSteps>

## Comprueba el resultado {#expected-result}

La aplicación abre y su navegación principal funciona sin conexión.

## Si algo falla {#recovery}

Ante una ventana vacía o un cierre temprano, recopila los diagnósticos de inicio y la versión exacta del paquete. AppImage y DEB son formatos distintos de instalación; ninguno se ejecuta en Android. Consulta el [alcance de Termux y del modo sin interfaz](termux.md). La compilación desde código tiene requisitos adicionales en Desarrollo.

## Detalles y límites {#operational-details}

Si no aparece la ventana, busca el log nativo `tiktools.log`: Windows `%LOCALAPPDATA%/TikTools/logs`, Linux `${XDG_DATA_HOME:-~/.local/share}/TikTools/logs`, salvo cambios de `TIKTOOLS_HOME` o `TIKTOOLS_LOG_DIR`. El registro puede fallar antes de crear archivo. Conserva el error de terminal disponible y revisa [retención y privacidad](preferences/troubleshooting.md#operational-details) antes de compartir.
