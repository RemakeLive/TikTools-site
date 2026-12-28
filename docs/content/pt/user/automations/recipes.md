---
title: "Adapte receitas práticas de automação"
docId: "user.automations.recipes"
translationKey: "user.automations.recipes"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f3247a3a5a82cf8cbbde795d8e9c91bf16487b3698b10c065a75c58a45229ab7"
translationRevision: "b8c396bdf7713ab81dfc6bf28faaa1032702aaaa8c63bcc471864823e8095cab"
order: 30
---

# Adapte receitas práticas de automação {#adapt-practical-automation-recipes}

## Teste aqui {#goal-and-prerequisites}

[regra de registro](first-rule.md) → `core.log`

<DemoFrame scenario="automation" locale="pt" panel="automation" title="Experimente o espaço de automações" />

## Reconhecer um comando de chat {#match-a-chat-command}

<TourFrame id="automationEventChat" locale="pt" title="Guia interativo: Eventos de chat e comandos" />

**Alguém comenta** → **Modelos…**

| Modelo | Valor | Aceita | Ignora |
| --- | --- | --- | --- |
| **Comando específico** | `!hello` | `!HELLO Ana` | `/hello` |
| **Qualquer comando** | — | `/play` · `!help` | `! help` |
| **Prefixo do comando** | `/` | `/play` | `!play` |
| **Argumentos do comando** | `Blue` | `/play Blue Moon` | `/blue` |
| **A mensagem começa com** | `!hel` | `!helper` | `/help` |

Para aceitar `hello` com qualquer prefixo permitido, use esta condição → `live.chat` → `event.data.command` → `eq` → `hello`

```text
Olá {{ event.user.uniqueId }}
```

| Campo | `!HELLO Ana` |
| --- | --- |
| `event.data.prefix` | `!` |
| `event.data.command` | `hello` |
| `event.data.args` | `Ana` |

Intervalo → 30 s por espectador

<details>
<summary>Argumentos e funções</summary>

Para um comando com argumentos, adicione uma segunda condição `event.data.args` diferente (`neq`) de um valor vazio, assim o comando sozinho sem argumentos não dispara. Leia os argumentos nos modelos de ação como <code v-pre>{{ event.data.args }}</code> — uma regra de pedido de música os passa diretamente para sua ação de busca, sem configuração de remoção de prefixo. Regras antigas que filtram `event.data.comment` com starts-with continuam funcionando inalteradas.

As reações apenas para moderadores ou assinantes usam a mesma regra de campo: adicione `event.user.isModerator` ou `event.user.isSubscriber` com `is-true`. Qualquer um dos campos pode ser `null` ou estar ausente quando a plataforma não informa esse papel, portanto não use `is-false` como um critério confiável de “não é moderador” ou “não é assinante”, a menos que os eventos inspecionados tragam explicitamente `false`.

</details>

## Escolher um operador de comparação {#choose-a-comparison-operator}

| Operador | Comparação | Letras |
| --- | --- | --- |
| `eq` | Igualdade exata; numérica quando ambos os lados são números | Distingue maiúsculas |
| `neq` | Igualdade invertida; com lista significa «não é nenhum de» | Distingue maiúsculas |
| `in` | O valor inteiro iguala uma entrada da lista, espaços ao redor ignorados | Não distingue maiúsculas |
| `contains` | Subcadeia em qualquer parte do valor | Não distingue maiúsculas |
| `starts-with` | Prefixo do valor | Não distingue maiúsculas |
| `not-starts-with` | Prefixo ausente; com lista, todos os prefixos devem estar ausentes | Não distingue maiúsculas |
| `gt` `gte` `lt` `lte` | Comparação numérica; nunca corresponde a texto simples | — |
| `is-true` `is-false` | Estado booleano, sem valor comparado | — |

## Registre um presente que atenda aos critérios {#record-a-qualifying-gift}

<TourFrame id="automationEventGift" locale="pt" title="Guia interativo: Eventos de presente" />

`live.gift` → `event.data.diamondCount` → `gte` → `10`

```text
Presente {{ event.data.giftName }} de {{ event.user.uniqueId }}
```

Inspecione primeiro os detalhes reais do presente. O valor em diamantes, a contagem de repetições e o indicador de conclusão são campos diferentes. Se quiser uma reação apenas na conclusão, verifique se os dados recebidos fornecem `event.data.repeatEnd` e use a condição booleana verdadeira. Não deduza uma execução por combo concluído apenas de um filtro de nome.

## Limite uma reação compartilhada {#bound-a-shared-reaction}

<TourFrame id="automationEventSocial" locale="pt" title="Guia interativo: Eventos sociais" />

Crie um evento `live.follow` com intervalo de espera global de `10` segundos. Vincule uma ação curta de registro. Se dois espectadores seguirem durante esse intervalo, a espera global pode suprimir a reação posterior. Use o escopo por usuário quando cada espectador precisar de uma permissão separada.

## Confira a execução {#expected-result-and-status}

**Execuções recentes**

| Entrada de teste | Registro |
| --- | --- |
| `!hello` · `/HELLO` · `-Hello` | `hello` |
| `diamondCount = 9` | Sem correspondência |
| `diamondCount = 10` | `live.gift` |

## Se algo falhar {#recovery}

Se uma receita falhar, volte a uma única ação de registro, inspecione os dados e simplifique temporariamente as condições. Não desative os limites de uma transmissão movimentada durante a investigação. Testes de áudio, pontos, HTTP e plugins podem produzir efeitos reais. Confira a [configuração de áudio](../plugins/audio.md), as [variáveis](variables.md) e os [diagnósticos de execução](../preferences/troubleshooting.md) antes de adicionar essas dependências.

<details>
<summary>Mais opções</summary>

Para várias ações, ordene a lista e mantenha o modo de todas as ações quando cada etapa for necessária. O modo aleatório escolhe uma ação; não executa todas as etapas em ordem aleatória. Adicione `core.delay` apenas quando as etapas seguintes precisarem aguardar.

</details>

<TourFrame id="automationEventRoom" locale="pt" title="Guia interativo: Eventos de sala" />

<TourFrame id="automationActionHttp" locale="pt" title="Guia interativo: Ações webhook (HTTP)" />

<TourFrame id="automationActionVars" locale="pt" title="Guia interativo: Variáveis em ações" />
