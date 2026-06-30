import type { GameState, FactionId } from './types';
import { createInitialState, executeMove, runAiTurn, runHarvestPhase, getAdjacentBases } from './game';
import { MapRenderer } from './renderer';

let state: GameState;
let renderer: MapRenderer;

// DOM Elements
const setupModal = document.getElementById('setup-modal')!;
const gameContainer = document.getElementById('game-container')!;
const gameOverModal = document.getElementById('game-over-modal')!;
const gameOverTitle = document.getElementById('game-over-title')!;
const gameOverDesc = document.getElementById('game-over-desc')!;

const factionCards = document.querySelectorAll('.faction-card');
const startGameBtn = document.getElementById('start-game-btn') as HTMLButtonElement;
const turnCounter = document.getElementById('turn-counter')!;
const endTurnBtn = document.getElementById('end-turn-btn')!;
const restartBtn = document.getElementById('restart-btn')!;
const gameOverRestartBtn = document.getElementById('game-over-restart-btn')!;

const factionSummaryList = document.querySelector('.faction-summary-list')!;
const logConsole = document.getElementById('log-console')!;

// Right Detail Panel Elements
const baseDetailEmpty = document.getElementById('base-detail-empty')!;
const baseDetailContent = document.getElementById('base-detail-content')!;
const detailBaseName = document.getElementById('detail-base-name')!;
const detailBaseFaction = document.getElementById('detail-base-faction')!;
const detailBasePop = document.getElementById('detail-base-pop')!;
const detailBaseFood = document.getElementById('detail-base-food')!;
const detailBaseArmy = document.getElementById('detail-base-army')!;

const baseActionsPanel = document.getElementById('base-actions-panel')!;
const targetBaseSelect = document.getElementById('target-base-select') as HTMLSelectElement;
const armyTransferRange = document.getElementById('army-transfer-range') as HTMLInputElement;
const armySliderVal = document.getElementById('army-slider-val')!;
const executeActionBtn = document.getElementById('execute-action-btn')!;

// Presets
const preset25 = document.getElementById('preset-25')!;
const preset50 = document.getElementById('preset-50')!;
const preset75 = document.getElementById('preset-75')!;
const presetMax = document.getElementById('preset-max')!;

let selectedFaction: FactionId | null = null;

// --- Setup Screen Event Handlers ---
factionCards.forEach(card => {
  card.addEventListener('click', () => {
    factionCards.forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    selectedFaction = card.getAttribute('data-faction') as FactionId;
    
    startGameBtn.classList.remove('disabled');
    startGameBtn.innerText = '天下統一への道を開始する';
  });
});

startGameBtn.addEventListener('click', () => {
  if (!selectedFaction) return;
  initGame(selectedFaction);
});

// --- Initialize Game ---
function initGame(playerFaction: FactionId) {
  state = createInitialState(playerFaction);
  
  setupModal.classList.add('hidden');
  gameOverModal.classList.add('hidden');
  gameContainer.classList.remove('hidden');

  // Initialize Map Renderer
  renderer = new MapRenderer('map-canvas', state, handleBaseSelection);

  updateUI();
  
  // Start animation frame loop for pulsing/updating renderer dynamic properties
  const tick = () => {
    if (state.phase !== 'game_over') {
      renderer.updateState(state);
      requestAnimationFrame(tick);
    }
  };
  requestAnimationFrame(tick);
}

// --- Interaction Logics ---
function handleBaseSelection(baseId: string) {
  const base = state.bases[baseId];
  if (base.isLocked) return; // Prevent selection of locked territories

  if (base.factionId === state.playerFactionId) {
    // Select player's own base
    state.selectedBaseId = baseId;
  } else {
    // If player clicked another base, check if they can attack it from selected base
    if (state.selectedBaseId) {
      const selectedBase = state.bases[state.selectedBaseId];
      const adjacents = getAdjacentBases(selectedBase.id, state.bases);
      const isAdj = adjacents.some(b => b.id === baseId);

      if (isAdj) {
        // Set target base in selection menu
        targetBaseSelect.value = baseId;
        updateSliderLimits();
      } else {
        // Reset and select the clicked base if own base, otherwise clear
        state.selectedBaseId = null;
      }
    }
  }

  updateUI();
}

