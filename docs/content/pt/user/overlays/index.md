---
title: "Prepare overlays para o OBS"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "pt"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f5761b4efc7a25cf09a376e18e68b273c05e0f50daf8e15c2ea4ae982682fe61"
translationRevision: "2781e9e147d624b4e9e7039412fbf68f25dab5f6c22552a2c4b7b05493a11dd6"
order: 10
---

# Prepare overlays para o OBS {#prepare-overlays-for-obs}

## Objetivo e pré-requisitos {#goal-and-prerequisites}

Para usar o OBS, instale o plugin opcional Event Gateway em Plugins e ative-o. O aplicativo não inclui um editor de widgets.

## Projete e visualize {#design-and-preview}

Mantenha o ID do documento e a URL original da fonte de navegador. Execute o gateway e o OBS no mesmo computador. Verifique o serviço em `http://127.0.0.1:17452/health`

O editor do repositório do plugin é experimental. A fonte precisa do manifesto, do JavaScript compilado e do CSS. Iniciar o gateway não recupera documentos perdidos.

## Backup na nuvem {#use-the-cloud-library}

Antes de reinstalar, faça uma cópia privada do documento e dos arquivos. O plugin atual não gerencia revisões na Cloud. Importar uma cópia com outro ID muda a URL.

## Resultado esperado e status {#expected-result-and-status}

Atualize a fonte existente e confira um evento de teste no OBS. Não inclua credenciais na URL nem nas capturas.

## Recuperação {#recovery}

Se a saída estiver vazia, confira a porta e restaure os arquivos de uma cópia confiável com o mesmo ID. Sem uma cópia, preserve os arquivos e colete diagnósticos.

## Detalhes de operação {#operational-details}

[RemakeLive/plugins-example-tiktools](https://github.com/RemakeLive/plugins-example-tiktools)

`/widgets/cloud-overlay/#doc=<id>`
