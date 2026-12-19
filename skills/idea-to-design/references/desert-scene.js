// Working example for surfaces-and-colour.md: a desert camp in Three.js r186, everything made in code.
// Reuse the parts: noiseTexture, sandMaterial, groundHeight, the sky shader, tentParts, saduTexture, scatter.
// The 3D camp: dunes at dusk, a central fire, and tent pitches you can hover and pick.
// Everything is built in code (no downloaded models or photos).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const COLORS = {
  sand: new THREE.Color('#c4a184'),
  sandDeep: new THREE.Color('#8f6a52'),
  sandLight: new THREE.Color('#dcc2a6'),
  horizon: new THREE.Color('#ffb067'),
  mauve: new THREE.Color('#e0708a'),
  zenith: new THREE.Color('#27568f'),
  fog: new THREE.Color('#eda27c'),
  free: new THREE.Color('#d9a35a'),
  taken: new THREE.Color('#4a3a32'),
  selected: new THREE.Color('#ff5a2a'),
  hover: new THREE.Color('#ffe7b8'),
  padFree: new THREE.Color('#d8bfa2'),
  padTaken: new THREE.Color('#9a8270'),
  padSelected: new THREE.Color('#e7cdb0'),
  hair: new THREE.Color('#3b2f29'),
  canvas: new THREE.Color('#f3e4c8'),
  sadu: new THREE.Color('#9e2b25'),
};

/** Ground height in metres. The camp floor is flat, a soft berm lifts the west ridge, dunes rise beyond. */
export function groundHeight(x, z) {
  const r = Math.hypot(x, z);
  const duneMask = smooth(40, 84, r);
  const wob = Math.sin(z * 0.021 + 1.3) * 11 + Math.sin(z * 0.053 + x * 0.012) * 4.5;
  const dunes = ridge((x * 0.92 + z * 0.38 + wob) / 66) * (9 + 5 * Math.sin(z * 0.017 + 0.6))
    + ridge((x * 0.8 - z * 0.6 + wob * 0.7 + 20) / 31) * 2.3;
  const west = r > 0.001 ? Math.max(0, -x / r) : 0;
  const berm = 1.2 * Math.exp(-(((r - 24) / 6) ** 2)) * west;
  const floor = Math.sin(x * 0.21 + Math.sin(z * 0.17) * 1.4) * Math.sin(z * 0.19 + 0.7) * 0.16;
  return dunes * duneMask + berm + floor;
}

/** One dune profile: a slow climb to a crest at 72 %, then a short steep slip face. */
function ridge(v) {
  const t = v - Math.floor(v);
  return t < 0.72 ? smooth(0, 0.78, t) / smooth(0, 0.78, 0.72) : 1 - smooth(0.72, 1, t);
}

