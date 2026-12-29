---
title: "Entre na sua conta do Cloud"
docId: "user.cloud.account"
translationKey: "user.cloud.account"
locale: "pt"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "87a0b595dd39304c5a2f07f24be4dc9e31a8dac875ab920f89a99adaba18e704"
translationRevision: "1898c80d6397f31adc2f368a152fe1d0b52212e455c1fc474c125e7666da6e7e"
order: 10
---

# Entre na sua conta do Cloud {#sign-in-to-your-cloud-account}

## Antes de começar {#goal-and-prerequisites}

| Para testar | Abra |
| --- | --- |
| Navegador | [Baixar ou importar documentos da web](../web-app.md#documents) |
| Desktop | **Configurações** → **Conta e Cloud** |
| TikTok LIVE | [Gerencie conexões com LIVE](../live/connections.md) |

## Entre e verifique a identidade {#sign-in-and-verify-identity}

Use a mesma conta aqui e na Web. Você também pode usar o aplicativo sem entrar.

E-mail → Senha → **Entrar** / **Criar conta**

Preferências, regras e overlays salvos na web aparecem aqui. Os ajustes do aplicativo ficam neste dispositivo.

<details>
<summary>Entrar com o Google no desktop</summary>

Você precisa de uma versão do aplicativo para desktop posterior à **4.8.0-rc.2**. A sessão no desktop é independente da sessão do Studio na web.

<DocSteps>

1. Em **Configurações** → **Conta e Cloud**, selecione **Continuar com o Google**. Escolha sua conta do Google no navegador do sistema.
2. Se você já cadastrou esse e-mail com uma senha, digite a **senha do Studio** quando solicitado para vincular o Google à conta existente.
3. Confira o e-mail e selecione **Copiar código**. Cole o código de uso único somente na janela do Studio em que iniciou o acesso. Nunca compartilhe o código.

</DocSteps>

Conclua o acesso em até **5 minutos** após o início. Se o prazo expirar, recomece pelo aplicativo para desktop.

</details>

<details>
<summary>Gerenciar a conta separada de backup e sincronização</summary>

Se esta opção aparecer, abra-a e use as credenciais desse serviço.

<DocSteps>

1. **Entrar**
2. Conclua o fluxo de login do serviço e retorne ao RemakeLive Studio. Se o navegador não abrir, use a URL de login mostrada pelo aplicativo para esta tentativa. Trate essa URL como privada e não a publique.
3. Aguarde o estado da conta indicar que a sessão está iniciada. Confirme o nome ou e-mail exibido antes de abrir um catálogo privado ou equipe.
4. Ao terminar em um computador compartilhado, selecione **Sair** e verifique se o estado da conta mudou.

</DocSteps>

</details>

## Backup na sua conta {#back-up-to-your-account}

<GuideWalkthrough ids="backup backupRestore" />

**Configurações** → **Conta e Cloud** → Gerenciar a conta separada de backup e sincronização → **Backup e restauração**

| Para testar | Abra |
| --- | --- |
| **Na nuvem** | `Studio-1` → **Salvar na nuvem** |
| **Neste PC** | **Exportar arquivo** |
| Restaurar | **Restaurar backup** |

Um backup nunca contém segredos, cookies nem o histórico local do feed. Ele não substitui a cópia com o aplicativo fechado descrita em [Faça backup e restaure o trabalho local](../preferences/backups.md).

<details>
<summary>Conteúdo e limites</summary>

Para guardar uma cópia neste PC, abra **Neste PC** e selecione **Exportar arquivo**, que baixa seus dados atuais da nuvem como um arquivo `.json`. **Escolher arquivo…** carrega um desses arquivos, mostra o que há nele e permite **Salvar na minha conta** com um nome ou restaurá-lo diretamente.

Confira os medidores de **Plano e armazenamento** (Espaço de trabalho, Recursos, Overlays e Backups). Cada um compara uma contagem de itens e o espaço usado com os limites do seu plano. Quando o número de backups atinge o limite, salvar fica desativado até você excluir um.

</details>

## Confira o resultado {#expected-result-and-status}

Cada backup salvo pode ser baixado, restaurado ou excluído. **Restaurar backup** mostra primeiro quantos registros, documentos e arquivos serão importados, e nada muda até você confirmar com **Restaurar agora**. Excluir pede confirmação e não pode ser desfeito.

## Se algo falhar {#recovery}

**Cancelar** → **Entrar** → **Diagnósticos**

Confira o armazenamento seguro e a rede. Proteja as credenciais e o link de acesso.

[Alterações](changes.md) · [colaboração](collaboration.md)

## Detalhes e limites {#operational-details}

<details>
<summary>Como funciona</summary>

O host nativo gerencia o token da sessão. Ele armazena credenciais pelo armazenamento de credenciais do sistema operacional e mantém apenas status não secreto no frontend. Não existe alternativa em arquivo de texto simples quando o armazenamento seguro está indisponível. Uma pasta de dados copiada não é uma sessão autenticada portátil.

Sair apaga credenciais locais e limpa o contexto antes de tentar revogação remota de melhor esforço. A interface desconectada confirma remoção local, não revogação remota durante falha de rede. Use administração de sessões do serviço se disponível. Exporte Diagnósticos antes de sair/trocar conta conhecida: esse histórico UI é apagado. Cookies TikTok e sessões de host remoto são identidades separadas.

</details>

## Operações de linha de comando {#command-line-operations}

<details>
<summary>Ver comandos e opções</summary>

[referência completa de comandos](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-cloud.pt.md-->

</details>
