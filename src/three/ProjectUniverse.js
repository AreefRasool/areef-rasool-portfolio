/**
 * ProjectUniverse.js — an interactive 3D constellation of every project.
 * Runs its own WebGL renderer inside the projects section:
 *   • drag to orbit, release for inertia, hover a node for details, click to open
 *   • glowing nodes on a Fibonacci sphere, connected to a central core
 *   • pauses automatically when off-screen or when the tab is hidden
 */
import * as THREE from 'three';

const TAU = Math.PI * 2;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

function makeGlowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.2, 'rgba(255,255,255,0.6)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.16)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export class ProjectUniverse {
  constructor({ canvas, tooltip, projects, onOpen }) {
    this.canvas = canvas;
    this.stage = canvas.parentElement;
    this.tooltip = tooltip;
    this.projects = projects;
    this.onOpen = onOpen;

    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2(-2, -2);
    this.nodes = [];
    this.lines = [];
    this.isVisible = true;
    this.isDragging = false;
    this.dragMoved = false;
    this.hovered = null;
    this.pointerDown = { x: 0, y: 0, lastX: 0, lastY: 0 };
    this.rotY = -0.35;
    this.rotX = 0.16;
    this.targetRotY = -0.35;
    this.targetRotX = 0.16;
    this.velocityY = 0.001;
    this.velocityX = 0;
    this.clock = new THREE.Clock();
    this.time = 0;
    this.raf = null;

    this._init();
  }

  _init() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 100);
    this.camera.position.set(0, 0.25, 9.2);
    this.camera.lookAt(0, 0, 0);

    this.glowTexture = makeGlowTexture();
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this._buildBackdrop();
    this._buildCore();
    this._buildNodes();

    this._bindEvents();
    this._resize();
    this._loop();
  }

  _buildBackdrop() {
    const count = 420;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 4.5 + Math.random() * 8;
      const theta = Math.random() * TAU;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) * 0.7;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: new THREE.Color('#9ddcff'),
      size: 0.05,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.stars = new THREE.Points(geo, mat);
    this.scene.add(this.stars);
  }

  _buildCore() {
    const core = new THREE.Group();

    const innerMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#e0f2fe').multiplyScalar(2.4),
      toneMapped: false,
    });
    const inner = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 1), innerMat);
    core.add(inner);

    const wireMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#22d3ee').multiplyScalar(1.8),
      wireframe: true,
      transparent: true,
      opacity: 0.75,
      toneMapped: false,
    });
    const wire = new THREE.Mesh(new THREE.IcosahedronGeometry(0.72, 1), wireMat);
    core.add(wire);

    const glowMat = new THREE.SpriteMaterial({
      map: this.glowTexture,
      color: new THREE.Color('#22d3ee'),
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    const glow = new THREE.Sprite(glowMat);
    glow.scale.setScalar(2.8);
    core.add(glow);

    const ringSpecs = [
      { radius: 1.15, tiltX: 1.2, tiltY: 0.2, color: '#22d3ee', speed: 0.22 },
      { radius: 1.65, tiltX: 1.75, tiltY: -0.5, color: '#a78bfa', speed: -0.16 },
      { radius: 0.95, tiltX: 0.75, tiltY: 0.7, color: '#f0abfc', speed: 0.3 },
    ];
    this.coreRings = ringSpecs.map((spec) => {
      const tilt = new THREE.Group();
      tilt.rotation.set(spec.tiltX, spec.tiltY, 0);
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(spec.color).multiplyScalar(1.35),
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      });
      const torus = new THREE.Mesh(new THREE.TorusGeometry(spec.radius, 0.011, 6, 120, TAU), mat);
      tilt.add(torus);
      tilt.userData.speed = spec.speed;
      core.add(tilt);
      return tilt;
    });

    this.core = core;
    this.coreInner = inner;
    this.coreWire = wire;
    this.group.add(core);
  }

  _buildNodes() {
    const count = this.projects.length;
    const radius = 3.15;

    this.projects.forEach((project, i) => {
      const y = 1 - (i / Math.max(count - 1, 1)) * 2;
      const ringRadius = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = i * GOLDEN_ANGLE + 0.6;
      const shell = radius + (i % 3) * 0.16 - 0.16;
      const position = new THREE.Vector3(
        Math.cos(theta) * ringRadius * shell,
        y * shell * 0.88,
        Math.sin(theta) * ringRadius * shell
      );

      const color = new THREE.Color(project.color);

      const node = new THREE.Group();
      node.position.copy(position);

      const meshMat = new THREE.MeshBasicMaterial({
        color: color.clone().multiplyScalar(2.25),
        toneMapped: false,
      });
      const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.21, 0), meshMat);
      mesh.userData.project = project;
      node.add(mesh);

      const glowMat = new THREE.SpriteMaterial({
        map: this.glowTexture,
        color,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      });
      const glow = new THREE.Sprite(glowMat);
      glow.scale.setScalar(1.05);
      node.add(glow);

      this.group.add(node);
      this.nodes.push({ project, node, mesh, glow, baseScale: 1, basePos: position.clone(), phase: i * 1.31 });

      // Connection line from core to node
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        position.clone(),
      ]);
      const lineMat = new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity: 0.26,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      });
      const line = new THREE.Line(lineGeo, lineMat);
      this.group.add(line);
      this.lines.push(line);
    });
  }

  _bindEvents() {
    const canvas = this.canvas;

    this._onPointerDown = (e) => {
      this.isDragging = true;
      this.dragMoved = false;
      this.pointerDown.x = e.clientX;
      this.pointerDown.y = e.clientY;
      this.pointerDown.lastX = e.clientX;
      this.pointerDown.lastY = e.clientY;
      this.velocityY = 0;
      this.velocityX = 0;
      canvas.style.cursor = 'grabbing';
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (err) {
        /* noop */
      }
    };

    this._onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (this.isDragging) {
        const dx = e.clientX - this.pointerDown.lastX;
        const dy = e.clientY - this.pointerDown.lastY;
        if (Math.abs(e.clientX - this.pointerDown.x) + Math.abs(e.clientY - this.pointerDown.y) > 5) {
          this.dragMoved = true;
          this._setHover(null, e);
        }
        this.targetRotY += dx * 0.0062;
        this.targetRotX = THREE.MathUtils.clamp(this.targetRotX + dy * 0.0042, -0.95, 0.95);
        this.velocityY = dx * 0.00055;
        this.velocityX = dy * 0.00035;
        this.pointerDown.lastX = e.clientX;
        this.pointerDown.lastY = e.clientY;
        return;
      }

      // Hover detection is done in the loop against live transforms
      this._pointerClient = { x: e.clientX, y: e.clientY };
    };

    this._onPointerUp = (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch (err) {
        /* noop */
      }
      if (!this.dragMoved) {
        this._raycast(false, e);
        if (this.hovered) {
          const project = this.hovered.project;
          this._pulse(this.hovered);
          if (this.onOpen) this.onOpen(project);
        }
      }
      canvas.style.cursor = this.hovered ? 'pointer' : 'grab';
    };

    this._onPointerLeave = () => {
      if (this.isDragging) return;
      this.pointer.set(-2, -2);
      this._setHover(null);
      this.canvas.style.cursor = 'grab';
    };

    canvas.addEventListener('pointerdown', this._onPointerDown);
    canvas.addEventListener('pointermove', this._onPointerMove);
    canvas.addEventListener('pointerup', this._onPointerUp);
    canvas.addEventListener('pointercancel', this._onPointerUp);
    canvas.addEventListener('pointerleave', this._onPointerLeave);

    this.resizeObserver = new ResizeObserver(() => this._resize());
    this.resizeObserver.observe(this.stage);

    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        this.isVisible = entries[0].isIntersecting;
      },
      { threshold: 0.02 }
    );
    this.intersectionObserver.observe(this.stage);

    this._onVisibility = () => {
      if (!document.hidden) this.clock.getDelta();
    };
    document.addEventListener('visibilitychange', this._onVisibility);
  }

  _raycast(updateHover, event) {
    const client =
      event && event.clientX !== undefined ? { x: event.clientX, y: event.clientY } : this._pointerClient;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const meshes = this.nodes.map((n) => n.mesh);
    const hits = this.raycaster.intersectObjects(meshes, false);
    const hit = hits.length > 0 ? hits[0].object : null;
    const next = hit ? this.nodes.find((n) => n.mesh === hit) : null;

    if (next !== this.hovered) {
      this._setHover(next, client);
    } else if (next && client) {
      this._positionTooltip(client);
    }
    this.canvas.style.cursor = this.hovered ? 'pointer' : this.isDragging ? 'grabbing' : 'grab';
  }

  _setHover(node, client) {
    if (this.hovered === node) {
      if (node && client) this._positionTooltip(client);
      return;
    }
    if (this.hovered) {
      this.hovered.glow.material.opacity = 0.78;
    }
    this.hovered = node || null;

    if (!this.tooltip) return;
    if (!node) {
      this.tooltip.classList.remove('is-visible');
      return;
    }

    const p = node.project;
    this.hovered.glow.material.opacity = 1;
    this.tooltip.innerHTML = `
      <span class="universe-tooltip-dot" style="background:${p.color}; box-shadow:0 0 14px ${p.color}"></span>
      <span class="universe-tooltip-text">
        <strong>${p.title}</strong>
        <small>${p.category}</small>
      </span>
      <span class="universe-tooltip-open">Open ↗</span>
    `;
    this.tooltip.classList.add('is-visible');
    if (client) this._positionTooltip(client);
  }

  _positionTooltip(client) {
    if (!this.tooltip || !client) return;
    const rect = this.stage.getBoundingClientRect();
    const tipW = this.tooltip.offsetWidth || 240;
    const tipH = this.tooltip.offsetHeight || 56;
    let x = client.x - rect.left + 18;
    let y = client.y - rect.top - tipH - 14;
    if (x + tipW > rect.width - 10) x = client.x - rect.left - tipW - 18;
    if (x < 10) x = 10;
    if (y < 10) y = client.y - rect.top + 20;
    this.tooltip.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
  }

  _pulse(node) {
    node._pulseAt = this.time;
  }

  _resize() {
    const width = this.stage.clientWidth;
    const height = this.stage.clientHeight;
    if (!width || !height) return;
    this.width = width;
    this.height = height;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    // Pull the camera back on narrow screens so the constellation still fits
    const aspect = width / height;
    this.camera.position.z = aspect < 0.8 ? 12.4 : aspect < 1.25 ? 10.8 : 9.2;
    this.camera.updateProjectionMatrix();
  }

  _loop() {
    this.raf = requestAnimationFrame(() => this._loop());
    const dt = Math.min(this.clock.getDelta(), 0.05);
    if (!this.isVisible || document.hidden) return;
    this.time += dt * (this.reducedMotion ? 0.25 : 1);

    // Drag inertia + gentle auto-rotation
    if (!this.isDragging) {
      const auto = this.reducedMotion ? 0 : 0.08;
      this.targetRotY += this.velocityY * dt * 60 + auto * dt;
      this.targetRotX = THREE.MathUtils.clamp(this.targetRotX + this.velocityX * dt * 60, -0.95, 0.95);
      const damping = Math.pow(0.94, dt * 60);
      this.velocityY *= damping;
      this.velocityX *= damping;
    }

    this.rotY += (this.targetRotY - this.rotY) * (1 - Math.exp(-dt * 9));
    this.rotX += (this.targetRotX - this.rotX) * (1 - Math.exp(-dt * 9));
    this.group.rotation.y = this.rotY;
    this.group.rotation.x = this.rotX;

    // Core animation
    this.coreRotation = (this.coreRotation || 0) + dt * 0.35;
    this.core.rotation.y = this.coreRotation;
    this.core.rotation.x = Math.sin(this.time * 0.5) * 0.18;
    this.coreWire.rotation.y = -this.coreRotation * 1.6;
    this.coreWire.rotation.z = this.coreRotation * 0.5;
    this.coreInner.rotation.y = this.coreRotation * 2.2;
    const corePulse = 1 + Math.sin(this.time * 2.0) * 0.08;
    this.coreInner.scale.setScalar(corePulse);
    this.coreRings.forEach((ring) => {
      ring.rotation.z += dt * ring.userData.speed;
    });
    this.stars.rotation.y += dt * 0.012;

    // Node breathing + hover state
    this.nodes.forEach((n) => {
      const float = Math.sin(this.time * 0.9 + n.phase) * 0.06;
      n.node.position.y = n.basePos.y + float;
      n.mesh.rotation.y += dt * 0.6;
      n.mesh.rotation.x += dt * 0.25;

      let target = 1;
      if (this.hovered === n) target = 1.65;
      if (n._pulseAt && this.time - n._pulseAt < 0.45) {
        target = 1.9;
      }
      const s = n.node.scale.x + (target - n.node.scale.x) * (1 - Math.exp(-dt * 12));
      n.node.scale.setScalar(s);
      const glowTarget = this.hovered === n ? 1.85 : 1.05;
      const gs = n.glow.scale.x + (glowTarget - n.glow.scale.x) * (1 - Math.exp(-dt * 10));
      n.glow.scale.setScalar(gs);
    });

    // Update line endpoints to follow floating nodes
    this.lines.forEach((line, i) => {
      const pos = line.geometry.attributes.position;
      const nodePos = this.nodes[i].node.position;
      pos.setXYZ(1, nodePos.x, nodePos.y, nodePos.z);
      pos.needsUpdate = true;
    });

    // Hover raycast (skip while dragging)
    if (!this.isDragging && this.pointer.x > -1.5) {
      this._raycast(true);
    } else if (this.isDragging && this.hovered) {
      this._setHover(null);
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    this.canvas.removeEventListener('pointermove', this._onPointerMove);
    this.canvas.removeEventListener('pointerup', this._onPointerUp);
    this.canvas.removeEventListener('pointercancel', this._onPointerUp);
    this.canvas.removeEventListener('pointerleave', this._onPointerLeave);
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();
    document.removeEventListener('visibilitychange', this._onVisibility);
    this.glowTexture.dispose();
    this.renderer.dispose();
  }
}
