---
title: "Créer votre première règle de journalisation"
docId: "user.automations.first-rule"
translationKey: "user.automations.first-rule"
locale: fr
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "203cadf46b86f16b12a4208cefe8093d11b1dc688bb8792f303a3646cf154b69"
translationRevision: "f4d455db914e47a9613ad42c43930c28d7147d8c9829388e7c0bf164d94fc77c"
order: 20
---

# Créer votre première règle de journalisation {#create-your-first-logging-rule}

## Essayer ici {#goal-and-prerequisites}

Pour ce test, associez uniquement `core.log` et utilisez des données fictives. Audio, HTTP et plugins peuvent produire des effets réels.

[la règle d’accueil sur le web](../web-app.md#profile)

<DemoFrame scenario="automation" locale="fr" panel="automation" title="Explorer l’éditeur d’automatisations" />

## Créer l’action {#create-the-action}

<TourFrame id="automationActions" locale="fr" title="Guide interactif : Automatisations : actions" />

<DocSteps>

1. **Automatisations** → **Actions** → **Nouvelle action…** → **Écrire dans le journal** → `Vérification du chat`
2. Collez ce modèle dans le message, enregistrez et activez l’action.

</DocSteps>

```text
Vérification du chat : {{ event.user.uniqueId }} a dit {{ event.data.comment }}
```

## Créer l’événement {#create-the-event}

<TourFrame id="automationEvents" locale="fr" title="Guide interactif : Automatisations : événements" />

<DocSteps>

1. **Événements** → **Nouvel événement** → `Événement de vérification du chat` → **Quelqu’un commente** → `Vérification du chat`
2. Délai → 10 s · Global
3. **Enregistrer** → **Tester l’événement** → **Simulation (sans exécuter)**
4. `event.data.command` → `eq` → `hello` → **Enregistrer** → Activer
5. **Vérifiez un vrai message.** Connectez-vous à un [LIVE](../live/connections.md) que vous êtes autorisé à tester. Observez un nouveau message `!bonjour` dans le [flux](../live/feed.md), puis vérifiez l’historique des automatisations une fois le délai écoulé.

</DocSteps>

## Vérifier l’exécution {#expected-result-and-status}

**Exécutions récentes**

| Donnée de test | Journal |
| --- | --- |
| `!hello` | `Vérification du chat : ana a dit !hello` |
| `hello` | Aucune correspondance |

## En cas d’échec {#recovery}

Confirmez le profil actif, l’action et l’événement activés, le message correspondant et le délai écoulé. Voir un message dans le flux ne suffit pas à prouver qu’une automatisation s’est exécutée.

Désactivez l’événement après le test. Vous pouvez ensuite [essayer d’autres règles](recipes.md).
