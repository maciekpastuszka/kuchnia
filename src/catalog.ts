import type { Item, ItemType, Settings } from './types'

export const DEFAULT_SETTINGS: Settings = {
  ceilingHeight: 270,
  plinthHeight: 10,
  baseCarcassHeight: 78,
  baseCarcassDepth: 51,
  counterThickness: 2,
  counterDepth: 60,
  counterOverhang: 2,
  boardThickness: 1.8,
  frontThickness: 1.8,
  frontGap: 0.3,
  frontSideGap: 0.2,
  ovenColumnDepth: 51,
  shallowLowerFront: 205.9,
  shallowFloorGap: 1,
  shallowWallGap: 1,
  tipOnGap: 0.3,
  shallowTopBlend: 12,
  vanityTop: 85,
  wallCabinetBottom: 148,
  wallCabinetDepth: 35,
  wallGripGap: 2,
  ceilingGap: 2,
  frontMaterial: 'denim',
  carcassMaterial: 'denim',
  baseFrontMaterial: 'casella',
  baseCarcassMaterial: 'casella',
  stoneColor: 'white',
  handleColor: 'bordo',
  wallsTransparent: false,
  showDims: true,
}

/** Amica PC7511FT – wymiary z karty produktu, wycięcie wg e-katalog (do potwierdzenia w instrukcji). */
export const HOB = { w: 77, d: 51.8, h: 4.8, cutW: 75.3, cutD: 49 }
/** Franke Box BXX 210/110-68 – montaż podwieszany. */
export const SINK = { w: 72.5, d: 45, bowlW: 68.5, bowlD: 41, bowlH: 20 }
/** Amica EED37671BA – 59,5 × 59,5 × 57, wnęka 60 cm wysokości. */
export const OVEN = { w: 59.5, h: 59.5, d: 57, nicheH: 60, frontDrop: 0.7 }
/** Wymagana wnęka w słupku wg rysunku zabudowy piekarnika: szer. min. 56, wys. 59,5, gł. min. 55 cm. `frontDrop` – front schodzi 7 mm poniżej korpusu piekarnika. */
export const OVEN_NICHE_MIN = { w: 56, h: 59.5, d: 55 }
export const OVEN_COLUMN_WIDTH = 60
/** Lodówka wolnostojąca – domyślne wymiary. */
export const FRIDGE = { w: 60, d: 65, h: 200 }
export const SHALLOW_DEPTH = 24
/** Przeszkoda na ścianie (gniazdko, kranik) – domyślne wymiary i wysokość dolnej krawędzi od podłogi. */
export const OBSTACLE = { w: 10, d: 5, h: 10, elevation: 50 }
/**
 * Fronty szafek kuchennych wg producenta: o 7 mm niższe od korpusu (2 mm od dołu, 5 mm pod blatem), o 4 mm węższe.
 * Wzorcowe czoła od dołu dla korpusu 72 cm – przy innej wysokości proporcje zostają, a szczeliny między czołami są stałe
 * (z wzorca: 71,3 cm minus suma czół, czyli 2,5 mm w układzie 2+1 i 3 mm w układzie 2-0).
 */
export const FRONT_BOTTOM_GAP = 0.2
export const FRONT_TOP_GAP = 0.5
const REF_CARCASS = 72
const REF_FRONTS: Record<1 | 2 | 3, number[]> = { 1: [REF_CARCASS - FRONT_BOTTOM_GAP - FRONT_TOP_GAP], 2: [35.5, 35.5], 3: [28.4, 28.4, 14] }

