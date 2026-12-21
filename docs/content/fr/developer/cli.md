---
title: "Référence des commandes CLI"
docId: "developer.cli"
translationKey: "developer.cli"
locale: "fr"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "2270a45c934e8cc46c100e568f5aae4891606fdc2157a59d8f152cc9d8e97592"
translationRevision: "0b1034a64999082e6e70f06056511836ce928d6daf24aee569db30966e236395"
order: 75
---

# Référence des commandes CLI {#cli-command-reference}

## Objectif et prérequis {#goal-and-prerequisites}

Découvrez chaque forme de commande `tiktools` sans lire les sources Rust ni analyser la sortie d’aide humaine. Ayez un binaire `tiktools` correspondant compilé ; la référence est hors ligne et ne nécessite jamais de host actif. La source canonique est le registre de spécifications dans `crates/tiktools-cli/src/commands/spec.rs` ; chaque module de domaine possède les chaînes d’usage que son parseur rapporte dans les erreurs, donc cette référence ne peut pas diverger de ce que le parseur accepte.

## Inspecter l’aide hors ligne {#inspect-help-offline}

L’aide humaine a deux niveaux : `tiktools help` sans argument affiche un index compact des domaines, `tiktools help <domaine>` (ou `tiktools <domaine> --help`) affiche la section des verbes d’un domaine, `tiktools help search <texte>` recherche des commandes entre domaines, et `tiktools help --all` conserve la page complète. La forme `--json` imprime le registre lisible par machine que tout agent devrait préférer : usage, résumé et marqueur destructif par verbe, plus les conventions globales de la CLI, versionné par le champ `schema` racine.

```sh
tiktools help
tiktools help plugin
tiktools help search backup
tiktools help --all
tiktools help --json
```

Les erreurs d’usage n’impriment que la forme pertinente avec une indication au lieu de la page complète, donc une faute de frappe ne fait jamais défiler le terminal. Le code de sortie 2 signifie toujours une erreur d’usage ; consultez les conventions dans `tiktools help --all` pour les règles de résolution du host, de sortie et de masquage des secrets.

## Référence des commandes générée {#generated-command-reference}

Générée depuis l’instantané d’aide CLI versionné dans `docs/contracts/cli-help.json` ; le binaire reste l’autorité. Les lignes d’usage sont la syntaxe du parseur et restent en anglais dans toutes les locales ; les résumés et conventions proviennent des catalogues de traduction de la CLI elle-même, donc cette référence ne peut pas diverger de ce que `tiktools help` imprime dans la même langue. Les verbes marqués destructifs modifient ou détruisent l’état ; les scripts devraient confirmer avant de les exécuter.

<!--@include: @/../.generated/cli.fr.md-->

## Détails opérationnels {#operational-details}

L’instantané se régénère depuis un binaire compilé avec `--features local-web` pour que les domaines conditionnés par les features (cloud, publisher, web) soient complets. La vérification de provenance dans `docs check` compare les empreintes de chaque source Rust, donc tout changement de spécification de commande fait échouer la compilation jusqu’à la régénération du contrat. Les compilations normales de documentation n’exécutent jamais Cargo.

```sh
bun scripts/build/generate-site-artifacts.ts  # in TikTools-app, then copy api/v1 into docs/contracts/
bun docs/scripts/generate-references.ts --check
```

Exécutez la régénération après avoir modifié tout parseur ou spécification de commande, puis examinez le diff du contrat versionné et les références générées. Les vérifications, le développement et les compilations de la documentation génèrent les fragments Markdown localement. Les agents consommant `help --json` devraient traiter la version 1 du schéma comme stable de manière additive : de nouveaux verbes, domaines ou champs peuvent apparaître sans préavis ; les clés existantes conservent leur signification.
