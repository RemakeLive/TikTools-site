import type { DocLocale } from '../../docs/locales.ts';

export const cartridgeIds = ['hotkeys', 'minecraft', 'peak', 'repo', 'sonora', 'textintel', 'own'] as const;
export type CartridgeId = typeof cartridgeIds[number];

export const plateFacts = ['runs', 'missing', 'connects', 'cookie', 'data', 'account', 'languages', 'license'] as const;
export type PlateFact = typeof plateFacts[number];

const recipeGuides = [
  'first-live.html', 'live/feed.html', 'automations/first-rule.html', 'automations/recipes.html', 'plugins/audio.html', 'preferences/backups.html',
] as const;

type Copy = [title: string, text: string];

export interface SectionsContent {
  stage: { title: string; text: string };
  level: string;
  levelNote: string;
  plugins: {
    title: string;
    text: string;
    trust: string;
    browse: string;
    build: string;
    cartridges: Record<CartridgeId, { name: string; does: string; needs?: string }>;
  };
  plate: { title: string; text: string; facts: Record<PlateFact, { label: string; value: string }> };
  recipes: { title: string; cards: Array<{ title: string; text: string; guide: string }> };
  questions: Array<{ question: string; answer: string }>;
}

const languages = 'English, Español, Português, Français, 中文, 日本語';

const recipes = (...cards: Copy[]): SectionsContent['recipes']['cards'] =>
  cards.map(([title, text], i) => ({ title, text, guide: recipeGuides[i]! }));

const questions = (...items: Copy[]): SectionsContent['questions'] => items.map(([question, answer]) => ({ question, answer }));

const facts = (...items: Copy[]): SectionsContent['plate']['facts'] =>
  Object.fromEntries(plateFacts.map((fact, i) => [fact, { label: items[i]![0], value: items[i]![1] }])) as SectionsContent['plate']['facts'];

