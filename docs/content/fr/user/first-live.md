---
title: "Première connexion LIVE"
docId: "user.start.first-live"
translationKey: "user.start.first-live"
locale: fr
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "65a2b36cd6d19fe68f4391e3b4fc9d6a51ab78bce04033c9ca953864df7dfae1"
translationRevision: "72fb668d849c60926a5acee829fc414292a26a32fda2051b9d79274e66506918"
order: 30
---

# Première connexion LIVE {#first-live-connection}

## Essayer ici {#goal-and-prerequisites}

Chaque panneau utilise ses propres données fictives. Pour suivre un LIVE public TikTok, [connectez-vous dans le navigateur](web-app.md#connect) avec votre compte.

## Se connecter {#connect}

**Connexions** → `demo_creator` → **Se connecter** → **En direct**

<DemoFrame scenario="connection" locale="fr" panel="connection" title="Essayer le panneau de connexion LIVE" />

## Vérifier le résultat {#expected-result}

**Activité en direct** → Sélectionner un commentaire → Vérifier le spectateur et l’heure

<DemoFrame scenario="feed" locale="fr" panel="feed" title="Examiner des événements LIVE fictifs" />

## Surveillance et reconnexion {#monitoring-and-reconnecting}

| Où | Action |
| --- | --- |
| **Surveiller et connecter automatiquement** | **En attente d’un LIVE** → **Vérification du créateur** |
| **Reconnecter** | Même créateur |
| **Déconnecter** | Changer de créateur |

## En cas d’échec {#recovery}

Si le créateur est hors ligne, confirmez que la salle est en direct avant de réessayer. En cas d’erreur d’authentification ou de limitation de débit, consultez **Diagnostics** et respectez la condition de nouvelle tentative indiquée ; des clics répétés ne réparent pas une session distante expirée.

<DocCallout title="Gardez vos cookies de session privés" tone="warning">

Si le salon exige un cookie de session, utilisez uniquement le champ masqué sur ordinateur. Gardez le cookie secret.

</DocCallout>

[Gérer les connexions LIVE](live/connections.md) · [Lire et examiner le flux LIVE](live/feed.md)