export const counterTop = (s: Settings) => s.plinthHeight + s.baseCarcassHeight + s.counterThickness
export const baseTop = (s: Settings) => s.plinthHeight + s.baseCarcassHeight
export const baseDepth = (s: Settings) => s.baseCarcassDepth + s.frontThickness
/** Luz za korpusem szafki dolnej, wynikający z głębokości blatu i wysięgu przed fronty. */
export const baseWallGap = (s: Settings) => Math.max(0, s.counterDepth - baseDepth(s) - s.counterOverhang)
/** Linia podziału płytkich słupków: szczelina nad podłogą + dolny front + pół szczeliny między frontami. */
/** Góra górnego korpusu płytkich słupków – nad nim blenda `shallowTopBlend` do sufitu. */
export const shallowUpperTop = (s: Settings) => s.ceilingHeight - s.shallowTopBlend
export const shallowSplit = (s: Settings) => s.shallowFloorGap + s.shallowLowerFront + frontInset(s)
/** Fronty słupków odsunięte od krawędzi korpusu o `frontSideGap` z każdej strony – góra i dół tak samo jak lewo i prawo. */
export const frontInset = (s: Settings) => s.frontSideGap
/** Front pod blendą: tyle samo od blendy, co od frontu poniżej (2 × odsunięcie = 4 mm), bo blenda dochodzi do korpusu. */
export const blendGap = (s: Settings) => 2 * frontInset(s)
/** Szafka górna: front i spód płyty pod szafką na `wallCabinetBottom`, korpus stoi na płycie. */
export const wallCarcassBottom = (s: Settings) => s.wallCabinetBottom + s.boardThickness
/** Płyta pod szafkami górnymi: głębokość korpusu minus cofnięcie za tył frontów. */
export const wallPanelDepth = (s: Settings) => s.wallCabinetDepth - s.frontThickness - s.wallGripGap
export const ovenNicheTop = (s: Settings) => baseTop(s) + OVEN.nicheH
/** Półka pod piekarnikiem: front piekarnika (7 mm niżej niż korpus) zaczyna się 2 mm nad drzwiami pod nim (jak odsunięcie frontów od korpusu). */
export const ovenShelfTop = (s: Settings) => baseFrontRange(s)[1] + frontInset(s) + OVEN.frontDrop
/** Wnęka na piekarnik w słupku: szerokość między bokami, wysokość od półki do wieńca nad wnęką, głębokość korpusu. */
export const ovenNiche = (s: Settings) => ({ w: OVEN_COLUMN_WIDTH - 2 * s.boardThickness, h: ovenNicheTop(s) - ovenShelfTop(s), d: s.ovenColumnDepth })

export interface CatalogEntry {
  key: string
  type: ItemType
  label: string
  hint: string
  defaults: Partial<Item>
}

