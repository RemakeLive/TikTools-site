---
title: "Périmètre de Termux et du mode sans interface graphique"
docId: "user.start.termux"
translationKey: "user.start.termux"
locale: fr
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "29e03824505c19c73cd1abb19fe44f75975f502c586a6476f8c97935771807a6"
translationRevision: "4e43a6b5f555a4379f1dc53012f048279daa21900548ff7bddfbad251a04244f"
order: 50
---

# Périmètre de Termux et du mode sans interface graphique {#termux-and-headless-scope}

## Avant de commencer {#goal-and-prerequisites}

Installez la CLI native de Termux. Utilisez le même `TIKTOOLS_HOME` privé dans les deux terminaux.

## Utiliser un seul hôte {#use-one-host}

| Terminal | Commande |
| --- | --- |
| 1 | `tiktools host --ipc` |
| 2 | `tiktools system info` |
| 2 | `tiktools live status` |
| 2 | `tiktools api discover` |

Arrêtez-le proprement avec la commande d’arrêt documentée ou Ctrl-C. Ne supprimez pas les verrous de propriété pendant son exécution.

## Aperçu dans un navigateur local {#local-browser-preview}

L’adaptateur facultatif `local-web` peut servir l’interface Vue à un navigateur après un appairage local. Il s’agit d’un aperçu de développement avec ses propres exigences de compilation et de cycle de vie. Il ne fait pas d’Android une cible WebView de bureau prise en charge et n’accorde pas à une personne distante l’accès à l’hôte.

## Vérifier le résultat {#expected-result}

La CLI et le bureau partagent les concepts de contrôle, la persistance SQLite et le traitement natif des événements. Les plugins dépendant de la plateforme, l’audio, les raccourcis globaux, les fenêtres natives et les coffres d’identifiants peuvent être indisponibles. Le contrôle à distance est un plugin installable et cette version ne conserve aucun profil distant persistant sur Android.

## En cas d’échec {#recovery}

Utilisez le répertoire privé de l’application Termux plutôt que le stockage partagé Android, qui peut empêcher l’exécution et les sockets Unix. Gardez le même répertoire d’application et vérifiez que l’hôte est actif avant de déboguer un échec IPC. Si Android arrête le processus, redémarrez-le avec le même profil et examinez les diagnostics de récupération. La démo de documentation ne reproduit pas le cycle de vie Android.

[guide de développement](../developer/index.md) · [guide Windows/Linux](installation.md)

## Compiler et associer {#operational-details}

Pour le navigateur local, construisez les assets avec index.html et la CLI avec `local-web`. Retirez les variables héritées et utilisez `TIKTOOLS_HOME` jetable ; démarrez d’abord l’hôte IPC. Dans un autre terminal avec la même racine, lancez l’adaptateur, ouvrez le lien loopback ou saisissez le code de six chiffres à usage unique (cinq minutes). Arrêtez séparément adaptateur et hôte. Loopback/pairing ne fournissent pas d’accès distant/LAN. Termux exige toolchain Android natif et assets web ; un binaire Linux desktop n’est pas Android.

```sh
bun scripts/task.ts frontend-build
bun scripts/task.ts rust build -p tiktools-cli --features local-web --locked
export TIKTOOLS_HOME=/absolute/path/disposable-home
```

Pour utiliser TikTok LIVE, compilez le fournisseur sur le même appareil et liez son répertoire avec le même profil avant de lancer le serveur. Ignorez ces étapes si vous n’utilisez pas TikTok.

```sh
cargo build --locked --manifest-path providers/tiktok/Cargo.toml --target-dir providers/tiktok/target --bin tiktools-provider-tiktok
cp providers/tiktok/provider.json providers/tiktok/target/debug/
target/debug/tiktools provider link providers/tiktok/target/debug
```

**Terminal 1**

```sh
target/debug/tiktools host --ipc
```

**Terminal 2**

```sh
export TIKTOOLS_HOME=/absolute/path/disposable-home
target/debug/tiktools web --assets /absolute/path/to/remakelive-studio/dist/web --port 4174
```

<details>
<summary>Mode de fonctionnement</summary>

Les commandes CLI ordinaires se connectent à l’hôte existant. `--standalone` crée explicitement un cœur distinct pour une seule invocation ; ce n’est pas le mode de contrôle par défaut d’un hôte déjà démarré.

</details>
