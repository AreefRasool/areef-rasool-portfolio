/**
 * Starfield.js
 * Rich 3D starfield with depth, varied sizes, subtle twinkle, and slow drift.
 * Gives the portfolio a deep space aesthetic.
 */
import * as THREE from 'three';

export class Starfield {
  constructor({ count = 3500, radius = 140 } = {}) {
    this.count = count;
    this.radius = radius;
    this.mesh = null;
    this.time = 0;
  }

  onAdd(scene) {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(this.count * 3);
    const sizes = new Float32Array(this.count);
    const colors = new Float32Array(this.count * 3);
    const twinkleOffset = new Float32Array(this.count);

    const colorPalette = [
      new THREE.Color(0xffffff),
      new THREE.Color(0x22d3ee), // cyan
      new THREE.Color(0xa78bfa), // violet
      new THREE.Color(0x34d399), // green
      new THREE.Color(0xf87171), // red (rare)
    ];

    for (let i = 0; i < this.count; i++) {
      // Spherical shell distribution
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = this.radius * 0.5 + Math.random() * (this.radius * 0.5);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      sizes[i] = Math.random() * (Math.random() < 0.85 ? 0.06 : 0.18);

      const c = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      twinkleOffset[i] = Math.random() * Math.PI * 2;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('twinkleOffset', new THREE.BufferAttribute(twinkleOffset, 1));

    const material = new THREE.PointsMaterial({
      size: 0.1,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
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
    const sizes = this.mesh.geometry.attributes.size.array;
    const twinkleOffsets = this.mesh.geometry.attributes.twinkleOffset.array;
    const drift = Math.sin(this.time * 0.4) * 0.003;

    // Slow rotation of the whole field
    this.mesh.rotation.y += 0.002 * delta * 60;
    this.mesh.rotation.x += 0.001 * delta * 60;

    for (let i = 0; i < this.count; i++) {
      positions[i * 3] += Math.cos(this.time + i) * 0.001 + drift * 0.3;
      positions[i * 3 + 1] += Math.sin(this.time * 0.7 + i) * 0.001 + drift * 0.3;
      positions[i * 3 + 2] += Math.sin(this.time + i * 1.3) * 0.001 + drift * 0.3;

      const twinkle = 0.5 + 0.5 * Math.sin(this.time * 2 + twinkleOffsets[i]);
      sizes[i] = 0.06 + twinkle * 0.12;
    }

    this.mesh.geometry.attributes.position.needsUpdate = true;
    this.mesh.geometry.attributes.size.needsUpdate = true;
  }

  dispose() {
    if (this.mesh) {
      this.mesh.geometry.dispose();
      this.mesh.material.dispose();
    }
  }
}
