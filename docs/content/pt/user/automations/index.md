---
title: "Organize automações"
docId: "user.automations.index"
translationKey: "user.automations.index"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "1f8f6670792c055a2c33aa6693f40becd471405937ab612a36c300dadf4daffe"
translationRevision: "34a7e5a56e634a7f18eea2e2ccb34d6dd0f0d8445140c3744ecc0884e37c2d8e"
order: 10
---

# Organize automações {#organize-automations}

## Teste aqui {#goal-and-prerequisites}

**Automações** → [primeira regra de registro](first-rule.md)

<DemoFrame scenario="automation" locale="pt" panel="automation" title="Experimente o espaço de automações" />

## Entenda a biblioteca {#understand-the-library}

| Para testar | Abra |
| --- | --- |
| **Ações** | **Escrever no registro** |
| **Eventos** | **Alguém comenta** → `core.log` |
| **Variáveis** | [Variáveis](variables.md) |
| [conexão real com uma LIVE](../live/connections.md) | **Execuções recentes** |

Neste teste, associe apenas `core.log` e use dados fictícios. Áudio, HTTP e plugins podem produzir efeitos reais.

<TourFrame id="automationFilters" locale="pt" title="Guia interativo: Filtros e condições" />

<TourFrame id="automationCooldowns" locale="pt" title="Guia interativo: Cooldowns e modos" />

<DocSteps>

1. Abra **Automações** e confirme o perfil ativo antes de editar.
2. Escolha um acionador aceito pelo host atual. Use o seletor de campos para adicionar filtros desse acionador.
3. Defina um intervalo de espera e seu escopo. Um intervalo global limita a regra entre todos os espectadores; um intervalo por usuário acompanha cada espectador separadamente.
4. Vincule as ações desejadas na ordem. O modo normal executa a lista escolhida; o modo aleatório seleciona uma ação dela.
5. Salve, revise as alterações de definição exibidas e ative explicitamente os registros que pretende executar. Confira no histórico de execução o nome da ação, o resultado e o erro.

</DocSteps>

## Confira a execução {#expected-result-and-status}

Confira os dois controles no perfil ativo. Ative os plugins antes de escolher seus gatilhos.

**Alterações** → [comparação com referência local](../cloud/changes.md)

## Se algo falhar {#recovery}

Quando não houver execução, verifique perfil ativo, estados de ativação, acionador, filtros, intervalo de espera e ações ausentes, nessa ordem. Para um conflito de revisão, leia a definição salva atual e revise novamente. Não sobrescreva a atualização de outra pessoa às cegas. Exporte um [perfil](templates.md) que funcione antes de fazer alterações amplas.

## Detalhes e limites {#operational-details}

Antes de trocar perfil/importar, leia [ativação por superfície](templates.md#operational-details). A troca pode ativar membros desativados individualmente. Cooldown fica em memória, limitado a 24 horas; sem uniqueId os espectadores compartilham escopo anônimo. A tabela esvazia ao atingir 8.192 chaves: sobrecarga ou reinício podem permitir execuções adicionais. Não é cota durável nem garantia contra replay.

<details>
<summary>Filtros e capturas</summary>

Toda comparação aceita uma lista de valores em vez de um único valor. A combinação padrão é “qualquer”: a condição é atendida quando pelo menos um valor corresponde. Mude o quantificador para “todos” quando todos os valores precisarem corresponder — com “não é”, isso significa “não é nenhum”. Uma condição também pode nomear um alias de captura: o valor vencedor fica disponível nos modelos de ação como <code v-pre>{{ match.&lt;alias&gt; }}</code> (ou <code v-pre>{{ match.&lt;posição&gt; }}</code> sem alias). Abaixo das condições sempre obrigatórias, você pode adicionar até quatro **alternativas**: grupos em que todas as condições precisam passar internamente, e basta um único grupo para o evento disparar.

</details>

## Operações de linha de comando {#command-line-operations}

<details>
<summary>Ver comandos e opções</summary>

[referência completa de comandos](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-automation.pt.md-->

<!--@include: @/../.generated/cli-domain-workflow.pt.md-->

</details>
