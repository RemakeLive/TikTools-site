---
title: "Crie sua primeira regra de registro"
docId: "user.automations.first-rule"
translationKey: "user.automations.first-rule"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "203cadf46b86f16b12a4208cefe8093d11b1dc688bb8792f303a3646cf154b69"
translationRevision: "af08974584a35716d09adcd7fcc0aea0b6780c4fb01d510fcf9c07cd6c1ad659"
order: 20
---

# Crie sua primeira regra de registro {#create-your-first-logging-rule}

## Teste aqui {#goal-and-prerequisites}

Neste teste, associe apenas `core.log` e use dados fictícios. Áudio, HTTP e plugins podem produzir efeitos reais.

[a regra de saudação na web](../web-app.md#profile)

<DemoFrame scenario="automation" locale="pt" panel="automation" title="Explore ações e eventos de exemplo" />

## Crie a ação {#create-the-action}

<TourFrame id="automationActions" locale="pt" title="Guia interativo: Automações: ações" />

<DocSteps>

1. **Automações** → **Ações** → **Nova ação…** → **Escrever no registro** → `Verificação do chat`
2. Cole este modelo na mensagem, salve e ative a ação.

</DocSteps>

```text
Verificação do chat: {{ event.user.uniqueId }} disse {{ event.data.comment }}
```

## Crie o evento {#create-the-event}

<TourFrame id="automationEvents" locale="pt" title="Guia interativo: Automações: eventos" />

<DocSteps>

1. **Eventos** → **Novo evento** → `Evento de verificação do chat` → **Alguém comenta** → `Verificação do chat`
2. Intervalo → 10 s · Global
3. **Salvar** → **Testar evento** → **Simulação (sem executar)**
4. `event.data.command` → `eq` → `hello` → **Salvar** → Ativar
5. **Verifique um chat real.** Conecte-se a uma [LIVE](../live/connections.md) em que tenha autorização para testar. Observe uma nova mensagem `!hello` no [feed](../live/feed.md) e depois confira o histórico da automação quando o intervalo de espera permitir.

</DocSteps>

## Confira a execução {#expected-result-and-status}

**Execuções recentes**

| Entrada de teste | Registro |
| --- | --- |
| `!hello` | `Verificação do chat: ana disse !hello` |
| `hello` | Sem correspondência |

## Se algo falhar {#recovery}

Confirme o perfil ativo, a ação ativada, o evento ativado, a mensagem correspondente e o intervalo de espera já decorrido. Ver um chat no feed, por si só, não comprova que uma automação foi executada.

Ao terminar, desative o evento. Em seguida, [experimente outras regras](recipes.md).
