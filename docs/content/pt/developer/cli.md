---
title: "Referência de comandos CLI"
docId: "developer.cli"
translationKey: "developer.cli"
locale: "pt"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "a48e31d02c11da46643840159e7ec090abf8fd6c547b55eb5c4ff4122219f1ab"
translationRevision: "52355154fda20af81efc8df3e2401ad098e653a85691ff8ef93124f05a2a8947"
order: 75
---

# Referência de comandos CLI {#cli-command-reference}

<span id="goal-and-prerequisites"></span>

Consulte os comandos offline com o binário `tiktools`. Registro · `crates/tiktools-cli/src/commands/spec.rs`

## Inspecionar a ajuda offline {#inspect-help-offline}

A ajuda humana tem dois níveis: `tiktools help` sem argumentos imprime um índice compacto de domínios, `tiktools help <domínio>` (ou `tiktools <domínio> --help`) mostra a seção de verbos de um domínio, `tiktools help search <texto>` busca comandos entre domínios, e `tiktools help --all` mantém a página completa. A forma `--json` imprime o registro legível por máquina que todo agente deveria preferir: uso, resumo e marcador destrutivo por verbo, mais as convenções globais da CLI, versionado pelo campo `schema` superior.

```sh
tiktools help
tiktools help plugin
tiktools help search backup
tiktools help --all
tiktools help --json
```

Erros de uso imprimem apenas a forma relevante com uma dica em vez da página completa, então um erro de digitação nunca rola o terminal. O código de saída 2 sempre significa erro de uso; consulte as convenções em `tiktools help --all` para as regras de resolução do host, saída e redação de segredos.

## Referência de comandos gerada {#generated-command-reference}

Gerada a partir do instantâneo de ajuda CLI versionado em `docs/contracts/cli-help.json`; o binário continua sendo a autoridade. As linhas de uso são sintaxe do parser e permanecem em inglês em todas as localidades; os resumos e convenções vêm dos catálogos de tradução da própria CLI, portanto esta referência não pode divergir do que `tiktools help` imprime no mesmo idioma. Os verbos marcados como destrutivos mutam ou destroem estado; scripts deveriam confirmar antes de executá-los.

<!--@include: @/../.generated/cli.pt.md-->

<span id="operational-details"></span>

<details>
<summary>Detalhes operacionais</summary>

Gere os contratos da CLI e RPC com `control-reference` no remakelive-studio. Copie os arquivos para o repositório vizinho remakelive-studio-site e verifique os hashes.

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

Execute a regeneração após alterar qualquer parser ou especificação de comando e revise o diff do contrato versionado e as referências geradas. As verificações, o desenvolvimento e as compilações da documentação geram os fragmentos Markdown localmente. Os agentes que consomem `help --json` deveriam tratar a versão 1 do esquema como estável de forma aditiva: novos verbos, domínios ou campos podem aparecer sem aviso; as chaves existentes mantêm seu significado.

</details>
