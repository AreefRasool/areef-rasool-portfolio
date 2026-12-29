/**
 * Starfield.js
 * A gently drifting field of 3D points that gives the portfolio depth and
 * a "space" aesthetic behind the central planet and project nodes.
 */
import * as THREE from 'three';

export class Starfield {
  constructor({ count = 2200, radius = 90 } = {}) {
    this.count = count;
    this.radius = radius;
    this.mesh = null;
    this._positions = null;
    this._original = null;
    this._velocities = null;
    this.time = 0;
  }

  onAdd(scene) {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(this.count * 3);
    const velocities = new Float32Array(this.count * 3);

    for (let i = 0; i < this.count; i++) {
      // Spherical distribution inside a shell
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = this.radius * 0.6 + Math.random() * (this.radius * 0.4);

      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta);
      const z = r * Math.cos(phi);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      // Slow drift velocity per star
      velocities[i * 3] = (Math.random() - 0.5) * 0.015;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.015;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.015;
    }

    this._positions = positions;
    this._original = positions.slice();
    this._velocities = velocities;

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.07,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.mesh = new THREE.Points(geometry, material);
    this.mesh.frustumCulled = false;
    scene.add(this.mesh);
  }

  update(time, delta) {
    if (!this.mesh) return;
    this.time += delta;
    const positions = this.mesh.geometry.attributes.position.array;
    const drift = Math.sin(this.time * 0.5) * 0.002;

    for (let i = 0; i < this.count; i++) {
      positions[i * 3] += this._velocities[i * 3] + drift * 0.5;
      positions[i * 3 + 1] += this._velocities[i * 3 + 1] + drift * 0.5;
      positions[i * 3 + 2] += this._velocities[i * 3 + 2] + drift * 0.5;

      // Wrap around when stars drift out of the shell
      const x = positions[i * 3];
      const y = positions[i * 3 + 1];
      const z = positions[i * 3 + 2];
      const dist = Math.sqrt(x * x + y * y + z * z);
      if (dist > this.radius || dist < this.radius * 0.5) {
        const u = Math.random();
        const v = Math.random();
        const theta = 2 * Math.PI * u;
        const phi = Math.acos(2 * v - 1);
        const r = this.radius * 0.6 + Math.random() * (this.radius * 0.4);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = r * Math.cos(phi);
      }
    }

    this.mesh.geometry.attributes.position.needsUpdate = true;
  }

  dispose() {
    if (this.mesh) {
      this.mesh.geometry.dispose();
      this.mesh.material.dispose();
    }
  }
}
