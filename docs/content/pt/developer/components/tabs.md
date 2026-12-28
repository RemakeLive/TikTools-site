---
title: "Abas e barras de ferramentas"
docId: "developer.components.tabs"
translationKey: "developer.components.tabs"
locale: "pt"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "0ba4f7df9a5e1ce6eb584b7ee98c74e465c62950e4fd083ec7c5b0b975792f0f"
translationRevision: "8094755a5dbb44f2b528a023940a3cacff0446776d72d8e91f1ee1a9a320baaa"
---

# Abas e barras de ferramentas {#tabs-and-toolbars}

<span id="purpose"></span>

Alterne entre visualizações relacionadas sem perder rascunhos. Dê rótulos acessíveis aos grupos de abas e mantenha os comandos da barra de ferramentas acessíveis pelo teclado.

## Experimente o exemplo {#example}

Escreva um rascunho diferente em cada aba. Volte à primeira e confira se o texto continua lá.

<DemoFrame scenario="settings" locale="pt" route="/components/tabs" title="Exemplo: Abas e barras de ferramentas" />

## Acessibilidade e recuperação {#accessibility}

Teste com o teclado e em uma janela estreita. Se a prévia travar, reinicie a demo. [Todos os componentes](index.md)

## Detalhes de operação {#operational-details}

O exemplo mantém estado no pai. Sort da tabela é modelo vinculado que ordena três linhas com computed; o cabeçalho muda ordem mantendo o ID selecionado. Editores guardam rascunhos fora do filho com key: escrever, trocar e voltar preserva cada um. Aba/diálogo não persistem rascunhos. Escolha estado pai, conteúdo montado ou KeepAlive explicitamente.

## Detalhes de operação {#keyboard-contract}

Revise [teclado, exceções do diálogo e nomes/tooltip](../i18n-accessibility.md#operational-details). Confira foco inicial/retorno no fluxo completo, incluindo diálogos não fecháveis e editores desmontados.

## Código-fonte executável {#source}

<<< @/../examples/tabs.vue

## API {#api}

<!--@include: @/../.generated/components/tabs.pt.md-->
