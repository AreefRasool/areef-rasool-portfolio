/**
 * Starfield.js — GPU-driven starfield. Positions are static; twinkle and
 * colour shimmering happen in the vertex/fragment shaders (cheap + smooth).
 */
import * as THREE from 'three';

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (28.0 / max(-mv.z, 1.0));
    vColor = aColor;
    vTwinkle = 0.55 + 0.45 * sin(uTime * (0.5 + fract(aPhase) * 1.6) + aPhase);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float halo = smoothstep(0.5, 0.0, d);
    float core = smoothstep(0.16, 0.0, d);
    float alpha = (halo * halo * 0.65 + core * 0.7) * vTwinkle;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(vColor * (0.85 + vTwinkle * 0.7), alpha);
  }
`;

export class Starfield {
  constructor({ count = 3200, radius = 58 } = {}) {
    this.count = count;
    this.radius = radius;
    this.points = null;
    this.material = null;
  }

  onAdd(scene) {
    const positions = new Float32Array(this.count * 3);
    const colors = new Float32Array(this.count * 3);
    const sizes = new Float32Array(this.count);
    const phases = new Float32Array(this.count);

    const palette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#cfe8ff'),
      new THREE.Color('#7dd3fc'),
      new THREE.Color('#c4b5fd'),
      new THREE.Color('#fde68a'),
    ];

    for (let i = 0; i < this.count; i++) {
      // Uniform-ish distribution on a thick spherical shell
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const minR = this.radius * 0.42;
      const r = minR + Math.pow(Math.random(), 0.7) * (this.radius - minR);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const c = palette[Math.floor(Math.random() * palette.length)];
      const dim = 0.55 + Math.random() * 0.55;
      colors[i * 3] = c.r * dim;
      colors[i * 3 + 1] = c.g * dim;
      colors[i * 3 + 2] = c.b * dim;

      const big = Math.random() < 0.06;
      sizes[i] = big ? 4.2 + Math.random() * 3.2 : 0.8 + Math.random() * 2.0;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(geometry, this.material);
    this.points.frustumCulled = false;
    this.points.rotation.z = 0.3;
    scene.add(this.points);
  }

  update(time) {
    if (!this.points) return;
    this.material.uniforms.uTime.value = time;
    this.points.rotation.y = time * 0.006;
    this.points.rotation.x = Math.sin(time * 0.05) * 0.04;
  }

  dispose() {
    if (!this.points) return;
    this.points.geometry.dispose();
    this.material.dispose();
  }
}
