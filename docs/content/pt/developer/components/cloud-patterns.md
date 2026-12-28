---
title: "Padrões de revisão do Cloud"
docId: "developer.components.cloud-patterns"
translationKey: "developer.components.cloud-patterns"
locale: "pt"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "74f2c58571d3a2b00bda5e9af5259d618e40e5fcd1665e6afc7e14f768f17014"
translationRevision: "8edc5aaa90d59bd9819a77240de83d88ea830a898af0cb098f80a490182ee9a6"
---

# Padrões de revisão do Cloud {#cloud-review-patterns}

<span id="purpose"></span>

Revise valores locais e remotos antes de uma operação explícita. Os adaptadores reais do Cloud são responsáveis pelo contexto da conta, pelas verificações de revisão e pela rejeição de respostas desatualizadas.

## Experimente o exemplo {#example}

Abra a revisão e compare os três valores de **Rose** antes de resolver o conflito. O exemplo só usa memória.

<DemoFrame scenario="settings" locale="pt" route="/components/cloud-patterns" title="Exemplo: Padrões de revisão do Cloud" />

## Acessibilidade e recuperação {#accessibility}

Teste com o teclado e em uma janela estreita. Se a prévia travar, reinicie a demo. [Todos os componentes](index.md)

## Código-fonte executável {#source}

<<< @/../examples/cloud-patterns.vue

## API {#api}

<!--@include: @/../.generated/components/cloud-patterns.pt.md-->
