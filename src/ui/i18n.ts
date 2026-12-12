import type { HelpId, Language } from "../game/types";

/**
 * Open Doors (v1.31): Canadian French + the string table future
 * strings call home. Presentation only — nothing here is read by
 * the sim, and the same career plays byte-identically in either
 * language (proven in docs/balance.md).
 *
 * Two layers, deliberately:
 *  1. Keyed chrome strings (`t`) for the frame of the game — tabs,
 *     banners, header, settings, creation. Every key exists in
 *     both languages; a missing French key falls back to English
 *     and a test counts the gaps so they can never grow silently.
 *  2. A gettext-style phrase table (`PHRASES`) for the long tail
 *     of system strings the render layer composes inline. Exact
 *     text segments translate whole; longer phrases translate
 *     inside interpolated sentences. Proper nouns — towns, people,
 *     firms — are never in the table and never translate. Trade
 *     terms of art (Red Seal, holdback, rough-in) stay in English
 *     with a French gloss in the glossary, the way a bilingual
 *     site actually talks.
 *
 * Numbers, money and dates format per locale: fr-CA groups with
 * spaces, decimals take a comma, and the dollar sign follows.
 */

export type { Language };

export const langOf = (prefs?: { language?: Language }): Language =>
  prefs?.language === "fr" ? "fr" : "en";

