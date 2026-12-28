---
title: "Boutons et actions"
docId: "developer.components.buttons"
translationKey: "developer.components.buttons"
locale: fr
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "034c07a752d632c374b7c1d5a096ce0d3a0070dd25f5a60f985acf9a3e640afd"
translationRevision: "2c947829c7c468c9f5b02dbaa11fc8ab287543414f676953e84f76b4e6cf2b59"
---

# Boutons et actions {#buttons-and-actions}

<span id="purpose"></span>

Exposez une action avec un nom accessible clair. Utilisez primary pour la tâche actuelle et danger pour une opération destructive examinée.

## Essayer l’exemple {#example}

Cliquez une fois, puis appuyez sur <kbd>Entrée</kbd>. Le compteur doit afficher 2. Désactivez le bouton et réessayez.

<DemoFrame scenario="settings" locale="fr" route="/components/buttons" title="Exemple : Boutons et actions" />

## Accessibilité et récupération {#accessibility}

Testez au clavier et dans une fenêtre étroite. Si l’aperçu se bloque, réinitialisez la démo. [Tous les composants](index.md)

## Détails de fonctionnement {#keyboard-contract}

Consultez [clavier, exceptions du dialogue et noms/tooltip](../i18n-accessibility.md#operational-details). Vérifiez focus initial/retour dans le flux complet, y compris dialogues non fermables et éditeurs démontés.

## Source exécutable {#source}

<<< @/../examples/buttons.vue

## API {#api}

<!--@include: @/../.generated/components/buttons.fr.md-->
