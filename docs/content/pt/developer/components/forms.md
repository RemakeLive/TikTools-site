---
title: "Formulários"
docId: "developer.components.forms"
translationKey: "developer.components.forms"
locale: "pt"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "03012440d572ceb96a61ec06cc2830789e6836d4bb70f38c35898dddaa37856d"
translationRevision: "24b071ff766bfca426fc4bfab80c4b13f17a6fd70ff1095a0c489b3cf511a61a"
---

# Formulários {#forms}

<span id="purpose"></span>

Associe rótulos, dicas e erros ao controle real. As linhas de formulário permitem tanto associação automática quanto atributos explícitos com escopo.

## Experimente o exemplo {#example}

Selecione o estado de erro. Foque o campo obrigatório e verifique se o erro chega ao controle por `controlAttrs`.

<DemoFrame scenario="settings" locale="pt" route="/components/forms" title="Exemplo: Formulários" />

## Acessibilidade e recuperação {#accessibility}

Teste com o teclado e em uma janela estreita. Se a prévia travar, reinicie a demo. [Todos os componentes](index.md)

## Detalhes de operação {#operational-details}

`BaseSchemaForm` controla modelo JSON, não persistência. Passe schema, `uiHints.fields`, `fieldOptions`, `fieldErrors`, opcionais `suggestionsFor` e `openMediaPicker`. Hint usa `showIf:{key,equals,notEquals}` para visibilidade; `advanced` agrupa campos opcionais. O proprietário carrega opções dinâmicas e preserva seleção. Erros são por campo; mídia real exige picker fornecido. O exemplo combina textarea/mídia condicional e grupo. Valores aceitos atualizam modelo; salvar ainda exige validação de domínio/host.

`BaseFormRow` infere um input exceto com `group=true`. O slot oferece `controlAttrs:{id,aria-describedby,aria-invalid,aria-required}` ao controle real. Para vários use `group`, nomeie cada filho sem repetir id; ajuda/erro se associam ao grupo. `useSplitAttrs` envia class/style ao contêiner e outros atributos/listeners ao controle. File upload aceita um arquivo e confere tamanho/tipo configurados; falha limpa modelo e mostra erro. Selecionar não é enviar remotamente.

## Código-fonte executável {#source}

<<< @/../examples/forms.vue

## API {#api}

<!--@include: @/../.generated/components/forms.pt.md-->