export const CATALOG: CatalogEntry[] = [
  { key: 'drawers', type: 'base_drawers', label: 'Szafka dolna – 3 szuflady', hint: 'standard 60 cm, pod płytą 90 cm', defaults: { width: 60, drawers: 3 } },
  { key: 'door', type: 'base_door', label: 'Szafka dolna z drzwiczkami', hint: 'do 60 cm jedne drzwi, szersza dwoje', defaults: { width: 60, hinge: 'L' } },
  { key: 'sinkcab', type: 'base_drawers', label: 'Szafka zlewowa 80 – 1 szuflada', hint: 'wycięcie U na syfon, Franke min. 80 cm', defaults: { width: 80, drawers: 1 } },
  { key: 'dishwasher', type: 'dishwasher', label: 'Zmywarka do zabudowy', hint: 'pełna zabudowa, wnęka 88 cm = XXL', defaults: { width: 60 } },
  { key: 'corner', type: 'base_corner', label: 'Szafka narożna L 90×90', hint: 'drzwi łamane', defaults: { width: 90 } },
  { key: 'blind', type: 'base_blind_corner', label: 'Szafka narożna – ślepy narożnik', hint: 'korpus 90: blenda 40 + drzwiczki 49,6', defaults: { width: 90, blindSide: 'L', blindWidth: 40, hinge: 'R' } },
  { key: 'filler', type: 'filler', label: 'Blenda', hint: 'wypełnienie przy narożniku lub ścianie, od 0,5 cm', defaults: { width: 7 } },
  { key: 'counter', type: 'countertop', label: 'Blat konglomerat 2 cm', hint: 'głębokość 60 cm', defaults: { width: 120 } },
  { key: 'hob', type: 'hob', label: 'Płyta Amica PC7511FT', hint: '77 × 51,8 cm, wycięcie 75,3 × 49', defaults: {} },
  { key: 'sink', type: 'sink', label: 'Zlew Franke BXX 210/110-68', hint: 'podwieszany, komora 68,5 × 41', defaults: {} },
  { key: 'oven', type: 'oven_column', label: 'Słupek z piekarnikiem Amica', hint: 'EED37671BA, fronty nakładane, TIP-ON', defaults: { underOvenDoor: true, hinge: 'L' } },
  { key: 'shallow', type: 'shallow_column', label: 'Płytki słupek 24 cm', hint: 'dolna + górna szafka, TIP-ON', defaults: { width: 40, hinge: 'L' } },
  { key: 'vanity1', type: 'vanity', label: 'Szafka podwieszana pod zlew – 1 szuflada', hint: '60 × 46 × 40 cm, wycięcie U na syfon', defaults: { width: 60, depth: 46, height: 40, drawers: 1 } },
  { key: 'vanity2', type: 'vanity', label: 'Szafka podwieszana pod zlew – 2 szuflady', hint: '60 × 46 × 55 cm', defaults: { width: 60, depth: 46, height: 55, drawers: 2 } },
  { key: 'colupper', type: 'column_upper', label: 'Szafka górna słupka', hint: 'osobny element nad słupkiem, TIP-ON', defaults: { width: 40, depth: SHALLOW_DEPTH, upperOf: 'shallow', hinge: 'L' } },
  { key: 'ceilingblend', type: 'ceiling_blend', label: 'Blenda pod sufitem', hint: 'jeden element nad rzędem słupków, w linii frontów', defaults: { width: 100 } },
  { key: 'curvedend', type: 'curved_end', label: 'Zakończenie łukowe słupków', hint: 'fronty gięte bez korpusu: 3 cm prosto + łuk R20 do ściany', defaults: { width: 23, depth: SHALLOW_DEPTH + 1, radius: 20, curveSide: 'R' } },
  { key: 'sidepanel', type: 'side_panel', label: 'Płyta boczna do sufitu', hint: 'obok słupka, w licu frontów', defaults: { width: 1.8, depth: 58 } },
  { key: 'wallpanel', type: 'wall_panel', label: 'Płyta pod szafkami górnymi', hint: 'cofnięta za fronty – chwyt od dołu', defaults: { width: 90 } },
  { key: 'wall', type: 'wall_cabinet', label: 'Szafka górna do sufitu', hint: 'gł. 35 cm, chwyt za dolną krawędź frontu', defaults: { width: 60, hinge: 'L' } },
  { key: 'fridge', type: 'fridge', label: 'Lodówka wolnostojąca', hint: '60 × 65 cm, wysokość do ustawienia', defaults: { width: FRIDGE.w, height: FRIDGE.h } },
]

/** Przeszkoda – dodawana ikoną w pasku bocznym, nie z listy mebli. */
export const OBSTACLE_ENTRY: CatalogEntry = {
  key: 'obstacle',
  type: 'obstacle',
  label: 'Przeszkoda',
  hint: 'gniazdko, kranik, rura',
  defaults: { width: OBSTACLE.w, depth: OBSTACLE.d, height: OBSTACLE.h, elevation: OBSTACLE.elevation },
}

