import type { GameState, FactionId, Base, Faction, LogMessage } from './types';
import { INITIAL_BASES, INITIAL_FACTIONS, MAP_CONNECTIONS } from './constants';

export function createInitialState(playerFactionId: FactionId): GameState {
  const factions: Record<FactionId, Faction> = {} as any;
  
  // Initialize factions
  for (const id of ['yamato', 'buoh', 'seii', 'none'] as FactionId[]) {
    factions[id] = {
      ...INITIAL_FACTIONS[id],
      population: 0,
      food: 0,
      army: 0,
      isPlayer: id === playerFactionId
    };
  }

  // Initialize bases map
  const bases: Record<string, Base> = {};
  for (const base of INITIAL_BASES) {
    bases[base.id] = { ...base };
  }

  const state: GameState = {
    turn: 1,
    phase: 'player_action',
    playerFactionId,
    selectedBaseId: null,
    bases,
    factions,
    logs: [],
    winnerFactionId: null
  };

  recalculateFactionTotals(state);
  
  // Add initial log
  addLog(state, `ゲームが開始されました。プレイヤーは 【${factions[playerFactionId].name}】 です。`, 'info');
  addLog(state, `日本統一を目指し、他国を制圧してください。`, 'info');

  return state;
}

export function addLog(state: GameState, text: string, type: LogMessage['type'] = 'info') {
  state.logs.unshift({
    turn: state.turn,
    text,
    type
  });
  // Keep logs at a reasonable size
  if (state.logs.length > 100) {
    state.logs.pop();
  }
}

export function recalculateFactionTotals(state: GameState) {
  // Reset
  for (const id of ['yamato', 'buoh', 'seii', 'none'] as FactionId[]) {
    state.factions[id].population = 0;
    state.factions[id].food = 0;
    state.factions[id].army = 0;
  }

  // Accumulate from active bases
  for (const baseId in state.bases) {
    const base = state.bases[baseId];
    if (base.isLocked) continue; // Skip locked regions for totals

    const faction = state.factions[base.factionId];
    faction.population += base.population;
    faction.food += base.food;
    faction.army += base.army;
  }
}

// Get bases adjacent to a specific base
export function getAdjacentBases(baseId: string, bases: Record<string, Base>): Base[] {
  const adjacentIds = new Set<string>();
  
  for (const [from, to] of MAP_CONNECTIONS) {
    if (from === baseId) adjacentIds.add(to);
    if (to === baseId) adjacentIds.add(from);
  }

  return Array.from(adjacentIds)
    .map(id => bases[id])
    .filter(base => base && !base.isLocked);
}

// Check if two bases are connected
export function isConnected(baseIdA: string, baseIdB: string): boolean {
  return MAP_CONNECTIONS.some(
    ([from, to]) => (from === baseIdA && to === baseIdB) || (from === baseIdB && to === baseIdA)
  );
}

// Perform troops transfer or attack
export function executeMove(state: GameState, fromId: string, toId: string, armyAmount: number): boolean {
  const fromBase = state.bases[fromId];
  const toBase = state.bases[toId];

  if (!fromBase || !toBase) return false;
  if (fromBase.isLocked || toBase.isLocked) return false;
  if (!isConnected(fromId, toId)) {
    addLog(state, `移動不可: ${fromBase.name} と ${toBase.name} は隣接していません。`, 'danger');
    return false;
  }
  if (fromBase.army <= armyAmount) {
    addLog(state, `移動不可: ${fromBase.name} の兵力が不足しています（最低1兵力を残す必要があります）。`, 'danger');
    return false;
  }
  if (armyAmount <= 0) {
    addLog(state, `移動不可: 兵力数は1以上である必要があります。`, 'danger');
    return false;
  }

  const faction = state.factions[fromBase.factionId];

  // Deduct army from source
  fromBase.army -= armyAmount;

  if (fromBase.factionId === toBase.factionId) {
    // 1. Reinforcement (Same Faction)
    toBase.army += armyAmount;
    addLog(
      state, 
      `${faction.name}は ${fromBase.name} から ${toBase.name} へ兵力 ${armyAmount} を移動させました。`, 
      'success'
    );
  } else {
    // 2. Attack (Different Faction)
    const enemyFactionName = state.factions[toBase.factionId].name;
    addLog(
      state, 
      `【戦闘】${faction.name}が ${fromBase.name} から ${toBase.name}（${enemyFactionName}）へ兵力 ${armyAmount} で攻め込みました！`, 
      'warning'
    );

    const attackerStrength = armyAmount;
    const defenderStrength = toBase.army;

    if (attackerStrength > defenderStrength) {
      // Conquest Success
      const remainingAttacker = attackerStrength - defenderStrength;
      toBase.factionId = fromBase.factionId;
      toBase.army = remainingAttacker;
      
      addLog(
        state, 
        `【勝利】${faction.name}が ${toBase.name} を制圧しました！ (残存兵力: ${remainingAttacker})`, 
        'success'
      );

      checkVictoryCondition(state);
    } else {
      // Defense Success
      const remainingDefender = defenderStrength - attackerStrength;
      toBase.army = remainingDefender;
      addLog(
        state, 
        `【敗北】${faction.name}の攻撃は阻まれました。${toBase.name} の防衛成功 (残存兵力: ${remainingDefender})`, 
        'danger'
      );
    }
  }

  recalculateFactionTotals(state);
  return true;
}

