/**
 * Experience.js
 * Core Three.js setup: scene, camera, renderer, resize handling, render loop.
 * Designed for modular composition — worlds register themselves and are
 * updated/rendered each frame. Respects prefers-reduced-motion.
 */
import * as THREE from 'three';

export class Experience {
  constructor({ container }) {
    this.container = container;
    this.clock = new THREE.Clock();
    this.delta = 0;
    this.time = 0;
    this.isReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Scene
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x060a14, 0.018);

    // Camera
    const aspect = container.clientWidth / container.clientHeight || 1;
    this.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);
    this.camera.position.set(0, 2, 6);
    this.camera.lookAt(0, 0, 0);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    // Ambient + directional light
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
    this.scene.add(this.ambientLight);

    this.directionalLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
    this.directionalLight.position.set(5, 8, 4);
    this.directionalLight.castShadow = true;
    this.directionalLight.shadow.camera.left = -8;
    this.directionalLight.shadow.camera.right = 8;
    this.directionalLight.shadow.camera.top = 8;
    this.directionalLight.shadow.camera.bottom = -8;
    this.directionalLight.shadow.mapSize.width = 1024;
    this.directionalLight.shadow.mapSize.height = 1024;
    this.scene.add(this.directionalLight);

    // Fill light from opposite side for softer look
    this.fillLight = new THREE.PointLight(0x818cf8, 0.6);
    this.fillLight.position.set(-5, 2, -4);
    this.scene.add(this.fillLight);

    // Registered worlds
    this.worlds = [];

    // Animation frame
    this.animationId = null;
    this._tick = this._tick.bind(this);
    this._onResize = this._onResize.bind(this);

    window.addEventListener('resize', this._onResize);
    this.start();
  }

  add(world) {
    this.worlds.push(world);
    if (world.onAdd) world.onAdd(this.scene, this.camera);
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
    const dt = this.clock.getDelta();
    this.delta = Math.min(dt, 0.1);
    this.time += this.delta;

    for (const world of this.worlds) {
      if (world.update) world.update(this.time, this.delta);
    }

    this.renderer.render(this.scene, this.camera);
  }

  _onResize() {
    if (!this.container) return;
    const { clientWidth: width, clientHeight: height } = this.container;
    this.camera.aspect = width / height || 1;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  dispose() {
    this.stop();
    window.removeEventListener('resize', this._onResize);
    for (const world of this.worlds) {
      if (world.dispose) world.dispose();
    }
    this.renderer.dispose();
    if (this.container && this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
