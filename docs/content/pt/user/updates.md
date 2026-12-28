---
title: "Downloads e atualizações"
docId: "user.start.updates"
translationKey: "user.start.updates"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "653e2e0872da0cff5057702f211c236ab5fb238f7b358b0c0fbd57ecbe2db8ac"
translationRevision: "eea51a473d3ad93491ba5ed0c6e095c461cb2cdc331cc1118cac6131d79867d2"
order: 40
---

# Downloads e atualizações {#downloads-and-updates}

## Antes de começar {#goal-and-prerequisites}

**Configurações** → **Geral** → **Atualizações do aplicativo**

[Faça backup e restaure o trabalho local](preferences/backups.md)

## Selecione um canal {#select-a-channel}

A [lista de versões](https://github.com/RemakeLive/remakelive-studio/releases) identifica versões estáveis e preliminares. Uma candidata como `-rc` se destina à verificação. O atualizador do aplicativo distingue feeds estável e beta; ele autentica metadados assinados antes de oferecer uma versão. Um arquivo JSON sem assinatura ou um instalador alterado não é uma atualização aceita.

**Usava o TikTools?** O atualizador antigo consulta o canal do TikTools. Quando um pacote `RemakeLive-Studio-…` aparecer na lista de versões, faça uma cópia do perfil e instale essa versão manualmente uma vez. Confira a versão e o perfil ao reiniciar.

## Verifique e instale {#check-and-install}

<DocSteps>

1. **Verificar atualizações**
2. Leia as notas de versão e escolha o pacote para sua plataforma.
3. Para uma atualização manual, feche o RemakeLive Studio, substitua ou instale o pacote verificado completo e reabra. Mantenha o diretório de dados separado dos arquivos do aplicativo.

</DocSteps>

## Confira o resultado {#expected-result}

O aplicativo reiniciado informa a versão escolhida e consegue ler o perfil local esperado. Pacotes portáteis ZIP/TAR exigem substituição manual. Instalações com disposição desconhecida ou extraída também podem exigir um caminho manual mesmo quando existe um instalador AppImage.

## Recuperação e limitações {#recovery-and-limitations}

Uma falha na verificação de assinatura significa falha na atualização; baixe uma cópia oficial nova e verifique as somas de verificação da versão. Não contorne a verificação. A substituição automática de AppImage e o encaminhamento para NSIS têm controles de compilação separados e são experimentais. Não existe reversão automática geral. Voltar a um binário antigo não desfaz um esquema SQLite migrado.

Informe a versão instalada, o formato do pacote e o erro do atualizador em Diagnósticos. Não anexe chaves de assinatura, tokens de convite ou dados da conta. O [guia de instalação](installation.md) descreve as disposições de pacote compatíveis.

## Detalhes e limites {#operational-details}

<details>
<summary>Como funciona</summary>

Execute a verificação disponível. Compilações sem a chave pública ou capacidade de feed configurada mostram que as verificações estão indisponíveis.

Quando a compilação oferecer download ou encaminhamento manual, siga esse caminho. O fluxo habilita verificações autenticadas somente com a variável de chave pública configurada; a instalação automática tem portas adicionais.

A capacidade do updater é fixada na compilação. Verificar exige feed e chave pública. AppImage automático exige também porta comum de instalação e origem suportada detectada; NSIS exige essa mesma porta E a específica NSIS. Variáveis após instalar não ativam portas compiladas. Portable/extraído/desconhecido usa substituição manual. Verifique versão, reinício e perfil após instalar; download, checksum ou abrir instalador não comprovam conclusão.

</details>
