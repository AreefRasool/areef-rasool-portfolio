/**
 * ProjectOrbit.js
 * Places one interactive 3D node per featured project in an orbital shell
 * around the central planet, with connection lines, glow trails, and
 * hover/click interactivity. GSAP drives hover pulse and click feedback.
 */
import * as THREE from 'three';
import { gsap } from 'gsap';
import { PROJECTS } from '../../projects.js';

export class ProjectOrbit {
  constructor({ camera, renderer, container, projects, onProjectClick }) {
    this.camera = camera;
    this.renderer = renderer;
    this.container = container;
    this.projects = projects;
    this.onProjectClick = onProjectClick;
    this.group = new THREE.Group();
    this.nodes = [];
    this.lines = [];
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2(-1, -1);
    this.intersected = null;
    this.isReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this._onClick = this._onClick.bind(this);
    this._onMove = this._onMove.bind(this);
  }

  onAdd(scene) {
    scene.add(this.group);

    const count = this.projects.length;
    const radius = 7.2;

    this.projects.forEach((project, i) => {
      const node = this._createNode(project, i, count, radius);
      this.group.add(node.mesh);
      this.group.add(node.ring);
      this.group.add(node.trail);
      this.nodes.push(node);

      // Connection line from center to node
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        node.position,
      ]);
      const lineMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(project.color),
        transparent: true,
        opacity: 0.18,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const line = new THREE.Line(lineGeo, lineMat);
      this.group.add(line);
      this.lines.push({ mesh: line, project, node });
    });

    // Slow orbital rotation of the whole cluster
    this.group.rotation.y = -0.5;

    this.container.addEventListener('click', this._onClick);
    this.container.addEventListener('pointermove', this._onMove);
    this.container.addEventListener('mousemove', this._onMove);
  }

  _createNode(project, index, count, radius) {
    const angle = (index / count) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const y = Math.sin(index * 1.9) * 1.6;

    // Main node sprite (glowing dot)
    const spriteMat = new THREE.SpriteMaterial({
      color: new THREE.Color(project.color),
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.scale.set(0.5, 0.5, 1);
    sprite.position.set(x, y, z);
    sprite.userData = { project, hover: false };

    // Glow halo around node
    const haloGeo = new THREE.CircleGeometry(0.55, 32);
    const haloMat = new THREE.MeshBasicMaterial({
      color: project.color,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.position.set(x, y, z);
    halo.rotation.x = -Math.PI / 2;
    halo.userData = { project, hover: false };

    // Orbit trail ring
    const trailGeo = new THREE.RingGeometry(radius - 0.03, radius + 0.03, 128);
    const trailMat = new THREE.MeshBasicMaterial({
      color: project.color,
      transparent: true,
      opacity: 0.08,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const trail = new THREE.Mesh(trailGeo, trailMat);
    trail.rotation.x = Math.PI / 2;

    return {
      mesh: sprite,
      halo,
      trail,
      project,
      baseScale: 0.5,
      baseY: y,
      angle,
      radius,
      position: new THREE.Vector3(x, y, z),
    };
  }

  update(time, delta) {
    if (!this.group) return;

    // Rotate orbit cluster slowly
    this.group.rotation.y += 0.005 * delta * 60;

    this.nodes.forEach((node, i) => {
      // Individual float
      const float = Math.sin(time * 1.1 + i) * 0.22;
      const targetY = node.baseY + float;
      node.mesh.position.y += (targetY - node.mesh.position.y) * 0.05;
      node.halo.position.y = node.mesh.position.y;
      node.position.y = node.mesh.position.y;

      // Update connection line end
      const line = this.lines[i];
      if (line) {
        line.mesh.geometry.setFromPoints([
          new THREE.Vector3(0, 0, 0),
          node.mesh.position,
        ]);
        line.mesh.geometry.attributes.position.needsUpdate = true;
      }

      // Hover pulse
      if (node.mesh.userData.hover) {
        const pulse = 1 + Math.sin(time * 10) * 0.07;
        node.mesh.scale.set(node.baseScale * pulse, node.baseScale * pulse, 1);
        node.mesh.material.opacity = 1;
        node.halo.material.opacity = 0.65;
        node.halo.scale.set(1.3, 1.3, 1);
      } else {
        node.mesh.scale.set(node.baseScale, node.baseScale, 1);
        node.mesh.material.opacity = 0.9;
        node.halo.material.opacity = 0.35;
        node.halo.scale.set(1, 1, 1);
      }
    });

    this._raycast();
  }

  _raycast() {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const sprites = this.nodes.map((n) => n.mesh);
    const intersects = this.raycaster.intersectObjects(sprites);

    if (intersects.length > 0) {
      const hit = intersects[0].object;
      const node = this.nodes.find((n) => n.mesh === hit);
      if (node && node !== this.intersected) {
        if (this.intersected) this.intersected.mesh.userData.hover = false;
        this.intersected = node;
        node.mesh.userData.hover = true;
        this.container.style.cursor = 'pointer';
      }
    } else {
      if (this.intersected) {
        this.intersected.mesh.userData.hover = false;
        this.intersected = null;
      }
      this.container.style.cursor = 'default';
    }
  }

  _onMove(event) {
    const rect = this.container.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  _onClick(event) {
    if (!this.intersected) return;
    const { project } = this.intersected.mesh.userData;

    gsap.to(this.intersected.mesh.scale, {
      x: 0.25,
      y: 0.25,
      duration: 0.1,
      yoyo: true,
      repeat: 1,
      ease: 'power2.inOut',
    });

    if (this.onProjectClick) {
      this.onProjectClick(project);
    }
  }

  dispose() {
    this.container.removeEventListener('click', this._onClick);
    this.container.removeEventListener('pointermove', this._onMove);
    this.container.removeEventListener('mousemove', this._onMove);
    this.nodes.forEach((node) => {
      node.mesh.material.dispose();
      node.halo.geometry.dispose();
      node.halo.material.dispose();
      node.trail.geometry.dispose();
      node.trail.material.dispose();
    });
    this.lines.forEach((l) => {
      l.mesh.geometry.dispose();
      l.mesh.material.dispose();
    });
  }
}
