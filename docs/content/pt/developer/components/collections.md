---
title: "Listas e tabelas"
docId: "developer.components.collections"
translationKey: "developer.components.collections"
locale: "pt"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "fc5444b035386095310ebdee2a871812570bfbabb062e34d3ac0e70670b2c333"
translationRevision: "1a03329f144e74d56e67fdd7752d323504d4be7d6b79cac42512fe8730fc5a6b"
---

# Listas e tabelas {#lists-and-tables}

<span id="purpose"></span>

Selecione chaves estáveis e ative registros com o teclado ou ponteiro. A ordenação altera o modelo; o responsável fornece as linhas ordenadas.

## Experimente o exemplo {#example}

Selecione uma linha e ordene por **#**. A lista e a tabela devem manter a mesma seleção.

<DemoFrame scenario="settings" locale="pt" route="/components/collections" title="Exemplo: Listas e tabelas" />

## Acessibilidade e recuperação {#accessibility}

Teste com o teclado e em uma janela estreita. Se a prévia travar, reinicie a demo. [Todos os componentes](index.md)

## Detalhes de operação {#operational-details}

O exemplo mantém estado no pai. Sort da tabela é modelo vinculado que ordena três linhas com computed; o cabeçalho muda ordem mantendo o ID selecionado. Editores guardam rascunhos fora do filho com key: escrever, trocar e voltar preserva cada um. Aba/diálogo não persistem rascunhos. Escolha estado pai, conteúdo montado ou KeepAlive explicitamente.

## Código-fonte executável {#source}

<<< @/../examples/collections.vue

## API {#api}

<!--@include: @/../.generated/components/collections.pt.md-->
