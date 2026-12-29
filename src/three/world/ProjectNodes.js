/**
 * ProjectNodes.js
 * Places one clickable 3D node per project in an orbital arrangement around
 * the central planet. Hovering scales/glows the node; clicking navigates to
 * the project URL. GSAP drives smooth hover/click animations.
 */
import * as THREE from 'three';
import { gsap } from 'gsap';
import { PROJECTS } from '../../projects.js';

export class ProjectNodes {
  constructor({ camera, renderer, container, onProjectClick }) {
    this.camera = camera;
    this.renderer = renderer;
    this.container = container;
    this.onProjectClick = onProjectClick;
    this.group = new THREE.Group();
    this.nodes = [];
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2(-1, -1);
    this.intersected = null;
    this.isReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this._onClick = this._onClick.bind(this);
    this._onMove = this._onMove.bind(this);
  }

  onAdd(scene) {
    scene.add(this.group);

    const featured = PROJECTS.filter((p) => p.featured);
    const radius = 5.6;
    const count = featured.length;

    featured.forEach((project, i) => {
      const node = this._createNode(project, i, count, radius);
      this.group.add(node.mesh);
      this.nodes.push(node);
    });

    // Slow orbital rotation of the whole cluster
    this.group.rotation.y = -0.4;

    this.container.addEventListener('click', this._onClick);
    this.container.addEventListener('pointermove', this._onMove);
    this.container.addEventListener('mousemove', this._onMove);
  }

  _createNode(project, index, count, radius) {
    const angle = (index / count) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const y = Math.sin(index * 1.7) * 0.9;

    const spriteMaterial = new THREE.SpriteMaterial({
      color: new THREE.Color(project.color),
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.scale.set(0.62, 0.62, 1);
    sprite.position.set(x, y, z);
    sprite.userData = { project, hover: false };

    // Inner glow ring
    const ringGeo = new THREE.RingGeometry(0.28, 0.42, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: project.color,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, y + 0.02, z);
    ring.userData = { project, hover: false };

    // Orbit path (subtle)
    const orbitGeo = new THREE.RingGeometry(radius - 0.02, radius + 0.02, 128);
    const orbitMat = new THREE.MeshBasicMaterial({
      color: project.color,
      transparent: true,
      opacity: 0.06,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const orbit = new THREE.Mesh(orbitGeo, orbitMat);
    orbit.rotation.x = Math.PI / 2;

    return {
      mesh: sprite,
      ring,
      orbit,
      project,
      baseScale: 0.62,
      baseY: y,
      angle,
      radius,
    };
  }

  update(time, delta) {
    if (!this.group) return;

    // Rotate orbit cluster slowly
    this.group.rotation.y += 0.006 * delta * 60;

    // Individual node float
    this.nodes.forEach((node, i) => {
      const float = Math.sin(time * 1.2 + i) * 0.18;
      const targetY = node.baseY + float;
      node.mesh.position.y += (targetY - node.mesh.position.y) * 0.06;
      node.ring.position.y = node.mesh.position.y + 0.02;

      // Hover pulse
      if (node.mesh.userData.hover) {
        const pulse = 1 + Math.sin(time * 10) * 0.06;
        node.mesh.scale.set(
          node.baseScale * pulse,
          node.baseScale * pulse,
          1
        );
        node.mesh.material.opacity = 0.95 + Math.sin(time * 12) * 0.05;
        node.ring.material.opacity = 0.55;
      } else {
        node.mesh.scale.set(node.baseScale, node.baseScale, 1);
        node.mesh.material.opacity = 0.85;
        node.ring.material.opacity = 0.35;
      }
    });

    // Raycast for hover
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

    // Click feedback animation
    gsap.to(this.intersected.mesh.scale, {
      x: 0.4,
      y: 0.4,
      duration: 0.1,
      yoyo: true,
      repeat: 1,
      ease: 'power2.inOut',
    });

    if (this.onProjectClick) {
      this.onProjectClick(project);
    } else {
      this._openProject(project);
    }
  }

  _openProject(project) {
    // Announce for accessibility then navigate/open
    const announcement = `Opening ${project.title}`;
    if (window.speechSynthesis && !this.isReducedMotion) {
      // Optional voice feedback disabled by default to avoid surprise
    }

    // Track click (lightweight)
    if (typeof gtag !== 'undefined') {
      gtag('event', 'click_project', { project: project.title, type: project.type });
    }

    if (project.url) {
      const isExternal = project.url.startsWith('http');
      if (isExternal) {
        window.open(project.url, '_blank', 'noopener,noreferrer');
      } else {
        window.location.href = project.url;
      }
    }
  }

  dispose() {
    this.container.removeEventListener('click', this._onClick);
    this.container.removeEventListener('pointermove', this._onMove);
    this.container.removeEventListener('mousemove', this._onMove);
    this.nodes.forEach((node) => {
      node.mesh.material.dispose();
      node.ring.geometry.dispose();
      node.ring.material.dispose();
      node.orbit.geometry.dispose();
      node.orbit.material.dispose();
    });
  }
}
