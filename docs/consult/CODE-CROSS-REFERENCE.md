# Trades Idle — Compact Code Cross-Reference (v1.43.0)

Generated 2026-12-11 from the live tree. Every source file: size, exports with signatures,
top-level constants, and type names. Art data URIs (src/ui/art.ts) and PWA icons
(src/ui/pwaIcons.ts) are listed but their base64 payloads omitted.
Total source: 33325 lines across 38 files (tests/game.test.ts: 9,930 lines, 499 tests, not digested).

## src/game/actions.ts (3157 lines)

**Exports**
- `ActionResult`
- `taskBlocker(state: GameState, workerId: number, taskId: TaskId): string | null`
- `assignTask(state: GameState, workerId: number, taskId: TaskId): ActionResult`
- `MaterialKind`
- `orderMaterials(`
- `buyEquipment(state: GameState, kind: EquipmentKind): ActionResult`
- `serviceEquipment(state: GameState, unitId: number): ActionResult`
- `sellEquipment(state: GameState, unitId: number): ActionResult`
- `setLotMaterialGrade(state: GameState, lotId: string, grade: MaterialGrade): ActionResult`
- `investSupply(state: GameState, town: TownId, line: SupplyLineId): ActionResult`
- `orderLotPackage(`
- `orderProjectPackage(`
- `orderBoards(state: GameState, boards: number, opts?:`
- `hireCost`
- `hire(state: GameState, role: Role): ActionResult`
- `RED_SEAL_FIELD_SKILLS: SkillId[]`
- `RED_SEAL_FIELD_MIN`
- `redSealBlocker(state: GameState, w: Worker): string | null`
- `train(state: GameState, workerId: number, certId: CertId): ActionResult`
- `winChance(state: GameState, margin: Margin): number`
- `bidWinChance(state: GameState, tender: Tender, margin: Margin): number`
- `buyTools(state: GameState, workerId: number): ActionResult`
- `submitBid(state: GameState, tenderId: number, margin: Margin): ActionResult`
- `INVESTIGATE_COST`
- `investigatePlot(state: GameState, tenderId: number): ActionResult`
- `resolveChoice(state: GameState, choiceId: string, optionId: string): ActionResult`
- `setLifestyle(state: GameState, tier: string): ActionResult`
- `buyTruck(state: GameState, tier: number): ActionResult`
- `maintainTruck(state: GameState): ActionResult`
- `seePhysio(state: GameState): ActionResult`
- `workerTravelling`
- `assignProject(state: GameState, workerId: number, projectId: string): ActionResult`
- `setLabourModel(state: GameState, model: "open" | "union"): ActionResult`
- `refreshTenders(state: GameState): ActionResult`
- `refreshServiceBoard(state: GameState): ActionResult`
- `setSideFocus(state: GameState, focus: SideWorkFocus): ActionResult`
- `setOfflineAssignment(`
- `setActiveMegaProject(state: GameState, kind: OfflineProjectKind): ActionResult`
- `setComponentTarget(state: GameState, id: TradeComponentId): ActionResult`
- `setCompactNumbers(state: GameState, on: boolean): ActionResult`
- `setLanguage(state: GameState, language: Language): ActionResult`
- `setTextScale(state: GameState, textScale: TextScale): ActionResult`
- `setHighContrast(state: GameState, on: boolean): ActionResult`
- `setSound(state: GameState, on: boolean): ActionResult`
- `setSoundVolume(state: GameState, volume: SoundVolume): ActionResult`
- `setHaptics(state: GameState, on: boolean): ActionResult`
- `setNotifications(state: GameState, on: boolean): ActionResult`
- `setTownView(state: GameState, mode: TownViewMode): ActionResult`
- `dismissExplainer(state: GameState, id: HelpId): ActionResult`
- `setBreakPolicy(state: GameState, policy: BreakPolicy): ActionResult`
- `setPolicyEnabled(state: GameState, id: PolicyId, enabled: boolean): ActionResult`
- `setPolicyRule(state: GameState, id: PolicyId, rule: string, value: string): ActionResult`
- `pinPlan(`
- `unpinPlan(state: GameState, pinId: number): ActionResult`
- `setCalendarBinding(state: GameState, on: boolean): ActionResult`
- `travelWorkerToGig(state: GameState, workerId: number, projectId: string): ActionResult`
- `travelToGig(state: GameState, projectId: string): ActionResult`
- `acceptGig(state: GameState, tenderId: number): ActionResult`
- `acceptDaily(state: GameState): ActionResult`
- `declineDaily(state: GameState): ActionResult`
- `startInterview(state: GameState): ActionResult`
- `answerInterview(state: GameState, idx: number): ActionResult`
- `chooseSponsor(state: GameState, id: string): ActionResult`
- `registerBusiness(state: GameState): ActionResult`
- `expiresInDays`
- `generateObjectives(_state: GameState, p: Project): LiveObjective[]`
- `startLiveShift(state: GameState): ActionResult`
- `chooseTalk(state: GameState, talkId: string): ActionResult`
- `endLiveShift(state: GameState): ActionResult`
- `resolveLivePrompt(state: GameState, optionId: string): ActionResult`
- `MG_MAX_ROUNDS`
- `MG_MIN_GAP`
- `playMiniGameRound(state: GameState, positions: number[]): ActionResult`
- `courseTuition`
- `enrollCourse(state: GameState, courseId: string): ActionResult`
- `COR_FEE`
- `COR_AUDIT_DAYS`
- `applyForCor(state: GameState): ActionResult`
- `switchTown(state: GameState, town: string): ActionResult`
- `buyLand(state: GameState, devId: number): ActionResult`
- `chooseBid(state: GameState, devId: number, bidIndex: number): ActionResult`
- `SUB_PHASE_RATES: Record<SubPhase, number>`
- `subRemaining`
- `subBlocker(state: GameState, p: Project, phase: SubPhase): string | null`
- `requestSubOffers(state: GameState, projectId: string, phase: SubPhase): ActionResult`
- `acceptSub(state: GameState, projectId: string, offerIndex: number): ActionResult`
- `fundLegacy(state: GameState, projectId: string): ActionResult`
- `requestRetire(state: GameState): ActionResult`
- `retireCompany(state: GameState): void`
- `buySubdivision(state: GameState): ActionResult`
- `listHouse(state: GameState, lotId: string): ActionResult`
- `acceptHouseOffer(state: GameState, lotId: string): ActionResult`
- `declineHouseOffer(state: GameState, lotId: string): ActionResult`
- `crewBuildNeed(state: GameState, lotId: string): ActionResult`
- `subBuildNeed(state: GameState, lotId: string): ActionResult`
- `assignGroundwork(state: GameState, workerId: number, lotId: string): ActionResult`
- `unassignGroundwork(state: GameState, workerId: number): ActionResult`
- `startResearch(state: GameState, id: TechId): ActionResult`
- `equipHeirloom(`
- `maintainHeirloom(state: GameState, id: HeirloomId): ActionResult`
- `startFortification(`
- `startSealing(state: GameState, town: TownId): ActionResult`
- `repairBastion(state: GameState, town: TownId): ActionResult`
- `startBloomSealing(state: GameState, town: TownId): ActionResult`
- `startExpedition(`
- `upgradeTool(state: GameState, workerId: number): ActionResult`
- `startAnchorZone(state: GameState, zone: AnchorZoneId): ActionResult`
- `answerStoryBeat(`
- `dismissStoryBeat(state: GameState, beatId: string): ActionResult`