const STRINGS = {
  en: {
    "tab.site": "Site",
    "tab.city": "City",
    "tab.crew": "Crew",
    "tab.skills": "Skills",
    "tab.bids": "Bids",
    "tab.events": "Events",
    "tab.cards": "Cards",
    "tab.record": "Record",
    "tab.life": "Life",
    "nav.main": "Main",
    "header.reputation": "Reputation",
    "header.economy": "Economy",
    "header.credit": "Credit",
    "header.wordOfMouth": "Word of mouth",
    "header.level": "Lv",
    "banner.site.title": "The job site",
    "banner.site.sub": "Scope, materials and money.",
    "banner.city.sub": "A small town, still finding its feet. It grows as you do.",
    "banner.crew.title": "Your crew",
    "banner.crew.sub": "Hire, assign and keep the cards current.",
    "banner.skills.title": "Skills & training",
    "banner.skills.sub": "Levels, bonuses and what unlocks next.",
    "banner.bids.title": "Plan room",
    "banner.bids.sub": "Price the work. Win the work.",
    "banner.events.title": "Site log",
    "banner.events.sub": "Everything the day threw at you.",
    "banner.cards.title": "Learning cards",
    "banner.cards.sub": "Real Ontario construction knowledge, earned on site.",
    "banner.record.title": "Work record",
    "banner.record.sub": "Everything counts, and everything is remembered.",
    "banner.life.title": "Off the clock",
    "banner.life.sub": "The career is the job. This is the life it has to fit inside.",
    "settings.title": "Open doors — language and access",
    "settings.language": "Language / Langue",
    "settings.english": "English (Canada)",
    "settings.french": "Français (Canada)",
    "settings.textSize": "Text size",
    "settings.contrast": "High contrast",
    "settings.on": "On",
    "settings.off": "Off",
    "settings.note":
      "Language, text size and contrast are presentation only — the career underneath plays identically. Trade terms of art (Red Seal, holdback, rough-in) stay in English with a French gloss in the glossary, the way a bilingual site talks. Towns, people and firms keep their names.",
    "settings.sound": "Site sounds",
    "settings.volume": "Volume",
    "settings.haptics": "Haptics (vibration)",
    "settings.notifications": "Notifications",
    "settings.soundNote":
      "Sound and haptics mark beats the log already writes — hammer on task start, coin on payment, the inspector's knock, a chime on level-up, a low alarm when somebody is hurt, a soft bell at day rollover. Nothing is ever carried by sound alone.",
    "settings.notifyNote":
      "Notifications cover inspection results, a promise due tomorrow, research coming online and a house sold — only while this tab is open (hidden is fine). There is no push service behind the game, so a closed tab hears nothing; the return report still tells the whole story. Permission is asked only here, when you switch them on.",
    "settings.notifyGranted": "Browser permission: granted.",
    "settings.notifyDenied":
      "Browser permission: blocked. The browser's site settings can unblock it; until then this switch stays off.",
    "settings.notifyDefault": "Browser permission: not asked yet — switching on asks.",
    "settings.notifyUnsupported": "This browser does not offer notifications.",
    "settings.install": "In the pocket — install & offline",
    "settings.installButton": "Install Trades Idle",
    "settings.installInstalled": "✓ Installed — playing from your home screen.",
    "settings.installNote":
      "Installed, the game opens full-screen from your home screen and plays offline — the whole site is cached on this device. Your career save already lives here in browser storage, so clearing site data erases it: export a save code from this tab as your backup. There is still no cloud save, and installing adds no push service.",
    "settings.installManualAndroid":
      "This browser has not offered an install prompt yet. On Android Chrome: menu ⋮ → “Install app” (or “Add to Home screen”).",
    "settings.installManualIos":
      "On iPhone or iPad Safari: Share → “Add to Home Screen”. The game then opens full-screen and plays offline.",
    "settings.offlineReady": "Offline cache ready.",
    "settings.offlinePending": "Offline cache fills after the first load on a connection.",
    "settings.installAccepted": "Installed — find Trades Idle on your home screen.",
    "settings.installDismissed": "No problem — the install button stays here in settings.",
    "settings.updateReady":
      "A new version just landed on site — close and reopen (or refresh) to play it. Your save carries over.",
    "town.title": "The town so far",
    "town.iso": "Isometric",
    "town.flat": "Flat grid",
    "town.viewLabel": "Town map view",
    "town.hint": "Tap a tile to name it. The subdivision climbs its street lot by lot; lit windows mean somebody's home.",
    "town.plate.halston.alt":
      "Watercolour of New Halston at golden hour: the water tower, the founders' hall, the sawmill on the creek, two framed houses, red maples and the white truck.",
    "town.plate.halston.caption": "New Halston — water tower, sawmill creek, houses on the climb.",
    "town.plate.portsable.alt":
      "Watercolour of Port Sable at dusk: the harbour wharf and crane, brick storefronts with lit windows, the cold-storage silo, a framed building under scaffold, gold maples and the white truck.",
    "town.plate.portsable.caption": "Port Sable — wharf, brick storefronts, work under scaffold.",
    "aegis.bastion": "The bastion",
    "aegis.defense": "Defense Rating",
    "aegis.integrity": "Bastion integrity",
    "aegis.saturation": "Resonance saturation",
    "aegis.pressure": "Rift pressure",
    "aegis.salvage": "Salvage on hand",
    "aegis.forecast": "A Rift is gathering",
    "aegis.breachIn": "breach in",
    "aegis.days": "days",
    "aegis.strength": "strength about",
    "aegis.quiet": "No Rift is gathering. The sky is only wrong, not yet open.",
    "aegis.history": "Intrusions weathered",
    "aegis.memorial": "The memorial",
    "aegis.keyart.alt":
      "Watercolour of the town under a broken sky: indigo storm and Rift-violet lightning over a scaffolded, sandbagged framed house, the white truck, the water tower beyond.",
    "aegis.keyart.caption": "Act II — the same town, altered. Building is the defence.",
    "aegis.creep": "Rift creep",
    "aegis.creepTiles": "tiles taken",
    "aegis.creepForecast": "spreading about",
    "aegis.creepPerDay": "tiles a day at today's pressure",
    "aegis.creepClean": "No creep stands here. The ground is clean — keep it that way.",
    "aegis.fortifications": "Fortifications",
    "aegis.condition": "condition",
    "aegis.tier": "tier",
    "aegis.build": "Build",
    "aegis.maxTier": "Fourth tier — there is no fifth",
    "aegis.repair": "Repair fortifications",
    "aegis.seal": "Seal creep back",
    "aegis.sealNote": "Up to 3 tiles, worked at the edge. Injury possible; nobody dies sealing.",
    "aegis.workUnderWay": "Work under way",
    "aegis.crewDays": "crew-days",
    "aegis.sovereign": "Sovereign sealing",
    "aegis.sovereignNote": "Sealed tiles toward the Sovereign threshold. Complete it and the Binding question is put — deferrable, permanent once accepted.",
    "aegis.upkeep": "upkeep",
    "aegis.exotics": "Exotic materials — never for sale",
    "aegis.expeditions": "Gate Expeditions",
    "aegis.expeditionNote": "Crew through the Gate for exotics. Risk printed before dispatch; nobody dies while you're away.",
    "aegis.dispatch": "Dispatch",
    "aegis.backDay": "back day",
    "aegis.beyondGate": "beyond the Gate",
    "aegis.bloomSeal": "Seal with Bloomsteel — 5 tiles",
    "aegis.bound": "The Binding holds — rifts are weather now",
    "aegis.sovereignArmed": "The Sovereign ledger is complete. The Binding question waits on the Site tab.",
    "aegis.resonance": "Resonance",
    "aegis.toolUpgrade": "Work the kit stranger",
    "aegis.keyart3.alt":
      "Watercolour of the town under a joined sky: an orbital ring and aurora over lit houses, crystal spires on the hill, red maples and the white truck.",
    "aegis.keyart3.caption": "Act III — the Binding. Calm, with dangers rising inside it.",
    "aegis.anchor": "The Anchor Station",
    "aegis.anchorNote":
      "The bound world's large process: four zones raised in order, advancing online and offline, paying the bastions back. Upkeep $25 a zone a day.",
    "aegis.anchorBuild": "Raise",
    "aegis.anchorOnline": "online since day",
    "aegis.anchorLocked": "comes first — nothing hangs from air",
    "aegis.drift": "Anchor drift",
    "aegis.stormForecast": "A resonance storm is gathering",
    "aegis.stormIn": "landing in",
    "aegis.stormsWeathered": "storms weathered",
    "aegis.stormNote": "Storms are weather: forecast, bounded, nobody hurt. Fortifications, Anchors and the station are the shelter.",
    "help.gotIt": "Got it",
    "help.note": "Note",
    "help.dismiss": "Dismiss note about",
    "view.site.label": "Site view",
    "view.site.work": "Active Work",
    "view.site.yard": "Yard & Orders",
    "view.site.books": "Schedule & Books",
    "view.crew.label": "Crew view",
    "view.crew.roster": "Roster & Tasks",
    "view.crew.policies": "Policies & Hire",
    "view.crew.away": "Away Plan",
    "ticker.label": "Your current task",
    "ticker.offTools": "Off the tools",
    "ticker.switch": "Switch to",
    "ticker.driving": "Driving to",
    "drawer.bodyCerts": "Body & cards",
    "picker.task": "Task",
    "picker.assignTo": "Assign to",
    "picker.addCrew": "Add crew…",
    "picker.grade": "Material grade",
    "picker.lotGrade": "Consumable grade",
    "picker.pinDay": "Pin to day…",
    "appetite.title": "Appetite",
    "appetite.light": "Light",
    "appetite.steady": "Steady",
    "appetite.loaded": "Loaded",
    "choice.paused": "⏸ Clock paused",
    "choice.waiting": "more waiting · no timer while you read",
    "picker.today": "Today",
    "picker.breaks": "Break policy",
    "picker.focus": "Focus trade",
    "picker.away": "While away",
    "picker.project": "Offline project",
    "picker.component": "Next component…",
    "picker.metric": "Metric",
    "picker.range": "Range",
    "picker.giveTo": "Give to…",
    "picker.specialty": "specialty",
    "jobs.contracts": "Contracts",
    "cashin.next": "Next cash in",
    "cashin.holdback": "Holdback release",
    "cashin.day": "day",
    "cashin.payroll": "Crew payroll here",
    "cashin.perDay": "/day",
    "tiles.jobs": "Jobs live",
    "tiles.crew": "Crew on",
    "tiles.cashIn": "Next cash-in",
    "tiles.none": "—",
    "status.onPromise": "On promise",
    "status.inspection": "Inspection booked",
    "status.dueToday": "Promise due today",
    "status.overdue": "Promise overdue",
    "status.stopped": "Stop-work",
    "status.faults": "Fixing faults",
    "status.complete": "Complete",
    "status.working": "Working",
    "glance.label": "At a glance",
    "action.liveShift": "Live Shift",
    "action.newGig": "New gig",
    "report.bastion": "The bastion, while you were away",
    "jobs.service": "Service gigs",
    "creation.tagline":
      "Start with $400 and a tool belt. Hang board, keep your cards current, and grow from labourer to contractor.",
    "creation.yourName": "Your name",
    "creation.companyName": "Company name",
    "creation.background": "How did you get into the trades?",
    "creation.founding": "First dibs — the founding",
    "creation.basement": "Dig the first basement",
    "creation.basementSub": "Earth first. +20 excavation XP — the town starts with your hole in it.",
    "creation.frame": "Frame the first structure",
    "creation.frameSub": "Timber first. +20 framing XP — the town starts with your walls standing.",
    "creation.onlyPick":
      "That's the only character pick. Your traits develop from how you play: the work makes you into someone, and experience rounds you out.",
    "creation.playMode": "Play mode",
    "creation.hardWinters": "Hard Winters — scenario starts",
    "creation.hardWintersSub":
      "Starting conditions, printed in full before you choose — never starting certifications or traits; those are still earned. Your background bonus still applies on top. Each goal is tracked on the Record tab; complete it for legacy, or let it lapse softly while the career continues.",
    "creation.hardWintersGoal": "Goal",
    "creation.hardWintersLegacy": "legacy on completion",
    "creation.market": "Starting market",
    "creation.soft": "Soft market",
    "creation.softSub": "Work is plentiful, payers are patient, and the season is forgiving while you find your feet.",
    "creation.fair": "Fair market",
    "creation.fairSub": "The trade as it is. Standard risk, standard terms.",
    "creation.hard": "Hard market",
    "creation.hardSub": "Lean margins, strict terms, thin work. For careers that want it earned the hard way.",
    "creation.weather":
      "The place sets the weather you start in — nothing more. Your certifications are earned on the tools, not picked here.",
    "creation.start": "Start work",
    "creation.career": "Career",
    "creation.careerSub":
      "Start as a labourer with $400. Work gigs, pass the interview, sign a sponsor, register the company.",
    "creation.foundingMode": "The Founding",
    "creation.foundingModeSub":
      "The town is a surveyed field of 36 souls and the founding fathers stake its first building on your hands. Live in it as it grows — Hamlet, Village, Town, City, Metropolis — with systems unlocking as the settlement earns them. A harder, richer start.",
    "creation.quick": "Quick start",
    "creation.quickSub": "Skip the opening: an owner from day one, open-ended.",
    "creation.heroAlt": "A small Ontario town job site at golden hour",
    "creation.stepWho": "Who",
    "creation.stepWhere": "Where",
    "creation.stepConfirm": "Confirm",
    "creation.stepWord": "Step",
    "creation.stepOf": "of",
    "creation.next": "Next",
    "creation.back": "Back",
    "creation.town": "The town",
    "creation.townName": "New Halston",
    "creation.townSub":
      "A small Ontario town that needs building. Port Sable, down the shore, opens later — earned, like everything else.",
    "creation.townFoundingSub":
      "A surveyed field of 36 souls, waiting on its first building. It grows as you build it.",
    "creation.confirmSub": "Here's the start you're choosing. Nothing is locked in until you tap Start work.",
    "creation.summaryName": "Name",
    "creation.summaryCompany": "Company",
    "creation.summaryBackground": "How you got in",
    "creation.summaryPath": "Starting path",
    "creation.summaryFirstDibs": "First dibs",
    "creation.summaryTown": "Town",
    "creation.summaryMarket": "Starting market",
    "creation.summaryCash": "Starting cash",
    "creation.summaryRep": "Reputation",
    "creation.importTitle": "Already have a career?",
    "creation.importSub": "Paste a save code from another device to carry that career over.",
    "creation.importButton": "Import from code",
    "creation.importBad": "That code didn't parse — nothing was changed.",
    "creation.whoSub":
      "Just the names. Where you start decides the rest — the work, the market, and how you got into the trades.",
    "creation.whereSub":
      "Pick a place to start. The place carries the play mode, the market, and your way in — one choice, printed in full on the card.",
    "creation.whereLegend": "Start where?",
    "creation.morePlaces": "More places — scenario starts",
    "creation.morePlacesSub":
      "Starting conditions, printed in full before you choose — never starting certifications or traits; those are still earned. Each goal is tracked on the Record tab; complete it for legacy, or let it lapse softly while the career continues.",
    "creation.place.halston": "New Halston",
    "creation.place.halstonSub":
      "A small Ontario town that needs building. Start as a labourer: work gigs, pass the interview, sign a sponsor, register the company. Port Sable, down the shore, opens later — earned, like everything else.",
    "creation.place.field": "The Field",
    "creation.place.fieldSub":
      "A surveyed field of 36 souls, and the founding fathers stake its first building on your hands. Live in it as it grows — Hamlet, Village, Town, City, Metropolis — with systems unlocking as the settlement earns them. A harder, richer start.",
    "creation.place.shop": "The Shop",
    "creation.place.shopSub":
      "An established firm with a crew and a job already awarded. Skip the opening: an owner from day one, open-ended.",
    "creation.modeCareer": "Labourer start",
    "creation.modeFounding": "Founding start",
    "creation.modeOwner": "Owner start",
    "creation.summaryPlace": "Starting place",
    "day.word": "Day",
    "season.Spring": "Spring",
    "season.Summer": "Summer",
    "season.Fall": "Fall",
    "season.Winter": "Winter",
    "economy.steady": "Steady",
    "economy.growth": "Growth",
    "economy.boom": "Boom",
    "economy.slowdown": "Slowdown",
  },
  fr: {
    "tab.site": "Chantier",
    "tab.city": "Ville",
    "tab.crew": "Équipe",
    "tab.skills": "Métiers",
    "tab.bids": "Offres",
    "tab.events": "Journal",
    "tab.cards": "Cartes",
    "tab.record": "Dossier",
    "tab.life": "Vie",
    "nav.main": "Principal",
    "header.reputation": "Réputation",
    "header.economy": "Économie",
    "header.credit": "Crédit",
    "header.wordOfMouth": "Bouche-à-oreille",
    "header.level": "Niv.",
    "banner.site.title": "Le chantier",
    "banner.site.sub": "Portée, matériaux et argent.",
    "banner.city.sub": "Une petite ville qui trouve encore ses repères. Elle grandit avec vous.",
    "banner.crew.title": "Votre équipe",
    "banner.crew.sub": "Embauchez, assignez et gardez les cartes à jour.",
    "banner.skills.title": "Compétences et formation",
    "banner.skills.sub": "Niveaux, bonus et ce qui se débloque ensuite.",
    "banner.bids.title": "Salle des plans",
    "banner.bids.sub": "Chiffrez le travail. Gagnez le travail.",
    "banner.events.title": "Journal de chantier",
    "banner.events.sub": "Tout ce que la journée vous a lancé.",
    "banner.cards.title": "Cartes d'apprentissage",
    "banner.cards.sub": "De vraies connaissances de la construction ontarienne, gagnées sur le chantier.",
    "banner.record.title": "Dossier de travail",
    "banner.record.sub": "Tout compte, et tout est consigné.",
    "banner.life.title": "Hors des heures",
    "banner.life.sub": "La carrière, c'est le travail. Ceci, c'est la vie dans laquelle elle doit tenir.",
    "settings.title": "Portes ouvertes — langue et accès",
    "settings.language": "Language / Langue",
    "settings.english": "English (Canada)",
    "settings.french": "Français (Canada)",
    "settings.textSize": "Taille du texte",
    "settings.contrast": "Contraste élevé",
    "settings.on": "Activé",
    "settings.off": "Désactivé",
    "settings.note":
      "La langue, la taille du texte et le contraste ne touchent que la présentation — la carrière en dessous se joue à l'identique. Les termes du métier (Red Seal, holdback, rough-in) restent en anglais avec une glose française au glossaire, comme on parle sur un chantier bilingue. Les villes, les gens et les firmes gardent leurs noms.",
    "settings.sound": "Sons du chantier",
    "settings.volume": "Volume",
    "settings.haptics": "Vibrations",
    "settings.notifications": "Notifications",
    "settings.soundNote":
      "Le son et les vibrations marquent des moments que le journal écrit déjà — marteau au début d'une tâche, monnaie au paiement, coup de l'inspecteur, carillon au niveau gagné, alarme grave quand quelqu'un se blesse, cloche douce au changement de jour. Rien ne repose jamais sur le son seul.",
    "settings.notifyNote":
      "Les notifications couvrent les résultats d'inspection, une promesse due demain, une recherche terminée et une maison vendue — seulement pendant que cet onglet est ouvert (caché, ça va). Aucun service push ne se cache derrière le jeu : un onglet fermé n'entend rien, et le rapport de retour raconte quand même tout. La permission se demande seulement ici, quand vous les activez.",
    "settings.notifyGranted": "Permission du navigateur : accordée.",
    "settings.notifyDenied":
      "Permission du navigateur : bloquée. Les réglages du site dans le navigateur peuvent la débloquer; d'ici là, cet interrupteur reste fermé.",
    "settings.notifyDefault": "Permission du navigateur : pas encore demandée — l'activation la demandera.",
    "settings.notifyUnsupported": "Ce navigateur n'offre pas les notifications.",
    "settings.install": "Dans la poche — installation et hors ligne",
    "settings.installButton": "Installer Trades Idle",
    "settings.installInstalled": "✓ Installé — vous jouez depuis l'écran d'accueil.",
    "settings.installNote":
      "Installé, le jeu s'ouvre plein écran depuis l'écran d'accueil et se joue hors ligne — tout le site est en cache sur cet appareil. Votre sauvegarde vit déjà ici, dans le stockage du navigateur : effacer les données du site l'efface aussi. Exportez un code de sauvegarde depuis cet onglet comme copie de secours. Il n'y a toujours pas de sauvegarde infonuagique, et l'installation n'ajoute aucun service push.",
    "settings.installManualAndroid":
      "Ce navigateur n'a pas encore offert d'invite d'installation. Sur Chrome Android : menu ⋮ → « Installer l'application » (ou « Ajouter à l'écran d'accueil »).",
    "settings.installManualIos":
      "Sur Safari iPhone ou iPad : Partager → « Sur l'écran d'accueil ». Le jeu s'ouvre alors plein écran et se joue hors ligne.",
    "settings.offlineReady": "Cache hors ligne prêt.",
    "settings.offlinePending": "Le cache hors ligne se remplit après le premier chargement avec connexion.",
    "settings.installAccepted": "Installé — retrouvez Trades Idle sur votre écran d'accueil.",
    "settings.installDismissed": "Pas de problème — le bouton d'installation reste ici, dans les réglages.",
    "settings.updateReady":
      "Une nouvelle version vient d'arriver sur le chantier — fermez et rouvrez (ou actualisez) pour y jouer. Votre sauvegarde suit.",
    "town.title": "La ville jusqu'ici",
    "town.iso": "Isométrique",
    "town.flat": "Grille plane",
    "town.viewLabel": "Vue de la carte de la ville",
    "town.hint": "Touchez une tuile pour la nommer. Le lotissement monte sa rue lot par lot; des fenêtres allumées, c'est quelqu'un à la maison.",
    "town.plate.halston.alt":
      "Aquarelle de New Halston à l'heure dorée : le château d'eau, la salle des fondateurs, la scierie au bord du ruisseau, deux maisons en charpente, des érables rouges et le camion blanc.",
    "town.plate.halston.caption": "New Halston — château d'eau, ruisseau de la scierie, maisons qui montent.",
    "town.plate.portsable.alt":
      "Aquarelle de Port Sable au crépuscule : le quai et la grue du port, des devantures de brique aux fenêtres allumées, le silo d'entreposage frigorifique, un bâtiment en charpente sous échafaudage, des érables dorés et le camion blanc.",
    "town.plate.portsable.caption": "Port Sable — quai, devantures de brique, chantier sous échafaudage.",
    "aegis.bastion": "Le bastion",
    "aegis.defense": "Cote de défense",
    "aegis.integrity": "Intégrité du bastion",
    "aegis.saturation": "Saturation de résonance",
    "aegis.pressure": "Pression de la Faille",
    "aegis.salvage": "Récupération en stock",
    "aegis.forecast": "Une Faille se rassemble",
    "aegis.breachIn": "brèche dans",
    "aegis.days": "jours",
    "aegis.strength": "force d'environ",
    "aegis.quiet": "Aucune Faille ne se rassemble. Le ciel est seulement faux, pas encore ouvert.",
    "aegis.history": "Intrusions traversées",
    "aegis.memorial": "Le mémorial",
    "aegis.keyart.alt":
      "Aquarelle de la ville sous un ciel brisé : tempête indigo et éclairs violet-Faille sur une maison en charpente échafaudée et ensachée, le camion blanc, le château d'eau au loin.",
    "aegis.keyart.caption": "Acte II — la même ville, altérée. Bâtir, c'est défendre.",
    "aegis.creep": "Corruption de la Faille",
    "aegis.creepTiles": "tuiles prises",
    "aegis.creepForecast": "avance d'environ",
    "aegis.creepPerDay": "tuiles par jour à la pression d'aujourd'hui",
    "aegis.creepClean": "Aucune corruption ici. Le sol est propre — gardez-le ainsi.",
    "aegis.fortifications": "Fortifications",
    "aegis.condition": "état",
    "aegis.tier": "palier",
    "aegis.build": "Bâtir",
    "aegis.maxTier": "Quatrième palier — il n'y en a pas de cinquième",
    "aegis.repair": "Réparer les fortifications",
    "aegis.seal": "Sceller la corruption",
    "aegis.sealNote": "Jusqu'à 3 tuiles, travaillées au bord. Blessure possible; personne ne meurt en scellant.",
    "aegis.workUnderWay": "Travaux en cours",
    "aegis.crewDays": "jours-équipe",
    "aegis.sovereign": "Scellement souverain",
    "aegis.sovereignNote": "Tuiles scellées vers le seuil souverain. Complétez-le et la question de la Liaison sera posée — reportable, permanente une fois acceptée.",
    "aegis.upkeep": "entretien",
    "aegis.exotics": "Matériaux exotiques — jamais à vendre",
    "aegis.expeditions": "Expéditions de la Porte",
    "aegis.expeditionNote": "Une équipe par la Porte pour des exotiques. Risque affiché avant le départ; personne ne meurt pendant votre absence.",
    "aegis.dispatch": "Envoyer",
    "aegis.backDay": "retour jour",
    "aegis.beyondGate": "au-delà de la Porte",
    "aegis.bloomSeal": "Sceller à l'acier-fleur — 5 tuiles",
    "aegis.bound": "La Liaison tient — les Failles sont de la météo maintenant",
    "aegis.sovereignArmed": "Le registre souverain est complet. La question de la Liaison attend dans l'onglet Chantier.",
    "aegis.resonance": "Résonance",
    "aegis.toolUpgrade": "Travailler le kit plus étrange",
    "aegis.keyart3.alt":
      "Aquarelle de la ville sous un ciel joint : un anneau orbital et des aurores au-dessus de maisons éclairées, des flèches de cristal sur la colline, des érables rouges et le camion blanc.",
    "aegis.keyart3.caption": "Acte III — la Liaison. Le calme, avec des dangers qui montent dedans.",
    "aegis.anchor": "La station d'ancrage",
    "aegis.anchorNote":
      "Le grand processus du monde lié : quatre zones levées en ordre, qui avancent en ligne et hors ligne, et remboursent les bastions. Entretien 25 $ par zone par jour.",
    "aegis.anchorBuild": "Lever",
    "aegis.anchorOnline": "en ligne depuis le jour",
    "aegis.anchorLocked": "vient d'abord — rien ne pend dans le vide",
    "aegis.drift": "Dérive de l'ancre",
    "aegis.stormForecast": "Une tempête de résonance se rassemble",
    "aegis.stormIn": "atterrissage dans",
    "aegis.stormsWeathered": "tempêtes traversées",
    "aegis.stormNote": "Les tempêtes, c'est de la météo : prévues, bornées, personne de blessé. Les fortifications, les Ancres et la station sont l'abri.",
    "help.gotIt": "Compris",
    "help.note": "Note",
    "help.dismiss": "Fermer la note sur",
    "view.site.label": "Vue du chantier",
    "view.site.work": "Travail actif",
    "view.site.yard": "Cour et commandes",
    "view.site.books": "Horaire et livres",
    "view.crew.label": "Vue de l'équipe",
    "view.crew.roster": "Équipe et tâches",
    "view.crew.policies": "Politiques et embauche",
    "view.crew.away": "Plan d'absence",
    "ticker.label": "Votre tâche actuelle",
    "ticker.offTools": "Hors des outils",
    "ticker.switch": "Passer à",
    "ticker.driving": "En route vers",
    "drawer.bodyCerts": "Corps et cartes",
    "picker.task": "Tâche",
    "picker.assignTo": "Assigner à",
    "picker.addCrew": "Ajouter un membre…",
    "picker.grade": "Qualité du matériau",
    "picker.lotGrade": "Qualité des consommables",
    "picker.pinDay": "Épingler au jour…",
    "appetite.title": "Appétit",
    "appetite.light": "Léger",
    "appetite.steady": "Régulier",
    "appetite.loaded": "Chargé",
    "choice.paused": "⏸ Horloge en pause",
    "choice.waiting": "en attente · aucun minuteur pendant la lecture",
    "picker.today": "Aujourd'hui",
    "picker.breaks": "Politique de pauses",
    "picker.focus": "Métier principal",
    "picker.away": "Pendant l'absence",
    "picker.project": "Projet hors ligne",
    "picker.component": "Prochaine composante…",
    "picker.metric": "Mesure",
    "picker.range": "Période",
    "picker.giveTo": "Donner à…",
    "picker.specialty": "spécialité",
    "jobs.contracts": "Contrats",
    "cashin.next": "Prochain encaissement",
    "cashin.holdback": "Libération de la retenue",
    "cashin.day": "jour",
    "cashin.payroll": "Paie de l'équipe ici",
    "cashin.perDay": "/jour",
    "tiles.jobs": "Chantiers actifs",
    "tiles.crew": "Équipe au travail",
    "tiles.cashIn": "Prochain encaissement",
    "tiles.none": "—",
    "status.onPromise": "Promesse tenue",
    "status.inspection": "Inspection prévue",
    "status.dueToday": "Promesse due aujourd'hui",
    "status.overdue": "Promesse en retard",
    "status.stopped": "Arrêt de travail",
    "status.faults": "Corrections en cours",
    "status.complete": "Terminé",
    "status.working": "En cours",
    "glance.label": "En un coup d'œil",
    "action.liveShift": "Quart en direct",
    "action.newGig": "Nouveau travail",
    "report.bastion": "Le bastion, pendant votre absence",
    "jobs.service": "Travaux de service",
    "creation.tagline":
      "Commencez avec 400 $ et une ceinture à outils. Posez du panneau, gardez vos cartes à jour, et passez de manœuvre à entrepreneur.",
    "creation.yourName": "Votre nom",
    "creation.companyName": "Nom de l'entreprise",
    "creation.background": "Comment êtes-vous entré dans les métiers?",
    "creation.founding": "Premier choix — la fondation",
    "creation.basement": "Creuser le premier sous-sol",
    "creation.basementSub": "La terre d'abord. +20 XP d'excavation — la ville commence avec votre trou dedans.",
    "creation.frame": "Charpenter la première structure",
    "creation.frameSub": "Le bois d'abord. +20 XP de charpente — la ville commence avec vos murs debout.",
    "creation.onlyPick":
      "C'est le seul choix de personnage. Vos traits se développent selon votre façon de jouer : le travail fait de vous quelqu'un, et l'expérience vous complète.",
    "creation.playMode": "Mode de jeu",
    "creation.hardWinters": "Grand froid — départs en scénario",
    "creation.hardWintersSub":
      "Des conditions de départ, imprimées au complet avant de choisir — jamais de certifications ni de traits de départ; ceux-là se gagnent encore. Votre bonus d'origine s'applique toujours par-dessus. Chaque objectif est suivi dans l'onglet Dossier; terminez-le pour de l'héritage, ou laissez-le expirer en douceur pendant que la carrière continue.",
    "creation.hardWintersGoal": "Objectif",
    "creation.hardWintersLegacy": "d'héritage à la réussite",
    "creation.market": "Marché de départ",
    "creation.soft": "Marché doux",
    "creation.softSub": "Le travail abonde, les payeurs sont patients et la saison pardonne pendant que vous prenez pied.",
    "creation.fair": "Marché juste",
    "creation.fairSub": "Le métier tel qu'il est. Risque standard, conditions standard.",
    "creation.hard": "Marché dur",
    "creation.hardSub": "Marges minces, conditions strictes, travail rare. Pour les carrières qui veulent tout gagner à la dure.",
    "creation.weather":
      "L'endroit fixe la météo de départ — rien de plus. Vos certifications se gagnent sur les outils, pas ici.",
    "creation.start": "Au travail",
    "creation.career": "Carrière",
    "creation.careerSub":
      "Commencez comme manœuvre avec 400 $. Enchaînez les contrats, passez l'entrevue, signez un parrain, enregistrez l'entreprise.",
    "creation.foundingMode": "La Fondation",
    "creation.foundingModeSub":
      "La ville est un champ arpenté de 36 âmes et les pères fondateurs misent son premier bâtiment sur vos mains. Vivez-y pendant qu'elle grandit — hameau, village, ville, cité, métropole — les systèmes se débloquant à mesure que l'établissement les mérite. Un départ plus dur et plus riche.",
    "creation.quick": "Départ rapide",
    "creation.quickSub": "Sautez l'ouverture : propriétaire dès le premier jour, sans fin imposée.",
    "creation.heroAlt": "Un chantier de petite ville ontarienne à l'heure dorée",
    "creation.stepWho": "Qui",
    "creation.stepWhere": "Où",
    "creation.stepConfirm": "Confirmer",
    "creation.stepWord": "Étape",
    "creation.stepOf": "sur",
    "creation.next": "Suivant",
    "creation.back": "Retour",
    "creation.town": "La ville",
    "creation.townName": "New Halston",
    "creation.townSub":
      "Une petite ville ontarienne qui a besoin d'être bâtie. Port Sable, plus bas sur la rive, s'ouvre plus tard — gagné, comme tout le reste.",
    "creation.townFoundingSub":
      "Un champ arpenté de 36 âmes, en attente de son premier bâtiment. Elle grandit à mesure que vous la bâtissez.",
    "creation.confirmSub": "Voici le départ que vous choisissez. Rien n'est verrouillé avant de toucher Au travail.",
    "creation.summaryName": "Nom",
    "creation.summaryCompany": "Entreprise",
    "creation.summaryBackground": "Comment vous êtes entré",
    "creation.summaryPath": "Parcours de départ",
    "creation.summaryFirstDibs": "Premier choix",
    "creation.summaryTown": "Ville",
    "creation.summaryMarket": "Marché de départ",
    "creation.summaryCash": "Argent de départ",
    "creation.summaryRep": "Réputation",
    "creation.importTitle": "Vous avez déjà une carrière?",
    "creation.importSub": "Collez un code de sauvegarde d'un autre appareil pour transporter cette carrière.",
    "creation.importButton": "Importer depuis le code",
    "creation.importBad": "Ce code ne s'est pas lu — rien n'a changé.",
    "creation.whoSub":
      "Juste les noms. L'endroit où vous commencez décide du reste — le travail, le marché et votre entrée dans les métiers.",
    "creation.whereSub":
      "Choisissez un endroit où commencer. L'endroit porte le mode de jeu, le marché et votre façon d'entrer — un seul choix, imprimé au complet sur la carte.",
    "creation.whereLegend": "Commencer où?",
    "creation.morePlaces": "Plus d'endroits — départs en scénario",
    "creation.morePlacesSub":
      "Des conditions de départ, imprimées au complet avant de choisir — jamais de certifications ni de traits de départ; ceux-là se gagnent encore. Chaque objectif est suivi dans l'onglet Dossier; terminez-le pour de l'héritage, ou laissez-le expirer en douceur pendant que la carrière continue.",
    "creation.place.halston": "New Halston",
    "creation.place.halstonSub":
      "Une petite ville ontarienne à bâtir. Commencez comme manœuvre : travaillez des contrats, passez l'entrevue, signez un parrain, enregistrez l'entreprise. Port Sable, plus bas sur la rive, ouvrira plus tard — gagné, comme tout le reste.",
    "creation.place.field": "Le Champ",
    "creation.place.fieldSub":
      "Un champ arpenté de 36 âmes, et les pères fondateurs misent son premier bâtiment sur vos mains. Vivez-y pendant qu'il grandit — hameau, village, ville, cité, métropole — avec des systèmes qui se débloquent à mesure que l'établissement les gagne. Un départ plus dur et plus riche.",
    "creation.place.shop": "L'Atelier",
    "creation.place.shopSub":
      "Une entreprise établie avec une équipe et un chantier déjà accordé. Sautez l'ouverture : propriétaire dès le premier jour, sans fin imposée.",
    "creation.modeCareer": "Départ manœuvre",
    "creation.modeFounding": "Départ fondation",
    "creation.modeOwner": "Départ propriétaire",
    "creation.summaryPlace": "Endroit de départ",
    "day.word": "Jour",
    "season.Spring": "Printemps",
    "season.Summer": "Été",
    "season.Fall": "Automne",
    "season.Winter": "Hiver",
    "economy.steady": "Stable",
    "economy.growth": "Croissance",
    "economy.boom": "Boom",
    "economy.slowdown": "Ralentissement",
  },
} as const;

