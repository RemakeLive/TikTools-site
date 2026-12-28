---
title: "Autoridad y autenticación en colaboración"
docId: "developer.collaboration"
translationKey: "developer.collaboration"
locale: "es"
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "29dd9dd65d745b30c6c80ea5742904f21fdbe5fd1d5c003f610f5ff4a287b917"
translationRevision: "e8f8074e4579fd3a4ea06dbc0f484faac14a7675947c2ad21871df50e509a22b"
order: 190
---

# Autoridad y autenticación en colaboración {#collaboration-authority-and-authentication}

<span id="goal-and-prerequisites"></span>

Autoriza una operación en un dispositivo de prueba. Comprueba por separado el propietario, la sesión y el alcance.

## Establecer la cadena de confianza {#establish-the-trust-chain}

La administración local `collaboration.*` controla configuración, invitaciones, solicitudes, identidades, permisos, sesiones y auditoría. Descubre sus esquemas antes de configurar escucha o crear credenciales:

```sh
tiktools api schema collaboration.configure
tiktools api schema collaboration.invites.create
tiktools api call collaboration.status '{}' --format json
```

Una invitación inicia el emparejamiento, sin conceder autoridad de negocio. La aprobación crea sesión y permisos correspondientes. HTTPS directo exige certificados válidos o confianza nativa fijada explícitamente. Tokens nativos y cookies de navegador tienen límites diferentes. `collaboration.hello` vincula protocolo, instancia, identidad, sesión, revisión de permisos, capacidades y límites negociados.

## Autorizar cada operación {#authorize-each-operation}

Cada método remoto admitido debe superar lista permitida, capacidad, restricciones de recursos y comprobaciones de sesión actual. Deshabilitar/borrar workflows utiliza metadatos duraderos con comparación de revisión. Los ajustes de puntos son aditivos y tienen límites propios. Las lecturas remotas de automatización son resúmenes cerrados; guardar borradores desactivados de su autor no les concede autoridad ejecutable del propietario.

Revisión/adopción y aprobación comprobada vinculan definiciones, dependencias y procedencia actuales. Un manifiesto de vista previa sirve para inspección, no como token de ejecución. Revalida permisos y recursos en los límites de ejecución; la identidad del transporte no es autorización permanente.

## Resultado esperado y estado {#expected-result-and-status}

La colaboración directa nativa implementa lecturas acotadas, mutaciones duraderas seleccionadas y recuperación limitada. Equipos/relay Cloud tienen adaptadores propios; su recorrido de lectura documentado no debe presentarse como moderación o ejecución completa de borradores. Efectos delegados restantes, otras escrituras y aceptación entre varios equipos siguen experimentales. Consulta [clientes remotos](remote-client.md) y [Cloud](cloud.md).

## Recuperación y verificación {#recover-and-verify}

Ante revocación o cambio de identidad, detén suscripciones y elimina proyecciones privadas. Usa `collaboration.subscribe`, `snapshot` y `resume` según dominios negociados y cursores vigentes. Resuelve el identificador original ante una confirmación incierta. No repitas un borrado con otro identificador ni restaures autoridad desde un recibo antiguo. El [código de autorización](https://github.com/RemakeLive/remakelive-studio/tree/remake/crates/tiktools-collaboration/src) y la política del registro definen el límite; superar TLS no prueba autorización.

<span id="operational-details"></span>

<details>
<summary>Detalles de operación</summary>

Secuencia Teams: registra dispositivo, emite/acepta invitación o solicitud, aprueba y haz que el host confirme la revisión actual del permiso nativo. `pendingHost` indica ese paso pendiente. Una revisión nueva invalida la confirmación anterior; recarga ante expectedRevision caducada. Aceptación nativa exige snapshot reciente, host/dispositivo activos, permiso activo y confirmedRevision igual a revision. La UI expone paneles host/unión y aprobaciones disponibles; confirmación nativa es contrato API, no botón prometido en todo build.

Conversión heredada cerrada: observer lee live/workflows/puntos/competición/automatización/resultados; moderator añade ajustar puntos, toggles workflow/automatización y gestión de competición; automationEditor añade edición a las lecturas. Ningún preset implica scripts arbitrarios, efectos externos ni delegación reutilizable. `nativeGrant` explícito exige rol `custom`; restringe recursos, efectos y delta allí. Tipo de cliente nativo: solo `desktop` o `agent`. Políticas incompatibles fallan sin ampliar derechos. Diagnostica pairing, confirmación, revisión y transporte por separado.

</details>