export const TYPE_LABEL: Record<ItemType, string> = {
  base_drawers: 'Szafka szufladowa',
  base_door: 'Szafka z drzwiczkami',
  base_corner: 'Szafka narożna L',
  base_blind_corner: 'Szafka narożna – ślepy narożnik',
  filler: 'Blenda',
  countertop: 'Blat konglomerat',
  hob: 'Płyta ceramiczna Amica PC7511FT',
  sink: 'Zlew Franke Box BXX 210/110-68',
  oven_column: 'Słupek z piekarnikiem',
  shallow_column: 'Płytki słupek',
  wall_cabinet: 'Szafka górna',
  wall_panel: 'Płyta pod szafkami górnymi',
  side_panel: 'Płyta boczna do sufitu',
  column_upper: 'Szafka górna słupka',
  vanity: 'Szafka podwieszana pod zlew',
  dishwasher: 'Zmywarka do zabudowy',
  fridge: 'Lodówka wolnostojąca',
  obstacle: 'Przeszkoda',
  ceiling_blend: 'Blenda pod sufitem',
  curved_end: 'Zakończenie łukowe słupków',
}

export const isBaseCabinet = (t: ItemType) => t === 'base_drawers' || t === 'base_door' || t === 'base_corner' || t === 'base_blind_corner'
/** Meble w materiale szafek dolnych (reszta – słupki i szafki górne – w materiale ogólnym). */
export const usesBaseMaterial = (t: ItemType) => isBaseCabinet(t) || t === 'dishwasher' || t === 'filler' || t === 'vanity'

/** Materiał frontów i korpusu danego mebla. */
export function materialsFor(item: Item, s: Settings) {
  return usesBaseMaterial(item.type)
    ? { front: s.baseFrontMaterial, carcass: s.baseCarcassMaterial }
    : { front: s.frontMaterial, carcass: s.carcassMaterial }
}

export const isOnCounter = (t: ItemType) => t === 'hob' || t === 'sink'
export const hasWidth = (t: ItemType) => t !== 'hob' && t !== 'sink' && t !== 'oven_column' && t !== 'side_panel'

/**
 * Ustawienia widziane przez konkretny mebel: szafka z własną głębokością korpusu liczy wszystko od niej.
 * Luzu za szafką (wallOffset) nie liczymy stąd – zostaje taki jak dla całej kuchni.
 */
export const itemSettings = (item: Item, s: Settings): Settings => (item.carcassDepth ? { ...s, baseCarcassDepth: item.carcassDepth } : s)

/** Obrys w układzie lokalnym: w wzdłuż frontu, d w głąb. */
export function footprint(item: Item, settings: Settings): { w: number; d: number } {
  const s = itemSettings(item, settings)
  switch (item.type) {
    case 'base_drawers':
    case 'base_door':
    case 'base_blind_corner':
    case 'dishwasher':
    case 'filler':
      return { w: item.width, d: baseDepth(s) }
    case 'base_corner':
      return { w: item.width, d: item.width }
    case 'countertop':
      return { w: item.width, d: item.depth }
    case 'hob':
      return { w: HOB.w, d: HOB.d }
    case 'sink':
      return { w: SINK.w, d: SINK.d }
    case 'oven_column':
      // korpus + luz TIP-ON + front
      return { w: OVEN_COLUMN_WIDTH + panelCount(item) * s.boardThickness, d: s.ovenColumnDepth + s.tipOnGap + s.frontThickness }
    case 'shallow_column':
      return { w: item.width, d: item.depth }
    case 'wall_cabinet':
      return { w: item.width, d: s.wallCabinetDepth }
    case 'wall_panel':
      return { w: item.width, d: wallPanelDepth(s) }
    case 'side_panel':
      return { w: s.boardThickness, d: item.depth }
    case 'column_upper':
    case 'vanity':
      return { w: item.width, d: item.depth }
    case 'fridge':
      return { w: item.width, d: FRIDGE.d }
    case 'obstacle':
      return { w: item.width, d: item.depth }
    case 'ceiling_blend':
      return { w: item.width, d: s.frontThickness }
    case 'curved_end':
      return { w: item.width, d: item.depth }
  }
}

/** Liczba skrzydeł: jawnie ustawiona albo 1 do 60 cm, szersze 2. */
export const doorCount = (item: Item): 1 | 2 => item.doors ?? (item.width <= 60 ? 1 : 2)

export const panelCount = (item: Item) => (item.panelLeft ? 1 : 0) + (item.panelRight ? 1 : 0)

