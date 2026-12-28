---
title: "Configurer les sons et la synthèse vocale"
docId: "user.plugins.audio"
translationKey: "user.plugins.audio"
locale: fr
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "3c5d90feef0e789743684eb0541cfc22b343eb138cd247dfe1b74fcb8b286e9e"
translationRevision: "e13f839bb077060b37ad23ebb1eeeaa26a81537417e311fbfd47f519466f6332"
order: 20
---

# Configurer les sons et la synthèse vocale {#set-up-sounds-and-speech}

## Essayer ici {#goal-and-prerequisites}

| À essayer | Ouvrir |
| --- | --- |
| Navigateur · TTS | [RemakeLive Studio dans le navigateur](../web-app.md#actions) |
| Bureau | **Automatisations** → **Actions** → **Nouvelle action…** |

<TourFrame id="automationActionMedia" locale="fr" title="Guide interactif : Actions overlay et son" />

## Tester un son local {#test-a-local-sound}

| Réglage | Exemple |
| --- | --- |
| **Action** | Lire un son · `audio.play` |
| Volume | `0.2` (0–1) |
| Superposition | `drop` |

<DocSteps>

1. Choisissez un fichier audio local. Commencez à faible volume.
2. Enregistrez l’action et lisez sa configuration avant de sélectionner **Tester**. Ce test peut émettre un son audible.
3. Écoutez avec le périphérique souhaité. Après une lecture locale réussie, reliez l’action à un événement avec un [filtre et un délai](../automations/recipes.md) prudents.

</DocSteps>

<details>
<summary>Autres options</summary>

Choisissez la politique de chevauchement : `allow` autorise les lectures simultanées, `restart` redémarre le son et `drop` ignore une nouvelle instance pendant sa lecture.

L’action conserve une référence de média fondée sur un chemin. RemakeLive Studio ne copie pas le fichier audio dans sa base de données. Gardez le fichier à cet emplacement et incluez-le séparément lors du déplacement ou de la sauvegarde de votre configuration.

</details>

## Configurer la synthèse vocale facultative {#configure-optional-speech}

<TourFrame id="automationActionTts" locale="fr" title="Guide interactif : Actions vocales (TTS)" />

<DocSteps>

1. [Plugins](index.md) → TTS
2. Vérifiez l’adresse du service et connectez-vous si nécessaire. Sélectionnez le fournisseur, la langue et la voix dans le catalogue.
3. `Bonjour, Luna` → **Tester**

</DocSteps>

<details>
<summary>SonicBoom</summary>

Pour SonicBoom, la synthèse, l’admission en lecture et la fin audible sont des résultats différents. Une réponse mise en file ou démarrée ne prouve pas qu’une personne a entendu la phrase. La voix clonée peut être plus lente que l’arrivée des messages : examinez les diagnostics de file/saturation et gardez l’admission des événements bornée.

</details>

## En cas d’échec {#expected-result-status-and-recovery}

- Silence · vérifiez le chemin, le volume et le périphérique de sortie.
- TTS · contrôlez le service et les voix. Excluez les textes privés et les jetons des rapports.
- **Exécutions récentes** → [diagnostics](../preferences/troubleshooting.md)

## Opérations en ligne de commande {#command-line-operations}

<details>
<summary>Afficher les commandes et options</summary>

[référence complète des commandes](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-media.fr.md-->

</details>
