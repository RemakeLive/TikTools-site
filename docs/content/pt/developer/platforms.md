---
title: "Plataformas e compilações nativas para Termux"
docId: "developer.platforms"
translationKey: "developer.platforms"
locale: "pt"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "6d168a7dc382b3ba91116692db99e7fd65922acf4ac34f483ec2b45dcb849fec"
translationRevision: "444d0d36e4a4cccff29b057ecfbc1a049b1eab02d58b39ba0f8a7f377ba9b24a"
order: 20
---

# Plataformas e compilações nativas para Termux {#platforms-and-native-termux-builds}

<span id="goal-and-prerequisites"></span>

Escolha a WebView do desktop. No Termux, mantenha a CLI e os sockets no diretório privado do Android.

[configuração](setup.md)

## Compile o host adequado {#build-the-appropriate-host}

Windows usa MSVC Build Tools e WebView2. Strawberry Perl nativo dá suporte ao OpenSSL incorporado; não o substitua por Perl do MSYS. O desktop Linux precisa de GTK3, WebKitGTK 4.1, bibliotecas de desenvolvimento de áudio e `pkg-config`. A integração Winit/Wry pertence a `crates/tiktools-desktop/src/platform.rs`; serviços de negócio do núcleo continuam independentes das ferramentas de janela.

Em um telefone ARM64, primeiro verifique se `rustc -vV` informa `aarch64-linux-android`. No Termux:

```sh
pkg install git rust clang make cmake pkg-config python protobuf ca-certificates nodejs
export CARGO_BUILD_JOBS=2
node scripts/termux/check.ts
cargo build -p tiktools-cli --locked
./target/debug/tiktools --standalone system info
```

Cargo é intencional aqui: compilar e executar `tiktools` no telefone não exige Bun nem Node. Apenas os scripts auxiliares precisam de Node 22.18 ou mais recente, que os executa diretamente, sem etapa de build. Em um desktop com Bun, encaminhe Cargo por `bun scripts/task.ts rust ...` para manter o tratamento de vinculador/cache. Para dois terminais no telefone, inicie `./target/debug/tiktools host --ipc` e use o mesmo `TIKTOOLS_HOME` nas chamadas CLI seguintes.

## Resultado esperado e status {#expected-result-and-status}

IPC local, SQLite e plugins portáteis de processo/QuickJS têm caminhos Android implementados. Artefatos de processo devem ter Android/Bionic como destino. Bibliotecas nativas e addons `.node` estão indisponíveis no Android. Áudio, atalhos globais, notificações, seletores de arquivo e WebViews de desktop não têm backend no telefone. O controle remoto é um plugin instalável (consulte [clientes remotos](remote-client.md)); esta versão não tem perfis remotos persistidos, então nada depende de um armazenamento de credenciais do Android.

## Verifique e recupere {#verify-and-recover}

Execute `node scripts/termux/doctor.ts`, `node scripts/termux/test.ts` e `node scripts/termux/smoke.ts` da raiz do checkout. Informe honestamente verificações de frontend ignoradas. Para símbolos C++ quebrados de `protoc`, compare `env -u LD_LIBRARY_PATH protoc --version` antes de alterar bibliotecas. Um pacote de certificados CA ausente deve ser corrigido, nunca contornado. Compilação cruzada sozinha não comprova aceitação no telefone. O [script smoke do Termux](https://github.com/RemakeLive/remakelive-studio/blob/remake/scripts/termux/smoke.ts) registra as sondagens específicas e restrições restantes.

<span id="operational-details"></span>

<details>
<summary>Detalhes de operação</summary>

Para navegador local, construa assets com index.html e CLI com `local-web`. Remova overrides herdados e use `TIKTOOLS_HOME` descartável; inicie primeiro host IPC. Em outro terminal com a mesma raiz execute o adaptador, abra link loopback ou digite código de seis dígitos de um uso (cinco minutos). Pare adaptador e host separadamente. Loopback/pairing não oferecem acesso remoto/LAN. Termux exige toolchain Android nativo e assets web; binário Linux desktop não é Android.

```sh
bun scripts/task.ts frontend-build
bun scripts/task.ts rust build -p tiktools-cli --features local-web --locked
export TIKTOOLS_HOME=/absolute/path/disposable-home
target/debug/tiktools host --ipc
```

```sh
export TIKTOOLS_HOME=/absolute/path/disposable-home
target/debug/tiktools web --assets /absolute/path/to/remakelive-studio/dist/web --port 4174
```

</details>