/** Odsunięcie pleców od ściany przy przyciąganiu. */
export function wallOffset(item: Item, s: Settings) {
  if (isBaseCabinet(item.type) || item.type === 'dishwasher' || item.type === 'filler') return baseWallGap(s)
  // słupek z piekarnikiem: front w linii frontów szafek dolnych (głębszy o luz TIP-ON, więc stoi odrobinę bliżej ściany)
  if (item.type === 'oven_column') return Math.max(0, baseWallGap(s) + baseDepth(s) - footprint(item, s).d)
  // płytkie słupki i ich szafki górne – z zapasem od ściany
  // zakończenie łukowe: fronty dochodzą do samej ściany
  if (item.type === 'curved_end') return 0
  if (item.type === 'shallow_column' || (item.type === 'column_upper' && item.upperOf === 'shallow')) return s.shallowWallGap
  return 0
}

/** Fronty szafek dolnych: 2 mm nad dołem korpusu, 5 mm pod jego górą (pod blatem). */
export const baseFrontRange = (s: Settings): [number, number] => [s.plinthHeight + FRONT_BOTTOM_GAP, s.plinthHeight + s.baseCarcassHeight - FRONT_TOP_GAP]

/** Wysokości czół od dołu (z dolną krawędzią) dla korpusu od `carcassBottom` o wysokości `carcassHeight`. */
export function drawerFronts(count: 1 | 2 | 3, carcassBottom: number, carcassHeight: number) {
  const ref = REF_FRONTS[count]
  const refSum = ref.reduce((a, b) => a + b, 0)
  const refStack = REF_CARCASS - FRONT_BOTTOM_GAP - FRONT_TOP_GAP
  const gap = count > 1 ? (refStack - refSum) / (count - 1) : 0
  const scale = (carcassHeight - FRONT_BOTTOM_GAP - FRONT_TOP_GAP - gap * (count - 1)) / refSum
  let y = carcassBottom + FRONT_BOTTOM_GAP
  return ref.map((r) => {
    const f = { y, h: r * scale }
    y += f.h + gap
    return f
  })
}

export function newItem(entry: CatalogEntry, x: number, y: number, s: Settings): Item {
  return {
    id: uid(),
    type: entry.type,
    x,
    y,
    rot: 0,
    width: 60,
    depth: entry.type === 'countertop' ? s.counterDepth : SHALLOW_DEPTH,
    ...entry.defaults,
  }
}

export const uid = () => Math.random().toString(36).slice(2, 9)

/** Obrys samego korpusu (bez frontów, płyt bocznych i blend) w układzie mebla; null dla mebli bez korpusu. */
export function carcassBox(item: Item, settings: Settings): { x0: number; x1: number; z0: number; z1: number } | null {
  const s = itemSettings(item, settings)
  const { w, d } = footprint(item, s)
  const t = s.boardThickness
  const hw = w / 2
  const hd = d / 2
  switch (item.type) {
    case 'base_drawers':
    case 'base_door':
    case 'base_blind_corner':
      return { x0: -hw, x1: hw, z0: -hd, z1: -hd + s.baseCarcassDepth }
    case 'base_corner':
      return { x0: -hw, x1: hw, z0: -hd, z1: hd }
    case 'oven_column': {
      const xL = -hw + (item.panelLeft ? t : 0)
      return { x0: xL, x1: xL + OVEN_COLUMN_WIDTH, z0: -hd, z1: -hd + s.ovenColumnDepth }
    }
    case 'shallow_column':
      return { x0: -hw + (item.panelLeft ? t : 0), x1: hw - (item.panelRight ? t : 0), z0: -hd, z1: hd - s.frontThickness - s.tipOnGap }
    case 'curved_end':
      return { x0: -hw, x1: hw, z0: -hd, z1: hd }
    case 'wall_cabinet':
      return { x0: -hw, x1: hw, z0: -hd, z1: hd - s.frontThickness }
    // płyta pod szafkami górnymi – zaznaczona pokazuje swoje wymiary tak jak korpus
    case 'wall_panel':
    case 'side_panel':
    case 'obstacle':
    case 'ceiling_blend':
      return { x0: -hw, x1: hw, z0: -hd, z1: hd }
    case 'column_upper':
    case 'vanity':
      return { x0: -hw, x1: hw, z0: -hd, z1: hd - s.frontThickness - s.tipOnGap }
    default:
      return null
  }
}

