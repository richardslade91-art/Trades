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
