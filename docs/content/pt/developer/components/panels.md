---
title: "Painéis e diálogos"
docId: "developer.components.panels"
translationKey: "developer.components.panels"
locale: "pt"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "6d16ca19d817adfed70e68c5a354940a1d4c9ece7f63ac7c658d2acc0f9a29d8"
translationRevision: "327be994b9e66c3c7c4552050d920c85a6a49a651c612387f876fc1168a43d5e"
---

# Painéis e diálogos {#panels-and-dialogs}

<span id="purpose"></span>

Use um painel para conteúdo relacionado e um diálogo para uma tarefa explícita. Os diálogos são responsáveis pela contenção do foco e pelo comportamento nativo de Escape.

## Experimente o exemplo {#example}

Abra a janela no painel. Pressione <kbd>Tab</kbd> e confira se o foco permanece dentro até fechá-la.

<DemoFrame scenario="settings" locale="pt" route="/components/panels" title="Exemplo: Painéis e diálogos" />

## Acessibilidade e recuperação {#accessibility}

Teste com o teclado e em uma janela estreita. Se a prévia travar, reinicie a demo. [Todos os componentes](index.md)

## Detalhes de operação {#keyboard-contract}

Revise [teclado, exceções do diálogo e nomes/tooltip](../i18n-accessibility.md#operational-details). Confira foco inicial/retorno no fluxo completo, incluindo diálogos não fecháveis e editores desmontados.

## Código-fonte executável {#source}

<<< @/../examples/panels.vue

## API {#api}

<!--@include: @/../.generated/components/panels.pt.md-->