/** Przeszkoda: od dolnej krawędzi do góry. */
export function obstacleRange(item: Item): [number, number] {
  const bottom = item.elevation ?? OBSTACLE.elevation
  return [bottom, bottom + (item.height ?? OBSTACLE.h)]
}

/** Szafka podwieszana pod zlew: od (góra − wysokość) do góry `vanityTop`. */
export function vanityRange(item: Item, s: Settings): [number, number] {
  const h = item.height ?? 40
  return [s.vanityTop - h, s.vanityTop]
}

/**
 * Szafka górna słupka – wysokości od podłogi wynikające z ustawień (te same linie co w audycie):
 * korpus, front (TIP-ON) i opcjonalna blenda/maskownica do sufitu.
 */
export function columnUpperSpec(item: Item, s: Settings) {
  const t = s.boardThickness
  const split = shallowSplit(s)
  const C = s.ceilingHeight
  const front = (top: number): R2 => [split + frontInset(s), top - blendGap(s)]
  switch (item.upperOf ?? 'shallow') {
    case 'oven_low':
      // nad dolnym korpusem słupka z piekarnikiem; front od góry wnęki – w linii dołu frontów szafek górnych
      return { carcass: [ovenNicheTop(s) + t, split] as R2, front: [ovenNicheTop(s), split - frontInset(s)] as R2, mask: null, maskSideGap: true }
    case 'oven_high': {
      // blenda pod sufitem taka sama jak nad płytkimi słupkami, w jednej linii; front 2 mm nad linią słupków, 4 mm pod blendą – ta sama szczelina co do frontu poniżej
      const top = shallowUpperTop(s)
      return { carcass: [split, top] as R2, front: front(top), mask: item.sharedBlend ? null : ([top, C] as R2), maskSideGap: false }
    }
    case 'shallow': {
      const top = shallowUpperTop(s)
      // blenda bez szczelin bocznych – w rzędzie płytkich słupków czyta się jak jeden pas; front 2 mm nad linią słupków, 4 mm pod blendą – ta sama szczelina co do frontu poniżej
      // (albo wspólna blenda jako osobny element)
      return { carcass: [split, top] as R2, front: front(top), mask: item.sharedBlend ? null : ([top, C] as R2), maskSideGap: false }
    }
  }
}

type R2 = [number, number]

/** Szafki górne dodawane razem ze słupkiem z katalogu (ta sama pozycja i głębokość). */
export function columnCompanions(item: Item, s: Settings): Item[] {
  const upper = (upperOf: Item['upperOf'], width: number, depth: number): Item => ({
    id: uid(),
    type: 'column_upper',
    x: item.x,
    y: item.y,
    rot: item.rot,
    width,
    depth,
    upperOf,
    hinge: item.hinge,
    doors: item.doors,
  })
  if (item.type === 'shallow_column') return [upper('shallow', item.width, item.depth)]
  if (item.type === 'oven_column') {
    const d = footprint(item, s).d
    // drzwi nad piekarnikiem są w korpusie słupka; osobno tylko nadstawka pod sufitem
    return [upper('oven_high', OVEN_COLUMN_WIDTH, d)]
  }
  return []
}

/** Linie podziału płyty bocznej od podłogi do sufitu: łączenie w linii frontów płytkich słupków i/lub blenda u góry. */
export function sidePanelCuts(item: Item, s: Settings): number[] {
  const cuts = [0]
  if (item.split) cuts.push(shallowSplit(s))
  if (item.topBlend) cuts.push(shallowUpperTop(s))
  cuts.push(s.ceilingHeight)
  return cuts
}