export const sectionsContent: Record<DocLocale, SectionsContent> = {
  en: {
    stage: {
      title: "Try RemakeLive Studio",
      text: "Follow the cursor or connect a sample channel. Sign in to open your own workspace.",
    },
    level: 'Level {level}',
    levelNote: 'In this example a viewer levels up every 25 points.',
    plugins: {
      title: 'Cartridges for everything else',
      text: 'Plugins are installed separately, and each one adds events or actions to your rules. Pick one to see what it does.',
      trust: 'A plugin can run native code. Install only the ones whose author you trust.',
      browse: 'How to install them',
      build: 'Build your first plugin',
      cartridges: {
        hotkeys: {
          name: 'Hotkeys',
          does: 'Turns global keyboard shortcuts into events that can start your rules.',
          needs: 'Desktop only. It runs native code, so check its trust level before you enable it.',
        },
        minecraft: {
          name: 'Minecraft Server',
          does: 'Gives items, spawns mobs, applies effects, changes the weather and runs commands on your local server.',
          needs: 'Needs the CommandAPI mod and the address of your server.',
        },
        peak: {
          name: 'PEAK',
          does: 'Spawns items, creatures and hazards in your run, and clears them again.',
          needs: 'Needs BepInEx and PEAKapi. Open the game with them once and the plugin can connect by itself.',
        },
        repo: {
          name: 'R.E.P.O.',
          does: 'Spawns enemies, items, valuables and upgrades, and heals or revives a player.',
          needs: 'Needs REPOapi. Open the game with it once and the plugin can connect by itself.',
        },
        sonora: {
          name: 'Sonora',
          does: 'Runs your Sonora music player: search, queue, play, pause and skip songs.',
          needs: 'Needs the player open on the same computer.',
        },
        textintel: {
          name: 'Text Intelligence',
          does: 'Reads comments and viewer names with an engine on your computer, before your filters run.',
          needs: 'You choose what it reads. It adds notes and leaves the original text alone.',
        },
        own: {
          name: 'Yours',
          does: 'Start from the TypeScript template. One command creates the manifest, a first action and the build setup.',
        },
      },
    },
    plate: {
      title: 'Turn it around',
      text: 'What every serious machine has written on its back.',
      facts: facts(
        ['Runs on', 'Windows and Linux, 64-bit (x86_64)'],
        ['Headless and other systems', 'Android: native Termux CLI; no macOS or iPhone installer'],
        ['Connects with', 'Choose a provider in Connections; setup depends on the platform'],
        ['Session cookie', "Desktop only, if the provider requests one"],
        ['Your data', "Desktop uses local SQLite. Web saves rules to your account."],
        ['Cloud account', "Required on the web. Optional on desktop."],
        ['Speaks', languages],
        ['License', 'MIT, with the source on GitHub'],
      ),
    },
    recipes: {
      title: 'Recipes for your stream',
      cards: recipes(
        ['Your first connection', 'Type a username and watch the chat arrive.'],
        ['Read the feed', 'Filter, search and open any event to see what it brought.'],
        ['Your first rule', 'A safe one to start with: it only writes to the log.'],
        ['Rules worth copying', 'Chat commands, gift thresholds and shared cooldowns.'],
        ['Sounds and speech', 'Play your own files, and add a voice with a plugin.'],
        ['Back up your work', 'Take your rules and points along before you change computers.'],
      ),
    },
    questions: questions(
      ['Do I need a TikTok account for the demo?', 'No. The browser demo uses fictional events. For a real session, connect to a LIVE you have permission to use.'],
      ['Does RemakeLive Studio ask for my TikTok password?', "No. RemakeLive Studio web connects to public TikTok LIVE channels. A session cookie can only be supplied on desktop."],
      ['Do my viewers have to install anything?', 'No. They keep using their streaming platform as usual. RemakeLive Studio receives the events exposed by the provider.'],
      ['How do I display alerts on stream?', "Add the private Stage Alerts URL as a browser source. Test it before going live and keep the URL private."],
      ['Where are my rules and points kept?', "Desktop stores rules and points locally. Web saves rules to your account and resets session points when you disconnect."],
      ['Is there a version for Mac or phones?', 'The desktop installers are for 64-bit Windows and Linux. Android has a native CLI through Termux, not a desktop app. There is no macOS or iPhone installer.'],
      ['Do I need a RemakeLive Studio account?', "Use the demo without an account. Sign in or register to use RemakeLive Studio web. You can use the desktop app offline without signing in."],
    ),
  },
  es: {
    stage: {
      title: "Prueba RemakeLive Studio",
      text: "Sigue el cursor o conecta un canal de ejemplo. Inicia sesión para abrir tu propio espacio.",
    },
    level: 'Nivel {level}',
    levelNote: 'En este ejemplo se sube de nivel cada 25 puntos.',
    plugins: {
      title: 'Cartuchos para todo lo demás',
      text: 'Los plugins se instalan aparte y cada uno añade eventos o acciones a tus reglas. Elige uno para ver qué hace.',
      trust: 'Un plugin puede ejecutar código nativo. Instala solo los de autores en quienes confíes.',
      browse: 'Cómo se instalan',
      build: 'Crear tu primer plugin',
      cartridges: {
        hotkeys: {
          name: 'Hotkeys',
          does: 'Convierte atajos de teclado globales en eventos con los que pueden arrancar tus reglas.',
          needs: 'Solo en escritorio. Ejecuta código nativo: revisa su nivel de confianza antes de activarlo.',
        },
        minecraft: {
          name: 'Minecraft Server',
          does: 'Da objetos, hace aparecer criaturas, aplica efectos, cambia el clima y lanza comandos en tu servidor local.',
          needs: 'Necesita el mod CommandAPI y la dirección de tu servidor.',
        },
        peak: {
          name: 'PEAK',
          does: 'Hace aparecer objetos, criaturas y peligros en tu partida, y luego los limpia.',
          needs: 'Necesita BepInEx y PEAKapi. Abre el juego con ellos una vez y el plugin podrá conectarse solo.',
        },
        repo: {
          name: 'R.E.P.O.',
          does: 'Hace aparecer enemigos, objetos, valiosos y mejoras, y cura o revive a un jugador.',
          needs: 'Necesita REPOapi. Abre el juego con él una vez y el plugin podrá conectarse solo.',
        },
        sonora: {
          name: 'Sonora',
          does: 'Maneja tu reproductor Sonora: busca, pone en cola, reproduce, pausa y salta canciones.',
          needs: 'Necesita el reproductor abierto en la misma computadora.',
        },
        textintel: {
          name: 'Text Intelligence',
          does: 'Lee los comentarios y los nombres con un motor en tu computadora, antes de que entren tus filtros.',
          needs: 'Tú eliges qué lee. Añade sus notas y no toca el texto original.',
        },
        own: {
          name: 'El tuyo',
          does: 'Empieza con la plantilla de TypeScript. Un comando crea el manifiesto, una primera acción y la configuración de compilación.',
        },
      },
    },
    plate: {
      title: 'Dale la vuelta',
      text: 'Lo que toda máquina seria lleva escrito por detrás.',
      facts: facts(
        ['Funciona en', 'Windows y Linux de 64 bits (x86_64)'],
        ['Otros sistemas', 'Android: CLI nativa en Termux; sin instalador para macOS ni iPhone'],
        ['Se conecta con', 'Elige un proveedor en Conexiones; la configuración depende de la plataforma'],
        ['Cookie de sesión', "Solo en escritorio, si el proveedor la pide"],
        ['Tus datos', "Escritorio usa SQLite local. La web guarda reglas en tu cuenta."],
        ['Cuenta de Cloud', "Obligatoria en la web. Opcional en escritorio."],
        ['Habla', languages],
        ['Licencia', 'MIT, con el código en GitHub'],
      ),
    },
    recipes: {
      title: 'Recetas para tu directo',
      cards: recipes(
        ['Tu primera conexión', 'Escribe un usuario y mira llegar el chat.'],
        ['Leer el feed', 'Filtra, busca y abre cualquier evento para ver qué trajo.'],
        ['Tu primera regla', 'Una segura para empezar: solo escribe en el registro.'],
        ['Reglas para copiar', 'Comandos de chat, regalos a partir de cierto valor y esperas compartidas.'],
        ['Sonidos y voz', 'Toca tus propios audios y añade una voz con un plugin.'],
        ['Respalda tu trabajo', 'Llévate tus reglas y tus puntos antes de cambiar de computadora.'],
      ),
    },
    questions: questions(
      ['¿Necesito una cuenta de TikTok para probar la demo?', 'No. La demo usa eventos ficticios. Para una sesión real, conéctate a un LIVE que tengas permiso de usar.'],
      ['¿RemakeLive Studio me pide la contraseña de TikTok?', "No. RemakeLive Studio web conecta canales públicos de TikTok LIVE. Solo la app de escritorio permite usar una cookie de sesión."],
      ['¿Mi público tiene que instalar algo?', 'No. Siguen usando su plataforma como siempre. RemakeLive Studio recibe los eventos que expone el proveedor.'],
      ['¿Cómo muestro alertas en el directo?', "Añade la URL privada de Stage Alerts como fuente de navegador. Pruébala antes de emitir y mantén la URL en privado."],
      ['¿Dónde se guardan mis reglas y mis puntos?', "En escritorio, las reglas y los puntos se guardan en tu equipo. La web guarda las reglas en tu cuenta y reinicia los puntos de la sesión al desconectar."],
      ['¿Hay versión para Mac o para el móvil?', 'Los instaladores de escritorio son para Windows y Linux de 64 bits. Android tiene una CLI nativa mediante Termux, no una app de escritorio. No hay instalador para macOS ni iPhone.'],
      ['¿Necesito una cuenta de RemakeLive Studio?', "Puedes probar la demo sin cuenta. Para usar RemakeLive Studio web, inicia sesión o regístrate. En escritorio puedes trabajar sin iniciar sesión."],
    ),
  },
  pt: {
    stage: {
      title: "Experimente o RemakeLive Studio",
      text: "Siga o cursor ou conecte um canal de exemplo. Entre para abrir seu próprio espaço.",
    },
    level: 'Nível {level}',
    levelNote: 'Neste exemplo, o nível sobe a cada 25 pontos.',
    plugins: {
      title: 'Cartuchos para todo o resto',
      text: 'Os plugins são instalados à parte e cada um acrescenta eventos ou ações às suas regras. Escolha um para ver o que ele faz.',
      trust: 'Um plugin pode executar código nativo. Instale apenas os de autores em quem você confia.',
      browse: 'Como instalar',
      build: 'Criar seu primeiro plugin',
      cartridges: {
        hotkeys: {
          name: 'Hotkeys',
          does: 'Transforma atalhos de teclado globais em eventos que podem disparar suas regras.',
          needs: 'Só no desktop. Ele executa código nativo: confira o nível de confiança antes de ativar.',
        },
        minecraft: {
          name: 'Minecraft Server',
          does: 'Dá itens, faz surgir criaturas, aplica efeitos, muda o clima e executa comandos no seu servidor local.',
          needs: 'Precisa do mod CommandAPI e do endereço do seu servidor.',
        },
        peak: {
          name: 'PEAK',
          does: 'Faz surgir itens, criaturas e perigos na sua partida, e depois limpa tudo.',
          needs: 'Precisa do BepInEx e da PEAKapi. Abra o jogo com eles uma vez e o plugin poderá se conectar sozinho.',
        },
        repo: {
          name: 'R.E.P.O.',
          does: 'Faz surgir inimigos, itens, objetos de valor e melhorias, e cura ou revive um jogador.',
          needs: 'Precisa da REPOapi. Abra o jogo com ela uma vez e o plugin poderá se conectar sozinho.',
        },
        sonora: {
          name: 'Sonora',
          does: 'Controla o seu player Sonora: busca, põe na fila, toca, pausa e pula músicas.',
          needs: 'Precisa do player aberto no mesmo computador.',
        },
        textintel: {
          name: 'Text Intelligence',
          does: 'Lê os comentários e os nomes com um motor no seu computador, antes dos seus filtros.',
          needs: 'Você escolhe o que ele lê. Ele acrescenta anotações e não mexe no texto original.',
        },
        own: {
          name: 'O seu',
          does: 'Comece pelo modelo em TypeScript. Um comando cria o manifesto, uma primeira ação e a configuração de build.',
        },
      },
    },
    plate: {
      title: 'Vire a máquina',
      text: 'O que toda máquina séria traz escrito atrás.',
      facts: facts(
        ['Funciona em', 'Windows e Linux de 64 bits (x86_64)'],
        ['Outros sistemas', 'Android: CLI nativa no Termux; sem instalador para macOS ou iPhone'],
        ['Conecta com', 'Escolha um provedor em Conexões; a configuração depende da plataforma'],
        ['Cookie de sessão', "Apenas no computador, se o provedor pedir"],
        ['Seus dados', "SQLite local no computador. Regras na conta na web."],
        ['Conta Cloud', "Obrigatória na web. Opcional no computador."],
        ['Fala', languages],
        ['Licença', 'MIT, com o código no GitHub'],
      ),
    },
    recipes: {
      title: 'Receitas para a sua LIVE',
      cards: recipes(
        ['Sua primeira conexão', 'Digite um usuário e veja o chat chegar.'],
        ['Ler o feed', 'Filtre, busque e abra qualquer evento para ver o que ele trouxe.'],
        ['Sua primeira regra', 'Uma segura para começar: ela só escreve no registro.'],
        ['Regras para copiar', 'Comandos de chat, presentes a partir de certo valor e esperas compartilhadas.'],
        ['Sons e voz', 'Toque seus próprios áudios e acrescente uma voz com um plugin.'],
        ['Faça backup do trabalho', 'Leve suas regras e seus pontos antes de trocar de computador.'],
      ),
    },
    questions: questions(
      ['Preciso de uma conta no TikTok para testar?', 'Não. A demo usa eventos fictícios. Para uma sessão real, conecte-se a uma LIVE que você tem permissão para usar.'],
      ['O RemakeLive Studio pede a minha senha do TikTok?', "Não. O RemakeLive Studio web conecta canais públicos do TikTok LIVE. Só o aplicativo de computador aceita um cookie de sessão."],
      ['Meu público precisa instalar alguma coisa?', 'Não. As pessoas continuam usando sua plataforma normalmente. O RemakeLive Studio recebe os eventos oferecidos pelo provedor.'],
      ['Como mostro alertas na live?', "Adicione a URL privada do Stage Alerts como fonte de navegador. Teste antes da live e mantenha a URL em segredo."],
      ['Onde ficam minhas regras e meus pontos?', "No computador, regras e pontos ficam no dispositivo. Na web, as regras ficam na conta e os pontos da sessão são zerados ao desconectar."],
      ['Existe versão para Mac ou celular?', 'Os instaladores de desktop são para Windows e Linux de 64 bits. O Android tem uma CLI nativa via Termux, não um aplicativo de desktop. Não há instalador para macOS ou iPhone.'],
      ['Preciso de uma conta do RemakeLive Studio?', "A demo dispensa conta. Entre ou crie uma conta para usar o RemakeLive Studio web. No computador, o login é opcional."],
    ),
  },
  fr: {
    stage: {
      title: "Essayez RemakeLive Studio",
      text: "Suivez le curseur ou connectez une chaîne fictive. Connectez-vous pour ouvrir votre espace.",
    },
    level: 'Niveau {level}',
    levelNote: 'Dans cet exemple, on monte de niveau tous les 25 points.',
    plugins: {
      title: 'Des cartouches pour tout le reste',
      text: 'Les plugins s’installent à part et chacun ajoute des événements ou des actions à vos règles. Choisissez-en un pour voir ce qu’il fait.',
      trust: 'Un plugin peut exécuter du code natif. N’installez que ceux dont l’auteur vous inspire confiance.',
      browse: 'Comment les installer',
      build: 'Créer votre premier plugin',
      cartridges: {
        hotkeys: {
          name: 'Hotkeys',
          does: 'Transforme des raccourcis clavier globaux en événements qui peuvent lancer vos règles.',
          needs: 'Sur ordinateur uniquement. Il exécute du code natif : vérifiez son niveau de confiance avant de l’activer.',
        },
        minecraft: {
          name: 'Minecraft Server',
          does: 'Donne des objets, fait apparaître des créatures, applique des effets, change la météo et lance des commandes sur votre serveur local.',
          needs: 'Il faut le mod CommandAPI et l’adresse de votre serveur.',
        },
        peak: {
          name: 'PEAK',
          does: 'Fait apparaître des objets, des créatures et des dangers dans votre partie, puis les retire.',
          needs: 'Il faut BepInEx et PEAKapi. Ouvrez le jeu une fois avec eux et le plugin pourra se connecter tout seul.',
        },
        repo: {
          name: 'R.E.P.O.',
          does: 'Fait apparaître des ennemis, des objets, des trésors et des améliorations, et soigne ou ranime un joueur.',
          needs: 'Il faut REPOapi. Ouvrez le jeu une fois avec lui et le plugin pourra se connecter tout seul.',
        },
        sonora: {
          name: 'Sonora',
          does: 'Pilote votre lecteur Sonora : chercher, mettre en file, lire, mettre en pause et passer les morceaux.',
          needs: 'Il faut que le lecteur soit ouvert sur le même ordinateur.',
        },
        textintel: {
          name: 'Text Intelligence',
          does: 'Lit les commentaires et les noms avec un moteur sur votre ordinateur, avant vos filtres.',
          needs: 'Vous choisissez ce qu’il lit. Il ajoute ses notes sans toucher au texte d’origine.',
        },
        own: {
          name: 'Le vôtre',
          does: 'Partez du modèle TypeScript. Une commande crée le manifeste, une première action et la configuration de compilation.',
        },
      },
    },
    plate: {
      title: 'Retournez-la',
      text: 'Ce que toute machine sérieuse porte écrit au dos.',
      facts: facts(
        ['Fonctionne sur', 'Windows et Linux 64 bits (x86_64)'],
        ['Autres systèmes', 'Android : CLI native avec Termux ; pas d’installateur macOS ou iPhone'],
        ['Se connecte avec', 'Choisissez un fournisseur dans Connexions ; la configuration dépend de la plateforme'],
        ['Cookie de session', "Sur ordinateur uniquement, si le fournisseur le demande"],
        ['Vos données', "SQLite local sur ordinateur. Règles dans le compte sur le web."],
        ['Compte Cloud', "Obligatoire sur le web. Facultatif sur ordinateur."],
        ['Parle', languages],
        ['Licence', 'MIT, avec le code sur GitHub'],
      ),
    },
    recipes: {
      title: 'Des recettes pour votre direct',
      cards: recipes(
        ['Votre première connexion', 'Saisissez un nom d’utilisateur et regardez le chat arriver.'],
        ['Lire le flux', 'Filtrez, cherchez et ouvrez un événement pour voir ce qu’il contient.'],
        ['Votre première règle', 'Sans risque pour commencer : elle écrit seulement dans le journal.'],
        ['Des règles à copier', 'Commandes de chat, cadeaux à partir d’une certaine valeur et délais partagés.'],
        ['Sons et voix', 'Jouez vos propres fichiers et ajoutez une voix avec un plugin.'],
        ['Sauvegardez votre travail', 'Emportez vos règles et vos points avant de changer d’ordinateur.'],
      ),
    },
    questions: questions(
      ['Faut-il un compte TikTok pour la démo ?', 'Non. La démo utilise des événements fictifs. Pour une session réelle, connectez-vous à un LIVE que vous avez le droit d’utiliser.'],
      ['RemakeLive Studio demande-t-il mon mot de passe TikTok ?', "Non. RemakeLive Studio web se connecte aux chaînes publiques TikTok LIVE. Seule la version de bureau accepte un cookie de session."],
      ['Mon public doit-il installer quelque chose ?', 'Non. Il utilise sa plateforme comme d’habitude. RemakeLive Studio reçoit les événements exposés par le fournisseur.'],
      ['Comment afficher les alertes en direct ?', "Ajoutez l’URL privée de Stage Alerts comme source navigateur. Testez-la avant le direct et gardez-la secrète."],
      ['Où sont conservés mes règles et mes points ?', "Sur ordinateur, les règles et les points restent en local. Sur le web, les règles sont enregistrées dans votre compte et les points de session sont remis à zéro à la déconnexion."],
      ['Existe-t-il une version pour Mac ou mobile ?', 'Les installateurs de bureau sont pour Windows et Linux 64 bits. Android dispose d’une CLI native avec Termux, pas d’application de bureau. Il n’y a pas d’installateur macOS ou iPhone.'],
      ['Faut-il un compte RemakeLive Studio ?', "La démo est accessible sans compte. Connectez-vous ou créez un compte pour RemakeLive Studio web. Sur ordinateur, la connexion reste facultative."],
    ),
  },
  zh: {
    stage: {
      title: "体验 RemakeLive Studio",
      text: "跟随光标或连接示例频道。登录后即可打开自己的工作区。",
    },
    level: '等级 {level}',
    levelNote: '此示例中每 25 积分升一级。',
    plugins: {
      title: '其余的，交给卡带',
      text: '插件需要单独安装，每个都会为你的规则增加事件或动作。选一个看看它能做什么。',
      trust: '插件可以运行原生代码。请只安装你信任的作者的插件。',
      browse: '如何安装',
      build: '编写你的第一个插件',
      cartridges: {
        hotkeys: {
          name: 'Hotkeys',
          does: '把全局键盘快捷键变成可以触发规则的事件。',
          needs: '仅限桌面版。它会运行原生代码，启用前请查看其信任级别。',
        },
        minecraft: {
          name: 'Minecraft Server',
          does: '在你的本地服务器上给予物品、生成生物、施加效果、改变天气并运行命令。',
          needs: '需要 CommandAPI 模组和你的服务器地址。',
        },
        peak: {
          name: 'PEAK',
          does: '在你的游戏里生成物品、生物和危险，之后再清除。',
          needs: '需要 BepInEx 和 PEAKapi。带着它们启动一次游戏，插件就能自动连接。',
        },
        repo: {
          name: 'R.E.P.O.',
          does: '生成敌人、物品、贵重物品和升级，也能治疗或复活玩家。',
          needs: '需要 REPOapi。带着它启动一次游戏，插件就能自动连接。',
        },
        sonora: {
          name: 'Sonora',
          does: '控制你的 Sonora 播放器：搜索、加入队列、播放、暂停和切歌。',
          needs: '需要在同一台电脑上打开播放器。',
        },
        textintel: {
          name: 'Text Intelligence',
          does: '在过滤条件运行之前，用你电脑上的引擎读取评论和观众名称。',
          needs: '读取哪些内容由你选择。它只添加注释，不改动原文。',
        },
        own: {
          name: '你的插件',
          does: '从 TypeScript 模板开始。一条命令就会生成清单、第一个动作和构建配置。',
        },
      },
    },
    plate: {
      title: '翻到背面看看',
      text: '一台正经机器的背面总会写清楚这些。',
      facts: facts(
        ['运行于', '64 位 Windows 和 Linux（x86_64）'],
        ['其他系统', 'Android：Termux 原生命令行；无 macOS 或 iPhone 安装包'],
        ['连接方式', '在连接中选择提供方；设置取决于平台'],
        ['会话 Cookie', "仅当提供方要求时在桌面端使用"],
        ['你的数据', "桌面版使用本地 SQLite，网页版将规则保存在账号中。"],
        ['Cloud 账号', "网页版必须登录，桌面版可选。"],
        ['支持语言', languages],
        ['许可证', 'MIT，源代码在 GitHub'],
      ),
    },
    recipes: {
      title: '直播食谱',
      cards: recipes(
        ['第一次连接', '输入用户名，看着聊天涌进来。'],
        ['阅读事件流', '筛选、搜索，打开任意事件查看内容。'],
        ['第一条规则', '从安全的开始：它只写入日志。'],
        ['值得照抄的规则', '聊天命令、礼物门槛和共享冷却。'],
        ['声音与语音', '播放你自己的音频，再用插件加上语音。'],
        ['备份你的工作', '换电脑之前，把规则和积分带走。'],
      ),
    },
    questions: questions(
      ['演示需要 TikTok 账号吗？', '不需要。演示使用虚构事件。实际使用时，请连接你获准使用的直播。'],
      ['RemakeLive Studio 会要我的 TikTok 密码吗？', "不会。RemakeLive Studio 网页版连接公开的 TikTok LIVE 频道。只有桌面版支持会话 Cookie。"],
      ['观众需要安装什么吗？', '不需要。他们照常使用直播平台，RemakeLive Studio 接收提供方开放的事件。'],
      ['如何在直播中显示提醒？', "将 Stage Alerts 的私密网址添加为浏览器源。请在开播前测试，切勿分享网址。"],
      ['我的规则和积分存在哪里？', "桌面版在本地保存规则和积分。网页版将规则保存在账号中，断开连接会重置本场积分。"],
      ['有 Mac 或手机版吗？', '桌面安装包适用于 64 位 Windows 和 Linux。Android 可通过 Termux 使用原生命令行，而非桌面应用。没有 macOS 或 iPhone 安装包。'],
      ['需要 RemakeLive Studio 账号吗？', "演示无需账号。使用 RemakeLive Studio 网页版请登录或注册，桌面版可以免登录使用。"],
    ),
  },
  ja: {
    stage: {
      title: "RemakeLive Studio を試す",
      text: "カーソルに従うか、サンプルのチャンネルに接続します。ログインすると自分のワークスペースが開きます。",
    },
    level: 'レベル {level}',
    levelNote: 'この例では 25 ポイントごとにレベルが上がります。',
    plugins: {
      title: 'ほかのことは、カートリッジで',
      text: 'プラグインは別にインストールします。それぞれがルールにイベントやアクションを追加します。選んで、できることを見てみましょう。',
      trust: 'プラグインはネイティブコードを実行できます。信頼できる作者のものだけをインストールしてください。',
      browse: 'インストール方法',
      build: '最初のプラグインを作る',
      cartridges: {
        hotkeys: {
          name: 'Hotkeys',
          does: 'グローバルなキーボードショートカットを、ルールのきっかけになるイベントに変えます。',
          needs: 'デスクトップ版のみ。ネイティブコードを実行するため、有効にする前に信頼レベルを確認してください。',
        },
        minecraft: {
          name: 'Minecraft Server',
          does: 'ローカルサーバーで、アイテムを渡す、モブを出す、効果を付ける、天気を変える、コマンドを実行する、といった操作ができます。',
          needs: 'CommandAPI MOD と、サーバーのアドレスが必要です。',
        },
        peak: {
          name: 'PEAK',
          does: 'プレイ中にアイテム、生き物、危険を出現させ、あとで片付けます。',
          needs: 'BepInEx と PEAKapi が必要です。一度入れてゲームを起動すると、プラグインが自動で接続できます。',
        },
        repo: {
          name: 'R.E.P.O.',
          does: '敵、アイテム、貴重品、アップグレードを出現させ、プレイヤーの回復や蘇生もできます。',
          needs: 'REPOapi が必要です。一度入れてゲームを起動すると、プラグインが自動で接続できます。',
        },
        sonora: {
          name: 'Sonora',
          does: 'Sonora プレーヤーを操作します。検索、キューへの追加、再生、一時停止、曲送りができます。',
          needs: '同じパソコンでプレーヤーを開いておく必要があります。',
        },
        textintel: {
          name: 'Text Intelligence',
          does: 'フィルターの前に、パソコン上のエンジンでコメントと視聴者名を読み取ります。',
          needs: '何を読み取るかは自分で選べます。注釈を加えるだけで、元のテキストは変えません。',
        },
        own: {
          name: '自作',
          does: 'TypeScript のテンプレートから始めます。コマンド 1 つで、マニフェスト、最初のアクション、ビルド設定ができあがります。',
        },
      },
    },
    plate: {
      title: '裏返してみましょう',
      text: 'きちんとした機械なら、裏に必ず書いてあることです。',
      facts: facts(
        ['動作環境', '64 ビット版の Windows と Linux（x86_64）'],
        ['その他の環境', 'Android：Termux のネイティブ CLI。macOS・iPhone 用インストーラーなし'],
        ['接続に使うもの', '接続でプロバイダーを選択。設定はプラットフォームによって異なります'],
        ['セッション Cookie', "デスクトップ版で必要な場合のみ"],
        ['データの保存先', "デスクトップ版はローカル SQLite、ウェブ版はルールをアカウントに保存"],
        ['Cloud アカウント', "ウェブ版は必須、デスクトップ版は任意"],
        ['表示言語', languages],
        ['ライセンス', 'MIT。ソースコードは GitHub'],
      ),
    },
    recipes: {
      title: '配信のレシピ',
      cards: recipes(
        ['最初の接続', 'ユーザー名を入力して、チャットが届くのを見てみましょう。'],
        ['フィードを読む', '絞り込み、検索し、イベントを開いて中身を確かめます。'],
        ['最初のルール', '安全なものから。ログに書き込むだけです。'],
        ['まねしたいルール', 'チャットコマンド、ギフトの下限、共有クールダウン。'],
        ['効果音と読み上げ', '自分の音声を鳴らし、プラグインで声も加えます。'],
        ['作業をバックアップ', 'パソコンを替える前に、ルールとポイントを持ち出しましょう。'],
      ),
    },
    questions: questions(
      ['デモに TikTok アカウントは必要ですか？', '不要です。デモは架空のイベントを使います。実際の配信では、利用許可のある LIVE に接続してください。'],
      ['TikTok のパスワードを聞かれますか？', "いいえ。ウェブ版では公開中の TikTok LIVE に接続します。セッション Cookie はデスクトップ版でのみ使えます。"],
      ['視聴者は何かインストールする必要がありますか？', 'いいえ。いつもどおり配信プラットフォームを使うだけです。RemakeLive Studio はプロバイダーが提供するイベントを受信します。'],
      ['配信に通知を表示するには？', "Stage Alerts の非公開 URL をブラウザソースとして追加します。配信前にテストし、URL は共有しないでください。"],
      ['ルールやポイントはどこに保存されますか？', "デスクトップ版では端末内に保存します。ウェブ版ではルールをアカウントに保存し、接続を切ると配信のポイントはリセットされます。"],
      ['Mac 版やスマホ版はありますか？', 'デスクトップ用インストーラーは 64 ビット版の Windows と Linux 向けです。Android では Termux のネイティブ CLI が利用でき、デスクトップアプリではありません。macOS・iPhone 用インストーラーはありません。'],
      ['RemakeLive Studio のアカウントは必要ですか？', "デモはアカウント不要です。ウェブ版はログインまたは登録が必要です。デスクトップ版ではログインは任意です。"],
    ),
  },
};
