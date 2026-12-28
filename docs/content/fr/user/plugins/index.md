---
title: "Installer et gérer les plugins"
docId: "user.plugins.index"
translationKey: "user.plugins.index"
locale: fr
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "41c4fc9116e2cb89faad394c5ec1bf43e808e07ee91d10fc09327ff90100e6a7"
translationRevision: "a06f1922aa56bf25880b7be787aaf1eb5e756fa8ae5be338f0bf5fc998741efa"
order: 10
---

# Installer et gérer les plugins {#install-and-manage-plugins}

## Essayer ici {#goal-and-prerequisites}

| À essayer | Ouvrir |
| --- | --- |
| Navigateur | [Plugins de voix et de modération](../web-app.md#actions) · [installez Stage Alerts pour OBS](../web-app.md#stage) |
| Bureau | **Plugins** → **Explorer** |
| **Automatisations** | [Modèles et profils](../automations/templates.md) |

<TourFrame id="plugin" locale="fr" title="Démo : plugins" />

## Examiner avant d’activer {#review-before-enabling}

Un plugin natif peut exécuter du code sur votre ordinateur. Vérifiez l’éditeur, l’environnement, la compatibilité, la signature et les droits avant l’installation.

<DocSteps>

1. **Plugins** → **Explorer** → `hotkeys`
2. **Installer** → Attendez le résultat de la tâche de paquet.
3. Ouvrez les **Paramètres** ou la **Connexion** du plugin. Saisissez l’adresse du service et les identifiants dans les champs prévus. Lancez le test de connexion s’il est proposé.
4. Activez le plugin, puis vérifiez l’apparition de ses types d’action ou pages. Créez une [règle de journalisation](../automations/first-rule.md) ciblée avant d’attacher une action externe puissante.

</DocSteps>

<TourFrame id="pluginSetup" locale="fr" title="Guide interactif : Configurer un plugin" />

## Choisir comment les plugins se mettent à jour {#choose-how-plugins-update}

**Plugins** → **Préférences**

| Réglage | Exemple |
| --- | --- |
| **Chaîne** | **Stable** / **Bêta** |
| **Mises à jour automatiques** | **Me prévenir** |
| **Vérifier toutes les** | `24 h` (1–168 h) |
| **Autoriser l’installation de paquets locaux** | `.plugin` |
| **Versions** | **Conserver cette version (épingler)** |

<details>
<summary>Autres options</summary>

**Mises à jour automatiques** est l’une de ces options : **Ne jamais vérifier**, **Me prévenir**, **Installer les correctifs automatiquement** ou **Installer les correctifs et les nouveautés automatiquement**.

Pour remplacer les valeurs par défaut d’un plugin installé depuis un registre, ouvrez ses détails, allez dans **Versions** et modifiez son propre canal et son réglage de mise à jour automatique, ou choisissez **Conserver cette version (épingler)** pour qu’il n’évolue plus. Les mêmes commandes existent sous la forme `tiktools plugin policy`, `plugin pin` et `plugin unpin`. Une mise à jour qui demande de nouvelles autorisations ou une nouvelle version majeure attend toujours votre examen, quel que soit le réglage.

</details>

## Connexions aux serveurs et webhooks Cloud {#server-connections-and-cloud-webhooks}

**Connexions** → **Connexions aux serveurs** → **Serveurs**

Sélectionnez un serveur, configurez la connexion et lancez le test s’il est proposé.

<details>
<summary>Webhooks</summary>

[connexion Cloud](../cloud/account.md) → **Connexions** → **Webhooks**

1. Saisissez un nom de connexion de 1 à 120 caractères et choisissez **Créer le webhook**.
2. Copiez maintenant l’adresse de livraison et le secret de signature. Le secret n’est affiché qu’une fois : utilisez **Copier le secret**, conservez-le là où le service externe garde ses secrets de signature, puis choisissez **Terminé**.
3. Chaque connexion indique si elle est **Active** ou **Révoquée**. **Événements** liste les livraisons récentes reçues, et **Déconnecter** (suivi de **Confirmer la déconnexion**) la révoque.

</details>

## Plugins que vous pouvez rencontrer {#plugins-you-may-find}

<details>
<summary>Hotkeys · Minecraft · PEAK · R.E.P.O. · Sonora · Text Intelligence</summary>

| Plugin | Ce qu’il fait | Notes de configuration |
| --- | --- | --- |
| Hotkeys (`hotkeys`) | Publie des événements de raccourcis globaux et de séquences de touches (`hotkey.pressed`) que les automatisations peuvent utiliser comme déclencheur, et signale l’état de l’écouteur sous la forme `hotkey.status`. | Bureau uniquement. Il utilise une extension native : examinez son niveau de confiance avant de l’activer. |
| Minecraft Server (`minecraft.server`) | Pilote un serveur Minecraft local via le mod CommandAPI : donner des objets, faire apparaître des mobs, appliquer des effets, changer la météo, envoyer des messages et exécuter des commandes. | Renseignez la **URL du serveur** ; son port change à chaque démarrage de Minecraft, sauf si vous le fixez en jeu. Il n’y a pas de sonde de connexion : utilisez un test d’action. |
| PEAK Game (`peak.game`) | Pilote PEAK via son PEAKapi local : fait apparaître des objets, des entités et des dangers, et supprime ce que l’API a créé. | Démarrez PEAK une fois avec BepInEx et PEAKapi, puis utilisez **Connecter automatiquement** sur sa page de connexion pour importer le jeton. |
| R.E.P.O. Game (`repo.game`) | Pilote R.E.P.O. via son API REST locale : fait apparaître des ennemis, des objets, des objets de valeur et des améliorations, soigne ou ressuscite un joueur et supprime les ennemis créés par l’API. | Démarrez R.E.P.O. une fois avec REPOapi, puis utilisez **Connecter automatiquement** sur sa page de connexion. |
| Sonora (`sonora`) | Pilote un lecteur Sonora en cours d’exécution : rechercher et lire, rechercher et mettre en file, lire, mettre en pause, piste suivante et précédente. | Laissez le chemin du socket vide pour utiliser le socket de contrôle par défaut du lecteur. |
| Text Intelligence (`textintel`) | Processeur de pré-filtrage qui analyse les commentaires du chat et les noms des spectateurs avec un moteur local avant l’exécution des filtres d’automatisation. Les annotations apparaissent sous `event.intel` et les champs bruts ne sont jamais modifiés. | Choisissez ce qu’il analyse dans ses paramètres. Si l’analyse échoue, l’événement d’origine passe sans modification. |

</details>

## Vérifier le résultat {#expected-result-and-status}

**Automatisations** → **Actions** → **Nouvelle action…** → [règle de journalisation](../automations/first-rule.md)

## En cas d’échec {#recovery}

En cas d’échec d’installation, lisez l’erreur de tâche pour identifier un problème de compatibilité, signature, exécution ou téléchargement. N’affaiblissez pas la vérification simplement pour effacer l’erreur. Si une mise à jour pose problème, examinez les versions conservées et utilisez le retour arrière lorsqu’il est disponible. Examinez les automatisations dépendantes avant de désactiver ou désinstaller un plugin. Gardez des [sauvegardes](../preferences/backups.md) des données et configurations des plugins avant de les supprimer.

## Opérations en ligne de commande {#command-line-operations}

<details>
<summary>Afficher les commandes et options</summary>

[référence complète des commandes](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-plugin.fr.md-->

<!--@include: @/../.generated/cli-domain-registry.fr.md-->

<!--@include: @/../.generated/cli-domain-processor.fr.md-->

</details>
