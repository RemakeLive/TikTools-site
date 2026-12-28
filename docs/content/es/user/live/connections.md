---
title: "Administrar conexiones LIVE"
docId: "user.live.connections"
translationKey: "user.live.connections"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "e495a824f08528bfdc4b59f62d911562afa82a7cc365f69b184d7ac4e44c3437"
translationRevision: "929c18017f05e97b60b2cd1a9055f92cefcffd4ed8a1b270a792d7bd87b5ff82"
order: 10
---

# Administrar conexiones LIVE {#manage-live-connections}

## Pruébalo aquí {#goal-and-prerequisites}

**Conexiones** → `demo_creator` → **Conectar**

<DemoFrame scenario="connection" locale="es" panel="connection" title="Prueba el panel de conexión LIVE" />

[instalación de escritorio](../installation.md) · [requisitos](../requirements.md)

## Proveedores de LIVE {#providers}

**Conexiones** → **Añadir plataforma** → Elige proveedor si tienes varios activos.

## Conectar por usuario {#connect-deliberately}

<TourFrame id="connection" locale="es" title="Guía interactiva: Conectar un creador" />

<DocSteps>

1. **Conexiones** → Usuario del creador
2. Empieza sin cookie. Desactiva la vigilancia para un intento directo.
3. **Conectar** → **En vivo** → [feed LIVE](feed.md)

</DocSteps>

Si la sala requiere una cookie de sesión, introdúcela solo en el campo oculto del escritorio. Nunca la compartas.

## Comprueba el resultado {#expected-result-and-status}

<TourFrame id="feed" locale="es" title="Guía interactiva: Feed en vivo" />

<TourFrame id="feedInspector" locale="es" title="Guía interactiva: Inspector del feed" />

<details>
<summary>Más opciones</summary>

Tras una conexión directa satisfactoria, activa la supervisión para esperar a que el creador inicie un LIVE. Esperar y comprobar son estados distintos de estar conectado. Detén la supervisión antes de editar un identificador bloqueado. Seleccionar un creador reciente inicia la conexión; no se limita a rellenar el campo.

El explorador ofrece salas descubiertas, pero sus resultados pueden caducar. Actualízalos antes de asumir que siguen disponibles. Los servidores de plugins del panel inferior configuran servicios propios; conectar un plugin no autentica TikTok ni Cloud.

Están disponibles las conexiones directas, la supervisión y los controles de plugins. Reconectar al mismo creador conserva el contexto del feed; cambiarlo inicia otro. El acceso real a TikTok depende de la sala y la sesión externas; una prueba local satisfactoria no lo garantiza.

</details>

## Si algo falla {#recovery}

<TourFrame id="connectionRecovery" locale="es" title="Guía interactiva: Recuperación de conexión" />

Si la sala está desconectada, confirma que el creador está en directo. Ante errores de sesión o límites de solicitudes, respeta la condición de reintento indicada. Reconectar repetidamente no renueva la autenticación. Consulta [solución de problemas](../preferences/troubleshooting.md) para registrar el componente y la hora sin revelar credenciales.

## Operaciones de línea de comandos {#command-line-operations}

<details>
<summary>Ver comandos y opciones</summary>

[referencia completa de comandos](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-live.es.md-->

</details>