function smooth(a, b, v) {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

export function createCampScene(canvas, { plots, onHover, onPick, reducedMotion = false }) {
  const isSmall = Math.min(window.innerWidth, window.innerHeight) < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(COLORS.fog, 110, 420);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 1000);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.maxPolarAngle = 1.38;
  controls.minDistance = 8;
  controls.maxDistance = 150;
  controls.rotateSpeed = 0.6;

  // ---------- sky: a three-stop dusk gradient, warmer toward the west horizon ----------
  const sunDir = new THREE.Vector3(-0.8, 0.3, 0.52).normalize();
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(600, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      toneMapped: false,
      uniforms: {
        horizon: { value: COLORS.horizon },
        mauve: { value: COLORS.mauve },
        zenith: { value: COLORS.zenith },
        sunDir: { value: sunDir },
      },
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 horizon; uniform vec3 mauve; uniform vec3 zenith; uniform vec3 sunDir;
        varying vec3 vDir;
        ${NOISE}
        void main() {
          float h = vDir.y;
          vec3 c = mix(horizon, mauve, smoothstep(0.0, 0.16, h));
          c = mix(c, zenith, smoothstep(0.12, 0.6, h));
          float west = pow(max(dot(normalize(vec3(vDir.x, 0.0, vDir.z)), normalize(vec3(sunDir.x, 0.0, sunDir.z))), 0.0), 3.0);
          c += vec3(0.55, 0.22, 0.06) * west * (1.0 - smoothstep(0.0, 0.3, h)) * 0.6;
          float disc = max(dot(normalize(vDir), normalize(vec3(sunDir.x, 0.075, sunDir.z))), 0.0);
          c += vec3(1.0, 0.62, 0.25) * pow(disc, 26.0) * 0.5 + vec3(1.0, 0.9, 0.7) * smoothstep(0.99935, 0.9997, disc);
          vec2 q = vDir.xz / max(h + 0.12, 0.05);
          float cl = smoothstep(0.5, 0.82, fbm(q * vec2(0.55, 1.5) + 3.0)) * smoothstep(0.03, 0.14, h) * (1.0 - smoothstep(0.4, 0.75, h));
          c = mix(c, mix(vec3(0.62, 0.22, 0.34), vec3(1.0, 0.56, 0.36), west), cl * 0.62);
          if (h < 0.0) c = mix(c, horizon * 0.8, smoothstep(0.0, -0.1, h));
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
  scene.add(sky);

  // faint early stars, only high in the sky
  {
    const n = 700, pos = new Float32Array(n * 3);
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) {
      const th = rnd() * Math.PI * 2, y = 0.35 + rnd() * 0.65, rr = Math.sqrt(1 - y * y);
      pos.set([Math.cos(th) * rr * 550, y * 550, Math.sin(th) * rr * 550], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({
      color: 0xfff4e0, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.55, fog: false, depthWrite: false,
    })));
  }

  // ---------- light: one low sun, soft sky fill, the fire ----------
  // cool dusk sky fill against a warm low sun: warm lit faces, blue-violet shadows
  scene.add(new THREE.HemisphereLight(0x7f9fe0, 0xb5653a, 1.0));
  const sun = new THREE.DirectionalLight(0xffa45c, 4.6);
  sun.position.copy(sunDir).multiplyScalar(140);
  sun.castShadow = true;
  sun.shadow.mapSize.set(isSmall ? 1024 : 2048, isSmall ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 10, far: 320 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.04;
  sun.shadow.autoUpdate = false;
  sun.shadow.needsUpdate = true;
  scene.add(sun, sun.target);

  const fireLight = new THREE.PointLight(0xff7a2e, 90, 34, 1.8);
  fireLight.position.set(0, 1.4, 0);
  scene.add(fireLight);

  // ---------- ground: dense near the camp, with sand drawn in the shader ----------
  {
    const seg = isSmall ? 170 : 240;
    const g = new THREE.PlaneGeometry(2, 2, seg, seg);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    const spread = v => Math.sign(v) * Math.pow(Math.abs(v), 1.7) * 300;
    for (let i = 0; i < p.count; i++) {
      const x = spread(p.getX(i)), z = spread(p.getZ(i));
      p.setXYZ(i, x, groundHeight(x, z), z);
    }
    g.computeVertexNormals();
    g.computeBoundingSphere();
    const ground = new THREE.Mesh(g, sandMaterial());
    ground.receiveShadow = true;
    ground.castShadow = true;
    scene.add(ground);
    scatter(scene, isSmall);
  }

  // ---------- the fire and the majlis around it ----------
  const flames = [];
  {
    const stoneGeo = new THREE.DodecahedronGeometry(0.32, 0);
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x5a4a40, roughness: 0.9 });
    const stones = new THREE.InstancedMesh(stoneGeo, stoneMat, 12);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      e.set(i, i * 2, 0);
      m.compose(new THREE.Vector3(Math.cos(a) * 1.25, 0.18, Math.sin(a) * 1.25), q.setFromEuler(e), new THREE.Vector3(1, 0.7, 1));
      stones.setMatrixAt(i, m);
    }
    stones.castShadow = true;
    scene.add(stones);

    const flameMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { t: { value: 0 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform float t; varying vec2 vUv; ${NOISE}
        void main(){ vec2 p = vUv; float n = fbm(vec2(p.x * 4.0, p.y * 3.0 - t * 1.9));
          float w = (1.0 - p.y) * 0.42 * (0.55 + n); float d = abs(p.x - 0.5 + (n - 0.5) * 0.28 * p.y);
          float a = smoothstep(w, w * 0.25, d) * smoothstep(0.0, 0.08, p.y) * smoothstep(1.0, 0.45, p.y + (n - 0.5) * 0.5);
          vec3 c = mix(vec3(1.0, 0.25, 0.03), vec3(1.0, 0.82, 0.35), smoothstep(0.5, 0.0, d / max(w, 0.01) * 0.6 + p.y * 0.55));
          gl_FragColor = vec4(c * 1.5, a); }`,
    });
    for (const a of [0, Math.PI / 3, (2 * Math.PI) / 3]) {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.3).translate(0, 1.15, 0), flameMat);
      f.rotation.y = a;
      flames.push(f);
      scene.add(f);
    }

    // low majlis seating: rugs with a sadu stripe and cushions, facing the fire
    const rugGeo = new THREE.BoxGeometry(3.4, 0.06, 1.3);
    const rugMat = new THREE.MeshStandardMaterial({ map: saduTexture(), roughness: 0.95 });
    const cushGeo = new THREE.BoxGeometry(3.2, 0.45, 0.5);
    const cushMat = new THREE.MeshStandardMaterial({ map: saduTexture('#1f4f5c', '#e9d3a6', '#c2452d'), roughness: 0.95 });
    const rugs = new THREE.InstancedMesh(rugGeo, rugMat, 4);
    const cush = new THREE.InstancedMesh(cushGeo, cushMat, 4);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a + Math.PI / 2);
      m.compose(dir.clone().multiplyScalar(4.2).setY(0.04), q, new THREE.Vector3(1, 1, 1));
      rugs.setMatrixAt(i, m);
      m.compose(dir.clone().multiplyScalar(4.75).setY(0.26), q, new THREE.Vector3(1, 1, 1));
      cush.setMatrixAt(i, m);
    }
    rugs.receiveShadow = true;
    cush.castShadow = true;
    scene.add(rugs, cush);
  }

  // ---------- tents: cloth roof on poles, open front, lit and furnished inside ----------
  const tent = tentParts();

  const TENT_SCALE = {
    classic: new THREE.Vector3(1, 1, 1),
    family: new THREE.Vector3(1.32, 1.06, 1.15),
    royal: new THREE.Vector3(1.45, 1.18, 1.3), // stays clear of the lantern and of neighbours 6.5 m away
  };

  // ---------- pitches ----------
  const N = plots.length;
  const byId = new Map(plots.map((p, i) => [p.id, i]));
  const plotPos = plots.map(p => new THREE.Vector3(p.x, groundHeight(p.x, p.z), p.z));
  const faceFire = plots.map(p => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(-p.x, -p.z)));

  const padGeo = new THREE.CircleGeometry(2.7, 48).rotateX(-Math.PI / 2);
  const pads = new THREE.InstancedMesh(padGeo, new THREE.MeshStandardMaterial({
    roughness: 1, transparent: true, opacity: 0.16, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  }), N);
  pads.receiveShadow = true;

  const ringGeo = new THREE.RingGeometry(2.7, 2.79, 72).rotateX(-Math.PI / 2);
  const rings = new THREE.InstancedMesh(ringGeo, new THREE.MeshBasicMaterial({
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  }), N);

  const postGeo = new THREE.CylinderGeometry(0.05, 0.06, 1.5, 6).translate(0, 0.75, 0);
  const posts = new THREE.InstancedMesh(postGeo, new THREE.MeshStandardMaterial({ color: 0x3b2c22, roughness: 0.8 }), N);
  posts.castShadow = true;
  const lampGeo = new THREE.BoxGeometry(0.22, 0.3, 0.22).translate(0, 1.62, 0);
  const lamps = new THREE.InstancedMesh(lampGeo, new THREE.MeshBasicMaterial(), N);

  // low pick volume: tall ones let near pitches steal clicks from the ones behind them
  const proxyGeo = new THREE.CylinderGeometry(2.9, 2.9, 1.2, 16).translate(0, 0.6, 0);
  const proxies = new THREE.InstancedMesh(proxyGeo, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), N);

  const clothKinds = [['#3a2a26', '#c9a77c'], ['#6b3a2a', '#e6c79a'], ['#2f3f46', '#d9b98c']];
  const takenTents = clothKinds.map(k => tent.map(part => {
    const im = new THREE.InstancedMesh(part.geo, part.kind === 'roof' ? roofMaterial(...k) : part.mat, N);
    im.castShadow = part.shadow; im.receiveShadow = true;
    return im;
  }));

  const lampPos = [];
  const m4 = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1), zero = new THREE.Vector3(0, 0, 0), noRot = new THREE.Quaternion();
  for (let i = 0; i < N; i++) {
    const pos = plotPos[i];
    m4.compose(pos.clone().setY(pos.y + 0.03), noRot, one);
    pads.setMatrixAt(i, m4);
    rings.setMatrixAt(i, m4);
    proxies.setMatrixAt(i, m4);
    // lantern sits at the side of the pad, out of the way of the tent's door and the view
    const toFire = new THREE.Vector3(-pos.x, 0, -pos.z).normalize();
    const side = new THREE.Vector3(-toFire.z, 0, toFire.x);
    const lp = pos.clone().addScaledVector(side, 3.4).addScaledVector(toFire, 1.6);
    lp.y = groundHeight(lp.x, lp.z);
    lampPos.push(lp);
    m4.compose(lp, noRot, one);
    posts.setMatrixAt(i, m4);
    lamps.setMatrixAt(i, m4);
  }
  proxies.computeBoundingSphere();
  scene.add(pads, rings, posts, lamps, proxies, ...takenTents.flat());
  scene.add(lampGlow(plotPos));

  // the tent you are considering: pale canvas with a sadu band
  const preview = new THREE.Group();
  for (const part of tent) {
    const mesh = new THREE.Mesh(part.geo, part.kind === 'roof' ? roofMaterial('#e8d3ad', '#b5402c') : part.mat);
    mesh.castShadow = part.shadow; mesh.receiveShadow = true;
    preview.add(mesh);
  }
  const previewLight = new THREE.PointLight(0xffa452, 0, 9, 1.8);
  previewLight.position.set(0, 1.35, 0);
  preview.add(previewLight);
  preview.visible = false;
  scene.add(preview);

  // ---------- state ----------
  let states = new Array(N).fill('free');
  let hoverIndex = -1;
  let selectedIndex = -1;
  let previewTent = 'classic';

  function paint() {
    sun.shadow.needsUpdate = true;
    for (let i = 0; i < N; i++) {
      const st = i === selectedIndex ? 'selected' : states[i];
      const hov = i === hoverIndex && st !== 'selected';
      pads.setColorAt(i, st === 'taken' ? COLORS.padTaken : st === 'selected' ? COLORS.padSelected : COLORS.padFree);
      rings.setColorAt(i, hov ? COLORS.hover : COLORS[st]);
      lamps.setColorAt(i, st === 'taken' ? COLORS.taken : st === 'selected' ? COLORS.selected : COLORS.free);
      const lit = selectedIndex >= 0 && lampPos[i].distanceTo(plotPos[selectedIndex]) < 5.5 ? zero : one; // no post in front of the chosen tent
      m4.compose(lampPos[i], noRot, lit);
      posts.setMatrixAt(i, m4);
      lamps.setMatrixAt(i, m4);
      const s = hov ? 1.06 : 1;
      m4.compose(plotPos[i].clone().setY(plotPos[i].y + 0.03), noRot, new THREE.Vector3(s, 1, s));
      rings.setMatrixAt(i, m4);
      const showTaken = st === 'taken';
      takenTents.forEach((parts, k) => {
        const on = showTaken && i % clothKinds.length === k;
        m4.compose(plotPos[i], faceFire[i], on ? TENT_SCALE[i % 4 === 0 ? 'family' : 'classic'] : zero);
        for (const im of parts) im.setMatrixAt(i, m4);
      });
    }
    for (const im of [pads, rings, lamps]) im.instanceColor.needsUpdate = true;
    for (const im of [rings, posts, lamps, ...takenTents.flat()]) im.instanceMatrix.needsUpdate = true;
    for (const im of takenTents.flat()) im.computeBoundingSphere();

    if (selectedIndex >= 0 && states[selectedIndex] !== 'taken') {
      preview.visible = true;
      preview.position.copy(plotPos[selectedIndex]);
      preview.quaternion.copy(spotPose(selectedIndex).facing);
      previewLight.intensity = 14;
      preview.scale.copy(TENT_SCALE[previewTent]);
    } else {
      preview.visible = false;
      previewLight.intensity = 0;
    }
  }

  // ---------- camera paths ----------
  function overviewPose() {
    const aspect = camera.aspect;
    const k = aspect < 0.8 ? 1.75 : aspect < 1.2 ? 1.3 : 1;
    // from the east, looking west across the camp toward the sunset
    // low enough that the dunes and the dusk sky sit above the camp
    return {
      pos: new THREE.Vector3(40 * k, 19 * k, 17 * k),
      target: new THREE.Vector3(-6, 0, 0),
    };
  }

  function spotPose(i) {
    const p = plotPos[i], up = new THREE.Vector3(0, 1, 0);
    const base = new THREE.Vector3(sunDir.x, 0, sunDir.z).normalize();
    const out = new THREE.Vector3(p.x, 0, p.z).normalize();
    const tall = camera.aspect < 0.8;
    let best = null;
    // try a few directions and sides; keep the one with the fewest neighbours in front of the view
    for (const yaw of [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9]) for (const side of [1, -1]) {
      const dir = base.clone().applyAxisAngle(up, yaw);
      const right = new THREE.Vector3(-dir.z, 0, dir.x);
      const pos = p.clone().addScaledVector(dir, tall ? -14 : -11.5).addScaledVector(right, side * (tall ? 1.6 : 3.1));
      let cost = Math.abs(yaw) * 1.3 - dir.dot(out) * 0.8;
      for (let k = 0; k < N; k++) {
        if (k === i) continue;
        const to = plotPos[k].clone().sub(pos).setY(0), ahead = to.dot(dir), across = Math.abs(to.dot(right));
        const weight = states[k] === 'taken' ? 1 : 0.12;
        if (ahead > -2 && ahead < 30 && across < 4 + ahead * 0.35) cost += weight * (3.2 - ahead * 0.07);
      }
      if (!best || cost < best.cost) best = { cost, dir, right, side, pos };
    }
    const { dir, right, side, pos } = best;
    pos.y = groundHeight(pos.x, pos.z) + (tall ? 2.9 : 2.3);
    const target = p.clone().addScaledVector(dir, 9).addScaledVector(right, side * (tall ? 0.6 : 1.2));
    target.y = p.y + 1.5;
    const open = dir.clone().multiplyScalar(-0.8).addScaledVector(right, side * 0.75); // the open front turns toward the visitor
    return { pos, target, facing: new THREE.Quaternion().setFromAxisAngle(up, Math.atan2(open.x, open.z)) };
  }

  let flight = null;
  function flyTo({ pos, target }, duration = 1.7) {
    if (reducedMotion) {
      camera.position.copy(pos);
      controls.target.copy(target);
      controls.update();
      return;
    }
    const fromPos = camera.position.clone();
    const fromTarget = controls.target.clone();
    const lift = Math.min(18, fromPos.distanceTo(pos) * 0.25);
    const mid = fromPos.clone().lerp(pos, 0.5).add(new THREE.Vector3(0, lift, 0));
    flight = { t: 0, duration, fromPos, mid, pos: pos.clone(), fromTarget, target: target.clone() };
    controls.enabled = false;
  }

  function stepFlight(dt) {
    if (!flight) return;
    flight.t = Math.min(1, flight.t + dt / flight.duration);
    const k = easeInOut(flight.t), u = 1 - k;
    // quadratic Bezier through a lifted midpoint: rises, then settles
    camera.position.set(
      u * u * flight.fromPos.x + 2 * u * k * flight.mid.x + k * k * flight.pos.x,
      u * u * flight.fromPos.y + 2 * u * k * flight.mid.y + k * k * flight.pos.y,
      u * u * flight.fromPos.z + 2 * u * k * flight.mid.z + k * k * flight.pos.z,
    );
    controls.target.lerpVectors(flight.fromTarget, flight.target, k);
    if (flight.t >= 1) {
      flight = null;
      controls.enabled = true;
    }
  }

  let mode = 'map';
  function setControlLimits() {
    if (mode === 'map') {
      controls.minDistance = 18;
      controls.maxDistance = 150;
      controls.maxPolarAngle = 1.3;
    } else {
      controls.minDistance = 6;
      controls.maxDistance = 22;
      controls.maxPolarAngle = 1.45;
    }
  }

  // ---------- pointer ----------
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function pick(ev) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObject(proxies, false)[0];
    return hit ? hit.instanceId : -1;
  }

  let down = null;
  const onMove = ev => {
    if (ev.pointerType === 'touch' || flight) return; // no hover on touch; a tap selects
    const i = pick(ev);
    if (i !== hoverIndex) {
      hoverIndex = i;
      canvas.style.cursor = i >= 0 ? 'pointer' : 'grab';
      paint();
    }
    onHover?.(i >= 0 ? plots[i].id : null, { x: ev.clientX, y: ev.clientY });
  };
  const onDown = ev => { down = { x: ev.clientX, y: ev.clientY, t: performance.now() }; };
  const onUp = ev => {
    if (!down || flight) return;
    const moved = Math.hypot(ev.clientX - down.x, ev.clientY - down.y);
    const quick = performance.now() - down.t < 500;
    down = null;
    if (moved > 8 || !quick) return; // that was a drag to turn the camera
    const i = pick(ev);
    if (i >= 0) onPick?.(plots[i].id);
  };
  const onLeave = () => {
    if (hoverIndex !== -1) { hoverIndex = -1; paint(); }
    onHover?.(null);
  };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointerleave', onLeave);

  // ---------- size, loop, pause ----------
  // The side panel covers part of the canvas; shift the projection so the camp centres in the free part.
  let inset = { px: 0, side: 'right' };
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    if (inset.px > 0 && inset.px < w * 0.6) {
      camera.aspect = (w + inset.px) / h; // the frustum spans the full virtual width, or the image squashes
      camera.setViewOffset(w + inset.px, h, inset.side === 'right' ? inset.px : 0, 0, w, h);
    } else {
      camera.aspect = w / h;
      camera.clearViewOffset();
    }
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  let last = performance.now();
  let firstFrame = true;
  let onFirstFrame = null;
  function frame(now) {
    // capped so a long stall does not jump the camera, but loose enough that slow GPUs keep flights near 1.7 s
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    stepFlight(dt);
    controls.update();
    const time = now / 1000;
    const flick = reducedMotion ? 1 : 0.85 + Math.sin(time * 11) * 0.06 + Math.sin(time * 23.7) * 0.05 + Math.sin(time * 5.3) * 0.04;
    fireLight.intensity = 90 * flick;
    if (!reducedMotion) flames[0].material.uniforms.t.value = time;
    renderer.render(scene, camera);
    if (firstFrame) { firstFrame = false; onFirstFrame?.(); }
  }
  renderer.setAnimationLoop(frame);

  const onVis = () => {
    if (document.hidden) renderer.setAnimationLoop(null);
    else { last = performance.now(); renderer.setAnimationLoop(frame); }
  };
  document.addEventListener('visibilitychange', onVis);

  // first view: start far and high, then settle over the camp
  {
    const o = overviewPose();
    camera.position.copy(o.pos).multiplyScalar(2.4).setY(o.pos.y * 3);
    controls.target.copy(o.target);
    setControlLimits();
    paint();
    flyTo(o, 2.6);
  }

  return {
    setStates(map) {
      states = plots.map(p => map[p.id] ?? 'free');
      paint();
    },
    select(id) {
      selectedIndex = id == null ? -1 : byId.get(id) ?? -1;
      paint();
    },
    setPreviewTent(type) {
      previewTent = TENT_SCALE[type] ? type : 'classic';
      paint();
    },
    focusPlot(id) {
      const i = byId.get(id);
      if (i == null) return;
      mode = 'spot';
      setControlLimits();
      flyTo(spotPose(i));
    },
    overview() {
      mode = 'map';
      setControlLimits();
      flyTo(overviewPose(), 1.6);
    },
    /** Screen position (CSS px, relative to the canvas) of a pitch centre. Used by tests. */
    projectPlot(id) {
      const i = byId.get(id);
      if (i == null) return null;
      const v = plotPos[i].clone().project(camera);
      const r = canvas.getBoundingClientRect();
      return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height, pickedHere: pick({ clientX: r.left + ((v.x + 1) / 2) * r.width, clientY: r.top + ((1 - v.y) / 2) * r.height }) };
    },
    setInset(px, side) {
      if (px === inset.px && side === inset.side) return;
      inset = { px, side };
      resize();
    },
    onFirstFrame(cb) { if (firstFrame) onFirstFrame = cb; else cb(); },
    get mode() { return mode; },
    get moving() { return !!flight; },
    /** Internals for profiling with ?debug only. */
    get debug() { return { renderer, scene, camera, sun }; },
    dispose() {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointerleave', onLeave);
      controls.dispose();
      scene.traverse(o => { o.geometry?.dispose?.(); o.material?.dispose?.(); });
      renderer.dispose();
    },
  };
}


// ---------- shared noise ----------
const NOISE = /* glsl */ `
  float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }`;

/** Noise computed once and kept in a tiling texture (r: value noise, 64 cells; g: fbm, 32 cells), so the sand costs a few lookups per pixel. */
function noiseTexture() {
  const size = 512, data = new Uint16Array(size * size * 4), r = rng(4242);
  const lattice = n => Float32Array.from({ length: n * n }, () => r());
  const grids = [32, 64, 128, 256].map(n => [n, lattice(n)]), fine = [64, lattice(64)];
  const at = ([n, g], u, v) => {
    const x = u * n, y = v * n, x0 = Math.floor(x), y0 = Math.floor(y); let fx = x - x0, fy = y - y0;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = x0 % n, b = (x0 + 1) % n, c = (y0 % n) * n, d = ((y0 + 1) % n) * n;
    return (g[c + a] * (1 - fx) + g[c + b] * fx) * (1 - fy) + (g[d + a] * (1 - fx) + g[d + b] * fx) * fy;
  };
  for (let y = 0, k = 0; y < size; y++) for (let x = 0; x < size; x++, k += 4) {
    const u = x / size, v = y / size; let s = 0, w = 0.5;
    for (const g of grids) { s += w * at(g, u, v); w *= 0.5; }
    data[k] = THREE.DataUtils.toHalfFloat(at(fine, u, v)); data[k + 1] = THREE.DataUtils.toHalfFloat(s);
  }
  const tx = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.HalfFloatType);
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.minFilter = tx.magFilter = THREE.LinearFilter; tx.needsUpdate = true;
  return tx;
}

/** Sand: several colours of grain, wind ripples, trodden dents, and grain that only shows up close. */
function sandMaterial() {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.93, metalness: 0 });
  const c = hex => ({ value: new THREE.Color(hex) }), tNoise = { value: noiseTexture() };
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { tNoise, cOchre: c('#d08a48'), cApricot: c('#eab27a'), cPale: c('#f6d7a8'), cRed: c('#b4532c'), cCool: c('#8a5a58') });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; uniform sampler2D tNoise; uniform vec3 cOchre, cApricot, cPale, cRed, cCool;
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p){ return texture2D(tNoise, p / 64.0).r; }
      float fb(vec2 p){ return texture2D(tNoise, p / 32.0).g; }
      float crest(float ph){ float s = 0.5 + 0.5 * sin(ph + 0.45 * sin(ph)); return s * s * (1.6 - 0.6 * s); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec2 sp = vW.xz; float rad = length(sp);
      float nMid = fb(sp * 0.22), n3 = vn(sp * 2.6), n2 = fb(sp * 0.13 + 31.0);
      float pa = dot(sp, vec2(0.86, 0.5)) * 10.5 + nMid * 13.0 + vn(sp * 1.1) * 1.3;
      float pb = dot(sp, vec2(0.95, 0.3)) * 2.1 + fb(sp * 0.07 + 4.0) * 12.0;
      float fa = 1.0 - smoothstep(0.9, 2.6, fwidth(pa)), fbb = 1.0 - smoothstep(0.9, 2.6, fwidth(pb));
      float fg = 1.0 - smoothstep(0.012, 0.05, length(fwidth(sp)));
      float ca = crest(pa), cb = crest(pb);
      float tr = (1.0 - smoothstep(26.0, 40.0, rad)) * smoothstep(0.35, 0.65, fb(sp * 0.16 + 9.0));
      vec3 sand = mix(cOchre, cApricot, smoothstep(0.28, 0.68, fb(sp * 0.035) + (n3 - 0.5) * 0.12));
      sand = mix(sand, cRed, smoothstep(0.52, 0.76, n2) * 0.5);
      sand = mix(sand, cPale, smoothstep(1.5, 11.0, vW.y) * 0.55);
      sand = mix(sand, cPale, ca * 0.34 * fa + cb * 0.26 * fbb);
      sand = mix(sand, cCool, (1.0 - ca) * 0.24 * fa + (1.0 - cb) * 0.18 * fbb + tr * 0.2);
      sand *= mix(0.42, 1.0, smoothstep(1.0, 3.1, rad + (n3 - 0.5)));
      sand *= 1.0 + (h21(floor(sp * 170.0)) - 0.5) * 0.34 * fg + (vn(sp * 14.0) - 0.5) * 0.14 * fa;
      diffuseColor.rgb *= sand;
      float sandH = ca * 0.034 * fa * (1.0 - tr * 0.85) * smoothstep(0.08, 0.48, n2) + cb * 0.11 * fbb * (1.0 - tr * 0.6);
      if (tr * fa > 0.01) {
        vec2 q = sp * 1.9, i = floor(q), f = fract(q) - 0.5, o = vec2(h21(i), h21(i + 7.7)) - 0.5;
        float size = 0.2 + 0.2 * h21(i + 11.0), an = h21(i + 5.1) * 6.28; vec2 d = mat2(cos(an), -sin(an), sin(an), cos(an)) * (f - o * 0.6);
        sandH -= tr * step(0.52, h21(i + 3.3)) * 0.034 * fa * smoothstep(size, size * 0.2, length(d * vec2(1.0, 1.7)));
      }
      sandH += (vn(sp * 38.0) * 0.006 + vn(sp * 90.0) * 0.003) * fg;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
        float det = dot(sx, r1) * faceDirection; vec3 g = sign(det) * (dFdx(sandH) * r1 + dFdy(sandH) * r2) * 1.25;
        normal = normalize(abs(det) * normal - g); }`);
  };
  return mat;
}

