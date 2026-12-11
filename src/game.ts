// Règles et équilibrage du jeu. Tout ce qui est « chiffres » se règle ici.

export type ZoneId = 'prairie' | 'champs' | 'foret' | 'lac' | 'montagne';

export interface Zone {
  id: ZoneId;
  name: string;
  emoji: string;
  /** Prix de la première parcelle de la zone. */
  baseCost: number;
  /** Revenu par seconde d'une parcelle. */
  income: number;
  /** Couleur d'une parcelle possédée. */
  color: string;
}

export const ZONES: Zone[] = [
  { id: 'prairie', name: 'Prairie', emoji: '🌱', baseCost: 15, income: 1, color: '#B5D98A' },
  { id: 'champs', name: 'Champs', emoji: '🌾', baseCost: 200, income: 8, color: '#EACB72' },
  { id: 'foret', name: 'Forêt', emoji: '🌲', baseCost: 2_500, income: 60, color: '#7FB883' },
  { id: 'lac', name: 'Lac', emoji: '🏞️', baseCost: 30_000, income: 450, color: '#8EC5E2' },
  { id: 'montagne', name: 'Montagne', emoji: '⛰️', baseCost: 400_000, income: 3_500, color: '#C4B7A6' },
];

export const PARCELS_PER_ZONE = 6;
/** Chaque parcelle achetée dans une zone rend la suivante 25 % plus chère. */
export const PRICE_GROWTH = 1.25;
/** Nombre de parcelles à posséder dans une zone pour débloquer la suivante. */
export const UNLOCK_REQUIREMENT = 3;
export const STARTING_MONEY = 15;

/** Gains hors ligne : plafonnés à 4 heures. */
export const MAX_OFFLINE_SECONDS = 4 * 3600;
/** En dessous de cette absence, pas de fenêtre « Bon retour ». */
export const MIN_OFFLINE_SECONDS = 60;

/** Pub « pièces » : rapporte l'équivalent de 3 minutes de revenus (minimum 50). */
export const AD_COINS_SECONDS = 180;
export const AD_COINS_MIN = 50;
/** Pub « boost » : revenus x2 pendant 5 minutes, cumulable jusqu'à 30 minutes. */
export const BOOST_MULTIPLIER = 2;
export const BOOST_DURATION_MS = 5 * 60_000;
export const BOOST_MAX_MS = 30 * 60_000;
/** Délai entre deux pubs du même type. */
export const AD_COOLDOWN_MS = 30_000;
/** Durée de la pub simulée. */
export const AD_DURATION_S = 5;

export type Owned = Record<ZoneId, boolean[]>;

export interface GameState {
  money: number;
  totalEarned: number;
  owned: Owned;
  boostUntil: number;
  cooldowns: { coins: number; boost: number };
  lastSeen: number;
}

export function emptyOwned(): Owned {
  const owned = {} as Owned;
  for (const zone of ZONES) owned[zone.id] = Array(PARCELS_PER_ZONE).fill(false);
  return owned;
}

export function createInitialState(now: number): GameState {
  return {
    money: STARTING_MONEY,
    totalEarned: 0,
    owned: emptyOwned(),
    boostUntil: 0,
    cooldowns: { coins: 0, boost: 0 },
    lastSeen: now,
  };
}

export function ownedCount(state: GameState, zoneId: ZoneId): number {
  return state.owned[zoneId].filter(Boolean).length;
}

export function parcelPrice(zone: Zone, count: number): number {
  return Math.round(zone.baseCost * Math.pow(PRICE_GROWTH, count));
}

export function isZoneUnlocked(state: GameState, index: number): boolean {
  if (index === 0) return true;
  const zone = ZONES[index];
  if (ownedCount(state, zone.id) > 0) return true;
  return ownedCount(state, ZONES[index - 1].id) >= UNLOCK_REQUIREMENT;
}

/** Revenu par seconde, sans le boost. */
export function baseIncome(state: GameState): number {
  return ZONES.reduce((sum, zone) => sum + zone.income * ownedCount(state, zone.id), 0);
}

export function multiplier(state: GameState, now: number): number {
  return state.boostUntil > now ? BOOST_MULTIPLIER : 1;
}

export function adCoinsReward(state: GameState): number {
  return Math.max(AD_COINS_MIN, Math.round(baseIncome(state) * AD_COINS_SECONDS));
}

/** Remet d'aplomb une sauvegarde (champs manquants, anciennes versions…). */
export function sanitize(raw: unknown, now: number): GameState {
  const base = createInitialState(now);
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<GameState>;
  const num = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  const owned = emptyOwned();
  for (const zone of ZONES) {
    const saved = r.owned?.[zone.id];
    if (Array.isArray(saved)) {
      for (let i = 0; i < PARCELS_PER_ZONE; i++) owned[zone.id][i] = saved[i] === true;
    }
  }
  return {
    money: Math.max(0, num(r.money, base.money)),
    totalEarned: Math.max(0, num(r.totalEarned, 0)),
    owned,
    boostUntil: num(r.boostUntil, 0),
    cooldowns: { coins: num(r.cooldowns?.coins, 0), boost: num(r.cooldowns?.boost, 0) },
    lastSeen: Math.min(num(r.lastSeen, now), now),
  };
}

// ---- Actions ----

export type Action =
  | { type: 'load'; state: GameState }
  | { type: 'tick'; dt: number; now: number }
  | { type: 'earn'; amount: number }
  | { type: 'buy'; zoneId: ZoneId; index: number }
  | { type: 'boost'; now: number }
  | { type: 'cooldown'; kind: 'coins' | 'boost'; until: number }
  | { type: 'reset'; now: number };

export function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'load':
      return action.state;
    case 'tick': {
      const gain = baseIncome(state) * multiplier(state, action.now) * action.dt;
      return { ...state, money: state.money + gain, totalEarned: state.totalEarned + gain, lastSeen: action.now };
    }
    case 'earn':
      return { ...state, money: state.money + action.amount, totalEarned: state.totalEarned + action.amount };
    case 'buy': {
      const zoneIndex = ZONES.findIndex((z) => z.id === action.zoneId);
      const zone = ZONES[zoneIndex];
      if (!zone || !isZoneUnlocked(state, zoneIndex)) return state;
      if (state.owned[zone.id][action.index]) return state;
      const price = parcelPrice(zone, ownedCount(state, zone.id));
      if (state.money < price) return state;
      const zoneOwned = [...state.owned[zone.id]];
      zoneOwned[action.index] = true;
      return { ...state, money: state.money - price, owned: { ...state.owned, [zone.id]: zoneOwned } };
    }
    case 'boost': {
      const start = Math.max(state.boostUntil, action.now);
      const until = Math.min(start + BOOST_DURATION_MS, action.now + BOOST_MAX_MS);
      return { ...state, boostUntil: until };
    }
    case 'cooldown':
      return { ...state, cooldowns: { ...state.cooldowns, [action.kind]: action.until } };
    case 'reset':
      return createInitialState(action.now);
  }
}
