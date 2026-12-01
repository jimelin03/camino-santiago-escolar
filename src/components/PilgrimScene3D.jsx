import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  RotateCcw,
  Sparkles,
  Compass,
  Backpack,
  Eye,
  Sun,
  Sunset,
  Clock,
  Award,
  Footprints,
} from 'lucide-react';
import { getBiomeForKm, TOTAL_KM } from '../data/milestones';
import { formatNum } from '../utils/format';

const BIOME_BADGE_COLORS = {
  madrid_sierra: '#1F5E43',
  castilla: '#B47616',
  leon_montana: '#4B6478',
  galicia_meta: '#1A6B4A',
};

const SUNSET_OVERRIDE = {
  sky: new THREE.Color('#F2A679'),
  fog: new THREE.Color('#FBD2AE'),
  sunColor: new THREE.Color('#FFBA70'),
  cloudColor: new THREE.Color('#FFE4CA'),
};
const MORNING_CLOUD = new THREE.Color('#FFFFFF');

// Soft, warm storybook biome palettes (zero harsh cold greys)
const BIOME_PALETTES = {
  madrid_sierra: {
    sky: new THREE.Color('#9ED8F6'),
    fog: new THREE.Color('#DDF1FC'),
    ground: new THREE.Color('#77B963'),
    path: new THREE.Color('#E3D2B4'),
    hillFar: new THREE.Color('#86B8C9'),
    hillNear: new THREE.Color('#5CA156'),
    foliage1: new THREE.Color('#35844A'),
    foliage2: new THREE.Color('#56A85C'),
    sunColor: new THREE.Color('#FFF6D9'),
  },
  castilla: {
    sky: new THREE.Color('#8ED0F8'),
    fog: new THREE.Color('#FAF0CC'),
    ground: new THREE.Color('#E6C76E'),
    path: new THREE.Color('#D6AE72'),
    hillFar: new THREE.Color('#DBB96E'),
    hillNear: new THREE.Color('#CFA24E'),
    foliage1: new THREE.Color('#7DA143'),
    foliage2: new THREE.Color('#A6BE54'),
    sunColor: new THREE.Color('#FFECA8'),
  },
  leon_montana: {
    sky: new THREE.Color('#9EC7E8'),
    fog: new THREE.Color('#E1EBF4'),
    ground: new THREE.Color('#7FA069'),
    path: new THREE.Color('#C4B8A8'),
    hillFar: new THREE.Color('#7D95B0'),
    hillNear: new THREE.Color('#6F8E67'),
    foliage1: new THREE.Color('#3D7D59'),
    foliage2: new THREE.Color('#64965C'),
    sunColor: new THREE.Color('#FFF3DB'),
  },
  galicia_meta: {
    sky: new THREE.Color('#91D4EC'),
    fog: new THREE.Color('#DCF4E8'),
    ground: new THREE.Color('#52A864'),
    path: new THREE.Color('#D9CBB0'),
    hillFar: new THREE.Color('#4B9478'),
    hillNear: new THREE.Color('#3A8A58'),
    foliage1: new THREE.Color('#257A48'),
    foliage2: new THREE.Color('#45A362'),
    sunColor: new THREE.Color('#FFF7DC'),
  },
};

/**
 * Creates a smooth 4-step cartoon storybook DataTexture gradientMap for MeshToonMaterial.
 */
function createSmoothToonGradient() {
  const data = new Uint8Array([
    138, 138, 138, 255,
    188, 188, 188, 255,
    228, 228, 228, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(data, 4, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function makeToonMat(color, gradientMap, extra = {}) {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap,
    ...extra,
  });
}

/**
 * Crisp white ribbed Concha de Vieira (scallop shell) inspired by the cartoon reference.
 */
function createScallopShell(gradientMap, scale = 1) {
  const g = new THREE.Group();
  const whiteMat = makeToonMat('#FFFDF7', gradientMap);
  const ribMat = makeToonMat('#3B2A20', gradientMap);

  // Fan of 7 smooth rounded shell lobes
  for (let i = -3; i <= 3; i++) {
    const angle = i * 0.24;
    const lobe = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.14, 8, 12), whiteMat);
    lobe.position.set(Math.sin(angle) * 0.08, Math.cos(angle) * 0.06, 0);
    lobe.rotation.z = -angle;
    lobe.scale.set(1, 1, 0.45);
    g.add(lobe);
  }
  // Subtle dark fan grooves for cartoon crispness
  for (let i = -2; i <= 2; i++) {
    const angle = i * 0.26;
    const groove = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.11, 6, 8), ribMat);
    groove.position.set(Math.sin(angle) * 0.075, Math.cos(angle) * 0.055, 0.017);
    groove.rotation.z = -angle;
    g.add(groove);
  }
  // Small base hinge
  const hinge = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), whiteMat);
  hinge.scale.set(1.3, 0.75, 0.55);
  hinge.position.set(0, -0.04, 0);
  g.add(hinge);

  g.scale.setScalar(scale);
  return g;
}

/**
 * Rustic curved wooden Bordón (staff) + plump golden Calabaza (gourd) matching the reference illustration.
 */
function createStaffWithGourd(gradientMap, height = 2.25) {
  const g = new THREE.Group();
  const woodMat = makeToonMat('#633C1F', gradientMap);
  const gourdMat = makeToonMat('#F2C94C', gradientMap);
  const cordMat = makeToonMat('#3B2618', gradientMap);

  // Smooth organically curved staff via TubeGeometry
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.88, 0),
    new THREE.Vector3(0.02, -0.1, 0.015),
    new THREE.Vector3(-0.025, 0.65, -0.01),
    new THREE.Vector3(0.015, height - 0.88, 0.02),
  ]);
  const staffMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.038, 12, false), woodMat);
  staffMesh.castShadow = true;
  g.add(staffMesh);

  // Rounded knobby top tip
  const topKnob = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.14, 10, 14), woodMat);
  topKnob.position.set(0.015, height - 0.94, 0.02);
  topKnob.castShadow = true;
  g.add(topKnob);

  // Cord loop around staff
  const cord = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 8, 16), cordMat);
  cord.position.set(0.01, height - 1.18, 0.015);
  cord.rotation.x = Math.PI / 2;
  g.add(cord);

  // Plump Cartoon Golden Gourd (Calabaza) hanging on the side
  const gourdGroup = new THREE.Group();
  gourdGroup.position.set(-0.18, height - 1.24, 0.04);
  gourdGroup.rotation.z = 0.35;

  const bigBulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 16), gourdMat);
  bigBulb.scale.set(1.08, 1.0, 0.96);
  bigBulb.position.set(-0.04, -0.05, 0);
  bigBulb.castShadow = true;

  const smallBulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 18, 14), gourdMat);
  smallBulb.position.set(0.08, 0.08, 0);
  smallBulb.castShadow = true;

  const stem = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.05, 6, 8), cordMat);
  stem.position.set(0.14, 0.15, 0);
  stem.rotation.z = -0.6;

  gourdGroup.add(bigBulb, smallBulb, stem);
  g.add(gourdGroup);

  return { group: g, gourdGroup };
}

/**
 * Builds a soft, expressive, high-resolution cartoon pilgrim (gender: 'boy' | 'girl')
 * inspired faithfully by the classic storybook Jacobean illustration.
 */
