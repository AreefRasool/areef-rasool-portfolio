/**
 * Planet.js
 * Central 3D planet with layered atmosphere glow, surface shading, and a
 * pulsing energy core. Serves as the visual centerpiece.
 */
import * as THREE from 'three';

export class Planet {
  constructor({ radius = 2.2 } = {}) {
    this.radius = radius;
    this.group = new THREE.Group();
    this.mesh = null;
    this.glow = null;
    this.atmosphere = null;
    this.ring = null;
    this.coreLight = null;
    this.time = 0;
  }

  onAdd(scene) {
    // ---- Planet body ----
    const geometry = new THREE.SphereGeometry(this.radius, 80, 80);

    // Displace vertices slightly for a subtle organic surface
    const positionAttr = geometry.attributes.position;
    const vertex = new THREE.Vector3();
    for (let i = 0; i < positionAttr.count; i++) {
      vertex.fromBufferAttribute(positionAttr, i);
      const noise = Math.sin(vertex.x * 3) * Math.cos(vertex.y * 3) * Math.sin(vertex.z * 3);
      vertex.normalize().multiplyScalar(this.radius + noise * 0.06);
      positionAttr.setXYZ(i, vertex.x, vertex.y, vertex.z);
    }
    positionAttr.needsUpdate = true;
    geometry.computeVertexNormals();

    const material = new THREE.MeshStandardMaterial({
      color: 0x050b14,
      roughness: 0.5,
      metalness: 0.3,
      emissive: 0x02040a,
      emissiveIntensity: 0.6,
      flatShading: false,
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.group.add(this.mesh);

    // ---- Inner glow core ----
    this.coreLight = new THREE.PointLight(0x22d3ee, 3, 12);
    this.coreLight.position.set(0, 0, 0);
    this.group.add(this.coreLight);

    // ---- Atmosphere (back-facing additive glow) ----
    const atmosGeo = new THREE.SphereGeometry(this.radius * 1.35, 80, 80);
    const atmosMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.atmosphere = new THREE.Mesh(atmosGeo, atmosMat);
    this.group.add(this.atmosphere);

    // ---- Outer haze (double-sided soft) ----
    const hazeGeo = new THREE.SphereGeometry(this.radius * 1.7, 64, 64);
    const hazeMat = new THREE.MeshBasicMaterial({
      color: 0xa78bfa,
      transparent: true,
      opacity: 0.06,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.haze = new THREE.Mesh(hazeGeo, hazeMat);
    this.group.add(this.haze);

    // ---- Orbit ring around planet ----
    const ringGeo = new THREE.RingGeometry(this.radius * 1.9, this.radius * 2.6, 128);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.ring = new THREE.Mesh(ringGeo, ringMat);
    this.ring.rotation.x = Math.PI / 2;
    this.group.add(this.ring);

    scene.add(this.group);
  }

  update(time, delta) {
    if (!this.group) return;
    this.time += delta;

    // Slow rotation
    this.group.rotation.y += 0.012 * delta * 60;
    this.group.rotation.z = Math.sin(this.time * 0.25) * 0.03;

    // Gentle float
    this.group.position.y = Math.sin(this.time * 0.6) * 0.15;

    // Pulse atmosphere + core
    const pulse = (Math.sin(this.time * 2.2) + 1) / 2;
    if (this.atmosphere) this.atmosphere.material.opacity = 0.3 + pulse * 0.4;
    if (this.haze) this.haze.material.opacity = 0.04 + pulse * 0.05;
    if (this.ring) this.ring.material.opacity = 0.1 + pulse * 0.08;
    if (this.coreLight) this.coreLight.intensity = 2 + pulse * 2;
  }

  dispose() {
    if (this.mesh) {
      this.mesh.geometry.dispose();
      this.mesh.material.dispose();
    }
    if (this.atmosphere) {
      this.atmosphere.geometry.dispose();
      this.atmosphere.material.dispose();
    }
    if (this.haze) {
      this.haze.geometry.dispose();
      this.haze.material.dispose();
    }
    if (this.ring) {
      this.ring.geometry.dispose();
      this.ring.material.dispose();
    }
  }
}
