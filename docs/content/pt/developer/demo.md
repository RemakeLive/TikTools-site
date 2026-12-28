---
title: "Arquitetura e limites da demonstração no navegador"
docId: "developer.demo"
translationKey: "developer.demo"
locale: "pt"
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "4a53c85f02746cd8d61600ee71b8ba9e72ae75e2cb5ee2212f2d6b59c3bf24e7"
translationRevision: "7ca6b34718ec05c3a9e11d216d555aaba78d780b3af110963c935cd6b1493276"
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

Edite os guias em `src/web/features/guided-help/tours/` no `TikTools-app`. Compile a demo e exporte o catálogo.

```sh
bun ci
bun scripts/task.ts demo build
bun scripts/build/generate-site-artifacts.ts
```

Em `TikTools-site`, atualize os dados de `docs/contracts/` e confira os seis idiomas.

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
