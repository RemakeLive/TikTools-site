---
title: "Primeira conexão com uma LIVE"
docId: "user.start.first-live"
translationKey: "user.start.first-live"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "65a2b36cd6d19fe68f4391e3b4fc9d6a51ab78bce04033c9ca953864df7dfae1"
translationRevision: "6c46dd4bbcb04fdd39fa1e8491f94f75559a0d1f1f1a287241006b73d88ed2c7"
order: 30
---

# Primeira conexão com uma LIVE {#first-live-connection}

## Teste aqui {#goal-and-prerequisites}

Cada painel usa dados fictícios independentes. Para acompanhar uma LIVE pública no TikTok, [conecte-se pela web](web-app.md#connect) com sua conta.

## Conecte-se {#connect}

**Conexões** → `demo_creator` → **Conectar** → **Ao vivo**

<DemoFrame scenario="connection" locale="pt" panel="connection" title="Pratique sua primeira conexão" />

## Confira o resultado {#expected-result}

**Atividade ao vivo** → Selecione um comentário → Confira o espectador e a hora

<DemoFrame scenario="feed" locale="pt" panel="feed" title="Inspecione eventos no feed de exemplo" />

## Monitoramento e reconexão {#monitoring-and-reconnecting}

| Onde | O que fazer |
| --- | --- |
| **Monitorar e conectar automaticamente** | **Aguardando a LIVE** → **Verificando o criador** |
| **Reconectar** | Mesmo criador |
| **Desconectar** | Trocar de criador |

## Se algo falhar {#recovery}

Para um criador offline, confirme que a sala está ao vivo antes de tentar novamente. Para erros de autenticação ou limite de requisições, inspecione **Diagnósticos** e siga a condição informada para nova tentativa; cliques repetidos não corrigem uma sessão expirada no serviço.

<DocCallout title="Mantenha os cookies de sessão privados" tone="warning">

Se a sala exigir um cookie de sessão, insira-o apenas no campo oculto do desktop. Não o compartilhe.

</DocCallout>

[Gerencie conexões com LIVE](live/connections.md) · [Leia e inspecione o feed da LIVE](live/feed.md)