function updateSliderLimits() {
  if (!state.selectedBaseId) return;
  const base = state.bases[state.selectedBaseId];
  const maxArmy = base.army - 1; // Must leave at least 1 army behind

  if (maxArmy <= 0) {
    armyTransferRange.min = '0';
    armyTransferRange.max = '0';
    armyTransferRange.value = '0';
    armyTransferRange.disabled = true;
    executeActionBtn.classList.add('disabled');
    (executeActionBtn as HTMLButtonElement).disabled = true;
  } else {
    armyTransferRange.disabled = false;
    armyTransferRange.min = '1';
    armyTransferRange.max = maxArmy.toString();
    
    // Default to 50% or current slider value if within bounds
    const defaultVal = Math.floor(maxArmy / 2) || 1;
    armyTransferRange.value = defaultVal.toString();
    executeActionBtn.classList.remove('disabled');
    (executeActionBtn as HTMLButtonElement).disabled = false;
  }
  armySliderVal.innerText = armyTransferRange.value;
}

// Preset Handlers
function applyPreset(multiplier: number) {
  if (!state.selectedBaseId) return;
  const base = state.bases[state.selectedBaseId];
  const maxArmy = base.army - 1;
  if (maxArmy <= 0) return;

  const value = Math.max(1, Math.floor(maxArmy * multiplier));
  armyTransferRange.value = value.toString();
  armySliderVal.innerText = value.toString();
}

preset25.addEventListener('click', () => applyPreset(0.25));
preset50.addEventListener('click', () => applyPreset(0.50));
preset75.addEventListener('click', () => applyPreset(0.75));
presetMax.addEventListener('click', () => applyPreset(1.0));

armyTransferRange.addEventListener('input', () => {
  armySliderVal.innerText = armyTransferRange.value;
});

// Execute Order
executeActionBtn.addEventListener('click', () => {
  if (!state.selectedBaseId) return;
  
  const toId = targetBaseSelect.value;
  const armyCount = parseInt(armyTransferRange.value);

  if (!toId) {
    alert('対象拠点を選択してください。');
    return;
  }

  const success = executeMove(state, state.selectedBaseId, toId, armyCount);
  if (success) {
    // If troop numbers changed, update slider limits for the source base
    updateSliderLimits();
    updateUI();
  }
});

// End Turn Event
endTurnBtn.addEventListener('click', () => {
  if (state.phase !== 'player_action') return;

  // 1. Run AI Turn
  state.phase = 'ai_turn';
  updateUI();
  
  setTimeout(() => {
    runAiTurn(state);
    updateUI();

    // 2. Run Harvest Phase
    setTimeout(() => {
      runHarvestPhase(state);
      
      // Check if state transitioned to game over
      if (state.winnerFactionId) {
        showGameOverScreen();
      }

      // Reset selection at the start of new turn
      state.selectedBaseId = null;
      updateUI();
    }, 800);
  }, 500);
});

// Restart Game
const resetToTitle = () => {
  setupModal.classList.remove('hidden');
  gameContainer.classList.add('hidden');
  gameOverModal.classList.add('hidden');
  selectedFaction = null;
  factionCards.forEach(c => c.classList.remove('selected'));
  startGameBtn.classList.add('disabled');
  startGameBtn.innerText = '勢力を選択してください';
};

restartBtn.addEventListener('click', resetToTitle);
gameOverRestartBtn.addEventListener('click', resetToTitle);

// --- UI Rendering Sync ---
function updateUI() {
  if (!state) return;

  // Update Turn Counter
  turnCounter.innerText = state.turn.toString();

  // Disable controls if not player turn
  if (state.phase !== 'player_action') {
    endTurnBtn.classList.add('disabled');
    (endTurnBtn as HTMLButtonElement).disabled = true;
    executeActionBtn.classList.add('disabled');
    (executeActionBtn as HTMLButtonElement).disabled = true;
  } else {
    endTurnBtn.classList.remove('disabled');
    (endTurnBtn as HTMLButtonElement).disabled = false;
  }

  // Update Faction Summary Card Panel
  updateFactionSummaryPanel();

  // Update Selected Base Detail Panel
  updateDetailPanel();

  // Update Logs Box
  updateLogsPanel();

  // Render Map
  if (renderer) {
    renderer.updateState(state);
  }
}