function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

/** Stones and dry grass, so the ground has scale and a second colour. */
function scatter(scene, small) {
  const r = rng(91), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
  const place = (min, max) => { const a = r() * Math.PI * 2, d = min + (max - min) * Math.sqrt(r()); v.set(Math.cos(a) * d, 0, Math.sin(a) * d); v.y = groundHeight(v.x, v.z); };
  const stones = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.22, 1), new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), small ? 130 : 260);
  const tones = ['#8d7263', '#b08a6c', '#6f5b58', '#c7a07a'].map(h => new THREE.Color(h));
  for (let i = 0; i < stones.count; i++) {
    place(8, 85); e.set(r() * 3, r() * 6, r() * 3); const k = 0.25 + r() * r() * 1.9;
    m.compose(v, q.setFromEuler(e), s.set(k, k * 0.65, k * (0.7 + r() * 0.6))); stones.setMatrixAt(i, m); stones.setColorAt(i, tones[(r() * 4) | 0]);
  }
  const pos = [], blades = 34, b = rng(5);
  for (let i = 0; i < blades; i++) {
    const a = b() * 6.283, lean = 0.12 + b() * 0.5, h = 0.4 + b() * 0.65, w = 0.013, cx = Math.cos(a), cz = Math.sin(a), x = cx * 0.1 * b(), z = cz * 0.1 * b();
    pos.push(x - cz * w, 0, z + cx * w, x + cz * w, 0, z - cx * w, x + cx * lean, h, z + cz * lean);
  }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); tg.computeVertexNormals();
  const tufts = new THREE.InstancedMesh(tg, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.9 }), small ? 220 : 460);
  const greens = ['#8f9a4e', '#b59a52', '#6f8148', '#c9ae68'].map(h => new THREE.Color(h));
  for (let i = 0; i < tufts.count; i++) {
    place(27, 100); e.set(0, r() * 6.28, 0); const k = 0.6 + r() * 1.3;
    m.compose(v, q.setFromEuler(e), s.set(k, k, k)); tufts.setMatrixAt(i, m); tufts.setColorAt(i, greens[(r() * 4) | 0]);
  }
  stones.castShadow = tufts.castShadow = true; stones.receiveShadow = true;
  scene.add(stones, tufts);
}

