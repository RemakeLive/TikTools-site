---
title: "Importe modelos e gerencie perfis"
docId: "user.automations.templates"
translationKey: "user.automations.templates"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "21980d7265394aee9c2a9f676bd6f94e4b8ece3679bd2d4510bcb32eff04a414"
translationRevision: "cbae9a4a08550fac2bb8bf6f7239488111afe1224fbfc72cc70c8b79339d5dad"
order: 50
---

# Importe modelos e gerencie perfis {#import-templates-and-manage-profiles}

## Teste aqui {#goal-and-prerequisites}

**Automações**

<DemoFrame scenario="automation" locale="pt" panel="automation" title="Experimente o espaço de automações" />

## Escolha a área correta {#choose-the-right-surface}

| Arquivo | Conteúdo |
| --- | --- |
| `.tiktemplate.json` | **Evento** → **Ações** |
| `.tikprofile.json` | Grupo de modelos |

## Revise e importe {#review-and-import}

<TourFrame id="automationTemplates" locale="pt" title="Guia interativo: Modelos de regras" />

<DocSteps>

1. Abra o diálogo de importação desejado e escolha um arquivo ou cole JSON compatível. Confira o nome e a origem preparados antes de continuar.
2. Para um modelo, inspecione o acionador, os tipos de ação e os parâmetros. Para um perfil, inspecione também a quantidade de itens e os parâmetros comuns.
3. Substitua destinos de exemplo, caminhos de mídia e identificadores de espectadores por valores adequados à sua configuração. Não cole credenciais em um arquivo destinado ao compartilhamento.
4. Confira os controles antes de aplicar. Sem `enabled`, o item pode ficar ativo.
5. Aplique/importe explicitamente e aguarde o resultado.
6. Comece com um teste apenas de registro ou inspecione as definições primeiro. Testes de HTTP, áudio, pontos ou plugins podem executar efeitos.
7. Antes de confirmar perfil, revise ativação dos membros do destino e desativação dos demais, incluindo registros avulsos e membros antes desativados.

</DocSteps>

## Confira o resultado {#expected-result-and-status}

Parâmetros como <code v-pre>{{ params.giftName }}</code> são resolvidos ao aplicar um modelo. Referências de execução como <code v-pre>{{ event.user.uniqueId }}</code> permanecem para cada evento, enquanto [Variáveis globais](variables.md) fornece valores salvos compartilhados na execução.

## Se algo falhar {#recovery}

Para JSON inválido, use os erros de análise informados e o tipo de documento esperado; renomear um JSON arbitrário não o converte. Para um conflito de revisão, atualize a biblioteca salva antes de aplicar novamente. Guarde o perfil exportado que funciona e consulte [backups](../preferences/backups.md) para os dados que a exportação de perfil não inclui.

## Detalhes e limites {#operational-details}

<details>
<summary>Importação e ativação</summary>

Importar template manual primeiro salva um documento no catálogo; aplicá-lo cria ações/eventos vinculados. O parser usa true quando `enabled` falta e a aplicação preserva esses valores. Importar perfil manual prepara entradas para revisão do proprietário. O catálogo Cloud salva templates; um perfil Cloud prepara uma mutação com procedência. Origem ou prévia bem-sucedida não garantem desativação universal. Confira comparação final e estados salvos. Na CLI use explicitamente `tiktools template import file.tiktemplate.json --disabled` ou `tiktools template profile-import file.tikprofile.json --disabled`.

Trocar perfil muda ativação: confirmar habilita membros do destino e desabilita todas as ações/eventos externos, incluindo registros avulsos. Membros antes desativados podem ser ativados. Revise ambas as listas. Efeitos ainda exigem gatilhos, condições e runtime disponíveis; a troca não envia sincronização Cloud por si só.

</details>

<details>
<summary>Modelos de plugins</summary>

Os plugins instalados também podem contribuir com modelos de regras somente leitura para este catálogo. Eles são mesclados enquanto o plugin está instalado, ativado e disponível, aparecem ao lado dos modelos do host sem se tornarem cópias do usuário e desaparecem quando o plugin é desativado ou desinstalado. Gerencie-os pelo plugin em vez de excluir um modelo personalizado. Em janelas com menos de 600 px, os cartões de modelo colapsam para seus ícones; use a busca ou amplie a janela quando precisar comparar descrições.

</details>

## Operações de linha de comando {#command-line-operations}

<details>
<summary>Ver comandos e opções</summary>

[referência completa de comandos](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-template.pt.md-->

</details>
