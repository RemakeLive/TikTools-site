---
title: "Desarrollo de plugins"
docId: "developer.plugins.index"
translationKey: "developer.plugins.index"
locale: "es"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "fb4e3de83bd00fb561387b5ce4036c262ff44be16816daef66c2bf65045366be"
translationRevision: "bfcb0cbb8989b84064fdb6034b3424de3c837100f21b187f0d5fe0ab3031ded7"
order: 240
---

# Desarrollo de plugins {#plugin-development-overview}

<span id="goal-and-prerequisites"></span>

Usa el SDK de tu versión del host y un perfil de prueba privado. Carga el plugin como paquete separado.

<GuideWalkthrough ids="webPlugins" />

## Seguir el recorrido de autoría {#follow-the-authoring-path}

<DocSteps>

1. Empieza con [inicio rápido](quickstart.md) para crear, validar y compilar un paquete aislado.
2. Elige [runtime](runtimes.md) según dependencias nativas y confianza, no solo por extensión.
3. Declara [permisos e interfaz](permissions-ui.md) para que el host revise efectos y renderice configuración.
4. Usa [empaquetado y registro](packaging-registry.md) para integridad, confianza del editor y actualizaciones.

</DocSteps>

La autoridad Rust es [`tiktools-plugin-api`](https://github.com/RemakeLive/remakelive-studio-plugin-sdk/tree/88363b3eaad85ac45036e93b1074e9748df134b7/crates/tiktools-plugin-api): validación de manifiestos, protocolo y contratos de interfaz. [`tiktools-plugin-sdk`](https://github.com/RemakeLive/remakelive-studio-plugin-sdk/tree/88363b3eaad85ac45036e93b1074e9748df134b7/crates/tiktools-plugin-sdk) proporciona la API Rust; `@tiktools/plugin-sdk` contiene utilidades TypeScript y el [esquema del editor](https://github.com/RemakeLive/remakelive-studio-plugin-sdk/blob/a659dc0d1e70cba6a7cb26edf0c5b89b111cb580/packages/plugin-sdk/plugin.schema.json). La carga corresponde a [`tiktools-plugin-loader`](https://github.com/RemakeLive/remakelive-studio-plugin-runtime), no al frontend.

## Entender las contribuciones {#understand-contributions}

Una acción solicita efectos mediante resultados tipados. Las fuentes publican disparadores; los observadores reciben sobres estables `{topic,data}` con entrega acotada. Los procesadores añaden evidencia sin efectos en `event.intel`, con plazos, combinación determinista y aislamiento de salud. Ajustes/acciones declarativos permiten configuración habitual renderizada por el host. Una página compilada usa un intermediario restringido en su propio marco/ventana; su script nunca integra el runtime Vue principal.

Las plantillas del manifiesto aportan documentos de reglas listos para usar, no efectos ejecutables. El host las valida y las pone en espacio de nombres, luego las expone en la galería de plantillas de automatización solo mientras el plugin está instalado, activado y disponible; desactivar o desinstalar las elimina del siguiente snapshot. Usa el mismo contrato de texto localizado para títulos, descripciones y texto de parámetros de plantillas para que el texto de la galería siga el idioma de la interfaz.

```sh
bun scripts/task.ts test bun packages
cargo test --manifest-path ../tiktools-plugin-runtime/Cargo.toml -p tiktools-plugin-api --locked
```

Son comprobaciones dirigidas del host/SDK, no validación de cualquier paquete externo.

## Resultado esperado y estado {#expected-result-and-status}

Existen rutas nativa, proceso, declarativa y `napi-vm` sobre QuickJS. WASM es una ranura opcional sin motor general activo en compilaciones normales. Las integraciones de ejemplo viven en [plugins-example-tiktools](https://github.com/RemakeLive/remakelive-studio-plugins); aparecer en documentos antiguos no las convierte en funciones integradas.

## Recuperación {#recovery}

Si falla el descubrimiento, revisa compatibilidad, precedencia de raíces, destino y entrada. Si se deniega una intención, comprueba capacidades declaradas y concedidas sin eludir al host. Un inicio incierto exige reconciliación antes de sustituirlo. Los límites nativo/proceso mantienen confianza a nivel del sistema; el nombre del runtime no demuestra aislamiento.
