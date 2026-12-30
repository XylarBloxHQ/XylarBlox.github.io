import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { TOP, BOTTOM, X, OUTLINE, TILT } from './logo.js';
import { SCENES, VERT, COMPOSITE } from './scenes.js';
import { drawTree } from './tree.js';

const UNIT = 3 / 1240;      // the mark is about 3 units wide
const DEPTH = 0.5;
const FOV = 30;
const HOLE = [620, 618];    // centre of the square opening, in logo pixels
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a, b, t) => a + (b - a) * t;

function shapeOf(path) {
  const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${path}"/></svg>`);
  return SVGLoader.createShapes(paths[0])[0];
}
function place(geometry) {
  geometry.translate(-HOLE[0], -HOLE[1], 0);
  geometry.scale(UNIT, -UNIT, 1);
  // mirroring flipped the winding, so turn the faces back round
  const index = geometry.index?.array;
  if (index) for (let i = 0; i < index.length; i += 3) [index[i], index[i + 1]] = [index[i + 1], index[i]];
  else
    for (const name of Object.keys(geometry.attributes)) {
      const { array, itemSize } = geometry.attributes[name];
      for (let i = 0; i < array.length; i += itemSize * 3)
        for (let k = 0; k < itemSize; k++) [array[i + k], array[i + itemSize + k]] = [array[i + itemSize + k], array[i + k]];
    }
  geometry.computeVertexNormals();
  return geometry;
}

function studioLight(renderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0x8d8d8d);
  const panel = (w, h, x, y, z, power) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  panel(5, 5, -5, 6, 5, 5);
  panel(1.2, 9, 7, 1, 3, 4);
  panel(9, 3, 0, -7, 2, 0.12);
  panel(3, 8, -8, -1, -1, 0.15);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(room, 0.03).texture;
  pmrem.dispose();
  return env;
}

function shadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  const shape = new Path2D(OUTLINE);
  // shadowBlur ignores transforms, so draw off-canvas and let only the shadow land
  for (const [blur, alpha] of [[110, 0.42], [44, 0.34], [14, 0.26]]) {
    g.save();
    g.shadowColor = `rgba(0,0,0,${alpha})`;
    g.shadowBlur = blur;
    g.shadowOffsetX = 2000;
    g.translate(-2000 + 116, 116);
    g.scale(280 / 1240, 280 / 1240);
    g.fill(shape);
    g.restore();
  }
  return new THREE.CanvasTexture(c);
}

export class Stage {
  constructor(canvas, { still = false } = {}) {
    this.still = still;
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.autoClear = false;
    this.quality = 1;
    this.mouse = new THREE.Vector2();
    this.aim = new THREE.Vector2();
    this.progress = 0;
    this.time = 40;
    this.mix = 1;

    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.01, 60);
    this.scene = new THREE.Scene();
    this.flat = new THREE.Camera();
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.quad.frustumCulled = false;

