---
title: "Développer TikTools"
docId: "developer.overview"
translationKey: "developer.overview"
locale: fr
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "3aca8ab5cd308855f57e5e9e8ff6b81bb3b3ff37253c545b75271ffd5aa2533e"
translationRevision: "66f2febef416a0707dc9f0603b8df379b1952dd54c1f54157dfc3fd034ae9f21"
order: 0
---

# Développer TikTools {#develop-tiktools}

Utilisez l’environnement le plus simple permettant de vérifier votre modification.

[configuration de développement](setup.md)

## Choisir un point d’entrée {#choose-an-entry-point}

| Travail | Point d’entrée | Ce qu’il permet de vérifier |
| --- | --- | --- |
| Composants et stores Vue | Vite, Vitest et ControlClient injecté | Comportement de l’interface ; aucune validation de fenêtre native. |
| Intégration de bureau | `bun run start` | Intégration WebView et IPC de développement. |
| Services natifs | Tests Cargo ciblés | Contrats du cœur, persistance et comportement des services. |
| Accès navigateur sans interface native | `bun run dev` | Un hôte natif, un adaptateur local et Vite avec appairage. |
| [TikTools-site](https://github.com/RemakeLive/TikTools-site) | `bun run docs:dev` | VizePress · `docs/content` |
| Démo publique | Entrée de démo distincte et transport simulé | Scénarios fictifs déterministes, pas les services distants. |

## Responsabilité du code source {#source-ownership}

- `crates/tiktools-core` : services, opérations et SQLite. Il ne dépend pas d’une WebView.
- `crates/tiktools-control-api` : registre, routage JSON-RPC, IPC et découverte.
- `crates/tiktools-desktop` : Winit/Wry, pont du thread d’interface, cycle de vie et ressources empaquetées.
- `src/web/app` : initialisation, routeur et structure de l’interface. `pages` compose `widgets` et `features` ; `entities` possède les stores/contrats métier ; `shared` contient l’interface réutilisable et l’infrastructure.
- `src/automation/contracts/generated` : contrats d’événements versionnés de l’interface, générés depuis Rust. Ne ressaisissez pas ces schémas dans une démo ou un guide.
- [tiktools-plugin-sdk](https://github.com/RemakeLive/tiktools-plugin-sdk) · [plugins-example-tiktools](https://github.com/RemakeLive/plugins-example-tiktools)

## Limites des contributions {#contribution-boundary}

Gardez explicites les points d’entrée natif, navigateur local, contrôleur distant et démo. L’absence d’hôte natif est une erreur dans un vrai point d’entrée ; elle ne doit pas sélectionner silencieusement un simulacre. Libérez écouteurs, abonnements et temporisateurs avec leur portée propriétaire. Préservez les fichiers de verrouillage Rust/Bun et les contrôles CI requis.

L’installation utilisateur relève du [guide d’utilisation](../user/installation.md). Ces vérifications de développement n’établissent pas à elles seules la connectivité réelle TikTok, le rendu OBS, la compatibilité WebView native ou la collaboration entre deux ordinateurs.
