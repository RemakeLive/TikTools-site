---
title: "Iniciar sesión en tu cuenta de Cloud"
docId: "user.cloud.account"
translationKey: "user.cloud.account"
locale: "es"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "e97b820c2f9663208e290432524ef8b4d634e55b65cdc1f83345875e4a0908af"
translationRevision: "a8c796c4158820070e1a314aab81f3c8e6cc5a81f16d8a002e63a27646c51a1c"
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
<summary>Cambiar o restablecer tu contraseña de Studio</summary>

Estas opciones son para cuentas con contraseña de Studio. En escritorio, usa una versión posterior a **4.8.0-rc.2**. Si solo inicias sesión con Google, recupera el acceso desde Google.

- **Si recuerdas tu contraseña**, abre **Ajustes** → **Cuenta y Cloud** → **Cambiar contraseña**. Introduce la contraseña actual y elige una nueva.
- **Si la olvidaste** y el envío de correos está habilitado, selecciona **¿Olvidaste tu contraseña?** al iniciar sesión. Introduce el correo verificado de tu cuenta de Studio. Usa el código de un solo uso que recibirás por correo antes de que pasen **10 minutos** y elige una nueva contraseña. Nunca compartas ese código.

Elige una contraseña distinta de la anterior, de **8 a 128 caracteres**. Después del cambio o restablecimiento, vuelve a iniciar sesión en la web y en cada equipo.

</details>

<details>
<summary>Iniciar sesión con Google en escritorio</summary>

Necesitas una versión de escritorio posterior a **4.8.0-rc.2**. La sesión de escritorio es independiente de la que tienes en la web de Studio.

<DocSteps>

1. En **Ajustes** → **Cuenta y Cloud**, selecciona **Continuar con Google**. Elige tu cuenta de Google en el navegador del sistema.
2. Si ya registraste ese correo con contraseña, introduce tu **contraseña de Studio** cuando se te pida para vincular Google a tu cuenta existente.
3. Comprueba el correo y selecciona **Copiar código**. Pega el código de un solo uso únicamente en la ventana de Studio desde la que iniciaste el acceso. Nunca lo compartas.

</DocSteps>

Tienes **5 minutos** desde el inicio. Si se agota el tiempo, vuelve a empezar desde la aplicación de escritorio.

</details>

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