    const target = () => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
    this.targets = [target(), target()];
    this.materials = {};
    this.composite = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: COMPOSITE, transparent: true, premultipliedAlpha: true,
      depthTest: false, depthWrite: false, toneMapped: false,
      uniforms: { uA: { value: null }, uB: { value: null }, uRes: { value: new THREE.Vector2() }, uMix: { value: 1 }, uAlpha: { value: 1 } },
    });
    this.portalMaterial = this.composite.clone();
    this.portalMaterial.uniforms = this.composite.uniforms;
    this.portalMaterial.vertexShader = 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
    this.portalMaterial.transparent = false;
    this.portalMaterial.depthTest = this.portalMaterial.depthWrite = true;

    this.build();
    this.now = this.before = 'horizon';
    this.resize();
  }

  build() {
    const { scene } = this;
    scene.environment = studioLight(this.renderer);
    const key = new THREE.DirectionalLight(0xffffff, 1.0);
    key.position.set(-3, 4, 5);
    scene.add(key);
    // A close lamp gives the flat faces a falloff from one corner to the other
    const lamp = new THREE.PointLight(0xffffff, 13, 0, 1.7);
    lamp.position.set(-1.5, 2.6, 2.6);
    scene.add(lamp);

    const body = new THREE.MeshPhysicalMaterial({ color: 0xf7f7f7, roughness: 0.36, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.18, envMapIntensity: 0.62 });
    this.block = new THREE.Group();
    scene.add(this.block);
    const extrude = (path, hole) => {
      const shape = shapeOf(path);
      if (hole) shape.holes.push(shapeOf(hole));
      const g = new THREE.ExtrudeGeometry(shape, {
        depth: DEPTH - 0.05, curveSegments: 28, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 9, bevelOffset: -9, bevelSegments: 5,
      });
      const bevelled = place(g.index ? g.toNonIndexed() : g);
      return new THREE.Mesh(smoothed(bevelled), body);
    };
    this.top = extrude(TOP, X);
    this.bottom = extrude(BOTTOM);
    this.top.position.z = this.bottom.position.z = -DEPTH / 2;
    this.block.add(this.top, this.bottom);

    this.portal = new THREE.Mesh(place(new THREE.ShapeGeometry(shapeOf(OUTLINE), 28)), this.portalMaterial);
    this.portal.scale.setScalar(0.985);
    this.portal.position.z = -DEPTH / 2 - 0.012;
    this.block.add(this.portal);

    const size = (3 * 512) / 280;
    this.shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(size, size),
      new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, toneMapped: false }),
    );
    scene.add(this.shadow);
  }

  material(name) {
    if (this.materials[name]) return this.materials[name];
    let tree = null;
    if (name === 'sakura') {
      tree = new THREE.CanvasTexture(drawTree());
      tree.premultiplyAlpha = true;
      tree.anisotropy = 4;
    }
    return (this.materials[name] = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: SCENES[name].frag, depthTest: false, depthWrite: false, toneMapped: false,
      uniforms: {
        uRes: { value: new THREE.Vector2() }, uCss: { value: new THREE.Vector2(this.w, this.h) },
        uTime: { value: 0 }, uMouse: { value: this.mouse }, uTree: { value: tree },
      },
    }));
  }

  setTheme(name) {
    if (name === this.now) return;
    this.before = this.now;
    this.now = name;
    this.targets.reverse();
    this.mix = this.still ? 1 : 0;
  }

  resize() {
    const el = this.renderer.domElement;
    this.w = el.clientWidth || innerWidth;
    this.h = el.clientHeight || innerHeight;
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.w, this.h, false);
    this.composite.uniforms.uRes.value.set(this.w * this.dpr, this.h * this.dpr);
    this.camera.aspect = this.w / this.h;
    this.camera.updateProjectionMatrix();
  }

  paint(name, target) {
    const m = this.material(name);
    const scale = Math.min(this.dpr, 1.5) * SCENES[name].scale * this.quality;
    const w = Math.max(2, Math.round(this.w * scale)), h = Math.max(2, Math.round(this.h * scale));
    if (target.width !== w || target.height !== h) target.setSize(w, h);
    m.uniforms.uRes.value.set(w, h);
    m.uniforms.uCss.value.set(this.w, this.h);
    m.uniforms.uTime.value = this.time;
    this.quad.material = m;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.quad, this.flat);
  }

  // progress: 0 = mark on the wall, 1 = through the opening and inside the theme
  render(dt) {
    const { renderer, camera, block } = this;
    if (!this.still) {
      this.time += dt;
      this.mouse.lerp(this.aim, 1 - Math.exp(-dt * 5));
      this.pace(dt);
    }
    if (this.mix < 1) this.mix = Math.min(1, this.mix + dt / 1.15);

    if (this.mix < 1) this.paint(this.before, this.targets[0]);
    this.paint(this.now, this.targets[1]);
    const u = this.composite.uniforms;
    u.uA.value = this.targets[0].texture;
    u.uB.value = this.targets[1].texture;
    u.uMix.value = this.mix < 1 ? ease(this.mix) : 1;

    renderer.setRenderTarget(null);
    renderer.clear();
    const p = this.progress;
    const through = this.still ? 0 : p;

    const wide = this.w / this.h;
    const near = DEPTH / 2;
    // Resting place on the wall, as fractions of the viewport
    const phone = wide < 0.8;
    const start = phone ? Math.max(14.2, 7.3 / wide) : 8.1 * Math.max(1, 1.5 / wide);
    const halfH = Math.tan((FOV * Math.PI) / 360) * start, halfW = halfH * wide;
    const rest = phone ? [0.05 * halfW, -0.13 * halfH] : [Math.min(0.4, 0.2 + wide * 0.1) * halfW, 0.13 * halfH];

    const turn = ease(clamp(through / 0.62)), fly = clamp((through - 0.12) / 0.88);
    const z = lerp(start, 0.0, 1 - Math.pow(1 - fly, 2.1) * (1 - fly * 0.15));
    const pan = ease(clamp(through / 0.6));
    camera.position.set(lerp(-rest[0], 0, pan), lerp(-rest[1], 0, pan), z);
    const bob = this.still ? 0 : Math.sin(this.time * 0.6) * 0.03;
    block.rotation.set(
      lerp(0.2 - this.mouse.y * 0.16 + bob, 0, turn),
      lerp(-0.46 + this.mouse.x * 0.24, 0, turn),
      lerp(0, TILT, turn),
    );
    const part = ease(clamp((through - 0.1) / 0.6)) * 0.34;
    const nx = Math.sin(TILT), ny = Math.cos(TILT);
    this.top.position.set(nx * part, ny * part, -DEPTH / 2);
    this.bottom.position.set(-nx * part, -ny * part, -DEPTH / 2);
    this.shadow.position.set(0.34, -0.5, -1.15);
    this.shadow.rotation.z = block.rotation.z;
    this.shadow.material.opacity = 1 - clamp(through * 1.6);

    const inside = z <= near || through >= 1;
    if (!inside) {
      u.uAlpha.value = 1;
      renderer.render(this.scene, camera);
    }
    const cover = this.still ? clamp((p - 0.25) / 0.5) : inside ? 1 : 0;
    if (cover > 0) {
      u.uAlpha.value = cover;
      this.quad.material = this.composite;
      renderer.render(this.quad, this.flat);
    }
    this.inside = cover > 0.5;
  }

  // Drops the scene resolution on slow graphics instead of dropping frames.
  pace(dt) {
    this.average = lerp(this.average ?? 0.016, Math.min(dt, 0.1), 0.05);
    this.wait = (this.wait ?? 0) + dt;
    if (this.wait > 1.2 && this.average > 0.024 && this.quality > 0.4) {
      this.quality = Math.max(0.4, this.quality * 0.8);
      this.wait = 0;
    }
  }
}