**Constants**
- `RED_SEAL_FIELD_SKILLS` = ["framing", "boardHanging", "taping", "insulation"]
- `RED_SEAL_FIELD_MIN` = 24
- `INVESTIGATE_COST` = 350
- `MG_MAX_ROUNDS` = 3
- `MG_MIN_GAP` = 100
- `COR_FEE` = 1200
- `COR_AUDIT_DAYS` = 10
- `SUB_PHASE_RATES` = {

**Types**: ActionResult, MaterialKind

## src/game/aegis.ts (1825 lines)

**Exports**
- `AEGIS_REP`
- `AEGIS_LEGACY`
- `AEGIS_DEFER_DAYS`
- `RIFT_WARNING_DAYS`
- `CREEP_COLS`
- `CREEP_ROWS`
- `CREEP_CAP`
- `SOVEREIGN_SEAL_TARGET`
- `SEAL_TILES_PER_WORK`
- `FortDef`
- `FORT_DEFS: Record<FortKind, FortDef>`
- `SEAL_COST: [number, number, number, number]`
- `FORT_UPKEEP_PER_TIER`
- `BastionTown`
- `creepOf`
- `fortOf`
- `fortTier`
- `fortCondition`
- `fortDefense(state: GameState, town: BastionTown): number`
- `creepSpreadPerDay(state: GameState, town: BastionTown): number`
- `workIn`
- `PRINCIPALS`
- `RESONANT: Record<TraitId,`
- `resonantOf`
- `ExoticDef`
- `EXOTICS: Record<ExoticId, ExoticDef>`
- `exoticOf`
- `resonanceStrength`
- `toolLevelOf`
- `specPower(state: GameState, specId: string): number`
- `ExpeditionDef`
- `EXPEDITIONS: Record<1 | 2 | 3, ExpeditionDef>`
- `expeditionsOf`
- `expeditionEligible`
- `beginExpedition(`
- `upgradeResonantTool(`
- `isBound`
- `AnchorZoneDef`
- `ANCHOR_ZONES: Record<AnchorZoneId, AnchorZoneDef>`
- `ANCHOR_ZONE_ORDER: AnchorZoneId[]`
- `ANCHOR_UPKEEP_PER_ZONE`
- `anchorZonesOnline`
- `anchorZoneOnline`
- `beginAnchorZone(`
- `COUNCIL_NAMES: Record<string, string>`
- `councilName`
- `RECON_RESIDENTIAL_LABELS`
- `RECON_COMMERCIAL_LABELS`
- `AegisEvent`
- `isFractured`
- `AegisTerm`
- `aegisTerms(state: GameState): AegisTerm[]`
- `aegisEligible`
- `integrityOf`
- `defenseRating(state: GameState, town: "halston" | "portsable"): number`
- `salvagePriceMult(state: GameState): number`
- `BastionWorkResult`
- `beginFortification(`
- `beginSealing(`
- `repairFortifications(`
- `fracture(state: GameState, today: number): AegisEvent[]`
- `bindWorlds(state: GameState, today: number): AegisEvent[]`
- `dailyAegis(`

**Constants**
- `AEGIS_REP` = 20
- `AEGIS_LEGACY` = 60
- `AEGIS_DEFER_DAYS` = 30
- `RIFT_WARNING_DAYS` = 4
- `CREEP_COLS` = 8
- `CREEP_ROWS` = 6
- `CREEP_CAP` = 32
- `SOVEREIGN_SEAL_TARGET` = 60
- `SEAL_TILES_PER_WORK` = 3
- `FORT_DEFS` = {
- `SEAL_COST` = [700, 120, 200, 18]
- `FORT_UPKEEP_PER_TIER` = 4
- `PRINCIPALS` = ["Bev", "Brent", "Dana", "Gord"] as const
- `RESONANT` = {
- `EXOTICS` = {
- `EXPEDITIONS` = {
- `TOOL_EXOTIC` = {
- `ANCHOR_ZONES` = {
- `ANCHOR_ZONE_ORDER` = ["keel", "ring", "habitat", "dock"]
- `ANCHOR_UPKEEP_PER_ZONE` = 25
- `COUNCIL_NAMES` = {
- `RECON_RESIDENTIAL_LABELS` = [
- `RECON_COMMERCIAL_LABELS` = [
- `ROLE_WEIGHT` = {
- `CREEP_SEED_ORDER` = [

**Types**: FortDef, BastionTown, ExoticDef, ExpeditionDef, AnchorZoneDef, AegisEvent, AegisTerm, BastionWorkResult

## src/game/attributes.ts (534 lines)

**Exports**
- `ATTRIBUTE_IDS: AttributeId[]`
- `ATTRIBUTE_LABELS: Record<AttributeId, string>`
- `BAND_EDGES`
- `bandIndex`
- `bandName`
- `deriveAttributes(w: Worker): Record<AttributeId, number>`
- `attrsOf(w: Worker): Record<AttributeId, number>`
- `attrOf`
- `wearAttrMult`
- `DemandProfile`
- `TASK_DEMANDS: Record<TaskId, DemandProfile>`
- `skillDemand(skill: SkillId): DemandProfile`
- `effectiveAttr(w: Worker, profile: DemandProfile, wear`
- `fatigueRatePerHour(w: Worker, profile: DemandProfile, wear`
- `mismatchRiskMult(w: Worker, profile: DemandProfile, wear`
- `markAttrUse(w: Worker, profile: DemandProfile, day: number): void`
- `growAttributes(`
- `decayAttributes(`
- `BREAK_WINDOWS`
- `breakPolicyOf`
- `breakAt(`
- `breakPaceMult`
- `breakLoyaltyDelta(w: Worker, policy: BreakPolicy, union: boolean): number`
- `sheetReading(`
- `playerBodyAvg(state: GameState): number`
- `strainBodyFactor`
- `AchievementDef`
- `ACHIEVEMENTS: AchievementDef[]`
- `evaluateAchievements(state: GameState): AchievementDef[]`

**Constants**
- `ATTRIBUTE_IDS` = ["strength", "dexterity", "stamina", "focus"]
- `ATTRIBUTE_LABELS` = {
- `BAND_EDGES` = [7, 11, 14, 17.5]
- `BAND_NAMES` = {
- `ROLE_LEANS` = {
- `TRAIT_LEANS` = {
- `TASK_DEMANDS` = {
- `ATTR_BITS` = { strength: 1, dexterity: 2, stamina: 4, focus: 8 }
- `BREAK_WINDOWS` = {
- `ACHIEVEMENTS` = [

**Types**: DemandProfile, AchievementDef

## src/game/calendar.ts (379 lines)

**Exports**
- `PLAN_HORIZON_DAYS`
- `PLAN_MAX_PINS`
- `calendarOf`
- `bindingEarned`
- `planBinding`
- `pinsOf`
- `pinsOn`
- `pinnedSitesOn`
- `planCapacity`
- `pinTargetLabel(state: GameState, pin: PlanPin): string`
- `pinPhaseLabel(pin: PlanPin): string`
- `pinLabel`
- `pinBufferDays(state: GameState, pin: PlanPin): number | null`
- `remainingPhaseTasks(p: Project): TaskId[]`
- `planWarnings(state: GameState, pin: PlanPin): string[]`
- `PlannablePhase`
- `plannablePhases(state: GameState): PlannablePhase[]`
- `notePlanWork(state: GameState, w: Worker): void`
- `PLAN_PIN_BONUS`
- `planBonusFor`
- `dailyPlan(state: GameState, today: number): void`

**Constants**
- `PLAN_HORIZON_DAYS` = 14
- `PLAN_MAX_PINS` = 40
- `PLAN_PIN_BONUS` = 30

**Types**: PlannablePhase

## src/game/clock.ts (19 lines)

**Exports**
- `dayOf`
- `hourOf`
- `isShiftTime`
- `formatClock(time: number): string`
- `daysToMinutes`

## src/game/codex.ts (136 lines)

**Exports**
- `CARD_THEMES:`
- `collectedCardIds(state: GameState): Set<string>`
- `cardCollected`
- `ThemeProgress`
- `codexShelves(state: GameState): ThemeProgress[]`

**Constants**
- `CARD_THEMES` = [
- `ENCOUNTERED` = > boolean> = {

**Types**: ThemeProgress

## src/game/content.ts (1478 lines)

**Exports**
- `GAME_MINUTES_PER_REAL_SECOND`
- `MINUTES_PER_DAY`
- `SHIFT_START_HOUR`
- `SHIFT_END_HOUR`
- `OFFLINE_CAP_MINUTES`
- `SQFT_PER_BOARD`
- `WASTE_FACTOR`
- `COMMERCIAL_PAYMENT_DAYS`
- `RESIDENTIAL_PAYMENT_DAYS`
- `HOLDBACK_RATE`
- `HOLDBACK_RELEASE_DAYS`
- `SKILLS:`
- `TraitDef`
- `TRAITS: TraitDef[]`
- `traitById`
- `BackgroundDef`
- `BACKGROUNDS: BackgroundDef[]`
- `backgroundById`
- `SCENARIO_BACKGROUNDS: Record<string, BackgroundId>`
- `TRAIT_ORIGIN_LINES: Record<TraitId, string>`
- `CertDef`
- `CERTS: CertDef[]`
- `certById`
- `TaskDef`
- `TASKS: TaskDef[]`
- `taskById`
- `TOOL_TIERS:`
- `toolUpgradeCost`
- `toolTierOf`
- `ROLE_INFO: Record<Role,`
- `GcDef`
- `GCS: GcDef[]`
- `gcById`
- `SITE_QUIRKS: SiteQuirk[]`
- `FIRST_NAMES`
- `SITE_NAMES`
- `CardTheme`
- `CardDef`
- `CARDS: CardDef[]`
- `cardById`
- `ScenarioGoalKind`
- `ScenarioCondition`
- `ScenarioDef`
- `SCENARIOS: ScenarioDef[]`
- `scenarioById`
- `HARD_SCENARIOS: ScenarioDef[]`
- `Season`
- `seasonOfDay`
- `TruckTierDef`
- `TRUCK_TIERS: TruckTierDef[]`
- `truckTierDef`
- `SponsorDef`
- `SPONSORS: SponsorDef[]`
- `sponsorById`
- `InterviewQuestion`
- `INTERVIEW_QUESTIONS: InterviewQuestion[]`
- `LegacyProjectDef`
- `LEGACY_PROJECTS: LegacyProjectDef[]`
- `legacyProjectById`
- `RivalDef`
- `RIVALS: RivalDef[]`
- `PersonInfo`
- `PERSON_INFO: PersonInfo[]`
- `personById`
- `CourseDef`
- `COURSES: CourseDef[]`
- `courseById`
- `BEV_LINES: string[]`
- `LiveTalkDef`
- `LIVE_TALKS: LiveTalkDef[]`
- `liveTalkById`
- `LivePromptTemplate`
- `LIVE_PROMPTS: LivePromptTemplate[]`

**Constants**
- `GAME_MINUTES_PER_REAL_SECOND` = 1
- `MINUTES_PER_DAY` = 24 * 60
- `SHIFT_START_HOUR` = 7
- `SHIFT_END_HOUR` = 15
- `OFFLINE_CAP_MINUTES` = 14 * MINUTES_PER_DAY
- `SQFT_PER_BOARD` = 32
- `WASTE_FACTOR` = 1.1
- `COMMERCIAL_PAYMENT_DAYS` = 35
- `RESIDENTIAL_PAYMENT_DAYS` = 3
- `HOLDBACK_RATE` = 0.1
- `HOLDBACK_RELEASE_DAYS` = 45
- `SKILLS` = [
- `TRAITS` = [
- `BACKGROUNDS` = [
- `SCENARIO_BACKGROUNDS` = {
- `TRAIT_ORIGIN_LINES` = {
- `CERTS` = [
- `TASKS` = [
- `TOOL_TIERS` = [
- `ROLE_INFO` = {
- `GCS` = [
- `SITE_QUIRKS` = [
- `FIRST_NAMES` = [
- `SITE_NAMES` = [
- `CARDS` = [
- `SCENARIOS` = [
- `HARD_SCENARIOS` = SCENARIOS.filter((s) => s.hard)
- `TRUCK_TIERS` = [
- `SPONSORS` = [
- `INTERVIEW_QUESTIONS` = [
- `LEGACY_PROJECTS` = [
- `RIVALS` = [
- `PERSON_INFO` = [
- `COURSES` = [
- `BEV_LINES` = [
- `LIVE_TALKS` = [
- `LIVE_PROMPTS` = [

**Types**: TraitDef, BackgroundDef, CertDef, TaskDef, GcDef, CardTheme, CardDef, ScenarioGoalKind, ScenarioCondition, ScenarioDef, Season, TruckTierDef, SponsorDef, InterviewQuestion, LegacyProjectDef, RivalDef, PersonInfo, CourseDef, LiveTalkDef, LivePromptTemplate

## src/game/founders.ts (368 lines)

**Exports**
- `FounderDef`
- `FOUNDERS: FounderDef[]`
- `founderById`
- `dailyOf`
- `ensureFounders(state: GameState): void`
- `townMaturity(state: GameState): number`
- `founderShareFor(state: GameState): number`
- `activeDailyProject`
- `ensureDaily(state: GameState): DailyContract | undefined`
- `currentStreak(state: GameState): number`
- `STREAK_MILESTONE_EVERY`
- `STREAK_GIFT_BOARDS`
- `expireDaily(state: GameState): Project | null`
- `checkTorch(state: GameState): boolean`

**Constants**
- `FOUNDERS` = [
- `TEMPLATES` = [
- `STREAK_MILESTONE_EVERY` = 7
- `STREAK_GIFT_BOARDS` = 15

**Types**: FounderDef, DailyTemplate

## src/game/founding.ts (251 lines)

**Exports**
- `TownStageDef`
- `TOWN_STAGES: TownStageDef[]`
- `stageIndex`
- `stageDef`
- `TownStanding`
- `townStandingOf(state: GameState, city: City, townId?: string): TownStanding`
- `townStageFor(city: City, standing: TownStanding): TownStageId`
- `townStageOf(state: GameState): TownStageId`
- `isFoundingStart`
- `foundingStageOf(state: GameState): TownStageId`
- `stageGateOpen(state: GameState, minStage: TownStageId): boolean`
- `StageTerm`
- `nextStageTerms(`
- `settlersPerDay(state: GameState): number`
- `STAGE_UP_LEGACY: Record<TownStageId, number>`
- `PORCH_LINES: Record<TownStageId, string>`
- `HOME_VALUE_BY_STAGE: Record<TownStageId, number>`

**Constants**
- `TOWN_STAGES` = [
- `STAGE_UP_LEGACY` = {
- `PORCH_LINES` = {
- `HOME_VALUE_BY_STAGE` = {

**Types**: TownStageDef, TownStanding, StageTerm

## src/game/groundwork.ts (639 lines)

**Exports**
- `TRADE_LABELS: Record<TradeId, string>`
- `tradeStageLabel(w: Worker): string`
- `deriveTrade(w: Worker): TradeId`
- `tradeOf(w: Worker, state?: GameState): TradeId`
- `TRADE_IDS: TradeId[]`
- `SUBDIVISION_MIN_REP`
- `SUBDIVISION_LOTS`
- `SUBDIVISION_LAND_COST`
- `LOT_CARRY_PER_DAY`
- `GROUND_EQUIPMENT_PER_DAY: Record<GroundTaskId, number>`
- `GROUND_MATERIAL_PER_UNIT: Record<GroundTaskId, number>`
- `CURE_DAYS`
- `CURE_DAYS_WINTER`
- `CURE_WINTER_COST_PER_DAY`
- `PUMPING_PER_DAY`
- `GROUND_ORDER: GroundTaskId[]`
- `GROUND_TASK_OF: Record<GroundTaskId, TaskId>`
- `GROUND_TASK_INFO: Record<`
- `lotRequired(footprintSqFt: number, plot: Plot): Record<GroundTaskId, number>`
- `BUILD_ORDER:`
- `lotTaskDone`
- `nextGroundTask(lot: Lot): GroundTaskId | null`
- `lotCuring`
- `lotStageLabel`
- `lotWipValue(state: GameState, lot: Lot): number`
- `groundBlocker(w: Worker, task: GroundTaskId): string | null`
- `taskNeedsLead`
- `isGroundLead(w: Worker, task: GroundTaskId): boolean`
- `DEFICIENCY_POOL: string[]`
- `groundFit(w: Worker, task: GroundTaskId):`
- `lotCrew`
- `lotHasLead(state: GameState, lot: Lot): boolean`
- `subdivisionNeeds(state: GameState):`
- `subdivisionRecordOf`
- `developerTerms(state: GameState):`
- `nextSubdivisionLandCost(state: GameState, baseCost: number): number`

**Constants**
- `TRADE_LABELS` = {
- `STAGE_LABELS` = {
- `TRADE_IDS` = [
- `SUBDIVISION_MIN_REP` = 5
- `SUBDIVISION_LOTS` = 8
- `SUBDIVISION_LAND_COST` = 8000
- `LOT_CARRY_PER_DAY` = 6
- `GROUND_EQUIPMENT_PER_DAY` = {
- `GROUND_MATERIAL_PER_UNIT` = {
- `CURE_DAYS` = 3
- `CURE_DAYS_WINTER` = 5
- `CURE_WINTER_COST_PER_DAY` = 45
- `PUMPING_PER_DAY` = 70
- `GROUND_ORDER` = [
- `GROUND_TASK_OF` = {
- `GROUND_TASK_INFO` = {
- `BUILD_ORDER` = [
- `TASK_TRADES` = {
- `TASK_OWNERS` = {
- `TASK_LEADS` = {
- `DEFICIENCY_POOL` = [

## src/game/heirlooms.ts (354 lines)

**Exports**
- `HeirloomKind`
- `HeirloomDef`
- `gigsFinished`
- `cleanSubdivision`
- `HEIRLOOMS: HeirloomDef[]`
- `HEIRLOOM_IDS`
- `heirloomDef`
- `heirloomRecord`
- `heirloomsEarned`
- `equippedHeirloom(`
- `conditionFactor`
- `HEIRLOOM_MAINTAIN_COST`
- `wearHeirloom(state: GameState, worker: Worker, hours: number): void`
- `heirloomPaceMult(state: GameState, worker: Worker): number`
- `heirloomXpMult(state: GameState, worker: Worker): number`
- `heirloomMentorXpMult(`
- `heirloomFatigueMult(state: GameState, worker: Worker): number`
- `heirloomQualityMult(`
- `HeirloomEvent`
- `dailyHeirlooms(state: GameState, today: number): HeirloomEvent[]`

**Constants**
- `HEIRLOOMS` = [
- `HEIRLOOM_IDS` = HEIRLOOMS.map((h) => h.id)
- `HEIRLOOM_MAINTAIN_COST` = 25

**Types**: HeirloomKind, HeirloomDef, HeirloomEvent

## src/game/industry.ts (367 lines)

**Exports**
- `MegaZoneDef`
- `MegaProjectDef`
- `PROJECT_DEFS: Record<OfflineProjectKind, MegaProjectDef>`
- `PROJECT_KINDS: OfflineProjectKind[]`
- `COMPONENT_UNITS`
- `TradeComponentDef`
- `COMPONENT_DEFS: TradeComponentDef[]`
- `componentDef`
- `TRADE_FIRM_SHARE`
- `industryOf`
- `projectOf(state: GameState, kind: OfflineProjectKind): OfflineProject | undefined`
- `allMegaProjects(state: GameState): OfflineProject[]`
- `projectTotalPct`
- `megaDemandMet(state: GameState, kind: OfflineProjectKind): boolean`
- `ensureMegaProjects(state: GameState): OfflineProjectKind[]`
- `activeMegaProject(state: GameState): OfflineProject | undefined`
- `componentLocal`
- `componentPct`
- `relevantComponents`
- `selfSufficiency(state: GameState):`
- `buildableComponent(state: GameState): TradeComponentDef | undefined`
- `TradeFigures`
- `tradeFigures(state: GameState): TradeFigures`
- `tradeActive`
- `dailyTrade(state: GameState): void`

**Constants**
- `PROJECT_DEFS` = {
- `PROJECT_KINDS` = ["factory", "farm", "mall"]
- `COMPONENT_UNITS` = 120
- `COMPONENT_DEFS` = [
- `TRADE_FIRM_SHARE` = 0.4

**Types**: MegaZoneDef, MegaProjectDef, TradeComponentDef, TradeFigures

## src/game/iron.ts (581 lines)

**Exports**
- `GRADE_IDS: MaterialGrade[]`
- `GRADES: Record<`
- `gradeLabel`
- `gradePoints`
- `gradePriceMult`
- `PREMIUM_STOCK_CAP`
- `PREMIUM_RESTOCK_PER_HOUR`
- `premiumStockOf(state: GameState):`
- `ensureGradePiles(state: GameState): NonNullable<GameState["gradePiles"]>`
- `pileTotal`
- `pileAvg(pile: GradePile): number`
- `pileMixLabel(pile: GradePile): string`
- `addToPile(`
- `movePile(`
- `consumePile(`
- `floorMixAvg(state: GameState, kind: "boards" | "lumber"): number`
- `recordGradeUse(use: GradeUse, avgPoints: number, weight: number): void`
- `gradeAvgOf`
- `gradeAvgLabel`
- `wasteGradeMult`
- `deficiencyGradeMult`
- `saleGradeMult`
- `finishGradeBonus`
- `finishGradeCeiling`
- `SPEC_BONUS_RATE`
- `SPEC_MIN_AVG`
- `EquipmentDef`
- `EQUIPMENT: Record<EquipmentKind, EquipmentDef>`
- `EQUIPMENT_KINDS: EquipmentKind[]`
- `EQUIPMENT_FOR_TASK: Partial<Record<GroundTaskId, EquipmentKind>>`
- `breakevenDays(kind: EquipmentKind): number`
- `fleetOf`
- `unitsOf`
- `conditionLabel`
- `serviceCost`
- `sellValue`
- `operatorPresent(state: GameState, kind: EquipmentKind, crew: Worker[]): boolean`
- `EquipDispatch`
- `dispatchEquipment(`
- `fleetStats(state: GameState): NonNullable<FleetState["stats"]>`
- `workEquipment(`
- `dailyFleetUpkeep(state: GameState): number`

**Constants**
- `GRADE_IDS` = ["economy", "standard", "premium"]
- `GRADES` = {
- `PREMIUM_STOCK_CAP` = { boards: 500, lumber: 80 }
- `PREMIUM_RESTOCK_PER_HOUR` = { boards: 6, lumber: 1.5 }
- `SPEC_BONUS_RATE` = 0.08
- `SPEC_MIN_AVG` = 1.6
- `EQUIPMENT` = {
- `EQUIPMENT_KINDS` = [
- `EQUIPMENT_FOR_TASK` = {

**Types**: EquipmentDef, EquipDispatch

## src/game/ledger.ts (214 lines)

**Exports**
- `SNAPSHOT_CAP`
- `booksOf(state: GameState, sinceDay`
- `recordSnapshot(state: GameState, day: number): void`
- `LedgerMetric`
- `LEDGER_METRICS:`
- `metricSeries(`
- `compactNumber(n: number, compact: boolean): string`
- `formatMoney(n: number, compact: boolean): string`
- `compactOn`
- `Explainer`
- `EXPLAINERS: Explainer[]`
- `explainerById`
- `helpSeen`
- `dismissHelp(state: GameState, id: HelpId): void`
- `GlossaryTerm`
- `GLOSSARY: GlossaryTerm[]`

**Constants**
- `SNAPSHOT_CAP` = 400
- `LEDGER_METRICS` = [
- `EXPLAINERS` = [
- `GLOSSARY` = [

**Types**: LedgerMetric, Explainer, GlossaryTerm

## src/game/magnate.ts (558 lines)

**Exports**
- `MAGNATE_REP`
- `MAGNATE_LEGACY`
- `MAGNATE_FAMILIES`
- `MagnateTerm`
- `magnateTerms(state: GameState): MagnateTerm[]`
- `isMagnate`
- `magnateOf`
- `TechDef`
- `TECH_TREE: TechDef[]`
- `techDef`
- `hasTech`
- `researchBlocker(state: GameState, id: TechId): string | null`
- `techFramingMult`
- `techCommercialFramingMult`
- `techLumberMult`
- `techBoardMult`
- `techDeficiencyMult`
- `techBidBonus`
- `techRoughInMult`
- `techUndergroundMult`
- `techHvacMult`
- `techSurveyMult`
- `techSaleMult`
- `energyScoreOf`
- `ChallengeDef`
- `CHALLENGES: ChallengeDef[]`
- `challengeDone`
- `MagnateEvent`
- `dailyMagnate(state: GameState, today: number): MagnateEvent[]`

**Constants**
- `MAGNATE_REP` = 20
- `MAGNATE_LEGACY` = 40
- `MAGNATE_FAMILIES` = 8
- `TECH_TREE` = [
- `EXOTIC_LABEL` = {
- `CHALLENGES` = [

**Types**: MagnateTerm, TechDef, ChallengeDef, MagnateEvent

## src/game/minigame.ts (33 lines)

**Exports**
- `strikeScore`
- `roundScore`
- `roundGrade`

## src/game/offline.ts (695 lines)

**Exports**
- `SIDE_XP_PER_HOUR`
- `SIDE_SQFT_RATE`
- `SIDE_WAGE_RATE`
- `CREW_LABOUR_MARGIN`
- `MALL_XP_PER_HOUR`
- `MALL_WAGE_RATE`
- `FATIGUE_PER_OFFLINE_DAY`
- `FATIGUE_CAP_ADD`
- `FATIGUE_RETURN_CEILING`
- `SIDE_FOCI:`
- `focusLabel`
- `sideWorkOf`
- `strongestFocus(state: GameState): SideWorkFocus`
- `focusOf`
- `assignmentOf(state: GameState, w: Worker): OfflineAssignment`
- `setFocus(state: GameState, focus: SideWorkFocus): void`
- `setAssignment(state: GameState, workerId: number, where: OfflineAssignment): boolean`
- `setActiveProject(state: GameState, kind: OfflineProjectKind): boolean`
- `setTradeTarget(state: GameState, id: TradeComponentId): boolean`
- `MALL_ZONES`
- `mallTotalPct`
- `ensureMegaProjectsAnnounced(state: GameState): OfflineProjectKind[]`
- `ensureOfflineProject(state: GameState): OfflineProject | undefined`
- `shiftHoursBetween(start: number, minutes: number): number`
- `OfflinePlan`
- `planOfflineAbsence(state: GameState): OfflinePlan`
- `gradeLabel`
- `applyOfflineWork(`

**Constants**
- `SIDE_XP_PER_HOUR` = 2.5
- `SIDE_SQFT_RATE` = 0.45
- `SIDE_WAGE_RATE` = 0.35
- `CREW_LABOUR_MARGIN` = 0.15
- `MALL_XP_PER_HOUR` = 1.5
- `MALL_WAGE_RATE` = 0.85
- `FATIGUE_PER_OFFLINE_DAY` = 2.5
- `FATIGUE_CAP_ADD` = 18
- `FATIGUE_RETURN_CEILING` = 65
- `SIDE_FOCI` = [
- `MALL_ZONES` = PROJECT_DEFS.mall.zones
- `UNLOCK_LINES` = > string }> = {

**Types**: OfflinePlan

## src/game/policies.ts (587 lines)

**Exports**
- `PolicyDef`
- `POLICY_DEFS: PolicyDef[]`
- `policyDef`
- `defaultDelegation(): DelegationState`
- `delegationOf`
- `policyUnlocked`
- `policyEnabled`
- `checkPolicyUnlocks(state: GameState): PolicyId[]`
- `productiveTasks(state: GameState, p: Project): TaskId[]`
- `gigHoursEstimate`
- `gigPayPerHour`
- `runPolicies(state: GameState, away: ReadonlySet<number>`

**Constants**
- `POLICY_DEFS` = [

**Types**: PolicyDef

## src/game/rng.ts (30 lines)

**Exports**
- `Rng`
- `createRng(seed: number): Rng`

**Types**: Rng

## src/game/sales.ts (297 lines)

**Exports**
- `HOUSE_BASE_PER_SQFT`
- `COMPLETE_CARRY_PER_DAY`
- `CLOSING_COST_RATE`
- `CLOSING_LEGAL_FEE`
- `DEPOSIT_RATE`
- `logQuality(lot: Lot):`
- `askingPriceFor(state: GameState, lot: Lot): number`
- `lotCarryPerDay(lot: Lot): number`
- `dailySales(state: GameState, today: number): void`
- `BUILD_NEED_SUB_RATE: Record<GroundTaskId, number>`
- `BuildNeed`
- `buildNeeds(state: GameState): BuildNeed[]`

**Constants**
- `HOUSE_BASE_PER_SQFT` = 30
- `COMPLETE_CARRY_PER_DAY` = 22
- `CLOSING_COST_RATE` = 0.035
- `CLOSING_LEGAL_FEE` = 400
- `DEPOSIT_RATE` = 0.05
- `FAMILY_NAMES` = [
- `BUILD_NEED_SUB_RATE` = {

**Types**: BuildNeed

## src/game/save.ts (1327 lines)

**Exports**
- `serialize(state: GameState): string`
- `deserialize(json: string): GameState | null`
- `exportSave(state: GameState): string`
- `importSave(code: string): GameState | null`
- `saveGame(state: GameState): void`
- `loadGame(): GameState | null`
- `clearSave(): void`
- `catchUpOffline(state: GameState, nowMs`

**Constants**
- `HELP_IDS` = EXPLAINERS.map((e) => e.id)
- `KEY` = "trades-idle-save-v1"
- `INF` = "__inf__"

## src/game/scenarios.ts (247 lines)

**Exports**
- `ScenarioConditionProgress`
- `ScenarioProgress`
- `scenarioBaseline(state: GameState): NonNullable<ScenarioState["baseline"]>`
- `scenarioProgress(state: GameState): ScenarioProgress | null`
- `ScenarioEvent`
- `dailyScenario(`

**Types**: ScenarioConditionProgress, ScenarioProgress, ScenarioEvent

## src/game/sim.ts (4572 lines)

**Exports**
- `AdvanceSummary`
- `AdvanceOptions`
- `projectHung`
- `framedOf`
- `insulatedOf`
- `inspectedFramedOf`
- `inspectedHungOf`
- `dugOf`
- `SOIL_DIG_MULT: Record<string, number>`
- `projectCompletion`
- `gigNextTask(p: Project): TaskId | null`
- `boardPrice`
- `lumberPrice`
- `addLog(state: GameState, entry: Omit<LogEntry, "time">): void`
- `maybeUnlock(state: GameState, id: string): void`
- `advance(state: GameState, minutes: number, options: AdvanceOptions`
- `applyLivePromptOutcome(state: GameState, prompt: LivePrompt, optionId: string, rng: Rng): string`
- `tryNpcMove(state: GameState, rng: Rng): boolean`
- `inspectionPassChance(state: GameState, p: Project, kind: "framing" | "closein"): number`
- `FRAMING_FAULT_LABELS: readonly string[]`
- `CLOSEIN_FAULT_LABELS: readonly string[]`
- `applyHoistLine(state: GameState, p: Project): void`
- `applyOtherTradeDamage(state: GameState, p: Project): "damaged" | "backcharged"`
- `applyRfi(state: GameState, p: Project): void`
- `driftCheck(`
- `setPrimaryTrait(state: GameState): void`
- `setSecondaryTrait(state: GameState): void`
- `checkTraitMilestones(state: GameState): void`
- `incidentMult(state: GameState, w: Worker, supervisionRisk: number): number`
- `activeSub`
- `subBlocksTask`
- `dailySubs(state: GameState, today: number): void`
- `logAchievements(state: GameState): void`

**Constants**
- `STEP_MINUTES` = 15
- `MAX_LOG` = 60
- `BASE_INCIDENT_RATE` = 0.0004
- `PREMIUM_BASE_PER_WORKER` = 48
- `SAFETY_CERTS` = ["awareness", "whmis", "firstAid", "workingAtHeights", "supervisor"]
- `SOIL_DIG_MULT` = { clay: 0.85, sand: 1.1, till: 0.95, silt: 1 }
- `SOLO_REPORT` = {
- `GROUND_FAULTS` = {
- `GROUND_GERUNDS` = {
- `NPC_MOVE_DESTINATIONS` = {
- `BUDGET_DRAW` = 3200
- `BUDGET_RENT` = 1100
- `BUDGET_FOOD` = 550
- `LIFESTYLE_EXTRA` = { lean: 0, standard: 350, creep: 1100 }
- `TRUCK_UPKEEP` = 60
- `ECONOMY_ROTATION` = ["steady", "growth", "boom", "steady", "slowdown"]
- `ECONOMY_NOTES` = {
- `INSPECTION_REAL_WORLD` = "Ontario Building Code inspections must pass before work is covered up. Failed inspections
- `FRAMING_FAULT_LABELS` = [
- `CLOSEIN_FAULT_LABELS` = [

**Types**: AdvanceSummary, AdvanceOptions

## src/game/skills.ts (33 lines)

**Exports**
- `MAX_LEVEL`
- `xpForLevel`
- `levelFromXp(xp: number): number`
- `skillLevel`
- `levelProgress(xp: number): number`
- `blankXp(level`
- `totalLevel`

**Constants**
- `MAX_LEVEL` = 99

## src/game/state.ts (2030 lines)

**Exports**
- `MATERIAL_COST_PER_SQFT`
- `LABOUR_COST_PER_SQFT`
- `SQFT_PER_LUMBER_BUNDLE`
- `LUMBER_BASE_PRICE`
- `MARGINS: Record<Margin,`
- `estimateCost`
- `CREDIT_DAILY_RATE`
- `creditLimitFor`
- `creditUsed`
- `creditAvailable`
- `canAfford`
- `gcRepOf`
- `syncReputation`
- `adjustGcRep`
- `TraitMods`
- `traitModsFor(primary?: TraitId, minor?: TraitId): TraitMods`
- `traitStageOf`
- `playerTraitMods(state: GameState): TraitMods`
- `workerTraitMods`
- `BACKGROUND_SIGNAL_SEED`
- `bumpSignal(state: GameState, trait: TraitId, n: number): void`
- `argmaxSignal(state: GameState, exclude?: TraitId): TraitId | undefined`
- `leaningTrait`
- `careerStageOf`
- `seasonOf`
- `riskOf`
- `addRisk(s: GameState, delta: number): number`
- `peopleOf`
- `ledgerOf`
- `adjustOpinion(s: GameState, who: string, delta: number, reason: string): number`
- `addHistory(state: GameState, entry: Omit<HistoryEntry, "day">): void`
- `personalOf`
- `truckOf`
- `bodyOf`
- `homeOf`
- `economyOf`
- `homeXpMult`
- `truckRateMult`
- `truckFatigueMult`
- `economyWinDelta`
- `REGISTER_HOURS`
- `REGISTER_CASH`
- `INTERVIEW_GIGS`
- `unlockCard(state: GameState, id: string): boolean`
- `UNION_WAGE_MULT`
- `UNION_DUES_PER_WORKER_DAY`
- `labourModelOf`
- `projectsOf`
- `activeProjects`
- `ensureProjects(s: GameState): Project[]`
- `workerProject`
- `TierDef`
- `TIERS: TierDef[]`
- `tierOf`
- `tierIndexOf`
- `maxProjects`
- `OFFICE_OVERHEAD_PER_DAY`
- `DifficultyDef`
- `DIFFICULTIES: Record<Difficulty, DifficultyDef>`
- `difficultyOf`
- `NewGameOptions`
- `certValid`
- `certExpired`
- `certificationRank`
- `grantCert(w: Worker, cert: CertId, time: number): void`
- `makeWorker(`
- `generatePlot(rng: Rng, kind: "residential" | "commercial"): Plot`
- `plotCostFactor`
- `cityOf`
- `PORT_LABELS`
- `townOf`
- `portCityOf`
- `activeCity`
- `cityForProject`
- `legacyOf`
- `prestigeMult`
- `tenderBoardSize(state: GameState): number`
- `isBiddableTender(state: GameState, t: Tender): boolean`
- `tenderBoardRng`
- `generateTenders(state: GameState, rng: Rng, count?: number): Tender[]`
- `topUpTenderBoard(state: GameState): number`
- `MAX_HELD_GIGS`
- `isGigProject`
- `heldGigs`
- `contractProjects`
- `gigSlotCap`
- `servicePostingCap`
- `wordOfMouthLabel`
- `GigArchetypeDef`
- `GIG_ARCHETYPES: Record<GigArchetype, GigArchetypeDef>`
- `GIG_ARCHETYPE_LABELS: Record<GigArchetype, string>`
- `GIG_PHASE_LABELS: Record<GigPhase, string>`
- `gigScopeOf`
- `gigPayOf`
- `hasHvacLead`
- `wordOfMouthOf`
- `juggleStatsOf`
- `TownPoint`
- `projectLocation(p: Project): TownPoint &`
- `workerLocationOf(state: GameState, w: Worker): TownPoint &`
- `playerLocationOf(state: GameState): TownPoint &`
- `TravelQuote`
- `travelQuote(from:`
- `travelQuoteFor(`
- `canPayGas`
- `gigPenaltyStageFor`
- `gigDockRate`
- `JuggleStrain`
- `juggleStrain(state: GameState): JuggleStrain`
- `generateGigs(`
- `gigBoardOf`
- `topUpGigBoard(state: GameState, rng: Rng): number`
- `serviceBoardRng`
- `projectFromTender(state: GameState, t: Tender, contractValue: number): Project`
- `newGame(opts: NewGameOptions): GameState`
- `allCertIds`
- `ensureDevelopments(state: GameState): void`

**Constants**
- `MATERIAL_COST_PER_SQFT` = 1.5
- `LABOUR_COST_PER_SQFT` = 1.65
- `SQFT_PER_LUMBER_BUNDLE` = 100
- `LUMBER_BASE_PRICE` = 50
- `MARGINS` = {
- `CREDIT_DAILY_RATE` = 0.0015
- `BACKGROUND_SIGNAL_SEED` = 4
- `REGISTER_HOURS` = 40
- `REGISTER_CASH` = 1200
- `INTERVIEW_GIGS` = 3
- `UNION_WAGE_MULT` = 1.25
- `UNION_DUES_PER_WORKER_DAY` = 2
- `TIERS` = [
- `OFFICE_OVERHEAD_PER_DAY` = 25
- `DIFFICULTIES` = {
- `RESIDENTIAL_LABELS` = ["Basement finish", "Garage conversion", "Home addition", "Duplex conversion", "Cottage bu
- `MID_COMMERCIAL_LABELS` = [
- `BIG_COMMERCIAL_LABELS` = [
- `PORT_LABELS` = [
- `MAX_HELD_GIGS` = 2
- `GIG_ARCHETYPES` = {
- `GIG_ARCHETYPE_LABELS` = {
- `GIG_PHASE_LABELS` = {
- `DEV_CONCEPTS` = ["Townhomes", "Mixed-use block", "Seniors residence", "Retail plaza"]

**Types**: TraitMods, TierDef, DifficultyDef, NewGameOptions, GigArchetypeDef, TownPoint, TravelQuote, JuggleStrain

## src/game/story.ts (700 lines)

**Exports**
- `StoryEffect`
- `StoryOption`
- `StoryBeatDef`
- `STORY_BEATS: StoryBeatDef[]`
- `storyBeatById`
- `presentedBeat(state: GameState): StoryBeatDef | null`
- `storyQueueLength`
- `StoryEvent`
- `dailyStory(state: GameState, today: number): StoryEvent[]`

**Constants**
- `STORY_BEATS` = [

**Types**: StoryEffect, StoryOption, StoryBeatDef, StoryEvent

## src/game/supervision.ts (110 lines)

**Exports**
- `APPRENTICE_RATIO`
- `UNION_APPRENTICE_RATIO`
- `isAvailable`
- `isLead`
- `leadCapacity`
- `SupervisionReport`
- `supervisionReport(`

**Constants**
- `APPRENTICE_RATIO` = 2
- `UNION_APPRENTICE_RATIO` = 3

**Types**: SupervisionReport

## src/game/supply.ts (510 lines)

**Exports**
- `SUPPLY_LINES: SupplyLineId[]`
- `TOWN_IDS: TownId[]`
- `SupplyLineDef`
- `SUPPLY_DEFS: Record<SupplyLineId, SupplyLineDef>`
- `SUPPLY_LEVEL_COSTS`
- `SUPPLY_UPKEEP_PER_LEVEL`
- `REMOTE_FLOW_FACTOR`
- `townName`
- `townSpec(state: GameState, town: TownId): Record<SupplyLineId, number>`
- `townSpecReasons(state: GameState, town: TownId): string[]`
- `supplyLevel`
- `anySupplyInvestment`
- `SupplyFlow`
- `supplyFlow(state: GameState, line: SupplyLineId, target: TownId`
- `supplyPriceMult`
- `supplyShortageMult`
- `supplyImportMult`
- `supplyLeadHours(state: GameState, kind: "boards" | "lumber"): number`
- `PackageFirm`
- `PackageDef`
- `PACKAGE_DEFS: Record<PackageKind, PackageDef>`
- `PACKAGE_KINDS: PackageKind[]`
- `packageFirm`
- `packageQuote(`
- `packageSaleMult(lot: Lot): number`
- `SupplyEvent`
- `dailySupply(state: GameState, today: number): SupplyEvent[]`
- `lotPackageBlocker(_state: GameState, lot: Lot, kind: PackageKind): string | null`
- `projectPackageBlocker(_state: GameState, p: Project, kind: PackageKind): string | null`

**Constants**
- `SUPPLY_LINES` = ["lumber", "board", "components", "food"]
- `TOWN_IDS` = ["halston", "portsable"]
- `SUPPLY_DEFS` = {
- `SUPPLY_LEVEL_COSTS` = [4000, 9000, 18000]
- `SUPPLY_UPKEEP_PER_LEVEL` = 3
- `LEVEL_FACTOR` = [0, 0.6, 0.8, 1]
- `REMOTE_FLOW_FACTOR` = 0.65
- `PACKAGE_DEFS` = {
- `PACKAGE_KINDS` = ["masonry", "glazing"]

**Types**: SupplyLineDef, SupplyFlow, PackageFirm, PackageDef, SupplyEvent

## src/game/types.ts (2172 lines)

**Exports**
- `SkillId`
- `SkillGroup`
- `BackgroundId`
- `FoundingId`
- `TownStageId`
- `FoundingTownState`
- `TraitStage`
- `TraitId`
- `Role`
- `TradeId`
- `AttributeId`
- `BreakPolicy`
- `MaterialGrade`
- `EquipmentKind`
- `EquipmentUnit`
- `FleetState`
- `GradePile`
- `GradePiles`
- `GradeUse`
- `CertId`
- `TaskId`
- `GroundTaskId`
- `ToolTier`
- `Difficulty`
- `ProjectKind`
- `GcId`
- `Worker`
- `SiteQuirk`
- `Plot`
- `InspectionFault`
- `SubPhase`
- `SubOffer`
- `SubContract`
- `GigPhase`
- `GigArchetype`
- `GigInfo`
- `FounderId`
- `DailyMeter`
- `DailyContract`
- `DailyInfo`
- `DailyState`
- `Project`
- `Margin`
- `Tender`
- `Order`
- `Receivable`
- `HistoryEntry`
- `CityBuilding`
- `City`
- `SideWorkFocus`
- `OfflineAssignment`
- `OfflineProjectKind`
- `SideWorkState`
- `OfflineZone`
- `OfflineProject`
- `TradeComponentId`
- `TradeComponentState`
- `TradeLedger`
- `IndustryState`
- `ReturnReport`
- `BuildLogEntry`
- `HouseOffer`
- `LotSale`
- `LotSub`
- `Lot`
- `TownId`
- `SupplyLineId`
- `SupplyState`
- `PackageKind`
- `PackageOrder`
- `Subdivision`
- `PolicyId`
- `DelegationState`
- `PlanPin`
- `CalendarState`
- `TechId`
- `DaySnapshot`
- `HelpId`
- `Language`
- `TextScale`
- `SoundVolume`
- `TownViewMode`
- `PrefsState`
- `BooksState`
- `HeirloomId`
- `HeirloomRecord`
- `StoryBeatId`
- `StoryState`
- `MagnateState`
- `MusterChoice`
- `IntrusionForecast`
- `IntrusionRecord`
- `MemorialEntry`
- `FortKind`
- `Fortification`
- `BastionWork`
- `ExoticId`
- `Expedition`
- `AegisState`
- `AnchorZoneId`
- `AnchorStation`
- `DevBid`
- `Development`
- `PendingChoice`
- `PersonState`
- `LedgerEntry`
- `Lifestyle`
- `PersonalFinances`
- `Truck`
- `EconomyPhase`
- `Economy`
- `Callback`
- `LogKind`
- `LiveObjective`
- `LivePrompt`
- `LiveShift`
- `LogEntry`
- `ScenarioState`
- `GameState`

**Types**: SkillId, SkillGroup, BackgroundId, FoundingId, TownStageId, FoundingTownState, TraitStage, TraitId, Role, TradeId, AttributeId, BreakPolicy, MaterialGrade, EquipmentKind, EquipmentUnit, FleetState, GradePile, GradePiles, GradeUse, CertId, TaskId, GroundTaskId, ToolTier, Difficulty, ProjectKind, GcId, Worker, SiteQuirk, Plot, InspectionFault, SubPhase, SubOffer, SubContract, GigPhase, GigArchetype, GigInfo, FounderId, DailyMeter, DailyContract, DailyInfo, DailyState, Project, Margin, Tender, Order, Receivable, HistoryEntry, CityBuilding, City, SideWorkFocus, OfflineAssignment, OfflineProjectKind, SideWorkState, OfflineZone, OfflineProject, TradeComponentId, TradeComponentState, TradeLedger, IndustryState, ReturnReport, BuildLogEntry, HouseOffer, LotSale, LotSub, Lot, TownId, SupplyLineId, SupplyState, PackageKind, PackageOrder, Subdivision, PolicyId, DelegationState, PlanPin, CalendarState, TechId, DaySnapshot, HelpId, Language, TextScale, SoundVolume, TownViewMode, PrefsState, BooksState, HeirloomId, HeirloomRecord, StoryBeatId, StoryState, MagnateState, MusterChoice, IntrusionForecast, IntrusionRecord, MemorialEntry, FortKind, Fortification, BastionWork, ExoticId, Expedition, AegisState, AnchorZoneId, AnchorStation, DevBid, Development, PendingChoice, PersonState, LedgerEntry, Lifestyle, PersonalFinances, Truck, EconomyPhase, Economy, Callback, LogKind, LiveObjective, LivePrompt, LiveShift, LogEntry, ScenarioState, GameState

## src/main.ts (824 lines)

## src/ui/art.ts (51 lines)

**Exports**
- `KEYART_ACT1`
- `PORTRAITS: Record<string, string>`
- `HEADERS: Record<string, string>`
- `TOWN_PLATES: Record<"halston" | "portsable", string>`
- `KEYART_ACT2`
- `KEYART_ACT3`

**Constants**
- `KEYART_ACT1` = "data:image/webp
- `PORTRAITS` = {
- `HEADERS` = {
- `TOWN_PLATES` = {
- `KEYART_ACT2` = "data:image/webp
- `KEYART_ACT3` = "data:image/webp

## src/ui/feedback.ts (379 lines)

**Exports**
- `CueId`
- `CUE_IDS: CueId[]`
- `ToneSpec`
- `NoiseSpec`
- `CueSpec`
- `CUES: Record<CueId, CueSpec>`
- `cueLength`
- `cueForLog(entry: Pick<LogEntry, "kind" | "title">): CueId | null`
- `totalLevels(state: GameState): number`
- `SiteNotification`
- `notificationForLog(`
- `promiseNotifications(`
- `NotificationGate`
- `unlockAudio(): boolean`
- `playCue(cue: CueId, volume: number): void`
- `playHaptic(cue: CueId): void`
- `NotifyPermission`
- `notifyPermission(): NotifyPermission`
- `requestNotifyPermission(): Promise<NotifyPermission>`
- `showNotification(note: SiteNotification): void`

**Constants**
- `CUE_IDS` = [
- `CUES` = {

**Types**: CueId, ToneSpec, NoiseSpec, CueSpec, SiteNotification, NotifyPermission

## src/ui/i18n.ts (1914 lines)

**Exports**
- `langOf`
- `StringKey`
- `t(lang: Language, key: StringKey): string`
- `CHROME_KEYS`
- `missingFrKeys`
- `formatNumber(lang: Language, n: number, compact: boolean): string`
- `formatMoneyLang(lang: Language, n: number, compact: boolean): string`
- `formatClockLang(lang: Language, time: number, day: number): string`
- `seasonLabel`
- `economyLabel`
- `PHRASES: Record<string, string>`
- `EXPLAINERS_FR: Record<HelpId,`
- `GlossaryFr`
- `GLOSSARY_FR: Record<string, GlossaryFr>`
- `CardFr`
- `CARDS_FR: Record<string, CardFr>`
- `localizeText(text: string): string`
- `localizeHtml(html: string): string`
- `PHRASE_COUNT`
- `CARD_FR_COUNT`
- `GLOSSARY_FR_COUNT`
- `EXPLAINER_FR_COUNT`

**Constants**
- `STRINGS` = {
- `CHROME_KEYS` = Object.keys(STRINGS.en) as StringKey[]
- `PHRASES` = {
- `EXPLAINERS_FR` = {
- `GLOSSARY_FR` = {
- `CARDS_FR` = {
- `PHRASE_RES` = Object.entries(PHRASES)
- `PHRASE_COUNT` = Object.keys(PHRASES).length
- `CARD_FR_COUNT` = Object.keys(CARDS_FR).length
- `GLOSSARY_FR_COUNT` = Object.keys(GLOSSARY_FR).length
- `EXPLAINER_FR_COUNT` = Object.keys(EXPLAINERS_FR).length

**Types**: StringKey, GlossaryFr, CardFr

## src/ui/pwa.ts (305 lines)

**Exports**
- `APP_VERSION: string`
- `THEME_COLOUR`
- `ACCENT_COLOUR`
- `cacheName`
- `PRECACHE_URLS`
- `manifestObject(): Record<string, unknown>`
- `manifestJson`
- `ICON_SVG`
- `serviceWorkerSource(version: string`
- `InstallState`
- `installState(opts:`
- `isIos(userAgent: string, maxTouchPoints`
- `isStandalone(): boolean`
- `InstallPromptEvent extends Event`
- `ServiceWorkerHooks`
- `registerServiceWorker(hooks: ServiceWorkerHooks`

**Constants**
- `APP_VERSION` = typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : "0.0.0"
- `THEME_COLOUR` = "#14181d"
- `ACCENT_COLOUR` = "#ff8a1f"
- `PRECACHE_URLS` = [
- `ICON_SVG` = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
- `CACHE` = ${JSON.stringify(cacheName(version))}
- `SHELL` = ${JSON.stringify([...PRECACHE_URLS])}

**Types**: InstallState, InstallPromptEvent, ServiceWorkerHooks

## src/ui/pwaIcons.ts (534 lines)

**Exports**
- `ICON_PNG_BASE64: Record<string, string>`

**Constants**
- `ICON_PNG_BASE64` = {

## src/ui/render.ts (3551 lines)

**Exports**
- `Tab`
- `RenderUiState`
- `esc`
- `renderCreation(language: Language`
- `renderGame(state: GameState, tab: Tab, toast: string | null, ui: RenderUiState`

**Constants**
- `TRADE_IDENTITIES` = [
- `LOGO` = `
- `TAB_ICONS` = {
- `TILE_ICONS` = {

**Types**: Tab, RenderUiState

## src/ui/townView.ts (942 lines)

**Exports**
- `TOWN_COLS`
- `TOWN_ROWS`
- `TOWN_TILE_CAP`
- `TownTileKind`
- `LotVisualStage`
- `TownTile`
- `TownScene`
- `lotVisualStage(lot: Lot): LotVisualStage`
- `deriveTownScene(state: GameState): TownScene`
- `renderTownSvg(scene: TownScene, lang: Language, selectedId?: string): string`
- `renderTownFlat(scene: TownScene, lang: Language, selectedId?: string): string`

**Constants**
- `TOWN_COLS` = 8
- `TOWN_ROWS` = 6
- `TOWN_TILE_CAP` = TOWN_COLS * TOWN_ROWS
- `VIEW_W` = 448
- `VIEW_H` = 332

**Types**: TownTileKind, LotVisualStage, TownTile, TownScene, Palette

## src/ui/styles.css (622 lines)

Selectors: .screen, .pixel, .accent, .muted, .small, .good, .warn, .danger, .eyebrow, .top, .brand, .logo-mark, .brand-text, .brand-text .eyebrow, .cash, .chips-row, .hchip, .content, .banner, .tab-header, .banner-text, .banner-text h2, .banner-text p, .town-plate, .town-plate img, .town-plate figcaption, .card, .card h2, .card h2::after, .card .line h2, .card p, .line, .grow, .row, .row.wrap, .row > button, .bar, .bar > div, .progress, .progress span:last-child, .stats, .stats div, .stats .pixel, .avatar, .avatar.you, .sheet-head, .worker, .chip, .chip.warn, .chip.bad, .chip.trait-badge, .scope-chips, .scope-label, .chip.scope-chip, .specialist, .task, .task.on, .task.off-trade, .task.blocked, .hero-card, .medallion, .medallion svg, .unlocks, .unlock, .unlock-icon, .unlock-icon svg, .unlock-text, .skill, .skill.on, .skill .lvl, .skill.on .lvl, .city-svg, .town-svg, .town-tile, .town-tile .tile-ring, .town-tile.selected .tile-ring, .town-tile:focus-visible .tile-ring, .town-caption, .town-flat, .town-flat-cell, .town-flat-cell small, .town-flat-cell.on, .town-flat-cell.creep, .town-flat-cell.empty, .card.choice, .event.incident, .event.money, .event.warn, .realworld, .realworld .pixel, .toast, .tabs, .tabs button, .tabs button .tab-icon, .tabs button .tab-icon svg, .tabs button.active, .tabs button.active .tab-icon, .tabs button.active:hover, .creation, .hero, .art-hero, .person-id, .portrait, .creation h1, .creation form, .creation button.primary, .field, .field input, .field input:foc
