---
title: "Revise estatísticas entre datas"
docId: "user.points.statistics"
translationKey: "user.points.statistics"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "6f1793a73e4216e7aab714879acc299f7057086fa9735d81b8fe8ddaa9e13bb2"
translationRevision: "d505269682708d95ee05c3393c4e4b6f6eff72bd64e8aa9fc08d59b8f36a427c"
order: 20
---

# Revise estatísticas entre datas {#review-statistics-across-dates}

## Teste aqui {#goal-and-prerequisites}

[Conexões](../live/connections.md) → **Análises** → **Visão geral**

<DemoFrame scenario="analytics" locale="pt" title="Demonstração: análises" />

## Consulte o período registrado {#query-the-recorded-period}

<TourFrame id="analytics" locale="pt" title="Guia interativo: Análises" />

<DocSteps>

1. Desktop → Usuário do criador → **Hoje** / **7 dias** / **30 dias** / **90 dias**
2. Leia o intervalo exibido e a contagem de sessões antes de comparar resultados.
3. **Visão geral** → **Presentes**
4. **Espectadores** → **Pesquisar colaboradores…**
5. **Sessões**

</DocSteps>

## Confira o resultado {#expected-result-and-status}

| Escopo | Resultado |
| --- | --- |
| Desktop | Totais salvos por criador e data |
| Navegador | Sessão LIVE atual, até desconectar |
| **Pontos** | [taxas de ganho](rules.md) |

## Se algo falhar {#recovery}

Se os dados parecerem ausentes, limpe a pesquisa de contribuidores, amplie o intervalo de datas, confirme o criador e atualize. Após um erro do host, guarde seu código de diagnóstico e tente novamente quando a conexão se recuperar. Limpar o feed não apaga as análises. Um diretório de dados novo não tem histórico anterior; use [backups](../preferences/backups.md) ao mover instalações.

## Detalhes e limites {#operational-details}

<details>
<summary>Como funciona</summary>

A página atual chama a operação nativa `analytics.summary` com um criador e intervalo de datas. Ela lê agregados persistidos, incluindo sessões registradas anteriormente; não se limita aos eventos ainda mantidos no feed atual. O banco de análises armazena agregados, não uma transcrição do chat.

A aba **Análises** mostra os 10 espectadores que mais contribuíram no período selecionado para o criador. A busca filtra esse subconjunto, sem pesquisar todos os espectadores. Esses agregados persistidos têm período e unidade diferentes dos rankings de diamantes/likes da sessão e dos saldos de pontos. Preserve criador, datas e métrica ao exportar ou comparar.

</details>
