(function (global) {
  'use strict';

  const IntroStudio = (global.IntroStudio = global.IntroStudio || {});

  const HIT_PRIORITY = ['badge', 'countdown', 'text', 'hero3d', 'fgc0', 'fgc1'];

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  /**
   * Interactive Figma / OBS-style Visual Canvas Gizmo:
   * - Click any object (2D Title, 3D Scene, Corner Badge, Countdown, or Background)
   *   to select it and jump directly to its Inspector panel & card on the right.
   * - Drag the body to reposition anywhere on canvas with magnetic 50% center snap guides.
   * - Drag any of the 8 edge/corner handles to resize, shrink, or stretch intuitively.
   * - Yield seamlessly when user switches to 3D Camera Orbit mode or holds Alt.
   */
  class CanvasGizmo {
    constructor(opts) {
      this.canvasFrame = opts.canvasFrame;
      this.canvas = opts.canvas;
      this.engine = opts.engine;
      this.getState = opts.getState;
      this.onMutate = opts.onMutate;
      this.onSelectJump = opts.onSelectJump;
      this.toast = opts.toast || function () {};

      this.selectedId = null;
      this.hoveredId = null;
      this.drag = null;

      this._buildDOM();
      this._bindEvents();
      this._startOverlaySync();
    }

    _buildDOM() {
      const layer = document.getElementById('gizmoLayer');
      if (!layer) return;
      this.layer = layer;
      layer.innerHTML = `
        <div class="gizmo-snap-x" id="gizmoSnapX"></div>
        <div class="gizmo-snap-y" id="gizmoSnapY"></div>
        <div class="gizmo-hover" id="gizmoHover">
          <span class="gizmo-hover-tag" id="gizmoHoverTag"></span>
        </div>
        <div class="gizmo-box" id="gizmoBox">
          <div class="gizmo-tag" id="gizmoTag"></div>
          <div class="gizmo-handle h-nw" data-handle="nw"></div>
          <div class="gizmo-handle h-n" data-handle="n"></div>
          <div class="gizmo-handle h-ne" data-handle="ne"></div>
          <div class="gizmo-handle h-e" data-handle="e"></div>
          <div class="gizmo-handle h-se" data-handle="se"></div>
          <div class="gizmo-handle h-s" data-handle="s"></div>
          <div class="gizmo-handle h-sw" data-handle="sw"></div>
          <div class="gizmo-handle h-w" data-handle="w"></div>
        </div>
        <div class="gizmo-bar" id="gizmoBar">
          <span class="gizmo-bar-title" id="gizmoBarTitle">Object</span>
          <span class="gizmo-bar-dim" id="gizmoBarDim">0×0</span>
          <button class="btn btn-sm" id="gizmoBtnInspect" title="Open settings in the right panel">⚙ Panel</button>
          <button class="btn btn-sm" id="gizmoBtnReset" title="Restore original position and size">↺ Reset</button>
          <button class="btn btn-sm" id="gizmoBtnClose" title="Deselect (ESC)">✕</button>
        </div>
      `;

      this.snapXEl = layer.querySelector('#gizmoSnapX');
      this.snapYEl = layer.querySelector('#gizmoSnapY');
      this.hoverEl = layer.querySelector('#gizmoHover');
      this.hoverTagEl = layer.querySelector('#gizmoHoverTag');
      this.boxEl = layer.querySelector('#gizmoBox');
      this.tagEl = layer.querySelector('#gizmoTag');
      this.barEl = layer.querySelector('#gizmoBar');
      this.barTitleEl = layer.querySelector('#gizmoBarTitle');
      this.barDimEl = layer.querySelector('#gizmoBarDim');
      this.btnInspect = layer.querySelector('#gizmoBtnInspect');
      this.btnReset = layer.querySelector('#gizmoBtnReset');
      this.btnClose = layer.querySelector('#gizmoBtnClose');
    }

    _clientToCanvas(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return { x: 0, y: 0 };
      const cw = this.canvas.width || 1920;
      const ch = this.canvas.height || 1080;
      return {
        x: ((clientX - rect.left) / rect.width) * cw,
        y: ((clientY - rect.top) / rect.height) * ch
      };
    }

    _hitTest(cx, cy) {
      const bounds = this.engine.getSelectableBounds ? this.engine.getSelectableBounds() : {};
      const pad = 12;
      for (let i = 0; i < HIT_PRIORITY.length; i++) {
        const id = HIT_PRIORITY[i];
        const b = bounds[id];
        if (!b || b.w <= 4 || b.h <= 4) continue;
        if (cx >= b.x - pad && cx <= b.x + b.w + pad && cy >= b.y - pad && cy <= b.y + b.h + pad) {
          return b;
        }
      }
      return null;
    }

    _targetMetaFor(id) {
      if (id === 'text') return { tab: 'texto', cardId: 'textMainCard', label: '𝐓 2D Title' };
      if (id === 'hero3d') return { tab: 'escena3d', cardId: 'hero3dCard', label: '🧊 3D Scene' };
      if (id === 'fgc0') return { tab: 'fgc', cardId: 'fgcSlotCard', label: '🥋 Fighter 1 (P1)' };
      if (id === 'fgc1') return { tab: 'fgc', cardId: 'fgcSlotCard', label: '🥋 Fighter 2 (P2)' };
      if (id === 'badge') return { tab: 'standby', cardId: 'badgeCard', label: '🏷 Corner Badge' };
      if (id === 'countdown') return { tab: 'standby', cardId: 'countdownCard', label: '⏱ Countdown' };
      return { tab: 'fondo', cardId: 'bgMainCard', label: '🌈 Background & Stage' };
    }

    select(id, jumpToPanel) {
      this.selectedId = id || null;
      if (this.selectedId && jumpToPanel !== false && this.onSelectJump) {
        const meta = this._targetMetaFor(this.selectedId);
        this.onSelectJump(this.selectedId, meta.tab, meta.cardId);
      }
      this.syncOverlay();
    }

    deselect() {
      this.selectedId = null;
      this.hoveredId = null;
      this._hideSnaps();
      this.syncOverlay();
    }

    _hideSnaps() {
      if (this.snapXEl) this.snapXEl.classList.remove('visible');
      if (this.snapYEl) this.snapYEl.classList.remove('visible');
    }

    _resetSelectedTransform() {
      const id = this.selectedId;
      if (!id || id === 'background') return;
      const st = this.getState();
      if (id === 'text' && st.typography) {
        st.typography.offsetX = 0;
        st.typography.offsetY = 0;
        st.typography.scaleX = 1.0;
        st.typography.scaleY = 1.0;
      } else if (id === 'hero3d' && st.scene3d) {
        st.scene3d.offsetX = 0;
        st.scene3d.offsetY = 0;
        st.scene3d.heroScale = 1.18;
      } else if (id === 'badge' && st.standby) {
        st.standby.badgeOffsetX = 0;
        st.standby.badgeOffsetY = 0;
        st.standby.badgeScale = 1.0;
      } else if (id === 'countdown' && st.standby) {
        st.standby.countdownOffsetX = 0;
        st.standby.countdownOffsetY = 0;
        st.standby.countdownScale = 1.0;
      } else if ((id === 'fgc0' || id === 'fgc1') && st.fgc && st.fgc.slots) {
        const sIdx = id === 'fgc1' ? 1 : 0;
        const slot = st.fgc.slots[sIdx];
        if (slot) {
          slot.x = sIdx === 0 ? (st.fgc.presetMode === 'versus' ? 24 : 74) : 76;
          slot.y = 54;
          slot.scale = 0.92;
          slot.rotation = 0;
        }
      }
      if (this.onMutate) this.onMutate(true);
      this.toast('↺ Position & size reset');
    }

    _beginDrag(e, id, mode, handle) {
      const st = this.getState();
      const bounds = this.engine.getSelectableBounds ? this.engine.getSelectableBounds() : {};
      const b = bounds[id];
      if (!b) return;
      const pt = this._clientToCanvas(e.clientX, e.clientY);

      const snapshot = {
        tOffX: (st.typography && st.typography.offsetX) || 0,
        tOffY: (st.typography && st.typography.offsetY) || 0,
        tSize: (st.typography && st.typography.size) || 200,
        tScaleX: (st.typography && st.typography.scaleX) || 1,
        tScaleY: (st.typography && st.typography.scaleY) || 1,
        hOffX: (st.scene3d && st.scene3d.offsetX) || 0,
        hOffY: (st.scene3d && st.scene3d.offsetY) || 0,
        hScale: (st.scene3d && st.scene3d.heroScale) || 1.15,
        bOffX: (st.standby && st.standby.badgeOffsetX) || 0,
        bOffY: (st.standby && st.standby.badgeOffsetY) || 0,
        bScale: (st.standby && st.standby.badgeScale) || 1,
        cOffX: (st.standby && st.standby.countdownOffsetX) || 0,
        cOffY: (st.standby && st.standby.countdownOffsetY) || 0,
        cScale: (st.standby && st.standby.countdownScale) || 1,
        f0X: (st.fgc && st.fgc.slots && st.fgc.slots[0] && st.fgc.slots[0].x != null) ? st.fgc.slots[0].x : 72,
        f0Y: (st.fgc && st.fgc.slots && st.fgc.slots[0] && st.fgc.slots[0].y != null) ? st.fgc.slots[0].y : 54,
        f0Scale: (st.fgc && st.fgc.slots && st.fgc.slots[0] && st.fgc.slots[0].scale != null) ? st.fgc.slots[0].scale : 0.92,
        f1X: (st.fgc && st.fgc.slots && st.fgc.slots[1] && st.fgc.slots[1].x != null) ? st.fgc.slots[1].x : 28,
        f1Y: (st.fgc && st.fgc.slots && st.fgc.slots[1] && st.fgc.slots[1].y != null) ? st.fgc.slots[1].y : 54,
        f1Scale: (st.fgc && st.fgc.slots && st.fgc.slots[1] && st.fgc.slots[1].scale != null) ? st.fgc.slots[1].scale : 0.92
      };

      this.drag = {
        id,
        mode,
        handle: handle || null,
        startPt: pt,
        startBox: { x: b.x, y: b.y, w: b.w, h: b.h },
        snapshot,
        moved: false
      };
    }

    _applyDrag(e) {
      const d = this.drag;
      if (!d) return;
      const pt = this._clientToCanvas(e.clientX, e.clientY);
      let dx = pt.x - d.startPt.x;
      let dy = pt.y - d.startPt.y;
      if (Math.hypot(dx, dy) > 2) d.moved = true;
      if (!d.moved) return;

      const st = this.getState();
      const cw = this.canvas.width || 1920;
      const ch = this.canvas.height || 1080;
      const proj = this.engine._stageProj || { scale: 1, offX: 0, offY: 0 };
      const pScale = proj.scale > 0.05 ? proj.scale : 1;
      const snapTol = 14;
      let snappedX = false;
      let snappedY = false;

      if (d.mode === 'move') {
        const snapCx = proj.sr ? proj.sr.cx : cw * 0.5;
        const snapCy = proj.sr ? proj.sr.cy : ch * 0.5;
        const targetCx = d.startBox.x + d.startBox.w * 0.5 + dx;
        const targetCy = d.startBox.y + d.startBox.h * 0.5 + dy;
        if (!e.shiftKey && Math.abs(targetCx - snapCx) < snapTol) {
          dx += (snapCx - targetCx);
          snappedX = true;
        }
        if (!e.shiftKey && Math.abs(targetCy - snapCy) < snapTol) {
          dy += (snapCy - targetCy);
          snappedY = true;
        }

        // Convert screen-space drag delta back into unprojected stage coordinates
        const sdx = dx / pScale;
        const sdy = dy / pScale;

        if (d.id === 'text') {
          st.typography.offsetX = Math.round(clamp(d.snapshot.tOffX + sdx * (1920 / cw), -900, 900));
          st.typography.offsetY = Math.round(clamp(d.snapshot.tOffY + sdy * (1080 / ch), -600, 600));
        } else if (d.id === 'hero3d') {
          st.scene3d.offsetX = Math.round(clamp(d.snapshot.hOffX + sdx, -cw * 0.45, cw * 0.45));
          st.scene3d.offsetY = Math.round(clamp(d.snapshot.hOffY + sdy, -ch * 0.45, ch * 0.45));
        } else if (d.id === 'badge') {
          st.standby.badgeOffsetX = Math.round(d.snapshot.bOffX + sdx * (1920 / cw));
          st.standby.badgeOffsetY = Math.round(d.snapshot.bOffY + sdy * (1920 / cw));
        } else if (d.id === 'countdown') {
          st.standby.countdownOffsetX = Math.round(d.snapshot.cOffX + sdx * (1920 / cw));
          st.standby.countdownOffsetY = Math.round(d.snapshot.cOffY + sdy * (1920 / cw));
        } else if ((d.id === 'fgc0' || d.id === 'fgc1') && st.fgc && st.fgc.slots) {
          const sIdx = d.id === 'fgc1' ? 1 : 0;
          const slot = st.fgc.slots[sIdx];
          if (slot) {
            const baseX = sIdx === 0 ? d.snapshot.f0X : d.snapshot.f1X;
            const baseY = sIdx === 0 ? d.snapshot.f0Y : d.snapshot.f1Y;
            slot.x = +(clamp(baseX + (sdx / cw) * 100, -10, 110)).toFixed(1);
            slot.y = +(clamp(baseY + (sdy / ch) * 100, -10, 120)).toFixed(1);
          }
        }
      } else if (d.mode === 'resize') {
        const h = d.handle;
        const hasN = h.includes('n');
        const hasS = h.includes('s');
        const hasE = h.includes('e');
        const hasW = h.includes('w');

        if (d.id === 'text') {
          const dw = hasE ? dx : hasW ? -dx : 0;
          const dh = hasS ? dy : hasN ? -dy : 0;
          if ((hasE || hasW) && !(hasN || hasS)) {
            const ratio = Math.max(0.35, (d.startBox.w + dw * 2) / Math.max(40, d.startBox.w));
            st.typography.scaleX = +(clamp(d.snapshot.tScaleX * ratio, 0.4, 2.0)).toFixed(2);
          } else if ((hasN || hasS) && !(hasE || hasW)) {
            const ratio = Math.max(0.35, (d.startBox.h + dh * 2) / Math.max(40, d.startBox.h));
            st.typography.scaleY = +(clamp(d.snapshot.tScaleY * ratio, 0.5, 2.2)).toFixed(2);
          } else {
            const rX = (d.startBox.w + dw * 2) / Math.max(40, d.startBox.w);
            const rY = (d.startBox.h + dh * 2) / Math.max(40, d.startBox.h);
            const r = Math.max(0.25, (rX + rY) * 0.5);
            st.typography.size = Math.round(clamp(d.snapshot.tSize * r, 48, 540));
          }
        } else if (d.id === 'hero3d') {
          const dw = hasE ? dx : hasW ? -dx : 0;
          const dh = hasS ? dy : hasN ? -dy : 0;
          const rX = (hasE || hasW) ? (d.startBox.w + dw * 2) / Math.max(60, d.startBox.w) : 1;
          const rY = (hasN || hasS) ? (d.startBox.h + dh * 2) / Math.max(60, d.startBox.h) : 1;
          const factor = (hasE || hasW) && (hasN || hasS) ? (rX + rY) * 0.5 : (hasE || hasW ? rX : rY);
          st.scene3d.heroScale = +(clamp(d.snapshot.hScale * Math.max(0.3, factor), 0.4, 2.2)).toFixed(2);
        } else if (d.id === 'badge') {
          const dw = hasE ? dx : hasW ? -dx : 0;
          const dh = hasS ? dy : hasN ? -dy : 0;
          const delta = (Math.abs(dw) > Math.abs(dh) ? dw : dh);
          const factor = Math.max(0.3, (d.startBox.w + delta * 1.6) / Math.max(40, d.startBox.w));
          st.standby.badgeScale = +(clamp(d.snapshot.bScale * factor, 0.4, 2.2)).toFixed(2);
        } else if (d.id === 'countdown') {
          const dw = hasE ? dx : hasW ? -dx : 0;
          const dh = hasS ? dy : hasN ? -dy : 0;
          const delta = (Math.abs(dw) > Math.abs(dh) ? dw : dh);
          const factor = Math.max(0.35, (d.startBox.w + delta * 1.4) / Math.max(60, d.startBox.w));
          st.standby.countdownScale = +(clamp(d.snapshot.cScale * factor, 0.4, 2.4)).toFixed(2);
        } else if ((d.id === 'fgc0' || d.id === 'fgc1') && st.fgc && st.fgc.slots) {
          const sIdx = d.id === 'fgc1' ? 1 : 0;
          const slot = st.fgc.slots[sIdx];
          if (slot) {
            const dw = hasE ? dx : hasW ? -dx : 0;
            const dh = hasS ? dy : hasN ? -dy : 0;
            const rX = (hasE || hasW) ? (d.startBox.w + dw * 2) / Math.max(80, d.startBox.w) : 1;
            const rY = (hasN || hasS) ? (d.startBox.h + dh * 2) / Math.max(80, d.startBox.h) : 1;
            const factor = (hasE || hasW) && (hasN || hasS) ? (rX + rY) * 0.5 : (hasE || hasW ? rX : rY);
            const baseSc = sIdx === 0 ? d.snapshot.f0Scale : d.snapshot.f1Scale;
            slot.scale = +(clamp(baseSc * Math.max(0.25, factor), 0.15, 3.0)).toFixed(2);
          }
        }
      }

      if (this.snapXEl) this.snapXEl.classList.toggle('visible', snappedX);
      if (this.snapYEl) this.snapYEl.classList.toggle('visible', snappedY);

      if (this.onMutate) this.onMutate(false);
      this.syncOverlay();
    }

    _bindEvents() {
      if (!this.layer || !this.canvasFrame) return;

      this.btnInspect.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!this.selectedId) return;
        const meta = this._targetMetaFor(this.selectedId);
        if (this.onSelectJump) this.onSelectJump(this.selectedId, meta.tab, meta.cardId);
      });
      this.btnReset.addEventListener('click', (e) => {
        e.stopPropagation();
        this._resetSelectedTransform();
      });
      this.btnClose.addEventListener('click', (e) => {
        e.stopPropagation();
        this.deselect();
      });

      this.boxEl.addEventListener('pointerdown', (e) => {
        if (!this.engine.editMode || e.altKey || document.body.classList.contains('clean-mode')) return;
        const handleEl = e.target.closest('.gizmo-handle');
        if (handleEl && this.selectedId && this.selectedId !== 'background') {
          e.preventDefault();
          e.stopPropagation();
          this._beginDrag(e, this.selectedId, 'resize', handleEl.dataset.handle);
          return;
        }
        if (this.selectedId && this.selectedId !== 'background') {
          e.preventDefault();
          e.stopPropagation();
          this._beginDrag(e, this.selectedId, 'move', null);
        }
      });

      this.canvas.addEventListener('pointerdown', (e) => {
        if (!this.engine.editMode || e.altKey || document.body.classList.contains('clean-mode')) return;
        const pt = this._clientToCanvas(e.clientX, e.clientY);
        const hit = this._hitTest(pt.x, pt.y);
        if (hit) {
          this.select(hit.id, true);
          this._beginDrag(e, hit.id, 'move', null);
        } else {
          this.select('background', true);
        }
      });

      this.canvas.addEventListener('pointermove', (e) => {
        if (this.drag || !this.engine.editMode || e.altKey || document.body.classList.contains('clean-mode')) {
          if (this.hoveredId) {
            this.hoveredId = null;
            this.syncOverlay();
          }
          return;
        }
        const pt = this._clientToCanvas(e.clientX, e.clientY);
        const hit = this._hitTest(pt.x, pt.y);
        const nextHover = hit && hit.id !== this.selectedId ? hit.id : null;
        if (nextHover !== this.hoveredId) {
          this.hoveredId = nextHover;
          this.canvas.style.cursor = hit ? 'move' : 'default';
          this.syncOverlay();
        }
      });

      this.canvas.addEventListener('pointerleave', () => {
        if (this.hoveredId) {
          this.hoveredId = null;
          this.syncOverlay();
        }
      });

      window.addEventListener('pointermove', (e) => {
        if (!this.drag) return;
        this._applyDrag(e);
      });

      window.addEventListener('pointerup', () => {
        if (!this.drag) return;
        const wasMoved = this.drag.moved;
        this.drag = null;
        this._hideSnaps();
        if (wasMoved && this.onMutate) this.onMutate(true);
      });

      window.addEventListener('keydown', (e) => {
        if (!this.selectedId || !this.engine.editMode) return;
        const tag = document.activeElement && document.activeElement.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (e.key === 'Escape') {
          this.deselect();
          return;
        }
        if (this.selectedId === 'background') return;
        const step = e.shiftKey ? 20 : 4;
        let dx = 0, dy = 0;
        if (e.key === 'ArrowLeft') dx = -step;
        else if (e.key === 'ArrowRight') dx = step;
        else if (e.key === 'ArrowUp') dy = -step;
        else if (e.key === 'ArrowDown') dy = step;
        else return;

        e.preventDefault();
        const st = this.getState();
        if (this.selectedId === 'text') {
          st.typography.offsetX = (st.typography.offsetX || 0) + dx;
          st.typography.offsetY = (st.typography.offsetY || 0) + dy;
        } else if (this.selectedId === 'hero3d') {
          st.scene3d.offsetX = (st.scene3d.offsetX || 0) + dx;
          st.scene3d.offsetY = (st.scene3d.offsetY || 0) + dy;
        } else if (this.selectedId === 'badge') {
          st.standby.badgeOffsetX = (st.standby.badgeOffsetX || 0) + dx;
          st.standby.badgeOffsetY = (st.standby.badgeOffsetY || 0) + dy;
        } else if (this.selectedId === 'countdown') {
          st.standby.countdownOffsetX = (st.standby.countdownOffsetX || 0) + dx;
          st.standby.countdownOffsetY = (st.standby.countdownOffsetY || 0) + dy;
        } else if ((this.selectedId === 'fgc0' || this.selectedId === 'fgc1') && st.fgc && st.fgc.slots) {
          const sIdx = this.selectedId === 'fgc1' ? 1 : 0;
          const slot = st.fgc.slots[sIdx];
          if (slot) {
            slot.x = +(clamp((slot.x || 50) + (dx / 19.2), -10, 110)).toFixed(1);
            slot.y = +(clamp((slot.y || 54) + (dy / 10.8), -10, 120)).toFixed(1);
          }
        }
        if (this.onMutate) this.onMutate(true);
      });
    }

    syncOverlay() {
      if (!this.layer) return;
      const activeMode = !!(this.engine.editMode && !document.body.classList.contains('clean-mode'));
      this.layer.classList.toggle('edit-active', activeMode);

      if (!activeMode) {
        this.boxEl.classList.remove('visible');
        this.hoverEl.classList.remove('visible');
        this.barEl.classList.remove('visible');
        return;
      }

      const cw = this.canvas.width || 1920;
      const ch = this.canvas.height || 1080;
      const bounds = this.engine.getSelectableBounds ? this.engine.getSelectableBounds() : {};

      const hb = this.hoveredId && bounds[this.hoveredId];
      if (hb && !this.drag) {
        this.hoverEl.style.left = `${(hb.x / cw) * 100}%`;
        this.hoverEl.style.top = `${(hb.y / ch) * 100}%`;
        this.hoverEl.style.width = `${(hb.w / cw) * 100}%`;
        this.hoverEl.style.height = `${(hb.h / ch) * 100}%`;
        this.hoverTagEl.textContent = hb.label || this.hoveredId;
        this.hoverEl.classList.add('visible');
      } else {
        this.hoverEl.classList.remove('visible');
      }

      if (!this.selectedId) {
        this.boxEl.classList.remove('visible');
        this.barEl.classList.remove('visible');
        return;
      }

      if (this.selectedId === 'background') {
        this.boxEl.classList.remove('visible');
        this.barTitleEl.textContent = '🌈 Background & Stage';
        this.barDimEl.textContent = `${cw}×${ch}px`;
        this.btnReset.style.display = 'none';
        this.barEl.classList.add('visible');
        return;
      }

      const sb = bounds[this.selectedId];
      if (!sb) {
        this.boxEl.classList.remove('visible');
        this.barEl.classList.remove('visible');
        return;
      }

      this.boxEl.style.left = `${(sb.x / cw) * 100}%`;
      this.boxEl.style.top = `${(sb.y / ch) * 100}%`;
      this.boxEl.style.width = `${(sb.w / cw) * 100}%`;
      this.boxEl.style.height = `${(sb.h / ch) * 100}%`;
      this.tagEl.textContent = `${sb.label || this.selectedId} · ${Math.round(sb.w)}×${Math.round(sb.h)}`;
      this.boxEl.classList.add('visible');

      this.barTitleEl.textContent = sb.label || this.selectedId;
      this.barDimEl.textContent = `${Math.round(sb.w)}×${Math.round(sb.h)}px`;
      this.btnReset.style.display = '';
      this.barEl.classList.add('visible');
    }

    _startOverlaySync() {
      const tick = () => {
        if (this.selectedId || this.hoveredId) this.syncOverlay();
        global.requestAnimationFrame(tick);
      };
      global.requestAnimationFrame(tick);
    }
  }

  IntroStudio.CanvasGizmo = CanvasGizmo;
})(window);