function createCartoonPilgrim({ gender, gradientMap, accentHex }) {
  const isGirl = gender === 'girl';
  const root = new THREE.Group();

  // Contact shadow disc
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.68, 28),
    new THREE.MeshBasicMaterial({
      color: 0x16261d,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  root.add(shadow);

  // Materials (smooth MeshToonMaterial, zero flatShading)
  const skinMat = makeToonMat('#FFD1B3', gradientMap);
  const noseMat = makeToonMat('#F8B894', gradientMap);
  const blushMat = makeToonMat('#FB7185', gradientMap);
  const eyeWhiteMat = makeToonMat('#FFFFFF', gradientMap);
  const inkMat = makeToonMat('#1E1714', gradientMap);
  const beardMat = makeToonMat('#FFFBF2', gradientMap);
  const girlHairMat = makeToonMat('#7A3E24', gradientMap);

  const tunicColor = isGirl ? accentHex : '#DFB982';
  const capeColor = isGirl ? '#C95B3B' : '#2C2019';
  const hatColor = isGirl ? '#4A3122' : '#2B1E17';
  const satchelColor = isGirl ? '#D9912E' : '#C8522B';

  const tunicMat = makeToonMat(tunicColor, gradientMap);
  const capeMat = makeToonMat(capeColor, gradientMap);
  const hatMat = makeToonMat(hatColor, gradientMap);
  const satchelMat = makeToonMat(satchelColor, gradientMap);
  const beltMat = makeToonMat('#261C16', gradientMap);
  const goldMat = makeToonMat('#F4B915', gradientMap);
  const pantsMat = makeToonMat(isGirl ? '#3A4A5A' : '#33251D', gradientMap);
  const soleMat = makeToonMat('#4E311E', gradientMap);
  const collarMat = makeToonMat('#FFF7E6', gradientMap);

  // Articulated legs + strappy sandals / soft boots
  const makeLeg = (xOff) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOff, 0.72, 0);

    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.34, 10, 16), pantsMat);
    leg.position.y = -0.26;
    leg.castShadow = true;
    pivot.add(leg);

    // Foot + sandal/boot
    const footGroup = new THREE.Group();
    footGroup.position.set(0, -0.62, 0.07);
    if (isGirl) {
      const boot = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.14, 10, 16), soleMat);
      boot.rotation.x = Math.PI / 2;
      boot.castShadow = true;
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.032, 10, 18), collarMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.set(0, 0.1, -0.05);
      footGroup.add(boot, cuff);
    } else {
      // Classic cartoon pilgrim sandal with toes & dark straps (faithful to reference!)
      const sole = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.18, 10, 16), soleMat);
      sole.rotation.x = Math.PI / 2;
      sole.scale.set(1.05, 1, 0.45);
      sole.position.y = -0.05;
      sole.castShadow = true;
      const footSkin = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.14, 10, 16), skinMat);
      footSkin.rotation.x = Math.PI / 2;
      footSkin.scale.set(1, 1, 0.65);
      footSkin.position.set(0, 0.01, 0.01);
      const strap1 = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.018, 8, 16), beltMat);
      strap1.position.set(0, 0.02, 0.04);
      const strap2 = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 8, 16), beltMat);
      strap2.rotation.x = Math.PI / 2;
      strap2.position.set(0, 0.11, -0.05);
      footGroup.add(sole, footSkin, strap1, strap2);
    }

    pivot.add(footGroup);
    return pivot;
  };

  const leftLeg = makeLeg(-0.18);
  const rightLeg = makeLeg(0.18);
  root.add(leftLeg, rightLeg);

  // Upper body pivot (soft bouncy torso)
  const upperBody = new THREE.Group();
  upperBody.position.y = 0.72;
  root.add(upperBody);

  // Smooth bell-shaped pilgrim tunic (LatheGeometry for soft curved skirt hem!)
  const tunicPts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.45, 0.02),
    new THREE.Vector2(0.41, 0.25),
    new THREE.Vector2(0.36, 0.52),
    new THREE.Vector2(0.34, 0.76),
    new THREE.Vector2(0.22, 0.88),
    new THREE.Vector2(0.01, 0.89),
  ];
  const tunicGeo = new THREE.LatheGeometry(tunicPts, 28);
  const tunic = new THREE.Mesh(tunicGeo, tunicMat);
  tunic.position.y = -0.1;
  tunic.scale.set(isGirl ? 0.94 : 1.04, 1, isGirl ? 0.9 : 0.96);
  tunic.castShadow = true;
  upperBody.add(tunic);

  // Belt & golden buckle
  const belt = new THREE.Mesh(new THREE.TorusGeometry(isGirl ? 0.345 : 0.38, 0.042, 12, 26), beltMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 0.26;
  upperBody.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.05), goldMat);
  buckle.position.set(0, 0.26, isGirl ? 0.34 : 0.38);
  upperBody.add(buckle);

  // Girl's soft cream collar
  if (isGirl) {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 12, 24), collarMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.76;
    upperBody.add(collar);
  }

  // Prominent Crisp White Concha de Vieira on Chest (just like reference!)
  const chestShell = createScallopShell(gradientMap, isGirl ? 0.96 : 1.15);
  chestShell.position.set(0, 0.56, isGirl ? 0.41 : 0.45);
  chestShell.rotation.x = -0.1;
  upperBody.add(chestShell);

  // Flowing Rounded Pilgrim Cape billowing behind shoulders!
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 0.78, -0.05);
  // Curved shoulder mantle (tucked slightly back so chest scallop shell shines!)
  const mantle = new THREE.Mesh(
    new THREE.SphereGeometry(isGirl ? 0.43 : 0.46, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.44),
    capeMat
  );
  mantle.scale.set(1.02, 0.85, 0.9);
  mantle.position.set(0, -0.12, -0.03);
  mantle.castShadow = true;
  capePivot.add(mantle);

  // Sweeping soft back cloak tail (curved smooth half-cone)
  const cloakTail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, isGirl ? 0.54 : 0.62, isGirl ? 0.72 : 0.9, 22, 1, true, Math.PI * 0.62, Math.PI * 0.76),
    makeToonMat(capeColor, gradientMap, { side: THREE.DoubleSide })
  );
  cloakTail.position.set(0, isGirl ? -0.45 : -0.52, -0.16);
  cloakTail.rotation.x = 0.22;
  cloakTail.castShadow = true;
  capePivot.add(cloakTail);
  upperBody.add(capePivot);

  // Rounded Hiking Backpacks (visible cleanly on back view!) + Boy's classic terracotta side satchel
  const packPivot = new THREE.Group();
  if (isGirl) {
    // Cozy rounded hiking backpack resting cleanly over her terracotta capelet
    packPivot.position.set(0, 0.42, -0.46);
    const packBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.24, 14, 22), satchelMat);
    packBody.scale.set(1.16, 1.04, 0.72);
    packBody.castShadow = true;
    const pocket = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.08, 10, 16), makeToonMat('#B8731E', gradientMap));
    pocket.scale.set(1.15, 0.9, 0.55);
    pocket.position.set(0, -0.1, -0.15);
    const bedroll = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.36, 10, 16), collarMat);
    bedroll.rotation.z = Math.PI / 2;
    bedroll.position.y = 0.27;
    const backShell = createScallopShell(gradientMap, 0.82);
    backShell.position.set(0, 0.06, -0.2);
    backShell.rotation.y = Math.PI;
    packPivot.add(packBody, pocket, bedroll, backShell);
  } else {
    // Classic side terracotta leather alforja (satchel) matching the reference drawing!
    packPivot.position.set(0.39, 0.22, 0.05);
    const bag = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.16, 12, 18), satchelMat);
    bag.scale.set(0.62, 1.0, 1.1);
    bag.castShadow = true;
    const flap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), makeToonMat('#A83F1D', gradientMap));
    flap.scale.set(0.68, 0.55, 1.05);
    flap.position.y = 0.1;
    packPivot.add(bag, flap);

    // Plus a cozy rounded pilgrim rucksack resting cleanly behind his cloak for the 360° back view
    const boyBackPack = new THREE.Group();
    boyBackPack.position.set(-0.39, 0.2, -0.53);
    const rucksack = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.22, 14, 20), makeToonMat('#8B5A2B', gradientMap));
    rucksack.scale.set(1.12, 1.0, 0.68);
    rucksack.castShadow = true;
    const roll = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.34, 10, 14), makeToonMat('#E9D5A1', gradientMap));
    roll.rotation.z = Math.PI / 2;
    roll.position.y = 0.25;
    const bShell = createScallopShell(gradientMap, 0.78);
    bShell.position.set(0, 0.02, -0.18);
    bShell.rotation.y = Math.PI;
    boyBackPack.add(rucksack, roll, bShell);
    packPivot.add(boyBackPack);
  }
  upperBody.add(packPivot);

  // Expressive Cartoon Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.1, 0.02);
  upperBody.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 28, 24), skinMat);
  head.scale.set(1, 0.98, 0.96);
  head.castShadow = true;
  headGroup.add(head);

  // Big Expressive Glossy Cartoon Eyes + Catchlights + Eyebrows
  const makeEye = (xOff) => {
    const eg = new THREE.Group();
    eg.position.set(xOff, 0.06, 0.31);
    const white = new THREE.Mesh(new THREE.SphereGeometry(0.088, 18, 16), eyeWhiteMat);
    white.scale.set(0.95, 1.08, 0.65);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 14), inkMat);
    pupil.position.set(0, 0, 0.042);
    const sparkle = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), eyeWhiteMat);
    sparkle.position.set(0.018, 0.02, 0.072);
    eg.add(white, pupil, sparkle);

    if (isGirl) {
      // Cute eyelashes
      const lash = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.05, 6, 8), inkMat);
      lash.position.set(xOff > 0 ? 0.068 : -0.068, 0.05, 0.02);
      lash.rotation.z = xOff > 0 ? -0.75 : 0.75;
      eg.add(lash);
    }

    // Expressive eyebrow
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.07, 6, 10), isGirl ? girlHairMat : hatMat);
    brow.rotation.z = Math.PI / 2 + (xOff > 0 ? -0.15 : 0.15);
    brow.position.set(0, 0.125, 0.01);
    eg.add(brow);
    return eg;
  };
  headGroup.add(makeEye(-0.1), makeEye(0.1));

  // Cartoon Rounded Nose (prominent & friendly for boy like reference, cute button for girl)
  const nose = new THREE.Mesh(
    new THREE.CapsuleGeometry(isGirl ? 0.048 : 0.082, isGirl ? 0.02 : 0.11, 10, 16),
    noseMat
  );
  nose.rotation.x = Math.PI / 2 + 0.12;
  nose.position.set(0, -0.02, isGirl ? 0.36 : 0.4);
  nose.castShadow = true;
  headGroup.add(nose);

  // Rosy Cheeks
  [-0.21, 0.21].forEach((cx) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 12), blushMat);
    cheek.scale.set(1.2, 0.7, 0.45);
    cheek.position.set(cx, -0.04, 0.27);
    headGroup.add(cheek);
  });

  // Joyful Curved Smile
  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.1, -0.11, 0.31),
    new THREE.Vector3(0, -0.155, 0.34),
    new THREE.Vector3(0.1, -0.11, 0.31),
  ]);
  const smile = new THREE.Mesh(new THREE.TubeGeometry(smileCurve, 12, 0.016, 8, false), inkMat);
  headGroup.add(smile);

  // Boy's Fluffy White Storybook Beard (directly honoring the reference!) vs Girl's Braided Auburn Hair
  let hairBraidPivot = null;
  if (!isGirl) {
    const beardGroup = new THREE.Group();
    const beardPuffs = [
      [0, -0.22, 0.25, 0.16],
      [-0.14, -0.19, 0.21, 0.14],
      [0.14, -0.19, 0.21, 0.14],
      [-0.24, -0.1, 0.13, 0.13],
      [0.24, -0.1, 0.13, 0.13],
      [0, -0.3, 0.17, 0.15],
      [-0.11, -0.28, 0.13, 0.12],
      [0.11, -0.28, 0.13, 0.12],
    ];
    beardPuffs.forEach(([bx, by, bz, br]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(br, 16, 14), beardMat);
      puff.position.set(bx, by, bz);
      beardGroup.add(puff);
    });
    headGroup.add(beardGroup);
  } else {
    // Clean back hair dome tilted backward so her whole smiling face & cheeks stay 100% clear!
    const hairBack = new THREE.Mesh(
      new THREE.SphereGeometry(0.375, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.6),
      girlHairMat
    );
    hairBack.rotation.x = -0.82;
    hairBack.position.set(0, 0.04, -0.04);
    headGroup.add(hairBack);

    // Cute soft swooping forehead bangs under hat brim
    [-0.14, 0.14].forEach((bx) => {
      const bang = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 14), girlHairMat);
      bang.scale.set(1.2, 0.65, 0.85);
      bang.position.set(bx, 0.23, 0.25);
      headGroup.add(bang);
    });

    // Soft side locks framing cheeks (behind cheek blush!)
    [-0.29, 0.29].forEach((hx) => {
      const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.22, 10, 14), girlHairMat);
      lock.position.set(hx, -0.06, 0.03);
      lock.rotation.z = hx > 0 ? 0.14 : -0.14;
      headGroup.add(lock);
    });

    // Swinging Braided Ponytail behind head
    hairBraidPivot = new THREE.Group();
    hairBraidPivot.position.set(0.08, -0.06, -0.35);
    for (let i = 0; i < 4; i++) {
      const seg = new THREE.Mesh(
        new THREE.SphereGeometry(0.095 - i * 0.012, 14, 12),
        girlHairMat
      );
      seg.position.set(i * 0.02, -i * 0.12, -i * 0.04);
      seg.castShadow = true;
      hairBraidPivot.add(seg);
    }
    const hairTie = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.018, 8, 14), goldMat);
    hairTie.position.set(0.06, -0.38, -0.13);
    hairTie.rotation.x = Math.PI / 2;
    hairBraidPivot.add(hairTie);
    headGroup.add(hairBraidPivot);
  }

  // Classic Upturned Cartoon Pilgrim Hat + Big White Scallop Shell on Front Brim!
  const hatGroup = new THREE.Group();
  hatGroup.position.set(0, 0.24, -0.02);
  hatGroup.rotation.x = -0.1;

  // Wide curvy soft brim
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.07, 28), hatMat);
  brim.scale.set(1.04, 1, 0.94);
  brim.castShadow = true;
  hatGroup.add(brim);

  // Iconic folded-up front flap (matching the reference hat silhouette!)
  const frontFlap = new THREE.Mesh(new THREE.SphereGeometry(0.36, 22, 16), hatMat);
  frontFlap.scale.set(1.22, 0.9, 0.34);
  frontFlap.position.set(0, 0.24, 0.24);
  frontFlap.rotation.x = -0.25;
  frontFlap.castShadow = true;
  hatGroup.add(frontFlap);

  // Soft rounded crown
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 18), hatMat);
  crown.scale.set(1, 0.9, 1);
  crown.position.set(0, 0.17, -0.02);
  crown.castShadow = true;
  hatGroup.add(crown);

  // Hat band (golden jacobean ribbon on girl, warm amber on boy)
  const hatBand = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.036, 10, 24), isGirl ? goldMat : satchelMat);
  hatBand.rotation.x = Math.PI / 2;
  hatBand.position.set(0, 0.09, -0.02);
  hatGroup.add(hatBand);

  // Crisp White Concha de Vieira pinned right on the upturned hat front!
  const hatShell = createScallopShell(gradientMap, 0.92);
  hatShell.position.set(0, 0.24, 0.36);
  hatShell.rotation.x = -0.22;
  hatGroup.add(hatShell);
  headGroup.add(hatGroup);

  // Articulated Arms + Wooden Bordón with Gourd
  const makeArm = (side) => {
    const arm = new THREE.Group();
    arm.position.set(side * (isGirl ? 0.38 : 0.42), 0.68, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.3, 10, 14), tunicMat);
    sleeve.position.y = -0.18;
    sleeve.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.092, 16, 14), skinMat);
    hand.position.y = -0.39;
    hand.castShadow = true;
    arm.add(sleeve, hand);
    return arm;
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  upperBody.add(leftArm, rightArm);

  // Outer arm holds the wooden staff + gourd cleanly framing the couple!
  // Boy stands at x=-0.78 -> outer arm is leftArm (-X); Girl stands at x=+0.78 -> outer arm is rightArm (+X)
  const { group: staffGroup, gourdGroup } = createStaffWithGourd(gradientMap, isGirl ? 2.18 : 2.34);
  if (!isGirl) {
    staffGroup.position.set(-0.08, -0.35, 0.14);
    staffGroup.rotation.z = 0.12;
    leftArm.add(staffGroup);
  } else {
    staffGroup.position.set(0.08, -0.35, 0.14);
    staffGroup.rotation.z = -0.12;
    staffGroup.scale.x = -1; // Gourd hangs outward gracefully on her right
    rightArm.add(staffGroup);
  }

  return {
    root,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    upperBody,
    headGroup,
    capePivot,
    gourdGroup,
    hairBraidPivot,
    tunicMat: isGirl ? tunicMat : null,
  };
}

