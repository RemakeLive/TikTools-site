---
title: "SDK des widgets, passerelle et frontières des incrustations"
docId: "developer.overlays"
translationKey: "developer.overlays"
locale: fr
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "67c8c1532f4009f8735fad9308dae59f1af33348a7c5a95f2b795e8276424874"
translationRevision: "be9705fb6b9e5baa7c75b363dc6e3d9caf7796e4a1a1bf2d501b9630628565e8"
order: 170
---

# SDK des widgets, passerelle et frontières des incrustations {#widget-sdk-gateway-and-overlay-boundaries}

## Objectif et prérequis {#goal-and-prerequisites}

Pour OBS, installez le plugin facultatif Event Gateway depuis Plugins et activez-le. L’application de bureau ne comporte pas d’éditeur de widgets.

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

Actualisez la source existante et vérifiez un événement de test dans OBS. Évitez toute donnée d’authentification dans l’URL et les captures.

## Récupération {#recovery}

Si la source reste vide, vérifiez le port et restaurez les fichiers depuis une sauvegarde fiable avec le même identifiant. Sinon, conservez les fichiers et recueillez les diagnostics.

## Détails de fonctionnement {#operational-details}

Exécutez le test de la passerelle réelle dans le dépôt des plugins avec Rust et Chromium. Vérifiez ensuite l’URL dans OBS avec des événements en direct.

```sh
bun x --no-install playwright test --config src/widgets/playwright.gateway.config.ts
```
