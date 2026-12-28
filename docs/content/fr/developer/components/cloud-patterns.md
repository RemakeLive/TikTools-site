---
title: "Modèles d’examen Cloud"
docId: "developer.components.cloud-patterns"
translationKey: "developer.components.cloud-patterns"
locale: fr
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "74f2c58571d3a2b00bda5e9af5259d618e40e5fcd1665e6afc7e14f768f17014"
translationRevision: "8f54b0b4614e1c47a7ba5565c266988723df8482e957fc143fdb3c24987a636d"
---

# Modèles d’examen Cloud {#cloud-review-patterns}

<span id="purpose"></span>

Examinez les valeurs locales et distantes avant une opération explicite. Les vrais adaptateurs Cloud possèdent le contexte du compte, les vérifications de révision et le rejet des réponses obsolètes.

## Essayer l’exemple {#example}

Ouvrez la révision et comparez les trois valeurs de **Rose** avant de résoudre le conflit. Tout reste en mémoire.

<DemoFrame scenario="settings" locale="fr" route="/components/cloud-patterns" title="Exemple : Modèles d’examen Cloud" />

## Accessibilité et récupération {#accessibility}

Testez au clavier et dans une fenêtre étroite. Si l’aperçu se bloque, réinitialisez la démo. [Tous les composants](index.md)

## Source exécutable {#source}

<<< @/../examples/cloud-patterns.vue

## API {#api}

<!--@include: @/../.generated/components/cloud-patterns.fr.md-->
