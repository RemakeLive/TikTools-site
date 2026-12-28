---
title: "Organiser les automatisations"
docId: "user.automations.index"
translationKey: "user.automations.index"
locale: fr
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "1f8f6670792c055a2c33aa6693f40becd471405937ab612a36c300dadf4daffe"
translationRevision: "1553d0f3fe6de4d70bba5c44f494858bb37c5526a93496c41b7da1078418c64f"
order: 10
---

# Organiser les automatisations {#organize-automations}

## Essayer ici {#goal-and-prerequisites}

**Automatisations** → [première règle de journalisation](first-rule.md)

<DemoFrame scenario="automation" locale="fr" panel="automation" title="Essayez l'espace des automatisations" />

## Comprendre la bibliothèque {#understand-the-library}

| À essayer | Ouvrir |
| --- | --- |
| **Actions** | **Écrire dans le journal** |
| **Événements** | **Quelqu’un commente** → `core.log` |
| **Variables** | [Variables](variables.md) |
| [connexion LIVE](../live/connections.md) | **Exécutions récentes** |

Pour ce test, associez uniquement `core.log` et utilisez des données fictives. Audio, HTTP et plugins peuvent produire des effets réels.

<TourFrame id="automationFilters" locale="fr" title="Guide interactif : Filtres et conditions" />

<TourFrame id="automationCooldowns" locale="fr" title="Guide interactif : Cooldowns et modes" />

<DocSteps>

1. Ouvrez **Automatisations** et confirmez le profil actif avant toute modification.
2. Choisissez un déclencheur pris en charge par l’hôte actuel. Utilisez le sélecteur de champs pour ajouter des filtres adaptés.
3. Définissez un délai et sa portée. Un délai global limite la règle pour tous les spectateurs ; un délai par utilisateur suit chaque spectateur séparément.
4. Reliez les actions voulues dans l’ordre. Le mode normal exécute la liste choisie ; le mode aléatoire y sélectionne une action.
5. Enregistrez, examinez les changements de définition affichés, puis activez explicitement les enregistrements à exécuter. Consultez l’historique pour le nom de l’action, son résultat et son erreur.

</DocSteps>

## Vérifier l’exécution {#expected-result-and-status}

Vérifiez les deux interrupteurs du profil actif. Activez les plugins avant de choisir leurs déclencheurs.

**Modifications** → [comparaison de référence locale](../cloud/changes.md)

## En cas d’échec {#recovery}

En l’absence d’exécution, vérifiez dans cet ordre le profil actif, les états d’activation, le déclencheur, les filtres, le délai et les actions manquantes. En cas de conflit de révision, lisez la définition actuellement enregistrée et examinez-la à nouveau. N’écrasez pas aveuglément la mise à jour d’une autre personne. Exportez un [profil](templates.md) fonctionnel avant des modifications étendues.

## Détails et limites {#operational-details}

Avant import ou changement de profil, lisez [l’activation par surface](templates.md#operational-details). Le changement peut réactiver des membres désactivés individuellement. Le cooldown est en mémoire, limité à 24 heures ; les spectateurs sans uniqueId partagent un contexte anonyme. À 8 192 clés conservées, la table est vidée : surcharge ou redémarrage peuvent autoriser des exécutions supplémentaires. Ce n’est ni quota durable ni garantie de replay.

<details>
<summary>Filtres et captures</summary>

Toute comparaison accepte une liste de valeurs au lieu d'une seule. La combinaison par défaut est « au moins un » : la condition est remplie quand au moins une valeur correspond. Passez le quantificateur à « tous » quand chaque valeur doit correspondre — avec « n'est pas », cela se lit « n'est aucun de ». Une condition peut aussi nommer un alias de capture : la valeur gagnante est alors disponible pour les modèles d'action sous la forme <code v-pre>{{ match.&lt;alias&gt; }}</code> (ou <code v-pre>{{ match.&lt;position&gt; }}</code> sans alias). Sous les conditions toujours requises, vous pouvez ajouter jusqu'à quatre **alternatives** : des groupes dont toutes les conditions doivent être remplies, et un seul groupe suffit pour déclencher l'événement.

</details>

## Opérations en ligne de commande {#command-line-operations}

<details>
<summary>Afficher les commandes et options</summary>

[référence complète des commandes](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-automation.fr.md-->

<!--@include: @/../.generated/cli-domain-workflow.fr.md-->

</details>
