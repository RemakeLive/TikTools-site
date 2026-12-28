---
title: "Descargas y actualizaciones"
docId: "user.start.updates"
translationKey: "user.start.updates"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "653e2e0872da0cff5057702f211c236ab5fb238f7b358b0c0fbd57ecbe2db8ac"
translationRevision: "2d630063abd38acfe4d43160187b836228ceb749cb6825d134630701b86f0113"
order: 40
---

# Descargas y actualizaciones {#downloads-and-updates}

## Antes de empezar {#goal-and-prerequisites}

**Ajustes** → **General** → **Actualizaciones de la aplicación**

[Respaldar y restaurar el trabajo local](preferences/backups.md)

## Elige un canal {#select-a-channel}

La [lista de versiones](https://github.com/RemakeLive/remakelive-studio/releases) distingue versiones estables y preliminares. Un candidato como `-rc` sirve para verificación. El actualizador distingue los feeds estable y beta y autentica sus metadatos firmados antes de ofrecer una versión. Un JSON sin firma o un instalador modificado no constituye una actualización válida.

**¿Vienes de TikTools?** El actualizador anterior consulta el canal de TikTools. Cuando veas un paquete `RemakeLive-Studio-…` en la lista de versiones, haz una copia de tu perfil e instala esa versión manualmente una vez. Comprueba la versión y el perfil al reiniciar.

## Buscar e instalar {#check-and-install}

<DocSteps>

1. **Buscar actualizaciones**
2. Lee las notas y elige el paquete de tu plataforma.
3. Para actualizar manualmente, cierra RemakeLive Studio, instala o sustituye el paquete completo verificado y vuelve a abrirlo. Conserva los datos fuera de los archivos de la aplicación.

</DocSteps>

## Comprueba el resultado {#expected-result}

La aplicación reiniciada informa de la versión elegida y abre el perfil local esperado. Los ZIP/TAR portátiles requieren sustitución manual. Un ejecutable extraído o una instalación no reconocida también puede requerir ese procedimiento aunque exista un instalador AppImage.

## Recuperación y límites {#recovery-and-limitations}

Una firma inválida significa que la actualización falló: descarga una copia oficial nueva y verifica sus checksums. No omitas la verificación. El reemplazo automático de AppImage y la entrega a NSIS tienen gates de compilación separados y son experimentales. No existe un rollback automático general. Volver a un binario anterior no deshace una migración SQLite.

Reporta la versión, el formato del paquete y el error del actualizador desde Diagnósticos. No adjuntes claves de firma, tokens de invitación ni datos de cuenta. La [guía de instalación](installation.md) describe los formatos compatibles.

## Detalles y límites {#operational-details}

<details>
<summary>Cómo funciona</summary>

Ejecuta la comprobación disponible. Si la compilación no configura la clave pública o el feed, mostrará que esa capacidad no está disponible.

Sigue la descarga o instalación manual que ofrezca tu compilación. El workflow habilita comprobaciones autenticadas solo si está configurada la variable de clave pública; la instalación automática tiene puertas adicionales.

La capacidad del updater se fija al compilar. Comprobar requiere feed y clave pública. AppImage automático exige además puerta común de instalación y origen compatible detectado; NSIS exige esa misma puerta Y la específica NSIS. Variables de entorno después de instalar no habilitan puertas compiladas. Portable/extraído/desconocido usa reemplazo manual. Verifica versión, reinicio y perfil tras instalar; descarga, checksum o lanzar instalador no prueban finalización.

</details>
