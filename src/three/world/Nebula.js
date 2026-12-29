/**
 * Nebula.js — full-sphere procedural nebula shader that gives the scene
 * cinematic depth. Painted on the inside of a large sphere using fbm noise.
 */
import * as THREE from 'three';

const vertexShader = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform vec3 uBase;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec3 vDir;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0.0, 0.0, 0.0)), hash(i + vec3(1.0, 0.0, 0.0)), f.x),
          mix(hash(i + vec3(0.0, 1.0, 0.0)), hash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
      mix(mix(hash(i + vec3(0.0, 0.0, 1.0)), hash(i + vec3(1.0, 0.0, 1.0)), f.x),
          mix(hash(i + vec3(0.0, 1.0, 1.0)), hash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float value = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 5; i++) {
      value += amp * noise(p);
      p = p * 2.03 + vec3(11.7, 3.1, 7.3);
      amp *= 0.5;
    }
    return value;
  }

  void main() {
    vec3 dir = normalize(vDir);
    vec3 p = dir * 2.1 + vec3(0.0, uTime * 0.012, uTime * 0.006);
    float n1 = fbm(p);
    float n2 = fbm(p * 1.9 + vec3(4.1, 1.3, 2.7));
    float n3 = fbm(dir * 4.2 - vec3(uTime * 0.01));

    vec3 col = uBase;
    col += uColorA * smoothstep(0.42, 0.86, n1) * 0.5;
    col += uColorB * smoothstep(0.5, 0.9, n2) * 0.34;
    col += vec3(0.16, 0.42, 0.72) * pow(smoothstep(0.58, 1.0, n3), 3.0) * 0.38;

    // subtle vignette toward screen edges
    float v = smoothstep(0.25, 1.15, length(dir.xy * vec2(0.8, 1.0)));
    col *= 1.0 - v * 0.38;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export class Nebula {
  constructor() {
    this.mesh = null;
    this.material = null;
  }

  onAdd(scene) {
    const geometry = new THREE.SphereGeometry(75, 48, 48);
    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uBase: { value: new THREE.Color('#03040c') },
        uColorA: { value: new THREE.Color('#0e3b66') },
        uColorB: { value: new THREE.Color('#3b1a78') },
      },
      side: THREE.BackSide,
      depthWrite: false,
    });
    this.mesh = new THREE.Mesh(geometry, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -10;
    scene.add(this.mesh);
  }

  update(time) {
    if (!this.material) return;
    this.material.uniforms.uTime.value = time;
    this.mesh.rotation.y = time * 0.008;
  }

  dispose() {
    if (!this.mesh) return;
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}
