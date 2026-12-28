---
title: "ComboBox et SearchSelect"
docId: "developer.components.selects"
translationKey: "developer.components.selects"
locale: fr
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "8effc4d2fc192cf5eda7c3bda3ff8684472e5b1cf3bd07c2497768f55bfbab9c"
translationRevision: "b65caee159b3d062847624ca18f8547b8166f722c0d571de55923f951276970b"
---

# ComboBox et SearchSelect {#combobox-and-searchselect}

<span id="purpose"></span>

Choisissez une valeur stable parmi des options libellées. SearchSelect recherche libellés et valeurs ; une valeur sélectionnée inconnue est affichée telle quelle.

## Essayer l’exemple {#example}

Sélectionnez la deuxième option. La recherche et la liste partagent une valeur. Modifiez un champ et vérifiez l’autre.

<DemoFrame scenario="settings" locale="fr" route="/components/selects" title="Exemple : ComboBox et SearchSelect" />

## Accessibilité et récupération {#accessibility}

Testez au clavier et dans une fenêtre étroite. Si l’aperçu se bloque, réinitialisez la démo. [Tous les composants](index.md)

## Détails de fonctionnement {#operational-details}

Fournissez l’option sélectionnée pendant le chargement pour afficher son libellé ; sinon la valeur brute apparaît. `search` émet la requête pour une recherche distante facultative du propriétaire, avec filtrage interne libellé/valeur. Flèches/Home/End parcourent les options actives ; Entrée choisit la ligne. Avec `allowCustom`, la confirmation rogne le texte ; Échap annule. Testez ID non chargé, options désactivées et valeur personnalisée.

## Détails de fonctionnement {#keyboard-contract}

Consultez [clavier, exceptions du dialogue et noms/tooltip](../i18n-accessibility.md#operational-details). Vérifiez focus initial/retour dans le flux complet, y compris dialogues non fermables et éditeurs démontés.

## Source exécutable {#source}

<<< @/../examples/selects.vue

## API {#api}

<!--@include: @/../.generated/components/selects.fr.md-->
