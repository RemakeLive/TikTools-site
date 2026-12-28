---
title: "Listes et tableaux"
docId: "developer.components.collections"
translationKey: "developer.components.collections"
locale: fr
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "fc5444b035386095310ebdee2a871812570bfbabb062e34d3ac0e70670b2c333"
translationRevision: "cc79f9786727c0129dfa1911c70f39030b6d77fa8aab502bc77a03c5df09c9c9"
---

# Listes et tableaux {#lists-and-tables}

<span id="purpose"></span>

Sélectionnez des clés stables et activez les enregistrements au clavier ou au pointeur. Le tri modifie le modèle ; le propriétaire fournit des lignes ordonnées.

## Essayer l’exemple {#example}

Sélectionnez une ligne et triez par **#**. La sélection doit rester identique dans la liste et le tableau.

<DemoFrame scenario="settings" locale="fr" route="/components/collections" title="Exemple : Listes et tableaux" />

## Accessibilité et récupération {#accessibility}

Testez au clavier et dans une fenêtre étroite. Si l’aperçu se bloque, réinitialisez la démo. [Tous les composants](index.md)

## Détails de fonctionnement {#operational-details}

L’exemple garde l’état dans le parent. Le modèle sort trie trois lignes par computed ; l’en-tête change l’ordre sans changer l’ID sélectionné. Les éditeurs gardent leurs brouillons hors de l’enfant avec key : saisir, changer puis revenir les conserve. Onglet/dialogue ne les persistent pas. Choisissez explicitement état parent, contenu monté ou KeepAlive.

## Source exécutable {#source}

<<< @/../examples/collections.vue

## API {#api}

<!--@include: @/../.generated/components/collections.fr.md-->
