---
title: "Prepare overlays para o OBS"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "pt"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "c0365c559df967699e4220ca7afe9235e9c5db7ba082f7d3f5e2b52a6f97cd57"
translationRevision: "c741627fd8c46b83777ad08c4110d6ddf7a9ef3612f5204575ec53cda0a2f71b"
order: 10
---

# Prepare overlays para o OBS {#prepare-overlays-for-obs}

## Objetivo e pré-requisitos {#goal-and-prerequisites}

Estas instruções se aplicam às versões de desktop com [#490](https://github.com/RemakeLive/TikTools-app/pull/490). Versões anteriores podem manter o editor. Para usar o OBS, instale o plugin opcional Event Gateway em Plugins e ative-o. O aplicativo não inclui um editor de widgets.

## Projete e visualize {#design-and-preview}

Para uma nova fonte, obtenha o ID de um documento publicado por uma ferramenta compatível. O gateway distribuído não cria documentos. No OBS adicione uma fonte de navegador com a URL abaixo, substituindo `<id>` e ajustando a porta. Sem um documento, confira os [requisitos do plugin](https://github.com/RemakeLive/plugins-example-tiktools/tree/main/plugins/event-gateway#document-compatibility).

`http://127.0.0.1:17452/widgets/cloud-overlay/#doc=<id>`

Mantenha o ID do documento e a URL original da fonte de navegador. Execute o gateway e o OBS no mesmo computador. Verifique o serviço em `http://127.0.0.1:17452/health`

O editor do repositório do plugin é experimental. A fonte precisa do manifesto, do JavaScript compilado e do CSS. Iniciar o gateway não recupera documentos perdidos.

## Backup na nuvem {#use-the-cloud-library}

Antes de reinstalar, faça uma cópia privada do documento e dos arquivos. O plugin atual não gerencia revisões na Cloud. Importar uma cópia com outro ID muda a URL.

## Resultado esperado e status {#expected-result-and-status}

Mantenha privadas as URLs antigas com tokens. No gateway atual de mesma origem, preserve o ID e remova o token do fragmento. Atualize a fonte existente e confira um evento de teste no OBS. Não inclua credenciais na URL nem nas capturas.

## Recuperação {#recovery}

Antes de migrar, prepare todos os manifestos e arquivos JavaScript e CSS fora do diretório ativo. Criar o diretório privado muda a origem de todos os IDs de uma vez. Arquivos ausentes retornam 404 mesmo se estiverem no pacote anterior.

Se a saída estiver vazia, confira a porta e restaure os arquivos de uma cópia confiável com o mesmo ID. Sem uma cópia, preserve os arquivos e colete diagnósticos.

## Detalhes de operação {#operational-details}

[RemakeLive/plugins-example-tiktools](https://github.com/RemakeLive/plugins-example-tiktools)
