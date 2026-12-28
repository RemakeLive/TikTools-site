---
title: "Runtimes de plugins y límites de confianza"
docId: "developer.plugins.runtimes"
translationKey: "developer.plugins.runtimes"
locale: "es"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "e362e81a7d4cadf6ddbe330e310f69d845b09c1dbdff498f20e5f6df8e9f613c"
translationRevision: "a24e72ac74bc2fe90a41010bbab6840c65a0eb370af7485f4ea0ce648e235894"
order: 260
---

# Runtimes de plugins y límites de confianza {#plugin-runtimes-and-trust-limits}

<span id="goal-and-prerequisites"></span>

Valida el manifiesto con la compilación de destino. Comprueba protocolo, ABI y permisos por separado.

[introducción](index.md)

## Elegir un runtime implementado {#choose-an-implemented-runtime}

| Runtime | Ejecución | Confianza y portabilidad |
| --- | --- | --- |
| `native` | ABI C mediante `libloading` | Código confiable dentro del proceso; específico del destino |
| `process` | Ejecutable independiente, stdin/stdout enmarcado | Aísla caídas; permisos normales del usuario |
| `napi-vm` | JavaScript anticipado sobre QuickJS con `rquickjs` | Efectos denegados por defecto; addons cambian la confianza |
| `declarative` | Descriptores de integración validados | Sin programa invitado; efectos por el host |
| `wasm` | Ranura opcional | Motor general no activado en compilaciones normales |

La ABI nativa v1 intercambia bytes serializados mediante una tabla C pequeña; no cruzan contenedores Rust, objetos de rasgo ni futuros. Las bibliotecas permanecen cargadas hasta cerrar. El proceso usa longitud u32 little-endian seguida de bytes JSON, no RPC por líneas. Evita escribir diagnósticos en stdout enmarcado.

## Entender la compatibilidad QuickJS {#understand-quickjs-compatibility}

El nombre `napi-vm` permanece estable, pero las afirmaciones de un intérprete Rust separado son históricas. Los invitados reciben globales compatibles documentados, no Node completo. `napi_get_uv_event_loop` no está admitido. Los addons `.node` usan una ruta confiable explícita, permitida y verificada con SHA-256 dentro del proceso; el nombre del runtime JavaScript no los vuelve seguros.

```sh
cargo test --manifest-path ../tiktools-plugin-runtime/Cargo.toml -p tiktools-plugin-loader --lib --locked
bun scripts/task.ts test bun packages
```

Usa pruebas dirigidas cuando la suite completa de addons requiera herramientas ausentes.

## Resultado esperado y estado {#expected-result-and-status}

El analizador rechaza protocolo/ABI incompatibles antes de cargar. Android permite QuickJS portable y ejecutables de proceso Android/Bionic válidos, pero rechaza bibliotecas dinámicas y `.node`. Un artefacto Linux/glibc de escritorio no sirve como plugin de proceso Android.

## Recuperación {#recovery}

Reinicia un host privado tras reemplazar una biblioteca nativa. Si el inicio agota su plazo y queda incierto, el gestor conserva la identidad y bloquea sustituciones; no eludas ese estado declarando cierre correcto. Los buffers de eventos son acotados y pueden informar retraso; emitir durante inicio no constituye una cola duradera. La [implementación del cargador](https://github.com/RemakeLive/remakelive-studio-plugin-runtime/tree/7347b0e4da01941cee7edad8bff621767e1932eb/crates/tiktools-plugin-loader/src) define motor y ciclo de vida actuales.

<span id="operational-details"></span>

<details>
<summary>Detalles de operación</summary>

Los límites actuales son 512 MiB de memoria QuickJS, pila 2 MiB, presupuesto de interrupción por llamada, tramas 16 MiB y hasta 128 llamadas en cola por instancia. Son límites, no garantía de cancelar efectos. Un proceso agotado se termina/retira; una llamada nativa no se puede matar con seguridad y se conserva la instancia. Sus efectos OS pueden haber ocurrido. Revisa resultado original y ciclo de vida antes de sustituir/reintentar. Addons `.node` confiables usan privilegios del host, fuera del límite JS.

</details>