/**
 * Kawałki płyty bocznej [dół, góra] ze szczeliną frontów `frontGap` na każdym łączeniu – w tych samych liniach co fronty
 * płytkich słupków: przy podziale fronty 2 mm od linii z obu stron, pod blendą 4 mm – jak front szafki górnej słupka (blenda ma pełną wysokość).
 */
export function sidePanelPieces(item: Item, s: Settings): [number, number][] {
  const cuts = sidePanelCuts(item, s)
  const blendCut = item.topBlend ? cuts[cuts.length - 2] : null
  const pieces = cuts.slice(0, -1).map((a, i): [number, number] => {
    const b = cuts[i + 1]
    const start = i === 0 || a === blendCut ? a : a + frontInset(s)
    const end = i === cuts.length - 2 ? b : b === blendCut ? b - blendGap(s) : b - frontInset(s)
    return [start, end]
  })
  // blendę nad płytą daje wspólna „Blenda pod sufitem”
  return item.topBlend && item.sharedBlend ? pieces.slice(0, -1) : pieces
}

/** Zakresy wysokości korpusów od dołu (słupki mają dolny i górny korpus); pusta lista dla mebli bez korpusu. */
export function carcassYRanges(item: Item, s: Settings): [number, number][] {
  const P = s.plinthHeight
  const upperTop = s.ceilingHeight - s.ceilingGap
  switch (item.type) {
    case 'base_drawers':
    case 'base_door':
    case 'base_blind_corner':
    case 'base_corner':
      return [[P, P + s.baseCarcassHeight]]
    // słupek z piekarnikiem to jeden korpus od cokołu do linii słupków (drzwi, piekarnik, drzwi nad nim)
    case 'oven_column':
      return [[P, shallowSplit(s)]]
    // płytki słupek: cała wysokość od podłogi razem z cokołem – liczy się, gdzie wypada linia frontów
    case 'shallow_column':
      return [[0, shallowSplit(s)]]
    // zakończenie łukowe: bez korpusu – zaznaczone pokazuje gabaryt frontów
    case 'curved_end':
      return [[0, s.ceilingHeight]]
    case 'column_upper':
      return [columnUpperSpec(item, s).carcass]
    case 'vanity':
      return [vanityRange(item, s)]
    case 'wall_cabinet':
      return [[wallCarcassBottom(s), upperTop]]
    case 'wall_panel':
      return [[s.wallCabinetBottom, wallCarcassBottom(s)]]
    case 'obstacle':
      return [obstacleRange(item)]
    case 'ceiling_blend':
      return [[shallowUpperTop(s), s.ceilingHeight]]
    // płyta boczna: rzeczywiste kawałki (bez szczelin na łączeniach), te same co wymiary frontów
    case 'side_panel':
      return sidePanelPieces(item, s)
    default:
      return []
  }
}

/** Zakres wysokości mebla od podłogi [dół, góra]. */
export function heightRange(item: Item, s: Settings): [number, number] {
  switch (item.type) {
    case 'countertop':
      return [counterTop(s) - s.counterThickness, counterTop(s)]
    case 'hob':
    case 'sink':
      return [counterTop(s) - 1, counterTop(s) + 2]
    case 'oven_column':
      return [0, shallowSplit(s)]
    case 'shallow_column':
      return [0, shallowSplit(s)]
    case 'side_panel': {
      const pieces = sidePanelPieces(item, s)
      return [0, pieces[pieces.length - 1][1]]
    }
    case 'column_upper': {
      const u = columnUpperSpec(item, s)
      return [Math.min(u.carcass[0], u.front[0]), u.mask ? u.mask[1] : u.carcass[1]]
    }
    case 'vanity':
      return vanityRange(item, s)
    // szafka górna bez płyty pod nią (płyta to osobny element)
    case 'wall_cabinet':
      return [wallCarcassBottom(s), s.ceilingHeight]
    case 'wall_panel':
      return [s.wallCabinetBottom, wallCarcassBottom(s)]
    case 'fridge':
      return [0, item.height ?? FRIDGE.h]
    case 'obstacle':
      return obstacleRange(item)
    case 'ceiling_blend':
      return [shallowUpperTop(s), s.ceilingHeight]
    case 'curved_end':
      return [0, s.ceilingHeight]
    default:
      return [0, baseTop(s)]
  }
}