/**
 * Smooth rounded Granite Camino Mojón (Zero sharp low-poly edges)
 */
function createSmoothMojon(gradientMap) {
  const g = new THREE.Group();
  const stoneMat = makeToonMat('#E6E2D8', gradientMap);
  const blueMat = makeToonMat('#1D4ED8', gradientMap);
  const yellowMat = makeToonMat('#F4B915', gradientMap);

  const pillar = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.85, 12, 20), stoneMat);
  pillar.scale.set(1.05, 1, 0.65);
  pillar.position.y = 0.58;
  pillar.castShadow = true;
  pillar.receiveShadow = true;
  g.add(pillar);

  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.05), blueMat);
  plaque.position.set(0, 0.78, 0.17);
  g.add(plaque);

  const shell = createScallopShell(gradientMap, 0.62);
  shell.position.set(0, 0.78, 0.21);
  g.add(shell);

  const arrow = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.18, 6, 10), yellowMat);
  arrow.rotation.z = Math.PI / 2;
  arrow.position.set(0, 0.48, 0.18);
  g.add(arrow);

  return g;
}

/**
 * Smooth stylized storybook Cathedral of Santiago de Compostela
 */
function createSmoothCathedral(gradientMap) {
  const g = new THREE.Group();
  const stoneLight = makeToonMat('#F5EFE4', gradientMap);
  const stoneWarm = makeToonMat('#E3D8C5', gradientMap);
  const goldMat = makeToonMat('#F4B915', gradientMap);
  const doorMat = makeToonMat('#5E3B23', gradientMap);

  const base = new THREE.Mesh(new THREE.BoxGeometry(11.4, 1.1, 4.6), stoneWarm);
  base.position.y = 0.55;
  g.add(base);

  const center = new THREE.Mesh(new THREE.BoxGeometry(5.2, 5.2, 3.2), stoneLight);
  center.position.set(0, 3.6, 0);
  center.castShadow = true;
  g.add(center);

  // Smooth rounded central dome
  const ped = new THREE.Mesh(new THREE.SphereGeometry(2.3, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.5), stoneWarm);
  ped.position.set(0, 6.2, 0);
  g.add(ped);

  const crossV = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.9, 6, 10), goldMat);
  crossV.position.set(0, 8.9, 0);
  const crossH = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.55, 6, 10), goldMat);
  crossH.rotation.z = Math.PI / 2;
  crossH.position.set(0, 9.1, 0);
  g.add(crossV, crossH);

  // Twin Obradoiro Towers with smooth rounded belfries
  [-3.8, 3.8].forEach((tx) => {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.32, 8.2, 20), stoneLight);
    tower.position.set(tx, 5.1, 0.2);
    tower.castShadow = true;
    g.add(tower);

    const belfry = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 1.0, 2.1, 20), stoneWarm);
    belfry.position.set(tx, 10.1, 0.2);
    g.add(belfry);

    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.92, 3.1, 22), stoneLight);
    spire.position.set(tx, 12.6, 0.2);
    g.add(spire);

    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), goldMat);
    tip.position.set(tx, 14.3, 0.2);
    g.add(tip);
  });

  const door = new THREE.Mesh(new THREE.CapsuleGeometry(0.75, 1.0, 10, 16), doorMat);
  door.position.set(0, 2.0, 1.55);
  door.scale.set(1, 1, 0.35);
  g.add(door);

  return g;
}

