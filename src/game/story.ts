import { careerStageOf, projectsOf } from "./state";
import type { GameState, StoryBeatId, TraitId } from "./types";

/**
 * Story Beats (v1.35): the people arc.
 *
 * The design doc's story spine — Bev the mentor, Brent of
 * QuickHang, Dana the superintendent, Gord the yard rep, and the
 * founding fathers — has been running underneath the systems
 * since v1.4: opinions, ledgers, favours that follow the person.
 * What it never had was scenes. Nine authored beats now land at
 * the career's real thresholds — registration, the first hire,
 * the first failed inspection, the first family housed, the
 * reputation summits, the torch, the magnate recognition, and
 * the morning after a retirement — each a short moment with the
 * right person and two or three ways to answer it.
 *
 * Two kinds, flagged per beat: "character" beats have no wrong
 * answer (the choice says who you are; the consequence is
 * regard and memory), "consequence" beats trade small bounded
 * things against each other (cash against standing, time
 * against word of mouth). Nothing here is ever comic about
 * safety, and Act I stays calm — no foreshadowing, ever.
 *
 * Mechanics, deliberately gentle: beats latch on the day roll
 * (deterministic, no RNG), queue oldest-first, and present one
 * at a time on the Site tab in the pendingChoice pattern — but
 * in their own queue, so a story moment never clobbers an
 * integrity decision and never blocks offline catch-up. A beat
 * can be dismissed; the default outcome is stated on the card
 * and applied exactly as if chosen. Beats never repeat within
 * a career. A pre-v1.35 save latches every already-passed
 * threshold as seen on its first day roll — the veteran's
 * registration morning is not replayed for a choice.
 *
 * Consequences are bounded by construction: opinion ±2–6,
 * word of mouth ±3, cash within a few hundred, legacy +1–3,
 * crew loyalty +2–3, a trait signal nudge. The bot run in
 * docs/balance.md auto-dismisses every beat and measures the
 * drift against v1.34.
 */

export interface StoryEffect {
  /** [personId, delta, ledger reason] — regard, remembered. */
  opinion?: [string, number, string][];
  /** Word of mouth delta, clamped 0–100. */
  wom?: number;
  /** Cash delta (negative spends; never gated — a beat is not a bill). */
  cash?: number;
  /** Legacy score delta. */
  legacy?: number;
  /** Loyalty delta for every non-player worker, clamped 0–100. */
  loyalty?: number;
  /** Character signal nudge while a trait is still developing. */
  signal?: [TraitId, number];
}

export interface StoryOption {
  id: string;
  label: string;
  labelFr: string;
  /** What happens, in the person's voice where it fits. Shown as
   * the answer's message and written to the site log. */
  outcome: string;
  outcomeFr: string;
  effect: StoryEffect;
}

export interface StoryBeatDef {
  id: StoryBeatId;
  /** Person id from PERSON_INFO — portrait and ledger. */
  person: string;
  title: string;
  titleFr: string;
  body: string;
  bodyFr: string;
  /** "character": no wrong answer. "consequence": a real trade. */
  kind: "character" | "consequence";
  options: StoryOption[];
  /** Applied on dismissal; stated on the card. */
  defaultOption: string;
  triggered: (state: GameState) => boolean;
}

