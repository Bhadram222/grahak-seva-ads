import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
function add(parent, geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
function grp(parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }
// tapered limb pointing down -y from the group origin
function limb(parent, len, r1, r2, mat) {
  const m = add(parent, new THREE.CylinderGeometry(r1, r2, len, 20), mat, 0, -len / 2, 0);
  add(parent, new THREE.SphereGeometry(r1, 20, 14), mat, 0, 0, 0);
  return m;
}

export function makeMan(tex, opt = {}) {
  const o = { shirt: 0xffc61a, shirtD: 0xe8ad00, pants: 0x27344f, skin: 0xb5764c, helmet: true, logos: true, moustache: true, female: false, saree: 0xd6285a, pallu: 0xffbe28, glasses: false, ...opt };
  const SKIN = std(o.skin, { roughness: 0.55 });
  const SHIRT = std(o.shirt, { roughness: 0.75 });
  const SHIRT_D = std(o.shirtD, { roughness: 0.75 });
  const JEANS = std(o.pants, { roughness: 0.85 });
  const SHOE = std(0x2b1d14, { roughness: 0.5 });
  const SOLE = std(0xdedede);
  const HAIR = std(0x15100c, { roughness: 0.9 });
  const BLACK = std(0x0d0d0d, { roughness: 0.3 });
  const WHITE = std(0xffffff, { roughness: 0.2 });
  const LIP = std(0x8a4535);

  const man = new THREE.Group();
  const J = {};
  // ---- hips / pelvis ----
  J.hips = grp(man, 0, 0.96, 0);
  const pelvis = add(J.hips, new THREE.SphereGeometry(0.16, 24, 16), JEANS, 0, 0, 0); pelvis.scale.set(1.05, 0.65, 0.75);
  add(J.hips, new THREE.CylinderGeometry(0.162, 0.162, 0.05, 24), std(0x3a2a1c), 0, 0.07, 0).scale.z = 0.74; // belt
  // ---- spine / torso ----
  J.spine = grp(J.hips, 0, 0.07, 0);
  const torso = grp(J.spine, 0, 0, 0); torso.scale.z = 0.66;
  const prof = [[0.165, 0], [0.172, 0.08], [0.19, 0.2], [0.205, 0.32], [0.205, 0.42], [0.185, 0.5], [0.12, 0.55], [0.06, 0.565]].map(p => new THREE.Vector2(p[0], p[1]));
  add(torso, new THREE.LatheGeometry(prof, 36), SHIRT, 0, 0, 0);
  // hem line
  add(torso, new THREE.TorusGeometry(0.158, 0.008, 6, 36), SHIRT_D, 0, 0.01, 0).rotation.x = Math.PI / 2;
  // collar
  const col = add(torso, new THREE.TorusGeometry(0.075, 0.014, 8, 30), SHIRT_D, 0, 0.535, 0); col.rotation.x = Math.PI / 2;
  // back logo (full logo), curved patch on the back
  const back = new THREE.Mesh(new THREE.CylinderGeometry(0.208, 0.208, 0.25, 32, 1, true, Math.PI - 0.62, 1.24),
    new THREE.MeshStandardMaterial({ map: tex.logo, roughness: 0.8 }));
  back.position.y = 0.29; if (o.logos) torso.add(back);
  // small chest logo
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.209, 0.209, 0.07, 16, 1, true, 0.25, 0.36),
    new THREE.MeshStandardMaterial({ map: tex.jv, roughness: 0.8 }));
  chest.position.y = 0.38; if (o.logos) torso.add(chest);
  // ---- neck / head ----
  J.neck = grp(J.spine, 0, 0.55, 0);
  add(J.neck, new THREE.CylinderGeometry(0.056, 0.062, 0.08, 16), SKIN, 0, 0.02, 0);
  J.head = grp(J.neck, 0, 0.035, 0.008); J.head.scale.setScalar(1.13);
  const skull = add(J.head, new THREE.SphereGeometry(0.112, 32, 24), SKIN, 0, 0.11, 0); skull.scale.set(0.93, 1.08, 1.0);
  const jaw = add(J.head, new THREE.SphereGeometry(0.085, 24, 16), SKIN, 0, 0.065, 0.008); jaw.scale.set(0.98, 0.8, 0.86);
  // hair
  const hair = add(J.head, new THREE.SphereGeometry(0.118, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.48), HAIR, 0, 0.13, -0.008); hair.scale.set(0.95, 1.05, 1.03);
  add(J.head, new THREE.SphereGeometry(0.06, 16, 12), HAIR, 0.0, 0.215, 0.05).scale.set(1.6, 0.45, 0.9); // fringe
  for (const s of [-1, 1]) add(J.head, new THREE.BoxGeometry(0.012, 0.045, 0.03), HAIR, s * 0.103, 0.1, 0.0); // sideburns
  // ears
  for (const s of [-1, 1]) add(J.head, new THREE.SphereGeometry(0.026, 12, 10), SKIN, s * 0.104, 0.105, -0.005).scale.set(0.45, 1.0, 0.8);
  // eyes
  for (const s of [-1, 1]) {
    const e = add(J.head, new THREE.SphereGeometry(0.019, 16, 12), WHITE, s * 0.038, 0.122, 0.092); e.scale.set(1.15, 0.85, 0.6);
    add(J.head, new THREE.SphereGeometry(0.011, 12, 10), std(0x2a1608, { roughness: 0.2 }), s * 0.034, 0.122, 0.101).scale.set(1, 1, 0.5);
    add(J.head, new THREE.SphereGeometry(0.005, 8, 6), BLACK, s * 0.033, 0.122, 0.106);
    add(J.head, new THREE.SphereGeometry(0.0025, 6, 4), WHITE, s * 0.035, 0.126, 0.107);
    const brow = add(J.head, new THREE.BoxGeometry(0.038, 0.008, 0.01), HAIR, s * 0.039, 0.152, 0.096); brow.rotation.z = s * -0.12;
  }
  // nose
  const nose = add(J.head, new THREE.SphereGeometry(0.016, 14, 10), SKIN, 0, 0.09, 0.103); nose.scale.set(1.0, 1.0, 1.0);
  add(J.head, new THREE.ConeGeometry(0.014, 0.04, 10), SKIN, 0, 0.105, 0.1).rotation.x = -0.35;
  // moustache + smile
  const mo = add(o.moustache ? J.head : new THREE.Group(), new THREE.TorusGeometry(0.03, 0.007, 8, 20, Math.PI), HAIR, 0, 0.062, 0.101); mo.scale.set(1.2, 0.28, 1);
  const smile = add(J.head, new THREE.TorusGeometry(0.024, 0.0045, 8, 20, Math.PI), LIP, 0, 0.046, 0.097); smile.rotation.z = Math.PI; smile.scale.set(1.1, 0.6, 1);
  J.mouth = smile;
  // ---- arms ----
  J.arm = {};
  for (const s of [-1, 1]) {
    const sh = grp(J.spine, s * 0.215, 0.475, 0);
    add(sh, new THREE.SphereGeometry(0.065, 20, 14), SHIRT, 0, 0, 0);
    const sleeve = add(sh, new THREE.CylinderGeometry(0.066, 0.06, 0.15, 20), SHIRT, 0, -0.07, 0);
    add(sh, new THREE.TorusGeometry(0.06, 0.006, 6, 20), SHIRT_D, 0, -0.145, 0).rotation.x = Math.PI / 2;
    add(sh, new THREE.CylinderGeometry(0.052, 0.046, 0.16, 16), SKIN, 0, -0.2, 0);
    const el = grp(sh, 0, -0.28, 0);
    limb(el, 0.24, 0.046, 0.036, SKIN);
    const hand = grp(el, 0, -0.25, 0);
    const palm = add(hand, new RoundedBoxGeometry(0.07, 0.09, 0.035, 2, 0.014), SKIN, 0, -0.035, 0.0);
    const thumb = add(hand, new THREE.CapsuleGeometry(0.011, 0.03, 4, 8), SKIN, -s * 0.03, -0.03, 0.015); thumb.rotation.z = s * 0.6;
    for (let f = 0; f < 4; f++) add(hand, new THREE.CapsuleGeometry(0.0085, 0.035, 4, 8), SKIN, (f - 1.5) * 0.014, -0.09, 0.004);
    // watch on left wrist
    if (s === -1) add(el, new THREE.TorusGeometry(0.034, 0.008, 8, 20), BLACK, 0, -0.22, 0).rotation.x = Math.PI / 2;
    J.arm[s] = { sh, el, hand };
  }
  // ---- legs ----
  J.leg = {};
  for (const s of [-1, 1]) {
    const th = grp(J.hips, s * 0.085, -0.02, 0);
    limb(th, 0.44, 0.088, 0.068, JEANS);
    const kn = grp(th, 0, -0.45, 0);
    limb(kn, 0.42, 0.066, 0.05, JEANS);
    const ft = grp(kn, 0, -0.44, 0);
    add(ft, new RoundedBoxGeometry(0.095, 0.075, 0.24, 3, 0.03), SHOE, 0, -0.01, 0.055);
    add(ft, new RoundedBoxGeometry(0.1, 0.022, 0.25, 2, 0.008), SOLE, 0, -0.05, 0.055);
    add(ft, new THREE.BoxGeometry(0.06, 0.005, 0.08), WHITE, 0, 0.03, 0.09); // laces
    J.leg[s] = { th, kn, ft };
  }
  // ---- helmet (open face) ----
  const helmet = grp(o.helmet ? J.head : new THREE.Group(), 0, 0.135, -0.008);
  const shell = add(helmet, new THREE.SphereGeometry(0.135, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.45), std(0xffffff, { roughness: 0.25, metalness: 0.1 }), 0, 0.0, 0);
  shell.scale.set(0.98, 1.05, 1.08);
  const band = add(helmet, new THREE.SphereGeometry(0.137, 32, 6, 0, Math.PI * 2, Math.PI * 0.3, Math.PI * 0.07), std(0x007a00, { roughness: 0.3 }), 0, 0, 0); band.scale.set(0.98, 1.05, 1.08);
  const peak = add(helmet, new THREE.SphereGeometry(0.1, 20, 8, -0.9, 1.8, Math.PI * 0.42, Math.PI * 0.08), std(0x111111, { roughness: 0.3 }), 0, 0.0, 0.05); peak.scale.set(1.25, 1, 1.25);
  for (const s of [-1, 1]) add(helmet, new THREE.BoxGeometry(0.008, 0.1, 0.012), BLACK, s * 0.1, -0.075, -0.01); // straps
  const hl = new THREE.Mesh(new THREE.CircleGeometry(0.035, 24), new THREE.MeshStandardMaterial({ map: tex.jv })); hl.position.set(0.131, 0.05, -0.02); hl.rotation.y = Math.PI / 2; helmet.add(hl);
  J.helmet = helmet;
  if (o.female) {
    // saree skirt hides legs, bun + bindi + bangles
    const sk = add(J.hips, new THREE.CylinderGeometry(0.17, 0.27, 0.98, 28), std(o.saree, { roughness: 0.7 }), 0, -0.48, 0); sk.scale.z = 0.8;
    add(J.hips, new THREE.TorusGeometry(0.27, 0.015, 6, 28), std(o.pallu), 0, -0.95, 0).rotation.x = Math.PI / 2;
    const pal = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.62, 0.02), std(o.pallu, { roughness: 0.7 }));
    pal.position.set(0.05, 0.3, 0.135); pal.rotation.z = 0.62; torso.add(pal);
    const pal2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.02), std(o.pallu, { roughness: 0.7 }));
    pal2.position.set(0.14, 0.25, -0.13); pal2.rotation.z = -0.2; torso.add(pal2);
    add(J.head, new THREE.SphereGeometry(0.06, 16, 12), HAIR, 0, 0.11, -0.12);
    add(J.head, new THREE.SphereGeometry(0.12, 24, 16, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.4), HAIR, 0, 0.12, -0.02).scale.set(0.98, 1.05, 1.02);
    add(J.head, new THREE.SphereGeometry(0.007, 8, 6), std(0xcc0000), 0, 0.168, 0.104);
    for (const s of [-1, 1]) add(J.arm[s].el, new THREE.TorusGeometry(0.04, 0.008, 6, 16), std(0xd4a017, { metalness: 0.8, roughness: 0.3 }), 0, -0.2, 0).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) J.leg[s].th.visible = false;
  }
  if (o.glasses) {
    for (const s of [-1, 1]) add(J.head, new THREE.TorusGeometry(0.024, 0.004, 6, 16), BLACK, s * 0.038, 0.123, 0.108);
    add(J.head, new THREE.BoxGeometry(0.03, 0.004, 0.004), BLACK, 0, 0.126, 0.11);
  }
  man.userData.J = J;
  return man;
}