/**
 * Realistic Puerta del Sol Km 0 Granite & Bronze Plaque (Procedural Canvas Texture)
 */
function createKm0SolPlaque() {
  const g = new THREE.Group();
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Warm granite stone tile background
  ctx.fillStyle = '#D5CFC3';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#9C9486';
  ctx.lineWidth = 18;
  ctx.strokeRect(14, 14, 484, 484);

  // Bronze medallion
  ctx.beginPath();
  ctx.arc(256, 256, 204, 0, Math.PI * 2);
  ctx.fillStyle = '#C9963B';
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#7C541B';
  ctx.stroke();

  // Inner compass circle
  ctx.beginPath();
  ctx.arc(256, 256, 162, 0, Math.PI * 2);
  ctx.fillStyle = '#E8BE5A';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#6B4514';
  ctx.stroke();

  // Compass rays
  ctx.strokeStyle = '#7C541B';
  ctx.lineWidth = 6;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * 112, 256 + Math.sin(a) * 112);
    ctx.lineTo(256 + Math.cos(a) * 155, 256 + Math.sin(a) * 155);
    ctx.stroke();
  }

  // Labels
  ctx.fillStyle = '#3B230A';
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('MADRID · SOL', 256, 178);
  ctx.font = '900 108px Georgia, serif';
  ctx.fillText('KM 0', 256, 294);
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('CAMINO DE SANTIAGO', 256, 354);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(2.05, 0.08, 2.05),
    [
      new THREE.MeshStandardMaterial({ color: '#A8A295', roughness: 0.9 }),
      new THREE.MeshStandardMaterial({ color: '#A8A295', roughness: 0.9 }),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }),
      new THREE.MeshStandardMaterial({ color: '#A8A295', roughness: 0.9 }),
      new THREE.MeshStandardMaterial({ color: '#A8A295', roughness: 0.9 }),
      new THREE.MeshStandardMaterial({ color: '#A8A295', roughness: 0.9 }),
    ]
  );
  slab.position.y = 0.04;
  slab.receiveShadow = true;
  g.add(slab);
  return { group: g, texture: tex };
}

/**
 * Dynamic Wooden Camino Signpost showing the next town name & remaining km!
 */
function createDynamicSignpost(gradientMap) {
  const g = new THREE.Group();
  const woodMat = makeToonMat('#7C4E28', gradientMap);

  const post = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 2.15, 8, 14), woodMat);
  post.position.y = 1.08;
  post.castShadow = true;
  g.add(post);

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 176;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const updateSign = (townName, kmLeft) => {
    ctx.fillStyle = '#8C5B32';
    ctx.fillRect(0, 0, 512, 176);
    ctx.fillStyle = '#A36D3E';
    ctx.fillRect(10, 10, 492, 156);
    ctx.strokeStyle = '#5B391C';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 160);

    // Classic Camino Yellow Arrow
    ctx.fillStyle = '#F4B915';
    ctx.fillRect(28, 32, 80, 22);
    ctx.beginPath();
    ctx.moveTo(106, 20);
    ctx.lineTo(144, 43);
    ctx.lineTo(106, 66);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFFDF5';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('CAMINO DE SANTIAGO', 158, 55);

    ctx.fillStyle = '#FFE885';
    ctx.font = '900 46px sans-serif';
    ctx.fillText(`${townName}`, 28, 118, 340);

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'right';
    ctx.font = '900 42px sans-serif';
    ctx.fillText(`${kmLeft} km`, 484, 118);

    tex.needsUpdate = true;
  };
  updateSign('Cercedilla', '60,0');

  const board = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.62, 0.08),
    [
      woodMat,
      woodMat,
      woodMat,
      woodMat,
      new THREE.MeshBasicMaterial({ map: tex }),
      woodMat,
    ]
  );
  board.position.set(0.35, 1.72, 0.04);
  board.rotation.y = -0.18;
  board.castShadow = true;
  g.add(board);

  return { group: g, updateSign, texture: tex };
}

/**
 * Stylized Smooth Roman Aqueduct of Segovia (Km 65 - 145)
 */
function createSmoothAqueduct(gradientMap) {
  const g = new THREE.Group();
  const stoneMat = makeToonMat('#DFC59B', gradientMap);
  const darkStone = makeToonMat('#C4A576', gradientMap);

  // 5 tall rounded piers + top cornice + 2 tiers of arches
  for (let i = -2; i <= 2; i++) {
    const px = i * 2.2;
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.62, 4.6, 0.8), stoneMat);
    pier.position.set(px, 2.3, 0);
    pier.castShadow = true;
    g.add(pier);

    if (i < 2) {
      const archLow = new THREE.Mesh(
        new THREE.TorusGeometry(0.82, 0.24, 10, 18, Math.PI),
        darkStone
      );
      archLow.position.set(px + 1.1, 2.1, 0);
      g.add(archLow);

      const archHigh = new THREE.Mesh(
        new THREE.TorusGeometry(0.82, 0.22, 10, 18, Math.PI),
        stoneMat
      );
      archHigh.position.set(px + 1.1, 4.35, 0);
      g.add(archHigh);
    }
  }
  const midBeam = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.35, 0.92), darkStone);
  midBeam.position.y = 3.05;
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.55, 0.98), stoneMat);
  topBeam.position.y = 5.3;
  g.add(midBeam, topBeam);
  return g;
}

/**
 * Stylized Rounded Castilian Windmill with gently turning sails (Km 145 - 378)
 */
function createSmoothWindmill(gradientMap) {
  const g = new THREE.Group();
  const whiteMat = makeToonMat('#FAF6EE', gradientMap);
  const roofMat = makeToonMat('#B85A34', gradientMap);
  const woodMat = makeToonMat('#6E4725', gradientMap);
  const sailMat = makeToonMat('#FFF5D6', gradientMap);

  const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.45, 4.4, 24), whiteMat);
  tower.position.y = 2.2;
  tower.castShadow = true;
  g.add(tower);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.22, 1.5, 24), roofMat);
  roof.position.y = 5.1;
  roof.castShadow = true;
  g.add(roof);

  const sailsPivot = new THREE.Group();
  sailsPivot.position.set(0, 4.1, 1.25);
  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Group();
    arm.rotation.z = (i * Math.PI) / 2;
    const spar = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 2.3, 6, 10), woodMat);
    spar.position.y = 1.2;
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.7, 0.05), sailMat);
    cloth.position.set(0.32, 1.35, 0);
    arm.add(spar, cloth);
    sailsPivot.add(arm);
  }
  g.add(sailsPivot);
  return { group: g, sailsPivot };
}

/**
 * Traditional Galician Stone & Thatch Palloza for O Cebreiro (Km 480 - 575)
 */
function createSmoothPalloza(gradientMap) {
  const g = new THREE.Group();
  const stoneMat = makeToonMat('#A8A298', gradientMap);
  const thatchMat = makeToonMat('#D9AD5B', gradientMap);
  const doorMat = makeToonMat('#5E3B23', gradientMap);

  const wall = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.25, 1.75, 24), stoneMat);
  wall.position.y = 0.88;
  wall.castShadow = true;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.55, 2.3, 24), thatchMat);
  roof.position.y = 2.85;
  roof.castShadow = true;
  const door = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.65, 8, 12), doorMat);
  door.position.set(0, 0.68, 2.1);
  door.scale.set(1, 1, 0.35);
  g.add(wall, roof, door);
  return g;
}

