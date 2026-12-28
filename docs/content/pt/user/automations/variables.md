---
title: "Reutilize e revise variáveis de execução"
docId: "user.automations.variables"
translationKey: "user.automations.variables"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "e98f6217a2fb46322aa22f433059faa3aef32c2cc4b0750ec0c92257b363d9a5"
translationRevision: "82ae23c6b0c23b6addfe8b6677dfc48af9570d5b0c92d93f86f12923bafc2894"
order: 40
---

# Reutilize e revise variáveis de execução {#reuse-and-review-runtime-variables}

## Teste aqui {#goal-and-prerequisites}

**Automações** → **Variáveis**

<DemoFrame scenario="automation" locale="pt" panel="automation" title="Experimente o espaço de automações" />

## Salve um valor local {#save-a-local-value}

<TourFrame id="automationVariables" locale="pt" title="Guia interativo: Automações: variáveis" />

<DocSteps>

1. **Adicionar variável global** → `showLabel` → `Programa da noite` → **Salvar variáveis globais**
2. **Ações** → **Escrever no registro** → **+** → **Inserir variável**

</DocSteps>

```text
{{ globals.showLabel }}: {{ event.user.uniqueId }}
```

Teste uma ação apenas de registro para inspecionar o texto renderizado. Altere `showLabel`, salve novamente e execute um novo teste. As definições de ações existentes podem reutilizar o valor atualizado sem reimportar um modelo.

<details>
<summary>Chaves e tipos</summary>

Adicione uma variável chamada `showLabel`. As chaves começam com uma letra ou sublinhado e podem conter letras, dígitos, pontos, sublinhados e hifens, até `64` caracteres. Evite chaves duplicadas.

Quando a edição tipada estiver disponível, escolha texto e digite `Programa da noite`. Outros tipos aceitos são número, booleano, lista e segredo. Listas usam um array JSON de strings, como `["vermelho", "azul"]`.

</details>

<details>
<summary>Parâmetros e capturas</summary>

Os `params` do modelo são substituídos na aplicação do modelo; `globals` são lidos na execução. Uma chave ausente em tempo de execução é renderizada como texto vazio, portanto confira a grafia antes de usá-la em um destino ou identificador. Use as sugestões de variáveis do campo para caminhos de evento adequados ao seu acionador.

As condições também podem publicar valores por correspondência. Quando um filtro declara um alias de captura, o valor que o satisfez fica disponível durante a renderização das ações do evento como <code v-pre>{{ match.&lt;alias&gt; }}</code> (ou <code v-pre>{{ match.&lt;posição&gt; }}</code> sem alias). Por exemplo, uma condição “começa com” no comentário com o alias `prefix` permite que uma ação de registro imprima <code v-pre>{{ match.prefix }}</code>. As capturas são texto simples limitado, só são produzidas pelos filtros e alternativas que realmente corresponderam e não alteram as chaves de espera.

</details>

## Revise alterações do Cloud separadamente {#review-cloud-changes-separately}

Valores secretos ou bloqueados ficam mascarados nas comparações e não podem ser enviados por esse caminho revisado. Nunca transforme um segredo em texto comum apenas para contornar esse bloqueio.

## Se algo falhar {#expected-result-status-and-recovery}

Variáveis locais e compartilhamento revisado condicionado às capacidades estão disponíveis; salvar localmente nunca envia automaticamente. Chaves inválidas, valores tipados inválidos e revisões desatualizadas bloqueiam o salvamento. Corrija o campo destacado ou recarregue antes de tentar novamente. Para falhas de conta, consulte [conta do Cloud](../cloud/account.md); para o comportamento de comparação, consulte [Alterações](../cloud/changes.md).

## Operações de linha de comando {#command-line-operations}

<details>
<summary>Ver comandos e opções</summary>

[referência completa de comandos](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-globals.pt.md-->

</details>