// poses: angles in radians
export function poseStand(man, t = 0) {
  const J = man.userData.J;
  J.hips.position.set(0, 0.96, 0); J.hips.rotation.set(0, 0, 0);
  J.spine.rotation.set(0.0, 0, 0); J.neck.rotation.set(0.04 * Math.sin(t), 0, 0); J.head.rotation.set(0, 0.1 * Math.sin(t * 0.7), 0);
  for (const s of [-1, 1]) {
    J.arm[s].sh.rotation.set(0.05, 0, s * 0.12); J.arm[s].el.rotation.set(-0.15, 0, 0); J.arm[s].hand.rotation.set(0, 0, 0);
    J.leg[s].th.rotation.set(0, 0, s * 0.03); J.leg[s].kn.rotation.set(0, 0, 0); J.leg[s].ft.rotation.set(0, 0, 0);
  }
}
export function poseWave(man, t = 0) {
  poseStand(man, t);
  const J = man.userData.J;
  J.arm[1].sh.rotation.set(0, 0, 2.5); J.arm[1].el.rotation.set(0, 0, 0.35 + 0.35 * Math.sin(t * 6));
}
export function poseRide(man, t = 0) {
  const J = man.userData.J;
  J.hips.position.set(0, 0, 0); J.hips.rotation.set(0, 0, 0);
  J.spine.rotation.set(0.32, 0, 0);
  J.neck.rotation.set(-0.22, 0, 0); J.head.rotation.set(0, 0.06 * Math.sin(t * 0.8), 0);
  for (const s of [-1, 1]) {
    J.arm[s].sh.rotation.set(-1.05, 0, s * 0.28);
    J.arm[s].el.rotation.set(-0.5, 0, 0);
    J.arm[s].hand.rotation.set(0.3, 0, 0);
    J.leg[s].th.rotation.set(-1.42, 0, s * 0.12);
    J.leg[s].kn.rotation.set(1.62, 0, 0);
    J.leg[s].ft.rotation.set(-0.15, 0, 0);
  }
}

