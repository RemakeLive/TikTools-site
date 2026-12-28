---
title: "Instale no Windows ou Linux"
docId: "user.start.installation"
translationKey: "user.start.installation"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "bfde662fa0d1a5901c516c3b916668fcd5d712be0b327b39f11736fa350a1b30"
translationRevision: "0eb46bc9e6a587368480aed60bfb7607a9ebdffd92ee5cb9ca8f9d953b8010ac"
order: 20
---

# Instale no Windows ou Linux {#install-windows-or-linux}

## Antes de começar {#goal-and-prerequisites}

[versões no GitHub](https://github.com/RemakeLive/remakelive-studio/releases)

<DocRequirements title="Antes de começar">

- Confira os [requisitos do sistema](requirements.md) e escolha um pacote compatível com seu computador.
- Feche qualquer instância aberta do RemakeLive Studio antes de substituir o aplicativo.
- Leia as notas da versão e mantenha o `SHA256SUMS.txt` da versão à mão para verificar o download.
- Antes de tentar outra versão, faça backup do diretório de dados com o aplicativo parado.

</DocRequirements>

## Escolha um pacote {#choose-a-package}

<DocTabs label="Escolha seu sistema">

<template #windows>

| Pacote | Uso |
| --- | --- |
| `installer.exe` | Windows x86_64 · WebView2 |
| `ZIP` | Pasta portátil |

[Siga as instruções para Windows](#windows)

</template>

<template #linux>

| Pacote | Uso |
| --- | --- |
| `installer.AppImage` | Linux x86_64 · `chmod +x` |
| `installer.deb` | Debian / Ubuntu |
| `TAR.GZ` | Pasta portátil |

[Siga as instruções para Linux](#linux)

</template>

</DocTabs>

## Windows {#windows}

<DocSteps>

1. Baixe o instalador x86_64 e verifique sua soma de verificação.
2. Execute o instalador na conta de usuário que usará o RemakeLive Studio. Instale o WebView2 se solicitado.
3. Inicie o RemakeLive Studio. Abra **Configurações → Geral** para selecionar o idioma da interface.
4. Para um ZIP portátil, extraia o diretório inteiro. Mantenha `web/` e os outros recursos do pacote ao lado do executável; não execute apenas uma cópia do EXE.

</DocSteps>

## Linux {#linux}

<DocSteps>

1. Baixe o AppImage, DEB ou arquivo portátil correspondente e verifique sua soma de verificação.
2. Para AppImage, permita a execução no gerenciador de arquivos ou execute `chmod +x` no arquivo baixado e depois abra-o.
3. Para DEB, instale pelo gerenciador de pacotes do sistema para resolver as dependências de execução.
4. Para TAR.GZ, extraia o diretório completo e inicie seu executável de desktop com os recursos do pacote intactos.

</DocSteps>

## Confira o resultado {#expected-result}

O RemakeLive Studio abre offline. Os dados ficam separados da instalação, normalmente em `%LOCALAPPDATA%/TikTools` no Windows ou `~/.local/share/TikTools` no Linux.

## Se algo falhar {#recovery}

Se o pacote falhar antes de mostrar uma janela, verifique os diagnósticos e erros de bibliotecas ausentes antes de modificar configurações de conta ou migração. Faça backup do diretório de dados com o aplicativo parado antes de tentar outra versão. Reinstalar um executável antigo não reverte migrações do banco de dados. Continue com [sua primeira LIVE](first-live.md) ou com as [atualizações](updates.md).

## Detalhes e limites {#operational-details}

Se a janela nunca abrir, use o log nativo `tiktools.log`: Windows `%LOCALAPPDATA%/TikTools/logs`, Linux `${XDG_DATA_HOME:-~/.local/share}/TikTools/logs`, a menos que `TIKTOOLS_HOME` ou `TIKTOOLS_LOG_DIR` alterem o local. A inicialização do registro pode falhar antes de existir um arquivo. Preserve qualquer erro do terminal e confira [retenção e privacidade de diagnósticos](preferences/troubleshooting.md#operational-details) antes de compartilhar.
