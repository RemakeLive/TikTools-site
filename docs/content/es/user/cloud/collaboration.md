---
title: "Preparar colaboración y acceso de equipos"
docId: "user.cloud.collaboration"
translationKey: "user.cloud.collaboration"
locale: "es"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "ff02ded7f2fab2315c93879c451c38ce7f031b273497698028283fb8a2adcc18"
translationRevision: "6bf366d98abae04491985866b76156f91256d3a20edde7a3feaf9a865296e667"
order: 30
---

# Preparar colaboración y acceso de equipos {#prepare-collaboration-and-team-access}

## Antes de empezar {#goal-and-prerequisites}

[sesión de Cloud](account.md) → **Plugins** → `tiktools.remote-control`

Usa dos cuentas de prueba y un relay compatible. Empieza con `observer`.

## Configurar el acceso remoto {#configure-remote-access}

<DocSteps>

1. Instala y habilita `tiktools.remote-control` y abre su página **Control remoto**.
2. Crea un equipo y registra **este PC** como host con una etiqueta de dispositivo reconocible; inicia el enlace de retransmisión y espera a que su estado sea `ready`.
3. Crea una invitación y entrega su token de un solo uso por un canal confiable. Una invitación no es una sesión activa aprobada.

</DocSteps>

## Preparar un dispositivo controlador {#prepare-a-controller-device}

<DocSteps>

1. En el dispositivo controlador, inicia sesión con su propia cuenta, regístralo como controlador y canjea el token de invitación. El propietario verá entonces una solicitud pendiente.
2. Revisa la solicitud pendiente y el papel solicitado. Aprueba solo al operador esperado; la concesión permanece `pendingHost` hasta que el enlace del host la confirma.

</DocSteps>

## Comprueba el resultado {#expected-result-and-status}

Prueba una consulta de solo lectura. Revoca el acceso y comprueba que la misma consulta falle.

## Si algo falla {#recovery}

Para concesiones obsoletas, revoca el acceso y revísalo de nuevo tras la actualización del enlace. Ante comandos sin confirmar, inspecciona el resultado registrado antes de repetir. Detén el enlace o revoca el acceso al terminar la sesión. Mantén tokens de invitación y credenciales fuera de los [informes públicos](../preferences/troubleshooting.md).

## Detalles y límites {#operational-details}

[roles y confirmación](../../developer/collaboration.md#operational-details) · [Métodos de conexión](../../developer/transports.md)

<details>
<summary>Cómo funciona</summary>

Editar una definición delegada, adoptarla como propietario y aprobar su ejecución son decisiones distintas. Lee el código guardado, las acciones referenciadas y los permisos en la revisión específica. Una vista previa por sí sola no autoriza efectos.

Cada comando remoto pasa por la compuerta de capacidades del host (`remote.command.dispatch`, `remote.pair.list`, `remote.grant.list`, `remote.grant.revoke`, `remote.controller.ticket`); el plugin nunca recibe una Control API ni un token completo. Un transporte activo o la pertenencia a un equipo no conceden acceso nativo por sí solos. Observer orienta a lectura; moderator añade controles concretos, automationEditor edición concreta y custom requiere una política explícita revisada. Ninguno concede scripts/efectos ilimitados. Consulta [roles y confirmación](../../developer/collaboration.md#operational-details) y [Métodos de conexión](../../developer/transports.md) para conocer el límite actual.

</details>
