---
title: "Contribua com alterações focadas"
docId: "developer.contributing"
translationKey: "developer.contributing"
locale: "pt"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "5a149f8e7a3ad45403c04a16f1a747ed831fb6dd8828de8c7d626aca69221fd7"
translationRevision: "32e49426430b48c4c1773fc3a0043f67a0d583551b835d21c46a73c61fb8b8dd"
order: 230
---

# Contribua com alterações focadas {#contributing-focused-changes}

<span id="goal-and-prerequisites"></span>

Crie uma branch a partir do destino, leia `AGENTS.md` e preserve os arquivos de bloqueio.

[CONTRIBUTING.md](https://github.com/RemakeLive/remakelive-studio/blob/remake/CONTRIBUTING.md) · [configuração](setup.md)

## Defina e implemente a alteração {#define-and-implement-the-change}

<DocSteps>

1. Inspecione `git status` e preserve trabalho de outras pessoas. Mantenha recursos gerados, credenciais e bancos de dados locais fora do patch.
2. Siga o responsável atual pelo código: núcleo Rust para comportamento de serviços, módulos da API de controle para contratos, cliente tipado para cobertura do SDK e o [mapa de camadas do frontend](frontend.md) para apresentação.
3. Para uma alteração de contrato, atualize sua definição canônica e regenere a saída derivada em conjunto. Não mantenha manualmente outra tabela completa de esquemas RPC ou eventos.
4. Mantenha implementações específicas de plugins em seus pacotes externos; código genérico do host deve descobrir manifestos em vez de importar um plugin pelo nome.
5. Explique o acionador concreto e o comportamento resultante, incluindo caminhos incompletos ou experimentais.

</DocSteps>

## Valide proporcionalmente {#validate-proportionately}

```sh
bun scripts/task.ts frontend-lint
bun scripts/task.ts frontend-test
bun scripts/task.ts frontend-build
bun scripts/task.ts contracts --check
```

Alterações de implementação nativa também precisam das verificações aplicáveis de formatação/lint/testes Rust e controles obrigatórios da CI. Uma alteração apenas de documentação deve usar verificações de documentação e revisar seus comandos/links de código, em vez de afirmar aceitação da execução nativa. O executor de tarefas do projeto define os pontos de entrada aceitos; use o repasse ao Cargo para flags específicas de alvos nativos.

## Resultado esperado e status {#expected-result-and-status}

A revisão contém alterações focadas de código, evidências significativas de validação e limites honestos. A política do repositório direciona pull requests para `remake`; tags de lançamento são controladas pelos mantenedores. As instruções de contribuição estão disponíveis, mas proteção de branches e configuração de verificações remotas são responsabilidades de administradores, não garantias de uma página Markdown.

## Recupere {#recover}

Se a validação falhar por dependência ou biblioteca de plataforma ausente, informe e corrija o ambiente em vez de enfraquecer uma verificação. Se arquivos gerados divergirem, regenere a partir de sua fonte responsável e inspecione a diferença. Nunca publique cookies de sessão, chaves, credenciais ou capturas de eventos não sanitizadas. Se código e um projeto legado divergirem, descreva a discrepância e use a implementação atual nas orientações públicas. Não sobrescreva arquivos pendentes de outro responsável para fazer uma limpeza ampla parecer consistente.

<span id="operational-details"></span>

<details>
<summary>Detalhes de operação</summary>

Selos têm significados separados: `sourceRevision` resume o corpo inglês atual e `translationRevision` o corpo localizado (sem frontmatter/espaço externo). Após revisar fonte e traduções use `bun docs/scripts/record-review.ts developer/example.md`. Edições posteriores invalidam o selo correspondente. Detecta alterações, não identidade humana nem equivalência semântica: compare comandos, IDs RPC/ambiente, chaves payload, limites, ativação/recuperação e negações. Traduza prosa completa mantendo instruções técnicas.

Para migração dividida registre tema/título original e destino concreto no mapa, usando fragmento para seção. O checker valida arquivos/fragmentos e bytes históricos, mas revisão editorial verifica cobertura temática. Não edite originais/provenance históricos para aprovar.

</details>
