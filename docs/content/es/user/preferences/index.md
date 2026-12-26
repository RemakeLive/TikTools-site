---
title: "Encontrar preferencias y controles de teclado"
docId: "user.preferences.index"
translationKey: "user.preferences.index"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "4b68fc7d83db1c0782c6c2c51b693fa3d7fc566e092448d0ad55fc32bb4ab01e"
translationRevision: "7de33a91b8b4a6f772789e0b09e515c2d84b22590666ff1fca70abf373b30be7"
order: 10
---

# Encontrar preferencias y controles de teclado {#find-preferences-and-keyboard-controls}

## Objetivo y requisitos {#goal-and-prerequisites}

Configura el idioma, localiza el área de ajustes correcta y utiliza cómodamente los controles de teclado admitidos. Necesitas la ventana de escritorio abierta; Internet solo es necesario para el servicio que estés configurando.

## Localizar cada ajuste {#find-the-relevant-setting}

1. Abre **Settings → General** para elegir el idioma de interfaz. Las opciones actuales son inglés (`en`), español (`es`), portugués (`pt`), francés (`fr`), chino simplificado (`zh`) y japonés (`ja`). Esta selección no modifica identificadores de eventos de TikTok ni nombres de API de plugins.
2. Revisa los controles de actualización de General: canal, comprobaciones automáticas, notificaciones y consulta manual cuando sea compatible. Las comprobaciones automáticas son opcionales. La disponibilidad de actualizaciones firmadas depende de la configuración de firma publicada con la compilación.
3. Usa **Account** para identidad de Cloud y diagnósticos. **Collaboration** configura acceso del propietario; **Teams** aparece cuando el host anuncia esa capacidad.
4. Abre **Plugins** para preferencias generales de plugins y los paneles Settings/Connection de cada uno. Sus credenciales de servicio no pertenecen a los ajustes generales.
5. Usa **Automatizaciones → Variables** para los valores compartidos y **Puntos** para las reglas de puntuación. Usa la URL privada del SDK de overlays local como fuente de navegador de OBS en el mismo equipo. No la compartas.

La instalación automática es experimental y está desactivada por los controles de compilación del flujo de publicación actual. La opción de consultas automáticas no promete instalar automáticamente. Sigue el [proceso de actualización](../updates.md) y crea una [copia](backups.md) antes de cambiar de versión.

## Utilizar el teclado {#use-supported-keyboard-controls}

Usa Tab y Mayús+Tab para mover el foco y Enter o Espacio para activar botones.

Escape cierra el menú lateral estrecho si otro control no lo ha consumido. Los diálogos y editores pueden manejarlo primero, incluida una confirmación por cambios pendientes. Las automatizaciones con teclas globales requieren un plugin compatible y las capacidades anunciadas por su entorno.

## Resultado esperado, estado y recuperación {#expected-result-status-and-recovery}

Estos ajustes e interacciones locales están disponibles; no se acredita aceptación completa de accesibilidad ni de todas las plataformas. Prefiere botones etiquetados, tamaños legibles y pausar el feed si su movimiento distrae. Si falta un ajuste, comprueba su página y la capacidad del host antes de borrar datos. Consulta [solución de problemas](troubleshooting.md) y las [preguntas frecuentes](faq.md).

<DemoFrame scenario="settings" locale="es" title="Demo de settings" />

<TourFrame id="settings" locale="es" title="Guía interactiva: Configuración" />
