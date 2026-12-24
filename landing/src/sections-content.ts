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
      title: 'That was a toy. This is TikTools.',
      text: 'The desktop interface, in your browser and with made-up events. Go ahead and press things.',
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
        ['Session cookie', 'Off. Only if TikTok asks for it, and kept in memory'],
        ['Your data', 'On your computer, in a SQLite database'],
        ['Cloud account', 'Optional'],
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
      ['Does TikTools ask for my TikTok password?', 'No. You type the username of the LIVE and that is it. The session cookie is off; if TikTok asks for it on a particular LIVE, you paste it yourself and it stays in memory.'],
      ['Do my viewers have to install anything?', 'No. They keep using their streaming platform as usual. TikTools receives the events exposed by the provider.'],
      ['What does OBS need?', 'A browser source with the address of the overlay. This part is experimental: you need the Event Gateway plugin and an overlay that is already published. Keep that address private.'],
      ['Where are my rules and points kept?', 'On your computer, in a SQLite database. To back them up, close TikTools and copy its data folder. Sounds are kept as paths to your files, so copy those separately.'],
      ['Is there a version for Mac or phones?', 'The desktop installers are for 64-bit Windows and Linux. Android has a native CLI through Termux, not a desktop app. There is no macOS or iPhone installer.'],
      ['Do I need a TikTools account?', 'Not to use it on your computer. The Cloud account is optional: some catalog and collaboration features need it.'],
    ),
  },
  es: {
    stage: {
      title: 'Eso era un juguete. Esto es TikTools.',
      text: 'La interfaz de escritorio, en tu navegador y con eventos inventados. Toca lo que quieras.',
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
        ['Cookie de sesión', 'Apagada. Solo si TikTok la pide, y se queda en memoria'],
        ['Tus datos', 'En tu computadora, en una base SQLite'],
        ['Cuenta de Cloud', 'Opcional'],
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
      ['¿TikTools me pide la contraseña de TikTok?', 'No. Escribes el usuario del LIVE y ya está. La cookie de sesión viene apagada; si TikTok la pide en un directo concreto, la pegas tú y se queda en memoria.'],
      ['¿Mi público tiene que instalar algo?', 'No. Siguen usando su plataforma como siempre. TikTools recibe los eventos que expone el proveedor.'],
      ['¿Qué necesita OBS?', 'Una fuente de navegador con la dirección del overlay. Esta parte es experimental: necesitas el plugin Event Gateway y un overlay ya publicado. No compartas esa dirección.'],
      ['¿Dónde se guardan mis reglas y mis puntos?', 'En tu computadora, en una base de datos SQLite. Para respaldarlos, cierra TikTools y copia su carpeta de datos. Los sonidos se guardan como rutas a tus archivos, así que cópialos aparte.'],
      ['¿Hay versión para Mac o para el móvil?', 'Los instaladores de escritorio son para Windows y Linux de 64 bits. Android tiene una CLI nativa mediante Termux, no una app de escritorio. No hay instalador para macOS ni iPhone.'],
      ['¿Necesito una cuenta de TikTools?', 'No para usarlo en tu computadora. La cuenta de Cloud es opcional: la piden algunas funciones del catálogo y de colaboración.'],
    ),
  },
  pt: {
    stage: {
      title: 'Aquilo era um brinquedo. Isto é o TikTools.',
      text: 'A interface de desktop, no seu navegador e com eventos inventados. Pode mexer à vontade.',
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
        ['Cookie de sessão', 'Desligado. Só se o TikTok pedir, e fica na memória'],
        ['Seus dados', 'No seu computador, em um banco SQLite'],
        ['Conta Cloud', 'Opcional'],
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
      ['O TikTools pede a minha senha do TikTok?', 'Não. Você digita o usuário da LIVE e pronto. O cookie de sessão vem desligado; se o TikTok pedir em alguma LIVE, você mesmo o cola e ele fica na memória.'],
      ['Meu público precisa instalar alguma coisa?', 'Não. As pessoas continuam usando sua plataforma normalmente. O TikTools recebe os eventos oferecidos pelo provedor.'],
      ['Do que o OBS precisa?', 'De uma fonte de navegador com o endereço do overlay. Esta parte é experimental: você precisa do plugin Event Gateway e de um overlay já publicado. Não compartilhe esse endereço.'],
      ['Onde ficam minhas regras e meus pontos?', 'No seu computador, em um banco de dados SQLite. Para fazer backup, feche o TikTools e copie a pasta de dados. Os sons são guardados como caminhos para os seus arquivos, então copie-os à parte.'],
      ['Existe versão para Mac ou celular?', 'Os instaladores de desktop são para Windows e Linux de 64 bits. O Android tem uma CLI nativa via Termux, não um aplicativo de desktop. Não há instalador para macOS ou iPhone.'],
      ['Preciso de uma conta do TikTools?', 'Não para usar no seu computador. A conta Cloud é opcional: algumas funções do catálogo e de colaboração precisam dela.'],
    ),
  },
  fr: {
    stage: {
      title: 'C’était un jouet. Voici TikTools.',
      text: 'L’interface de bureau, dans votre navigateur et avec des événements inventés. Touchez à tout.',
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
        ['Cookie de session', 'Désactivé. Seulement si TikTok le demande, et gardé en mémoire'],
        ['Vos données', 'Sur votre ordinateur, dans une base SQLite'],
        ['Compte Cloud', 'Facultatif'],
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
      ['TikTools demande-t-il mon mot de passe TikTok ?', 'Non. Vous saisissez le nom d’utilisateur du LIVE, c’est tout. Le cookie de session est désactivé ; si TikTok le demande pour un LIVE précis, vous le collez vous-même et il reste en mémoire.'],
      ['Mon public doit-il installer quelque chose ?', 'Non. Il utilise sa plateforme comme d’habitude. TikTools reçoit les événements exposés par le fournisseur.'],
      ['De quoi OBS a-t-il besoin ?', 'D’une source navigateur avec l’adresse de l’overlay. Cette partie est expérimentale : il faut le plugin Event Gateway et un overlay déjà publié. Gardez cette adresse pour vous.'],
      ['Où sont conservés mes règles et mes points ?', 'Sur votre ordinateur, dans une base de données SQLite. Pour les sauvegarder, fermez TikTools et copiez son dossier de données. Les sons sont enregistrés comme des chemins vers vos fichiers : copiez-les à part.'],
      ['Existe-t-il une version pour Mac ou mobile ?', 'Les installateurs de bureau sont pour Windows et Linux 64 bits. Android dispose d’une CLI native avec Termux, pas d’application de bureau. Il n’y a pas d’installateur macOS ou iPhone.'],
      ['Faut-il un compte TikTools ?', 'Pas pour l’utiliser sur votre ordinateur. Le compte Cloud est facultatif : certaines fonctions du catalogue et de collaboration en ont besoin.'],
    ),
  },
  zh: {
    stage: {
      title: '刚才那是玩具，这才是 TikTools。',
      text: '桌面界面直接在浏览器里运行，事件都是虚构的，随便点。',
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
        ['会话 Cookie', '默认关闭。仅在 TikTok 要求时使用，只保存在内存中'],
        ['你的数据', '保存在你电脑上的 SQLite 数据库'],
        ['Cloud 账号', '可选'],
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
      ['TikTools 会要我的 TikTok 密码吗？', '不会。输入直播的用户名就行。会话 Cookie 默认关闭；如果某场直播 TikTok 要求提供，由你自己粘贴，并且只保存在内存中。'],
      ['观众需要安装什么吗？', '不需要。他们照常使用直播平台，TikTools 接收提供方开放的事件。'],
      ['使用 OBS 需要什么？', '一个填入叠加层网址的浏览器源。这部分仍是实验性的：需要 Event Gateway 插件和已经发布的叠加层。请勿公开该网址。'],
      ['我的规则和积分存在哪里？', '存在你电脑上的 SQLite 数据库中。要备份时，先关闭 TikTools，再复制它的数据文件夹。声音以文件路径的形式保存，请另外复制这些文件。'],
      ['有 Mac 或手机版吗？', '桌面安装包适用于 64 位 Windows 和 Linux。Android 可通过 Termux 使用原生命令行，而非桌面应用。没有 macOS 或 iPhone 安装包。'],
      ['需要 TikTools 账号吗？', '在自己电脑上使用不需要。Cloud 账号是可选的，部分目录和协作功能会用到。'],
    ),
  },
  ja: {
    stage: {
      title: 'さっきのはおもちゃ。これが TikTools です。',
      text: 'デスクトップ版の画面がブラウザで動きます。イベントは架空のものなので、自由に触ってみてください。',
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
        ['セッション Cookie', '通常はオフ。TikTok が求めたときだけ使い、メモリにのみ保持'],
        ['データの保存先', 'パソコン上の SQLite データベース'],
        ['Cloud アカウント', '任意'],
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
      ['TikTok のパスワードを聞かれますか？', 'いいえ。LIVE のユーザー名を入力するだけです。セッション Cookie は通常オフで、特定の LIVE で TikTok が求めた場合だけ、自分で貼り付けます。メモリにのみ保持されます。'],
      ['視聴者は何かインストールする必要がありますか？', 'いいえ。いつもどおり配信プラットフォームを使うだけです。TikTools はプロバイダーが提供するイベントを受信します。'],
      ['OBS には何が必要ですか？', 'オーバーレイのアドレスを入れたブラウザソースです。この機能は実験的で、Event Gateway プラグインと公開済みのオーバーレイが必要です。アドレスは他人に教えないでください。'],
      ['ルールやポイントはどこに保存されますか？', 'パソコン上の SQLite データベースです。バックアップするときは、TikTools を終了してからデータフォルダーをコピーします。音声はファイルの場所だけを記録するので、ファイル自体は別にコピーしてください。'],
      ['Mac 版やスマホ版はありますか？', 'デスクトップ用インストーラーは 64 ビット版の Windows と Linux 向けです。Android では Termux のネイティブ CLI が利用でき、デスクトップアプリではありません。macOS・iPhone 用インストーラーはありません。'],
      ['TikTools のアカウントは必要ですか？', '自分のパソコンで使うだけなら不要です。Cloud アカウントは任意で、カタログや共同作業の一部の機能で必要になります。'],
    ),
  },
};
