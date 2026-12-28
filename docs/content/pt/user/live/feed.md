---
title: "Leia e inspecione o feed da LIVE"
docId: "user.live.feed"
translationKey: "user.live.feed"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "e6baa6972a22c3d56e9b7e7da61c40d192208e571ca9e7f5d95a329eb854abea"
translationRevision: "88ef80a17f352d70df39871830db2a5e247f86e9d4c97d2b159e677164383fad"
order: 20
---

# Leia e inspecione o feed da LIVE {#read-and-inspect-the-live-feed}

## Teste aqui {#goal-and-prerequisites}

[conexão com LIVE](connections.md) → **Atividade ao vivo** → **Chat** → `Luna`

<DemoFrame scenario="feed" locale="pt" title="Demonstração: feed" />

## Inspecione a atividade {#inspect-activity}

<DocSteps>

1. **Pausar rolagem automática** → A rolagem para. Eventos e regras continuam.
2. Selecione um evento para abrir seu inspetor.
3. Selecione o nome ou avatar de um espectador para inspecionar seu perfil acompanhado.
4. **Todos** → **Retomar rolagem automática**

</DocSteps>

## Confira o resultado {#expected-result-and-status}

Confira o evento e o espectador. Sem um distintivo, o cargo pode ser desconhecido.

[Análises](../points/statistics.md)

## Se algo falhar {#recovery}

Se o feed estiver vazio, remova os filtros, retome a rolagem e confira o status da conexão. Uma sala silenciosa pode estar funcionando normalmente. Reconectar ao mesmo criador mantém o contexto; trocar de criador o altera. **Limpar feed** esvazia o feed de trabalho e não redefine pontos nem análises. Investigue indicadores de perda pelos [diagnósticos](../preferences/troubleshooting.md), sem presumir que todas as linhas ausentes da exibição sejam eventos perdidos na origem.

## Detalhes e limites {#operational-details}

<details>
<summary>Funções e histórico</summary>

As linhas de chat, chat de emotes e presentes podem mostrar selos **MOD** ou **SUB** quando o TikTok informa que o autor é moderador ou assinante do criador atual. Uma linha sem selo não comprova o estado oposto porque a plataforma pode omitir um valor desconhecido. Os filtros de automação podem inspecionar `event.user.isModerator` e `event.user.isSubscriber`; um valor `null` ou ausente significa desconhecido, não falso.

Esta versão mantém até 300 eventos visíveis e prepara até 900 enquanto a apresentação aguarda. Remove primeiro a linha mais antiga que não é presente; presentes só saem quando não restam outros tipos. Um presente antigo pode permanecer depois de um chat recente. Pausar a rolagem não interrompe a entrada nem garante retenção. Filtros não recuperam linhas removidas; um aviso de perda indica uma visualização incompleta, não autorização para repetir pontos ou ações.

</details>
