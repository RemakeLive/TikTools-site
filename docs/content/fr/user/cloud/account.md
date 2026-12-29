---
title: "Se connecter à son compte Cloud"
docId: "user.cloud.account"
translationKey: "user.cloud.account"
locale: fr
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "e97b820c2f9663208e290432524ef8b4d634e55b65cdc1f83345875e4a0908af"
translationRevision: "0f5cb34e46ec2d00a2d6eaee02a796323f5f96b607370320e68862e386e2442f"
order: 10
---

# Se connecter à son compte Cloud {#sign-in-to-your-cloud-account}

## Avant de commencer {#goal-and-prerequisites}

| À essayer | Ouvrir |
| --- | --- |
| Navigateur | [Télécharger ou importer des documents web](../web-app.md#documents) |
| Bureau | **Paramètres** → **Compte et Cloud** |
| TikTok LIVE | [Gérer les connexions LIVE](../live/connections.md) |

## Se connecter et vérifier l’identité {#sign-in-and-verify-identity}

Utilisez le même compte ici et sur le Web. Vous pouvez aussi utiliser l’application sans vous connecter.

Adresse e-mail → Mot de passe → **Se connecter** / **Créer un compte**

Les préférences, règles et overlays enregistrés sur le Web apparaissent ici. Les réglages du bureau restent sur cet appareil.

<details>
<summary>Modifier ou réinitialiser le mot de passe Studio</summary>

Ces options concernent les comptes avec un mot de passe Studio. Sur ordinateur, utilisez une version postérieure à **4.8.0-rc.2**. Si vous vous connectez uniquement avec Google, récupérez votre compte auprès de Google.

- **Vous connaissez votre mot de passe ?** Ouvrez **Paramètres** → **Compte et Cloud** → **Modifier le mot de passe**. Saisissez votre mot de passe actuel et choisissez-en un nouveau.
- **Vous avez oublié votre mot de passe ?** Si l’envoi d’e-mails est activé, sélectionnez **Mot de passe oublié ?** sur l’écran de connexion. Saisissez l’adresse e-mail vérifiée de votre compte Studio. Utilisez le code à usage unique reçu par e-mail dans les **10 minutes** et choisissez un nouveau mot de passe. Ne partagez jamais ce code.

Choisissez un mot de passe différent du précédent, de **8 à 128 caractères**. Après la modification ou la réinitialisation, reconnectez-vous sur le Web et sur chaque ordinateur.

</details>

<details>
<summary>Se connecter avec Google sur ordinateur</summary>

Il faut une version de l’application de bureau postérieure à **4.8.0-rc.2**. La session sur ordinateur est indépendante de votre session dans la version web de Studio.

<DocSteps>

1. Dans **Paramètres** → **Compte et Cloud**, sélectionnez **Continuer avec Google**. Choisissez votre compte Google dans le navigateur par défaut du système.
2. Si vous avez déjà créé un compte avec cette adresse et un mot de passe, saisissez votre **mot de passe Studio** à la demande pour associer Google à ce compte.
3. Vérifiez l’adresse e-mail et sélectionnez **Copier le code**. Collez le code à usage unique uniquement dans la fenêtre de Studio où vous avez lancé la connexion. Ne le partagez jamais.

</DocSteps>

Vous avez **5 minutes** à compter du début de la connexion. Si le délai expire, recommencez depuis l’application de bureau.

</details>

<details>
<summary>Gérer le compte distinct de sauvegarde et de synchronisation</summary>

Si cette option apparaît, ouvrez-la et utilisez les identifiants de ce service.

<DocSteps>

1. **Se connecter**
2. Terminez le parcours de connexion du service et revenez à RemakeLive Studio. Si le navigateur ne s’est pas ouvert, utilisez l’URL de connexion affichée par l’application pour cette tentative. Traitez cette URL comme privée et ne la publiez pas.
3. Attendez que l’état du compte indique une connexion établie. Confirmez le nom ou l’adresse électronique affichés avant d’ouvrir un catalogue privé ou une équipe.
4. Après utilisation d’un ordinateur partagé, sélectionnez **Se déconnecter** et vérifiez le changement d’état du compte.

</DocSteps>

</details>

## Sauvegarder dans votre compte {#back-up-to-your-account}

<GuideWalkthrough ids="backup backupRestore" />

**Paramètres** → **Compte et Cloud** → Gérer le compte distinct de sauvegarde et de synchronisation → **Sauvegarde et restauration**

| À essayer | Ouvrir |
| --- | --- |
| **Dans le cloud** | `Studio-1` → **Enregistrer dans le cloud** |
| **Sur ce PC** | **Exporter le fichier** |
| Restaurer | **Restaurer une sauvegarde** |

Une sauvegarde ne contient jamais de secrets, de cookies ni l’historique local du flux. Elle ne remplace pas la copie faite application fermée décrite dans [Sauvegarder et restaurer le travail local](../preferences/backups.md).

<details>
<summary>Contenu et limites</summary>

Pour conserver une copie sur ce PC, ouvrez **Sur ce PC** et choisissez **Exporter le fichier**, qui télécharge vos données cloud actuelles sous forme de fichier `.json`. **Choisir un fichier…** charge un tel fichier, montre son contenu et vous permet soit de l’**Enregistrer dans mon compte** sous un nom, soit de le restaurer directement.

Surveillez les jauges **Forfait et stockage** (Espace de travail, Ressources, Overlays et Sauvegardes). Chacune compare un nombre d’éléments et l’espace utilisé aux limites de votre forfait. Quand le nombre de sauvegardes atteint sa limite, l’enregistrement est désactivé jusqu’à ce que vous en supprimiez une.

</details>

## Vérifier le résultat {#expected-result-and-status}

Chaque sauvegarde enregistrée peut être téléchargée, restaurée ou supprimée. **Restaurer une sauvegarde** indique d’abord combien d’enregistrements, de documents et de fichiers seront importés, et rien ne change tant que vous ne confirmez pas avec **Restaurer maintenant**. La suppression demande confirmation et est irréversible.

## En cas d’échec {#recovery}

**Annuler** → **Se connecter** → **Diagnostics**

Vérifiez le coffre et le réseau. Gardez vos identifiants et le lien de connexion privés.

[Modifications](changes.md) · [collaboration](collaboration.md)

## Détails et limites {#operational-details}

<details>
<summary>Mode de fonctionnement</summary>

L’hôte natif gère le jeton de session. Il stocke les identifiants via le coffre du système d’exploitation et ne conserve dans l’interface qu’un état non secret. Aucun repli vers un fichier en clair n’existe lorsque le stockage sécurisé est indisponible. Un dossier de données copié ne constitue pas une session connectée portable.

La déconnexion supprime les identifiants locaux et le contexte avant une tentative de révocation serveur au mieux. L’UI déconnectée confirme la suppression locale, pas la révocation distante en cas de panne réseau. Utilisez l’administration des sessions du service si elle existe. Exportez Diagnostics avant déconnexion/changement d’un compte connu : cet historique UI est effacé. Cookies TikTok et sessions d’hôte distant sont des identités distinctes.

</details>

## Opérations en ligne de commande {#command-line-operations}

<details>
<summary>Afficher les commandes et options</summary>

[référence complète des commandes](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-cloud.fr.md-->

</details>