export const STORY_BEATS: StoryBeatDef[] = [
  {
    id: "registration",
    person: "bev",
    title: "The papers are signed",
    titleFr: "Les papiers sont signés",
    body: "Bev finds you outside the registry office, your new business number still warm from the printer. Thirty years a taper, and she reads the certificate like a finish level. \"Owner,\" she says. \"Now the cheques you wait on are yours, and so are the ones you write. First rule?\"",
    bodyFr: "Bev vous trouve devant le bureau d'enregistrement, votre nouveau numéro d'entreprise encore chaud de l'imprimante. Trente ans de tirage de joints, et elle lit le certificat comme un niveau de fini. « Propriétaire, dit-elle. Maintenant, les chèques que tu attends sont à toi, et ceux que tu signes aussi. Première règle? »",
    kind: "character",
    options: [
      {
        id: "thank",
        label: "“Pay the crew before I pay myself.”",
        labelFr: "« Payer l'équipe avant de me payer. »",
        outcome: "Bev nods once, the way she nods at a clean corner. \"Then you'll do.\" She walks back to her truck whistling, which for Bev is a standing ovation.",
        outcomeFr: "Bev hoche la tête une fois, comme devant un coin propre. « Alors ça va aller. » Elle repart vers son camion en sifflant, ce qui, chez Bev, vaut une ovation debout.",
        effect: { opinion: [["bev", 4, "Registered the business — crew paid first"]], signal: ["passionate", 2] },
      },
      {
        id: "ask",
        label: "“You tell me. What breaks new owners?”",
        labelFr: "« Dis-le-moi. Qu'est-ce qui brise les nouveaux propriétaires? »",
        outcome: "\"Cash flow and pride, in that order.\" She taps your certificate. \"Ask for help before you're desperate and you'll never have to beg for it.\" Advice you'll bill against for years.",
        outcomeFr: "« La trésorerie et l'orgueil, dans cet ordre. » Elle tape sur votre certificat. « Demande de l'aide avant d'être désespéré, et tu n'auras jamais à la mendier. » Un conseil qui vaudra de l'argent pendant des années.",
        effect: { opinion: [["bev", 3, "Registered the business — asked, and listened"]], signal: ["skillOriented", 2] },
      },
      {
        id: "joke",
        label: "“First rule: bigger truck.”",
        labelFr: "« Première règle : un plus gros camion. »",
        outcome: "Bev laughs despite herself. \"There's the owner talking.\" Word of the new outfit travels the yards by Friday — a name, a number, and a reputation for having a pulse.",
        outcomeFr: "Bev rit malgré elle. « Voilà le propriétaire qui parle. » La nouvelle circule dans les cours à bois avant vendredi — un nom, un numéro, et la réputation d'avoir du pouls.",
        effect: { opinion: [["bev", 2, "Registered the business — made her laugh"]], wom: 2 },
      },
    ],
    defaultOption: "thank",
    triggered: (s) => careerStageOf(s) === "owner",
  },
  {
    id: "firstHire",
    person: "bev",
    title: "Somebody's first day",
    titleFr: "Le premier jour de quelqu'un",
    body: "Your first hire stands in the yard with a new belt and old boots, trying to look like they've done this before. Bev, passing with coffee, slows down. \"Everyone remembers their first boss,\" she says, not quite to you. \"Mostly for how the first week felt.\"",
    bodyFr: "Votre première embauche se tient dans la cour, ceinture neuve et bottes usées, à essayer d'avoir l'air d'avoir déjà fait ça. Bev, qui passe avec un café, ralentit. « Tout le monde se souvient de son premier patron, dit-elle, pas tout à fait à vous. Surtout de comment la première semaine s'est passée. »",
    kind: "consequence",
    options: [
      {
        id: "teach",
        label: "Walk the site together — teach the week, not just the task",
        labelFr: "Faire le tour du chantier ensemble — enseigner la semaine, pas juste la tâche",
        outcome: "It costs you an hour you'll feel at invoice time, and buys something invoices don't show: a hand who asks questions early, while they're still cheap. Bev hears about it, of course. Bev hears everything.",
        outcomeFr: "Ça vous coûte une heure que vous sentirez à la facturation, et ça achète ce que les factures ne montrent pas : une main qui pose ses questions tôt, pendant qu'elles coûtent encore peu. Bev l'apprend, bien sûr. Bev apprend tout.",
        effect: { opinion: [["bev", 4, "Taught the first hire properly"]], loyalty: 2, signal: ["passionate", 2] },
      },
      {
        id: "business",
        label: "Hand over the task list — we're a business now",
        labelFr: "Remettre la liste de tâches — on est une entreprise, maintenant",
        outcome: "Clean, quick, professional. The work gets done and the day stays on schedule. The new hand works fine and says little, the way people do when they're still deciding whether to stay.",
        outcomeFr: "Net, rapide, professionnel. Le travail se fait et la journée reste à l'horaire. La nouvelle main travaille bien et parle peu, comme les gens qui décident encore s'ils restent.",
        effect: { cash: 150, signal: ["moneyMotivated", 2] },
      },
    ],
    defaultOption: "teach",
    triggered: (s) => s.workers.some((w) => !w.isPlayer),
  },
  {
    id: "firstFailedInspection",
    person: "dana",
    title: "The red tag",
    titleFr: "L'étiquette rouge",
    body: "Dana walks the failed inspection with you, deficiency list in hand, boots loud on the subfloor. She's the superintendent; the tag is hers to defend and yours to fix. \"Everybody fails one,\" she says. \"What I remember is the next phone call. This is that call, so make it good.\"",
    bodyFr: "Dana parcourt l'inspection échouée avec vous, liste de déficiences en main, bottes bruyantes sur le sous-plancher. C'est elle la surintendante; l'étiquette est à elle de défendre et à vous de corriger. « Tout le monde en échoue une, dit-elle. Ce que je retiens, c'est l'appel suivant. C'est cet appel-ci, alors fais-le bien. »",
    kind: "consequence",
    options: [
      {
        id: "own",
        label: "“Ours. We fix every line, then we re-book.”",
        labelFr: "« C'est à nous. On corrige chaque ligne, puis on re-réserve. »",
        outcome: "Dana marks something on her clipboard that isn't a deficiency. \"That's the answer that gets you the next job,\" she says. \"The fix was always going to happen. Owning it was the test.\"",
        outcomeFr: "Dana note quelque chose sur son bloc-notes qui n'est pas une déficience. « C'est la réponse qui te donne le prochain contrat, dit-elle. La correction allait se faire de toute façon. L'assumer, c'était le test. »",
        effect: { opinion: [["dana", 4, "Owned the first failed inspection"]], legacy: 1, signal: ["safetyMinded", 2] },
      },
      {
        id: "drawings",
        label: "“The drawings were ambiguous — half of this is on them.”",
        labelFr: "« Les plans étaient ambigus — la moitié de ça, c'est sur eux. »",
        outcome: "You're not entirely wrong, and there's a change-order conversation worth a few hundred dollars in it. Dana listens, nods at the right places, and files you under a heading you won't see until bid day.",
        outcomeFr: "Vous n'avez pas entièrement tort, et il y a une conversation d'ordre de changement qui vaut quelques centaines de dollars là-dedans. Dana écoute, hoche la tête aux bons endroits, et vous classe sous un titre que vous ne verrez qu'au jour des soumissions.",
        effect: { opinion: [["dana", -3, "Argued the drawings on a failed inspection"]], cash: 250, signal: ["bullHeaded", 2] },
      },
    ],
    defaultOption: "own",
    triggered: (s) =>
      projectsOf(s).some((p) => (p.inspectionsFailed ?? 0) >= 1) ||
      (s.subdivision?.lots ?? []).some((lot) => lot.log.some((e) => e.fault)),
  },
  {
    id: "firstHouseOccupied",
    person: "venn",
    title: "Keys in the door",
    titleFr: "La clé dans la porte",
    body: "The first family you've housed is carrying boxes through a door you framed, on a street that was a field when you found it. Marta Venn watches from the sidewalk with her ledger under one arm. \"A town is just houses people chose,\" she says. \"Today somebody chose yours.\"",
    bodyFr: "La première famille que vous avez logée transporte des boîtes par une porte que vous avez charpentée, sur une rue qui était un champ quand vous l'avez trouvée. Marta Venn regarde depuis le trottoir, son registre sous le bras. « Un village, c'est juste des maisons que les gens ont choisies, dit-elle. Aujourd'hui, quelqu'un a choisi la tienne. »",
    kind: "character",
    options: [
      {
        id: "attend",
        label: "Be there for the key handover",
        labelFr: "Être là pour la remise des clés",
        outcome: "You show them the shut-off valve, the panel, the squeak that isn't a defect. They'll tell the street you came. In a young town, that story is worth more than the sign you never put up.",
        outcomeFr: "Vous leur montrez la valve d'arrêt, le panneau, le grincement qui n'est pas un défaut. Ils raconteront à la rue que vous êtes venu. Dans un jeune village, cette histoire vaut plus que l'enseigne que vous n'avez jamais posée.",
        effect: { opinion: [["venn", 3, "Stood at the door for the first family"]], wom: 3 },
      },
      {
        id: "flowers",
        label: "Send the crew with flowers and the warranty card",
        labelFr: "Envoyer l'équipe avec des fleurs et la carte de garantie",
        outcome: "The crew that built it hands over the keys, which is its own kind of signature. It costs a little money and pays the hands back in pride — the currency that keeps good people.",
        outcomeFr: "L'équipe qui l'a bâtie remet les clés, ce qui est une signature en soi. Ça coûte un peu d'argent et ça rembourse les mains en fierté — la monnaie qui garde les bonnes gens.",
        effect: { cash: -75, wom: 2, loyalty: 2 },
      },
      {
        id: "quiet",
        label: "Let the house speak for itself",
        labelFr: "Laisser la maison parler d'elle-même",
        outcome: "No ceremony. The family moves in, the street gains a porch light, and Venn writes the occupancy in her ledger in the same ink as everything else that turned out to matter.",
        outcomeFr: "Pas de cérémonie. La famille emménage, la rue gagne une lumière de galerie, et Venn inscrit l'occupation dans son registre, à la même encre que tout ce qui a fini par compter.",
        effect: { opinion: [["venn", 2, "First family housed, no fuss made"]], legacy: 1 },
      },
    ],
    defaultOption: "attend",
    triggered: (s) => (s.subdivisionRecord?.housesOccupied ?? 0) >= 1,
  },
  {
    id: "rep10",
    person: "brent",
    title: "Coffee with QuickHang",
    titleFr: "Un café avec QuickHang",
    body: "Brent slides into the booth across from you at the diner like the seat was his. QuickHang Bros has undercut you, outrun you, and once hung a ceiling you'd have torn out. \"Ten,\" he says. \"Reputation ten. You're not the new kid anymore, which makes you either competition or company. I haven't decided.\"",
    bodyFr: "Brent se glisse dans la banquette en face de vous au resto, comme si la place était à lui. QuickHang Bros vous a coupé les prix, devancé, et une fois posé un plafond que vous auriez arraché. « Dix, dit-il. Réputation dix. T'es plus le nouveau, ce qui fait de toi soit de la compétition, soit de la compagnie. J'ai pas décidé. »",
    kind: "character",
    options: [
      {
        id: "shake",
        label: "Shake his hand — competition, friendly",
        labelFr: "Lui serrer la main — compétition, mais amicale",
        outcome: "\"Friendly,\" Brent repeats, testing the word. He pays for both coffees, which from Brent is a treaty. He'll still undercut you in March. You'll both know it's business now, not war.",
        outcomeFr: "« Amicale », répète Brent, en testant le mot. Il paie les deux cafés, ce qui, de Brent, est un traité. Il va quand même vous couper les prix en mars. Vous saurez tous les deux que c'est des affaires, maintenant, pas la guerre.",
        effect: { opinion: [["brent", 5, "Shook hands at reputation ten"]] },
      },
      {
        id: "needle",
        label: "“Company? Your ceilings need the company of a level.”",
        labelFr: "« De la compagnie? Tes plafonds ont besoin de la compagnie d'un niveau. »",
        outcome: "The table behind you laughs into its eggs. Brent grins the grin of a man filing something away. The story travels the trade by supper — you're the outfit with a tongue on it now.",
        outcomeFr: "La table derrière vous rit dans ses œufs. Brent sourit du sourire d'un homme qui classe quelque chose. L'histoire fait le tour du métier avant le souper — vous êtes l'entreprise qui a de la répartie, maintenant.",
        effect: { opinion: [["brent", -4, "Needled him in the diner at reputation ten"]], wom: 2 },
      },
    ],
    defaultOption: "shake",
    triggered: (s) => s.reputation >= 10,
  },
  {
    id: "rep20",
    person: "dana",
    title: "The summit list",
    titleFr: "La liste du sommet",
    body: "Dana calls you into the site trailer and closes the door, which she never does. \"Reputation twenty,\" she says. \"You're on the short list now — the one that gets called before the tender posts. That list is short because it's expensive to be wrong about. Don't make me wrong.\"",
    bodyFr: "Dana vous appelle dans la roulotte de chantier et ferme la porte, ce qu'elle ne fait jamais. « Réputation vingt, dit-elle. T'es sur la courte liste, maintenant — celle qu'on appelle avant que l'appel d'offres soit publié. Cette liste est courte parce que se tromper coûte cher. Fais pas que je me trompe. »",
    kind: "consequence",
    options: [
      {
        id: "promise",
        label: "“You'll never have to defend my name twice.”",
        labelFr: "« Tu n'auras jamais à défendre mon nom deux fois. »",
        outcome: "She studies you the way she studies a pour before it sets. \"Good,\" she says. \"Then I'll spend my credibility on you in rooms you're not in.\" That is the whole summit, right there.",
        outcomeFr: "Elle vous étudie comme elle étudie une coulée avant qu'elle prenne. « Bien, dit-elle. Alors je vais dépenser ma crédibilité pour toi dans des pièces où tu n'es pas. » C'est ça, tout le sommet.",
        effect: { opinion: [["dana", 4, "Made the summit list — and the promise"]], legacy: 2 },
      },
      {
        id: "terms",
        label: "“Then let's talk terms — early calls, fair draws.”",
        labelFr: "« Alors parlons conditions — appels tôt, paiements justes. »",
        outcome: "Dana respects a contractor who prices their own standing. The next draw schedule comes back kinder, and a referral fee lands with it. She'll remember you negotiated at the summit, too — for better and worse.",
        outcomeFr: "Dana respecte un entrepreneur qui met un prix sur sa propre réputation. Le prochain échéancier de paiements revient plus doux, avec des frais de référence en prime. Elle se souviendra aussi que vous avez négocié au sommet — pour le meilleur et pour le pire.",
        effect: { opinion: [["dana", 1, "Negotiated at the summit"]], cash: 500, signal: ["moneyMotivated", 2] },
      },
    ],
    defaultOption: "promise",
    triggered: (s) => s.reputation >= 20,
  },
  {
    id: "torch",
    person: "crowe",
    title: "The founders' bench",
    titleFr: "Le banc des fondateurs",
    body: "The torch has passed: the town's daily work is funded by you now, drafted in the founders' names. Elias Crowe walks the main street you two have been building from opposite ends of a lifetime. \"We funded a town we wouldn't live to see finished,\" he says. \"Turns out that's the normal way.\"",
    bodyFr: "Le flambeau est passé : le travail quotidien du village est financé par vous, maintenant, rédigé au nom des fondateurs. Elias Crowe marche sur la rue principale que vous bâtissez tous les deux depuis les deux bouts d'une vie. « On a financé un village qu'on ne verrait pas fini, dit-il. Il paraît que c'est la façon normale. »",
    kind: "consequence",
    options: [
      {
        id: "bench",
        label: "Build them a bench on main street — $300, your crew, their names",
        labelFr: "Leur bâtir un banc sur la rue principale — 300 $, votre équipe, leurs noms",
        outcome: "Crowe sits on it first, Venn second, Thibault last and longest. Nobody makes a speech. The bench faces the town they started and you carry now, which is the whole ceremony.",
        outcomeFr: "Crowe s'y assoit le premier, Venn ensuite, Thibault en dernier et le plus longtemps. Personne ne fait de discours. Le banc fait face au village qu'ils ont commencé et que vous portez maintenant, ce qui est toute la cérémonie.",
        effect: {
          cash: -300,
          legacy: 3,
          opinion: [
            ["crowe", 4, "Built the founders' bench"],
            ["venn", 4, "Built the founders' bench"],
            ["thibault", 4, "Built the founders' bench"],
          ],
        },
      },
      {
        id: "quiet",
        label: "Thank them quietly and get back to the funding",
        labelFr: "Les remercier discrètement et retourner au financement",
        outcome: "\"Quiet,\" Crowe says, approving. \"The town doesn't need a plaque. It needs next Tuesday funded.\" You fund next Tuesday.",
        outcomeFr: "« Discret, dit Crowe, approbateur. Le village n'a pas besoin d'une plaque. Il a besoin que mardi prochain soit financé. » Vous financez mardi prochain.",
        effect: {
          opinion: [
            ["crowe", 2, "Took the torch quietly"],
            ["venn", 2, "Took the torch quietly"],
            ["thibault", 2, "Took the torch quietly"],
          ],
          legacy: 1,
        },
      },
    ],
    defaultOption: "quiet",
    triggered: (s) => s.daily?.torchPassedDay !== undefined,
  },
  {
    id: "magnate",
    person: "gord",
    title: "The account, upgraded",
    titleFr: "Le compte, rehaussé",
    body: "Gord meets you at the yard gate with a new account card and the expression of a man who's watched a customer become an institution. \"Magnate,\" he says, tasting it. \"I remember when your orders fit in a pickup. The yard's proud, and the yard doesn't say that.\"",
    bodyFr: "Gord vous accueille à la grille de la cour avec une nouvelle carte de compte et l'expression d'un homme qui a vu un client devenir une institution. « Magnat, dit-il, en goûtant le mot. Je me souviens quand tes commandes tenaient dans un pickup. La cour est fière, et la cour dit pas ça. »",
    kind: "consequence",
    options: [
      {
        id: "crew",
        label: "Throw the crew a yard barbecue — $400, Gord invited",
        labelFr: "Offrir un barbecue à l'équipe dans la cour — 400 $, Gord invité",
        outcome: "Burgers among the lumber stacks, Gord holding court by the board pile. The crew eats like the firm they now work for, and the story does the rounds of every site in town by Monday.",
        outcomeFr: "Des burgers parmi les piles de bois, Gord tenant cour près de la pile de panneaux. L'équipe mange comme l'entreprise pour laquelle elle travaille maintenant, et l'histoire fait le tour de tous les chantiers de la ville avant lundi.",
        effect: { cash: -400, loyalty: 3, wom: 2, opinion: [["gord", 3, "Fed the crew at the yard"]] },
      },
      {
        id: "terms",
        label: "Sit down with Gord and renegotiate the account properly",
        labelFr: "S'asseoir avec Gord et renégocier le compte comme il faut",
        outcome: "Two hours, one pot of yard coffee, and terms that respect what your volume has become. Gord shakes on it like a man whose ledger just got heavier in the good column.",
        outcomeFr: "Deux heures, une cafetière de cour à bois, et des conditions qui respectent ce que votre volume est devenu. Gord serre la main comme un homme dont le registre vient de s'alourdir dans la bonne colonne.",
        effect: { opinion: [["gord", 5, "Renegotiated the account like a magnate"]], cash: 300 },
      },
    ],
    defaultOption: "crew",
    triggered: (s) => s.magnate?.sinceDay !== undefined,
  },
  {
    id: "retirement",
    person: "bev",
    title: "The toolbox, handed down",
    titleFr: "La boîte à outils, transmise",
    body: "First morning of the new company, same name on the door. Bev is somehow already there, coffee in hand, looking at the fresh crew list. \"Retired,\" she says, \"and back before the paint dried. That's not retirement, that's a tradesperson. What did you keep?\"",
    bodyFr: "Premier matin de la nouvelle entreprise, même nom sur la porte. Bev est déjà là, on ne sait comment, café en main, à regarder la nouvelle liste d'équipe. « Retraité, dit-elle, et revenu avant que la peinture sèche. C'est pas une retraite, c'est un gens de métier. Qu'est-ce que t'as gardé? »",
    kind: "character",
    options: [
      {
        id: "number",
        label: "“Your number. Everything else is negotiable.”",
        labelFr: "« Ton numéro. Tout le reste est négociable. »",
        outcome: "Bev snorts. \"Flatterer.\" But she writes the new company's first week on the back of a delivery slip, the way she used to, and leaves it on your bench. Some tools aren't in the box.",
        outcomeFr: "Bev renifle. « Flatteur. » Mais elle écrit la première semaine de la nouvelle entreprise au dos d'un bon de livraison, comme avant, et le laisse sur votre établi. Certains outils ne sont pas dans la boîte.",
        effect: { opinion: [["bev", 5, "Kept her number through retirement"]] },
      },
      {
        id: "stub",
        label: "“The first pay stub. Framed it.”",
        labelFr: "« Le premier talon de paie. Encadré. »",
        outcome: "\"Cheque to cheque,\" Bev says softly, reading the new door sign. \"Look at you now.\" The stub hangs where the crew clocks in — the whole climb, in one yellowed rectangle.",
        outcomeFr: "« Chèque à chèque, dit Bev doucement, en lisant la nouvelle enseigne. Regarde-toi maintenant. » Le talon est accroché là où l'équipe pointe — toute la montée, dans un rectangle jauni.",
        effect: { opinion: [["bev", 3, "Framed the first pay stub"]], legacy: 2 },
      },
    ],
    defaultOption: "number",
    triggered: (s) => (s.prestige?.retirements ?? 0) >= 1,
  },
  /* --- Act II scenes (v1.41, Phase B). The principals survived
   * the Fracturing; nobody said unchanged. Brent first, as
   * ruled: he survives, and he's worse. --- */
  {
    id: "brentWorse",
    person: "brent",
    title: "QuickHang, re-read",
    titleFr: "QuickHang, relu",
    body: "A week after the sky broke, Brent's crew is hanging shelter ceilings at a pace that would have been merely greedy in the calm. Now it's something else: salvage board, no permits, cash up front, and a grin with too many teeth in it. \"Council pays slow,\" he says. \"Fear pays fast. You in, or are you still doing quality?\"",
    bodyFr: "Une semaine après la rupture du ciel, l'équipe de Brent pose des plafonds d'abri à un rythme qui aurait été simplement avide dans le calme. Maintenant c'est autre chose : panneaux de récupération, aucun permis, comptant d'avance, et un sourire avec trop de dents. « Le Conseil paie lentement, dit-il. La peur paie vite. T'es dedans, ou tu fais encore dans la qualité? »",
    kind: "consequence",
    options: [
      {
        id: "refuse",
        label: "“Quality. Especially now. Especially ceilings over sleeping families.”",
        labelFr: "« La qualité. Surtout maintenant. Surtout des plafonds au-dessus de familles qui dorment. »",
        outcome: "Brent laughs like you told the old joke. \"There's the bastion talking.\" But two of his hands are listening, and by Friday one of them is asking Bev about your crew list. Even Brent can't outrun what he is; he can only hire people who notice.",
        outcomeFr: "Brent rit comme si vous aviez raconté la vieille blague. « Voilà le bastion qui parle. » Mais deux de ses mains écoutent, et vendredi l'une d'elles demande à Bev votre liste d'équipe. Même Brent ne peut pas fuir ce qu'il est; il peut seulement embaucher des gens qui le remarquent.",
        effect: { opinion: [["brent", -3, "Refused the fear work"]], loyalty: 2, legacy: 1 },
      },
      {
        id: "warn",
        label: "Warn Dana what he's hanging, and where",
        labelFr: "Avertir Dana de ce qu'il pose, et où",
        outcome: "Dana walks Brent's shelter job with a level and a flashlight and shuts it down before supper. Brent will know it was you by morning. The families under that ceiling will never know anything, which is the point.",
        outcomeFr: "Dana parcourt le chantier d'abri de Brent avec un niveau et une lampe de poche et le ferme avant le souper. Brent saura avant le matin que c'était vous. Les familles sous ce plafond ne sauront jamais rien, et c'est le but.",
        effect: { opinion: [["dana", 4, "Flagged Brent's shelter ceilings"], ["brent", -5, "Reported his shelter work to Dana"]], legacy: 2 },
      },
      {
        id: "buy",
        label: "Buy his salvage board off him — starve the shortcut",
        labelFr: "Lui acheter ses panneaux de récupération — affamer le raccourci",
        outcome: "It costs real money and Brent preens like he won. Maybe he did, this round. But the board goes into your yard, under your standards, and his crew stands idle in a town that is learning whose ceilings hold.",
        outcomeFr: "Ça coûte de l'argent réel et Brent se pavane comme s'il avait gagné. Peut-être que oui, cette manche. Mais les panneaux vont dans votre cour, sous vos normes, et son équipe reste inactive dans une ville qui apprend quels plafonds tiennent.",
        effect: { cash: -400, opinion: [["brent", 2, "Bought his salvage board at his price"]], wom: 2 },
      },
    ],
    defaultOption: "refuse",
    triggered: (s) =>
      s.aegis?.fracturedDay !== undefined &&
      Math.floor(s.time / 1440) + 1 >= s.aegis.fracturedDay + 7,
  },
  {
    id: "bevShelter",
    person: "bev",
    title: "The list",
    titleFr: "La liste",
    body: "Bev coordinates the shelter crews now, and she keeps the muster list in a taping notebook, names in pencil, updated twice a day. You find her re-writing a page that didn't need re-writing. \"If I write them,\" she says, \"I have to know where they are. That's the whole job now. Knowing where they are.\"",
    bodyFr: "Bev coordonne maintenant les équipes d'abri, et elle tient la liste de présence dans un cahier de tirage de joints, les noms au crayon, mise à jour deux fois par jour. Vous la trouvez en train de réécrire une page qui n'avait pas besoin d'être réécrite. « Si je les écris, dit-elle, je dois savoir où ils sont. C'est ça, tout le travail, maintenant. Savoir où ils sont. »",
    kind: "character",
    options: [
      {
        id: "sit",
        label: "Sit with her. Read the names back, together",
        labelFr: "S'asseoir avec elle. Relire les noms, ensemble",
        outcome: "It takes twenty minutes neither of you has. She corrects your pronunciation of two names and adds a third you didn't know had joined. The list is longer than your crew. It always was; now it's written down.",
        outcomeFr: "Ça prend vingt minutes qu'aucun de vous n'a. Elle corrige votre prononciation de deux noms et en ajoute un troisième que vous ne saviez pas arrivé. La liste est plus longue que votre équipe. Elle l'a toujours été; maintenant c'est écrit.",
        effect: { opinion: [["bev", 5, "Read the muster list with her"]], loyalty: 2 },
      },
      {
        id: "system",
        label: "“Let's get you a board, a radio, and a second pair of eyes.”",
        labelFr: "« On va te trouver un tableau, une radio, et une deuxième paire d'yeux. »",
        outcome: "\"A board,\" Bev says, like you're offering her a cathedral. By evening the shelter crews run on her system instead of her memory, and she sleeps four hours straight for the first time since the sky broke.",
        outcomeFr: "« Un tableau, dit Bev, comme si vous lui offriez une cathédrale. Le soir même, les équipes d'abri roulent sur son système plutôt que sur sa mémoire, et elle dort quatre heures d'affilée pour la première fois depuis la rupture du ciel.",
        effect: { cash: -200, opinion: [["bev", 4, "Built Bev a muster system"]], wom: 2 },
      },
    ],
    defaultOption: "sit",
    triggered: (s) =>
      s.aegis?.fracturedDay !== undefined &&
      ((s.aegis.history?.length ?? 0) >= 1 ||
        Math.floor(s.time / 1440) + 1 >= s.aegis.fracturedDay + 21),
  },
  {
    id: "danaWall",
    person: "dana",
    title: "The wall walk",
    titleFr: "La marche du mur",
    body: "Dana walks your fortifications the way she used to walk a pour — slow, tapping, unimpressed on principle. \"Councils argue about walls like they're philosophy,\" she says. \"They're not. They're a load path with a deadline. Show me where yours carries, and where it just looks like it does.\"",
    bodyFr: "Dana parcourt vos fortifications comme elle parcourait une coulée — lentement, en tapotant, pas impressionnée par principe. « Les Conseils débattent des murs comme si c'était de la philosophie, dit-elle. Ça ne l'est pas. C'est un chemin de charge avec une échéance. Montre-moi où le tien porte, et où il a seulement l'air de porter. »",
    kind: "consequence",
    options: [
      {
        id: "honest",
        label: "Show her the weak stretch first",
        labelFr: "Lui montrer d'abord le tronçon faible",
        outcome: "She marks it, prices the fix from memory, and puts your name on the Council's short list for the next fortification contract. \"Contractors who show me the weak stretch,\" she says, \"are the only ones I let build strong ones.\"",
        outcomeFr: "Elle le marque, évalue la correction de mémoire, et met votre nom sur la courte liste du Conseil pour le prochain contrat de fortification. « Les entrepreneurs qui me montrent le tronçon faible, dit-elle, sont les seuls à qui je laisse bâtir des tronçons forts. »",
        effect: { opinion: [["dana", 4, "Showed Dana the weak stretch first"]], legacy: 1 },
      },
      {
        id: "proud",
        label: "Walk her past the best of it — the crew earned the pride",
        labelFr: "La faire passer devant le meilleur — l'équipe a mérité la fierté",
        outcome: "The crew stands a little straighter as Dana passes, and that is worth something real. She finds the weak stretch anyway, on her own, at the end, and looks at you over it. Nothing is said. Everything is filed.",
        outcomeFr: "L'équipe se tient un peu plus droite au passage de Dana, et ça vaut quelque chose de réel. Elle trouve le tronçon faible quand même, toute seule, à la fin, et vous regarde par-dessus. Rien n'est dit. Tout est classé.",
        effect: { opinion: [["dana", -2, "Walked her past the best of the wall"]], loyalty: 3 },
      },
    ],
    defaultOption: "honest",
    triggered: (s) =>
      s.aegis?.fracturedDay !== undefined &&
      (Object.values(s.aegis.fortifications ?? {}).some(
        (f) => (f?.wall ?? 0) + (f?.pylon ?? 0) + (f?.watch ?? 0) >= 1,
      ) ||
        Math.floor(s.time / 1440) + 1 >= s.aegis.fracturedDay + 35),
  },
  {
    id: "gordSalvage",
    person: "gord",
    title: "The exchange",
    titleFr: "L'échange",
    body: "Gord's yard is the salvage exchange now: weighed, graded, argued over. He keeps a brass scale by the gate and a second, quieter ledger under the counter. \"Salvage is just material that survived something,\" he says. \"Same as us. Price is price, but I keep a column for who held the wall. Don't tell Brent.\"",
    bodyFr: "La cour de Gord est maintenant l'échange de récupération : pesé, classé, débattu. Il garde une balance en laiton près de la grille et un deuxième registre, plus discret, sous le comptoir. « La récupération, c'est juste du matériau qui a survécu à quelque chose, dit-il. Comme nous. Le prix, c'est le prix, mais je garde une colonne pour ceux qui ont tenu le mur. Dis pas ça à Brent. »",
    kind: "character",
    options: [
      {
        id: "column",
        label: "“Put the crew's names in the column. All of them.”",
        labelFr: "« Mets les noms de l'équipe dans la colonne. Tous. »",
        outcome: "Gord writes slowly, asking spellings. The exchange prices don't change — Gord is Gord — but the next salvage load that comes through the gate is graded by a man who knows exactly whose hands it is for.",
        outcomeFr: "Gord écrit lentement, en demandant l'orthographe. Les prix de l'échange ne changent pas — Gord, c'est Gord — mais le prochain chargement de récupération qui passe la grille est classé par un homme qui sait exactement pour quelles mains il est.",
        effect: { opinion: [["gord", 5, "Put the crew's names in Gord's column"]], loyalty: 2 },
      },
      {
        id: "trade",
        label: "Trade him fairly and often — keep the exchange honest",
        labelFr: "Commercer juste et souvent — garder l'échange honnête",
        outcome: "\"Fair and often,\" Gord repeats, stamping the chit. \"That's the whole economy now.\" Word travels the salvage lines: your yard pays, your word holds, and in a scarcity market that is a kind of fortification too.",
        outcomeFr: "« Juste et souvent, répète Gord, en tamponnant le bon. C'est toute l'économie, maintenant. » La nouvelle circule dans les files de récupération : votre cour paie, votre parole tient, et dans un marché de rareté, c'est aussi une sorte de fortification.",
        effect: { opinion: [["gord", 3, "Traded fair at the salvage exchange"]], wom: 2, cash: 150 },
      },
    ],
    defaultOption: "column",
    triggered: (s) =>
      s.aegis?.fracturedDay !== undefined &&
      ((s.aegis.salvage ?? 0) >= 400 ||
        Math.floor(s.time / 1440) + 1 >= s.aegis.fracturedDay + 28),
  },
  /* --- Act III scenes (v1.43): the Binding's aftermath. The
   * calm returned, mature — and the same four people have to
   * learn what to do with it. Brent's arc lands here. --- */
  {
    id: "bevCalm",
    person: "bev",
    title: "The list, shorter",
    titleFr: "La liste, plus courte",
    body: "Three days after the Binding, Bev is re-writing the muster list again — but this time she is crossing names off it, handing shelter crews back to their trades. \"I keep waiting for the other shoe,\" she says. \"Then I look up and the sky's just... weather. What do we do with a morning nobody's scared in?\"",
    bodyFr: "Trois jours après la Liaison, Bev réécrit encore la liste de présence — mais cette fois elle raye des noms, rendant les équipes d'abri à leurs métiers. « J'attends toujours l'autre soulier, dit-elle. Puis je lève les yeux et le ciel, c'est juste... de la météo. On fait quoi d'un matin où personne n'a peur? »",
    kind: "character",
    options: [
      {
        id: "build",
        label: "“We build the thing we couldn't while we were scared. The anchor.”",
        labelFr: "« On bâtit ce qu'on ne pouvait pas bâtir en ayant peur. L'ancre. »",
        outcome: "Bev looks up a long time. \"A keel in the sky,\" she says. \"Thirty years taping ceilings and you want me to bless one with no roof over it.\" She writes a new list, shorter, and puts her own name first.",
        outcomeFr: "Bev regarde le ciel longtemps. « Une quille dans le ciel, dit-elle. Trente ans à tirer des plafonds et tu veux que j'en bénisse un sans toit par-dessus. » Elle écrit une nouvelle liste, plus courte, et met son nom en premier.",
        effect: { opinion: [["bev", 5, "Named the anchor on the first calm morning"]], loyalty: 2, legacy: 1 },
      },
      {
        id: "rest",
        label: "“We let people rest. The calm is the work, for a while.”",
        labelFr: "« On laisse les gens se reposer. Le calme, c'est le travail, pour un bout. »",
        outcome: "\"Rest,\" Bev repeats, testing the word like a level on a sill. By Friday the shelter crews have had two full days off in a row, and the town sounds different — tools down, kids loud, somebody's radio playing to nobody in particular.",
        outcomeFr: "« Du repos, répète Bev, en testant le mot comme un niveau sur un seuil. Vendredi, les équipes d'abri ont eu deux journées complètes de congé d'affilée, et la ville sonne autrement — outils déposés, enfants bruyants, la radio de quelqu'un qui joue pour personne en particulier.",
        effect: { opinion: [["bev", 4, "Let the crews rest in the new calm"]], loyalty: 3 },
      },
    ],
    defaultOption: "build",
    triggered: (s) =>
      s.aegis?.bindingDay !== undefined &&
      Math.floor(s.time / 1440) + 1 >= s.aegis.bindingDay + 3,
  },
  {
    id: "gordBound",
    person: "gord",
    title: "The exchange, re-read",
    titleFr: "L'échange, relu",
    body: "Gord's salvage exchange has a new sign, hand-painted: EXCHANGE — AND ORDERS TAKEN. The brass scale is still by the gate. \"Scarcity's easing,\" he says. \"So now I weigh what comes down from the Gate and price what goes up to your anchor. Same ledger, new column. Don't tell Brent the column's about him this time.\"",
    bodyFr: "L'échange de récupération de Gord a une nouvelle enseigne, peinte à la main : ÉCHANGE — ET COMMANDES ACCEPTÉES. La balance en laiton est toujours près de la grille. « La rareté baisse, dit-il. Alors maintenant je pèse ce qui descend de la Porte et je price ce qui monte à ton ancre. Même registre, nouvelle colonne. Dis pas à Brent que la colonne parle de lui, cette fois. »",
    kind: "character",
    options: [
      {
        id: "orders",
        label: "“First order: whatever the keel needs, weighed fair.”",
        labelFr: "« Première commande : ce qu'il faut à la quille, pesé juste. »",
        outcome: "Gord stamps the chit with ceremony. \"Fair and often,\" he says. \"It built the bastion. It'll build the sky.\" The exchange lines shorten; the order book thickens; an economy is a thing people agree to keep doing.",
        outcomeFr: "Gord tamponne le bon avec cérémonie. « Juste et souvent, dit-il. Ça a bâti le bastion. Ça bâtira le ciel. » Les files de l'échange raccourcissent; le carnet de commandes épaissit; une économie, c'est une chose que les gens acceptent de continuer à faire.",
        effect: { opinion: [["gord", 5, "First anchor order at the exchange"]], wom: 2 },
      },
      {
        id: "column",
        label: "Ask what's in the new column",
        labelFr: "Demander ce qu'il y a dans la nouvelle colonne",
        outcome: "Gord turns the ledger around. The column is headed WHO CAME BACK, and it is names — expedition crews, sealing hands, wall-standers — each with a small tick beside it. \"Price is price,\" he says. \"But I keep the other count too. Somebody should.\"",
        outcomeFr: "Gord tourne le registre. La colonne s'intitule QUI EST REVENU, et ce sont des noms — équipes d'expédition, mains de scellement, gens du mur — chacun avec un petit crochet à côté. « Le prix, c'est le prix, dit-il. Mais je tiens l'autre compte aussi. Quelqu'un doit le faire. »",
        effect: { opinion: [["gord", 4, "Read Gord's other column"]], loyalty: 2, legacy: 1 },
      },
    ],
    defaultOption: "orders",
    triggered: (s) =>
      s.aegis?.bindingDay !== undefined &&
      Math.floor(s.time / 1440) + 1 >= s.aegis.bindingDay + 10,
  },
  {
    id: "brentLands",
    person: "brent",
    title: "QuickHang, last ceiling",
    titleFr: "QuickHang, dernier plafond",
    body: "Brent shows up at the yard without his grin, which is how you know it's serious. QuickHang's fear work dried up with the fear. \"Council says your anchor needs hangers,\" he says. \"Real specs. Inspected. I can do inspected. I just... never had to want to before.\" He survived the apocalypse worse. The calm is asking something harder of him.",
    bodyFr: "Brent se présente à la cour sans son sourire, et c'est comme ça qu'on sait que c'est sérieux. Le travail de peur de QuickHang s'est tari avec la peur. « Le Conseil dit que ton ancre a besoin de poseurs, dit-il. De vraies spécifications. Inspectées. Je sais faire de l'inspecté. C'est juste que... j'ai jamais eu à le vouloir avant. » Il a survécu à l'apocalypse en pire. Le calme lui demande quelque chose de plus dur.",
    kind: "consequence",
    options: [
      {
        id: "spec",
        label: "“One bay. Dana inspects. It passes or it comes down — your name on it either way.”",
        labelFr: "« Une travée. Dana inspecte. Ça passe ou ça redescend — ton nom dessus dans les deux cas. »",
        outcome: "It passes. Dana walks it twice, tapping, and signs without a word, which from Dana is a parade. Brent stands under his own ceiling a long time. \"Huh,\" he says. \"So that's what that feels like.\" Some things even the calm can fix, given a spec and a witness.",
        outcomeFr: "Ça passe. Dana la parcourt deux fois, en tapotant, et signe sans un mot, ce qui chez Dana vaut un défilé. Brent reste longtemps sous son propre plafond. « Hein, dit-il. C'est donc ça, le sentiment. » Certaines choses, même le calme peut les réparer, avec une spécification et un témoin.",
        effect: { opinion: [["brent", 4, "Gave Brent one inspected bay"], ["dana", 2, "Brent's bay passed her walk"]], legacy: 2, loyalty: 2 },
      },
      {
        id: "no",
        label: "“Not on my anchor, Brent. Not yet.”",
        labelFr: "« Pas sur mon ancre, Brent. Pas encore. »",
        outcome: "He nods like he expected it and priced it in. \"Fair,\" he says, and means it, which is new. QuickHang takes shelter-repair work at council rates that week — inspected, because the town asks now. The door you closed stays visible. So does the road to it.",
        outcomeFr: "Il hoche la tête comme s'il s'y attendait et l'avait déjà compté. « Juste, dit-il, et il le pense, ce qui est nouveau. QuickHang prend des réparations d'abri aux tarifs du Conseil cette semaine-là — inspectées, parce que la ville le demande maintenant. La porte que vous avez fermée reste visible. Le chemin qui y mène aussi.",
        effect: { opinion: [["brent", -2, "Refused Brent the anchor work"]], wom: 2, legacy: 1 },
      },
    ],
    defaultOption: "spec",
    triggered: (s) =>
      s.aegis?.bindingDay !== undefined &&
      Math.floor(s.time / 1440) + 1 >= s.aegis.bindingDay + 17,
  },
  {
    id: "danaAnchor",
    person: "dana",
    title: "The load path, upward",
    titleFr: "Le chemin de charge, vers le haut",
    body: "Dana has the anchor drawings pinned in the Council office, red pencil already out. \"Everyone wants to talk about the sky,\" she says. \"I want to talk about where the load goes when the storm rings it like a beam. Show me the path, all the way down to a footing somebody inspected. Then I'll bless your skyline.\"",
    bodyFr: "Dana a les plans de l'ancre épinglés au bureau du Conseil, crayon rouge déjà sorti. « Tout le monde veut parler du ciel, dit-elle. Moi je veux parler d'où va la charge quand la tempête la fait sonner comme une poutre. Montre-moi le chemin, jusqu'à une semelle que quelqu'un a inspectée. Après, je bénirai ta ligne d'horizon. »",
    kind: "consequence",
    options: [
      {
        id: "path",
        label: "Walk the load path with her, footing to ring",
        labelFr: "Parcourir le chemin de charge avec elle, de la semelle à l'anneau",
        outcome: "It takes the whole afternoon and two pots of coffee. She finds one connection she doesn't like and three she quietly approves of. \"There,\" she says at last, tapping the footing detail. \"That's a building. The rest is altitude.\"",
        outcomeFr: "Ça prend tout l'après-midi et deux cafetières. Elle trouve un raccord qu'elle n'aime pas et trois qu'elle approuve en silence. « Voilà, dit-elle enfin, en tapotant le détail de semelle. Ça, c'est un bâtiment. Le reste, c'est de l'altitude. »",
        effect: { opinion: [["dana", 5, "Walked the anchor load path with Dana"]], legacy: 2 },
      },
      {
        id: "trust",
        label: "“The crew's work speaks. Come see it standing.”",
        labelFr: "« Le travail de l'équipe parle. Viens le voir debout. »",
        outcome: "She comes, she taps, she is unimpressed on principle — and then she stands under the keel's shadow a moment longer than inspection requires. \"Standing isn't speaking,\" she says. \"But it's a start.\" The red pencil stays out. So does her name on the short list.",
        outcomeFr: "Elle vient, elle tapote, elle n'est pas impressionnée par principe — puis elle reste sous l'ombre de la quille un moment de plus que l'inspection ne l'exige. « Debout, ce n'est pas parler, dit-elle. Mais c'est un début. » Le crayon rouge reste sorti. Son nom sur la courte liste aussi.",
        effect: { opinion: [["dana", 2, "Showed Dana the anchor standing"]], loyalty: 3 },
      },
    ],
    defaultOption: "path",
    triggered: (s) =>
      s.aegis?.bindingDay !== undefined &&
      (Object.keys(s.aegis.anchor?.zones ?? {}).length >= 1 ||
        Math.floor(s.time / 1440) + 1 >= s.aegis.bindingDay + 24),
  },
];