export type StringKey = keyof (typeof STRINGS)["en"];

/** Chrome strings. Missing French falls back to English — and
 * `missingFrKeys` lets a test prove there are none. */
export function t(lang: Language, key: StringKey): string {
  const table = STRINGS[lang] as Record<string, string>;
  return table[key] ?? STRINGS.en[key] ?? key;
}

export const CHROME_KEYS = Object.keys(STRINGS.en) as StringKey[];
export const missingFrKeys = (): StringKey[] =>
  CHROME_KEYS.filter((k) => !(k in STRINGS.fr) || !STRINGS.fr[k as keyof typeof STRINGS.fr]);

/* ---------- Locale formatting ---------- */

/** fr-CA grouping: spaces for thousands, comma for decimals. */
export function formatNumber(lang: Language, n: number, compact: boolean): string {
  const rounded = Math.round(n);
  if (compact && Math.abs(rounded) >= 10_000) {
    const units: [number, string, string][] = [
      [1_000_000_000, "B", "G"],
      [1_000_000, "M", "M"],
      [1_000, "K", "k"],
    ];
    for (const [size, en, fr] of units) {
      if (Math.abs(rounded) >= size) {
        const v = rounded / size;
        let text = Math.abs(v) >= 100 ? String(Math.round(v)) : v.toFixed(1).replace(/\.0$/, "");
        if (lang === "fr") text = text.replace(".", ",");
        return `${text}${lang === "fr" ? fr : en}`;
      }
    }
  }
  return rounded.toLocaleString(lang === "fr" ? "fr-CA" : "en-CA");
}

/** en-CA: $1,234 · fr-CA: 1 234 $ (dollar sign follows). */
export function formatMoneyLang(lang: Language, n: number, compact: boolean): string {
  const abs = formatNumber(lang, Math.abs(n), compact);
  const sign = n < 0 ? "-" : "";
  return lang === "fr" ? `${sign}${abs} $` : `${sign}$${abs}`;
}

/** Glance money (v1.50): always compact, signed on request —
 * en "+$2.1K", fr "+2,1 k$" (comma decimal, space before k$). */
export function formatCompactMoneyLang(lang: Language, n: number, signed = false): string {
  const sign = n < 0 ? "-" : signed && n > 0 ? "+" : "";
  const abs = Math.abs(n);
  const units: [number, string, string][] = [
    [1_000_000_000, "B", "G"],
    [1_000_000, "M", "M"],
    [1_000, "K", "k"],
  ];
  for (const [size, en, fr] of units) {
    if (abs >= size) {
      const v = abs / size;
      let text = v >= 100 ? String(Math.round(v)) : v.toFixed(1).replace(/\.0$/, "");
      if (lang === "fr") return `${sign}${text.replace(".", ",")} ${fr}$`;
      return `${sign}$${text}${en}`;
    }
  }
  return lang === "fr" ? `${sign}${Math.round(abs)} $` : `${sign}$${Math.round(abs)}`;
}