// Check if any faction won (conquered all non-locked bases)
export function checkVictoryCondition(state: GameState) {
  const activeFactions = new Set<FactionId>();
  let totalPlayableBases = 0;
  const factionCounts: Record<FactionId, number> = { yamato: 0, buoh: 0, seii: 0, none: 0 };

  for (const baseId in state.bases) {
    const base = state.bases[baseId];
    if (base.isLocked) continue;
    
    totalPlayableBases++;
    factionCounts[base.factionId]++;
    if (base.factionId !== 'none') {
      activeFactions.add(base.factionId);
    }
  }

  // Check if one faction owns everything
  for (const fid of ['yamato', 'buoh', 'seii'] as FactionId[]) {
    if (factionCounts[fid] === totalPlayableBases) {
      state.winnerFactionId = fid;
      state.phase = 'game_over';
      addLog(state, `🎉 【天下統一】 ${state.factions[fid].name} が日本を統一しました！ 🎉`, 'success');
      return;
    }
  }

  // Check if player is completely wiped out
  const playerFaction = state.factions[state.playerFactionId];
  if (factionCounts[state.playerFactionId] === 0) {
    state.winnerFactionId = 'none'; // Means player lost
    state.phase = 'game_over';
    addLog(state, `💀 【滅亡】 ${playerFaction.name} は滅亡しました。ゲームオーバーです。`, 'danger');
  }
}

// AI action logic for NPC factions
export function runAiTurn(state: GameState) {
  if (state.phase !== 'ai_turn') return;

  const npcFactionIds = (['yamato', 'buoh', 'seii'] as FactionId[]).filter(
    id => id !== state.playerFactionId
  );

  for (const factionId of npcFactionIds) {
    // Skip if faction is already dead
    const factionBases = Object.values(state.bases).filter(
      b => b.factionId === factionId && !b.isLocked
    );
    if (factionBases.length === 0) continue;

    // AI logic: Find bases with surplus army
    const candidateBases = factionBases.filter(b => b.army > 1500);
    if (candidateBases.length === 0) continue;

    // Pick one base to act from (random or largest)
    candidateBases.sort((a, b) => b.army - a.army);
    const sourceBase = candidateBases[0];

    // Find adjacent targets
    const adjacents = getAdjacentBases(sourceBase.id, state.bases);
    if (adjacents.length === 0) continue;

    // Prioritize attacking weak enemy/neutral bases
    const enemyTargets = adjacents.filter(b => b.factionId !== factionId);
    // Otherwise consider reinforcing weak friendly bases
    const friendlyTargets = adjacents.filter(b => b.factionId === factionId);

    if (enemyTargets.length > 0) {
      // Find weakest enemy target
      enemyTargets.sort((a, b) => a.army - b.army);
      const target = enemyTargets[0];
      
      // Attack with 70% of available army
      const attackArmy = Math.floor(sourceBase.army * 0.7);
      if (attackArmy > 0) {
        executeMove(state, sourceBase.id, target.id, attackArmy);
      }
    } else if (friendlyTargets.length > 0) {
      // Reinforce the weakest friendly base
      friendlyTargets.sort((a, b) => a.army - b.army);
      const target = friendlyTargets[0];
      
      // If target has significantly less army, reinforce
      if (target.army < sourceBase.army * 0.5) {
        const transferArmy = Math.floor((sourceBase.army - target.army) / 2);
        if (transferArmy > 100) {
          executeMove(state, sourceBase.id, target.id, transferArmy);
        }
      }
    }
  }

  // Switch to Harvest phase
  state.phase = 'harvest';
}

// Harvest / End of turn simulation
export function runHarvestPhase(state: GameState) {
  if (state.phase !== 'harvest') return;

  addLog(state, `--- ターン ${state.turn} 終了処理（収穫・徴兵） ---`, 'info');

  for (const baseId in state.bases) {
    const base = state.bases[baseId];
    if (base.isLocked) continue;
    if (base.factionId === 'none') {
      // Neutral base: slow population growth
      base.population = Math.floor(base.population * 1.01);
      continue;
    }

    const faction = state.factions[base.factionId];

    // 1. Population Growth (1.5% increase)
    base.population = Math.floor(base.population * 1.015);

    // 2. Food Production (Each citizen produces 0.12 units of food)
    const producedFood = Math.floor(base.population * 0.12);
    base.food += producedFood;

    // 3. Food Consumption (Population consumes 0.05, Army consumes 0.2)
    const consumedFood = Math.floor(base.population * 0.05 + base.army * 0.18);
    base.food -= consumedFood;

    if (base.food < 0) {
      // Starvation: Food is negative, people and army suffer
      const foodDeficit = Math.abs(base.food);
      base.food = 0;
      
      const armyLoss = Math.min(base.army, Math.floor(foodDeficit * 0.5));
      const popLoss = Math.floor(foodDeficit * 0.2);

      base.army -= armyLoss;
      base.population = Math.max(100, base.population - popLoss);
      
      if (armyLoss > 0 && faction.isPlayer) {
        addLog(
          state, 
          `【飢饉】${base.name} で食糧が不足し、兵力 ${armyLoss}、人口 ${popLoss} が減少しました。`, 
          'danger'
        );
      }
    } else {
      // Surplus food: Recruit new troops (Up to 2% of population if food is available)
      // Recruitment costs food (1 unit of food per new soldier)
      const recruitPotential = Math.floor(base.population * 0.025);
      const actualRecruits = Math.min(recruitPotential, base.food);

      if (actualRecruits > 0) {
        base.army += actualRecruits;
        base.food -= actualRecruits; // Consume food for military upkeep/recruitment
      }
    }
  }

  recalculateFactionTotals(state);

  // Advance turn
  state.turn += 1;
  state.phase = 'player_action';
  
  addLog(state, `--- ターン ${state.turn} 開始 ---`, 'info');
}