export default function PilgrimScene3D({
  lapKm,
  totalKm,
  currentLap,
  completedLaps,
  nextMilestoneName = 'Cercedilla',
  kmToNext = 60,
  themePrimary = '#1F5E43',
  boostSignal,
  celebrateSignal,
  lastAddedInfo,
  heightClass = 'h-[370px] sm:h-[460px] lg:h-[500px]',
}) {
  const mountRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const signpostUpdaterRef = useRef(null);
  const stateRef = useRef({
    lapKm,
    themePrimary,
    timeMood: 'auto',
    boostTimer: 0,
    celebrateTimer: 0,
  });

  const [floatingBadge, setFloatingBadge] = useState(null);
  const [webglError, setWebglError] = useState(false);
  const [cameraView, setCameraView] = useState('front'); // 'front' | 'back'
  const [timeMood, setTimeMood] = useState('auto'); // 'auto' | 'morning' | 'sunset'

  useEffect(() => {
    stateRef.current.lapKm = lapKm;
    stateRef.current.themePrimary = themePrimary;
    stateRef.current.timeMood = timeMood;
  }, [lapKm, themePrimary, timeMood]);

  useEffect(() => {
    if (signpostUpdaterRef.current) {
      signpostUpdaterRef.current(nextMilestoneName || 'Santiago', formatNum(kmToNext, 1));
    }
  }, [nextMilestoneName, kmToNext]);

  useEffect(() => {
    if (!boostSignal) return;
    stateRef.current.boostTimer = 3.4;
    if (lastAddedInfo) {
      setFloatingBadge({ ...lastAddedInfo, key: boostSignal });
      const t = setTimeout(() => setFloatingBadge(null), 2600);
      return () => clearTimeout(t);
    }
  }, [boostSignal, lastAddedInfo]);

  useEffect(() => {
    if (!celebrateSignal) return;
    stateRef.current.celebrateTimer = 4.2;
  }, [celebrateSignal]);

  const handleRecenter = useCallback(() => {
    if (!cameraRef.current || !controlsRef.current) return;
    setCameraView('front');
    cameraRef.current.position.set(-2.3, 2.45, 6.2);
    controlsRef.current.target.set(0, 1.25, 0);
    controlsRef.current.update();
  }, []);

  const handleToggleCameraSide = useCallback(() => {
    if (!cameraRef.current || !controlsRef.current) return;
    if (cameraView === 'front') {
      setCameraView('back');
      cameraRef.current.position.set(3.4, 2.75, -5.8);
      controlsRef.current.target.set(0, 1.25, 0.5);
    } else {
      setCameraView('front');
      cameraRef.current.position.set(-2.3, 2.45, 6.2);
      controlsRef.current.target.set(0, 1.25, 0);
    }
    controlsRef.current.update();
  }, [cameraView]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 440;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return;
    }

    const toonGrad = createSmoothToonGradient();

    const scene = new THREE.Scene();
    const initialPalette = BIOME_PALETTES[getBiomeForKm(stateRef.current.lapKm).id];
    scene.background = initialPalette.sky.clone();
    scene.fog = new THREE.Fog(initialPalette.fog.clone(), 20, 68);

    // Front-3/4 joyful storybook camera so kids immediately see BOTH cartoon faces, hats, shells, capes & dust puffs!
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 145);
    camera.position.set(-2.3, 2.45, 6.2);
    cameraRef.current = camera;

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.2;
    controls.maxDistance = 12.5;
    controls.minPolarAngle = 0.42;
    controls.maxPolarAngle = Math.PI / 2 - 0.08;
    controls.target.set(0, 1.25, 0);
    controls.update();
    controlsRef.current = controls;

    // Warm storybook lighting (bright fill + soft directional sun)
    const hemiLight = new THREE.HemisphereLight(0xf0f9ff, 0x739c68, 1.05);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff6d9, 1.35);
    sunLight.position.set(10, 18, 12);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 48;
    const d = 12;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0007;
    scene.add(sunLight);

    // Warm sun orb in sky
    const sunOrb = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xffe885 })
    );
    sunOrb.position.set(22, 19, -36);
    scene.add(sunOrb);

    // Smooth ground & curved sandy path
    const groundMat = makeToonMat(initialPalette.ground.clone(), toonGrad);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(76, 56), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const pathMat = makeToonMat(initialPalette.path.clone(), toonGrad);
    const pathMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 120), pathMat);
    pathMesh.rotation.x = -Math.PI / 2;
    pathMesh.position.y = 0.015;
    pathMesh.receiveShadow = true;
    scene.add(pathMesh);

    // Smooth rounded trail stepping stones
    const stoneMat = makeToonMat('#C4B396', toonGrad);
    const pebbles = [];
    for (let i = 0; i < 22; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.11 + (i % 3) * 0.04, 12, 10), stoneMat);
      p.scale.set(1.4, 0.25, 1.1);
      p.position.set(((i * 41) % 100) / 100 * 3.1 - 1.55, 0.018, -26 + i * 2.5);
      scene.add(p);
      pebbles.push(p);
    }

    // Soft Rolling Rounded Horizon Hills (kept gently low so sunny blue sky & fluffy clouds shine!)
    const hillFarMat = makeToonMat(initialPalette.hillFar.clone(), toonGrad);
    const hillNearMat = makeToonMat(initialPalette.hillNear.clone(), toonGrad);
    const hillDomes = [];
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const dist = 44 + (i % 3) * 8;
      const r = 9.5 + (i % 4) * 2.4;
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(r, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.5),
        i % 2 === 0 ? hillFarMat : hillNearMat
      );
      dome.position.set(Math.cos(angle) * dist, -0.6, Math.sin(angle) * dist);
      const baseY = 0.28 + (i % 3) * 0.08;
      dome.scale.set(1.45, baseY, 1.25);
      scene.add(dome);
      hillDomes.push({ mesh: dome, baseY });
    }

    // Plush Multi-Sphere Clouds floating cheerfully in the bright blue sky
    const cloudMat = makeToonMat('#FFFFFF', toonGrad);
    const clouds = [];
    for (let i = 0; i < 9; i++) {
      const cg = new THREE.Group();
      const s1 = new THREE.Mesh(new THREE.SphereGeometry(1.45, 18, 16), cloudMat);
      const s2 = new THREE.Mesh(new THREE.SphereGeometry(1.1, 16, 14), cloudMat);
      s2.position.set(1.15, -0.18, 0.2);
      const s3 = new THREE.Mesh(new THREE.SphereGeometry(1.0, 16, 14), cloudMat);
      s3.position.set(-1.15, -0.2, -0.1);
      const s4 = new THREE.Mesh(new THREE.SphereGeometry(0.92, 14, 12), cloudMat);
      s4.position.set(0.25, 0.42, -0.22);
      cg.add(s1, s2, s3, s4);
      cg.scale.set(1.2, 0.68, 0.85);
      cg.position.set(-22 + i * 6.2, 7.2 + (i % 3) * 1.6, -26 - (i % 3) * 7);
      scene.add(cg);
      clouds.push(cg);
    }

    // Smooth Lush Storybook Trees, Wildflowers, Straw Bales & Mossy Walls (Zero flatShading!)
    const foliageMat1 = makeToonMat(initialPalette.foliage1.clone(), toonGrad);
    const foliageMat2 = makeToonMat(initialPalette.foliage2.clone(), toonGrad);
    const trunkMat = makeToonMat('#7A5233', toonGrad);
    const baleMat = makeToonMat('#ECC965', toonGrad);
    const wallMat = makeToonMat('#A8A49B', toonGrad);
    const flowerColors = ['#FDE047', '#FB7185', '#FFFFFF', '#60A5FA'];

    const scrollingProps = [];
    for (let i = 0; i < 22; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const xPos = side * (3.9 + ((i * 19) % 10) * 0.9);
      const zPos = -30 + i * 2.8;

      const wrapper = new THREE.Group();
      wrapper.position.set(xPos, 0, zPos);

      // Smooth Fluffy Storybook Tree (multi-sphere plush canopy)
      const lushTree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 1.15, 10, 14), trunkMat);
      trunk.position.y = 0.65;
      trunk.castShadow = true;
      const puffMain = new THREE.Mesh(new THREE.SphereGeometry(1.05, 20, 16), foliageMat2);
      puffMain.position.y = 2.05;
      puffMain.castShadow = true;
      const puffL = new THREE.Mesh(new THREE.SphereGeometry(0.76, 18, 14), foliageMat1);
      puffL.position.set(-0.62, 1.72, 0.2);
      puffL.castShadow = true;
      const puffR = new THREE.Mesh(new THREE.SphereGeometry(0.72, 18, 14), foliageMat1);
      puffR.position.set(0.58, 1.82, -0.2);
      puffR.castShadow = true;
      const puffTop = new THREE.Mesh(new THREE.SphereGeometry(0.68, 16, 14), foliageMat2);
      puffTop.position.set(0.08, 2.75, 0.08);
      lushTree.add(trunk, puffMain, puffL, puffR, puffTop);
      const sc = 0.8 + (i % 4) * 0.16;
      lushTree.scale.setScalar(sc);
      wrapper.add(lushTree);

      // Smooth Tiered Fluffy Storybook Pine (3 soft rounded foliage puffs!)
      const softPine = new THREE.Group();
      const pTrunk = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.85, 8, 12), trunkMat);
      pTrunk.position.y = 0.46;
      pTrunk.castShadow = true;
      const tier1 = new THREE.Mesh(new THREE.SphereGeometry(0.92, 18, 14), foliageMat1);
      tier1.scale.set(1.05, 0.65, 1.05);
      tier1.position.y = 1.28;
      tier1.castShadow = true;
      const tier2 = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 14), foliageMat2);
      tier2.scale.set(1.02, 0.68, 1.02);
      tier2.position.y = 1.92;
      tier2.castShadow = true;
      const tier3 = new THREE.Mesh(new THREE.SphereGeometry(0.44, 14, 12), foliageMat1);
      tier3.scale.set(1, 0.8, 1);
      tier3.position.y = 2.46;
      tier3.castShadow = true;
      softPine.add(pTrunk, tier1, tier2, tier3);
      softPine.scale.setScalar(sc);
      softPine.visible = false;
      wrapper.add(softPine);

      // Rounded Castilian Straw Bale
      const bale = new THREE.Mesh(new THREE.CapsuleGeometry(0.54, 0.35, 12, 18), baleMat);
      bale.rotation.z = Math.PI / 2;
      bale.position.y = 0.52;
      bale.castShadow = true;
      bale.visible = false;
      wrapper.add(bale);

      // Smooth Rounded Galician Stone Wall + Little Wildflower Bush
      const wall = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 1.9, 10, 14), wallMat);
      wall.rotation.x = Math.PI / 2;
      wall.position.set(side * -1.15, 0.28, 0);
      wall.castShadow = true;
      wall.receiveShadow = true;
      wall.visible = false;
      wrapper.add(wall);

      // Cheerful little flower dot near trail edge
      const flower = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 12, 10),
        makeToonMat(flowerColors[i % flowerColors.length], toonGrad)
      );
      flower.position.set(side * -1.4, 0.11, 0.45);
      wrapper.add(flower);

      scene.add(wrapper);
      scrollingProps.push({ wrapper, lushTree, softPine, bale, wall, idx: i });
    }

    // Smooth Granite Camino Mojón
    const mojon = createSmoothMojon(toonGrad);
    mojon.position.set(2.55, 0, -4);
    scene.add(mojon);

    // Dynamic Wooden Camino Signpost showing next town & remaining km!
    const { group: signpost, updateSign, texture: signTex } = createDynamicSignpost(toonGrad);
    signpost.position.set(-2.95, 0, -10);
    scene.add(signpost);
    signpostUpdaterRef.current = updateSign;
    updateSign(nextMilestoneName || 'Cercedilla', formatNum(kmToNext, 1));

    // Realistic Puerta del Sol Km 0 Plaque near Madrid start
    const { group: km0Plaque, texture: km0Tex } = createKm0SolPlaque();
    km0Plaque.position.set(0, 0.01, 2.25);
    scene.add(km0Plaque);

    // Route-Specific Stylized Landmarks (Segovia Aqueduct, Castilian Windmill, O Cebreiro Palloza, Santiago Cathedral)
    const aqueduct = createSmoothAqueduct(toonGrad);
    aqueduct.position.set(-10.5, 0, -16);
    aqueduct.rotation.y = 0.45;
    aqueduct.visible = false;
    scene.add(aqueduct);

    const { group: windmill, sailsPivot: windmillSails } = createSmoothWindmill(toonGrad);
    windmill.position.set(10.2, 0, -14);
    windmill.rotation.y = -0.5;
    windmill.visible = false;
    scene.add(windmill);

    const palloza = createSmoothPalloza(toonGrad);
    palloza.position.set(-8.8, 0, -11);
    palloza.rotation.y = 0.6;
    palloza.visible = false;
    scene.add(palloza);

    // Smooth Stylized Cathedral of Santiago rising in background when approaching Km 535 → 680
    const cathedral = createSmoothCathedral(toonGrad);
    cathedral.position.set(0, 0, -34);
    cathedral.visible = false;
    scene.add(cathedral);

    // Living Atmosphere: Animated Sky Birds & Trailside Butterflies!
    const birdMat = makeToonMat('#FFFFFF', toonGrad);
    const birds = [];
    for (let i = 0; i < 5; i++) {
      const bg = new THREE.Group();
      const wingL = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.32, 6, 8), birdMat);
      wingL.rotation.z = 1.25;
      wingL.position.set(-0.18, 0.05, 0);
      const wingR = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.32, 6, 8), birdMat);
      wingR.rotation.z = -1.25;
      wingR.position.set(0.18, 0.05, 0);
      bg.add(wingL, wingR);
      bg.position.set(-18 + i * 7.5, 7.2 + (i % 3) * 1.4, -18 - i * 3.5);
      scene.add(bg);
      birds.push({ group: bg, wingL, wingR, phase: i * 1.3, speed: 1.6 + (i % 3) * 0.35 });
    }

    const butterflyPalette = ['#FDE047', '#F472B6', '#38BDF8', '#FB923C'];
    const butterflies = [];
    for (let i = 0; i < 6; i++) {
      const bf = new THREE.Group();
      const bMat = makeToonMat(butterflyPalette[i % butterflyPalette.length], toonGrad, { side: THREE.DoubleSide });
      const wL = new THREE.Mesh(new THREE.CircleGeometry(0.085, 10), bMat);
      wL.position.x = -0.06;
      const wR = new THREE.Mesh(new THREE.CircleGeometry(0.085, 10), bMat);
      wR.position.x = 0.06;
      bf.add(wL, wR);
      const side = i % 2 === 0 ? -1 : 1;
      bf.position.set(side * (2.6 + (i % 3) * 0.8), 0.75 + (i % 3) * 0.35, -3 + i * 1.4);
      scene.add(bf);
      butterflies.push({ group: bf, wL, wR, baseX: bf.position.x, baseY: bf.position.y, phase: i * 1.7 });
    }

    // THE STAR COUPLE: Boy Pilgrim (left) + Girl Pilgrim (right) walking joyfully toward +Z!
    const boyPilgrim = createCartoonPilgrim({
      gender: 'boy',
      gradientMap: toonGrad,
      accentHex: '#DFB982',
    });
    boyPilgrim.root.position.set(-0.78, 0, 0.08);
    boyPilgrim.root.rotation.y = 0.08;
    scene.add(boyPilgrim.root);

    const girlPilgrim = createCartoonPilgrim({
      gender: 'girl',
      gradientMap: toonGrad,
      accentHex: stateRef.current.themePrimary,
    });
    girlPilgrim.root.position.set(0.78, 0, -0.14);
    girlPilgrim.root.rotation.y = -0.08;
    scene.add(girlPilgrim.root);

    // Adorable Cartoon Footstep Dust Puffs (directly honoring the reference drawing's little white clouds!)
    const dustMat = makeToonMat('#FFFFFF', toonGrad, { transparent: true, opacity: 0.9 });
    const dustPuffs = [];
    for (let i = 0; i < 14; i++) {
      const puffGroup = new THREE.Group();
      const c1 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), dustMat);
      const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), dustMat);
      c2.position.set(0.1, -0.02, 0.04);
      const c3 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), dustMat);
      c3.position.set(-0.09, 0.03, -0.03);
      puffGroup.add(c1, c2, c3);
      puffGroup.visible = false;
      scene.add(puffGroup);
      dustPuffs.push({ mesh: puffGroup, age: 99, maxAge: 0.95, vx: 0, vy: 0, vz: 0 });
    }
    let nextDustIdx = 0;
    let dustTimer = 0;

    const spawnFootstepDust = (originX, originZ, boosted) => {
      const puff = dustPuffs[nextDustIdx];
      nextDustIdx = (nextDustIdx + 1) % dustPuffs.length;
      puff.mesh.position.set(originX + (Math.random() - 0.5) * 0.25, 0.14, originZ - 0.35);
      puff.mesh.rotation.y = Math.random() * Math.PI * 2;
      puff.mesh.scale.setScalar(boosted ? 0.95 : 0.65);
      puff.mesh.visible = true;
      puff.age = 0;
      puff.maxAge = boosted ? 0.85 : 1.05;
      puff.vx = (Math.random() - 0.5) * 0.35;
      puff.vy = 0.32 + Math.random() * 0.25;
      puff.vz = -(boosted ? 2.6 : 1.5);
    };

    // Golden Jacobean Sparkles for km boost & milestone celebrations
    const sparkleCount = 52;
    const spPos = new Float32Array(sparkleCount * 3);
    const spVel = Array.from({ length: sparkleCount }, () => new THREE.Vector3());
    const spAge = new Float32Array(sparkleCount).fill(99);
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    const spMat = new THREE.PointsMaterial({
      color: 0xf4b915,
      size: 0.24,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    });
    const sparkles = new THREE.Points(spGeo, spMat);
    scene.add(sparkles);

    const spawnSparkle = (i, celebrate) => {
      spPos[i * 3] = (Math.random() - 0.5) * (celebrate ? 3.2 : 2.1);
      spPos[i * 3 + 1] = celebrate ? 0.8 + Math.random() * 1.4 : 0.25 + Math.random() * 0.7;
      spPos[i * 3 + 2] = (Math.random() - 0.5) * 1.4;
      spVel[i].set(
        (Math.random() - 0.5) * (celebrate ? 3.4 : 1.1),
        celebrate ? 2.8 + Math.random() * 2.4 : 1.1 + Math.random() * 1.3,
        (Math.random() - 0.5) * (celebrate ? 2.4 : 1.2)
      );
      spAge[i] = 0;
    };

    // Responsive ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(100, entry.contentRect.width);
        const h = Math.max(100, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    // Helper to animate one cartoon pilgrim cleanly
    const animatePilgrim = (p, phase, dt, isBoosted, isCelebrating, isGirl) => {
      if (isCelebrating) {
        const hop = Math.abs(Math.sin(phase * 0.85)) * 0.52;
        p.root.position.y = hop;
        p.leftLeg.rotation.x = Math.sin(phase) * 0.35;
        p.rightLeg.rotation.x = -Math.sin(phase) * 0.35;
        p.leftArm.rotation.z = -2.1 + Math.sin(phase * 1.3) * 0.32;
        p.rightArm.rotation.z = 2.1 + Math.cos(phase * 1.3) * 0.32;
        p.leftArm.rotation.x = 0;
        p.rightArm.rotation.x = 0;
        p.capePivot.rotation.x = 0.25 + Math.sin(phase * 1.6) * 0.14;
        p.headGroup.rotation.z = Math.sin(phase * 0.9) * 0.12;
      } else {
        const stride = isBoosted ? 0.65 : 0.42;
        p.root.position.y += (0 - p.root.position.y) * dt * 10;
        p.leftLeg.rotation.x = Math.sin(phase) * stride;
        p.rightLeg.rotation.x = -Math.sin(phase) * stride;
        // Outer staff arm plants gently with stride; inner arm swings freely
        if (!isGirl) {
          p.rightArm.rotation.x = -Math.sin(phase) * stride * 0.78;
          p.leftArm.rotation.x = Math.sin(phase) * stride * 0.42 - 0.16;
        } else {
          p.leftArm.rotation.x = -Math.sin(phase) * stride * 0.78;
          p.rightArm.rotation.x = Math.sin(phase) * stride * 0.42 - 0.16;
        }
        p.leftArm.rotation.z += (0 - p.leftArm.rotation.z) * dt * 8;
        p.rightArm.rotation.z += (0 - p.rightArm.rotation.z) * dt * 8;

        // Soft joyful torso bounce & head bob
        p.upperBody.position.y = 0.72 + Math.abs(Math.sin(phase)) * (isBoosted ? 0.085 : 0.048);
        p.upperBody.rotation.z = Math.cos(phase) * (isBoosted ? 0.055 : 0.03);
        p.headGroup.rotation.y = Math.sin(phase * 0.5) * 0.1;
        p.headGroup.rotation.z = Math.cos(phase) * 0.04;

        // Fluttering cloak & swaying gourd/braid!
        p.capePivot.rotation.x = (isBoosted ? 0.26 : 0.12) + Math.sin(phase * 2) * (isBoosted ? 0.11 : 0.05);
        p.gourdGroup.rotation.z = 0.35 + Math.sin(phase) * 0.16;
        if (p.hairBraidPivot) {
          p.hairBraidPivot.rotation.x = 0.15 + Math.abs(Math.sin(phase)) * 0.22;
          p.hairBraidPivot.rotation.z = Math.cos(phase) * 0.14;
        }
      }
    };

    const clock = new THREE.Clock();
    let walkPhase = 0;
    let rafId = null;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const st = stateRef.current;

      // Harmonize girl's tunic color with school's chosen theme smoothly
      if (girlPilgrim.tunicMat) {
        girlPilgrim.tunicMat.color.lerp(new THREE.Color(st.themePrimary), dt * 3.5);
      }

      // Smoothly morph biome colors + time-of-day lighting (Morning vs Golden Sunset)
      const biomeId = getBiomeForKm(st.lapKm).id;
      const targetPal = BIOME_PALETTES[biomeId];
      const currentHour = new Date().getHours();
      const isSunset =
        st.timeMood === 'sunset' || (st.timeMood === 'auto' && currentHour >= 18 && currentHour <= 21);

      scene.background.lerp(isSunset ? SUNSET_OVERRIDE.sky : targetPal.sky, dt * 2.2);
      scene.fog.color.lerp(isSunset ? SUNSET_OVERRIDE.fog : targetPal.fog, dt * 2.2);
      groundMat.color.lerp(targetPal.ground, dt * 2.2);
      pathMat.color.lerp(targetPal.path, dt * 2.2);
      hillFarMat.color.lerp(targetPal.hillFar, dt * 2.2);
      hillNearMat.color.lerp(targetPal.hillNear, dt * 2.2);
      foliageMat1.color.lerp(targetPal.foliage1, dt * 2.2);
      foliageMat2.color.lerp(targetPal.foliage2, dt * 2.2);
      sunLight.color.lerp(isSunset ? SUNSET_OVERRIDE.sunColor : targetPal.sunColor, dt * 2.2);
      cloudMat.color.lerp(isSunset ? SUNSET_OVERRIDE.cloudColor : MORNING_CLOUD, dt * 2.2);
      sunOrb.position.y += ((isSunset ? 9.5 : 19) - sunOrb.position.y) * dt * 2.0;

      // Gentle rounded hill scale by biome
      const hFactor = biomeId === 'castilla' ? 0.42 : biomeId === 'leon_montana' ? 1.38 : biomeId === 'madrid_sierra' ? 1.15 : 0.92;
      hillDomes.forEach(({ mesh, baseY }) => {
        mesh.scale.y += (baseY * hFactor - mesh.scale.y) * dt * 2;
      });

      // Biome roadside prop mix
      scrollingProps.forEach((p) => {
        if (biomeId === 'castilla') {
          p.lushTree.visible = p.idx % 5 === 0;
          p.softPine.visible = false;
          p.bale.visible = p.idx % 2 === 0;
          p.wall.visible = false;
        } else if (biomeId === 'galicia_meta') {
          p.lushTree.visible = true;
          p.softPine.visible = false;
          p.bale.visible = false;
          p.wall.visible = p.idx % 3 === 0;
        } else if (biomeId === 'leon_montana') {
          p.lushTree.visible = p.idx % 2 === 0;
          p.softPine.visible = p.idx % 2 !== 0;
          p.bale.visible = false;
          p.wall.visible = false;
        } else {
          p.lushTree.visible = p.idx % 3 === 0;
          p.softPine.visible = p.idx % 3 !== 0;
          p.bale.visible = false;
          p.wall.visible = false;
        }
      });

      km0Plaque.visible = st.lapKm < 22;
      aqueduct.visible = st.lapKm >= 65 && st.lapKm < 145;
      windmill.visible = st.lapKm >= 145 && st.lapKm < 378;
      palloza.visible = st.lapKm >= 480 && st.lapKm < 575;
      if (windmill.visible) {
        windmillSails.rotation.z -= dt * 0.7;
      }

      if (st.lapKm >= 535) {
        cathedral.visible = true;
        const approach = Math.min(1, (st.lapKm - 535) / (TOTAL_KM - 535));
        const targetZ = -44 + approach * 24;
        cathedral.position.z += (targetZ - cathedral.position.z) * dt * 2.5;
        cathedral.scale.setScalar(0.55 + approach * 0.55);
      } else {
        cathedral.visible = false;
      }

      // Timers
      if (st.boostTimer > 0) st.boostTimer = Math.max(0, st.boostTimer - dt);
      if (st.celebrateTimer > 0) st.celebrateTimer = Math.max(0, st.celebrateTimer - dt);

      const isCelebrating = st.celebrateTimer > 0;
      const isBoosted = st.boostTimer > 0;
      const scrollSpeed = isCelebrating ? 0.6 : isBoosted ? 6.4 : 2.0;
      const walkFreq = isCelebrating ? 9.2 : isBoosted ? 10.6 : 5.0;

      walkPhase += dt * walkFreq;

      // Animate BOTH pilgrims with natural slight phase offset (+1.15 rad) so they feel alive!
      animatePilgrim(boyPilgrim, walkPhase, dt, isBoosted, isCelebrating, false);
      animatePilgrim(girlPilgrim, walkPhase + 1.15, dt, isBoosted, isCelebrating, true);

      // Scroll world backwards (-Z) because pilgrims walk forward (+Z)
      scrollingProps.forEach((p) => {
        p.wrapper.position.z -= dt * scrollSpeed;
        if (p.wrapper.position.z < -30) p.wrapper.position.z += 60;
      });
      pebbles.forEach((pb) => {
        pb.position.z -= dt * scrollSpeed;
        if (pb.position.z < -26) pb.position.z += 52;
      });
      mojon.position.z -= dt * scrollSpeed;
      if (mojon.position.z < -30) mojon.position.z = 26;

      signpost.position.z -= dt * scrollSpeed * 0.72;
      if (signpost.position.z < -28) signpost.position.z = 24;

      clouds.forEach((c, idx) => {
        c.position.x += dt * (0.22 + (idx % 3) * 0.08);
        if (c.position.x > 30) c.position.x = -30;
      });

      // Animate sky birds & trailside butterflies
      birds.forEach((b) => {
        b.phase += dt * 7.5;
        b.group.position.x += dt * b.speed;
        b.group.position.y += Math.sin(b.phase * 0.35) * dt * 0.22;
        if (b.group.position.x > 26) b.group.position.x = -26;
        const flap = Math.sin(b.phase) * 0.45;
        b.wingL.rotation.z = 1.25 + flap;
        b.wingR.rotation.z = -1.25 - flap;
      });

      const showButterflies = biomeId === 'galicia_meta' || biomeId === 'madrid_sierra';
      butterflies.forEach((bf) => {
        bf.group.visible = showButterflies;
        if (!showButterflies) return;
        bf.phase += dt * 11;
        bf.group.position.x = bf.baseX + Math.sin(bf.phase * 0.25) * 0.55;
        bf.group.position.y = bf.baseY + Math.cos(bf.phase * 0.4) * 0.28;
        bf.wL.rotation.y = Math.sin(bf.phase) * 0.85;
        bf.wR.rotation.y = -Math.sin(bf.phase) * 0.85;
      });

      // Spawn & animate cute cartoon footstep dust puffs behind their feet
      dustTimer += dt;
      const dustInterval = isBoosted ? 0.14 : 0.36;
      if (!isCelebrating && dustTimer >= dustInterval) {
        dustTimer = 0;
        const fromBoy = nextDustIdx % 2 === 0;
        spawnFootstepDust(fromBoy ? -0.78 : 0.78, fromBoy ? 0.08 : -0.14, isBoosted);
      }

      dustPuffs.forEach((puff) => {
        if (puff.age < puff.maxAge) {
          puff.age += dt;
          const life = puff.age / puff.maxAge;
          puff.mesh.position.x += puff.vx * dt;
          puff.mesh.position.y += puff.vy * dt;
          puff.mesh.position.z += puff.vz * dt;
          const s = (1 - life) * (isBoosted ? 1.05 : 0.75);
          puff.mesh.scale.setScalar(Math.max(0.01, s));
          if (life >= 1) puff.mesh.visible = false;
        }
      });

      // Golden sparkle bursts when km logged or milestone unlocked
      const shouldSparkle = isBoosted || isCelebrating;
      let anySparkle = false;
      for (let i = 0; i < sparkleCount; i++) {
        spAge[i] += dt;
        if (spAge[i] > 1.35) {
          if (shouldSparkle && Math.random() < (isCelebrating ? 0.28 : 0.16)) {
            spawnSparkle(i, isCelebrating);
            anySparkle = true;
          } else {
            spPos[i * 3 + 1] = -50;
          }
        } else {
          spPos[i * 3] += spVel[i].x * dt;
          spPos[i * 3 + 1] += spVel[i].y * dt;
          spPos[i * 3 + 2] += spVel[i].z * dt;
          spVel[i].y -= dt * (isCelebrating ? 3.4 : 1.7);
          anySparkle = true;
        }
      }
      sparkles.visible = anySparkle;
      spGeo.attributes.position.needsUpdate = true;

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      toonGrad.dispose();
      signTex.dispose();
      km0Tex.dispose();
      signpostUpdaterRef.current = null;
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const biome = getBiomeForKm(lapKm);
  const biomeColor = BIOME_BADGE_COLORS[biome.id] || '#1F5E43';

  const cycleTimeMood = () => {
    setTimeMood((prev) => (prev === 'auto' ? 'morning' : prev === 'morning' ? 'sunset' : 'auto'));
  };

  const moodMeta =
    timeMood === 'sunset'
      ? { label: 'Atardecer', Icon: Sunset }
      : timeMood === 'morning'
        ? { label: 'Mañana', Icon: Sun }
        : { label: 'Luz auto', Icon: Clock };

  return (
    <div
      className={`relative w-full ${heightClass} rounded-2xl overflow-hidden bg-sky-200 select-none`}
    >
      {/* Three.js Canvas Mount */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Mobile-Safe Flex Top Bar (ZERO overlap at 390px, ZERO emojis!) */}
      <div className="absolute inset-x-2.5 sm:inset-x-3 top-2.5 sm:top-3 flex items-start justify-between gap-2 pointer-events-none">
        {/* Left: Biome & Lap */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0 max-w-[56%] sm:max-w-none">
          <div
            className="px-2.5 sm:px-3.5 py-1.5 rounded-full text-white text-[11px] sm:text-xs font-extrabold shadow-md flex items-center gap-1.5 backdrop-blur-sm min-w-0"
            style={{ backgroundColor: `${biomeColor}EB` }}
          >
            <Compass className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="truncate">{biome.name}</span>
            <span className="opacity-85 font-bold hidden md:inline shrink-0">({biome.rangeLabel})</span>
          </div>

          <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 text-slate-800 text-xs font-extrabold shadow-md backdrop-blur-sm">
            <span>Vuelta {currentLap}</span>
            {completedLaps > 0 && (
              <span className="inline-flex items-center gap-1 text-amber-700">
                <Award className="w-3.5 h-3.5 text-amber-500" />
                <span>
                  {completedLaps} {completedLaps === 1 ? 'Camino' : 'Caminos'}
                </span>
              </span>
            )}
          </div>
        </div>

        {/* Right: Lighting Mood + Camera Angle + Recenter */}
        <div className="flex items-center gap-1.5 pointer-events-auto shrink-0">
          <button
            type="button"
            onClick={cycleTimeMood}
            className="px-2.5 py-1.5 rounded-xl bg-white/95 hover:bg-white text-slate-800 text-[11px] sm:text-xs font-extrabold shadow-md flex items-center gap-1 transition cursor-pointer"
            title="Cambiar ambiente de luz: Automático, Mañana soleada o Atardecer dorado"
          >
            <moodMeta.Icon className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span className="hidden md:inline">{moodMeta.label}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleCameraSide}
            className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/95 hover:bg-white text-slate-800 text-[11px] sm:text-xs font-extrabold shadow-md flex items-center gap-1.5 transition cursor-pointer"
            title="Girar cámara para ver a los peregrinos de frente o por detrás"
          >
            {cameraView === 'front' ? (
              <>
                <Backpack className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span className="hidden sm:inline">Ver mochilas</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5 text-sky-700 shrink-0" />
                <span className="hidden sm:inline">Ver de frente</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleRecenter}
            className="p-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-white/95 hover:bg-white text-slate-800 text-xs font-extrabold shadow-md flex items-center gap-1.5 transition cursor-pointer"
            title="Centrar cámara 3D"
            aria-label="Centrar cámara 3D"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Centrar</span>
          </button>
        </div>
      </div>

      {webglError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-emerald-50 text-emerald-950 p-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center mb-3">
            <Footprints className="w-7 h-7" />
          </div>
          <p className="font-display text-xl font-bold">Tu navegador no tiene WebGL 3D activo</p>
          <p className="text-sm font-semibold text-emerald-800 mt-1">
            Puedes usar la pestaña «Mapa» arriba para seguir vuestro avance por toda España.
          </p>
        </div>
      )}

      {/* Bottom Info Pill */}
      <div className="absolute bottom-2.5 sm:bottom-3 inset-x-2.5 sm:inset-x-3 flex items-center justify-between gap-2 pointer-events-none">
        <div className="px-3 py-1.5 rounded-xl bg-slate-900/65 text-white text-[11px] sm:text-xs font-bold backdrop-blur-sm hidden sm:block">
          Arrastra para rotar 360° · Acumulado histórico: {formatNum(totalKm, 1)} km
        </div>
        <div className="px-2.5 py-1 rounded-xl bg-slate-900/65 text-white text-[11px] font-bold backdrop-blur-sm sm:hidden">
          Vuelta {currentLap} · {formatNum(totalKm, 1)} km
        </div>
        {lapKm >= 535 && (
          <div className="px-3 py-1.5 rounded-xl bg-amber-400/95 text-slate-950 text-[11px] sm:text-xs font-extrabold shadow-md flex items-center gap-1.5 ml-auto">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>Catedral de Santiago en el horizonte</span>
          </div>
        )}
      </div>

      {/* Floating Celebration Bubble when km added (zero emojis!) */}
      {floatingBadge && (
        <div
          key={floatingBadge.key}
          className="animate-float-pop absolute left-1/2 top-1/4 z-20 pointer-events-none bg-slate-900/95 text-white px-4 py-2.5 rounded-2xl border-2 border-amber-400 shadow-2xl text-sm sm:text-base font-extrabold whitespace-nowrap flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>+{formatNum(floatingBadge.km, 1)} km</span>
          <span className="text-amber-300">· -{formatNum(floatingBadge.co2, 2)} kg CO₂</span>
          {floatingBadge.who && <span className="text-emerald-300">({floatingBadge.who})</span>}
        </div>
      )}
    </div>
  );
}
