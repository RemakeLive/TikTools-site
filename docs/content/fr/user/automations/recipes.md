---
title: "Adapter des recettes pratiques d’automatisation"
docId: "user.automations.recipes"
translationKey: "user.automations.recipes"
locale: fr
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f3247a3a5a82cf8cbbde795d8e9c91bf16487b3698b10c065a75c58a45229ab7"
translationRevision: "57c15c3c06809c4c59f1f2690f9c377cb4adfe4987d3a49381950381d4c59ab3"
order: 30
---

# Adapter des recettes pratiques d’automatisation {#adapt-practical-automation-recipes}

## Essayer ici {#goal-and-prerequisites}

[règle de journalisation](first-rule.md) → `core.log`

<DemoFrame scenario="automation" locale="fr" panel="automation" title="Essayez l'espace des automatisations" />

## Reconnaître une commande de chat {#match-a-chat-command}

<TourFrame id="automationEventChat" locale="fr" title="Guide interactif : Événements de chat et commandes" />

**Quelqu’un commente** → **Modèles…**

| Modèle | Valeur | Accepte | Ignore |
| --- | --- | --- | --- |
| **Commande précise** | `!hello` | `!HELLO Ana` | `/hello` |
| **Toute commande** | — | `/play` · `!help` | `! help` |
| **Préfixe de commande** | `/` | `/play` | `!play` |
| **Arguments de commande** | `Blue` | `/play Blue Moon` | `/blue` |
| **Le message commence par** | `!hel` | `!helper` | `/help` |

Pour accepter `hello` avec tous les préfixes pris en charge, utilisez cette condition → `live.chat` → `event.data.command` → `eq` → `hello`

```text
Bonjour {{ event.user.uniqueId }}
```

| Champ | `!HELLO Ana` |
| --- | --- |
| `event.data.prefix` | `!` |
| `event.data.command` | `hello` |
| `event.data.args` | `Ana` |

Délai → 30 s par spectateur

<details>
<summary>Arguments et rôles</summary>

Pour une commande avec arguments, ajoutez une seconde condition `event.data.args` différent (`neq`) d'une valeur vide, afin que la commande seule sans arguments ne se déclenche pas. Lisez les arguments dans les modèles d'action avec <code v-pre>{{ event.data.args }}</code> — une règle de demande de chanson les transmet directement à son action de recherche, sans aucune configuration de suppression de préfixe. Les anciennes règles qui filtrent `event.data.comment` avec starts-with continuent de fonctionner telles quelles.

Les réactions réservées aux modérateurs ou aux abonnés utilisent la même règle de champ : ajoutez `event.user.isModerator` ou `event.user.isSubscriber` avec `is-true`. L’un ou l’autre champ peut être `null` ou absent lorsque la plateforme ne signale pas ce rôle ; n’utilisez donc pas `is-false` comme condition fiable de « non modérateur » ou « non abonné », sauf si les événements inspectés portent explicitement `false`.

</details>

## Choisir un opérateur de comparaison {#choose-a-comparison-operator}

| Opérateur | Comparaison | Lettres |
| --- | --- | --- |
| `eq` | Égalité exacte ; numérique quand les deux côtés sont des nombres | Sensible à la casse |
| `neq` | Égalité inversée ; avec une liste, « n'est aucun de » | Sensible à la casse |
| `in` | La valeur entière égale une entrée de la liste, espaces ignorés | Insensible à la casse |
| `contains` | Sous-chaîne n'importe où dans la valeur | Insensible à la casse |
| `starts-with` | Préfixe de la valeur | Insensible à la casse |
| `not-starts-with` | Préfixe absent ; avec une liste, chaque préfixe doit être absent | Insensible à la casse |
| `gt` `gte` `lt` `lte` | Comparaison numérique ; ne correspond jamais au texte brut | — |
| `is-true` `is-false` | État booléen, sans valeur comparée | — |

## Enregistrer un cadeau répondant au critère {#record-a-qualifying-gift}

<TourFrame id="automationEventGift" locale="fr" title="Guide interactif : Événements de cadeau" />

`live.gift` → `event.data.diamondCount` → `gte` → `10`

```text
Cadeau {{ event.data.giftName }} de {{ event.user.uniqueId }}
```

Examinez d’abord les détails des cadeaux réels. La valeur en diamants, le nombre de répétitions et l’indicateur de fin d’un cadeau sont des champs différents. Si vous souhaitez réagir uniquement à la fin, vérifiez que la charge utile entrante fournit `event.data.repeatEnd`, puis utilisez la condition booléenne vraie. Un filtre sur le nom seul ne garantit pas une exécution par série terminée.

## Limiter une réaction partagée {#bound-a-shared-reaction}

<TourFrame id="automationEventSocial" locale="fr" title="Guide interactif : Événements sociaux" />

Créez un événement `live.follow` avec un délai global de `10` secondes. Reliez une courte action de journalisation. Si deux spectateurs s’abonnent dans cet intervalle, le délai global peut supprimer la réaction suivante. Utilisez plutôt une portée par utilisateur lorsque chacun doit disposer de sa propre autorisation.

## Vérifier l’exécution {#expected-result-and-status}

**Exécutions récentes**

| Donnée de test | Journal |
| --- | --- |
| `!hello` · `/HELLO` · `-Hello` | `hello` |
| `diamondCount = 9` | Aucune correspondance |
| `diamondCount = 10` | `live.gift` |

## En cas d’échec {#recovery}

Si une recette échoue, revenez à une seule action de journalisation, examinez la charge utile et simplifiez temporairement les conditions. Ne désactivez pas les limites sur une diffusion chargée pendant l’enquête. Les tests audio, points, HTTP et plugins peuvent produire des effets réels. Consultez la [configuration audio](../plugins/audio.md), les [variables](variables.md) et les [diagnostics d’exécution](../preferences/troubleshooting.md) avant d’ajouter ces dépendances.

<details>
<summary>Autres options</summary>

Pour plusieurs actions, ordonnez la liste et conservez le mode exécutant toutes les actions lorsque chaque étape est nécessaire. Le mode aléatoire choisit une action ; il n’exécute pas toutes les étapes dans un ordre aléatoire. Ajoutez `core.delay` uniquement lorsque les étapes suivantes doivent attendre.

</details>

<TourFrame id="automationEventRoom" locale="fr" title="Guide interactif : Événements de salle" />

<TourFrame id="automationActionHttp" locale="fr" title="Guide interactif : Actions webhook (HTTP)" />

<TourFrame id="automationActionVars" locale="fr" title="Guide interactif : Variables dans les actions" />
