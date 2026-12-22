---
title: "Preparar superposiciones para OBS"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "es"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f5761b4efc7a25cf09a376e18e68b273c05e0f50daf8e15c2ea4ae982682fe61"
translationRevision: "1f19bc244b436560237e535810e6c8743942920bff300e8cf50ac8f63c306fe8"
order: 10
---

# Preparar superposiciones para OBS {#prepare-overlays-for-obs}

## Objetivo y requisitos {#goal-and-prerequisites}

Para OBS, instala el plugin opcional Event Gateway desde Plugins y actívalo. La app de escritorio no incluye un editor de widgets.

## Diseñar y previsualizar {#design-and-preview}

Conserva el ID del documento y la URL original de la fuente de navegador. Ejecuta el gateway y OBS en el mismo equipo. Comprueba el servicio en `http://127.0.0.1:17452/health`

El editor del repositorio del plugin es experimental. Cada fuente necesita su manifiesto, JavaScript compilado y CSS. Iniciar el gateway no recupera un documento perdido.

## Respaldo en la nube {#use-the-cloud-library}

Antes de reinstalar, guarda una copia privada del documento y sus archivos. El plugin actual no permite gestionar revisiones en Cloud. Importar una copia con otro ID cambia la URL.

## Resultado esperado y estado {#expected-result-and-status}

Actualiza la fuente existente y verifica un evento de prueba en OBS. Evita incluir credenciales en la URL o las capturas.

## Recuperación {#recovery}

Si la salida está en blanco, revisa el puerto y restaura los archivos de una copia fiable con el mismo ID. Si no tienes copia, conserva los archivos originales y recopila diagnósticos.

## Detalles de operación {#operational-details}

[RemakeLive/plugins-example-tiktools](https://github.com/RemakeLive/plugins-example-tiktools)

`/widgets/cloud-overlay/#doc=<id>`
