/**
 * Experience.js — core Three.js stage for the hero.
 * Sets up the renderer, camera, bloom post-processing and a smooth render
 * loop with pointer parallax, scroll response, visibility pausing and
 * reduced-motion support.
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export class Experience {
  constructor({ container }) {
    this.container = container;
    this.clock = new THREE.Clock();
    this.delta = 0;
    this.time = 0;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#03040c');

    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 220);
    this.camera.position.set(0, 0, 9.2);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    container.appendChild(this.renderer.domElement);

    this.composer = new EffectComposer(this.renderer);
    this.composer.setPixelRatio(this.pixelRatio);
    this.composer.setSize(width, height);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(width, height), 0.5, 0.62, 0.3);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    this.worlds = [];
    this.core = null;

    this.pointer = new THREE.Vector2(0, 0);
    this.pointerTarget = new THREE.Vector2(0, 0);
    this.scroll = 0;
    this.scrollTarget = 0;
    this.cameraZ = 9.2;

    this._onPointerMove = (e) => {
      this.pointerTarget.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointerTarget.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    this._onResize = this._onResize.bind(this);
    this._tick = this._tick.bind(this);

    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    window.addEventListener('resize', this._onResize);

    this.animationId = null;
    this.start();
  }

  add(world) {
    this.worlds.push(world);
    if (world.onAdd) world.onAdd(this.scene, this.camera);
    if (world instanceof Object && world.root && world.basePos) {
      this.core = world;
      this._layoutCore();
    }
  }

  _layoutCore() {
    if (!this.core) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const aspect = w / h;

    if (aspect > 2.1) {
      this.core.basePos.set(3.15, 0.0, 0);
      this.core.baseScale = 0.95;
      this.cameraZ = 9.2;
    } else if (aspect > 1.55) {
      this.core.basePos.set(2.5, 0.02, 0);
      this.core.baseScale = 1;
      this.cameraZ = 9.2;
    } else if (aspect > 1.05) {
      // Laptop / tablet landscape: nudge the core right and back so the
      // headline column always stays clear of its glow.
      this.core.basePos.set(3.05, 0.0, 0);
      this.core.baseScale = 0.86;
      this.cameraZ = 10.3;
    } else {
      this.core.basePos.set(0, -1.62, 0);
      this.core.baseScale = 0.68;
      this.cameraZ = 10.8;
    }
    this.camera.position.z = this.cameraZ;
    this.core.root.position.copy(this.core.basePos);
  }

  start() {
    if (this.animationId) return;
    this._tick();
  }

  stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  _tick() {
    this.animationId = requestAnimationFrame(this._tick);

    const rawDt = Math.min(this.clock.getDelta(), 0.05);
    if (document.hidden) return;

    // The hero canvas is hidden behind opaque sections once we scroll past it.
    // Skip rendering there to save GPU/battery.
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const viewportH = window.innerHeight || 1;
    if (scrollY > viewportH * 1.45) return;

    const dt = this.reducedMotion ? rawDt * 0.2 : rawDt;
    this.delta = dt;
    this.time += dt;

    const ease = 1 - Math.exp(-rawDt * 4.2);
    this.pointer.lerp(this.pointerTarget, 1 - Math.exp(-rawDt * 3.5));
    this.scrollTarget = Math.min(Math.max(scrollY / viewportH, 0), 1.4);
    this.scroll += (this.scrollTarget - this.scroll) * (1 - Math.exp(-rawDt * 6));

    for (const world of this.worlds) {
      if (world.update) world.update(this.time, dt);
    }

    if (this.core) {
      const c = this.core;
      const px = this.reducedMotion ? 0 : this.pointer.x;
      const py = this.reducedMotion ? 0 : this.pointer.y;
      const targetX = c.basePos.x + px * 0.34;
      const targetY =
        c.basePos.y + Math.sin(this.time * 0.7) * 0.08 - py * 0.2 + this.scroll * 2.6;

      c.root.position.x += (targetX - c.root.position.x) * ease;
      c.root.position.y += (targetY - c.root.position.y) * ease;
      c.root.position.z = c.basePos.z;

      const scale = c.baseScale * (1 - this.scroll * 0.14);
      c.root.scale.setScalar(scale);

      const targetRotX = py * 0.14;
      const targetRotZ = -px * 0.09;
      c.root.rotation.x += (targetRotX - c.root.rotation.x) * ease;
      c.root.rotation.z += (targetRotZ - c.root.rotation.z) * ease;
    }

    this.composer.render();
  }

  _onResize() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    if (!width || !height) return;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(width, height);
    this.composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.composer.setSize(width, height);
    this._layoutCore();
  }

  dispose() {
    this.stop();
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('resize', this._onResize);
    for (const world of this.worlds) {
      if (world.dispose) world.dispose();
    }
    this.composer.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
