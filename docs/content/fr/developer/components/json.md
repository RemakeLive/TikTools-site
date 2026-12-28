---
title: "Vue JSON et différences"
docId: "developer.components.json"
translationKey: "developer.components.json"
locale: fr
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "06949811040a896616691add1488b3fe1a68f17f662697fe3b80f9effc374d65"
translationRevision: "f6f9419fc237df96587d4c08d328d4aa2f532d25a6e2af69f607c16032f1fa14"
---

# Vue JSON et différences {#json-view-and-diff}

<span id="purpose"></span>

Examinez du JSON borné sous forme de code ou d’arbre et comparez les changements. Les valeurs sont échappées ; les grands documents sont tronqués avec un avis visible.

## Essayer l’exemple {#example}

Trouvez `enabled` dans l’arbre. Vérifiez le passage de `false` à `true` et que `title` reste identique.

<DemoFrame scenario="settings" locale="fr" route="/components/json" title="Exemple : Vue JSON et différences" />

## Accessibilité et récupération {#accessibility}

Testez au clavier et dans une fenêtre étroite. Si l’aperçu se bloque, réinitialisez la démo. [Tous les composants](index.md)

## Source exécutable {#source}

<<< @/../examples/json.vue

## API {#api}

<!--@include: @/../.generated/components/json.fr.md-->