/** Game clock: en "Day 12 · 07:30", fr "Jour 12 · 7 h 30". */
export function formatClockLang(lang: Language, time: number, day: number): string {
  const mins = time % 1440;
  const h = Math.floor(mins / 60);
  const m = Math.floor(mins % 60);
  return lang === "fr"
    ? `${t(lang, "day.word")} ${day} · ${h} h ${String(m).padStart(2, "0")}`
    : `${t(lang, "day.word")} ${day} · ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export const seasonLabel = (lang: Language, season: string): string =>
  t(lang, `season.${season}` as StringKey);

export const economyLabel = (lang: Language, phase: string): string =>
  t(lang, `economy.${phase}` as StringKey);

/* ---------- The phrase table (gettext-style) ----------
 * English source segment → Canadian French. Exact segments win;
 * inside interpolated sentences the longest phrases win. Proper
 * nouns are absent on purpose. Terms of art keep their English
 * with a gloss in GLOSSARY_FR below. */

export const PHRASES: Record<string, string> = {
  // Tabs, banners, header leftovers
  "The job site": "Le chantier",
  "Scope, materials and money.": "Portée, matériaux et argent.",
  "Your crew": "Votre équipe",
  "Hire, assign and keep the cards current.": "Embauchez, assignez et gardez les cartes à jour.",
  "Skills & training": "Compétences et formation",
  "Skills &amp; training": "Compétences et formation",
  "Levels, bonuses and what unlocks next.": "Niveaux, bonus et ce qui se débloque ensuite.",
  "Plan room": "Salle des plans",
  "Price the work. Win the work.": "Chiffrez le travail. Gagnez le travail.",
  "Site log": "Journal de chantier",
  "Everything the day threw at you.": "Tout ce que la journée vous a lancé.",
  "Learning cards": "Cartes d'apprentissage",
  "Real Ontario construction knowledge, earned on site.":
    "De vraies connaissances de la construction ontarienne, gagnées sur le chantier.",
  "Work record": "Dossier de travail",
  "Everything counts, and everything is remembered.": "Tout compte, et tout est consigné.",
  "Off the clock": "Hors des heures",
  "The career is the job. This is the life it has to fit inside.":
    "La carrière, c'est le travail. Ceci, c'est la vie dans laquelle elle doit tenir.",
  Reputation: "Réputation",
  Credit: "Crédit",
  "Word of mouth": "Bouche-à-oreille",
  "Got it": "Compris",
  Scope: "Portée",
  // Roles, trades, skills
  Labourer: "Manœuvre",
  Apprentice: "Apprenti",
  Journeyperson: "Compagnon",
  Foreman: "Contremaître",
  "Project manager": "Chargé de projet",
  Framer: "Charpentier",
  Roofer: "Couvreur",
  "HVAC hand": "Technicien CVAC",
  "Layout hand": "Traceur",
  "Board hanger": "Poseur de panneau",
  Taper: "Tireur de joints",
  Insulator: "Poseur d'isolant",
  "Material handler": "Manutentionnaire",
  "General hand": "Ouvrier polyvalent",
  Estimating: "Estimation",
  Ordering: "Commandes",
  Logistics: "Logistique",
  Framing: "Charpente",
  Layout: "Traçage",
  "Board hanging": "Pose de panneau",
  "Taping and finishing": "Joints et finition",
  Insulation: "Isolation",
  Excavation: "Excavation",
  Surveying: "Arpentage",
  Plumbing: "Plomberie",
  Electrical: "Électricité",
  Forming: "Coffrage",
  "Pouring & finishing": "Coulée et finition",
  "Pouring &amp; finishing": "Coulée et finition",
  Roofing: "Toiture",
  "HVAC / sheet metal": "CVAC / tôle",
  Painting: "Peinture",
  Cabinetry: "Armoires",
  Appliances: "Électroménagers",
  "Finishing carpentry": "Menuiserie de finition",
  Supervision: "Supervision",
  Bidding: "Soumissions",
  Negotiation: "Négociation",
  "Quality control": "Contrôle de la qualité",
  Safety: "Sécurité",
  Hiring: "Embauche",
  Procurement: "Approvisionnement",
  Field: "Terrain",
  Management: "Gestion",
  // Tasks
  Idle: "Inactif",
  "Stock floors": "Approvisionner les étages",
  Excavate: "Excaver",
  "Frame walls": "Charpenter les murs",
  Insulate: "Isoler",
  "Hang walls": "Poser les murs",
  "Hang ceilings": "Poser les plafonds",
  Tape: "Tirer les joints",
  "Fix inspection faults": "Corriger les défauts d'inspection",
  "HVAC service call": "Appel de service CVAC",
  "Survey lot": "Arpenter le lot",
  "Clear lot": "Défricher le lot",
  "Dig basement": "Creuser le sous-sol",
  // Certs & courses (terms of art keep English where the card does)
  "Worker safety awareness": "Sensibilisation à la sécurité des travailleurs",
  "Working at Heights": "Travail en hauteur",
  "Working at heights": "Travail en hauteur",
  "First aid and CPR": "Secourisme et RCR",
  "Elevated work platform": "Plateforme de travail élévatrice",
  "Forklift operator": "Opérateur de chariot élévateur",
  "Supervisor training": "Formation de superviseur",
  "Firestopping Ticket": "Carte de coupe-feu",
  "Energy Advisor": "Conseiller en énergie",
  "Trade certificate": "Certificat de métier",
  "Red Seal Endorsement": "Mention Sceau rouge",
  "Estimating Mastery": "Maîtrise de l'estimation",
  "Business Administration": "Administration des affaires",
  "Blueprint Reading": "Lecture de plans",
  "Safety Leadership": "Leadership en sécurité",
  "Night school": "École du soir",
  // Traits & backgrounds
  "Safety-minded": "Soucieux de la sécurité",
  "Detail-oriented": "Minutieux",
  Networker: "Réseauteur",
  "Skill-oriented": "Axé sur le métier",
  "Money-motivated": "Motivé par l'argent",
  Passionate: "Passionné",
  "Bull-headed": "Tête dure",
  "Old school": "Vieille école",
  "Shop class stuck": "L'atelier m'est resté",
  "Family business": "Entreprise familiale",
  "Needed the money": "Il fallait l'argent",
  "Second career": "Deuxième carrière",
  "Starting over": "Recommencer à zéro",
  // Grades, equipment, packages
  Economy: "Économique",
  Standard: "Standard",
  Premium: "Premium",
  Excavator: "Excavatrice",
  "Concrete pump truck": "Camion-pompe à béton",
  "Trench box & pump": "Caisson de tranchée et pompe",
  "Trench box &amp; pump": "Caisson de tranchée et pompe",
  "Scaffold & lift package": "Échafaudage et nacelle",
  "Scaffold &amp; lift package": "Échafaudage et nacelle",
  Telehandler: "Chariot télescopique",
  "Brick & block veneer": "Placage de brique et bloc",
  "Brick &amp; block veneer": "Placage de brique et bloc",
  "Windows & glass": "Fenêtres et vitrage",
  "Windows &amp; glass": "Fenêtres et vitrage",
  Board: "Panneau",
  Lumber: "Bois d'œuvre",
  Components: "Composantes",
  Food: "Nourriture",
  // Town stages & industry
  "The Field": "Le champ",
  Hamlet: "Hameau",
  Village: "Village",
  Town: "Ville",
  City: "Cité",
  Metropolis: "Métropole",
  Population: "Population",
  Housing: "Logement",
  Jobs: "Emplois",
  Power: "Électricité (réseau)",
  Water: "Eau",
  Factory: "Usine",
  "Farm industry": "Industrie agricole",
  "Shopping mall": "Centre commercial",
  "Lumber mill": "Scierie",
  "Board plant": "Usine de panneau",
  "Feed mill": "Meunerie",
  "Cold storage": "Entrepôt frigorifique",
  "Barns & silos": "Granges et silos",
  "Barns &amp; silos": "Granges et silos",
  "Land & drainage": "Terres et drainage",
  "Land &amp; drainage": "Terres et drainage",
  Interiors: "Intérieurs",
  "Structure & shell": "Structure et enveloppe",
  "Structure &amp; shell": "Structure et enveloppe",
  "Site & shell": "Site et enveloppe",
  "Site &amp; shell": "Site et enveloppe",
  "Production floor": "Plancher de production",
  "Fit-out & finishing": "Aménagement et finition",
  "Fit-out &amp; finishing": "Aménagement et finition",
  "Fit-out & packing": "Aménagement et emballage",
  "Fit-out &amp; packing": "Aménagement et emballage",
  "Fit-out & services": "Aménagement et services",
  "Fit-out &amp; services": "Aménagement et services",
  // Groundwork sequence
  Clearing: "Défrichage",
  "Underground plumbing": "Plomberie souterraine",
  "Underground electrical": "Électricité souterraine",
  Pouring: "Coulée",
  "Backfill & grade": "Remblai et nivellement",
  "Backfill &amp; grade": "Remblai et nivellement",
  "Rough-in plumbing": "Plomberie brute",
  "Rough-in HVAC": "Conduits bruts (CVAC)",
  "Rough-in electrical": "Électricité brute",
  "Furnace & AC set": "Installation fournaise et climatisation",
  "Furnace &amp; AC set": "Installation fournaise et climatisation",
  Finishing: "Finition",
  "Final inspection": "Inspection finale",
  "Deficiency closure": "Fermeture des déficiences",
  "Close deficiencies": "Fermer les déficiences",
  "Deficiencies closed": "Déficiences fermées",
  // Magnate
  "Drone survey": "Arpentage par drone",
  "Robotic layout": "Traçage robotisé",
  "Panelized walls": "Murs en panneaux préfabriqués",
  "Radiant heating": "Chauffage radiant",
  "Prefab bathroom pods": "Modules de salle de bain préfabriqués",
  "Digital models (BIM)": "Modèles numériques (BIM)",
  "Mass timber": "Bois massif",
  "Renewables & energy scores": "Énergies renouvelables et cotes énergétiques",
  "Renewables &amp; energy scores": "Énergies renouvelables et cotes énergétiques",
  "Build a street": "Bâtir une rue",
  "A hundred families": "Cent familles",
  "Make it here": "Fabriqué ici",
  "The clean book": "Le dossier sans faute",
  "Raise a city": "Élever une cité",
  "A year nobody got hurt": "Une année sans blessure",
  "The lineage": "La lignée",
  "The net-zero street": "La rue carboneutre",
  "The Magnate": "Le magnat",
  "Tech tree": "Arbre technologique",
  "Magnate challenges": "Défis du magnat",
  Legacy: "Héritage",
  // Common buttons & labels
  Hire: "Embaucher",
  Accept: "Accepter",
  Decline: "Refuser",
  "Get offers": "Obtenir des offres",
  Subcontracting: "Sous-traitance",
  "Drive there": "Conduire là-bas",
  "You're here": "Vous êtes ici",
  Dispatch: "Répartition",
  "Pin to day": "Épingler au jour",
  Unpin: "Désépingler",
  "The Calendar": "Le calendrier",
  "The foreman plans the week — phases flow around inspection waits, and the strip above is the readout. You set the appetite; pin a phase yourself only to override. Buffer is not laziness.":
    "Le contremaître planifie la semaine — les phases coulent autour des attentes d'inspection, et la bande ci-dessus est le résumé. Vous réglez l'appétit; épinglez une phase vous-même seulement pour passer outre. Le tampon n'est pas de la paresse.",
  "One promise at a time, buffer everywhere. Lower income, calm calendar.":
    "Une promesse à la fois, du tampon partout. Revenu moindre, calendrier calme.",
  "Promises kept with buffer. The foreman plans around inspection waits.":
    "Promesses tenues avec tampon. Le contremaître planifie autour des attentes d'inspection.",
  "Deliberate stacking: more sites than hands, strain and dock risk up front.":
    "Empilement délibéré : plus de sites que de mains, tension et risque de retenue affichés d'avance.",
  "Foreman's plan — replans every morning around inspection waits.":
    "Plan du contremaître — replanifié chaque matin autour des attentes d'inspection.",
  "Your override — honoured until cleared or done.":
    "Votre passage outre — honoré jusqu'à effacement ou achèvement.",
  "Override the foreman: pin a phase to a day and the plan honours it until cleared or done.":
    "Passez outre le contremaître : épinglez une phase à un jour et le plan l'honore jusqu'à effacement ou achèvement.",
  "Nothing to plan — hold a gig, win a contract, or buy the subdivision and the foreman's plan appears here.":
    "Rien à planifier — prenez un contrat, gagnez un chantier ou achetez le lotissement et le plan du contremaître paraîtra ici.",
  "Take your time — no timer while you read.":
    "Prenez votre temps — aucun minuteur pendant la lecture.",
  "Premium spec": "Spécification premium",
  Complete: "Terminé",
  Excavated: "Excavé",
  Framed: "Charpenté",
  Insulated: "Isolé",
  "Walls hung": "Murs posés",
  "Ceilings hung": "Plafonds posés",
  Taped: "Joints tirés",
  "HVAC repair": "Réparation CVAC",
  Training: "Formation",
  "Best there is": "Le meilleur qui soit",
  "The founding fathers": "Les pères fondateurs",
  Streak: "Série",
  "Contracts completed": "Contrats terminés",
  "Funded so far": "Financé jusqu'ici",
  "Within reach": "À portée",
  "Out of reach for now": "Hors de portée pour l'instant",
  "Requires COR": "Exige COR",
  Scenario: "Scénario",
  Collection: "Collection",
  "🔒 Locked": "🔒 Verrouillé",
  "On a real site": "Sur un vrai chantier",
  Unlock: "Déblocage",
  Materials: "Matériaux",
  Finances: "Finances",
  "in the yard": "dans la cour",
  "on the floor": "sur le plancher",
  "on order": "en commande",
  "bundles in the yard": "paquets dans la cour",
  "bundles on the floor": "paquets sur le plancher",
  "bundles on order": "paquets en commande",
  "Line of credit limit": "Limite de la marge de crédit",
  Used: "Utilisé",
  Available: "Disponible",
  "Union dues": "Cotisations syndicales",
  "Office overhead": "Frais généraux de bureau",
  "Money owed to you": "Argent qu'on vous doit",
  "The Live Shift": "Le quart en direct",
  "Live Shift": "Quart en direct",
  "Start Live Shift": "Commencer le quart en direct",
  Flow: "Fluidité",
  "Toolbox talk": "Causerie de sécurité",
  "Give it": "La donner",
  "Shift objectives": "Objectifs du quart",
  "Crew on this job": "Équipe sur ce travail",
  "Nobody assigned to this job.": "Personne d'assigné à ce travail.",
  "Run the box": "Passer la boîte",
  "End shift &amp; settle": "Terminer le quart et régler",
  "Getting started": "Pour commencer",
  "Gigs completed": "Contrats terminés",
  Hours: "Heures",
  Savings: "Épargne",
  "The sponsors are calling": "Les parrains appellent",
  "Book an interview": "Réserver une entrevue",
  "Register the business": "Enregistrer l'entreprise",
  "No gig on the go. The Bids tab is your gig board.":
    "Aucun contrat en cours. L'onglet Soumissions est votre tableau de contrats.",
  "Your paycheque": "Votre paie",
  "Personal cash": "Argent personnel",
  "Your money": "Votre argent",
  Truck: "Camion",
  Condition: "État",
  "Your body": "Votre corps",
  Wear: "Usure",
  "Home front": "Front domestique",
  Balance: "Équilibre",
  Progress: "Progrès",
  "COR certification": "Certification COR",
  Trajectory: "Trajectoire",
  "Compact numbers (K/M/B)": "Nombres compacts (k/M/G)",
  "Lifetime counters": "Compteurs à vie",
  "sq ft framed": "pi² charpentés",
  "sq ft hung": "pi² posés",
  "sq ft taped": "pi² de joints",
  billed: "facturé",
  "projects done": "projets terminés",
  "incident-free days": "jours sans incident",
  "Level 5 finishes": "Finitions de niveau 5",
  Incidents: "Incidents",
  Scrutiny: "Surveillance",
  Bankruptcies: "Faillites",
  People: "Gens",
  "What you've learned": "Ce que vous avez appris",
  Cards: "Cartes",
  "No cards yet. They unlock the moment the lesson happens on your sites.":
    "Pas encore de cartes. Elles se débloquent au moment où la leçon se vit sur vos chantiers.",
  "projects completed": "projets terminés",
  "sq ft worked": "pi² travaillés",
  "incidents survived": "incidents traversés",
  "callbacks honoured": "rappels honorés",
  "orders placed": "commandes passées",
  "courses completed": "cours terminés",
  "Legacy score": "Pointage d'héritage",
  "Known as": "Connu comme",
  Retirements: "Retraites",
  "Retire the company": "Retirer l'entreprise",
  "Retire and start fresh": "Prendre sa retraite et recommencer",
  "Move your save": "Déplacer votre sauvegarde",
  "Export save code": "Exporter le code de sauvegarde",
  "Import from code": "Importer depuis un code",
  "Bids lost to rivals": "Soumissions perdues aux rivaux",
  "Own fault": "Votre faute",
  "Employer's mistake": "Erreur de l'employeur",
  "Company call": "Décision de l'entreprise",
  "The ledger": "Le grand livre",
  "Nothing on file yet. History is written by working.":
    "Rien au dossier encore. L'histoire s'écrit en travaillant.",
  Achievements: "Réalisations",
  Earned: "Gagné",
  "not yet": "pas encore",
  Codex: "Codex",
  "Heirloom kit": "Kit d'héritage",
  "Best finish": "Meilleure finition",
  "Finishes by level": "Finitions par niveau",
  "People in the ledger": "Gens au grand livre",
  "Founding fathers": "Pères fondateurs",
  "Glossary — the trade's own words": "Glossaire — les mots du métier",
  "Today's pace": "Rythme du jour",
  "Last settled day": "Dernier jour réglé",
  "All time": "Depuis toujours",
  "Self-sufficiency": "Autosuffisance",
  Next: "Ensuite",
  "Where you're based": "Votre base",
  "The town so far": "La ville jusqu'ici",
  "Nothing built yet. The first building you finish will stand here.":
    "Rien de bâti encore. Le premier bâtiment que vous terminerez se tiendra ici.",
  "Give back": "Redonner",
  "Funded ✓": "Financé ✓",
  "Put idle crew on it": "Mettre l'équipe libre dessus",
  "Build from the ground up": "Bâtir depuis le sol",
  "later slice": "tranche ultérieure",
  "Build log": "Journal de construction",
  "Build log is blank. The first entry is the survey.":
    "Le journal de construction est vide. La première entrée, c'est l'arpentage.",
  "Siding built ✓": "Voie de service bâtie ✓",
  "The supply web — towns feeding towns": "Le réseau d'approvisionnement — les villes se nourrissent",
  "Specialist packages — masonry & glazing": "Forfaits de spécialistes — maçonnerie et vitrage",
  "Specialist packages — masonry &amp; glazing": "Forfaits de spécialistes — maçonnerie et vitrage",
  "(subcontractor firms; specialists stay specialists)":
    "(firmes sous-traitantes; les spécialistes restent spécialistes)",
  "Iron — equipment fleet": "Fer — parc d'équipement",
  "Standing with the GCs": "Réputation auprès des entrepreneurs généraux",
  "Community projects funded": "Projets communautaires financés",
  "Town trade": "Commerce de la ville",
  Developments: "Développements",
  "TOTAL": "TOTAL",
  "Next unlocks": "Prochains déblocages",
  "Crew levels": "Niveaux de l'équipe",
  "Labour model": "Modèle de main-d'œuvre",
  "Open shop": "Atelier ouvert",
  Union: "Syndicat",
  "The body": "Le corps",
  Breaks: "Pauses",
  "Offline project — one at a time": "Projet hors ligne — un à la fois",
  "Components — stop importing, start producing": "Composantes — cesser d'importer, commencer à produire",
  "While you're away": "Pendant votre absence",
  "Your focus trade": "Votre métier de concentration",
  "Who goes where": "Qui va où",
  "Nothing slipped at home while you were away.": "Rien n'a glissé à la maison pendant votre absence.",
  "Foreman's grade:": "Note du contremaître :",
  "It opened while you were away.": "Il a ouvert pendant votre absence.",
  "Jobs up, people arriving, housing demand following — check the plan room.":
    "Emplois en hausse, gens qui arrivent, demande de logement qui suit — vérifiez la salle des plans.",
  "Your policies, while you were away": "Vos politiques, pendant votre absence",
  "Your calendar, while you were away": "Votre calendrier, pendant votre absence",
  "Welcome back": "Bon retour",
  "Back to work": "Retour au travail",
  Delegation: "Délégation",
};

/** Long system paragraphs, translated whole (exact segments). */
Object.assign(PHRASES, {
  "is the yard-to-floor step: deliveries land in the yard first, then a worker assigned to Stock floors in the Crew tab moves board and lumber onto the floor, where framing and hanging can use them.":
    "est l'étape cour-vers-plancher : les livraisons arrivent d'abord dans la cour, puis un ouvrier assigné à Approvisionner les étages dans l'onglet Équipe déplace panneau et bois sur le plancher, où la charpente et la pose peuvent s'en servir.",
  "Credit nearly exhausted — bankruptcy hits if the line is overrun at day's end.":
    "Crédit presque épuisé — la faillite frappe si la marge est dépassée en fin de journée.",
  "Interest 0.15%/day on what you use. Your limit grows with reputation.":
    "Intérêt de 0,15 %/jour sur ce que vous utilisez. Votre limite grandit avec la réputation.",
  "Work one shift in real time — about 32 minutes at 15× clock. A toolbox talk, three objectives, a live event stream, and the taping box: hands-on work is the only way a finish reaches Level 5. Bonuses only — leave any time, lose nothing.":
    "Travaillez un quart en temps réel — environ 32 minutes à horloge 15×. Une causerie de sécurité, trois objectifs, un flux d'événements en direct et la boîte à joints : le travail manuel est la seule façon d'amener une finition au niveau 5. Bonus seulement — partez quand vous voulez, ne perdez rien.",
  "Win a contract first — a live shift needs a job to stand on.":
    "Gagnez d'abord un contrat — un quart en direct a besoin d'un travail où se tenir.",
  "The job's done. Settle the shift and collect what's earned.":
    "Le travail est fait. Réglez le quart et ramassez ce qui est gagné.",
  "Three minutes at the trailer door sets the day's terms. The event stream starts once the talk is given.":
    "Trois minutes à la porte de la roulotte fixent les conditions du jour. Le flux d'événements commence une fois la causerie donnée.",
  "Ending early pays the same per objective earned. No streaks, no decay, no penalties — quitting time is quitting time.":
    "Finir tôt paie le même tarif par objectif gagné. Pas de séries, pas de décroissance, pas de pénalités — l'heure de partir, c'est l'heure de partir.",
  "Pick a gig from the Bids tab. Every job is graded on quality, speed, safety and waste.":
    "Choisissez un contrat dans l'onglet Soumissions. Chaque travail est noté sur la qualité, la vitesse, la sécurité et le gaspillage.",
  "Any truck softens the commute (fatigue ×0.85); no truck grinds it (×1.08). Reliable wheels (tier 2+) add ×1.05 in the field. Worked weeks wear the condition down; under 35 it can strand you for two days.":
    "N'importe quel camion adoucit le trajet (fatigue ×0,85); sans camion, il use (×1,08). Des roues fiables (niveau 2+) ajoutent ×1,05 sur le terrain. Les semaines travaillées usent l'état; sous 35, il peut vous laisser en plan deux jours.",
  "Field work adds wear (+0.55 a day); days off the tools shed it (−2 a day). At 60 you work at ×0.9; at 80, ×0.8 — and injuries come a third easier. Physio takes 16 points off, once a week.":
    "Le travail de terrain ajoute de l'usure (+0,55 par jour); les jours hors outils l'enlèvent (−2 par jour). À 60, vous travaillez à ×0,9; à 80, ×0,8 — et les blessures viennent un tiers plus facilement. La physio enlève 16 points, une fois par semaine.",
  "Worked days cost the home front 1.6; days off the tools give back 5. A supported home (65+) sharpens you — your XP comes ×1.05. A strained one (30 or under) dulls everything to ×0.92, and budget day gets hard.":
    "Les jours travaillés coûtent 1,6 au front domestique; les jours hors outils redonnent 5. Une maison soutenante (65+) vous aiguise — votre XP vient à ×1,05. Une maison tendue (30 ou moins) émousse tout à ×0,92, et le jour du budget devient dur.",
  "Evenings in a classroom while the body keeps the day's wear a little longer (+0.2 a day). The skills land when the course completes.":
    "Des soirées en classe pendant que le corps garde l'usure du jour un peu plus longtemps (+0,2 par jour). Les compétences arrivent quand le cours se termine.",
  "Evening courses for the person holding the tools — the skills the tools alone don't teach. One at a time; tuition rises 25% with each repeat.":
    "Des cours du soir pour la personne qui tient les outils — les compétences que les outils seuls n'enseignent pas. Un à la fois; les frais montent de 25 % à chaque reprise.",
  "COR certified — the big GCs take your calls now. True North and Harbourline's largest tenders (15,000+ sq ft) are open to your bids, and the shortlist there is short: your win chance on gated work runs +4%.":
    "Certifié COR — les grands entrepreneurs généraux prennent vos appels maintenant. Les plus gros appels d'offres de True North et Harbourline (15 000 pi² et plus) sont ouverts à vos soumissions, et la liste courte y est courte : votre chance de gagner le travail gardé monte de +4 %.",
  "An audit-based safety certification. True North and Harbourline only open their biggest tenders (15,000+ sq ft commercial) to COR firms. Applying needs player Safety level 8 — or the Safety Leadership course — and a safety record that can survive scrutiny.":
    "Une certification de sécurité par audit. True North et Harbourline n'ouvrent leurs plus gros appels d'offres (15 000 pi² commerciaux et plus) qu'aux firmes COR. Postuler exige Sécurité niveau 8 — ou le cours Leadership en sécurité — et un dossier de sécurité qui survit à l'examen.",
  "Compacting only changes how big numbers read — $12.4K instead of $12,400 — never what they are. Full figures stay in tooltips.":
    "Compacter ne change que la lecture des gros nombres — 12,4 k$ au lieu de 12 400 $ — jamais ce qu'ils sont. Les chiffres complets restent en infobulle.",
  "The named few whose opinion of you is a business asset — or a liability. They move between companies over a career and take what they think of you with them: favours follow the person, not the logo.":
    "Les quelques noms dont l'opinion de vous est un actif d'affaires — ou un passif. Ils changent d'entreprise au fil d'une carrière et emportent ce qu'ils pensent de vous : les faveurs suivent la personne, pas le logo.",
  "Legacy accrues from finished buildings, honoured callbacks, profitable developments and funded community projects. It never washes off.":
    "L'héritage s'accumule des bâtiments terminés, des rappels honorés, des développements rentables et des projets communautaires financés. Il ne s'efface jamais.",
  "Export a code and paste it on another device to carry this career over. Importing replaces the career on this device.":
    "Exportez un code et collez-le sur un autre appareil pour y transporter cette carrière. Importer remplace la carrière sur cet appareil.",
  "Beyond GC and developer sits the magnate stage: research into how building itself is done, and challenges measured in streets and families. Earned, never picked:":
    "Au-delà de l'entrepreneur général et du développeur siège le stade du magnat : la recherche sur la façon même de bâtir, et des défis mesurés en rues et en familles. Gagné, jamais choisi :",
  "The skyline your build logs wrote. There is no next stage — only keeping it standing.":
    "La silhouette que vos journaux de construction ont écrite. Il n'y a pas de prochain stade — seulement le garder debout.",
  "Switching towns refreshes the plan room with local work. Jobs already running are unaffected — each one belongs to the town it was won in.":
    "Changer de ville rafraîchit la salle des plans avec du travail local. Les travaux en cours ne sont pas touchés — chacun appartient à la ville où il a été gagné.",
  "Needs steer the plan room: a town short on housing tenders houses; short on jobs, it tenders workplaces. Power and water wear down a little daily, and dip when a big building opens.":
    "Les besoins orientent la salle des plans : une ville courte en logement lance des maisons; courte en emplois, des lieux de travail. L'électricité et l'eau s'usent un peu chaque jour, et baissent quand un gros bâtiment ouvre.",
  "Your own subdivision posts its next tasks here, in order — gig ordering by demand. Put idle crew on a need, or sub it at a fixed price (draws daily, rework theirs, materials still bill the lot).":
    "Votre propre lotissement affiche ici ses prochaines tâches, en ordre — les contrats ordonnés par la demande. Mettez l'équipe libre sur un besoin, ou sous-traitez-le à prix fixe (tirages quotidiens, reprises à eux, matériaux toujours facturés au lot).",
  "Register the business first — land is an owner's decision.":
    "Enregistrez d'abord l'entreprise — la terre est une décision de propriétaire.",
  "Foundation curing — backfill waits until the concrete can take the load. The crew is free; the lot is not.":
    "Fondation en cure — le remblai attend que le béton puisse porter la charge. L'équipe est libre; le lot ne l'est pas.",
  "Precipitation on site — nobody shingles in the rain. The roof crew tarps and waits; wages run, the weather decides.":
    "Précipitations sur le site — personne ne barde sous la pluie. L'équipe de toiture bâche et attend; les salaires courent, la météo décide.",
  "Someone on this roof has no current Working at Heights card — incident risk more than doubles until it's renewed.":
    "Quelqu'un sur ce toit n'a pas de carte Travail en hauteur à jour — le risque d'incident fait plus que doubler jusqu'au renouvellement.",
  "This street sold through and families live here. The next field is dearer ground; your track record talks it down.":
    "Cette rue s'est vendue et des familles y vivent. Le prochain champ est un sol plus cher; votre dossier négocie le prix à la baisse.",
  "Renting is the default and always available (operated rental, billed per shift-day worked). Owned iron dispatches itself to the lot or site that needs it, works a little faster, and bills maintenance instead of rent — but it wears, breaks when neglected, rides a float between sites, and needs your own operator. Busy, broken or operator-less, the rental covers.":
    "La location est le défaut et toujours disponible (location avec opérateur, facturée par jour de quart travaillé). Le fer possédé se répartit lui-même vers le lot ou le site qui en a besoin, travaille un peu plus vite et facture l'entretien au lieu du loyer — mais il s'use, casse quand on le néglige, voyage sur remorque entre les sites et exige votre propre opérateur. Occupé, brisé ou sans opérateur, la location couvre.",
  "Not enough for gas — finish and get paid, or wait.":
    "Pas assez pour l'essence — terminez et faites-vous payer, ou attendez.",
  "Crew hops: Crew tab, quoted per worker.":
    "Sauts d'équipe : onglet Équipe, chiffrés par ouvrier.",
  "Double-booked: promises collide this week. Strain dulls the eye — fatigue climbs faster, inspections and grades suffer. Buffer is not laziness.":
    "Double réservation : les promesses se heurtent cette semaine. La tension émousse l'œil — la fatigue monte plus vite, les inspections et les notes souffrent. Le tampon n'est pas de la paresse.",
  "Plan phases onto days, two weeks out. Double-book if you dare — the calendar shows the collision and strain collects the bill. Buffer is not laziness.":
    "Planifiez les phases sur les jours, deux semaines d'avance. Double-réservez si vous osez — le calendrier montre la collision et la tension ramasse la facture. Le tampon n'est pas de la paresse.",
  "Binding plans are earned by putting a foreman or project manager on staff — somebody has to run the board. Until then the calendar advises and you drive.":
    "Les plans contraignants se gagnent en mettant un contremaître ou un chargé de projet au personnel — quelqu'un doit tenir le tableau. Jusque-là, le calendrier conseille et vous conduisez.",
  "Nothing to plan — hold a gig, win a contract, or buy the subdivision and the phases appear here.":
    "Rien à planifier — tenez un contrat, gagnez un contrat, ou achetez le lotissement et les phases apparaîtront ici.",
  "Complete. Pick your next job in Bids.": "Terminé. Choisissez votre prochain travail dans Soumissions.",
  "Assign crew to Fix inspection faults in the Crew tab.":
    "Assignez l'équipe à Corriger les défauts d'inspection dans l'onglet Équipe.",
  "Your body, exactly as it stands. Work builds it; disuse ebbs it toward your baseline — never in absence.":
    "Votre corps, exactement comme il est. Le travail le bâtit; l'inutilisation le ramène vers sa base — jamais en absence.",
  "You learn a hand by watching them: bands only until Supervision 5.":
    "On apprend un ouvrier en le regardant : des bandes seulement jusqu'à Supervision 5.",
  "No mega-project is hiring yet. When the town demands one — a factory or farm early, a shopping mall as rooftops grow — it will appear here and on the City tab, in dusk colours.":
    "Aucun mégaprojet n'embauche encore. Quand la ville en exigera un — une usine ou une ferme tôt, un centre commercial à mesure que les toits poussent — il apparaîtra ici et dans l'onglet Ville, aux couleurs du crépuscule.",
  "Pick the next component to localize; once its parent stands, crew assigned to the mega-project build it while you're away. Each one finished closes an import line for good.":
    "Choisissez la prochaine composante à localiser; une fois son parent debout, l'équipe assignée au mégaprojet la bâtit pendant votre absence. Chacune terminée ferme une ligne d'importation pour de bon.",
  "Absence is hired-hand work, not the firm running itself. Pick your focus trade; whoever hires out isn't home — promises and strain still run, and the return report will say what slipped first. Shift hours only: nobody moonlights at 3 a.m.":
    "L'absence, c'est du travail d'homme engagé, pas la firme qui roule seule. Choisissez votre métier de concentration; qui s'engage ailleurs n'est pas à la maison — les promesses et la tension courent toujours, et le rapport de retour dira d'abord ce qui a glissé. Heures de quart seulement : personne ne travaille au noir à 3 h du matin.",
  "The town's growth demanded it. Assign crew on the Crew tab and they will work it while you're away.":
    "La croissance de la ville l'exigeait. Assignez l'équipe dans l'onglet Équipe et elle y travaillera pendant votre absence.",
  "Runs on the foreman's judgement: idle hands to their specialty, promises first, your manual assignments untouched.":
    "Roule sur le jugement du contremaître : les mains libres à leur spécialité, les promesses d'abord, vos assignations manuelles intactes.",
  "Automation here is earned, like everything else — and it only ever executes decisions you made in advance, online or while you're away moonlighting. Guards are absolute; a paused policy says why.":
    "L'automatisation ici se gagne, comme tout le reste — et elle n'exécute jamais que des décisions prises d'avance, en ligne ou pendant vos travaux d'appoint. Les gardes sont absolues; une politique en pause dit pourquoi.",
  "Wages +25% · dues $2/worker/day · incident risk −15% · XP +10% · apprentices 3 per mentor":
    "Salaires +25 % · cotisations 2 $/ouvrier/jour · risque d'incident −15 % · XP +10 % · apprentis 3 par mentor",
  "Standard wages · no dues · apprentices 2 per mentor · switch any time between jobs":
    "Salaires standard · pas de cotisations · apprentis 2 par mentor · changez n'importe quand entre les travaux",
  "Finish the current project before changing your labour model.":
    "Terminez le projet en cours avant de changer votre modèle de main-d'œuvre.",
  "One body, one site — switch gigs by driving from the Site tab dispatch, not from here.":
    "Un corps, un site — changez de contrat en conduisant depuis la répartition de l'onglet Chantier, pas d'ici.",
  "Coordinates their project (+5% crew output, counts as a lead).":
    "Coordonne son projet (+5 % de production d'équipe, compte comme chef).",
  "Project managers unlock at Small contractor (reputation 5). Each one adds a project slot (max +2) and boosts their crew's output 5%.":
    "Les chargés de projet se débloquent à Petit entrepreneur (réputation 5). Chacun ajoute une place de projet (max +2) et hausse la production de son équipe de 5 %.",
  "Skills train while you work, and keep training while you're away.":
    "Les compétences s'entraînent pendant que vous travaillez, et continuent pendant votre absence.",
  "founders' contract · running": "contrat des fondateurs · en cours",
  "founders' contract · today only": "contrat des fondateurs · aujourd'hui seulement",
  "Accept founders' contract": "Accepter le contrat des fondateurs",
  "Pass — no hard feelings": "Passer — sans rancune",
  "Ask around for new gigs": "Demander autour pour de nouveaux contrats",
  "Ground: uninvestigated — surprises possible.":
    "Sol : non investigué — surprises possibles.",
  "Investigate the ground · $350": "Investiguer le sol · 350 $",
  "coordinating (+5%)": "coordonne (+5 %)",
  "Bev — taper, 30 years in": "Bev — tireuse de joints, 30 ans de métier",
  "Maintenance — $180 (condition to 100%)": "Entretien — 180 $ (état à 100 %)",
  "Collected": "Collectionnées",
  "Cards unlock the moment the lesson happens on your sites.":
    "Les cartes se débloquent au moment où la leçon se vit sur vos chantiers.",
});

/** Phrase fragments for interpolated sentences (longest wins). */
Object.assign(PHRASES, {
  "sq ft": "pi²",
  "per day": "par jour",
  "/day": "/jour",
  "days left": "jours restants",
  "day left": "jour restant",
  "days": "jours",
  "day": "jour",
  "Day": "Jour",
  "Now ·": "Maintenant ·",
  "Peak ·": "Sommet ·",
  "recording since": "enregistrement depuis",
  "Day-end readings": "Lectures de fin de journée",
  "in the ring": "dans l'anneau",
  "showing the last": "affichage des derniers",
  "30 days": "30 jours",
  "90 days": "90 jours",
  "All": "Tout",
  "Cash": "Encaisse",
  "Billed / day": "Facturé / jour",
  "On — full numbers": "Activé — nombres complets",
  "Off — compact them": "Désactivé — les compacter",
  "Trajectory metric": "Mesure de trajectoire",
  "Trajectory range": "Plage de trajectoire",
  "Material grade": "Grade de matériau",
  "Standard delivery": "Livraison standard",
  "lumber ≈": "bois ≈",
  "Rush": "Urgente",
  "supplier has": "le fournisseur a",
  "each": "chacun",
  "board at": "panneau à",
  "lumber bundle (frames 100 sq ft) at": "paquet de bois (charpente 100 pi²) à",
  "Premium shelf at the yard:": "Tablette premium à la cour :",
  "boards": "panneaux",
  "bundles": "paquets",
  "restocks slowly": "se réapprovisionne lentement",
  "Yard mix — board:": "Mélange de cour — panneau :",
  "Floor mix — board:": "Mélange de plancher — panneau :",
  "lumber:": "bois :",
  "evenings": "soirées",
  "taken": "pris",
  "Enrol —": "S'inscrire —",
  "Researching · online day": "Recherche · en ligne jour",
  "Injured until": "Blessé jusqu'à",
  "Charged until": "Accusé jusqu'à",
  "Stop-work order until": "Ordre d'arrêt de travail jusqu'à",
  "Promise missed by 3+ days — 25% docked, client walks day":
    "Promesse manquée de 3 jours et plus — 25 % retenu, le client part jour",
  "Promise slipped — 10% docked; 25% at day": "Promesse glissée — 10 % retenu; 25 % au jour",
  "Promise overdue — dock starts tomorrow": "Promesse en retard — la retenue commence demain",
  "Promise due today (day": "Promesse due aujourd'hui (jour",
  "Promise due in": "Promesse due dans",
  "Fixing inspection faults —": "Correction des défauts d'inspection —",
  "named, sign-off window to day": "nommés, fenêtre d'approbation jusqu'au jour",
  "Ready:": "Prêt :",
  "Waiting on inspection": "En attente d'inspection",
  "Parked — nothing ready to work": "Stationné — rien de prêt à travailler",
  "Subbed out —": "Sous-traité —",
  "holds this phase": "tient cette phase",
  "a subcontractor holds this phase": "un sous-traitant tient cette phase",
  "strongest:": "plus fort :",
  "coordination specialist": "spécialiste de la coordination",
  "Severe": "Grave",
  "High": "Élevée",
  "Elevated": "Élevée",
  "Hostile": "Hostile",
  "Cold": "Froid",
  "Neutral": "Neutre",
  "Warm": "Chaleureux",
  "Loyal": "Loyal",
  "Spring": "Printemps",
  "Summer": "Été",
  "Fall": "Automne",
  "Winter": "Hiver",
  "Steady": "Stable",
  "Growth": "Croissance",
  "Boom": "Boom",
  "Slowdown": "Ralentissement",
  "Lv": "Niv.",
  "Level": "Niveau",
  "Finish Level": "Niveau de finition",
  "finish": "finition",
  "wage": "salaire",
  "fatigue": "fatigue",
  "loyalty": "loyauté",
  "strain": "tension",
  "Strain": "Tension",
  "inspection": "inspection",
  "Inspection": "Inspection",
  "holdback": "retenue (holdback)",
  "Holdback": "Retenue (holdback)",
  "contract": "contrat",
  "project": "projet",
  "crew": "équipe",
  "Crew": "Équipe",
  "worker": "ouvrier",
  "workers": "ouvriers",
  "town": "ville",
  "Town": "Ville",
  "cash": "encaisse",
  "reputation": "réputation",
  "legacy": "héritage",
  "population": "population",
  "housing": "logement",
  "jobs": "emplois",
  "materials": "matériaux",
  "supplier": "fournisseur",
  "delivery": "livraison",
  "order": "commande",
  "price": "prix",
  "cost": "coût",
  "wages": "salaires",
  "rent": "loyer",
  "gas": "essence",
  "truck": "camion",
  "home": "maison",
  "away": "absent",
  "return": "retour",
  "report": "rapport",
  "complete": "terminé",
  "completed": "terminé",
  "started": "commencé",
  "failed": "échoué",
  "passed": "réussi",
  "warning": "avertissement",
  "Warning": "Avertissement",
  "blocked": "bloqué",
  "waiting": "en attente",
  "ready": "prêt",
  "available": "disponible",
  "unavailable": "indisponible",
  "locked": "verrouillé",
  "unlocked": "débloqué",
  "earned": "gagné",
  "free": "libre",
  "busy": "occupé",
  "idle": "inactif",
  "new": "nouveau",
  "next": "suivant",
  "first": "premier",
  "last": "dernier",
  "today": "aujourd'hui",
  "tomorrow": "demain",
  "yesterday": "hier",
  "week": "semaine",
  "month": "mois",
  "year": "année",
  "hour": "heure",
  "hours": "heures",
  "minute": "minute",
  "minutes": "minutes",
});

/* ---------- Explainers, glossary, cards (fr-CA) ----------
 * Terms of art stay in English; the gloss carries the meaning,
 * the way a bilingual Ontario site actually talks. */

export const EXPLAINERS_FR: Record<HelpId, { title: string; body: string }> = {
  credit: {
    title: "La marge d'exploitation",
    body: "Une encaisse négative est un prêt, pas une fin de partie. Votre marge de crédit grandit avec la réputation et coûte 0,15 % par jour sur ce que vous utilisez. Finissez une journée au-delà de la limite et la firme s'effondre — la marge est donc un pont par-dessus les entrepreneurs généraux lents à payer, pas un fonds de salaires.",
  },
  holdback: {
    title: "Retenue (holdback)",
    body: "Le travail commercial se facture par étapes de 10 %, et l'entrepreneur général retient 10 % de chaque facture. En Ontario, cette retenue est statutaire : c'est la garantie que les sous-traitants et fournisseurs seront payés, libérée après la fin du travail et l'écoulement du délai d'exercice du privilège. Votre argent arrive à l'horaire de l'entrepreneur général — le résidentiel paie en jours, le commercial en semaines.",
  },
  supervision: {
    title: "Capacité de supervision",
    body: "Les apprentis ont besoin des yeux d'un chef. Chaque compagnon, contremaître ou chargé de projet ne peut superviser correctement qu'un nombre limité de mains (les ateliers syndiqués roulent un ratio plus serré). Au-delà de la capacité, la production des non-chefs baisse et le risque d'incident grimpe — la solution est un autre chef, ou moins d'apprentis sur un site.",
  },
  strain: {
    title: "Tension (strain)",
    body: "Les contrats tenus et les contrats partagent un calendrier — le vôtre. Des promesses qui se pressent haussent la tension : la fatigue grimpe plus vite, les inspections et les notes souffrent. La double réservation est un pari délibéré, pas une place gratuite. Le tampon n'est pas de la paresse.",
  },
  wordOfMouth: {
    title: "Bouche-à-oreille",
    body: "Les propriétaires parlent. Des promesses tenues haussent votre bouche-à-oreille et attirent des portées de service plus riches et des primes d'urgence; les glissements et les abandons l'amincissent jusqu'à ce que le tableau n'offre que du rapiéçage à bas prix. C'est une réputation qu'on peut dépenser mais pas acheter.",
  },
  breakPolicy: {
    title: "Politique de pauses",
    body: "Café, dîner et pause d'après-midi sont des temps de quart payés, et votre politique fixe le rythme de l'équipe. Strict plaît aux soucieux de sécurité et au syndicat; pousser achète des minutes d'échéance avec la loyauté et le risque d'incident. Les traits votent dans les deux sens — la tête dure saute, la vieille école prend tout son dîner.",
  },
  offline: {
    title: "Pendant votre absence",
    body: "L'absence, c'est du travail d'homme engagé, pas la firme qui roule seule. Fixez un métier de concentration et assignez chaque main — maison, travail d'appoint ou mégaprojet — avant de partir. Qui s'en va n'est pas à la maison : les promesses et la tension courent toujours, et le rapport de retour met en tête ce qui a glissé avant de compter ce que l'absence a gagné. Vos propres salaires d'appoint se déposent entiers; les mains de l'équipe sont payées par l'entreprise ou le projet, et la firme garde une marge de main-d'œuvre de 15 %. Les absences simulent jusqu'à 14 jours de jeu.",
  },
  funding: {
    title: "Qui finance la ville",
    body: "Commencer une cité coûte cher, alors les pères fondateurs rédigent et financent en grande partie un morceau de travail de ville par jour. À mesure que la ville et votre nom grandissent, votre part du financement grandit aussi — jusqu'à ce que le flambeau passe et que le travail quotidien soit financé par vous. Refuser ne coûte rien; un quotidien invite, jamais ne punit.",
  },
  townStage: {
    title: "Stades de la ville",
    body: "L'établissement évolue champ → hameau → village → ville → cité → métropole à mesure que la population et la réputation grandissent. Les systèmes se débloquent quand l'endroit peut les porter — tableau de service au village, salle des plans des entrepreneurs généraux à la ville. Vous vivez dans la ville que vous élevez; son stade est votre carrière à une deuxième échelle.",
  },
  lifeDraw: {
    title: "Le retrait du propriétaire",
    body: "Tous les 30 jours, l'entreprise vous verse un retrait de 3 200 $, et les factures du mois en sortent : loyer 1 100 $, nourriture 550 $, mode de vie par-dessus. Camions et physio sortent de cette poche — jamais celle de l'entreprise, jamais sur sa marge de crédit. Attention : le succès rampe. À la réputation 16, une vie standard devient discrètement une grande vie, sauf si Frugal est réglé et verrouillé.",
  },
  lifeTruck: {
    title: "Roues et usure",
    body: "Tout camion adoucit le trajet (fatigue ×0,85); aucun camion le rend pénible (×1,08). Des roues fiables (niveau 2+) ajoutent ×1,05 sur le terrain. Les semaines travaillées usent l'état; sous 35, il peut vous laisser en plan deux jours.",
  },
  lifeBody: {
    title: "L'usure du corps",
    body: "Le travail de terrain ajoute de l'usure (+0,55 par jour); les jours hors des outils la font fondre (−2 par jour). À 60, vous travaillez à ×0,9; à 80, ×0,8 — et les blessures viennent un tiers plus facilement. La physio enlève 16 points, une fois par semaine.",
  },
  lifeHome: {
    title: "Le front intérieur",
    body: "Les jours travaillés coûtent 1,6 au front intérieur; les jours hors des outils redonnent 5. Une maison soutenue (65+) vous aiguise — votre XP vient à ×1,05. Une maison tendue (30 ou moins) émousse tout à ×0,92, et le jour du budget devient dur.",
  },
  bidsTenders: {
    title: "Lire la salle des plans",
    body: "Gagnez des soumissions seulement jusqu'à votre limite de contrats — les contrats de service ont leur propre voie. Des soumissions plus serrées gagnent plus souvent mais laissent moins de marge pour les surprises. Le travail commercial se facture par étapes de 10 % avec 10 % de retenue, payé à l'horaire de chaque entrepreneur général; le résidentiel paie en jours, le commercial en semaines.",
  },
  crewLabour: {
    title: "Syndicat ou atelier ouvert",
    body: "Syndicat : salaires +25 %, cotisations 2 $/travailleur/jour, risque d'incident −15 %, XP +10 %, apprentis 3 par mentor. Atelier ouvert : salaires standard, aucune cotisation, apprentis 2 par mentor. Changez n'importe quand entre les contrats — jamais en plein projet, l'équipe a signé sous une entente.",
  },
};

export interface GlossaryFr {
  gloss: string;
  def: string;
}

/** Keyed by the English term, which stays on the page. */
export const GLOSSARY_FR: Record<string, GlossaryFr> = {
  Holdback: {
    gloss: "retenue",
    def: "Les 10 % qu'un payeur retient de chaque facture progressive comme garantie pour les sous-traitants et fournisseurs, libérés après l'achèvement et le délai d'exercice du privilège. Statutaire en Ontario sous la Loi sur la construction.",
  },
  "Progress billing": {
    gloss: "facturation progressive",
    def: "Facturer par étapes à mesure que le travail avance — ici, chaque 10 % d'un contrat commercial — au lieu d'une seule facture à la fin.",
  },
  "Operating line": {
    gloss: "marge d'exploitation",
    def: "Une facilité de crédit renouvelable qu'une entreprise utilise pour ponté les comptes clients lents. L'intérêt court seulement sur le solde tiré.",
  },
  Receivable: {
    gloss: "compte client",
    def: "Argent facturé et dû, pas encore payé. Une firme occupée peut quand même mourir de faim sur ses comptes clients.",
  },
  Tender: {
    gloss: "appel d'offres",
    def: "Un paquet de travail mis en soumissions concurrentielles. La salle des plans est où les appels d'offres sont affichés et lus.",
  },
  Scope: {
    gloss: "portée des travaux",
    def: "Exactement quel travail est inclus dans un prix. Les portées partielles — une finition de rénovation, un appel de plomberie — sont du travail de métier normal, pas la moitié d'un travail.",
  },
  "Rough-in": {
    gloss: "travaux bruts avant fermeture des murs",
    def: "Les systèmes cachés installés avant la fermeture des murs : alimentation/évacuation/évents de plomberie, circuits et boîtes électriques, conduits. Inspectés avant d'être couverts, toujours.",
  },
  "Close-in inspection": {
    gloss: "inspection avant fermeture",
    def: "L'inspection qui doit réussir avant que l'isolant et le panneau couvrent la charpente et les rough-ins. Couvrir du travail non inspecté veut dire démolir.",
  },
  "Deficiency list": {
    gloss: "liste de déficiences",
    def: "Les défauts nommés trouvés à l'inspection finale qui doivent être corrigés avant que le travail soit accepté — et avant que la retenue soit libérée.",
  },
  "Finish level": {
    gloss: "niveau de finition",
    def: "À quel point le panneau de gypse doit être lisse, du niveau 0 (aucune finition) au niveau 5 (couche mince partout, lisse comme du verre sous lumière rasante).",
  },
  "Red Seal": {
    gloss: "Sceau rouge",
    def: "La mention interprovinciale sur un certificat de métier — gagnée par les heures d'apprentissage et un examen national, reconnue partout au Canada. Saignée pour, pas choisie.",
  },
  Journeyperson: {
    gloss: "compagnon",
    def: "Un ouvrier certifié qui travaille sans supervision et supervise les apprentis. Le ratio d'apprentis par compagnon est fixé par métier et, en atelier syndiqué, par la convention collective.",
  },
  "Working at Heights": {
    gloss: "travail en hauteur",
    def: "La formation exigée en Ontario pour le travail où il y a risque de chute. Elle expire; des cartes expirées sont un vrai passif sur un vrai chantier.",
  },
  COR: {
    gloss: "Certificate of Recognition",
    def: "Une accréditation de gestion santé-sécurité que les grands entrepreneurs généraux exigent avant de mettre un sous-traitant sur la liste courte des gros travaux.",
  },
  WSIB: {
    gloss: "Commission de la sécurité professionnelle et de l'assurance contre les accidents du travail",
    def: "L'assurance accidents du travail de l'Ontario. Les primes sont tarifées selon l'expérience : les blessures d'aujourd'hui facturent la firme pendant des années.",
  },
  Backcharge: {
    gloss: "refacturation",
    def: "Un coût qu'une partie refacture à une autre pour les dommages ou reprises que son travail a causés — dommages d'un autre métier, tranchée inondée, essai de pression raté.",
  },
  "Change order": {
    gloss: "ordre de changement",
    def: "Un changement documenté à la portée convenue, chiffré et signé avant que le travail extra commence. Les extras non documentés sont des dons.",
  },
  RFI: {
    gloss: "demande d'information",
    def: "Request for Information — la question formelle qu'un sous-traitant envoie quand les plans et le site se contredisent. Des RFI propres bâtissent une réputation; deviner bâtit des déficiences.",
  },
  Subcontractor: {
    gloss: "sous-traitant",
    def: "Une firme engagée pour exécuter une partie d'un contrat. L'entrepreneur général garde la responsabilité du travail entier, y compris les blocages et raccourcis du sous-traitant.",
  },
  Strain: {
    gloss: "tension",
    def: "Dans ce jeu : le coût de promesses qui pressent un calendrier. Dans le métier : la même chose, sentie dans le corps et l'horaire.",
  },
};

export interface CardFr {
  title: string;
  body: string;
  realWorld: string;
  hint: string;
}

/** All 30 learning cards, translated whole. */
export const CARDS_FR: Record<string, CardFr> = {
  firstPunch: {
    title: "La première liste de déficiences",
    body: "Avant qu'un travail ferme, l'entrepreneur général le parcourt avec une liste : chaque égratignure, chaque jour et chaque vis manquée est notée, et le sous-traitant corrige chaque item à ses frais. Trouver ses propres déficiences d'abord — avec une lampe de poche et un œil critique — coûte toujours moins cher que de se les faire trouver.",
    realWorld: "Les listes de déficiences sont pratique standard à l'exécution substantielle. Les items non corrigés peuvent retenir la libération de la retenue.",
    hint: "Terminer un projet",
  },
  holdback: {
    title: "Retenue (holdback) et la Loi sur la construction",
    body: "Sur chaque paiement, le payeur retient 10 % du prix. Cette retenue est votre argent de protection mis en commun avec celui de tout le monde : si quelqu'un en bas de la chaîne n'est pas payé, la retenue est là pour couvrir. Elle est libérée une fois le travail substantiellement exécuté et le délai d'exercice du privilège écoulé.",
    realWorld: "La Loi sur la construction de l'Ontario exige une retenue de base de 10 % sur chaque paiement, gardée jusqu'à 60 jours après la publication de l'exécution substantielle.",
    hint: "Voir une retenue libérée",
  },
  promptPay: {
    title: "Paiement prompt",
    body: "Les règles ontariennes de paiement prompt mettent l'argent sur une horloge : une fois une facture en règle donnée, le propriétaire a 28 jours pour payer l'entrepreneur, et l'entrepreneur a ensuite 7 jours pour payer chaque sous-traitant. Les désaccords passent par un avis de non-paiement — le silence n'est pas une option.",
    realWorld: "Le paiement prompt et l'arbitrage intérimaire sont entrés en vigueur en Ontario le 1er octobre 2019, sous la Loi sur la construction.",
    hint: "Être payé sur un travail commercial",
  },
  heights: {
    title: "Travail en hauteur",
    body: "Les chutes sont la première cause de décès et de blessures critiques dans la construction ontarienne. La formation Travail en hauteur enseigne harnais, ancrages et garde-corps avant qu'un ouvrier quitte le sol — et la carte expire, parce que les habiletés et les normes s'estompent toutes les deux.",
    realWorld: "La certification Travail en hauteur est valide 3 ans en Ontario; un recyclage est requis avant son expiration.",
    hint: "Envoyer quelqu'un en formation",
  },
  inspectionCard: {
    title: "Ne rien couvrir avant l'inspection",
    body: "Le Code du bâtiment exige des inspections à des étapes fixées, et le travail couvert avant son inspection peut être ordonné rouvert — à vos frais. Une inspection ratée est rarement un désastre; couvrir du travail qu'on savait non inspecté en est un.",
    realWorld: "Les étapes d'inspection requises sont énoncées dans le Code du bâtiment de l'Ontario; le service du bâtiment doit être avisé à chaque étape.",
    hint: "Finir une inspection",
  },
  incidentCard: {
    title: "Quand quelqu'un se blesse",
    body: "La première heure après une blessure concerne l'ouvrier, pas la paperasse : premiers soins, services d'urgence au besoin, et sécuriser la scène. Ensuite les avis commencent — superviseur, employeur, et pour les blessures critiques le ministère et le comité mixte de santé et sécurité.",
    realWorld: "Les ouvriers critiquement blessés déclenchent des devoirs d'avis immédiat sous la Loi ontarienne sur la santé et la sécurité au travail, et la scène ne doit généralement pas être dérangée.",
    hint: "Avoir un incident",
  },
  wsib: {
    title: "WSIB et primes",
    body: "L'assurance accidents du travail n'est pas une taxe fixe : vos primes suivent votre dossier. Les blessures et le temps perdu poussent le taux vers le haut pendant des années, tandis qu'un dossier propre et un vrai programme de retour au travail le tirent vers le bas. La sécurité est un poste budgétaire, que vous la gériez ou non.",
    realWorld: "Le cadre tarifaire de la WSIB de l'Ontario ajuste la prime d'un employeur selon sa propre expérience de blessures et de réclamations.",
    hint: "Avoir un incident",
  },
  unionCard: {
    title: "Syndicat contre atelier ouvert",
    body: "Un atelier syndiqué échange des salaires et cotisations plus élevés contre de la main-d'œuvre formée sur appel, des ratios standardisés et une culture de sécurité profonde. Un atelier ouvert échange flexibilité et frais généraux moindres contre faire son propre recrutement et sa propre formation. Ni l'un ni l'autre n'est gratuit — vous choisissez quelle facture vous préférez payer.",
    realWorld: "Dans le secteur ICI de l'Ontario, les conventions collectives fixent salaires, ratios et conditions de travail des métiers syndiqués; les entrepreneurs en atelier ouvert fixent leurs propres conditions dans le droit de l'emploi.",
    hint: "Changer votre modèle de main-d'œuvre",
  },
  lien: {
    title: "Délais d'exercice du privilège",
    body: "Un privilège de construction est puissant mais périssable : il doit être conservé dans les 60 jours du dernier approvisionnement, et perfectionné dans les deux ans, sinon il disparaît. Manquez l'échéance et votre meilleur levier pour être payé s'évapore avec.",
    realWorld: "Sous la Loi sur la construction de l'Ontario, les privilèges expirent à moins d'être conservés (enregistrés ou une réclamation émise) dans les 60 jours après le dernier approvisionnement de services ou de matériaux.",
    hint: "Attendre 45 jours pour une retenue",
  },
  supervisionCard: {
    title: "Les ratios gardent les gens en vie",
    body: "Les ratios de supervision et les capacités des chefs ne sont pas des cibles de paperasse — c'est combien d'attention une personne d'expérience peut vraiment donner. Étirez un chef trop mince et la première chose qui glisse est celle qui blesse quelqu'un.",
    realWorld: "La loi ontarienne plafonne les ratios apprenti-compagnon par métier, et les superviseurs portent des devoirs légaux personnels pour les ouvriers qu'ils dirigent.",
    hint: "Rouler une équipe au-delà de la capacité",
  },
  creditCard: {
    title: "La marge de crédit",
    body: "Presque aucun sous-traitant n'est payé avant d'être à découvert : les matériaux arrivent cette semaine, les salaires sont dus vendredi, et le chèque arrive dans cinq semaines. Une marge d'exploitation ponte cet écart — et l'intérêt est simplement le loyer que vous payez pour le temps.",
    realWorld: "Le financement du fonds de roulement est la norme en construction; les prêteurs dimensionnent les marges d'exploitation selon les comptes clients et le dossier de l'entrepreneur.",
    hint: "Utiliser votre marge de crédit",
  },
  bankruptcyCard: {
    title: "Recommencer",
    body: "Quand un entrepreneur échoue, les contrats se terminent, les cautions interviennent, et le dossier du propriétaire le suit à la prochaine entreprise. Ce qui survit, c'est l'habileté et la réputation qui peut se rebâtir — c'est pourquoi le retour est une histoire de métier en soi.",
    realWorld: "Une cession en faillite laisse les entrepreneurs généraux terminer les contrats; les propriétaires recommencent souvent plus petit, le cautionnement plus dur à obtenir jusqu'à ce qu'un nouveau dossier soit bâti.",
    hint: "Faire faillite",
  },
  liability: {
    title: "Quand le ministère vient",
    body: "Une blessure n'est jamais juste une blessure. La réclamation bouge votre prime d'assurance; un motif de réclamations amène les inspecteurs; une enquête arrête le travail et retombe sur tout le monde en haut de la chaîne — l'entrepreneur général, comme constructeur, en porte une partie, et le superviseur qui tenait le site peut être accusé personnellement. Le chemin du retour est un programme de redressement : recyclage, audits, et des semaines de travail propre. La prévention n'est pas moins chère que le redressement d'un peu. Elle est moins chère d'un ordre de grandeur.",
    realWorld: "Sous la Loi ontarienne sur la santé et la sécurité au travail, constructeurs et superviseurs portent des devoirs légaux personnels pour la sécurité du site — les accusations visent des personnes, pas seulement des entreprises. Les primes WSIB sont tarifées selon l'expérience : votre historique de réclamations bouge votre taux.",
    hint: "Faire face à une enquête du ministère",
  },
  faultFix: {
    title: "Corriger avant leur retour",
    body: "Une inspection ratée ici est une liste, pas un verdict : l'inspecteur nomme chaque défaut, et si l'équipe les corrige tous dans le délai, l'approbation se fait sans deuxième visite. C'est ainsi que roulent les bons chantiers — attraper, corriger, prouver. Laissez le délai passer, ou couvrez du travail jamais inspecté, et la petite liste devient reprise, arrachage et une histoire que l'entrepreneur général raconte sur vous.",
    realWorld: "Les services du bâtiment de l'Ontario émettent des avis de correction énumérant les déficiences; une réinspection est requise avant que le travail soit couvert ou que le permis ferme.",
    hint: "Rencontrer des défauts d'inspection nommés",
  },
  orderOps: {
    title: "L'ordre des opérations",
    body: "Excavation, coffrage, coulage, charpente, plomberie, électricité, isolation, gypse, peinture, armoires, électroménagers, finition. La séquence n'est pas une tradition — chaque métier a besoin du travail du précédent en place et inspecté avant de pouvoir le cacher. Une maison n'est pas vendable, et personne ne peut y vivre, tant que chaque tâche n'est pas faite en ordre. Les portées partielles sont du travail normal; le travail hors d'ordre est de la reprise.",
    realWorld: "Le Code du bâtiment de l'Ontario fixe des étapes d'inspection requises qui imposent cette séquence : structure, travaux bruts, isolation et pare-vapeur, puis finitions.",
    hint: "Acheter un lotissement",
  },
  underground: {
    title: "Rien d'enterré sans inspection",
    body: "La plomberie souterraine entre plus profondément que l'électricité, testée sous pression avant qu'une pelletée de remblai la couvre — parce qu'un test raté après remblai veut dire tout redéterrer, et une tranchée inondée facture quelqu'un. Les apprentis creusent et posent le tuyau; un compagnon signe. Le béton durcit à son rythme, plus lentement l'hiver, et le remblai l'attend.",
    realWorld: "L'Ontario exige l'inspection de la plomberie et du drainage souterrains avant le remblai; le test de pression des conduites d'eau est standard avant de couvrir.",
    hint: "Passer une inspection souterraine sur un lot",
  },
  roofingCard: {
    title: "À l'abri de l'eau",
    body: "Le toit ferme la maison : revêtement, sous-couche, bardeaux et solins transforment une charpente ouverte en bâtiment qui peut prendre la météo. Tant qu'il n'est pas posé, chaque tempête est une facture — bâchage, bois trempé, panneau gonflé. La toiture est du travail en hauteur avec une fenêtre météo : la pluie l'arrête, une carte Travail en hauteur expirée double le risque, et une fuite trouvée à l'inspection coûte plus que les solins auraient coûté.",
    realWorld: "La protection contre les chutes est requise en Ontario là où un ouvrier peut tomber de plus de 3 mètres; la toiture est parmi les métiers résidentiels les plus risqués.",
    hint: "Poser le toit d'une maison du lotissement",
  },
  hvacCard: {
    title: "L'air est un système",
    body: "Les conduits sont de la géométrie avec des conséquences : les plus gros parcours réclament les passages d'abord, entre les tuyaux profonds de la plomberie et le fil flexible de l'électricité. Ensuite la fournaise et le climatiseur sont posés, chargés et mis en service — démarrés, mesurés et prouvés, pas seulement installés. Un appel sans chauffage en janvier est du travail d'urgence, et seule une firme avec une main licenciée peut le prendre. Les spécialistes restent spécialistes.",
    realWorld: "En Ontario, le travail au gaz exige une certification de la TSSA, et l'équipement de chauffage doit être mis en service selon les exigences du fabricant et du code avant l'occupation.",
    hint: "Poser et mettre en service une fournaise sur un lot",
  },
  gradesCard: {
    title: "La qualité est une promesse",
    body: "Le panneau économique coûte moins et gaspille plus; le premium coupe plus propre, finit plus haut et se vend plus cher — là où la spécification le récompense. La qualité n'est pas du snobisme, c'est assortir le matériau à la promesse : du premium partout est un puits d'argent, de l'économique sous une finition de niveau 4 est un plafond de qualité qu'aucun tireur de joints ne peut sabler. Ce qui est entré dans la maison est écrit dans son journal de construction, et les acheteurs le tarifent.",
    realWorld: "Les qualités de panneaux de gypse et de bois d'œuvre (SPF n°2 et mieux, qualité colombage) sont normalisées; les niveaux de finition 0 à 5 viennent de la Gypsum Association.",
    hint: "Commander un matériau hors qualité standard",
  },
  breakCard: {
    title: "Les pauses sont des droits",
    body: "Le quart roule de 7 h à 15 h avec des temps à 9 h 30, dîner à midi et 14 h — et les pauses sont payées. Une équipe au rythme rachète l'heure en rendement; pousser échange les pauses contre des minutes brutes et paie en fatigue, en incidents et en loyauté. Tirer les joints est du travail de concentration, les plafonds de la force : le corps tient le registre dans les deux cas, et ce qu'on n'utilise pas, on le perd.",
    realWorld: "La Loi ontarienne sur les normes d'emploi exige une période de repas de 30 minutes après cinq heures; les conventions collectives ajoutent des pauses-café payées. La fatigue est un danger de sécurité reconnu.",
    hint: "Fixer une politique de pauses",
  },
  scheduling: {
    title: "Le tampon n'est pas de la paresse",
    body: "Phase un lundi, phase deux jeudi, mardi et mercredi déjà pris. L'horaire est l'habileté enseignée de ce métier : épingler le travail, voir la double réservation avant qu'elle morde, et savoir que l'horaire serré est un pari choisi les yeux ouverts. Surchargez-vous et la tension vous fait échouer à plat; laissez un tampon et la promesse tient. Le calendrier est un outil, pas un défi.",
    realWorld: "L'horaire prospectif (plans de deux à six semaines) est pratique standard chez les entrepreneurs généraux; la marge dans un horaire absorbe la météo et les inspections.",
    hint: "Épingler une phase au calendrier",
  },
  gasCard: {
    title: "L'argent de l'essence",
    body: "Charpenter le contrat A, attendre l'inspection, poser le panneau du contrat B à l'autre bout de la ville — si vous pouvez payer le trajet. Le déplacement est un intrant chiffré comme le panneau et les salaires : distance, minutes et carburant, cotés avant que quiconque roule. Et si vous ne pouvez pas payer l'essence, vous attendez et vous vous faites payer. Le flux de trésorerie n'est pas une abstraction quand le camion est le goulot.",
    realWorld: "Les coûts d'exploitation d'un véhicule — carburant, assurance, usure — sont de vrais frais généraux; les entrepreneurs tarifent le déplacement et la mobilisation dans leurs soumissions ou les saignent en silence.",
    hint: "Conduire entre des sites de contrats",
  },
  serviceCard: {
    title: "Le tableau de service",
    body: "L'enregistrement ne met pas fin aux petits travaux; il change qui les répartit. Réparations, appels de service et travaux de panneau s'affichent dans leur propre voie à côté des appels d'offres, tarifés par le bouche-à-oreille, urgents à prime, exécutés par vos mains dans votre camion. Le client fournit le matériau; vous fournissez la promesse. Tenez-la et la rue connaît votre nom; glissez et la retenue est de l'arithmétique, pas de la malice.",
    realWorld: "Le travail de service et d'entretien est le flux de trésorerie stable de beaucoup de firmes de métiers, adoucissant les longs cycles de paiement des contrats de construction.",
    hint: "Terminer un travail du tableau de service",
  },
  sideWorkCard: {
    title: "Le travail au noir, honnêtement",
    body: "Pendant que la firme dort, le métier travaille encore : travail d'appoint dans votre métier de concentration, équipes assignées avant le départ, mégaprojets qui ne montent qu'en absence. Vous revenez à une croissance d'habileté, un rapport de compétence, et une ville changée — un centre commercial où il y avait un champ, des emplois où il n'y en avait pas. Le hors-ligne bâtit la demande; le en-ligne la sert. Mais les commandes permanentes vieillissent, et une firme laissée trop longtemps saigne dans sa marge de crédit.",
    realWorld: "Beaucoup de gens de métier font des travaux d'appoint; les employeurs et syndicats restreignent souvent le travail concurrent, et la couverture WSIB ne suit pas les travaux non déclarés.",
    hint: "Gagner des heures de travail d'appoint en absence",
  },
  equipmentCard: {
    title: "Acheter le fer ou le louer",
    body: "Louer, c'est de la location opérée : la machine arrive avec son opérateur et sa facture. Posséder coûte moins par jour travaillé — passé un seuil de rentabilité que le panneau énonce honnêtement — mais le fer a besoin de votre opérateur, votre entretien, votre transport entre sites, et il brise selon votre horaire, pas celui du parc de location. Un lotissement paie rarement une flotte; une carrière de lotissements, oui.",
    realWorld: "L'économie de la propriété d'équipement tourne sur l'utilisation : la location convertit le coût en capital en coût d'exploitation, la propriété ne gagne qu'à usage élevé et constant.",
    hint: "Acheter une pièce d'équipement",
  },
  supplyCard: {
    title: "Les villes se nourrissent",
    body: "Une ville de scierie expédie du bois; une ville portuaire débarque des composantes; une ville agricole nourrit les gens. La spécialisation dérive de ce qui se tient dans chaque lieu, mais rien ne bouge tant que quelqu'un ne bâtit pas la route — cour, dépôt, voie d'évitement. Le transport prend sa part, les pénuries mordent encore, et une ville liée adoucit la pointe. Le réseau est un investissement, pas de la météo.",
    realWorld: "Les chaînes d'approvisionnement régionales sont réelles : le bois, le gypse et les composantes de l'Ontario voyagent par camion et par rail, et le fret est tarifé dans chaque feuille et chaque colombage.",
    hint: "Bâtir un lien d'approvisionnement",
  },
  foundersCard: {
    title: "La bourse des fondateurs",
    body: "Une jeune ville coûte cher, et quelqu'un la finance avant qu'elle puisse se financer. Ici les fondateurs rédigent un contrat chaque matin et portent la plupart du coût; votre part en fiducie grandit à mesure que la ville mûrit, jusqu'à ce que le flambeau passe et que financer l'endroit soit votre siège à la table. Refuser ne coûte rien. La série, par contre — la ville remarque qui se présente chaque jour.",
    realWorld: "Les nouveaux développements sont semés par un investissement d'ancrage — un moulin, un magasin, un chemin de fer — bien avant que les toits les rendent autonomes.",
    hint: "Terminer un contrat quotidien des fondateurs",
  },
  townStageCard: {
    title: "Du champ à la métropole",
    body: "Champ, hameau, village, ville, cité, métropole : l'établissement grandit par stades, et les systèmes se débloquent à mesure que l'endroit peut les soutenir — le travail de service à l'échelle du village, la salle des plans à l'échelle de la ville. Les maisons ont besoin d'emplois, les emplois d'industrie, l'industrie de logements. Vous vivez dans la ville que vous élevez; son stade est votre carrière à une deuxième échelle.",
    realWorld: "Les vrais établissements grandissent de la même façon : services et métiers suivent les toits, et l'infrastructure municipale suit l'assiette d'évaluation.",
    hint: "Faire grandir une ville fondatrice à l'échelle du village",
  },
  techCard: {
    title: "Comment le bâtiment se fait",
    body: "Passé entrepreneur général se pose une autre question : non quels travaux prendre, mais comment le bâtiment se fait. Murs panélisés, bois massif, implantation robotisée, modèles numériques — de la recherche achetée avec de l'argent et des jours de bureau, prérequis en ordre, effets bornés et permanents. Rien ici n'est à vendre pour de la chance; l'arbre se grimpe comme la carrière, un échelon gagné à la fois.",
    realWorld: "Les constructeurs ontariens adoptent la panélisation, le bois massif et le BIM là où la rareté de main-d'œuvre et la pression d'horaire justifient le capital — lentement, puis d'un coup.",
    hint: "Lancer un projet de recherche",
  },
  heirloomCard: {
    title: "Des outils avec provenance",
    body: "Certains outils cessent d'être de l'équipement et deviennent un registre : la truelle qui vous a enseigné, l'équerre qui a charpenté la salle. Les héritages se gagnent aux jalons, jamais achetés ni joués; le travail de terrain les émousse lentement, un aiguisage et de l'huile les restaurent, et ils traversent la retraite entiers — la boîte à outils transmise. Un par paire de mains : quelles mains, c'est votre décision.",
    realWorld: "Les gens de métier gardent leurs outils des décennies; le coffre d'un compagnon est capital, identité et héritage à la fois.",
    hint: "Gagner un héritage",
  },
  damagedStructure: {
    title: "Lire un bâtiment endommagé",
    body: "Après une brèche, le bâtiment raconte ce qui s'est passé si on le lit dans l'ordre : le chemin de charge d'abord — ce qui porte encore quoi — puis les connexions, puis les finitions. Les fissures qui descendent en escalier dans les joints de mortier, c'est du mouvement; à travers les unités, c'est de la force. Un mur hors d'aplomb est une décision que quelqu'un d'autre a prise pour vous. N'entrez jamais dans une structure compromise pour sauver du matériel : étayez de l'extérieur, ou laissez-la aller.",
    realWorld: "L'évaluation post-catastrophe (affichage ATC-20) classe les bâtiments vert, jaune, rouge — inspecté, restreint, dangereux — et l'affiche rouge veut dire que personne n'entre, quoi qu'il y ait dedans.",
    hint: "Traverser la Fracturation",
  },
  disasterBasics: {
    title: "Les premières soixante-douze heures",
    body: "La réponse aux catastrophes roule au triage de l'attention : la vie d'abord, puis l'abri, puis l'eau et la chaleur, puis tout le reste. La liste de présence compte plus que la liste d'outils — sachez qui est où avant d'avoir besoin de le savoir. Faites tourner les gens avant qu'ils cassent; l'épuisement fait ses propres victimes. Et dites les noms des blessés et des morts à voix haute : une équipe qui pleure ensemble continue de travailler ensemble.",
    realWorld: "La gestion des urgences planifie 72 heures d'autonomie; les municipalités canadiennes et la Croix-Rouge enseignent exactement cette fenêtre — eau, chaleur, médicaments, et une liste de qui veille sur qui.",
    hint: "Rencontrer une brèche de Faille, peu importe comment elle finit",
  },
  bastionBuilding: {
    title: "Bâtir, c'est défendre",
    body: "Un bastion n'est pas un mur; c'est tout ce qui se tient dedans. L'aréna que vous avez financé est là où les gens s'abritent. Les maisons occupées sont des foyers qui tiennent une rue. Une cour bien stockée est une préparation qu'on peut toucher. La cote de défense est le monde bâti lu comme une fortification — ce qui veut dire que chaque bâtiment honnête levé dans le calme était une décision militaire que vous ne saviez pas prendre.",
    realWorld: "La recherche en résilience dit la même chose des vraies villes : l'infrastructure sociale — salles, arénas, bibliothèques — est là où les communautés s'abritent vraiment, et elle se bâtit en temps de paix ou pas du tout.",
    hint: "Repousser une intrusion",
  },
  woundCard: {
    title: "Tenir le sol, le reprendre",
    body: "La corruption est un problème d'entretien avant d'être une bataille : elle avance là où personne ne regarde, dégrade ce sur quoi elle se tient, et coûte plus cher à enlever qu'à prévenir. Les fortifications sont une masse salariale, pas un achat — les murs se font mâcher, les pylônes tirent de l'entretien, les tours de guet ne paient que si quelqu'un agit sur ce qu'elles voient. Sceller est le métier inverse : un travail lent et proche, au bord, payé en jours-équipe et en risque. Le registre souverain compte les tuiles, mais ce qu'il mesure, c'est si une ville croit encore que le sol est à elle.",
    realWorld: "Les vrais ouvrages défensifs vivent ou meurent de leurs budgets d'entretien — digues, coupe-feu et clôtures à neige échouent tous de la même façon, par l'entretien reporté des années tranquilles. Prévenir coûte moins cher que reprendre, dans tous les métiers qui touchent au sol.",
    hint: "Lever une fortification ou sceller la corruption",
  },
  deepCard: {
    title: "Par la Porte, retour avec du bois étrange",
    body: "Une expédition, c'est de la formation avec les enjeux laissés dedans : une équipe hors site pendant des jours, la composition qui compte, le risque dit en chiffres clairs avant que quiconque franchisse la Porte. Ce qu'ils rapportent — chitine du Vide, quartz d'éther, verre de Faille, acier-fleur — n'est jamais à vendre, parce que certains matériaux n'existent que là où quelqu'un est allé les chercher. Dépensez-les là où ils fructifient : un quatrième palier sur le mur, de l'acier-fleur dans la ligne de scellement, un kit résonant travaillé plus étrange. Et quand le registre souverain se complète, la question passe de comment survivre au ciel à comment vivre dessous.",
    realWorld: "Les vraies expéditions — sauvetage minier, évaluation de sinistre, logistique polaire — roulent sur la même arithmétique : risque déclaré, gens nommés, provisions payées d'avance, et un rapport de retour qui dit la vérité dans les deux cas.",
    hint: "Ramener une expédition de la Porte",
  },
  bindingCard: {
    title: "Le calme, ça se bâtit",
    body: "La Liaison ne ferme pas le ciel; elle change la relation de la ville avec lui. Les Failles deviennent de la météo — prévues, bornées, contournées en bâtissant — et le travail passe de la survie à l'intendance : dérive surveillée, tempêtes traversées, une station d'ancrage levée zone par zone pour que le système joint paie son loyer aux rues en dessous. Le chemin du magnat rouvre ici, transformé, parce que la maîtrise n'a jamais été la fin de l'histoire. C'était la préparation pour un chantier plus grand.",
    realWorld: "Les communautés qui vivent avec les crues, les saisons de feu et les verglas apprennent la même leçon : le danger part rarement, alors la résilience, c'est l'entretien, la prévision et les codes du bâtiment — le calme comme pratique, pas comme cadeau. La recherche sur le rétablissement parle de croissance post-traumatique : pas l'absence de la blessure, mais une vie rebâtie plus grande autour d'elle.",
    hint: "Accepter la Liaison",
  },
};

/** Fragments the smoke render caught still speaking English. */
Object.assign(PHRASES, {
  "Owner-operator": "Propriétaire-exploitant",
  "Small contractor": "Petit entrepreneur",
  "Established contractor": "Entrepreneur établi",
  "General contractor": "Entrepreneur général",
  Contracts: "Contrats",
  "Service gigs": "Contrats de service",
  "service gigs": "contrats de service",
  "own lane": "leur propre voie",
  held: "tenus",
  "You are at:": "Vous êtes à :",
  "a fair name": "un nom juste",
  "No service promises out.": "Aucune promesse de service en cours.",
  "The plan room sets the pace.": "La salle des plans fixe le rythme.",
  "Suggested next move:": "Prochain mouvement suggéré :",
  "No service gigs held — the Service board on the Bids tab posts":
    "Aucun contrat de service tenu — le tableau de service de l'onglet Soumissions affiche",
  "at your name": "à votre nom",
  "on completion smooths the GC payment lag":
    "à l'achèvement adoucit le délai de paiement de l'entrepreneur général",
  "based here": "basé ici",
  "GCs, tenders, the plan room. Halston as the established career knows it — work enough to bid against rivals.":
    "Entrepreneurs généraux, appels d'offres, la salle des plans. Halston comme la carrière établie la connaît — assez de travail pour soumissionner contre des rivaux.",
  "Standing buildings &amp; anchors": "Bâtiments debout et ancrages",
  "Standing buildings & anchors": "Bâtiments debout et ancrages",
  Oversight: "Surveillance",
  Business: "Affaires",
  training: "formation",
  "lead capacity": "capacité de chef",
  deliveries: "livraisons",
  faster: "plus vite",
  "incident risk": "risque d'incident",
  Tenders: "Appels d'offres",
  "Contract capacity": "Capacité de contrats",
  "win bids only up to your limit (service gigs are their own lane).":
    "ne gagnez des soumissions que jusqu'à votre limite (les contrats de service ont leur propre voie).",
  "Finish a": "Terminez un",
  grow: "faites grandir",
  "hire a": "embauchez un",
  "to take on more": "pour en prendre plus",
  "Commercial work bills in": "Le travail commercial se facture par étapes de",
  "steps with": "avec",
  "paid on each": "payé selon l'horaire de chaque",
  "own schedule": "propre horaire",
  "The shift runs 07:00–15:00 with beats at 09:30, lunch at noon, and 14:00. Breaks are paid. A paced crew buys the hour back in pace; pushing trades breaks for raw minutes and pays in fatigue and loyalty. Character shows either way: the bull-headed hand skips, the old-school hand takes his full lunch, the safety-minded hand insists.":
    "Le quart roule de 7 h à 15 h avec des temps à 9 h 30, dîner à midi et 14 h. Les pauses sont payées. Une équipe au rythme rachète l'heure en cadence; pousser échange les pauses contre des minutes brutes et paie en fatigue et en loyauté. Le caractère paraît dans les deux sens : la tête dure saute, la vieille école prend tout son dîner, le soucieux de sécurité insiste.",
  "Strict — every break kept": "Strict — chaque pause gardée",
  "Flexible — rhythm, character shows": "Flexible — rythme, le caractère paraît",
  "Push — short lunch, no coffee": "Pousser — dîner court, pas de café",
  Flexible: "Flexible",
  Strict: "Strict",
  Push: "Pousser",
  "Home in": "Maison à",
  "Town stage": "Stade de la ville",
  "home worth about": "maison valant environ",
  "From the porch:": "Depuis le porche :",
  "Every 30 days the company pays you a": "Chaque 30 jours, l'entreprise vous paie un",
  "draw, and the month's bills come out of it:": "tirage, et les factures du mois en sortent :",
  food: "nourriture",
  "lifestyle on top": "style de vie par-dessus",
  "Trucks and physio come out of this pocket — never the company's, and never on its credit line.":
    "Camions et physio sortent de cette poche — jamais celle de l'entreprise, et jamais sur sa marge de crédit.",
  Lean: "Frugal",
  "locks against creep": "verrouille contre la dérive",
  "Living large": "Vivre grand",
  "Careful: success creeps. At reputation 16 a standard life quietly becomes a large one, unless Lean is set and locked.":
    "Attention : le succès dérive. À réputation 16, une vie standard devient tranquillement une grande vie, à moins que Frugal soit fixé et verrouillé.",
  "Borrowing rides; the commute grinds": "Emprunter des trajets; le déplacement use",
  "First job awarded": "Premier travail accordé",
  pays: "paie",
  "after completion, with no": "après l'achèvement, sans",
  "Basement finish": "Finition de sous-sol",
  "Board job": "Travail de panneau",
  "Service call": "Appel de service",
  "HVAC call": "Appel CVAC",
  Reno: "Rénovation",
  Repair: "Réparation",
  "grew up around the tools": "a grandi autour des outils",
  "Your name is already known — Bev starts warm (+10 opinion)":
    "Votre nom est déjà connu — Bev commence chaleureuse (+10 d'opinion)",
  "rent was due": "le loyer était dû",
  "in your pocket from day one": "dans votre poche dès le premier jour",
  "good with my hands": "habile de mes mains",
  "the hands remember": "les mains se souviennent",
  "walked away from a desk": "a quitté un bureau",
  "spreadsheets were good for something": "les chiffriers ont servi à quelque chose",
  "framing XP": "XP de charpente",
  "estimating XP": "XP d'estimation",
  "Winter Grind": "Mouture d'hiver",
  "The Comeback": "Le retour",
  "Union Shop": "Atelier syndiqué",
  "No truck": "Pas de camion",
  Beater: "Minoune",
  Reliable: "Fiable",
  New: "Neuf",
  "Bargain kit": "Kit d'aubaine",
  "Trade-grade kit": "Kit de grade métier",
  "Premium kit": "Kit premium",
  "Food bank warehouse": "Entrepôt de banque alimentaire",
  "Arena changeroom rebuild": "Reconstruction des vestiaires d'aréna",
  "Skate park": "Parc de planche à roulettes",
  "Public library fit-out": "Aménagement de la bibliothèque publique",
  "Board the clinic rooms": "Panneautez les salles de la clinique",
  "Board the first shop": "Panneautez la première boutique",
  "Board the substation shed": "Panneautez le hangar de la sous-station",
  "Chase for the power drop": "Courir après le raccordement électrique",
  "Clear and frame a town lot": "Défricher et charpenter un lot de ville",
  "Finish the library corner": "Finir le coin de la bibliothèque",
  "Frame the fire hall bay": "Charpenter la baie de la caserne",
  "Frame the market stalls": "Charpenter les étals du marché",
  "Insulate the pumphouse": "Isoler la station de pompage",
  "Repair the hall roof": "Réparer le toit de la salle",
  "Tape out the schoolroom": "Tirer les joints de la salle d'école",
  "Trench a service run": "Creuser une tranchée de service",
  "A real crew": "Une vraie équipe",
  "A safe month": "Un mois sécuritaire",
  "Bled for it": "Saigné pour",
  "Built by the work": "Bâti par le travail",
  "Established firm": "Firme établie",
  "First contract closed": "Premier contrat fermé",
  "First gig": "Premier contrat",
  "First industry": "Première industrie",
  "Glass-smooth": "Lisse comme du verre",
  "Hired hand": "Main engagée",
  "Made here": "Fabriqué ici",
  "Million-dollar outfit": "Entreprise d'un million",
  "Name on the truck": "Nom sur le camion",
  "Six figures billed": "Six chiffres facturés",
  "Ten buildings standing": "Dix bâtiments debout",
  "The mall is open": "Le centre commercial est ouvert",
  "The whole notebook": "Tout le cahier",
  "Town builder": "Bâtisseur de ville",
  "Twenty-five buildings": "Vingt-cinq bâtiments",
  "Union shop": "Atelier syndiqué",
  "Word travels": "La parole voyage",
  "Standing orders": "Commandes permanentes",
  "The foreman's board": "Le tableau du contremaître",
  "Service dispatch": "Répartition de service",
  "Bid policy": "Politique de soumission",
  "Side work": "Travail d'appoint",
  "a commercial outfit across town": "une entreprise commerciale de l'autre côté de la ville",
  "Cheque to cheque": "Chèque à chèque",
  Overwhelmed: "Débordé",
  Strained: "Tendu",
  "Tight (5%)": "Serré (5 %)",
  "Fair (15%)": "Juste (15 %)",
  "Rich (32%)": "Riche (32 %)",
});

/* Heirlooms (v1.34): names, provenance, terms and effects are
 * bilingual in heirlooms.ts and render through keep(); the
 * display-case chrome and log fragments translate here. */
Object.assign(PHRASES, {
  "Heirlooms — the display case": "Héritages — la vitrine",
  Heirlooms: "Héritages",
  "in the display case": "dans la vitrine",
  "Named tools with provenance, earned at career milestones — never bought, never gambled for. One per pair of hands; field work dulls the edge slowly, and they carry across retirement whole.":
    "Des outils nommés, avec leur histoire, gagnés aux jalons d'une carrière — jamais achetés, jamais gagnés au hasard. Un par paire de mains; le chantier émousse le fil lentement, et ils traversent la retraite entiers.",
  "Earned day": "Gagné le jour",
  condition: "état",
  "carried by": "porté par",
  "Give to": "Donner à",
  "Return to case": "Remettre dans la vitrine",
  "Sharpen & oil": "Aiguiser et huiler",
  "Sharpen &amp; oil": "Aiguiser et huiler",
  "Heirloom earned": "Héritage gagné",
  "It waits in the display case on the Record tab — equip it to the hands it belongs in.":
    "Il attend dans la vitrine de l'onglet Registre — confiez-le aux mains auxquelles il appartient.",
  "Heirlooms carry over whole — the tool box handed down.":
    "Les héritages traversent entiers — la boîte à outils transmise.",
  "The heirlooms in the display case carry over whole — a tool box handed down, nothing spent and nothing picked.":
    "Les héritages de la vitrine traversent entiers — une boîte à outils transmise, rien de dépensé, rien de choisi.",
  "is back in the display case": "est de retour dans la vitrine",
  "carries": "porte",
  "returns to the case — one heirloom per pair of hands":
    "retourne dans la vitrine — un héritage par paire de mains",
  "sharpened, oiled, wiped down": "aiguisé, huilé, essuyé",
  "Full strength again": "Pleine force, de nouveau",
  "That heirloom hasn't been earned yet": "Cet héritage n'a pas encore été gagné",
  "is already sharp and oiled": "est déjà aiguisé et huilé",
});

/* Story Beats (v1.35): scenes are bilingual in story.ts and
 * render through keep(); the people-ledger depth lines, log
 * fragments and ledger reasons translate here. */
Object.assign(PHRASES, {
  "Last interaction — day": "Dernière interaction — jour",
  "No moments in the ledger yet.": "Aucun moment au registre pour l'instant.",
  "Mentor, and she sends work your way — her name opens doors yours hasn't reached yet.":
    "Mentore, et elle vous envoie du travail — son nom ouvre des portes que le vôtre n'a pas encore atteintes.",
  "Mentor. She still checks your corners, and still answers the phone.":
    "Mentore. Elle vérifie encore vos coins, et répond encore au téléphone.",
  "The mentor's gone quiet. That silence costs more than it sounds like.":
    "La mentore est devenue silencieuse. Ce silence coûte plus qu'il n'y paraît.",
  "Mentor — thirty years of taper, watching what you become.":
    "Mentore — trente ans de tirage de joints, à regarder ce que vous devenez.",
  "Rival, friendly. He'll undercut you in March and buy the coffee after.":
    "Rival, amical. Il va vous couper les prix en mars et payer le café après.",
  "Rival, and it's personal. QuickHang prices your jobs like a grudge.":
    "Rival, et c'est personnel. QuickHang price vos contrats comme une rancune.",
  "Rival. QuickHang Bros sets the price you have to beat honestly.":
    "Rival. QuickHang Bros fixe le prix que vous devez battre honnêtement.",
  "Superintendent at": "Surintendante chez",
  "your standing there reads Lv": "votre réputation là-bas est au niveau",
  "and she spends her credibility on it.": "et elle dépense sa crédibilité là-dessus.",
  "Superintendent, currently at": "Surintendante, présentement chez",
  "Her word travels between GCs faster than yours does.":
    "Sa parole voyage entre les entrepreneurs généraux plus vite que la vôtre.",
  "Retired from the yard. The favour retired with him; the friendship didn't.":
    "Retraité de la cour. La faveur est partie avec lui; l'amitié, non.",
  "Yard rep, and his ledger shaves 3% off every price you pay.":
    "Représentant de la cour, et son registre retranche 3 % de chaque prix que vous payez.",
  "Yard rep. A warmer ledger (opinion 30+) would shave 3% off every price.":
    "Représentant de la cour. Un registre plus chaleureux (opinion 30+) retrancherait 3 % de chaque prix.",
  "Founding father — the torch passed on day":
    "Père fondateur — le flambeau est passé le jour",
  "the town's funding is yours, their names stay in the ledger.":
    "le financement du village est à vous, leurs noms restent au registre.",
  "Founding father — the founders still fund":
    "Père fondateur — les fondateurs financent encore",
  "of the daily town work.": "du travail quotidien du village.",
  "A moment": "Un moment",
  "Somebody wants a word, when you have a minute. It's waiting on the Site tab; the work doesn't stop for it, and neither does the clock.":
    "Quelqu'un veut vous parler, quand vous aurez une minute. Ça attend dans l'onglet Chantier; le travail n'arrête pas pour ça, et l'horloge non plus.",
  "Registered the business — crew paid first":
    "Entreprise enregistrée — l'équipe payée en premier",
  "Registered the business — asked, and listened":
    "Entreprise enregistrée — a demandé, et écouté",
  "Registered the business — made her laugh":
    "Entreprise enregistrée — l'a fait rire",
  "Taught the first hire properly": "A bien formé la première embauche",
  "Owned the first failed inspection": "A assumé la première inspection échouée",
  "Argued the drawings on a failed inspection":
    "A contesté les plans lors d'une inspection échouée",
  "Stood at the door for the first family":
    "Était à la porte pour la première famille",
  "First family housed, no fuss made": "Première famille logée, sans flafla",
  "Shook hands at reputation ten": "Poignée de main à la réputation dix",
  "Needled him in the diner at reputation ten":
    "L'a taquiné au resto à la réputation dix",
  "Made the summit list — and the promise":
    "Sur la liste du sommet — et la promesse faite",
  "Negotiated at the summit": "A négocié au sommet",
  "Built the founders' bench": "A bâti le banc des fondateurs",
  "Took the torch quietly": "A pris le flambeau discrètement",
  "Fed the crew at the yard": "A nourri l'équipe dans la cour",
  "Renegotiated the account like a magnate":
    "A renégocié le compte comme un magnat",
  "Kept her number through retirement":
    "A gardé son numéro à travers la retraite",
  "Framed the first pay stub": "A encadré le premier talon de paie",
});


/* Hard Winters (v1.36): scenario definitions are bilingual in
 * content.ts and render through keep(); the card chrome, log
 * titles/bodies and history fragments translate here. */
Object.assign(PHRASES, {
  Scenario: "Scénario",
  Complete: "Terminé",
  Lapsed: "Expiré",
  Failed: "Échoué",
  "Scenario complete": "Scénario terminé",
  "Scenario goal lapsed": "Objectif du scénario expiré",
  "Scenario failed": "Scénario échoué",
  "days left in the window": "jours restants dans la fenêtre",
  "day left in the window": "jour restant dans la fenêtre",
  "legacy on completion; if the window closes first, the goal lapses and the career continues":
    "d'héritage à la réussite; si la fenêtre se ferme d'abord, l'objectif expire et la carrière continue",
  "Done": "Fait",
  "on day": "le jour",
  "The career continues underneath, open-ended now.":
    "La carrière continue en dessous, ouverte maintenant.",
  "The window closed — the goal lapsed with no penalty, and the career continues underneath.":
    "La fenêtre s'est fermée — l'objectif a expiré sans pénalité, et la carrière continue en dessous.",
  "The deadline passed. The sandbox continues.":
    "L'échéance est passée. Le bac à sable continue.",
  "done": "fait",
  "not yet": "pas encore",
  "The goal is tracked on the Record tab; if the window closes first, it lapses softly and the career continues.":
    "L'objectif est suivi dans l'onglet Dossier; si la fenêtre se ferme d'abord, il expire en douceur et la carrière continue.",
  "Started the": "Début du scénario",
  "scenario —": "—",
  "Completed the": "Scénario terminé :",
  "The towns remember a start like that": "Les villages se souviennent d'un départ comme celui-là",
  "legacy). The career continues underneath, open-ended now.":
    "d'héritage). La carrière continue en dessous, ouverte maintenant.",
  "done on day": "fait le jour",
  "of the goal window": "de la fenêtre d'objectif",
  "the window closed. No penalty and no shame in it; the goal lapses and the career continues underneath, exactly as it was.":
    "la fenêtre s'est fermée. Aucune pénalité et aucune honte; l'objectif expire et la carrière continue en dessous, exactement comme elle était.",
  "scenario goal lapsed — the career carried on":
    "objectif du scénario expiré — la carrière a continué",
  "Inherited duplex conversion, Riverside": "Conversion en duplex héritée, Riverside",
  Homeowner: "Propriétaire",
  // Material Gains (v1.51): piece rates, aggregate pile, haul
  "Piece rate": "Taux à la pièce",
  "callout": "déplacement",
  "paid by the piece, client supplies material": "payé à la pièce, le client fournit le matériau",
  "Word of mouth moves the quote around the rate": "Le bouche-à-oreille fait varier le prix autour du taux",
  "Aggregate pile": "Tas de granulats",
  "loads on the pile": "charges sur le tas",
  "loads on order": "charges en commande",
  "pile cap": "capacité du tas",
  "Granular A and washed stone from the pit at": "Granulaire A et pierre lavée de la carrière à",
  "/load. Backfill and pouring draw the pile before they bill — each load replaces": "/charge. Le remblai et la coulée puisent dans le tas avant de facturer — chaque charge remplace",
  "of fill/concrete billing (the pour's aggregate share only; concrete itself still comes by the truck). An empty pile bills exactly as before.":
    "de facturation de remblai/béton (la part granulats de la coulée seulement; le béton vient toujours par camion). Un tas vide facture exactement comme avant.",
  "Lifetime": "À vie",
  "loads bought": "charges achetées",
  "kept from excavation": "gardées de l'excavation",
  "drawn": "puisées",
  "of billing replaced": "de facturation remplacée",
  "loads": "charges",
  "Keep clean excavation fill as aggregate (instead of selling it)":
    "Garder le remblai propre d'excavation comme granulats (au lieu de le vendre)",
  "Town haul contract": "Contrat de transport municipal",
  "Town haul — running": "Transport municipal — en cours",
  "piece rate": "taux à la pièce",
  "/load": "/charge",
  "Accept haul contract": "Accepter le contrat de transport",
  "Today's posting taken — a new one posts tomorrow": "L'offre du jour est prise — une nouvelle demain",
  "paid per load as each lands, gas": "payé par charge à la livraison, essence",
  "Your truck runs it during shift hours; done by end of day": "Votre camion le fait pendant les heures de quart; terminé à la fin du jour",
  "if accepted today, loads dock 10% past the promise. One posting a day; it expires at midnight.":
    "si accepté aujourd'hui, les charges perdent 10 % après la promesse. Une offre par jour; elle expire à minuit.",
  "loads landed, paid per load as each lands (gas": "charges livrées, payées à la livraison (essence",
  "Promise: done by end of day": "Promesse : terminé à la fin du jour",
  "slip past it and loads dock 10%. The truck runs it during shift hours.":
    "dépassez-la et les charges perdent 10 %. Le camion le fait pendant les heures de quart.",
  "Aggregate floor (loads)": "Seuil de granulats (charges)",
  "Granular A to the arena lot": "Granulaire A au stationnement de l'aréna",
  "Washed stone to the water plant": "Pierre lavée à l'usine d'eau",
  "Crusher run for the township yard": "Tout-venant pour le dépôt municipal",
  "Fill for the fairground grading": "Remblai pour le nivellement du champ de foire",
  "Granular B to the new sidewalk bed": "Granulaire B pour le lit du nouveau trottoir",
  "Riprap for the creek bank": "Enrochement pour la berge du ruisseau",
});

/* Playtest fixes (v1.52.1): live-shift payout latch, insulation scope. */
Object.assign(PHRASES, {
  "You've already run today's Live Shift — the next one opens tomorrow.":
    "Vous avez déjà fait le quart en direct d'aujourd'hui — le prochain ouvre demain.",
  "Too short to score — objectives pay for a shift worked, and leaving early still costs nothing.":
    "Trop court pour compter — les objectifs paient pour un quart travaillé, et partir tôt ne coûte toujours rien.",
  "is not in this job's scope — that phase came done":
    "n'est pas dans la portée de ce travail — cette phase est déjà faite",
  "No insulation in this scope — the cavities came done. Next step: hang board.":
    "Aucune isolation dans cette portée — les cavités sont déjà faites. Prochaine étape : poser le panneau.",
  "No insulation in this scope — the cavities came done. Board waits on the framing inspection.":
    "Aucune isolation dans cette portée — les cavités sont déjà faites. Le panneau attend l'inspection de la charpente.",
  "Insulation waits on the framing inspection":
    "L'isolation attend l'inspection de la charpente",
  "Insulating before sign-off risks tear-out.":
    "Isoler avant l'approbation risque un arrachage.",
  "booked for": "prévue pour",
});

/* ---------- The localizer ---------- */

const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Longest phrases first, compiled lazily on first use — phrase
 * blocks appended below this section (Act II) must be in the table
 * before compilation, or they only ever match whole segments
 * (v1.52.2 QA). Word-boundary guarded so "day" never fires inside
 * "today" and "order" never inside "ordering"; proper nouns are
 * simply absent from the table. */
let phraseRes: [RegExp, string][] | null = null;
const PHRASE_RES = (): [RegExp, string][] =>
  (phraseRes ??= Object.entries(PHRASES)
    .filter(([en]) => en.length >= 2 && !/2$/.test(en))
    .sort((a, b) => b[0].length - a[0].length)
    .map(([en, fr]) => [
      new RegExp(`(?<![A-Za-zÀ-ÿ])${escapeRe(en)}(?![A-Za-zÀ-ÿ])`, "g"),
      fr,
    ]));

/** fr-CA number dressing for figures the sim composed in English:
 * $1,234.50 → 1 234,50 $, 12.5% → 12,5 %, thousands grouped. */
function dressNumbers(text: string): string {
  return text
    .replace(/\$([\d,]+(?:\.\d+)?)([KMB])?/g, (_m, num: string, suffix?: string) => {
      const grouped = num.replace(/,/g, " ").replace(".", ",");
      const suf = suffix === "K" ? " k" : suffix === "B" ? " G" : suffix ? ` ${suffix}` : "";
      return `${grouped}${suf} $`;
    })
    .replace(/(\d)\.(\d+)%/g, "$1,$2 %")
    .replace(/(\d)%/g, "$1 %")
    .replace(/×(\d)\.(\d+)/g, "×$1,$2")
    .replace(/\b(\d{1,3}(?:,\d{3})+)\b/g, (m) => m.replace(/,/g, " "));
}

export function localizeText(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return text;
  const exact = PHRASES[trimmed];
  if (exact !== undefined) return text.replace(trimmed, exact);
  let out = text;
  for (const [re, fr] of PHRASE_RES()) {
    if (out.length < 2) break;
    out = out.replace(re, fr);
  }
  return dressNumbers(out);
}

/**
 * Translate a rendered HTML string: text nodes and the human
 * attributes (aria-label, title, placeholder, alt). Tags, data
 * attributes, classes and save codes are never touched — the
 * textarea body is skipped whole.
 */
export function localizeHtml(html: string): string {
  const parts = html.split(/(<[^>]+>)/g);
  let inTextarea = false;
  return parts
    .map((part) => {
      if (part.startsWith("<")) {
        if (/^<textarea[\s>]/.test(part)) inTextarea = true;
        else if (/^<\/textarea>/.test(part)) inTextarea = false;
        return part.replace(
          /\b(aria-label|title|placeholder|alt)="([^"]*)"/g,
          (_m, attr: string, value: string) => `${attr}="${localizeText(value)}"`,
        );
      }
      return inTextarea ? part : localizeText(part);
    })
    .join("");
}

/** Act II (v1.40): the turn, the muster, the bastion's log
 * lines. Proper nouns — Bev, Brent, Dana, Gord, the towns —
 * stay themselves; the sentences around them translate. */
Object.assign(PHRASES, {
  "Something's wrong with the sky": "Quelque chose ne va pas dans le ciel",
  "Face it — whatever is coming, we build against it":
    "Y faire face — quoi qu'il vienne, on bâtit contre",
  "Not yet — the calm is worth keeping a while longer":
    "Pas encore — le calme vaut la peine d'être gardé un peu plus longtemps",
  "Hold the wall — everyone stands": "Tenir le mur — tout le monde se tient",
  "Evacuate the outer works — nobody stands":
    "Évacuer les ouvrages extérieurs — personne ne se tient",
  "Overload the pylons — burn bright, pay in integrity":
    "Surcharger les pylônes — brûler fort, payer en intégrité",
  "The sky breaks": "Le ciel se brise",
  "What the first day cost": "Ce que le premier jour a coûté",
  "The same people, re-read": "Les mêmes gens, relus",
  "A Rift is gathering": "Une Faille se rassemble",
  "The muster question": "La question du rassemblement",
  "The muster is set": "Le rassemblement est décidé",
  "Breach repelled at": "Brèche repoussée à",
  "Breach at": "Brèche à",
  "were given up": "ont été abandonnés",
  "Defense Rating": "Cote de défense",
  "Resonant": "Résonant",
  "salvage": "récupération",
  "Salvage": "Récupération",
  "bastion": "bastion",
  "Bastion": "Bastion",
  "integrity": "intégrité",
  "Integrity": "Intégrité",
});

/** Coverage accounting for the report and the tests. */
export const PHRASE_COUNT = Object.keys(PHRASES).length;
export const CARD_FR_COUNT = Object.keys(CARDS_FR).length;
export const GLOSSARY_FR_COUNT = Object.keys(GLOSSARY_FR).length;
export const EXPLAINER_FR_COUNT = Object.keys(EXPLAINERS_FR).length;

