---
title: "Onglets et barres d’outils"
docId: "developer.components.tabs"
translationKey: "developer.components.tabs"
locale: fr
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "0ba4f7df9a5e1ce6eb584b7ee98c74e465c62950e4fd083ec7c5b0b975792f0f"
translationRevision: "e434d86d3afec43cfcdd6d1cebecdb4dd84847d5f1072f363a604619ef035b7b"
---

# Onglets et barres d’outils {#tabs-and-toolbars}

<span id="purpose"></span>

Passez d’une vue liée à une autre sans perdre les brouillons. Donnez des libellés accessibles aux groupes d’onglets et gardez les commandes de barre d’outils accessibles au clavier.

## Essayer l’exemple {#example}

Saisissez un brouillon différent dans chaque onglet. Revenez au premier pour retrouver votre texte.

<DemoFrame scenario="settings" locale="fr" route="/components/tabs" title="Exemple : Onglets et barres d’outils" />

## Accessibilité et récupération {#accessibility}

Testez au clavier et dans une fenêtre étroite. Si l’aperçu se bloque, réinitialisez la démo. [Tous les composants](index.md)

## Détails de fonctionnement {#operational-details}

L’exemple garde l’état dans le parent. Le modèle sort trie trois lignes par computed ; l’en-tête change l’ordre sans changer l’ID sélectionné. Les éditeurs gardent leurs brouillons hors de l’enfant avec key : saisir, changer puis revenir les conserve. Onglet/dialogue ne les persistent pas. Choisissez explicitement état parent, contenu monté ou KeepAlive.

## Détails de fonctionnement {#keyboard-contract}

Consultez [clavier, exceptions du dialogue et noms/tooltip](../i18n-accessibility.md#operational-details). Vérifiez focus initial/retour dans le flux complet, y compris dialogues non fermables et éditeurs démontés.

## Source exécutable {#source}

<<< @/../examples/tabs.vue

## API {#api}

<!--@include: @/../.generated/components/tabs.fr.md-->
