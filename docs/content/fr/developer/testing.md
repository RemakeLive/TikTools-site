---
title: "Tests et limites des preuves"
docId: "developer.testing"
translationKey: "developer.testing"
locale: fr
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "fb5f56913a75b04a5be755e3f5d2cd5806b338e72de0a39af147870b31d68ced"
translationRevision: "5c03fb0a2de026ae5edb57073cb99a71c91a72537cbaa3c0fdf51db560d0b504"
order: 210
---

# Tests et limites des preuves {#tests-and-evidence-boundaries}

<span id="goal-and-prerequisites"></span>

Installez avec `bun ci` et Bun 1.5.0. Utilisez des hôtes et comptes de test.

## Choisir une suite ciblée {#choose-a-focused-suite}

```sh
bun scripts/task.ts test
bun scripts/task.ts test web control-client
bun scripts/task.ts test bun automation
bun scripts/task.ts test rust tiktools-core batched_likes --features persistence,provider-runtime
bun scripts/task.ts rust test -p tiktools-client --test parity --locked
bun scripts/task.ts contracts --check
```

La suite rapide par défaut réunit les tests unitaires Bun et les suites Vitest web/widgets. Le lanceur ciblé valide les arguments et rejette l’absence de filtre de test Rust plutôt que d’accepter zéro correspondance. Utilisez le passage direct `rust` pour les options de cible Cargo dépassant la grammaire du lanceur ciblé.

## Vérifier la frontière réelle {#verify-the-actual-boundary}

Les tests de composants Vue utilisent le faux client de contrôle partagé. Les tests Playwright principaux exercent la même SPA avec un faux hôte `window.ipc` installé avant navigation. Les RPC inconnues échouent explicitement et les erreurs de console/page sont vérifiées. Ils utilisent Chromium, pas Wry. Les suites navigateur de l’interface des plugins se trouvent dans le dépôt externe de plugins. Les tests de widgets vérifient la réception via le SDK et les modèles compilés.

Pour un travail navigateur autorisé après compilation des ressources, utilisez `bun scripts/task.ts test e2e`. Cette commande lance un navigateur ; elle est donc volontairement séparée de l’édition documentaire et de l’examen du code sans interface. Les tests de fenêtre native, source navigateur OBS, téléphone, coffre d’identifiants système, remplacement par mise à jour et deux PC nécessitent leurs environnements réels et des preuves explicites.

## Durée d’exécution et coût CI {#execution-time-and-ci-cost}

Commencez localement avec un filtre de fichier/nom ou `bun scripts/task.ts test --changed`. Une exécution complète de l’interface isole tous les fichiers ; Vitest utilise `vmThreads` pour réutiliser l’environnement DOM par worker plutôt que partager l’état applicatif entre fichiers.

La CI compare toute la plage du push ou de la pull request. Les chemins documentaires reconnus omettent les tâches natives ; les changements Vue/démo exécutent le contrôle d’interface. Les sources natives, l’infrastructure de compilation, les manifestes de dépendances, chemins inconnus ou comparaison indisponible conservent tous les contrôles existants. `scripts/ci/ci-scope.mjs` définit la politique de sélection testée. La CI manuelle propose `frontend`, `native` ou `full` ; les appelants réutilisables valident tout par défaut. L’état CI final rejette les tâches sélectionnées échouées ou annulées.

Les caches Rust sont séparés par rôle, système, chaîne d’outils, fichier de verrouillage et révision source. La CI conserve les informations de débogage de table de lignes et désactive les sessions incrémentales pour réduire le volume du cache. Les tests SQLite/profils sériels restent sériels jusqu’à l’isolation indépendante de leurs ressources partagées. Ne retirez pas cette protection pour obtenir un meilleur temps.

[Site](https://github.com/RemakeLive/remakelive-studio-site/blob/main/.github/workflows/site.yml) · La CI vérifie les changements pertinents des PR et de main, avec un contrôle hebdomadaire. Activez `publish` lors du déclenchement manuel ou par le dépôt. La publication exige une compilation réussie et des tests navigateur validés.

## Résultat attendu et état {#expected-result-and-status}

**remakelive-studio** · `bun scripts/task.ts frontend-lint` · `bun scripts/task.ts frontend-build`

[remakelive-studio-site](https://github.com/RemakeLive/remakelive-studio-site) · `bun run docs:check` · `bun test docs/scripts`

## Récupération {#recovery}

Si un filtre ne correspond à rien, corrigez-le plutôt que d’annoncer une réussite. Si une fixture omet une RPC nouvellement requise, étendez son contrat explicite plutôt que de faire réussir les appels inconnus. Rendez visibles les validations manuelles incertaines ou ignorées. Le [lanceur de tests](https://github.com/RemakeLive/remakelive-studio/blob/remake/scripts/lib/test-runner.ts) définit la syntaxe actuelle ; la [performance](performance.md) explique les preuves de charge reproductibles.

<span id="operational-details"></span>

<details>
<summary>Détails de fonctionnement</summary>

**remakelive-studio**

```sh
bun x --no-install playwright install chromium
bun scripts/task.ts test e2e
```

[remakelive-studio-site](https://github.com/RemakeLive/remakelive-studio-site)

Compilez les deux dépôts avant les tests du site. Le workflow Site place la démo et l’application web de la révision épinglée à côté de la documentation.

```sh
bun run site:build
git clone https://github.com/RemakeLive/remakelive-studio.git app-src
git -C app-src checkout --detach "$(jq -r .sourceCommit docs/contracts/api-provenance.json)"
(cd app-src && bun ci && bun scripts/task.ts demo build && bun scripts/task.ts web-app build)
cp -r app-src/dist/demo dist/site/demo
cp -r app-src/dist/web-app dist/site/app
bun x --no-install playwright install --only-shell chromium
bun run test:site
```

</details>