export const storyBeatById = (id: string): StoryBeatDef | undefined =>
  STORY_BEATS.find((b) => b.id === id);

/** The beat currently presented, if any: the head of the queue. */
export function presentedBeat(state: GameState): StoryBeatDef | null {
  const head = state.story?.queue?.[0];
  return head ? (storyBeatById(head) ?? null) : null;
}

export const storyQueueLength = (state: GameState): number =>
  state.story?.queue?.length ?? 0;

export interface StoryEvent {
  title: string;
  body: string;
}

/**
 * One story day: thresholds crossed since yesterday queue their
 * beats, oldest threshold first in definition order. A career
 * with no story record predates v1.35 — every threshold already
 * passed latches as seen, unplayed, and only future thresholds
 * present. Deterministic, no RNG; sim.ts logs what this returns.
 * Queueing touches nothing else, so an unanswered beat costs
 * the sim exactly nothing — offline catch-up included.
 */
export function dailyStory(state: GameState, today: number): StoryEvent[] {
  if (!state.story) {
    const seen: Partial<Record<StoryBeatId, number>> = {};
    for (const def of STORY_BEATS) if (def.triggered(state)) seen[def.id] = today;
    state.story = { seen, queue: [], answered: {} };
    return [];
  }
  const story = state.story;
  story.seen ??= {};
  story.queue ??= [];
  story.answered ??= {};
  const events: StoryEvent[] = [];
  for (const def of STORY_BEATS) {
    if (story.seen[def.id] !== undefined) continue;
    if (!def.triggered(state)) continue;
    story.seen[def.id] = today;
    story.queue.push(def.id);
    events.push({
      title: `A moment — ${def.title}`,
      body: "Somebody wants a word, when you have a minute. It's waiting on the Site tab; the work doesn't stop for it, and neither does the clock.",
    });
  }
  return events;
}
