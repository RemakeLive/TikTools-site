---
title: "Requisitos"
docId: "user.start.requirements"
translationKey: "user.start.requirements"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "7212d2e423f4becf14a3f8171e1b4cc32efb1c23de7ea0777423ead4e03ea0df"
translationRevision: "6351b0fd470a166115fbd22b8ef049c96c11a1573c4d41178cb3c49f87c3145b"
order: 10
---

# Requisitos {#requirements}

## Antes de começar {#goal}

Use uma sessão gráfica no Windows ou Linux. Os pacotes de desktop são para x86_64.

## O que você precisa {#what-you-need}

| Plataforma | Ambiente |
| --- | --- |
| Windows | Microsoft WebView2 |
| Linux | GTK · WebKitGTK |
| TikTok LIVE | Internet · sala ao vivo |

- Armazenamento fora do diretório de instalação para dados SQLite, plugins e registros. O aplicativo determina um diretório de dados por usuário; mover o executável não move esses dados.

<details>
<summary>Mais opções</summary>

Uma conta do Cloud é necessária para operações de catálogo ou colaboração baseadas em conta, não para todos os editores locais. O OBS só é necessário se você quiser exibir um widget em uma transmissão. Integrações de áudio/TTS podem exigir um plugin instalado separadamente e seu próprio provedor ou serviço.

</details>

## Verifique o ambiente {#check-the-environment}

<DocSteps>

1. No Windows, instale o WebView2 se o instalador informar sua ausência. No Linux, resolva bibliotecas de execução ausentes pelo gerenciador de pacotes da distribuição.
2. Continue com a [instalação](installation.md) e depois com [sua primeira LIVE](first-live.md).

</DocSteps>

## Confira o resultado {#expected-result}

O aplicativo abre e a navegação principal funciona mesmo offline.

## Se algo falhar {#recovery}

Para uma janela em branco ou encerramento precoce, colete os diagnósticos de inicialização e a versão exata do pacote. AppImage e DEB são formatos de instalação diferentes; nenhum é um executável Android. Consulte [Termux e operação sem interface gráfica](termux.md) para esse ambiente. A compilação do código-fonte tem requisitos adicionais no guia de desenvolvimento.

## Detalhes e limites {#operational-details}

Se a janela não abrir, procure o log nativo `tiktools.log`: Windows `%LOCALAPPDATA%/TikTools/logs`, Linux `${XDG_DATA_HOME:-~/.local/share}/TikTools/logs`, salvo alterações em `TIKTOOLS_HOME` ou `TIKTOOLS_LOG_DIR`. O registro pode falhar antes de criar o arquivo. Preserve o erro do terminal e confira [retenção e privacidade](preferences/troubleshooting.md#operational-details) antes de compartilhar.
