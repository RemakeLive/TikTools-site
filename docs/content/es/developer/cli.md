---
title: "Referencia de comandos CLI"
docId: "developer.cli"
translationKey: "developer.cli"
locale: "es"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "a48e31d02c11da46643840159e7ec090abf8fd6c547b55eb5c4ff4122219f1ab"
translationRevision: "16a70c29c54fdfbc0888cf4bf01e42843d4ae62a880205c4b1cb42a019b3d4eb"
order: 75
---

# Referencia de comandos CLI {#cli-command-reference}

<span id="goal-and-prerequisites"></span>

Consulta los comandos sin conexión con tu binario `tiktools`. Registro · `crates/tiktools-cli/src/commands/spec.rs`

## Inspeccionar la ayuda offline {#inspect-help-offline}

La ayuda humana tiene dos niveles: `tiktools help` sin argumentos imprime un índice compacto de dominios, `tiktools help <dominio>` (o `tiktools <dominio> --help`) muestra la sección de verbos de un dominio, `tiktools help search <texto>` busca comandos entre dominios, y `tiktools help --all` conserva la página completa. La forma `--json` imprime el registro legible por máquina que todo agente debería preferir: uso, resumen y marcador destructivo por verbo, más las convenciones globales de la CLI, versionado por el campo `schema` superior.

```sh
tiktools help
tiktools help plugin
tiktools help search backup
tiktools help --all
tiktools help --json
```

Los errores de uso imprimen solo la forma relevante con una pista en lugar de la página completa, así que un error tipográfico nunca desplaza la terminal. El código de salida 2 siempre significa error de uso; consulta las convenciones en `tiktools help --all` para las reglas de resolución del host, salida y redacción de secretos.

## Referencia de comandos generada {#generated-command-reference}

Generada desde la instantánea de ayuda CLI versionada en `docs/contracts/cli-help.json`; el binario sigue siendo la autoridad. Las líneas de uso son sintaxis del parser y permanecen en inglés en todas las locales; los resúmenes y convenciones provienen de los catálogos de traducción de la propia CLI, por lo que esta referencia no puede divergir de lo que `tiktools help` imprime en el mismo idioma. Los verbos marcados como destructivos mutan o destruyen estado; los scripts deberían confirmar antes de ejecutarlos.

<!--@include: @/../.generated/cli.es.md-->

<span id="operational-details"></span>

<details>
<summary>Detalles de operación</summary>

Regenera los contratos de la CLI y de RPC con `control-reference` en remakelive-studio. Copia los archivos al repositorio vecino remakelive-studio-site y comprueba sus hashes.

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

Ejecuta la regeneración tras cambiar cualquier parser o especificación de comando, y revisa el diff del contrato versionado y las referencias generadas. Las comprobaciones, el desarrollo y las compilaciones de documentación generan localmente los fragmentos Markdown. Los agentes que consumen `help --json` deberían tratar la versión 1 del esquema como estable de forma aditiva: pueden aparecer nuevos verbos, dominios o campos sin aviso; las claves existentes mantienen su significado.

</details>