export function makeBike(tex) {
  const bike = new THREE.Group();
  const PAINT = std(0x0b6e16, { roughness: 0.25, metalness: 0.2 });
  const BLACK = std(0x141414, { roughness: 0.5 });
  const RUBBER = std(0x1a1a1a, { roughness: 0.9 });
  const CHROME = std(0xdddddd, { roughness: 0.15, metalness: 0.9 });
  const GREY = std(0x6c6c6c, { roughness: 0.4, metalness: 0.5 });
  const R = 0.31, WB = 1.28; // wheel radius, wheelbase
  const wheels = [];
  for (const z of [-WB / 2, WB / 2]) {
    const w = grp(bike, 0, R, z);
    const tire = add(w, new THREE.TorusGeometry(R - 0.045, 0.048, 14, 40), RUBBER); tire.rotation.y = Math.PI / 2;
    const rim = add(w, new THREE.TorusGeometry(R - 0.09, 0.012, 8, 40), CHROME); rim.rotation.y = Math.PI / 2;
    const hub = add(w, new THREE.CylinderGeometry(0.05, 0.05, 0.09, 16), GREY); hub.rotation.z = Math.PI / 2;
    for (let i = 0; i < 18; i++) {
      const sp = add(w, new THREE.CylinderGeometry(0.0035, 0.0035, R - 0.1, 4), CHROME);
      const a = i / 18 * Math.PI * 2; sp.position.set((i % 2 ? 0.02 : -0.02), Math.cos(a) * (R - 0.1) / 2, Math.sin(a) * (R - 0.1) / 2); sp.rotation.x = a;
    }
    if (z < 0) { const disc = add(w, new THREE.CylinderGeometry(0.1, 0.1, 0.01, 24), GREY, -0.05, 0, 0); disc.rotation.z = Math.PI / 2; }
    wheels.push(w);
  }
  bike.userData.wheels = wheels;
  // mudguards
  const fg = add(bike, new THREE.TorusGeometry(R + 0.02, 0.05, 8, 24, Math.PI * 0.75), PAINT, 0, R, WB / 2); fg.rotation.set(0, Math.PI / 2, Math.PI * 0.3); fg.scale.z = 1.4;
  const rg = add(bike, new THREE.TorusGeometry(R + 0.02, 0.05, 8, 24, Math.PI * 0.6), BLACK, 0, R, -WB / 2); rg.rotation.set(0, Math.PI / 2, Math.PI * 0.5); rg.scale.z = 1.4;
  // front fork + steering
  const steer = grp(bike, 0, R, WB / 2);
  for (const s of [-1, 1]) {
    const f = add(steer, new THREE.CylinderGeometry(0.018, 0.018, 0.62, 10), CHROME, s * 0.065, 0.3, -0.1); f.rotation.x = -0.32;
  }
  const headPos = new THREE.Vector3(0, 0.6, -0.2);
  add(steer, new THREE.CylinderGeometry(0.02, 0.02, 0.62, 10), BLACK, 0, 0.7, -0.26).rotation.z = Math.PI / 2; // handlebar
  for (const s of [-1, 1]) {
    add(steer, new THREE.CylinderGeometry(0.024, 0.024, 0.11, 12), RUBBER, s * 0.29, 0.7, -0.26).rotation.z = Math.PI / 2;
    const ms = add(steer, new THREE.CylinderGeometry(0.006, 0.006, 0.2, 6), CHROME, s * 0.2, 0.8, -0.27); ms.rotation.z = s * -0.3;
    add(steer, new THREE.CylinderGeometry(0.04, 0.04, 0.012, 16), BLACK, s * 0.23, 0.9, -0.27).rotation.x = Math.PI / 2;
  }
  // headlight
  const hlg = grp(steer, 0, 0.56, -0.06);
  add(hlg, new THREE.CylinderGeometry(0.085, 0.07, 0.1, 24), BLACK).rotation.x = Math.PI / 2;
  add(hlg, new THREE.TorusGeometry(0.083, 0.01, 8, 24), CHROME, 0, 0, 0.05);
  add(hlg, new THREE.CircleGeometry(0.076, 24), new THREE.MeshStandardMaterial({ color: 0xfffbe0, emissive: 0xfff4c0, emissiveIntensity: 0.8 }), 0, 0, 0.052);
  add(hlg, new RoundedBoxGeometry(0.2, 0.08, 0.05, 2, 0.02), BLACK, 0, 0.1, -0.03); // speedo
  // frame
  const tube = (a, b, r, mat) => {
    const d = new THREE.Vector3().subVectors(b, a); const m = add(bike, new THREE.CylinderGeometry(r, r, d.length(), 10), mat);
    m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); return m;
  };
  const head = new THREE.Vector3(0, R + 0.6, WB / 2 - 0.2);
  tube(head, new THREE.Vector3(0, 0.38, 0.05), 0.03, BLACK);
  tube(head, new THREE.Vector3(0, 0.68, -0.2), 0.025, BLACK);
  for (const s of [-1, 1]) {
    tube(new THREE.Vector3(s * 0.07, 0.68, -0.25), new THREE.Vector3(s * 0.07, R, -WB / 2), 0.018, BLACK);
    tube(new THREE.Vector3(s * 0.07, 0.38, -0.12), new THREE.Vector3(s * 0.07, R, -WB / 2), 0.02, BLACK);
    const shock = tube(new THREE.Vector3(s * 0.09, 0.75, -0.42), new THREE.Vector3(s * 0.09, R + 0.03, -WB / 2 + 0.05), 0.022, std(0xcc2020, { roughness: 0.4 }));
  }
  // fuel tank
  const tank = add(bike, new THREE.SphereGeometry(0.2, 28, 20), PAINT, 0, 0.8, 0.22); tank.scale.set(0.75, 0.62, 1.25);
  const tankLogo = new THREE.Mesh(new THREE.CircleGeometry(0.06, 24), new THREE.MeshStandardMaterial({ map: tex.jv, roughness: 0.3 }));
  tankLogo.position.set(0.148, 0.81, 0.22); tankLogo.rotation.y = Math.PI / 2; bike.add(tankLogo);
  const tl2 = tankLogo.clone(); tl2.position.x = -0.148; tl2.rotation.y = -Math.PI / 2; bike.add(tl2);
  add(bike, new THREE.CylinderGeometry(0.035, 0.035, 0.02, 16), CHROME, 0, 0.925, 0.27);
  // seat
  const seat = add(bike, new RoundedBoxGeometry(0.24, 0.08, 0.6, 3, 0.04), std(0x101010, { roughness: 0.7 }), 0, 0.77, -0.25); seat.rotation.x = 0.04;
  // side panel
  for (const s of [-1, 1]) add(bike, new RoundedBoxGeometry(0.02, 0.15, 0.24, 2, 0.008), PAINT, s * 0.1, 0.6, -0.22);
  // engine
  const eng = add(bike, new RoundedBoxGeometry(0.22, 0.24, 0.32, 3, 0.04), GREY, 0, 0.36, 0.05);
  for (let i = 0; i < 5; i++) add(bike, new THREE.BoxGeometry(0.23, 0.012, 0.18), std(0x9a9a9a, { metalness: 0.6, roughness: 0.3 }), 0, 0.44 + i * 0.025, 0.13);
  add(bike, new THREE.CylinderGeometry(0.1, 0.1, 0.05, 24), CHROME, -0.12, 0.33, 0.04).rotation.z = Math.PI / 2;
  // exhaust
  tube(new THREE.Vector3(0.06, 0.35, 0.2), new THREE.Vector3(0.12, 0.22, 0.0), 0.022, CHROME);
  tube(new THREE.Vector3(0.12, 0.22, 0.0), new THREE.Vector3(0.14, 0.26, -0.5), 0.022, CHROME);
  const muf = add(bike, new THREE.CylinderGeometry(0.045, 0.035, 0.38, 16), CHROME, 0.15, 0.3, -0.62); muf.rotation.x = Math.PI / 2 - 0.15;
  // chain guard
  add(bike, new RoundedBoxGeometry(0.02, 0.07, 0.6, 2, 0.01), BLACK, -0.07, R + 0.02, -0.35);
  // foot pegs
  for (const s of [-1, 1]) add(bike, new THREE.CylinderGeometry(0.012, 0.012, 0.1, 8), BLACK, s * 0.15, 0.3, 0.0).rotation.z = Math.PI / 2;
  // tail light + number plate
  add(bike, new RoundedBoxGeometry(0.12, 0.05, 0.05, 2, 0.015), std(0xff2020, { emissive: 0x880000 }), 0, 0.74, -0.6);
  add(bike, new THREE.BoxGeometry(0.2, 0.09, 0.01), std(0xffffff), 0, 0.62, -0.72).rotation.x = -0.2;
  // carrier + delivery box
  add(bike, new THREE.BoxGeometry(0.34, 0.02, 0.34), BLACK, 0, 0.84, -0.66);
  const boxMats = [
    new THREE.MeshStandardMaterial({ map: tex.logo, roughness: 0.5 }), new THREE.MeshStandardMaterial({ map: tex.logo, roughness: 0.5 }),
    std(0x007000, { roughness: 0.4 }), std(0x007000, { roughness: 0.4 }),
    new THREE.MeshStandardMaterial({ map: tex.logo, roughness: 0.5 }), new THREE.MeshStandardMaterial({ map: tex.logo, roughness: 0.5 })];
  const box = add(bike, new RoundedBoxGeometry(0.44, 0.44, 0.44, 3, 0.03), boxMats, 0, 1.075, -0.68);
  bike.userData.box = box;
  bike.userData.seat = new THREE.Vector3(0, 0.83, -0.18);
  return bike;
}

