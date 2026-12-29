/**
 * AICore.js — the hero centerpiece.
 *
 * A procedurally animated "intelligent core":
 *  - a noise-displaced crystal orb shaded with a custom GLSL fresnel shader
 *  - a geodesic wireframe shell
 *  - a particle halo with GPU-animated sparks
 *  - tilted orbital rings carrying glowing satellites
 */
import * as THREE from 'three';

const noiseGLSL = /* glsl */ `
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
      i.z + vec4(0.0, i1.z, i2.z, 1.0)) +
      i.y + vec4(0.0, i1.y, i2.y, 1.0)) +
      i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }
`;

const coreVertex = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vNoise;
  ${noiseGLSL}

  void main() {
    vec3 n = normalize(position);
    float n1 = snoise(n * 1.35 + vec3(0.0, 0.0, uTime * 0.2));
    float n2 = snoise(n * 3.1 - vec3(uTime * 0.12, 0.0, 0.0));
    vec3 p = position + normal * (n1 * 0.15 + n2 * 0.045);
    vNoise = n1;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vView = normalize(-mv.xyz);
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mv;
  }
`;

const coreFragment = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vNoise;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vView);
    float fres = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.1);
    float lambert = clamp(dot(N, normalize(vec3(0.35, 0.8, 0.55))), 0.0, 1.0);
    float veins = smoothstep(0.5, 0.92, abs(sin(vNoise * 8.5 + uTime * 0.45)));
    float pulse = 0.85 + 0.15 * sin(uTime * 1.6);

    vec3 deep = vec3(0.008, 0.016, 0.05);
    vec3 base = mix(uColorA * 0.1, uColorB * 0.5, smoothstep(-0.5, 0.55, vNoise));
    base *= 0.22 + lambert * 0.8 * pulse;

    vec3 col = deep + base;
    col += uColorA * fres * 1.05;
    col += uColorB * fres * 0.5;
    col += uColorC * veins * (0.16 + fres * 0.38);
    col += vec3(1.0) * pow(fres, 4.5) * 0.16;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const auraVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const auraFragment = /* glsl */ `
  precision highp float;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float f = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vView)), 0.0, 1.0), 3.2);
    vec3 col = mix(uColorB, uColorA, 0.6 + 0.4 * sin(uTime * 0.8));
    gl_FragColor = vec4(col * f * 1.15, f * 0.5);
  }
`;

const haloVertex = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    float r = length(p.xz);
    p.y += sin(uTime * 0.65 + aPhase + r * 1.4) * 0.11;
    p.xz *= 1.0 + sin(uTime * 0.45 + aPhase) * 0.014;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (32.0 / max(-mv.z, 1.0));
    vColor = aColor;
    vAlpha = 0.3 + 0.7 * (0.5 + 0.5 * sin(uTime * 1.7 + aPhase * 3.0));
  }
`;

const haloFragment = /* glsl */ `
  precision highp float;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float glow = smoothstep(0.5, 0.0, d);
    glow = pow(glow, 2.2);
    if (glow < 0.01) discard;
    gl_FragColor = vec4(vColor * (1.1 + glow * 0.8), glow * vAlpha);
  }
`;

function makeGlowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.22, 'rgba(255,255,255,0.65)');
  g.addColorStop(0.55, 'rgba(255,255,255,0.18)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export class AICore {
  constructor() {
    this.root = new THREE.Group();
    this.inner = new THREE.Group();
    this.root.add(this.inner);

    this.basePos = new THREE.Vector3(2.5, 0, 0);
    this.baseScale = 1;

    this.colorA = new THREE.Color('#22d3ee');
    this.colorB = new THREE.Color('#8b5cf6');
    this.colorC = new THREE.Color('#f0abfc');

    this.coreMesh = null;
    this.aura = null;
    this.shell = null;
    this.shellInner = null;
    this.halo = null;
    this.haloMaterial = null;
    this.coreMaterial = null;
    this.rings = [];
    this.glowTexture = makeGlowTexture();
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  }

  onAdd(scene) {
    scene.add(this.root);
    this._buildCore();
    this._buildShell();
    this._buildHalo();
    this._buildRings();
  }

  _buildCore() {
    const geo = new THREE.IcosahedronGeometry(1.42, 24);
    this.coreMaterial = new THREE.ShaderMaterial({
      vertexShader: coreVertex,
      fragmentShader: coreFragment,
      uniforms: {
        uTime: { value: 0 },
        uColorA: { value: this.colorA },
        uColorB: { value: this.colorB },
        uColorC: { value: this.colorC },
      },
    });
    this.coreMesh = new THREE.Mesh(geo, this.coreMaterial);
    this.inner.add(this.coreMesh);

    // Soft fresnel aura hugging the orb
    const auraMat = new THREE.ShaderMaterial({
      vertexShader: auraVertex,
      fragmentShader: auraFragment,
      uniforms: {
        uColorA: { value: this.colorA },
        uColorB: { value: this.colorB },
        uTime: { value: 0 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.aura = new THREE.Mesh(new THREE.SphereGeometry(1.72, 64, 64), auraMat);
    this.inner.add(this.aura);
  }

  _buildShell() {
    const shellGeo = new THREE.IcosahedronGeometry(2.12, 1);
    const edges = new THREE.EdgesGeometry(shellGeo, 1);
    const shellMat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#67e8f9'),
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.shell = new THREE.LineSegments(edges, shellMat);
    this.inner.add(this.shell);

    // A second, fainter dodecahedral cage for depth
    const innerGeo = new THREE.IcosahedronGeometry(1.86, 0);
    const innerEdges = new THREE.EdgesGeometry(innerGeo, 1);
    const innerMat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#c4b5fd'),
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.shellInner = new THREE.LineSegments(innerEdges, innerMat);
    this.inner.add(this.shellInner);
  }

  _buildHalo() {
    const count = 1500;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const palette = [this.colorA, this.colorB, this.colorC, new THREE.Color('#ffffff')];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.95 + Math.pow(Math.random(), 1.5) * 2.15;
      const flatten = 0.3 + Math.random() * 1.05;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 2 * flatten;
      positions[i * 3 + 2] = Math.sin(angle) * radius;

      const c = palette[Math.floor(Math.random() * palette.length)];
      const boost = 0.8 + Math.random() * 0.7;
      colors[i * 3] = c.r * boost;
      colors[i * 3 + 1] = c.g * boost;
      colors[i * 3 + 2] = c.b * boost;

      sizes[i] = 0.75 + Math.pow(Math.random(), 2.0) * 2.6;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    this.haloMaterial = new THREE.ShaderMaterial({
      vertexShader: haloVertex,
      fragmentShader: haloFragment,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: this.pixelRatio },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.halo = new THREE.Points(geo, this.haloMaterial);
    this.halo.frustumCulled = false;
    this.inner.add(this.halo);
  }

  _buildRings() {
    const configs = [
      { radius: 2.42, tube: 0.018, color: this.colorA, opacity: 0.8, arc: Math.PI * 2, speed: 0.28, tilt: [1.15, 0.15, 0.32], orbColor: this.colorA, satAngle: 0.4 },
      { radius: 2.86, tube: 0.012, color: this.colorB, opacity: 0.72, arc: Math.PI * 1.45, speed: -0.22, tilt: [1.55, -0.35, -0.45], orbColor: this.colorC, satAngle: 2.2 },
      { radius: 3.32, tube: 0.011, color: this.colorA, opacity: 0.5, arc: Math.PI * 1.15, speed: 0.17, tilt: [0.72, 0.45, 0.18], orbColor: '#a5f3fc', satAngle: 4.1 },
      { radius: 2.6, tube: 0.009, color: this.colorB, opacity: 0.45, arc: Math.PI * 0.7, speed: -0.34, tilt: [1.95, 0.2, 0.75], orbColor: '#f0abfc', satAngle: 5.2 },
    ];

    configs.forEach((cfg) => {
      const tilt = new THREE.Group();
      tilt.rotation.set(...cfg.tilt);
      const spin = new THREE.Group();

      const ringMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(cfg.color).multiplyScalar(1.35),
        transparent: true,
        opacity: cfg.opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      });
      const torus = new THREE.Mesh(new THREE.TorusGeometry(cfg.radius, cfg.tube, 8, 220, cfg.arc), ringMat);
      spin.add(torus);

      // Bright leading dash on each ring
      const dashMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#ffffff'),
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      });
      const dash = new THREE.Mesh(new THREE.TorusGeometry(cfg.radius, cfg.tube * 1.9, 8, 30, 0.3), dashMat);
      dash.rotation.z = Math.min(cfg.arc * 0.72, Math.PI * 1.3);
      spin.add(dash);

      // Satellite orb
      const orbMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(cfg.orbColor).multiplyScalar(2.6),
        toneMapped: false,
      });
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 16), orbMat);
      orb.position.set(Math.cos(cfg.satAngle) * cfg.radius, Math.sin(cfg.satAngle) * cfg.radius, 0);

      const glowMat = new THREE.SpriteMaterial({
        map: this.glowTexture,
        color: new THREE.Color(cfg.orbColor),
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      });
      const glow = new THREE.Sprite(glowMat);
      glow.scale.setScalar(0.95);
      orb.add(glow);

      spin.add(orb);
      tilt.add(spin);
      this.inner.add(tilt);

      this.rings.push({ tilt, spin, orb, speed: cfg.speed, phase: cfg.satAngle });
    });
  }

  update(time, delta) {
    if (!this.root) return;
    const dt = delta;
    this.coreMaterial.uniforms.uTime.value = time;
    this.aura.material.uniforms.uTime.value = time;
    this.haloMaterial.uniforms.uTime.value = time;

    this.inner.rotation.y += dt * 0.16;
    this.coreMesh.rotation.y -= dt * 0.1;
    this.coreMesh.rotation.x = Math.sin(time * 0.35) * 0.12;

    this.shell.rotation.y -= dt * 0.07;
    this.shell.rotation.x += dt * 0.025;
    this.shellInner.rotation.y += dt * 0.09;
    this.shellInner.rotation.z -= dt * 0.04;

    this.halo.rotation.y -= dt * 0.045;

    this.rings.forEach((ring, i) => {
      ring.spin.rotation.z += dt * ring.speed;
      const pulse = 1 + Math.sin(time * 2.4 + i * 1.7) * 0.28;
      ring.orb.scale.setScalar(pulse);
    });
  }

  dispose() {
    this.root.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
    this.glowTexture.dispose();
  }
}
