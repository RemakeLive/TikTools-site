---
title: "Utiliser TikTools"
docId: "user.overview"
translationKey: "user.overview"
locale: fr
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "da079c3428204e1632a3c703e8a3d482b714e68af73ccee390082882fe51216f"
translationRevision: "982c2a8417987e9df74f66fb86ce6eb5c008581266970d6e0addc6a42f5a381c"
order: 0
---

# Utiliser TikTools {#use-tiktools}

Pour un LIVE TikTok public, [utilisez TikTools dans votre navigateur](web-app.md) avec votre compte TikTools. L’application Windows et Linux fonctionne en local sans identification et accepte les plugins natifs. Les étapes qui suivent concernent la version de bureau.

## Choisir votre première tâche {#choose-your-first-task}

1. Vérifiez les [prérequis](requirements.md) et [installez un binaire publié](installation.md). Rust, Cargo et Bun ne sont pas nécessaires pour utiliser la version de bureau.
2. [Connectez-vous à un LIVE](first-live.md), en commençant sans cookie TikTok lorsque la salle autorise l’accès invité.
3. Utilisez **Live feed** pour examiner les événements. **Points** conserve les totaux des spectateurs ; **Analytics** affiche les statistiques. **Automations** relie des déclencheurs aux actions configurées.
4. Installez des intégrations facultatives depuis **Plugins**. Les paquets de plugins externes sont distribués séparément de l’application.
5. Dans OBS, ajoutez comme source navigateur l’URL privée du SDK local de superposition sur le même ordinateur. Gardez-la secrète.

## Fonctionnalités disponibles et expérimentales {#available-and-experimental-features}

La navigation principale présente Live feed, Points, Analytics, Connections, Automations, Plugins et Settings. Les classements et compétitions disposent d’un moteur natif et d’une route directe, mais leur page de gestion reste masquée dans la navigation habituelle. Ne supposez pas que tous les prototypes décrits dans un ancien document de conception sont des fonctionnalités publiées.

Les changements Cloud des plugins et les Variables examinées utilisent des commandes explicites par section. Automations effectue actuellement une comparaison avec une copie de référence locale ; ce bouton ne publie pas de profils sur Cloud. Les transports de collaboration et certains transferts vers les installateurs restent expérimentaux. Une commande désactivée indique généralement une capacité absente de l’hôte ou un prérequis non satisfait.

## En cas d’échec {#when-something-fails}

Ouvrez **Diagnostics**, conservez la source de l’erreur et l’identifiant de requête, et notez la version installée. Évitez d’inclure des cookies, jetons d’invitation ou valeurs de variables privées. Commencez par la procédure de récupération de chaque guide, puis consultez les guides d’assistance. La démo interactive utilise des données fictives et ne permet pas de vérifier votre compte TikTok, OBS ou votre réseau.

Pour développer le code source, consultez la [documentation de développement](../developer/index.md).
