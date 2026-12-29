---
title: "Développer RemakeLive Studio"
docId: "developer.overview"
translationKey: "developer.overview"
locale: fr
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "a0b942619d24aee828c37df71baa8550baae1e4cf05e35e65932cf64f78feb68"
translationRevision: "195808f526f502e4b01aedfb3fd4351d89e2ad898d33db0704d86e8b1263eae9"
order: 0
---

# Développer RemakeLive Studio {#develop-tiktools}

Utilisez l’environnement le plus simple permettant de vérifier votre modification.

[configuration de développement](setup.md)

## Choisir un point d’entrée {#choose-an-entry-point}

| Travail | Point d’entrée | Ce qu’il permet de vérifier |
| --- | --- | --- |
| Composants et stores Vue | Vite, Vitest et ControlClient injecté | Comportement de l’interface ; aucune validation de fenêtre native. |
| Intégration de bureau | `bun run start` | Intégration WebView et IPC de développement. |
| Services natifs | Tests Cargo ciblés | Contrats du cœur, persistance et comportement des services. |
| Accès navigateur sans interface native | `bun run dev` | Un hôte natif, un adaptateur local et Vite avec appairage. |
| [remakelive-studio-site](https://github.com/RemakeLive/remakelive-studio-site) | `bun run docs:dev` | VizePress · `docs/content` |
| Démo publique | Entrée de démo distincte et transport simulé | Scénarios fictifs déterministes, pas les services distants. |

## Responsabilité du code source {#source-ownership}

- `crates/tiktools-core` : services, opérations et SQLite. Il ne dépend pas d’une WebView.
- `crates/tiktools-control-api` : registre, routage JSON-RPC, IPC et découverte.
- `crates/tiktools-desktop` : Winit/Wry, pont du thread d’interface, cycle de vie et ressources empaquetées.
- `src/web/app` : initialisation, routeur et structure de l’interface. `pages` compose `widgets` et `features` ; `entities` possède les stores/contrats métier ; `shared` contient l’interface réutilisable et l’infrastructure.
- `src/automation/contracts/generated` : contrats d’événements versionnés de l’interface, générés depuis Rust. Ne ressaisissez pas ces schémas dans une démo ou un guide.
- [tiktools-plugin-sdk](https://github.com/RemakeLive/remakelive-studio-plugin-sdk) · [plugins-example-tiktools](https://github.com/RemakeLive/remakelive-studio-plugins)

## Limites des contributions {#contribution-boundary}

Gardez explicites les points d’entrée natif, navigateur local, contrôleur distant et démo. L’absence d’hôte natif est une erreur dans un vrai point d’entrée ; elle ne doit pas sélectionner silencieusement un simulacre. Libérez écouteurs, abonnements et temporisateurs avec leur portée propriétaire. Préservez les fichiers de verrouillage Rust/Bun et les contrôles CI requis.

L’installation utilisateur relève du [guide d’utilisation](../user/installation.md). Ces vérifications de développement n’établissent pas à elles seules la connectivité réelle TikTok, le rendu dans un logiciel de diffusion, la compatibilité WebView native ou la collaboration entre deux ordinateurs.
