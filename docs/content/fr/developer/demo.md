---
title: "Architecture et limites de la démo navigateur"
docId: "developer.demo"
translationKey: "developer.demo"
locale: fr
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "4a53c85f02746cd8d61600ee71b8ba9e72ae75e2cb5ee2212f2d6b59c3bf24e7"
translationRevision: "1ec028167d240db3218ffde81f98a41ec6844cc1b768edb9b7734f428a4a0ffc"
order: 140
---

# Architecture et limites de la démo navigateur {#browser-demo-architecture-and-limits}

<span id="goal-and-prerequisites"></span>

Testez ici la connexion et les événements. Le guide utilise des exemples locaux du catalogue publié, sans charger l’application ni appeler l’API.

<GuideWalkthrough ids="webConnection webEvents" />

## Composants et Markdown {#components-and-markdown}

Collez cet exemple dans Markdown. Le guide reprend la langue de la page. Utilisez les identifiants de `api/v1/site-api.json`.

```vue
<GuideWalkthrough ids="webConnection webEvents" />
```

Pour tester le panneau Vue avec des données fictives, ajoutez un `DemoFrame`. Adaptez la langue et choisissez un panneau compatible avec le scénario. Utilisez `TourFrame` pour une visite guidée.

```vue
<DemoFrame scenario="connection" locale="fr" panel="connection" title="Essayer le panneau de connexion LIVE" />
```

## Compiler et examiner {#build-and-inspect}

Modifiez les visites dans `src/web/features/guided-help/tours/` de `TikTools-app`. Compilez la démo et exportez le catalogue.

```sh
bun ci
bun scripts/task.ts demo build
bun scripts/build/generate-site-artifacts.ts
```

Dans `TikTools-site`, mettez à jour les données de `docs/contracts/` et vérifiez les six langues.

```sh
bun ci
bun run docs:check
bun run site:build
```

## Préserver la frontière applicative {#preserve-the-application-boundary}

Utilisez une instance par cadre. Vérifiez l’origine, la fenêtre source et l’instance avant toute commande de lecture. Refusez les appels RPC arbitraires.

<span id="expected-result-and-status"></span>

## Récupération et vérification {#recovery-and-verification}

Réinitialisez un cadre. L’autre doit conserver sa progression. Arrêtez le test si la simulation envoie des événements réels ou contacte un service en direct. [tests](testing.md)