/** Woven band: rows of diamonds and triangles, drawn once on a canvas. */
function saduTexture(base = '#9e2b25', light = '#f0dcb4', dark = '#241a1a') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 512, 128);
  for (const [y, h, col] of [[0, 10, dark], [14, 4, light], [110, 4, light], [118, 10, dark]]) { x.fillStyle = col; x.fillRect(0, y, 512, h); }
  for (let i = 0; i < 8; i++) {
    const cx = i * 64 + 32;
    for (const [r, col] of [[34, light], [24, dark], [14, base], [6, light]]) { x.fillStyle = col; x.beginPath(); x.moveTo(cx, 64 - r); x.lineTo(cx + r * 0.85, 64); x.lineTo(cx, 64 + r); x.lineTo(cx - r * 0.85, 64); x.fill(); }
  }
  for (let i = 0; i < 512; i += 2) { x.fillStyle = `rgba(0,0,0,${0.04 + (i % 4) * 0.02})`; x.fillRect(i, 0, 1, 128); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.anisotropy = 8; return tx;
}

/** Hand-woven roof cloth: long strips of uneven width with visible thread. */
function roofMaterial(main, stripe) {
  const c = document.createElement('canvas'), b = document.createElement('canvas'); c.width = c.height = b.width = b.height = 512;
  const x = c.getContext('2d'), y = b.getContext('2d'), r = rng(main.charCodeAt(1) * 977 + 3);
  x.fillStyle = main; x.fillRect(0, 0, 512, 512); y.fillStyle = '#808080'; y.fillRect(0, 0, 512, 512);
  for (let v = 0; v < 512;) { const w = 22 + r() * 46; x.globalAlpha = 0.16 + r() * 0.2; x.fillStyle = r() > 0.5 ? '#000' : stripe; x.fillRect(0, v, 512, w); x.globalAlpha = 1; if (r() > 0.45) { x.fillStyle = stripe; x.fillRect(0, v, 512, 4 + r() * 9); } y.fillStyle = '#303030'; y.fillRect(0, v, 512, 3); v += w; }
  for (let i = 0; i < 15000; i++) { const a = r() * 512, d = r() * 512; x.fillStyle = r() > 0.5 ? 'rgba(255,240,215,.10)' : 'rgba(0,0,0,.14)'; x.fillRect(a, d, 5 + r() * 12, 1); y.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.25)' : 'rgba(0,0,0,.25)'; y.fillRect(a, d, 5, 1); }
  const map = new THREE.CanvasTexture(c), bump = new THREE.CanvasTexture(b); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  for (const tx of [map, bump]) { tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(1.4, 1); }
  return new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 1.4, roughness: 0.95, side: THREE.DoubleSide });
}

