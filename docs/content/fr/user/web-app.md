---
title: "RemakeLive Studio dans le navigateur"
docId: "user.start.web-app"
translationKey: "user.start.web-app"
locale: "fr"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "2efe8e20d3472c139a883c1587ac782a34cabf68452896f5170874b7be9a070b"
translationRevision: "02b342a799d9d27d34112585d69a2551601df1af5fd528a801a9b53ef0d5cb83"
order: 5
---

# RemakeLive Studio dans le navigateur {#web-app}

<a href="../../app/login.html?locale=fr" target="_blank" rel="noopener">Se connecter à RemakeLive Studio</a> · Vous pouvez revenir à l’accueil en restant connecté. Gardez l’onglet de l’application ouvert pour exécuter les automatisations.

Pour associer **Google**, choisissez le compte Google qui utilise la même adresse e-mail que votre compte Studio. Confirmez une seule fois avec votre mot de passe Studio actuel. Vous pourrez ensuite vous connecter des deux façons et retrouver vos profils et documents.

[Préparez un message d’accueil](#profile) pour que `!hello` ajoute une ligne au journal RemakeLive Studio sans la publier dans le chat.

## Connecter un LIVE public {#connect}

<GuideWalkthrough ids="webConnection feed feedInspector" />

<DocSteps>

1. Ouvrez <a href="../../app/?locale=fr" target="_blank" rel="noopener">RemakeLive Studio web</a>. Connectez-vous ou sélectionnez **Créer un compte** avec une adresse e-mail et un mot de passe de 8 à 128 caractères. La [démo](first-live.md#connect) utilise des événements fictifs. Votre compte RemakeLive Studio ouvre votre propre espace.
2. **Connexions** → Trouvez un LIVE public ou saisissez l’identifiant du créateur → **Se connecter**
3. **Activité en direct** → Spectateur → Points → **Statistiques**. La déconnexion efface les totaux et les statistiques de la session.

</DocSteps>

### Connecter Kick et tester une récompense {#kick}

Dans **Connexions → Kick**, cliquez sur **Connecter**. Si la chaîne exige une autorisation, choisissez **Continuer avec Kick** pour associer votre chaîne. Vous êtes déjà connecté à Studio. Les invités ont uniquement accès aux chaînes approuvées.

Activez **Reconnecter au rechargement** pour reprendre dans cet onglet et réessayer après une interruption. La déconnexion du flux arrête les événements. Fermer la session Studio conserve le lien. Le serveur chiffre l’autorisation et la conserve jusqu’à 30 jours après son dernier enregistrement ou renouvellement. Pour dissocier votre chaîne, arrêtez le flux puis cliquez sur **Révoquer l’accès à Kick**. Autorisez à nouveau si le droit expire ou si Kick le révoque.

**Événements Kick connectés** indique que Studio peut recevoir de nouveaux événements même hors antenne. Échangez des points contre une récompense comme *Salut*. Consultez son coût et son statut dans le fil. Les points de chaîne Kick sont indépendants des points de fidélité de Studio.

Pour une alerte dans le navigateur, installez **Stage Alerts**, enregistrez une superposition et créez une action d’alerte avec un texte fixe. Dans **Automatisations**, choisissez **Échange Kick accepté**, filtrez sur `event.data.content` égal à `Salut` puis liez l’action. Activez et enregistrez la règle. Seuls les échanges acceptés la déclenchent. Testez dans une scène privée.

Un cadeau en KICKs et son message partagent une ligne. Dans une action de cadeau, utilisez <code v-pre>{{event.data.giftAmount}}</code> pour le montant et <code v-pre>{{event.data.comment}}</code> pour le message facultatif. Un texte fixe évite de diffuser les messages du public. Les abonnements nouveaux, renouvelés et offerts utilisent le déclencheur d’abonnement.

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
2. **Modèles… → Commande précise** → `!hello` → Appliquer → **Enregistrer**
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
| `!hello` · `!HELLO Ana` | `Bonjour Ana` |
| `/hello` · `!helloworld` | Aucun message |

[Modèles de commandes](automations/recipes.md#match-a-chat-command)

## Essayer les actions web une par une {#actions}

<GuideWalkthrough ids="webBonus webEvents webSpeak webModerate webPoints webAnalytics" />

Dans **Plugins**, installez **Local TTS** pour la lecture à voix haute ou **Neural Moderation** pour filtrer le chat. Revenez dans **Automatisations** et associez une action à la fois. Désactivez la sélection aléatoire.

| Réglage | Exemple |
| --- | --- |
| **Lire à voix haute** | Modèle de salutation · Voix locale · 240 caractères · file de 3 |
| **Attribuer des points bonus** | +10 · 30 s par spectateur |
| **Modérer le chat** | **Quelqu’un commente** → `!quiet` → 0 s |

Créez une règle distincte et testez `!hello !quiet`. **Masquer le message** exclut le message du fil, des points et des actions. **Couper la voix** bloque uniquement la lecture. Le message reste sur TikTok.

<details>
<summary>Quand charger un modèle ONNX</summary>

Commencez avec la voix de l’appareil et le filtre du chat. Pour charger un modèle, ouvrez le plugin dans chaque onglet et cliquez sur **Télécharger** (Local TTS ≈ 380 Mio, Neural Moderation ≈ 392 Mio). Si vous avez déjà les fichiers, ouvrez **Import manuel → Choisir des fichiers**. Ajoutez-les en une ou plusieurs fois. Le chargement démarre dès que tous les fichiers sont cochés.

Le modèle vérifie les commentaires ciblés de 220 caractères maximum. Un risque faible laisse passer le message. Un risque moyen ou élevé déclenche l’action. Le filtre initial s’applique aux messages plus longs ou si le modèle est occupé ou indisponible.

</details>

## Utiliser Stage Alerts {#stage}

<GuideWalkthrough ids="webPlugins webStageAlerts" />

<DocSteps>

1. **Plugins → Plugins web → Stage Alerts** → **Installer** ou **Ouvrir**
2. Recherchez un projet enregistré dans le sélecteur ou ouvrez **Nouveau** et choisissez **Nouvelle carte 3D** ou **Nouveau texte**.
3. **Cadeau** → `Merci {name} pour {gift} !` → Réglez la **Couleur** et la **Durée** et vérifiez l’**Aperçu** → **Enregistrer**
4. Dépliez **Source navigateur**. Cliquez sur **Créer et copier l’URL** ou **Copier l’URL de l’overlay**. Collez ce lien privé dans une source navigateur.
5. Hors antenne, ouvrez l’onglet **Sortie de l’overlay** et cliquez sur **Tester**. Toutes les sources connectées reçoivent l’alerte.

</DocSteps>

Si le lien est divulgué, choisissez **Renouveler le jeton** et mettez chaque source à jour, ou **Révoquer le jeton** pour couper l’accès.

Les projets existants conservent leur identifiant et leur lien privé, y compris `stage-alerts` et `overlay-caption`. Chaque nouveau projet a son propre lien.

Chaque overlay conserve les 128 dernières alertes avec **Free** ou les 512 dernières avec **Pro** pour rejouer les alertes manquées à la reconnexion.

[Transférer une carte 3D avec JSON pour ordinateur](overlays/index.md#stage-transfer)

<details>
<summary>Ouvrir l’alerte actuelle dans Stage Studio</summary>

Cliquez sur **Stage Studio**. Exportez le projet complet en JSON ou HTML avant de fermer l’éditeur ou d’appliquer le style.

**Appliquer le style** ne copie que la couleur et la durée (2, 5 ou 10 secondes) dans le brouillon. Cliquez sur **Enregistrer** pour mettre à jour le relais des overlays.

</details>

<details>
<summary>Écouter ou filtrer par règle</summary>

Une fois le LIVE connecté, activez **Envoyer les nouveaux événements à l’overlay** pour afficher chaque événement du type choisi. Modifier le message ou l’événement coupe l’écoute.

Pour afficher uniquement les salutations, laissez l’écoute désactivée. Associez **Afficher une alerte** à `Accueil`, sélectionnez le projet enregistré et collez le modèle de salutation à doubles accolades dans le texte de l’action.

</details>

## Consulter et transférer les documents enregistrés {#documents}

<DocSteps>

1. Ouvrez **Paramètres → Compte et Cloud → Mes documents**. Recherchez un nom ou un identifiant, filtrez par type et triez par nom ou taille. Sélectionnez une ligne JSON pour examiner la révision enregistrée.
2. Utilisez l’icône de téléchargement pour un seul fichier. **Télécharger le ZIP** inclut tous les fichiers JSON téléchargeables, même si la liste est filtrée. Décompressez le ZIP avant l’importation.
3. Cliquez sur **Importer un JSON**, choisissez un fichier et ouvrez **Vérifier les modifications**. Téléchargez la version actuelle avant de la remplacer.
4. Confirmez l’enregistrement. Les préférences prennent effet immédiatement. Chaque overlay importé reçoit un nouvel identifiant et nécessite son propre lien privé.

</DocSteps>

**Importer un JSON** accepte aussi les fichiers de Stage Alerts v2 pour ordinateur sans images personnalisées. Chaque fichier crée un projet 3D.

Le remplacement des automatisations écrase tous les profils, règles, variables et barèmes de points. Les événements importés restent désactivés. Vérifiez les actions avant de les activer. Installez les plugins séparément.

## Exporter le profil ou supprimer le compte {#privacy}

Ouvrez **Paramètres → Compte et Cloud → Confidentialité et données**. **Télécharger le profil** enregistre votre identifiant, votre adresse e-mail, vos méthodes de connexion et votre offre au format JSON. Téléchargez séparément le ZIP de vos documents. Gardez ces deux fichiers confidentiels.

Choisissez **Supprimer le compte**, cochez la case et saisissez votre mot de passe actuel ou sélectionnez le compte Google associé. Vous pouvez encore annuler. La confirmation finale **Supprimer le compte** efface définitivement du service actif votre profil, vos documents en ligne, votre offre et votre historique de superpositions. Les sessions et les liens des overlays cessent de fonctionner. Votre compte Google, les copies locales et les sauvegardes externes sont conservés.

## En cas de problème {#troubleshooting}

<GuideWalkthrough ids="webAccount webSettings" />

- **Chaîne absente.** Vérifiez l’identifiant et si le créateur est en direct. Déconnectez toute diffusion active sur le compte. Si vous atteignez la limite de connexions, attendez une minute avant de réessayer. Les salons qui exigent une session TikTok nécessitent [l’application de bureau](installation.md).
- **Modifications absentes.** Rouvrez le profil enregistré avec le même compte. Si un autre onglet a modifié la copie en ligne, conservez le texte du brouillon avant de recharger la nouvelle version.
- **Sur ordinateur uniquement.** Les plugins natifs, raccourcis globaux et requêtes HTTP sortantes nécessitent l’application de bureau. Effacez la recherche dans **Plugins** pour afficher le lien de téléchargement.
