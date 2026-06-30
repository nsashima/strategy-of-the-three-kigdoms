import type { GameState, Base, FactionId } from './types';
import { getAdjacentBases, isConnected } from './game';
import { MAP_CONNECTIONS } from './constants';

export class MapRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private state: GameState;
  private hoveredBaseId: string | null = null;
  private onBaseClicked: (baseId: string) => void;

  constructor(
    canvasId: string, 
    state: GameState, 
    onBaseClicked: (baseId: string) => void
  ) {
    this.canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    this.ctx = this.canvas.getContext('2d')!;
    this.state = state;
    this.onBaseClicked = onBaseClicked;

    this.setupResizeHandler();
    this.setupMouseHandlers();
  }

  updateState(newState: GameState) {
    this.state = newState;
    this.draw();
  }

  private setupResizeHandler() {
    const resize = () => {
      const rect = this.canvas.parentElement!.getBoundingClientRect();
      // Account for High DPI displays
      const dpr = window.devicePixelRatio || 1;
      this.canvas.width = rect.width * dpr;
      this.canvas.height = rect.height * dpr;
      this.canvas.style.width = `${rect.width}px`;
      this.canvas.style.height = `${rect.height}px`;
      this.ctx.scale(dpr, dpr);
      this.draw();
    };
    
    resize();
    window.addEventListener('resize', resize);
    // Extra trigger to ensure sizing is correct after layout settles
    setTimeout(resize, 100);
  }

  private setupMouseHandlers() {
    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const prevHovered = this.hoveredBaseId;
      this.hoveredBaseId = this.findBaseAtCoords(x, y);

      if (this.hoveredBaseId !== prevHovered) {
        this.draw();
      }
    });

    this.canvas.addEventListener('click', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const clickedId = this.findBaseAtCoords(x, y);
      if (clickedId) {
        this.onBaseClicked(clickedId);
      }
    });
  }

  private findBaseAtCoords(canvasX: number, canvasY: number): string | null {
    const width = this.canvas.width / (window.devicePixelRatio || 1);
    const height = this.canvas.height / (window.devicePixelRatio || 1);

    for (const id in this.state.bases) {
      const base = this.state.bases[id];
      // Skip rendering check if it's outside
      const baseSize = this.getBaseRadius(base);
      const bx = (base.x / 100) * width;
      const by = (base.y / 100) * height;

      const dist = Math.hypot(canvasX - bx, canvasY - by);
      if (dist <= baseSize + 5) { // Add padding for easier clicking
        return id;
      }
    }
    return null;
  }

  private getBaseRadius(base: Base): number {
    if (base.isLocked) return 10;
    // Scale size by population (cap between 10 and 22)
    return Math.min(22, Math.max(10, 10 + (base.population / 4000)));
  }

  private getFactionColor(factionId: FactionId): string {
    const colors: Record<FactionId, string> = {
      yamato: '#3b82f6',
      buoh: '#e63946',
      seii: '#fbbf24',
      none: '#6c757d'
    };
    return colors[factionId] || '#6c757d';
  }

  private draw() {
    const width = this.canvas.width / (window.devicePixelRatio || 1);
    const height = this.canvas.height / (window.devicePixelRatio || 1);
    
    // Clear screen
    this.ctx.fillStyle = '#0a0a0f';
    this.ctx.fillRect(0, 0, width, height);

    // 1. Draw Grid Background (cyberpunk scanline styling)
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
    this.ctx.lineWidth = 1;
    const gridSize = 40;
    for (let x = 0; x < width; x += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, height);
      this.ctx.stroke();
    }
    for (let y = 0; y < height; y += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(width, y);
      this.ctx.stroke();
    }

    // Draw abstract connection lines between bases (Edges)
    this.drawConnections(width, height);

    // Draw bases (Nodes)
    this.drawBases(width, height);
  }

  private drawConnections(width: number, height: number) {
    const connections = MAP_CONNECTIONS;

    for (const [fromId, toId] of connections) {
      const fromBase = this.state.bases[fromId];
      const toBase = this.state.bases[toId];

      if (!fromBase || !toBase) continue;

      const fx = (fromBase.x / 100) * width;
      const fy = (fromBase.y / 100) * height;
      const tx = (toBase.x / 100) * width;
      const ty = (toBase.y / 100) * height;

      const isLockedLink = fromBase.isLocked || toBase.isLocked;

      this.ctx.beginPath();
      this.ctx.moveTo(fx, fy);
      this.ctx.lineTo(tx, ty);

      if (isLockedLink) {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
        this.ctx.setLineDash([4, 4]);
        this.ctx.lineWidth = 1;
        this.ctx.stroke();
        this.ctx.setLineDash([]); // Reset
      } else {
        const fromColor = this.getFactionColor(fromBase.factionId);
        const toColor = this.getFactionColor(toBase.factionId);

        // Gradient connector
        const grad = this.ctx.createLinearGradient(fx, fy, tx, ty);
        grad.addColorStop(0, fromBase.factionId === 'none' ? 'rgba(108,117,125,0.2)' : `${fromColor}55`);
        grad.addColorStop(1, toBase.factionId === 'none' ? 'rgba(108,117,125,0.2)' : `${toColor}55`);
        
        this.ctx.strokeStyle = grad;
        
        // Highlight link if one of nodes is selected/hovered and they are connected
        const isHoveredOrSelected = 
          this.state.selectedBaseId === fromId || 
          this.state.selectedBaseId === toId ||
          this.hoveredBaseId === fromId ||
          this.hoveredBaseId === toId;

        if (isHoveredOrSelected && isConnected(fromId, toId)) {
          this.ctx.lineWidth = 3;
          this.ctx.shadowColor = '#fff';
          this.ctx.shadowBlur = 4;
        } else {
          this.ctx.lineWidth = 1.5;
          this.ctx.shadowBlur = 0;
        }
        
        this.ctx.stroke();
        this.ctx.shadowBlur = 0; // Reset
      }
    }
  }

  private drawBases(width: number, height: number) {
    const selectedBase = this.state.selectedBaseId ? this.state.bases[this.state.selectedBaseId] : null;
    const adjacentToSelected = selectedBase ? getAdjacentBases(selectedBase.id, this.state.bases) : [];

    for (const id in this.state.bases) {
      const base = this.state.bases[id];
      const bx = (base.x / 100) * width;
      const by = (base.y / 100) * height;
      const size = this.getBaseRadius(base);

      const isHovered = this.hoveredBaseId === id;
      const isSelected = this.state.selectedBaseId === id;
      const isAdjacent = adjacentToSelected.some(b => b.id === id);

      // Node Fill & Stroke Styling
      const color = this.getFactionColor(base.factionId);

      this.ctx.beginPath();
      this.ctx.arc(bx, by, size, 0, Math.PI * 2);

      if (base.isLocked) {
        // Locked bases: dark dashed circles
        this.ctx.fillStyle = '#181827';
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        this.ctx.lineWidth = 1.5;
        this.ctx.stroke();
        this.ctx.fill();
        
        // Drawn padlock indicator
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.font = '9px sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('🔒', bx, by + 3);
      } else {
        // Active Base Node
        this.ctx.fillStyle = color;
        
        // Glow effect for selected or hovered node
        if (isSelected) {
          this.ctx.shadowColor = color;
          this.ctx.shadowBlur = 15;
          this.ctx.strokeStyle = '#ffffff';
          this.ctx.lineWidth = 3;
        } else if (isHovered) {
          this.ctx.shadowColor = '#ffffff';
          this.ctx.shadowBlur = 10;
          this.ctx.strokeStyle = '#ffffff';
          this.ctx.lineWidth = 2;
        } else if (isAdjacent) {
          this.ctx.shadowBlur = 0;
          this.ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)'; // Gold highlight for reachable bases
          this.ctx.lineWidth = 2;
        } else {
          this.ctx.shadowBlur = 0;
          this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
          this.ctx.lineWidth = 1.5;
        }

        this.ctx.fill();
        this.ctx.stroke();
        this.ctx.shadowBlur = 0; // Reset

        // Pulse ring if selected
        if (isSelected) {
          const pulseRadius = size + 4 + Math.sin(Date.now() / 150) * 2;
          this.ctx.beginPath();
          this.ctx.arc(bx, by, pulseRadius, 0, Math.PI * 2);
          this.ctx.strokeStyle = `${color}66`;
          this.ctx.lineWidth = 1;
          this.ctx.stroke();
        }
      }

      // Draw Node Labels (Label details and pop stats)
      this.ctx.font = isSelected || isHovered ? 'bold 11px var(--font-main)' : '9px var(--font-main)';
      this.ctx.textAlign = 'center';

      if (base.isLocked) {
        this.ctx.fillStyle = '#6b7280';
        this.ctx.fillText(`${base.name} (LOCK)`, bx, by - size - 4);
      } else {
        this.ctx.fillStyle = '#ffffff';
        // Base name text shadow for legibility
        this.ctx.shadowColor = '#000000';
        this.ctx.shadowBlur = 4;
        this.ctx.fillText(base.name, bx, by - size - 5);

        // Army count text inside or next to nodes
        this.ctx.font = 'bold 9px var(--font-main)';
        this.ctx.fillStyle = '#ffcc00';
        
        const armyK = base.army >= 1000 ? `${(base.army / 1000).toFixed(1)}k` : `${base.army}`;
        this.ctx.fillText(armyK, bx, by + size + 11);
        this.ctx.shadowBlur = 0; // Reset
      }
    }
  }
}