function merge(list) {
  const out = { position: [], normal: [], uv: [] };
  for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0; for (const k in out) { const a = g.attributes[k].array; for (let i = 0; i < a.length; i++) out[k].push(a[i]); } }
  const g = new THREE.BufferGeometry(); for (const k in out) g.setAttribute(k, new THREE.Float32BufferAttribute(out[k], k === 'uv' ? 2 : 3)); return g;
}

function tentParts() {
  const L = 4.6, D = 3.4, nu = 36, nv = 20;
  // height of the cloth: low at the back, highest over the middle poles, raised open front, sagging between poles
  const H = (u, v) => {
    const prof = v < 0.5 ? 0.75 + 1.4 * Math.sin((v / 0.5) * Math.PI / 2) : 2.15 - 0.55 * Math.pow((v - 0.5) / 0.5, 1.4);
    const sag = Math.pow(Math.sin(u * Math.PI * 2), 2) * 0.2 + Math.pow(Math.sin(v * Math.PI * 2), 2) * 0.07;
    return prof - sag - Math.pow(Math.abs(u - 0.5) * 2, 4) * 0.42;
  };
  const roof = new THREE.PlaneGeometry(1, 1, nu, nv); const rp = roof.attributes.position;
  for (let i = 0; i < rp.count; i++) { const u = rp.getX(i) + 0.5, v = 0.5 - rp.getY(i); rp.setXYZ(i, (u - 0.5) * L, H(u, v), (v - 0.5) * D); }
  roof.computeVertexNormals();
  const wall = (pt, n) => { const g = new THREE.PlaneGeometry(1, 1, n, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const s = p.getX(i) + 0.5, k = p.getY(i) + 0.5; const [x, y, z, ox, oz] = pt(s); const f = Math.sin(s * 46) * 0.035 * (1 - k); p.setXYZ(i, x + ox * f, -0.06 + (y + 0.05) * k, z + oz * f); } g.computeVertexNormals(); return g; };
  const walls = merge([
    wall(s => [(s - 0.5) * L, H(s, 0), -D / 2, 0, 1], 60),
    wall(s => [-L / 2, H(0, 1 - s), (0.5 - s) * D, 1, 0], 40),
    wall(s => [L / 2, H(1, s), (s - 0.5) * D, 1, 0], 40),
  ]);
  const rod = (a, b, r) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length(), 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); const m = a.clone().add(b).multiplyScalar(0.5); return g.translate(m.x, m.y, m.z); };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const poles = [], ropes = [];
  for (const u of [0.02, 0.5, 0.98]) { const x = (u - 0.5) * L; poles.push(rod(V(x, 0, D / 2 - 0.04), V(x, H(u, 1) + 0.12, D / 2 - 0.04), 0.045)); if (u === 0.5) poles.push(rod(V(x, 0, 0), V(x, H(u, 0.5), 0), 0.05)); ropes.push(rod(V(x, H(u, 1), D / 2), V(x * 1.12, 0, D / 2 + 1.5), 0.013)); ropes.push(rod(V(x, H(u, 0), -D / 2), V(x * 1.12, 0, -D / 2 - 1.1), 0.013)); poles.push(rod(V(x * 1.12, -0.05, D / 2 + 1.5), V(x * 1.14, 0.24, D / 2 + 1.56), 0.03)); }
  for (const s of [-1, 1]) for (const z of [-0.8, 0.8]) ropes.push(rod(V(s * L / 2, H(s < 0 ? 0 : 1, z / D + 0.5), z), V(s * (L / 2 + 1.1), 0, z * 1.25), 0.013));
  const rug = new THREE.BoxGeometry(L - 0.5, 0.05, D - 0.4).translate(0, 0.05, 0.05);
  const soft = (w, h, d, x, y, z, ry = 0) => { const g = new THREE.SphereGeometry(0.5, 14, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const f = k => Math.sign(k) * Math.pow(Math.abs(k) * 2, 0.45) / 2; p.setXYZ(i, f(p.getX(i)) * w, f(p.getY(i)) * h, f(p.getZ(i)) * d); } g.computeVertexNormals(); return g.rotateY(ry).translate(x, y, z); };
  const seats = merge([soft(L - 0.8, 0.28, 0.75, 0, 0.2, -D / 2 + 0.6), soft(0.75, 0.28, 1.5, -L / 2 + 0.6, 0.2, 0.3), soft(0.75, 0.28, 1.5, L / 2 - 0.6, 0.2, 0.3)]);
  const pillows = merge([-1.5, -0.75, 0, 0.75, 1.5].map((x, i) => soft(0.55, 0.42, 0.2, x, 0.5, -D / 2 + 0.34, (i - 2) * 0.06)));
  const lamp = merge([new THREE.SphereGeometry(0.11, 12, 10).translate(0, 1.25, 0.1), new THREE.SphereGeometry(0.08, 10, 8).translate(1.3, 0.2, 0.9)]);
  const band = saduTexture(), band2 = saduTexture('#1f4f5c', '#e9d3a6', '#c2452d');
  const wallTex = saduTexture('#a5502f', '#f0d7a6', '#3a2320'); wallTex.repeat.set(1.2, 1);
  const std = o => new THREE.MeshStandardMaterial({ roughness: 0.95, side: THREE.DoubleSide, ...o });
  return [
    { kind: 'roof', geo: roof, shadow: true },
    { kind: 'wall', geo: walls, mat: std({ map: wallTex, emissive: 0xff8a3a, emissiveMap: wallTex, emissiveIntensity: 0.34 }), shadow: true },
    { kind: 'wood', geo: merge(poles), mat: std({ color: 0x7a5233 }), shadow: true },
    { kind: 'rope', geo: merge(ropes), mat: std({ color: 0xd8c29a }), shadow: false },
    { kind: 'rug', geo: rug, mat: std({ map: band, emissive: 0xff8a3a, emissiveMap: band, emissiveIntensity: 0.22 }), shadow: false },
    { kind: 'seats', geo: seats, mat: std({ color: 0xead2a8, emissive: 0x7a3a12, emissiveIntensity: 0.35 }), shadow: false },
    { kind: 'pillows', geo: pillows, mat: std({ map: band2, emissive: 0xff9a4a, emissiveMap: band2, emissiveIntensity: 0.25 }), shadow: false },
    { kind: 'lamp', geo: lamp, mat: new THREE.MeshBasicMaterial({ color: 0xffd79a }), shadow: false },
  ];
}

/** A soft glow around each lantern, in one draw call. */
function lampGlow(plotPos) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,205,130,.9)'); g.addColorStop(0.25, 'rgba(255,150,60,.35)'); g.addColorStop(1, 'rgba(255,120,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const pos = [];
  for (const p of plotPos) { const f = new THREE.Vector3(-p.x, 0, -p.z).normalize(), s = new THREE.Vector3(-f.z, 0, f.x), l = p.clone().addScaledVector(s, 3.4).addScaledVector(f, 1.6); pos.push(l.x, groundHeight(l.x, l.z) + 1.77, l.z); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  return new THREE.Points(geo, new THREE.PointsMaterial({ map: tx, size: 2.1, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
}