// Averages normals across nearly flat neighbours so curves look round and edges stay crisp.
function smoothed(geometry, limit = Math.cos(0.7)) {
  const p = geometry.attributes.position, n = geometry.attributes.normal, faces = new Map();
  const key = (i) => `${Math.round(p.getX(i) * 2e3)},${Math.round(p.getY(i) * 2e3)},${Math.round(p.getZ(i) * 2e3)}`;
  const area = new Float32Array(p.count);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a);
    area[i] = area[i + 1] = area[i + 2] = b.cross(c).length();
  }
  for (let i = 0; i < p.count; i++) {
    const k = key(i);
    faces.has(k) ? faces.get(k).push(i) : faces.set(k, [i]);
  }
  const out = new Float32Array(p.count * 3);
  for (const group of faces.values())
    for (const i of group) {
      let x = 0, y = 0, z = 0;
      for (const j of group)
        if (n.getX(i) * n.getX(j) + n.getY(i) * n.getY(j) + n.getZ(i) * n.getZ(j) > limit) {
          x += n.getX(j) * area[j]; y += n.getY(j) * area[j]; z += n.getZ(j) * area[j];
        }
      const l = Math.hypot(x, y, z) || 1;
      out.set([x / l, y / l, z / l], i * 3);
    }
  geometry.setAttribute('normal', new THREE.BufferAttribute(out, 3));
  return geometry;
}
