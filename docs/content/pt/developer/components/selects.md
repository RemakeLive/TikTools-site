---
title: "ComboBox e SearchSelect"
docId: "developer.components.selects"
translationKey: "developer.components.selects"
locale: "pt"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "8effc4d2fc192cf5eda7c3bda3ff8684472e5b1cf3bd07c2497768f55bfbab9c"
translationRevision: "b5c50226176c94a49499670a73f33eec694c37fc67da7ffe025c74ac0e983a4c"
---

# ComboBox e SearchSelect {#combobox-and-searchselect}

<span id="purpose"></span>

Escolha um valor estável entre opções rotuladas. SearchSelect busca rótulos e valores; um valor selecionado desconhecido é mostrado diretamente.

## Experimente o exemplo {#example}

Escolha a segunda opção. A busca e a lista compartilham o valor. Altere um e confira o outro.

<DemoFrame scenario="settings" locale="pt" route="/components/selects" title="Exemplo: ComboBox e SearchSelect" />

## Acessibilidade e recuperação {#accessibility}

Teste com o teclado e em uma janela estreita. Se a prévia travar, reinicie a demo. [Todos os componentes](index.md)

## Detalhes de operação {#operational-details}

Forneça a opção selecionada durante carga para exibir seu rótulo; se faltar, aparece o valor bruto. `search` emite a consulta para busca remota opcional do proprietário, mantendo busca interna por rótulo/valor. Setas/Home/End percorrem opções habilitadas; Enter escolhe a linha. Com `allowCustom`, confirmar texto remove espaços externos; Escape cancela. Teste ID não carregado, linhas desativadas e valor personalizado além da seleção normal.

## Detalhes de operação {#keyboard-contract}

Revise [teclado, exceções do diálogo e nomes/tooltip](../i18n-accessibility.md#operational-details). Confira foco inicial/retorno no fluxo completo, incluindo diálogos não fecháveis e editores desmontados.

## Código-fonte executável {#source}

<<< @/../examples/selects.vue

## API {#api}

<!--@include: @/../.generated/components/selects.pt.md-->
