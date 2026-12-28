---
title: "TikTools dans le navigateur"
docId: "user.start.web-app"
translationKey: "user.start.web-app"
locale: "fr"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "19651538bc94e870c52527fa2823087f42686dc3a7baedfb1de1f1a243ad62eb"
translationRevision: "ca70d9eb54e5d42bc936161f5117200f1404b43274664e26ab98aa26b11eda70"
order: 5
---

# TikTools dans le navigateur {#web-app}

Gardez cet onglet ouvert. [Configurez la règle](#profile) pour que `!hello` inscrive une salutation dans le journal TikTools sans la publier dans le chat.

## Connecter un LIVE public {#connect}

<GuideWalkthrough ids="webConnection feed feedInspector" />

<DocSteps>

1. Ouvrez <a href="../../app/?locale=fr" target="_blank" rel="noopener">TikTools web</a>. Connectez-vous ou sélectionnez **Créer un compte** avec une adresse e-mail et un mot de passe de 8 à 128 caractères. La [démo](first-live.md#connect) utilise des événements fictifs. Votre compte TikTools ouvre votre propre espace.
2. **Connexions** → Trouvez un LIVE public ou saisissez l’identifiant du créateur → **Se connecter**
3. **Activité en direct** → Spectateur → Points → **Statistiques**. La déconnexion efface les totaux et les statistiques de la session.

</DocSteps>

## Préparer un message d’accueil {#profile}

<GuideWalkthrough ids="webVariables" />

<DocSteps>

1. **Automatisations** → **Nouveau profil…** → `Chat`
2. **Variables** → **Ajouter une variable globale** → `greeting` → Texte → `Bonjour` → **Enregistrer les variables globales**
3. **Actions → Nouvelle action…** → **Écrire dans le journal** → Nom `Bienvenue` → Collez le modèle ci-dessous dans **Message** → **Enregistrer**

</DocSteps>

```text
{{ globals.greeting }} {{ event.user.nickname }}
```

Activez l’action. Les profils partagent les variables globales. N’y saisissez aucun secret.

## Filtrer un commentaire {#rule}

<DocSteps>

1. **Événements → Nouvel événement** → `Accueil` → **Quelqu’un commente** → `Bienvenue`
2. **Modèles… → Message contenant du texte** → `!hello` → Appliquer → **Enregistrer**
3. **Tester l’événement → Modifier les données et exécuter** → Collez le JSON ci-dessous → **Simulation (sans exécuter)** → `Bonjour Ana`

</DocSteps>

```json
{
  "type": "live.chat",
  "user": { "uniqueId": "ana", "nickname": "Ana" },
  "data": { "comment": "!hello" }
}
```

Un test réel peut lire de l’audio ou envoyer des alertes. Les tests ne changent pas les points.

Activer → **Confirmer la modification** → **Exécutions récentes**

| Test | Résultat |
| --- | --- |
| `!hello` | `Bonjour Ana` |
| `bonne journée` | Aucun message |

## Essayer les actions web une par une {#actions}

<GuideWalkthrough ids="webBonus webEvents webSpeak webModerate webPoints webAnalytics" />

Associez une action à la fois. Désactivez le choix aléatoire.

| Réglage | Exemple |
| --- | --- |
| **Lire à voix haute** | Modèle de salutation · Voix locale · 240 caractères · file de 3 |
| **Attribuer des points bonus** | +10 · 30 s par spectateur |
| **Modérer le chat** | **Quelqu’un commente** → `!quiet` → 0 s |

Créez une règle distincte et testez `!hello !quiet`. **Masquer le message** exclut le message du fil, des points et des actions. **Couper la voix** bloque uniquement la lecture. Le message reste sur TikTok.

## Tester Stage Alerts dans OBS {#stage}

<GuideWalkthrough ids="webPlugins webStageAlerts" />

<DocSteps>

1. Dans **Plugins → Plugins web**, recherchez **Stage Alerts** et choisissez **Installer** ou **Ouvrir**. Sélectionnez le premier projet, `stage-alerts`, ou créez une incrustation de test distincte.
2. **Cadeau** → `Merci {name} pour {gift} !` → **Enregistrer**
3. **Sortie OBS** → **Tester** → Testez hors antenne. Toutes les sources connectées reçoivent l’alerte.
4. Cliquez sur **Copier l’URL de l’overlay** et collez-la dans une source navigateur d’OBS. Répétez le test avec cette scène visible. Gardez cette URL privée. En cas de fuite, choisissez **Renouveler le jeton** et actualisez la source, ou **Révoquer le jeton** pour couper l’accès.

</DocSteps>

<details>
<summary>Écouter ou filtrer par règle</summary>

Une fois le LIVE connecté, activez **Envoyer les nouveaux événements à l’overlay** pour l’événement choisi. Modifier le message ou changer d’événement coupe l’écoute. Pour filtrer les alertes, laissez ce réglage désactivé et associez une action **Afficher une alerte** à `Accueil`. Indiquez `main` pour le premier projet ou l’identifiant de l’autre projet. Dans l’action, reprenez le modèle à doubles accolades.

</details>

## En cas de problème {#troubleshooting}

<GuideWalkthrough ids="webAccount webSettings" />

- **Chaîne absente.** Vérifiez l’identifiant et si le créateur est en direct. Déconnectez toute diffusion active sur le compte. Si vous atteignez la limite de connexions, attendez une minute avant de réessayer. Les salons qui exigent une session TikTok nécessitent [l’application de bureau](installation.md).
- **Modifications absentes.** Rouvrez le profil enregistré avec le même compte. Si un autre onglet a modifié la copie en ligne, conservez le texte du brouillon avant de recharger la nouvelle version.
- **Installation désactivée.** Les plugins natifs, raccourcis globaux, fichiers locaux et requêtes HTTP sortantes exigent une prise en charge sur ordinateur. Dans **Plugins**, effacez la recherche pour voir les options de bureau et le lien de téléchargement. Le raccourci **Automatisations** donne accès aux actions web intégrées sans installer de plugin natif.
