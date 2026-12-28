---
title: "Arquitetura e limites da demonstração no navegador"
docId: "developer.demo"
translationKey: "developer.demo"
locale: "pt"
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "cd6540a6bdfdaff593bbb199af28eb50b6afa0cc50d7025cada2fff03cde5886"
translationRevision: "2853c35aca8bb54e8e026a6e4e01a415effec25cc1e1428c8e6f07631d9c9ea6"
order: 140
---

# Arquitetura e limites da demonstração no navegador {#browser-demo-architecture-and-limits}

<span id="goal-and-prerequisites"></span>

Teste os controles de conexão e eventos. O guia usa exemplos locais do catálogo publicado, sem carregar o app ou chamar a API.

<GuideWalkthrough ids="webConnection webEvents" />

## Componentes e Markdown {#components-and-markdown}

Cole este exemplo no Markdown. O guia herda o idioma da página. Use os IDs de `api/v1/site-api.json`.

```vue
<GuideWalkthrough ids="webConnection webEvents" />
```

Para testar o painel Vue com dados fictícios, inclua um `DemoFrame`. Ajuste o idioma e escolha um painel compatível com o cenário. Use `TourFrame` para percorrer o app.

```vue
<DemoFrame scenario="connection" locale="pt" panel="connection" title="Pratique sua primeira conexão" />
```

## Compile e inspecione {#build-and-inspect}

Edite os guias em `src/web/features/guided-help/tours/` no `remakelive-studio`. Compile a demo e exporte o catálogo.

```sh
bun ci
bun scripts/task.ts demo build
bun scripts/build/generate-site-artifacts.ts
```

Em `remakelive-studio-site`, atualize os dados de `docs/contracts/` e confira os seis idiomas.

```sh
bun ci
bun run docs:check
bun run site:build
```

## Preserve o limite do aplicativo {#preserve-the-application-boundary}

Use uma instância por quadro. Confira a origem, a janela e a instância antes de aceitar um comando de reprodução. Recuse chamadas RPC arbitrárias.

<span id="expected-result-and-status"></span>

## Recuperação e verificação {#recovery-and-verification}

Reinicie um quadro. O outro deve manter o progresso. Pare se a simulação enviar eventos reais ou acessar um serviço ao vivo. [Testes](testing.md)
