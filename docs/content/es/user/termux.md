---
title: "Alcance de Termux y del modo sin interfaz"
docId: "user.start.termux"
translationKey: "user.start.termux"
locale: "es"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "29e03824505c19c73cd1abb19fe44f75975f502c586a6476f8c97935771807a6"
translationRevision: "ce7486cbe7169b9c11b628136255f73765330c237bbfc441c0c435cdff16ef28"
order: 50
---

# Alcance de Termux y del modo sin interfaz {#termux-and-headless-scope}

## Antes de empezar {#goal-and-prerequisites}

Instala la CLI nativa de Termux. Usa el mismo `TIKTOOLS_HOME` privado en ambas terminales.

## Utiliza un solo host {#use-one-host}

| Terminal | Comando |
| --- | --- |
| 1 | `tiktools host --ipc` |
| 2 | `tiktools system info` |
| 2 | `tiktools live status` |
| 2 | `tiktools api discover` |

Detén el proceso limpiamente con el apagado documentado o Ctrl-C. No elimines bloqueos de propietario mientras esté ejecutándose.

## Vista previa en navegador local {#local-browser-preview}

El adaptador opcional `local-web` permite servir la interfaz Vue a un navegador después del emparejamiento local. Es una vista previa de desarrollo con requisitos de compilación y ciclo de vida propios. No convierte Android en un destino de WebView de escritorio compatible ni concede acceso remoto a otra persona.

## Comprueba el resultado {#expected-result}

CLI y escritorio comparten conceptos de control, persistencia SQLite y procesamiento nativo de eventos. Los plugins dependientes de plataforma, audio, atajos, ventanas nativas y almacenes de credenciales pueden no estar disponibles. El control remoto es un plugin instalable y esta compilación no guarda perfiles remotos persistidos en Android.

## Si algo falla {#recovery}

Utiliza el directorio privado de Termux en lugar del almacenamiento compartido de Android, que puede impedir la ejecución y los sockets Unix. Conserva el mismo directorio de aplicación y comprueba que el host está activo antes de investigar un fallo IPC. Si Android detiene el proceso, reinícialo con ese perfil y revisa los diagnósticos de recuperación. La demo documental no reproduce el ciclo de vida de Android.

[guía de desarrollo](../developer/index.md) · [guía Windows/Linux](installation.md)

## Compilar y vincular {#operational-details}

Para navegador local, construye assets con index.html y CLI con `local-web`. Retira overrides heredados y usa `TIKTOOLS_HOME` descartable; inicia primero host IPC. En otra terminal con la misma raíz ejecuta el adaptador, abre enlace loopback o introduce código de seis dígitos de un uso (cinco minutos). Detén adaptador y host por separado. Loopback/pairing no ofrecen acceso remoto/LAN. Termux necesita toolchain Android nativo y assets web; binario Linux desktop no es Android.

```sh
bun scripts/task.ts frontend-build
bun scripts/task.ts rust build -p tiktools-cli --features local-web --locked
export TIKTOOLS_HOME=/absolute/path/disposable-home
```

Para usar TikTok LIVE, compila el proveedor en el mismo dispositivo y vincula su directorio desde el mismo perfil antes de iniciar el host. Puedes omitir estos pasos si no usas TikTok.

```sh
cargo build --locked --manifest-path providers/tiktok/Cargo.toml --target-dir providers/tiktok/target --bin tiktools-provider-tiktok
cp providers/tiktok/provider.json providers/tiktok/target/debug/
target/debug/tiktools provider link providers/tiktok/target/debug
```

**Terminal 1**

```sh
target/debug/tiktools host --ipc
```

**Terminal 2**

```sh
export TIKTOOLS_HOME=/absolute/path/disposable-home
target/debug/tiktools web --assets /absolute/path/to/remakelive-studio/dist/web --port 4174
```

<details>
<summary>Cómo funciona</summary>

Los comandos normales se conectan al host existente. `--standalone` crea explícitamente otro núcleo para una invocación; no es el modo predeterminado de controlar un host abierto.

</details>