function updateFactionSummaryPanel() {
  factionSummaryList.innerHTML = '';
  
  const factionOrder: FactionId[] = ['yamato', 'buoh', 'seii'];

  for (const fid of factionOrder) {
    const faction = state.factions[fid];
    
    // Count active bases controlled by this faction
    const baseCount = Object.values(state.bases).filter(
      b => b.factionId === fid && !b.isLocked
    ).length;

    const isPlayer = faction.isPlayer;

    const card = document.createElement('div');
    card.className = `faction-status-card ${isPlayer ? 'player-faction' : ''}`;
    
    // Color dot style
    const dotStyle = `background-color: ${faction.color}; box-shadow: 0 0 8px ${faction.color};`;

    card.innerHTML = `
      <div class="faction-card-header">
        <div class="faction-card-name">
          <span class="faction-indicator" style="${dotStyle}"></span>
          ${faction.name}
          ${isPlayer ? '<span class="faction-badge-player">自軍</span>' : ''}
        </div>
        <span class="faction-card-stat-val">${baseCount} 拠点</span>
      </div>
      <div class="faction-card-stats">
        <div class="faction-card-stat-row">
          <span class="faction-card-stat-label">総人口:</span>
          <span class="faction-card-stat-val">${faction.population.toLocaleString()}人</span>
        </div>
        <div class="faction-card-stat-row">
          <span class="faction-card-stat-label">備蓄食糧:</span>
          <span class="faction-card-stat-val">${faction.food.toLocaleString()}石</span>
        </div>
        <div class="faction-card-stat-row">
          <span class="faction-card-stat-label">総兵力:</span>
          <span class="faction-card-stat-val" style="color: #ffcc00;">${faction.army.toLocaleString()}</span>
        </div>
      </div>
    `;

    factionSummaryList.appendChild(card);
  }
}

function updateDetailPanel() {
  if (!state.selectedBaseId) {
    baseDetailEmpty.classList.remove('hidden');
    baseDetailContent.classList.add('hidden');
    return;
  }

  baseDetailEmpty.classList.add('hidden');
  baseDetailContent.classList.remove('hidden');

  const base = state.bases[state.selectedBaseId];
  const faction = state.factions[base.factionId];

  detailBaseName.innerText = base.name;
  
  // Set badge style
  detailBaseFaction.innerText = `${faction.name} 支配`;
  detailBaseFaction.className = `faction-badge ${base.factionId}-text`;

  detailBasePop.innerText = base.population.toLocaleString();
  detailBaseFood.innerText = base.food.toLocaleString();
  detailBaseArmy.innerText = base.army.toLocaleString();

  // Setup Actions Panel
  if (base.factionId === state.playerFactionId && state.phase === 'player_action') {
    baseActionsPanel.classList.remove('hidden');
    
    // Populates target bases dropdown with adjacent bases
    const previousTarget = targetBaseSelect.value;
    targetBaseSelect.innerHTML = '<option value="">目標を選択してください</option>';
    
    const adjacents = getAdjacentBases(base.id, state.bases);
    
    adjacents.forEach(adj => {
      const adjFaction = state.factions[adj.factionId];
      const isEnemy = adj.factionId !== state.playerFactionId;
      const relationText = isEnemy ? `(攻撃: ${adjFaction.name})` : `(輸送: 自軍)`;
      
      const option = document.createElement('option');
      option.value = adj.id;
      option.innerText = `${adj.name} ${relationText}`;
      targetBaseSelect.appendChild(option);
    });

    // Restore target selection if still valid
    if (adjacents.some(b => b.id === previousTarget)) {
      targetBaseSelect.value = previousTarget;
    }

    updateSliderLimits();
  } else {
    // If selected base is not player's, hide actions
    baseActionsPanel.classList.add('hidden');
  }
}

targetBaseSelect.addEventListener('change', () => {
  updateSliderLimits();
});

function updateLogsPanel() {
  logConsole.innerHTML = '';
  
  state.logs.forEach(log => {
    const entry = document.createElement('div');
    entry.className = `log-entry ${log.type}`;
    entry.innerHTML = `
      <span class="log-turn">[T-${log.turn}]</span>
      <span class="log-text">${log.text}</span>
    `;
    logConsole.appendChild(entry);
  });
}

function showGameOverScreen() {
  gameOverModal.classList.remove('hidden');
  
  if (state.winnerFactionId === state.playerFactionId) {
    gameOverTitle.innerText = '🎉 天下統一達成 🎉';
    gameOverTitle.style.color = 'var(--accent-gold)';
    gameOverDesc.innerText = `おめでとうございます！ 【${state.factions[state.playerFactionId].name}】を率いて見事に天下統一を果たしました！`;
  } else {
    gameOverTitle.innerText = '💀 滅亡しました 💀';
    gameOverTitle.style.color = '#ef4444';
    const winnerName = state.winnerFactionId && state.winnerFactionId !== 'none' 
      ? state.factions[state.winnerFactionId].name 
      : '他勢力';
    gameOverDesc.innerText = `残念ながらあなたの勢力は滅亡しました。 【${winnerName}】によって天下は統一されました。`;
  }
}