/** Wymiary gabarytowe „szer × gł × wys” (AGD na blacie pomijamy – mają własne opisy). */
export function dimsLabel(item: Item, s: Settings): string | null {
  if (isOnCounter(item.type)) return null
  if (item.type === 'obstacle') {
    const [y0, y1] = obstacleRange(item)
    return `${fmt(item.width)} × ${fmt(y1 - y0)}, od ${fmt(y0)} cm`
  }
  const { w, d } = footprint(item, s)
  const [y0, y1] = heightRange(item, s)
  // fronty gięte – w milimetrach, jak w zamówieniu
  if (item.type === 'curved_end') return `${fmtMm(w)} × ${fmtMm(d)} × ${fmtMm(y1 - y0)} mm`
  return `${fmt(w)} × ${fmt(d)} × ${fmt(y1 - y0)}`
}

export const fmt = (v: number) => (Math.round(v * 10) / 10).toLocaleString('pl-PL')
/** Wymiar podany w cm wypisany w milimetrach (fronty gięte – tak zamawia się je u producenta). */
export const fmtMm = (cm: number) => (Math.round(cm * 100) / 10).toLocaleString('pl-PL')

export interface CurvedFront {
  name: string
  /** Wysokość od podłogi [dół, góra]. */
  y: [number, number]
  /** Lewa krawędź lica (w układzie mebla, łuk po prawej) – fronty ze szczeliną do sąsiedniego frontu, blenda bez. */
  x0: number
}

/**
 * Zakończenie łukowe rzędu płytkich słupków – same fronty gięte, bez korpusu. Liczone jak dla łuku po prawej (`curveSide: 'L'` to lustro):
 * lico idzie prosto od lewej krawędzi do `xa`, potem ćwiartką koła o promieniu `r` (po licu, środek w `xa`, `zc`),
 * a od końca łuku prosto do ściany (`zBack`). Mebel stoi przy samej ścianie, głębokość = od ściany do linii frontów słupków.
 * Trzy stałe fronty gięte na wysokościach frontów płytkiego słupka: dolny (od samej podłogi), górny i blenda pod sufitem.
 */
export function curvedEndSpec(item: Item, s: Settings) {
  const { w, d } = footprint(item, s)
  const hw = w / 2
  const hd = d / 2
  // łuk mieści się w szerokości i głębokości
  const r = Math.max(s.frontThickness + 0.5, Math.min(item.radius ?? 20, w - s.frontSideGap, d))
  const xa = hw - r
  const zF = hd
  const zc = zF - r
  const zBack = -hd
  const split = shallowSplit(s)
  const upper = columnUpperSpec({ ...item, upperOf: 'shallow' }, s).front
  const fronts: CurvedFront[] = [
    // zabudowa do samej podłogi (bez szczeliny nad podłogą jak w słupkach)
    { name: 'front gięty dolny', y: [0, split - frontInset(s)], x0: -hw + s.frontSideGap },
    { name: 'front gięty górny', y: upper, x0: -hw + s.frontSideGap },
    { name: 'blenda gięta', y: [shallowUpperTop(s), s.ceilingHeight], x0: -hw },
  ]
  /** Prosty odcinek od końca łuku do ściany. */
  const leg = zc - zBack
  /** Szerokość frontu po rozwinięciu, mierzona po licu: prosto + ćwiartka obwodu + prosto do ściany. */
  const developed = (x0: number) => xa - x0 + (Math.PI * r) / 2 + leg
  return { r, xa, zF, zc, zBack, hw, hd, leg, fronts, developed }
}
