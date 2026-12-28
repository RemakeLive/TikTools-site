---
title: "Configure regras de pontos"
docId: "user.points.rules"
translationKey: "user.points.rules"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "ca0d6c1387483c298255d18520d0f830f6334ad72a897d17a9024af98db176bb"
translationRevision: "519a25e258bfaa860303784b4b7747ba9b778a3301eba3956233e6f1046c7518"
order: 10
---

# Configure regras de pontos {#configure-point-rules}

## Teste uma mensagem {#goal-and-prerequisites}

**Pontos** → **Regras de pontos** → **Mensagens do chat** → 1

<DemoFrame scenario="points" locale="pt" panel="points" title="Explore as regras e os saldos de pontos" />

## Defina a política de ganhos {#set-the-earning-policy}

<TourFrame id="points" locale="pt" title="Guia interativo: Pontos" />

| Ajuste | Exemplo |
| --- | --- |
| **Nome da moeda** | `Stars` |
| **Mensagens do chat** | 1 |
| **Curtidas** | 0.1 |
| **Bônus de assinante** | 0 % |
| **Pontos por nível** | 100 |

**Salvar regras** → **Regras salvas**

## Confira o resultado {#expected-result-and-status}

Conecte-se por [Conexões](../live/connections.md), observe um novo evento de chat no [feed](../live/feed.md), use **Atualizar classificação** e pesquise esse espectador.

| Teste | Resultado |
| --- | --- |
| **Mensagens do chat** | 1 × 1 = **+1** |
| **Curtidas** | 10 × 0.1 = **+1** |

<DocCallout title="Compare o saldo resultante" tone="info">

Uma automação que também atribui pontos pode adicionar uma segunda atribuição. Se um espectador receber mais do que o ponto isolado do chat, verifique as fontes habilitadas e as automações ativas.

</DocCallout>

## Se algo falhar {#recovery}

Verifique primeiro o interruptor da fonte, a taxa salva e o identificador do espectador. Os controles de redefinição ficam bloqueados durante conexões LIVE ativas/em andamento. Desconecte antes de uma redefinição planejada, leia sua confirmação e mantenha um [backup com o aplicativo fechado](../preferences/backups.md) antes de limpar saldos acumulados.

## Redefinir pontos {#operational-details}

<DocCallout title="Entenda o alcance da redefinição" tone="warning">

O menu da linha redefine um espectador para 0 pontos e nível 1 e acrescenta um marcador de redefinição. **Zerar todos os pontos** afeta todos os espectadores armazenados nesta instalação, entre criadores: define todos os saldos como 0 e os níveis como 1 e apaga o histórico de transações de pontos. Mantém os registros de espectadores e os contadores acumulados, e não limpa o feed nem o Análises. Desconecte a LIVE, exporte um backup com o aplicativo fechado e leia o alcance antes de confirmar.

</DocCallout>

<details>
<summary>Taxas e ajustes</summary>

As taxas de presentes e curtidas usam as quantidades de contribuição recebidas. Por exemplo, uma contribuição de `10` curtidas a `0.1` ponto por curtida produz `1` ponto antes de qualquer bônus aplicável. Uma linha exibida no feed não é necessariamente uma unidade de contribuição. Alterar as taxas define a política para atribuições seguintes; não recalcula o passado.

Ajustes manuais positivos usam o bônus de assinante salvo: +100 com bônus de 50% concede +150 a um assinante. Um ajuste de −100 não recebe esse bônus; os saldos param em zero. Confira o saldo resultante em vez de presumir que o delta informado é exato. A tabela busca apenas na sua captura dos 100 primeiros; um nome ausente não comprova que o espectador não tenha registro salvo.

</details>

## Operações de linha de comando {#command-line-operations}

<details>
<summary>Ver comandos e opções</summary>

[referência completa de comandos](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-points.pt.md-->

</details>
