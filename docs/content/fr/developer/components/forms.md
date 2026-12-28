---
title: "Formulaires"
docId: "developer.components.forms"
translationKey: "developer.components.forms"
locale: fr
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "03012440d572ceb96a61ec06cc2830789e6836d4bb70f38c35898dddaa37856d"
translationRevision: "5011c09e0f3e71842b6cc7f41088065d2d8c89370ac2c7a463220f8ac85fe868"
---

# Formulaires {#forms}

<span id="purpose"></span>

Associez libellés, indications et erreurs à leur véritable commande. Les lignes de formulaire prennent en charge l’association automatique et les attributs explicites limités à leur portée.

## Essayer l’exemple {#example}

Choisissez l’état d’erreur. Placez le focus sur le champ obligatoire et vérifiez que `controlAttrs` lui associe son erreur.

<DemoFrame scenario="settings" locale="fr" route="/components/forms" title="Exemple : Formulaires" />

## Accessibilité et récupération {#accessibility}

Testez au clavier et dans une fenêtre étroite. Si l’aperçu se bloque, réinitialisez la démo. [Tous les composants](index.md)

## Détails de fonctionnement {#operational-details}

`BaseSchemaForm` possède un modèle JSON, pas sa persistance. Passez schéma, `uiHints.fields`, `fieldOptions`, `fieldErrors`, facultativement `suggestionsFor` et `openMediaPicker`. Un hint utilise `showIf:{key,equals,notEquals}` pour la visibilité ; `advanced` groupe les champs optionnels. Le propriétaire charge les options dynamiques et préserve la sélection. Les erreurs sont par champ ; un média réel exige un picker fourni. L’exemple combine textarea/média conditionnel et groupe. Les valeurs acceptées modifient le modèle ; sauvegarder exige encore la validation domaine/hôte.

`BaseFormRow` infère un input sauf avec `group=true`. Son slot fournit `controlAttrs:{id,aria-describedby,aria-invalid,aria-required}` au contrôle réel. Pour plusieurs, utilisez `group`, nommez chaque enfant et ne répétez pas l’id ; aide/erreur décrivent le groupe. `useSplitAttrs` dirige class/style vers le conteneur et autres attributs/listeners vers le contrôle. File upload accepte un fichier et vérifie taille/type configurés ; l’échec vide le modèle et affiche l’erreur. Choisir n’est pas téléverser.

## Source exécutable {#source}

<<< @/../examples/forms.vue

## API {#api}

<!--@include: @/../.generated/components/forms.fr.md-->
