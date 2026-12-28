---
title: "Panneaux et boîtes de dialogue"
docId: "developer.components.panels"
translationKey: "developer.components.panels"
locale: fr
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "6d16ca19d817adfed70e68c5a354940a1d4c9ece7f63ac7c658d2acc0f9a29d8"
translationRevision: "d688635574ab4e8710fd9629dd747a6cd943b3dfc121680efaf1ee9aee6e7528"
---

# Panneaux et boîtes de dialogue {#panels-and-dialogs}

<span id="purpose"></span>

Utilisez un panneau pour du contenu lié et une boîte de dialogue pour une tâche explicite. Les boîtes de dialogue possèdent le confinement du focus et le comportement natif d’Échap.

## Essayer l’exemple {#example}

Ouvrez la fenêtre depuis le panneau. Appuyez sur <kbd>Tab</kbd> et vérifiez que le focus y reste jusqu’à sa fermeture.

<DemoFrame scenario="settings" locale="fr" route="/components/panels" title="Exemple : Panneaux et boîtes de dialogue" />

## Accessibilité et récupération {#accessibility}

Testez au clavier et dans une fenêtre étroite. Si l’aperçu se bloque, réinitialisez la démo. [Tous les composants](index.md)

## Détails de fonctionnement {#keyboard-contract}

Consultez [clavier, exceptions du dialogue et noms/tooltip](../i18n-accessibility.md#operational-details). Vérifiez focus initial/retour dans le flux complet, y compris dialogues non fermables et éditeurs démontés.

## Source exécutable {#source}

<<< @/../examples/panels.vue

## API {#api}

<!--@include: @/../.generated/components/panels.fr.md-->
