/**
 * Planet.js
 * Central 3D planet/globe with an atmospheric glow and an animated orbit ring.
 * Serves as the visual centerpiece of the hero section.
 */
import * as THREE from 'three';

export class Planet {
  constructor({ radius = 1.5 } = {}) {
    this.radius = radius;
    this.group = new THREE.Group();
    this.mesh = null;
    this.glow = null;
    this.orbitRing = null;
    this.time = 0;
  }

  onAdd(scene) {
    // Planet body
    const geometry = new THREE.SphereGeometry(this.radius, 64, 64);

    // Subtle surface material
    const material = new THREE.MeshStandardMaterial({
      color: 0x0b1324,
      roughness: 0.45,
      metalness: 0.25,
      emissive: 0x050b18,
      emissiveIntensity: 0.4,
      flatShading: false,
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.group.add(this.mesh);

    // Atmospheric glow (additive, back-facing)
    const glowGeo = new THREE.SphereGeometry(this.radius * 1.25, 64, 64);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.glow = new THREE.Mesh(glowGeo, glowMat);
    this.group.add(this.glow);

    // Orbit ring around planet
    const ringGeo = new THREE.RingGeometry(this.radius * 1.6, this.radius * 2.1, 128);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.orbitRing = new THREE.Mesh(ringGeo, ringMat);
    this.orbitRing.rotation.x = Math.PI / 2;
    this.group.add(this.orbitRing);

    // Core light inside the planet for subtle glow
    this.coreLight = new THREE.PointLight(0x38bdf8, 2, 10);
    this.coreLight.position.set(0, 0, 0);
    this.group.add(this.coreLight);

    scene.add(this.group);
  }

  update(time, delta) {
    if (!this.group) return;
    this.time += delta;

    // Slow rotation
    this.group.rotation.y += 0.018 * delta * 60;
    this.group.rotation.z = Math.sin(this.time * 0.3) * 0.02;

    // Gentle float up/down
    this.group.position.y = Math.sin(this.time * 0.7) * 0.12;

    // Pulse glow
    const pulse = (Math.sin(this.time * 2.5) + 1) / 2;
    if (this.glow) this.glow.material.opacity = 0.35 + pulse * 0.35;
    if (this.orbitRing) this.orbitRing.material.opacity = 0.12 + pulse * 0.1;
  }

  dispose() {
    if (this.mesh) {
      this.mesh.geometry.dispose();
      this.mesh.material.dispose();
    }
    if (this.glow) {
      this.glow.geometry.dispose();
      this.glow.material.dispose();
    }
    if (this.orbitRing) {
      this.orbitRing.geometry.dispose();
      this.orbitRing.material.dispose();
    }
  }
}
