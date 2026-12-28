---
title: "Usar TikTools"
docId: "user.overview"
translationKey: "user.overview"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "da079c3428204e1632a3c703e8a3d482b714e68af73ccee390082882fe51216f"
translationRevision: "bdf7b3713ae5f30f8e1b0fdb0094f4db9b5c8ba493c83fdeee1dfdfd752907a9"
order: 0
---

# Usar TikTools {#use-tiktools}

Para un TikTok LIVE público, [usa TikTools en el navegador](web-app.md) con tu cuenta de TikTools. La app de escritorio para Windows y Linux funciona en local sin iniciar sesión y admite plugins nativos. Los pasos siguientes corresponden al escritorio.

## Elige tu primera tarea {#choose-your-first-task}

1. Revisa los [requisitos](requirements.md) e [instala un binario publicado](installation.md). Para usar el escritorio no necesitas Rust, Cargo ni Bun.
2. [Conecta con un LIVE](first-live.md), empezando sin cookie de TikTok cuando la sala permita acceso de invitado.
3. Usa **Live feed** para inspeccionar eventos. **Points** conserva totales por espectador; **Analytics** muestra estadísticas. **Automations** relaciona disparadores con acciones configuradas.
4. Instala integraciones opcionales desde **Plugins**. Los paquetes externos se distribuyen por separado de la aplicación.
5. Usa la URL privada del SDK de overlays local como fuente de navegador de OBS en el mismo equipo. No la compartas.

## Funciones disponibles y experimentales {#available-and-experimental-features}

La navegación principal muestra Live feed, Points, Analytics, Connections, Automations, Plugins y Settings. Rankings y competencias tienen un motor nativo y una ruta directa, pero su página de gestión sigue oculta en la navegación normal. Los diseños antiguos pueden describir funciones que todavía no están publicadas.

Los cambios de plugins en Cloud y las Variables revisadas usan controles explícitos por sección. Automations compara actualmente contra una referencia local; ese botón no publica perfiles en Cloud. Los transportes de colaboración y algunos procesos de instalación siguen siendo experimentales. Un control deshabilitado suele indicar una capacidad ausente del host o un requisito pendiente.

## Si algo falla {#when-something-fails}

Abre **Diagnostics**, conserva el origen del error y su identificador de solicitud, y anota la versión instalada. Evita incluir cookies, tokens de invitación o valores privados de variables. Empieza por la recuperación de cada guía y después consulta soporte. La demo interactiva usa datos ficticios y no demuestra que funcionen tu cuenta TikTok, OBS o tu red.

Para trabajar con el código fuente, utiliza la [documentación de desarrollo](../developer/index.md).
