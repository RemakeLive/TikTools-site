---
title: "Revise alterações por área"
docId: "user.cloud.changes"
translationKey: "user.cloud.changes"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "24e7a503001f5ebf207593019937b5b80d2cd47ba024cb494c81516ca42b0728"
translationRevision: "d1f614db0432d7723a94e53be1740ad9c06f114cc6544cffc4d2bf8e8009cb3f"
order: 20
---

# Revise alterações por área {#review-changes-by-area}

## Teste aqui {#goal-and-prerequisites}

**Automações** → **Eventos** → **Alterações**

<TourFrame id="changes" locale="pt" title="Demonstração: Cloud" />

## Revise Events e Actions localmente {#review-events-and-actions-locally}

Leia o aviso: essa área compara as definições atuais com uma referência mantida neste dispositivo. A primeira visita carregada inicializa essa referência, portanto pode legitimamente não mostrar alterações.

<DocSteps>

1. Selecione um registro adicionado, modificado ou excluído e inspecione os valores anteriores e posteriores.
2. Escolha **Marcar como revisto** somente quando quiser que a seção atual se torne a nova referência local. Isso não envia definições nem aprova execução delegada.

</DocSteps>

[Faça backup e restaure o trabalho local](../preferences/backups.md)

Use **Repor a versão sincronizada** apenas quando pretender restaurar a referência. Para um registro recém-adicionado, a redefinição o remove; para um registro modificado/excluído, ela restaura a definição mantida. Salve uma exportação antes, se necessário.

## Revise Variáveis e Plugins explicitamente {#review-variables-and-plugins-explicitly}

| Escopo | Resultado |
| --- | --- |
| **Variáveis** | [Variáveis](../automations/variables.md) → [conta autenticada](account.md) |
| **Plugins** | Confira os plugins selecionados e os ajustes pendentes antes de sincronizar. |
| [biblioteca/editor](../overlays/index.md) | Salvar revisão |

## Resolver uma alteração da biblioteca do proprietário {#resolve-an-owner-library-change}

<DocSteps>

1. Leia a linha da operação no topo (por exemplo, Importar perfil) e os cartões de antes/depois. O texto informa quantos eventos e ações são afetados; eles são aplicados juntos como uma operação atômica. Um registro novo pode ser renomeado antes de ser salvo.
2. Selecione **Aplicar alterações revisadas** para confirmar. Trocar de perfil apenas muda quais registros estão ativos: registros fora do perfil selecionado são desativados, não excluídos.

</DocSteps>

## Se algo falhar {#expected-result-status-and-recovery}

Não crie uma operação substituta para contornar um resultado não confirmado; leia primeiro a biblioteca atual.

| Onde | O que fazer |
| --- | --- |
| **Ler a biblioteca atual** | **Usar esta biblioteca revisada** |
| Já enviado | **Manter o resultado original e fechar** |

## Detalhes de operação {#operational-details}

<details>
<summary>v1 → v2</summary>

Antes de preparar/migrar v1 → v2, faça backup e coordene versões compatíveis em todos os dispositivos. No setup prepare, confira compatibilidade e visualize; revise contagens de seleção, pendências, conflitos e itens só-v1, sem presumir sincronização. Exigir cabeçalho de época é irreversível para escritas v2 de toda a conta e pode rejeitar dispositivos antigos. Timeout da barreira é ambíguo; repeti-la avança novamente. Atualize estado de época/migração e prévia antes de agir. Ler época não comprova escritas anteriores concluídas.

Em Eventos e Ações, a comparação é local. Se a comparação de variáveis ou plugins expirar, recarregue e confira a conta e a revisão. Se faltar um plugin, revise o inventário e gere outra prévia. Quando o resultado for incerto, guarde o ID e consulte o histórico. Confira os dados originais e a revisão na nuvem antes de prosseguir. Retomar a análise não envia alterações. Se não puder confirmar o resultado, pare sem repetir a operação.

</details>
