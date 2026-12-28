---
title: "Iniciar sesión en tu cuenta de Cloud"
docId: "user.cloud.account"
translationKey: "user.cloud.account"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "868461b49654f5fc85a96e1d2aa8548c7a67e60f342f1003dcbab2cfcf9cb36f"
translationRevision: "4149003176eff9cc03ceca3377d2e1b11bbcc4e692407cbee977062f8ce1da6a"
order: 10
---

# Iniciar sesión en tu cuenta de Cloud {#sign-in-to-your-cloud-account}

## Antes de empezar {#goal-and-prerequisites}

| Para probar | Abre |
| --- | --- |
| Navegador | [Descargar o importar documentos de la web](../web-app.md#documents) |
| Escritorio | **Ajustes** → **Cuenta y Cloud** |
| TikTok LIVE | [Administrar conexiones LIVE](../live/connections.md) |

## Iniciar y verificar la identidad {#sign-in-and-verify-identity}

Usa la misma cuenta aquí y en la web. Puedes seguir usando la app de escritorio sin iniciar sesión.

Correo → Contraseña → **Iniciar sesión** / **Crear cuenta**

Aquí aparecen las preferencias, reglas y overlays guardados en la web. Los ajustes de escritorio se quedan en este equipo.

<details>
<summary>Gestionar la cuenta independiente de copias y sincronización</summary>

Si ves esta opción, ábrela y usa las credenciales de ese servicio.

<DocSteps>

1. **Iniciar sesión**
2. Completa el acceso del servicio y vuelve a RemakeLive Studio. Si no se abrió el navegador, utiliza la URL mostrada para ese intento. Trátala como privada y no la publiques.
3. Espera a que el estado indique sesión iniciada. Confirma nombre o correo antes de abrir un catálogo privado o equipo.
4. Al terminar en un equipo compartido, pulsa **Cerrar sesión** y verifica el cambio de estado.

</DocSteps>

</details>

## Copia de seguridad en tu cuenta {#back-up-to-your-account}

<GuideWalkthrough ids="backup backupRestore" />

**Ajustes** → **Cuenta y Cloud** → Gestionar la cuenta independiente de copias y sincronización → **Copia de seguridad y restauración**

| Para probar | Abre |
| --- | --- |
| **En la nube** | `Studio-1` → **Guardar en la nube** |
| **En este PC** | **Exportar archivo** |
| Restaurar | **Restaurar copia** |

Una copia nunca contiene secretos, cookies ni el historial local del feed. No sustituye la copia con la aplicación cerrada descrita en [Respaldar y restaurar el trabajo local](../preferences/backups.md).

<details>
<summary>Contenido y límites</summary>

Para guardar una copia en este PC, abre **En este PC** y selecciona **Exportar archivo**, que descarga tus datos actuales de la nube como un archivo `.json`. **Elegir archivo…** carga uno de esos archivos, muestra su contenido y te permite **Guardar en mi cuenta** con un nombre o restaurarlo directamente.

Revisa los medidores de **Plan y almacenamiento** (Espacio de trabajo, Recursos, Overlays y Copias). Cada uno compara un número de elementos y el espacio usado con los límites de tu plan. Cuando el número de copias alcanza su límite, no puedes guardar más hasta eliminar una.

</details>

## Comprueba el resultado {#expected-result-and-status}

Cada copia guardada se puede descargar, restaurar o eliminar. **Restaurar copia** muestra primero cuántos registros, documentos y archivos importará, y nada cambia hasta que confirmes con **Restaurar ahora**. Eliminar pide confirmación y no se puede deshacer.

## Si algo falla {#recovery}

**Cancelar** → **Iniciar sesión** → **Diagnósticos**

Comprueba el almacén seguro y la red. Protege las credenciales y el enlace de acceso.

[Cambios](changes.md) · [colaboración](collaboration.md)

## Detalles y límites {#operational-details}

<details>
<summary>Cómo funciona</summary>

El host nativo administra el token de sesión. Guarda las credenciales mediante el almacén del sistema operativo y solo entrega estado no secreto a la interfaz. No existe una alternativa de archivo en texto plano si falla el almacenamiento seguro. Copiar la carpeta de datos no transporta una sesión autenticada.

Cerrar sesión elimina credenciales locales y limpia el contexto antes de intentar revocación remota de mejor esfuerzo. La UI sin sesión confirma retirada local, no revocación remota durante fallo de red. Usa administración de sesiones del servicio si existe. Exporta Diagnósticos antes de cerrar/cambiar cuenta conocida: se limpia ese historial UI. Cookies TikTok y sesiones de host remoto son identidades separadas.

</details>

## Operaciones de línea de comandos {#command-line-operations}

<details>
<summary>Ver comandos y opciones</summary>

[referencia completa de comandos](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-cloud.es.md-->

</details>
