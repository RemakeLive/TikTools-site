---
title: "Empaquetage, signature et registres de plugins"
docId: "developer.plugins.packaging-registry"
translationKey: "developer.plugins.packaging-registry"
locale: fr
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f677c1a6ca0551c48494ae206ad7e43e9ecf2e28b4b35564b0c416eb6b564008"
translationRevision: "1c0c1c6381d447a2bdfabfa85f5997aead14c96b9c9717b8ff6c761e8a1bddec"
order: 280
---

# Empaquetage, signature et registres de plugins {#plugin-packaging-signing-and-registries}

<span id="goal-and-prerequisites"></span>

Vérifiez le manifeste, la cible et l’éditeur. Gardez les clés privées hors du dépôt.

## Préparer une archive à examiner {#prepare-a-reviewable-archive}

```sh
tiktools-plugin validate --publish
tiktools-plugin build --release
tiktools-plugin keygen --id acme-1 --publisher acme --out /private/path/keys
```

`build` compile le paquet et crée des archives `.plugin`. L’entrée du manifeste, les ressources, langues, sorties d’interface et dépendances d’exécution pertinentes sont incluses avec `checksums.json`. Les compilations natives/processus nécessitent une ressource cible compatible ; les paquets uniquement JavaScript restent portables jusqu’à ce que des extensions natives ou fonctions de plateforme les contraignent.

Pour une archive compilée existante, utilisez des chemins de fichiers exacts plutôt qu’un joker non examiné :

```sh
tiktools-plugin sign dist-plugin/acme.hello-0.1.0.plugin --key /private/path/keys/acme-1.key.json
tiktools-plugin verify dist-plugin/acme.hello-0.1.0.plugin --trust /private/path/keys/acme-1.pub.json
```

Remplacez le nom de l’archive par la sortie réelle propre à la cible de compilation. La signature couvre les sommes de contrôle, qui couvrent les fichiers du paquet. Les clés publiques peuvent être partagées ; les fichiers de clés privées ne doivent entrer ni dans le contrôle de version ni dans les journaux.

## Confiance et politique de mise à jour {#trust-and-update-policy}

Le protocole du registre statique possède une autorité signée par la racine et des clés déléguées d’index/éditeur. L’approbation de l’espace de noms d’un éditeur est distincte de l’intégrité du paquet, et une empreinte du catalogue Cloud ne remplace aucune des deux chaînes de signature. Le résolveur vérifie canal, moteur, schéma/protocole/ABI, environnement d’exécution et cible. Les versions retirées, révoquées ou incompatibles restent inéligibles même lorsque leur hachage correspond.

L’installation par l’hôte présente d’abord un examen. Les mises à jour automatiques nécessitent une politique autorisée, un paquet non épinglé, un éditeur signé compatible et aucune nouvelle autorité ; des permissions élargies exigent un examen. L’installation depuis le catalogue Cloud du produit est distincte de la création de registre statique de bas niveau, et les parcours produit ordinaires rejettent les URL de paquets distants arbitraires.

## Résultat attendu, récupération et vérification {#expected-result-recovery-and-verification}

L’installateur peut vérifier les octets avant d’appliquer un paquet examiné et conserver un état de retour arrière/récupération. La préparation de développement échappe à la gestion de l’installateur. En cas d’échec de confiance, réparez la délégation ou les métadonnées de l’éditeur plutôt que d’utiliser normalement des options de contournement non signé. En cas de démarrage incertain, arrêtez le remplacement et résolvez le résultat conservé.

Utilisez `cargo test --manifest-path ../tiktools-plugin-runtime/Cargo.toml -p tiktools-plugin-package --locked` et les tests du registre pour les fixtures hors ligne. Le [vérificateur de paquets](https://github.com/RemakeLive/remakelive-studio-plugin-runtime/tree/7347b0e4da01941cee7edad8bff621767e1932eb/crates/tiktools-plugin-package/src) et le [modèle du registre](https://github.com/RemakeLive/remakelive-studio-plugin-runtime/blob/7347b0e4da01941cee7edad8bff621767e1932eb/crates/tiktools-plugin-registry/src/model.rs) définissent les formats techniques ; l’infrastructure de publication nécessite une validation distincte de l’opérateur.

<span id="operational-details"></span>

<details>
<summary>Détails de fonctionnement</summary>

Interprétez le JSON de vérification, pas seulement le code de sortie. `verify` peut réussir avec `signature.status` égal à `unsigned` ou `untrusted`. N’acceptez que `verified` avec ID de paquet, éditeur et clé attendus, puis vérifiez la politique de distribution. Une clé locale `--trust` prouve cette signature locale, pas la délégation du registre ni le namespace. Les checksums seuls ne prouvent ni autorité ni confiance updater. L’automatisation ci-dessous doit échouer sur tout résultat inattendu.

```sh
tiktools-plugin verify dist-plugin/acme.hello-0.1.0.plugin --trust /private/path/keys/acme-1.pub.json > verification.json
bun -e 'const r = await Bun.file("verification.json").json(); if (r.signature?.status !== "verified" || r.id !== "acme.hello" || r.signature.publisher !== "acme" || r.signature.keyId !== "acme-1") throw new Error("Package trust did not match policy");'
```

</details>

## Opérations en ligne de commande {#command-line-operations}

Chaque opération de ce guide est aussi disponible depuis la CLI — hors ligne, scriptable et adaptée aux agents. Les lignes d'usage sont la syntaxe du parseur et restent en anglais dans toutes les langues.

<!--@include: @/../.generated/cli-domain-publisher.fr.md-->

<!--@include: @/../.generated/cli-domain-registry.fr.md-->

Consultez la [référence complète des commandes](../cli.md) pour les conventions, la sortie JSON et les marqueurs d’opérations destructives.
