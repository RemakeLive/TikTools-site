---
title: "Crear el primer plugin"
docId: "developer.plugins.quickstart"
translationKey: "developer.plugins.quickstart"
locale: "es"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "ac7b47dc7c86ee5a7e5363d4bd8af41136dda46442158aeb189ee54581d1e554"
translationRevision: "4c3a56ba9d93115bad39fcd26139af481f7efd8cb0f47623ddcb0645fc80d145"
order: 250
---

# Crear el primer plugin {#build-a-first-plugin}

<span id="goal-and-prerequisites"></span>

Crea una acción de prueba en una carpeta aparte con Bun 1.5.0 y la versión compatible de `tiktools-plugin`.

## Crear y validar {#scaffold-and-validate}

Compila la CLI de autor desde el repositorio de herramientas.

```sh
git clone --branch tools-v0.1.1 --depth 1 https://github.com/RemakeLive/remakelive-studio-toolchain.git
cd tiktools-toolchain
cargo build -p tiktools-plugin-devkit --locked
```

Añade su `target/debug/tiktools-plugin` a la ruta de herramientas y, en el directorio elegido:

```sh
tiktools-plugin new acme.hello --template napi-vm-ts --dir acme-hello
cd acme-hello
tiktools-plugin validate
tiktools-plugin validate --publish
```

La plantilla genera manifiesto de esquema v3, identificador estable con editor, descriptor de acción, importación SDK y compilación. Mantén alineados runtime `napi-vm`, `apiVersion:1` y entrada compilada. El nombre es histórico; hoy ejecuta QuickJS.

Antes de publicar acciones visibles para usuarios, sustituye el texto visible generado por objetos `{ "default": "...", "i18key": "<plugin>.<action>.<field>" }` y añade entradas correspondientes a `translations` del manifiesto para cada locale que admita el paquete. Mantén sin traducir ids de acciones, claves de campos, valores de opciones y sintaxis de plantillas; traduce solo etiquetas, descripciones, ayudas y etiquetas de opciones.

## Escribir y compilar {#write-and-build-the-guest}

La acción generada puede permanecer dentro del resultado tipado:

```ts
import { actionConfig, actionResult, definePlugin } from '@tiktools/plugin-sdk';

export default definePlugin({
  call(request) {
    if (request.type !== 'action') return {};
    return actionResult(String(actionConfig(request).message ?? 'Hello'));
  },
});
```

Instala las dependencias declaradas por el paquete generado dentro de ese paquete y ejecuta `tiktools-plugin build --release`. Compila JavaScript anticipadamente y crea el archivo. No hay transpilación TypeScript ni proceso Node durante ejecución. El [SDK TypeScript](https://github.com/RemakeLive/remakelive-studio-plugin-sdk/blob/a659dc0d1e70cba6a7cb26edf0c5b89b111cb580/packages/plugin-sdk/src/plugin.ts) define las utilidades; el esquema ayuda al editor, pero el analizador del host mantiene autoridad.

## Resultado esperado y estado {#expected-result-and-status}

`validate` informa compatibilidad y problemas de publicación; compilar correctamente produce un `.plugin` con manifiesto, entrada e integridad. Una acción que solo devuelve resumen no necesita efectos adicionales. Si añades eventos, HTTP o audio, actualiza declaraciones y revisa autoridad antes de probar.

## Recuperación y verificación {#recovery-and-verification}

Si falta la entrada, compila y comprueba su ruta relativa al manifiesto. No dirijas runtime de proceso a JavaScript sin compilar. Para preparación local utiliza `tiktools-plugin dev stage --into /absolute/path/dev-plugins` y un host privado configurado para esa raíz. Preparación e instalación son flujos separados; no demuestra confianza de registro firmado. Continúa con [límites del runtime](runtimes.md) y [firmas](packaging-registry.md).

<span id="operational-details"></span>

<details>
<summary>Detalles de operación</summary>

Lee `hostCompatibility`, `publishReady` y `warnings` del resultado de `validate`. Una entrada sin compilar es advertencia; `--publish` falla por problemas de publicación, no por todas las advertencias de compatibilidad. Revalida tras compilar, inspecciona entrada/destino empaquetados y prueba el host destino. Salida correcta antes de compilar no prueba paquete utilizable.

Para Rust, crea `process-rust` o `native-rust` en directorio separado. Ambos implementan `Plugin` del SDK y devuelven `ActionResult::summary`; proceso usa `tiktools_process_plugin!`, nativo usa `tiktools_export_native_plugin!` y `cdylib`. ABI/confianza nativa son específicos del destino y en proceso. Compila con la sintaxis de targets del devkit, conserva la ruta generada y usa host privado. Prefiere proceso cuando convenga aislamiento de fallos.

```sh
tiktools-plugin new acme.process --template process-rust --dir acme-process
tiktools-plugin new acme.native --template native-rust --dir acme-native
tiktools-plugin build acme-process --release
tiktools-plugin validate acme-process --publish
tiktools-plugin build acme-native --release
tiktools-plugin validate acme-native --publish
```

</details>
