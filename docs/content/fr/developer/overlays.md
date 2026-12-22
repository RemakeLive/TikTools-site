---
title: "SDK des widgets, passerelle et frontières des incrustations"
docId: "developer.overlays"
translationKey: "developer.overlays"
locale: fr
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "23fdfbf7a7f93a64920ca0019cfd14e3de5d3b6215cebd8e04da1f6a88eec6a8"
translationRevision: "a0eda2e4c6cf1bb49322d29938c92bba762820f29eca540a86803f223c0ceb0c"
order: 170
---

# SDK des widgets, passerelle et frontières des incrustations {#widget-sdk-gateway-and-overlay-boundaries}

## Objectif et prérequis {#goal-and-prerequisites}

Ces instructions concernent les versions de bureau intégrant [#490](https://github.com/RemakeLive/TikTools-app/pull/490). Les versions antérieures peuvent conserver l’éditeur. Pour OBS, installez le plugin facultatif Event Gateway depuis Plugins et activez-le. L’application de bureau ne comporte pas d’éditeur de widgets.

## Ajouter un modèle {#add-a-template}

L’éditeur du dépôt du plugin est expérimental. La source nécessite le manifeste, le JavaScript compilé et le CSS. Le démarrage de la passerelle ne recrée pas le document.

Compilez et testez les widgets dans le dépôt du plugin. Les comportements sont définis dans `src/widgets/runtime/behavior/factory.ts`

[RemakeLive/plugins-example-tiktools](https://github.com/RemakeLive/plugins-example-tiktools)

```sh
bun install --frozen-lockfile
bun run widgets
bun run test
```

## Protocole de passerelle {#gateway-protocol}

`src/widgets/shared/gateway-client.ts` possède l’authentification, les abonnements, le battement de vie, la reconnexion et le signalement de lacunes. Les widgets consomment des enveloppes métier canoniques, pas TikTok directement. Le point de terminaison des widgets est `/ws/widgets` ; il diffère de l’interface complète du client externe de passerelle. Analysez les enveloppes avec l’analyseur partagé et préservez les frontières des identifiants plutôt que de passer un jeton complet de passerelle par la WebView principale.

## Résultat attendu et état {#expected-result-and-status}

Gardez les anciennes URL contenant des jetons confidentielles. Pour la passerelle actuelle de même origine, conservez l’identifiant et retirez le jeton du fragment. Actualisez la source existante et vérifiez un événement de test dans OBS. Évitez toute donnée d’authentification dans l’URL et les captures.

## Récupération {#recovery}

Avant la migration, préparez tous les manifestes et fichiers JavaScript et CSS hors du répertoire actif. La création du répertoire privé bascule tous les identifiants à la fois. Tout fichier absent renvoie une erreur 404 même s’il reste dans l’ancien paquet.

Si la source reste vide, vérifiez le port et restaurez les fichiers depuis une sauvegarde fiable avec le même identifiant. Sinon, conservez les fichiers et recueillez les diagnostics.

## Détails de fonctionnement {#operational-details}

Exécutez le test de la passerelle réelle dans le dépôt des plugins avec Rust et Chromium. Vérifiez ensuite l’URL dans OBS avec des événements en direct.

```sh
bun x --no-install playwright test --config src/widgets/playwright.gateway.config.ts
```
