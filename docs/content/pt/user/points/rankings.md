---
title: "Entenda rankings e competições"
docId: "user.points.rankings"
translationKey: "user.points.rankings"
locale: "pt"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f9fada312e1b14d01b8a74f0a7b654ec2dade95617fee33b198353134da6c8d3"
translationRevision: "e7ddd118e0a2bf605faaef0ef3380fccd122bb5fccf0281bc5e8e7842b207eb9"
order: 30
---

# Entenda rankings e competições {#understand-rankings-and-competitions}

## Teste aqui {#goal-and-prerequisites}

[Pontos](rules.md) · [Atividade ao vivo](../live/feed.md)

<DemoFrame scenario="points" locale="pt" panel="points" title="Experimente rankings e pontos de espectadores" />

## Use a visualização correta {#use-the-right-view}

| Onde | O que fazer |
| --- | --- |
| **Pontos** | Procure um espectador e ordene por pontos, nível ou identificador. |
| **Atividade ao vivo** | Compare os rankings de diamantes e de curtidas. |
| Fonte de navegador | [Sobreposições](../overlays/index.md) |

## Configure um ranking experimental {#configure-an-experimental-ranking}

A área dedicada **Rankings e competições** é experimental. Sua rota de frontend é `#/rankings`, mas ela está deliberadamente oculta na navegação principal e não é restaurada como aba inicial.

<details>
<summary>Mais opções</summary>

Se seu ambiente expuser essa área, comece com um criador, uma sala, agrupamento por usuário e uma janela de sessão. Adicione uma métrica anunciada, como `live.like` / `like.count`, com peso `1`. Defina um limite modesto de resultados e crie a definição. O formulário também aceita janelas móveis e diárias, com limites explícitos de duração/eventos ou deslocamento de fuso horário.

Leia o instantâneo resultante antes de introduzir fontes adicionais. Pausar e retomar afetam a coleta do ranking; redefinir limpa intencionalmente o estado do ranking. Opções de competição e fontes relacionadas a votos têm suas próprias regras de agrupamento. Não presuma que redefinir pontos também redefina uma competição nem que todo agrupamento personalizado funcione com toda métrica.

</details>

## Confira o resultado {#expected-result-and-status}

Um chat pode render pontos sem somar diamantes nem curtidas. Confira a sala e o período antes de comparar totais.

## Se algo falhar {#recovery}

Confira criador, sala, ativação de fontes, janela e estado de pausa quando as pontuações continuarem vazias. Remova combinações de fonte/grupo incompatíveis em vez de inventar nomes de campos. Preserve dados importantes por meio de [backups](../preferences/backups.md) antes das redefinições e inclua o ID da definição e o código de diagnóstico em um relatório.

## Detalhes e limites {#operational-details}

A tabela Pontos solicita 100 espectadores e filtra/ordena apenas essas linhas. Atualizar ou ordenar por nome não pesquisa toda a base. Os rankings do feed mostram 10 linhas por sessão de criador/sala: diamantes de presentes em Geral e quantidades em Curtidas, acompanhando até 5.000 espectadores. Não medem pontos salvos. Confira unidades e limites da sessão antes de comparar totais.

## Operações de linha de comando {#command-line-operations}

<details>
<summary>Ver comandos e opções</summary>

[referência completa de comandos](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-ranking.pt.md-->

<!--@include: @/../.generated/cli-domain-competition.pt.md-->

</details>
