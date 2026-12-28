---
title: "Réutiliser et examiner les variables d’exécution"
docId: "user.automations.variables"
translationKey: "user.automations.variables"
locale: fr
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "e98f6217a2fb46322aa22f433059faa3aef32c2cc4b0750ec0c92257b363d9a5"
translationRevision: "b8374001378a1dc6fbeb0a33707c8b175fc1915d19e3e3b9dd2da8d6eb6c6fe0"
order: 40
---

# Réutiliser et examiner les variables d’exécution {#reuse-and-review-runtime-variables}

## Essayer ici {#goal-and-prerequisites}

**Automatisations** → **Variables**

<DemoFrame scenario="automation" locale="fr" panel="automation" title="Essayez l'espace des automatisations" />

## Enregistrer une valeur locale {#save-a-local-value}

<TourFrame id="automationVariables" locale="fr" title="Guide interactif : Automatisations : variables" />

<DocSteps>

1. **Ajouter une variable globale** → `showLabel` → `Émission du soir` → **Enregistrer les variables globales**
2. **Actions** → **Écrire dans le journal** → **+** → **Insérer une variable**

</DocSteps>

```text
{{ globals.showLabel }}: {{ event.user.uniqueId }}
```

Testez une action limitée au journal pour examiner le texte rendu. Modifiez `showLabel`, enregistrez à nouveau et lancez un nouveau test. Les définitions d’action existantes peuvent réutiliser la valeur actualisée sans réimporter de modèle.

<details>
<summary>Clés et types</summary>

Ajoutez une variable nommée `showLabel`. Les clés commencent par une lettre ou un trait de soulignement et peuvent contenir lettres, chiffres, points, traits de soulignement et traits d’union, jusqu’à `64` caractères. Évitez les doublons.

Lorsque l’édition typée est disponible, choisissez le texte et saisissez `Émission du soir`. Les autres types pris en charge sont nombre, booléen, liste et secret. Les listes utilisent un tableau JSON de chaînes, tel que `["rouge", "bleu"]`.

</details>

<details>
<summary>Paramètres et captures</summary>

Les `params` du modèle sont substitués lors de son application ; les `globals` sont lues à l’exécution. Une clé d’exécution manquante produit un texte vide : vérifiez donc son orthographe avant de l’utiliser dans une destination ou un identifiant. Utilisez les suggestions de variables du champ pour choisir les chemins d’événement adaptés à son déclencheur.

Les conditions peuvent aussi publier des valeurs par correspondance. Lorsqu'un filtre déclare un alias de capture, la valeur qui l'a satisfait est disponible pendant le rendu des actions de l'événement sous la forme <code v-pre>{{ match.&lt;alias&gt; }}</code> (ou <code v-pre>{{ match.&lt;position&gt; }}</code> sans alias). Par exemple, une condition « commence par » sur le commentaire avec l'alias `prefix` permet à une action de journal d'afficher <code v-pre>{{ match.prefix }}</code>. Les captures sont du texte brut borné, ne sont produites que par les filtres et alternatives qui ont réellement correspondu, et ne modifient pas les clés de délai.

</details>

## Examiner séparément les changements Cloud {#review-cloud-changes-separately}

Les valeurs secrètes ou bloquées sont masquées dans les comparaisons et ne peuvent pas être envoyées par ce parcours avec examen. Ne transformez jamais un secret en texte ordinaire pour contourner ce blocage.

## En cas d’échec {#expected-result-status-and-recovery}

Les variables locales et le partage avec examen conditionné aux capacités sont disponibles ; enregistrer localement ne téléverse jamais automatiquement. Les clés invalides, valeurs typées invalides et révisions obsolètes bloquent l’enregistrement. Corrigez le champ signalé ou rechargez avant de réessayer. Pour les erreurs de compte, consultez le [compte Cloud](../cloud/account.md) ; pour les comparaisons, consultez [Modifications](../cloud/changes.md).

## Opérations en ligne de commande {#command-line-operations}

<details>
<summary>Afficher les commandes et options</summary>

[référence complète des commandes](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-globals.fr.md-->

</details>