// rider sitting on bike
export function makeRiderOnBike(tex) {
  const g = new THREE.Group();
  const bike = makeBike(tex); g.add(bike);
  const man = makeMan(tex); g.add(man);
  man.position.set(0, 0.86, -0.2);
  poseRide(man);
  g.userData = { bike, man };
  return g;
}

export function poseWalk(man, ph, carry = false) {
  poseStand(man, ph);
  const J = man.userData.J, a = Math.sin(ph), b = Math.cos(ph);
  J.hips.position.y = 0.96 + 0.02 * Math.abs(b);
  for (const s of [-1, 1]) {
    J.leg[s].th.rotation.x = -0.45 * a * s;
    J.leg[s].kn.rotation.x = 0.55 * Math.max(0, s * a) + 0.1;
    J.leg[s].ft.rotation.x = -0.1;
    J.arm[s].sh.rotation.x = 0.4 * a * s;
  }
  if (carry) { J.arm[1].sh.rotation.set(-0.35, 0, 0.15); J.arm[1].el.rotation.set(-0.9, 0, 0); }
}
export function poseHold(man, side = 1, fwd = 0.9, el = 0.7) {
  const J = man.userData.J; J.arm[side].sh.rotation.set(-fwd, 0, side * 0.12); J.arm[side].el.rotation.set(-el, 0, 0);
}
