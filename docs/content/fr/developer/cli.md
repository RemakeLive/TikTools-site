---
title: "Référence des commandes CLI"
docId: "developer.cli"
translationKey: "developer.cli"
locale: "fr"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "a48e31d02c11da46643840159e7ec090abf8fd6c547b55eb5c4ff4122219f1ab"
translationRevision: "234de2f63cbde2dcc40641e8b27ab129a435966beb4b533a13916037ee3e5462"
order: 75
---

# Référence des commandes CLI {#cli-command-reference}

<span id="goal-and-prerequisites"></span>

Consultez les commandes hors ligne avec votre binaire `tiktools`. Registre · `crates/tiktools-cli/src/commands/spec.rs`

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

<span id="operational-details"></span>

<details>
<summary>Détails opérationnels</summary>

Régénérez les contrats CLI et RPC avec `control-reference` dans remakelive-studio. Copiez les fichiers vers le dépôt voisin remakelive-studio-site et vérifiez les empreintes.

```sh
bun scripts/build/regenerate-control.ts
bun scripts/build/generate-site-artifacts.ts
cd ../remakelive-studio-site
api=../remakelive-studio/dist/api/v1
cp "$api"/site-api.json "$api"/contracts/*.json docs/contracts/
cp "$api"/provenance.json docs/contracts/api-provenance.json
bun run docs:check
git diff -- docs/contracts
```

Exécutez la régénération après avoir modifié tout parseur ou spécification de commande, puis examinez le diff du contrat versionné et les références générées. Les vérifications, le développement et les compilations de la documentation génèrent les fragments Markdown localement. Les agents consommant `help --json` devraient traiter la version 1 du schéma comme stable de manière additive : de nouveaux verbes, domaines ou champs peuvent apparaître sans préavis ; les clés existantes conservent leur signification.

</details>
