import * as THREE from 'three';
import type {
  BorrowDiagramData,
  CoarseClassificationDiagramData,
  CylinderDiagramData,
  DiagramData,
  GrainSizeDiagramData,
  PhaseDiagramData,
  PlasticityDiagramData,
  ProctorDiagramData,
  WaxDiagramData,
} from '../types/soil';
import {
  createBeakerScaleTexture,
  createContactShadowTexture,
  createDraftingGridTexture,
  createLabelSprite,
  createMeshScreenTexture,
  createSoilTexture,
} from './proceduralTextures';

export interface SceneHandle {
  group: THREE.Group;
  cameraPos: THREE.Vector3;
  target: THREE.Vector3;
  applyState: (explode: number, useCompareB: boolean, dt: number) => boolean; // returns true if still moving
  dispose: () => void;
}

const _dummy = new THREE.Object3D();
const _cTmp = new THREE.Color();

function safeNum(val: number, fallback = 0): number {
  return Number.isFinite(val) ? val : fallback;
}

function fmtShort(val: number, dec = 2): string {
  if (!Number.isFinite(val)) return '0';
  if (Math.abs(val) >= 1000) return val.toLocaleString('en-US', { maximumFractionDigits: 0 });
  return val.toFixed(dec);
}

function addContactShadow(group: THREE.Group, width: number, depth: number, y = 0.002) {
  const tex = createContactShadowTexture();
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 0.9,
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), mat);
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = y;
  group.add(plane);
}

function disposeGroup(group: THREE.Group) {
  const disposedGeos = new Set<THREE.BufferGeometry>();
  const disposedMats = new Set<THREE.Material>();
  const disposedTexs = new Set<THREE.Texture>();
  group.traverse((obj) => {
    const anyObj = obj as THREE.Mesh;
    if (anyObj.geometry && !disposedGeos.has(anyObj.geometry)) {
      anyObj.geometry.dispose();
      disposedGeos.add(anyObj.geometry);
    }
    if (anyObj.material) {
      const mats = Array.isArray(anyObj.material) ? anyObj.material : [anyObj.material];
      for (const m of mats) {
        if (!disposedMats.has(m)) {
          const anyM = m as THREE.MeshStandardMaterial & THREE.SpriteMaterial;
          if (anyM.map && !disposedTexs.has(anyM.map)) {
            anyM.map.dispose();
            disposedTexs.add(anyM.map);
          }
          m.dispose();
          disposedMats.add(m);
        }
      }
    }
  });
}

/* ──────────────── 1. 3D 3-PHASE SOIL PRISM (10 problems) ──────────────── */
function buildPhaseScene(data: PhaseDiagramData, maxAnisotropy: number, isSoftwareGl: boolean): SceneHandle {
  const group = new THREE.Group();
  const soilTex = createSoilTexture('#92400e', '#451a03', '#d97706', maxAnisotropy, 17);

  addContactShadow(group, 4.4, 4.4);

  const metalMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.3 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.24 });

  // Heavy machined base plinth + rubber feet
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.14, 2.36), metalMat);
  plinth.position.y = 0.07;
  plinth.receiveShadow = true;
  plinth.castShadow = !isSoftwareGl;
  group.add(plinth);

  const footGeo = new THREE.CylinderGeometry(0.12, 0.14, 0.05, 16);
  const footMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9, metalness: 0.05 });
  for (const sx of [-0.95, 0.95]) {
    for (const sz of [-0.95, 0.95]) {
      const foot = new THREE.Mesh(footGeo, footMat);
      foot.position.set(sx, 0.025, sz);
      group.add(foot);
    }
  }

  // 4 Vertical corner posts
  const totalH = 2.6;
  const postGeo = new THREE.CylinderGeometry(0.042, 0.042, totalH + 0.18, 16);
  for (const sx of [-1.04, 1.04]) {
    for (const sz of [-1.04, 1.04]) {
      const post = new THREE.Mesh(postGeo, rimMat);
      post.position.set(sx, 0.14 + (totalH + 0.18) / 2, sz);
      post.castShadow = !isSoftwareGl;
      group.add(post);
    }
  }

  // Top collar bars
  const topBarX = new THREE.BoxGeometry(2.16, 0.05, 0.06);
  const topBarZ = new THREE.BoxGeometry(0.06, 0.05, 2.16);
  const topY = 0.14 + totalH + 0.16;
  const barN = new THREE.Mesh(topBarX, rimMat); barN.position.set(0, topY, -1.04); group.add(barN);
  const barS = new THREE.Mesh(topBarX, rimMat); barS.position.set(0, topY, 1.04); group.add(barS);
  const barW = new THREE.Mesh(topBarZ, rimMat); barW.position.set(-1.04, topY, 0); group.add(barW);
  const barE = new THREE.Mesh(topBarZ, rimMat); barE.position.set(1.04, topY, 0); group.add(barE);

  const solidMat = new THREE.MeshStandardMaterial({
    map: soilTex,
    roughness: 0.92,
    metalness: 0.04,
  });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    roughness: 0.12,
    metalness: 0.05,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const airMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    roughness: 0.3,
    metalness: 0.0,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  const airEdgeMat = new THREE.LineBasicMaterial({ color: 0xd97706 });

  const solidBlock = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1, 1.9), solidMat);
  solidBlock.castShadow = !isSoftwareGl;
  solidBlock.receiveShadow = true;
  group.add(solidBlock);

  // Embedded mineral pebbles on top of solids
  const pebbleGeo = new THREE.DodecahedronGeometry(0.08, 0);
  const pebbleMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85, metalness: 0.08 });
  const pebbles = new THREE.InstancedMesh(pebbleGeo, pebbleMat, 28);
  for (let i = 0; i < 28; i++) {
    const a = (i * 2.3999) % (Math.PI * 2);
    const r = 0.18 + ((i * 0.23) % 0.68);
    _dummy.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    const s = 0.65 + (i % 5) * 0.14;
    _dummy.scale.set(s, s * 0.65, s * 0.9);
    _dummy.rotation.set(i * 0.4, i * 0.8, i * 0.2);
    _dummy.updateMatrix();
    pebbles.setMatrixAt(i, _dummy.matrix);
    _cTmp.setHSL(0.075, 0.55, 0.26 + (i % 4) * 0.05);
    pebbles.setColorAt(i, _cTmp);
  }
  pebbles.instanceMatrix.needsUpdate = true;
  if (pebbles.instanceColor) pebbles.instanceColor.needsUpdate = true;
  pebbles.computeBoundingSphere();
  pebbles.frustumCulled = false;
  group.add(pebbles);

  const waterBlock = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1, 1.9), waterMat);
  waterBlock.renderOrder = 2;
  group.add(waterBlock);

  const waterRim = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.91, 0.02, 1.91)),
    new THREE.LineBasicMaterial({ color: 0x0284c7 })
  );
  waterRim.renderOrder = 3;
  group.add(waterRim);

  // Separate unscaled wireframe outline & floating bubbles (never stretched vertically!)
  const airBlock = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1, 1.9), airMat);
  airBlock.renderOrder = 3;
  group.add(airBlock);

  const airWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.9, 1, 1.9)),
    airEdgeMat
  );
  airWire.renderOrder = 4;
  group.add(airWire);

  const bubbleGeo = new THREE.SphereGeometry(0.06, 12, 12);
  const bubbleMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.2,
    metalness: 0.1,
    transparent: true,
    opacity: 0.65,
  });
  const bubbleCoords = Array.from({ length: 12 }, (_, i) => ({
    x: ((i % 4) - 1.5) * 0.40,
    z: (Math.floor(i / 4) - 1) * 0.48,
    yFrac: 0.22 + ((i * 37) % 100) / 160,
    s: 0.65 + (i % 3) * 0.22,
  }));
  const bubbles = new THREE.InstancedMesh(bubbleGeo, bubbleMat, bubbleCoords.length);
  bubbles.renderOrder = 4;
  bubbles.frustumCulled = false;
  group.add(bubbles);

  // Crisp 3D phase labels on the right side
  const labelSolids = createLabelSprite(`Solids: ${fmtShort(data.vs)} ${data.volumeUnit}`, {
    bg: '#fef3c7', border: '#92400e', color: '#451a03', scaleY: 0.26,
  });
  const labelWater = createLabelSprite(`Water: ${fmtShort(data.vw)} ${data.volumeUnit}`, {
    bg: '#e0f2fe', border: '#0284c7', color: '#0c4a6e', scaleY: 0.26,
  });
  const labelAir = createLabelSprite(`Air: ${fmtShort(data.va)} ${data.volumeUnit}`, {
    bg: '#fffbeb', border: '#d97706', color: '#78350f', scaleY: 0.26,
  });
  group.add(labelSolids, labelWater, labelAir);

  const computeHeights = (useB: boolean) => {
    const vs = Math.max(0.001, safeNum(data.vs, 0.5));
    const vwRaw = useB && data.compareState ? data.compareState.vwB : data.vw;
    const vaRaw = useB && data.compareState ? data.compareState.vaB : data.va;
    const vw = Math.max(0, safeNum(vwRaw, 0));
    const va = Math.max(0, safeNum(vaRaw, 0));
    const sum = Math.max(0.001, vs + vw + va);
    return {
      hS: (vs / sum) * totalH,
      hW: (vw / sum) * totalH,
      hA: (va / sum) * totalH,
      vw,
      va,
    };
  };

  let curExp = 0;
  let init = computeHeights(false);
  let curS = init.hS;
  let curW = init.hW;
  let curA = init.hA;

  const applyPositions = (useB: boolean) => {
    const base = 0.14;
    const gap = curExp * 0.34;
    const labelX = 1.72;

    solidBlock.scale.set(1, Math.max(0.03, curS), 1);
    solidBlock.position.y = base + curS / 2;
    pebbles.visible = curS > 0.08;
    pebbles.position.y = base + curS + 0.01;
    labelSolids.position.set(labelX, base + Math.max(0.14, curS / 2), 0);

    const showW = curW > 0.02;
    waterBlock.visible = showW;
    waterRim.visible = showW;
    labelWater.visible = showW;
    if (showW) {
      waterBlock.scale.set(1, curW, 1);
      waterBlock.position.y = base + curS + gap + curW / 2;
      waterRim.position.y = base + curS + gap + curW;
      labelWater.position.set(labelX, base + curS + gap + curW / 2, 0);
    }

    const showA = curA > 0.02;
    airBlock.visible = showA;
    airWire.visible = showA;
    bubbles.visible = showA && curA > 0.18;
    labelAir.visible = showA;
    if (showA) {
      const airBottom = base + curS + curW + (showW ? gap * 2 : gap);
      airBlock.scale.set(1, curA, 1);
      airBlock.position.y = airBottom + curA / 2;
      airWire.scale.set(1, curA, 1);
      airWire.position.y = airBottom + curA / 2;
      labelAir.position.set(labelX, airBottom + curA / 2, 0);

      if (bubbles.visible) {
        for (let i = 0; i < bubbleCoords.length; i++) {
          const b = bubbleCoords[i];
          _dummy.position.set(b.x, airBottom + Math.min(curA - 0.08, Math.max(0.08, b.yFrac * curA)), b.z);
          _dummy.scale.setScalar(b.s);
          _dummy.rotation.set(0, 0, 0);
          _dummy.updateMatrix();
          bubbles.setMatrixAt(i, _dummy.matrix);
        }
        bubbles.instanceMatrix.needsUpdate = true;
        bubbles.computeBoundingSphere();
      }
    }

    // Update top collar slightly if exploded so bars frame the separated phases
    const stackTop = base + curS + curW + curA + (showW && showA ? gap * 2 : showW || showA ? gap : 0);
    const frameTop = Math.max(topY, stackTop + 0.12);
    barN.position.y = frameTop;
    barS.position.y = frameTop;
    barW.position.y = frameTop;
    barE.position.y = frameTop;

    // Slight visual hint on label opacity when compare B is active
    if (useB && data.compareState) {
      (labelWater.material as THREE.SpriteMaterial).opacity = 1;
    }
  };

  applyPositions(false);

  return {
    group,
    cameraPos: new THREE.Vector3(4.3, 2.85, 5.2),
    target: new THREE.Vector3(0.28, 1.45, 0),
    applyState: (explode, useCompareB, dt) => {
      const target = computeHeights(useCompareB);
      if (dt >= 5 || isSoftwareGl) {
        curExp = explode;
        curS = target.hS;
        curW = target.hW;
        curA = target.hA;
        applyPositions(useCompareB);
        return false;
      }
      const lambda = 10;
      curExp = THREE.MathUtils.damp(curExp, explode, lambda, dt);
      curS = THREE.MathUtils.damp(curS, target.hS, lambda, dt);
      curW = THREE.MathUtils.damp(curW, target.hW, lambda, dt);
      curA = THREE.MathUtils.damp(curA, target.hA, lambda, dt);
      applyPositions(useCompareB);
      return (
        Math.abs(curExp - explode) > 0.002 ||
        Math.abs(curS - target.hS) > 0.002 ||
        Math.abs(curW - target.hW) > 0.002 ||
        Math.abs(curA - target.hA) > 0.002
      );
    },
    dispose: () => disposeGroup(group),
  };
}

/* ──────────────── 2. 3D CYLINDRICAL SPECIMEN (B-Q2(ii)) ──────────────── */
function buildCylinderScene(data: CylinderDiagramData, maxAnisotropy: number, isSoftwareGl: boolean): SceneHandle {
  const group = new THREE.Group();
  const soilTex = createSoilTexture('#8b4513', '#3b1d06', '#c27829', maxAnisotropy, 99);
  addContactShadow(group, 4.2, 4.2);

  const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.85, roughness: 0.28 });
  const boltMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.2 });

  const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.48, 0.18, 40), steelMat);
  basePlate.position.y = 0.09;
  basePlate.receiveShadow = true;
  basePlate.castShadow = !isSoftwareGl;
  group.add(basePlate);

  const totalH = 2.55;
  const rodGeo = new THREE.CylinderGeometry(0.035, 0.035, totalH + 0.35, 12);
  const nutGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.06, 6);
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const rx = Math.cos(ang) * 1.2;
    const rz = Math.sin(ang) * 1.2;
    const rod = new THREE.Mesh(rodGeo, boltMat);
    rod.position.set(rx, 0.18 + (totalH + 0.35) / 2, rz);
    rod.castShadow = !isSoftwareGl;
    group.add(rod);
    const nut = new THREE.Mesh(nutGeo, boltMat);
    nut.position.set(rx, 0.18 + totalH + 0.34, rz);
    group.add(nut);
  }

  // Translucent Cutaway Acrylic Cylinder Shell (open front)
  const shellGeo = new THREE.CylinderGeometry(0.95, 0.95, totalH, 40, 1, true, 0.5, Math.PI * 1.4);
  const shellMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.12,
    metalness: 0.1,
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const shell = new THREE.Mesh(shellGeo, shellMat);
  shell.position.y = 0.18 + totalH / 2;
  shell.renderOrder = 4;
  group.add(shell);

  const vs = Math.max(0.1, safeNum(data.vsCc, 1));
  const vw = Math.max(0.1, safeNum(data.vwCc, 0.5));
  const va = Math.max(0.1, safeNum(data.vaCc, 0.5));
  const sum = vs + vw + va;
  const hS = (vs / sum) * totalH;
  const hW = (vw / sum) * totalH;
  const hA = (va / sum) * totalH;

  const solidCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.89, 0.89, Math.max(0.05, hS), 36),
    new THREE.MeshStandardMaterial({ map: soilTex, roughness: 0.9, metalness: 0.04 })
  );
  solidCyl.castShadow = !isSoftwareGl;
  solidCyl.receiveShadow = true;
  group.add(solidCyl);

  const waterCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.89, 0.89, Math.max(0.05, hW), 36),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.12, transparent: true, opacity: 0.72, depthWrite: false })
  );
  waterCyl.renderOrder = 2;
  group.add(waterCyl);

  const airCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.89, 0.89, Math.max(0.05, hA), 36),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.3, transparent: true, opacity: 0.35, depthWrite: false })
  );
  const airWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.CylinderGeometry(0.9, 0.9, Math.max(0.05, hA), 20)),
    new THREE.LineBasicMaterial({ color: 0xd97706 })
  );
  airCyl.add(airWire);
  airCyl.renderOrder = 3;
  group.add(airCyl);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 0.14, 36), steelMat);
  cap.castShadow = !isSoftwareGl;
  group.add(cap);

  const lblDim = createLabelSprite(`∅${data.diameterMm} × ${data.heightMm} mm`, {
    bg: '#f1f5f9', border: '#334155', color: '#0f172a', scaleY: 0.24,
  });
  const lblS = createLabelSprite(`Solids: ${fmtShort(data.vsCc, 1)} cc`, {
    bg: '#fef3c7', border: '#92400e', color: '#451a03', scaleY: 0.24,
  });
  const lblW = createLabelSprite(`Water: ${fmtShort(data.vwCc, 1)} cc`, {
    bg: '#e0f2fe', border: '#0284c7', color: '#0c4a6e', scaleY: 0.24,
  });
  const lblA = createLabelSprite(`Air: ${fmtShort(data.vaCc, 1)} cc`, {
    bg: '#fffbeb', border: '#d97706', color: '#78350f', scaleY: 0.24,
  });
  group.add(lblDim, lblS, lblW, lblA);

  let curExp = 0;
  const apply = () => {
    const base = 0.18;
    const gap = curExp * 0.3;
    solidCyl.position.y = base + hS / 2;
    waterCyl.position.y = base + hS + gap + hW / 2;
    airCyl.position.y = base + hS + hW + gap * 2 + hA / 2;
    cap.position.y = base + hS + hW + hA + gap * 3 + 0.07;

    lblS.position.set(1.65, solidCyl.position.y, 0);
    lblW.position.set(1.65, waterCyl.position.y, 0);
    lblA.position.set(1.65, airCyl.position.y, 0);
    lblDim.position.set(0, cap.position.y + 0.34, 0);
  };
  apply();

  return {
    group,
    cameraPos: new THREE.Vector3(4.3, 2.7, 5.1),
    target: new THREE.Vector3(0.25, 1.5, 0),
    applyState: (explode, _b, dt) => {
      if (dt >= 5 || isSoftwareGl) {
        curExp = explode;
        apply();
        return false;
      }
      curExp = THREE.MathUtils.damp(curExp, explode, 10, dt);
      apply();
      return Math.abs(curExp - explode) > 0.002;
    },
    dispose: () => disposeGroup(group),
  };
}

/* ──────────────── 3. 3D BORROW-PIT TO EMBANKMENT (B-Q6, C-Q3) ──────────────── */
function buildBorrowScene(data: BorrowDiagramData, maxAnisotropy: number, isSoftwareGl: boolean): SceneHandle {
  const group = new THREE.Group();
  const looseTex = createSoilTexture('#b45309', '#78350f', '#f59e0b', maxAnisotropy, 31);
  const denseTex = createSoilTexture('#78350f', '#451a03', '#a16207', maxAnisotropy, 57);
  addContactShadow(group, 6.8, 3.6);

  const ground = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.08, 3.1),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.95 })
  );
  ground.position.y = 0.04;
  ground.receiveShadow = true;
  group.add(ground);

  const volScale = Math.max(safeNum(data.borrowV, 1), safeNum(data.fillV, 1), 1);
  const bH = Math.max(0.65, (safeNum(data.borrowV, 1) / volScale) * 1.85);
  const fH = Math.max(0.55, (safeNum(data.fillV, 1) / volScale) * 1.55);

  const borrowGrp = new THREE.Group();
  const borrowBlock = new THREE.Mesh(
    new THREE.BoxGeometry(1.72, bH, 1.72),
    new THREE.MeshStandardMaterial({ map: looseTex, roughness: 0.95 })
  );
  borrowBlock.position.y = 0.08 + bH / 2;
  borrowBlock.castShadow = !isSoftwareGl;
  borrowBlock.receiveShadow = true;
  borrowGrp.add(borrowBlock);

  const stakeGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.42, 8);
  const stakeMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 });
  for (const sx of [-0.78, 0.78]) {
    for (const sz of [-0.78, 0.78]) {
      const s = new THREE.Mesh(stakeGeo, stakeMat);
      s.position.set(sx, 0.08 + bH + 0.16, sz);
      borrowGrp.add(s);
    }
  }
  const lblBorrow = createLabelSprite(`Borrow: ${fmtShort(data.borrowV, 0)} m³`, {
    bg: '#fef3c7', border: '#b45309', color: '#451a03', scaleY: 0.28,
  });
  lblBorrow.position.set(0, 0.08 + bH + 0.65, 0);
  borrowGrp.add(lblBorrow);
  borrowGrp.position.x = -1.95;
  group.add(borrowGrp);

  // Center transfer arrow conduit
  const arrowGrp = new THREE.Group();
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 1.05, 16),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.28 })
  );
  shaft.rotation.z = Math.PI / 2;
  arrowGrp.add(shaft);
  const head = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.42, 16),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.45, roughness: 0.3 })
  );
  head.rotation.z = -Math.PI / 2;
  head.position.x = 0.64;
  arrowGrp.add(head);
  const lblVs = createLabelSprite(`Vs = ${fmtShort(data.solidsV, 0)} m³`, {
    bg: '#0f172a', border: '#0284c7', color: '#ffffff', scaleY: 0.24,
  });
  lblVs.position.set(0.06, 0.44, 0);
  arrowGrp.add(lblVs);
  arrowGrp.position.set(-0.08, 0.95, 0);
  group.add(arrowGrp);

  // Right: Trapezoidal Highway Embankment
  const fillGrp = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-1.12, 0);
  shape.lineTo(1.12, 0);
  shape.lineTo(0.64, fH);
  shape.lineTo(-0.64, fH);
  shape.closePath();

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.66,
    bevelEnabled: true,
    bevelSize: 0.04,
    bevelThickness: 0.04,
    bevelSegments: 2,
  });
  extrudeGeo.center();
  const embankment = new THREE.Mesh(
    extrudeGeo,
    new THREE.MeshStandardMaterial({ map: denseTex, roughness: 0.88 })
  );
  embankment.position.y = 0.08 + fH / 2 + 0.04;
  embankment.castShadow = !isSoftwareGl;
  embankment.receiveShadow = true;
  fillGrp.add(embankment);

  const road = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 0.08, 1.72),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78 })
  );
  road.position.y = 0.08 + fH + 0.08;
  fillGrp.add(road);

  const stripeGeo = new THREE.BoxGeometry(0.06, 0.02, 0.28);
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  for (const lz of [-0.55, 0, 0.55]) {
    const stripe = new THREE.Mesh(stripeGeo, stripeMat);
    stripe.position.set(0, 0.08 + fH + 0.13, lz);
    fillGrp.add(stripe);
  }
  const lblFill = createLabelSprite(`Fill: ${fmtShort(data.fillV, 0)} m³`, {
    bg: '#ecfdf5', border: '#059669', color: '#064e3b', scaleY: 0.28,
  });
  lblFill.position.set(0, 0.08 + fH + 0.62, 0);
  fillGrp.add(lblFill);
  fillGrp.position.x = 1.85;
  group.add(fillGrp);

  let curExp = 0;
  const apply = () => {
    borrowGrp.position.x = -1.95 - curExp * 0.4;
    fillGrp.position.x = 1.85 + curExp * 0.4;
    arrowGrp.position.y = 0.95 + curExp * 0.28;
  };
  apply();

  return {
    group,
    cameraPos: new THREE.Vector3(0.4, 3.2, 6.7),
    target: new THREE.Vector3(0, 1.0, 0),
    applyState: (explode, _b, dt) => {
      if (dt >= 5 || isSoftwareGl) {
        curExp = explode;
        apply();
        return false;
      }
      curExp = THREE.MathUtils.damp(curExp, explode, 10, dt);
      apply();
      return Math.abs(curExp - explode) > 0.002;
    },
    dispose: () => disposeGroup(group),
  };
}

/* ──────────────── 4. 3D PARAFFIN WAX IMMERSION BEAKER (C-Q4) ──────────────── */
function buildWaxScene(data: WaxDiagramData, maxAnisotropy: number, isSoftwareGl: boolean): SceneHandle {
  const group = new THREE.Group();
  addContactShadow(group, 4.2, 4.2);

  const baseMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.35 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 2.2), baseMat);
  base.position.y = 0.07;
  base.receiveShadow = true;
  group.add(base);

  const standMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.88, roughness: 0.24 });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 3.45, 16), standMat);
  rod.position.set(-1.05, 1.8, -0.3);
  rod.castShadow = !isSoftwareGl;
  group.add(rod);

  const armY = 3.2;
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.25, 12), standMat);
  arm.rotation.z = Math.PI / 2;
  arm.position.set(-0.45, armY, 0);
  group.add(arm);

  // Clamp hub
  const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.38), baseMat);
  clamp.position.set(-1.05, armY, -0.15);
  group.add(clamp);

  // Borosilicate glass beaker
  const pts = [
    new THREE.Vector2(0, 0.14),
    new THREE.Vector2(0.88, 0.14),
    new THREE.Vector2(0.92, 0.24),
    new THREE.Vector2(0.92, 2.34),
    new THREE.Vector2(1.02, 2.44),
  ];
  const beaker = new THREE.Mesh(
    new THREE.LatheGeometry(pts, 40),
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.12,
      metalness: 0.08,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  beaker.position.set(0.15, 0, 0);
  beaker.renderOrder = 4;
  group.add(beaker);

  // Graduated ml scale wrap
  const maxScaleMl = Math.max(400, Math.ceil(safeNum(data.displacedMl, 355) / 100) * 100 + 100);
  const scaleTex = createBeakerScaleTexture(maxScaleMl, maxAnisotropy);
  const scaleMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.935, 0.935, 1.85, 36, 1, true, -0.9, 1.8),
    new THREE.MeshBasicMaterial({ map: scaleTex, transparent: true, depthWrite: false, side: THREE.DoubleSide })
  );
  scaleMesh.position.set(0.15, 1.25, 0);
  scaleMesh.renderOrder = 5;
  group.add(scaleMesh);

  // Water column
  const waterBaseH = 1.65;
  const waterCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.87, 0.87, waterBaseH, 36),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.12, transparent: true, opacity: 0.56, depthWrite: false })
  );
  waterCyl.position.set(0.15, 0.16 + waterBaseH / 2, 0);
  waterCyl.renderOrder = 1;
  group.add(waterCyl);

  const ringGeo = new THREE.TorusGeometry(0.885, 0.018, 8, 40);
  const v0Ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0x0369a1 }));
  v0Ring.rotation.x = Math.PI / 2;
  v0Ring.position.set(0.15, 1.42, 0);
  group.add(v0Ring);

  const v1Ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0x0284c7 }));
  v1Ring.rotation.x = Math.PI / 2;
  v1Ring.position.set(0.15, 1.81, 0);
  group.add(v1Ring);

  // Hanging wire dynamically sized from armY down to clay center!
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 8), standMat);
  wire.position.set(0.15, 2.0, 0);
  group.add(wire);

  // Clay lump + wax shell
  const chunkGrp = new THREE.Group();
  const soilTex = createSoilTexture('#78350f', '#451a03', '#b45309', maxAnisotropy, 73);
  const clayGeo = new THREE.IcosahedronGeometry(0.35, 2);
  const clayPos = clayGeo.attributes.position;
  for (let i = 0; i < clayPos.count; i++) {
    const vx = clayPos.getX(i), vy = clayPos.getY(i), vz = clayPos.getZ(i);
    const n = 1 + 0.11 * Math.sin(vx * 7 + vy * 5) * Math.cos(vz * 6);
    clayPos.setXYZ(i, vx * n, vy * n * 0.85, vz * n);
  }
  clayGeo.computeVertexNormals();
  const clay = new THREE.Mesh(clayGeo, new THREE.MeshStandardMaterial({ map: soilTex, roughness: 0.92 }));
  clay.castShadow = !isSoftwareGl;
  chunkGrp.add(clay);

  const waxShell = new THREE.Mesh(
    clayGeo.clone(),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, transparent: true, opacity: 0.48, depthWrite: false })
  );
  waxShell.scale.setScalar(1.19);
  waxShell.renderOrder = 3;
  chunkGrp.add(waxShell);

  chunkGrp.position.set(0.15, 0.98, 0);
  group.add(chunkGrp);

  const lblDelta = createLabelSprite(`ΔV = ${fmtShort(data.displacedMl, 1)} ml`, {
    bg: '#e0f2fe', border: '#0284c7', color: '#0c4a6e', scaleY: 0.25,
  });
  lblDelta.position.set(1.55, 1.62, 0);
  const lblWax = createLabelSprite(`Wax: ${fmtShort(data.waxVolCc, 2)} cc`, {
    bg: '#fef3c7', border: '#d97706', color: '#78350f', scaleY: 0.24,
  });
  lblWax.position.set(1.55, 1.0, 0);
  group.add(lblDelta, lblWax);

  let curExp = 0;
  const apply = () => {
    const chunkY = 0.98 + curExp * 1.25;
    chunkGrp.position.y = chunkY;
    waxShell.position.x = curExp * 0.85;
    lblWax.position.set(1.55, chunkY, 0);

    // Keep wire spanning cleanly from armY down to chunkY (no poking through arm!)
    const wireLen = Math.max(0.12, armY - chunkY);
    wire.scale.y = wireLen;
    wire.position.y = chunkY + wireLen / 2;

    const wScale = 1 - curExp * 0.24;
    waterCyl.scale.y = wScale;
    waterCyl.position.y = 0.16 + (waterBaseH * wScale) / 2;
  };
  apply();

  return {
    group,
    cameraPos: new THREE.Vector3(3.9, 2.75, 5.2),
    target: new THREE.Vector3(0.25, 1.55, 0),
    applyState: (explode, _b, dt) => {
      if (dt >= 5 || isSoftwareGl) {
        curExp = explode;
        apply();
        return false;
      }
      curExp = THREE.MathUtils.damp(curExp, explode, 10, dt);
      apply();
      return Math.abs(curExp - explode) > 0.002;
    },
    dispose: () => disposeGroup(group),
  };
}

/* ──────────────── 5. 3D PROCTOR & ZAV CURVE (B-Q9) ──────────────── */
function buildProctorScene(data: ProctorDiagramData, maxAnisotropy: number, isSoftwareGl: boolean): SceneHandle {
  const group = new THREE.Group();
  const gridTex = createDraftingGridTexture(maxAnisotropy);
  addContactShadow(group, 5.8, 3.8);

  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(5.0, 0.14, 2.6),
    new THREE.MeshStandardMaterial({ map: gridTex, roughness: 0.82 })
  );
  slab.position.y = 0.07;
  slab.receiveShadow = true;
  group.add(slab);

  const omc = safeNum(data.omc, 15);
  const mdd = safeNum(data.mdd, 17.8);
  const G = Math.max(0.5, safeNum(data.G, 2.67));
  const gammaW = Math.max(1, safeNum(data.gammaW, 9.81));
  const zavAtOmc = safeNum(data.zavAtOmc, (G * gammaW) / (1 + (omc / 100) * G));

  const wMin = Math.max(1, omc - 9);
  const wMax = Math.max(wMin + 4, omc + 10);
  const gMin = Math.min(mdd, zavAtOmc) - 3.2;
  const gMax = Math.max(mdd, zavAtOmc) + 1.8;
  const gSpan = Math.max(1.0, gMax - gMin);

  const mapX = (w: number) => ((w - wMin) / (wMax - wMin)) * 3.8 - 1.9;
  const mapY = (g: number) => 0.18 + Math.max(0, Math.min(2.35, ((g - gMin) / gSpan) * 2.25));

  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 2.55, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 })
  );
  wall.position.set(0, 1.42, -0.82);
  wall.receiveShadow = true;
  group.add(wall);

  // Clean coordinate axes
  const axisMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.6 });
  const xAxis = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 4.1, 10), axisMat);
  xAxis.rotation.z = Math.PI / 2;
  xAxis.position.set(0.05, 0.16, -0.74);
  group.add(xAxis);
  const yAxis = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.4, 10), axisMat);
  yAxis.position.set(-1.95, 1.36, -0.74);
  group.add(yAxis);

  // ZAV curve (guaranteed >= 2 points)
  const zavPoints: THREE.Vector3[] = [];
  for (let i = 0; i <= 24; i++) {
    const w = wMin + (i / 24) * (wMax - wMin);
    const gz = (G * gammaW) / (1 + (w / 100) * G);
    zavPoints.push(new THREE.Vector3(mapX(w), mapY(gz), 0.18));
  }
  const zavTube = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(zavPoints), 40, 0.055, 12, false),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.28, metalness: 0.2 })
  );
  zavTube.castShadow = !isSoftwareGl;
  group.add(zavTube);

  // Proctor bell curve (guaranteed >= 2 points)
  const proctorPoints: THREE.Vector3[] = [];
  const pMin = Math.max(wMin, omc - 7);
  const pMax = Math.min(wMax, omc + 7);
  for (let i = 0; i <= 24; i++) {
    const w = pMin + (i / 24) * Math.max(2, pMax - pMin);
    const dw = w - omc;
    const g = mdd - 0.045 * dw * dw;
    proctorPoints.push(new THREE.Vector3(mapX(w), mapY(Math.max(gMin + 0.05, g)), -0.2));
  }
  const proctorTube = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(proctorPoints), 40, 0.072, 14, false),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.25, metalness: 0.25 })
  );
  proctorTube.castShadow = !isSoftwareGl;
  group.add(proctorTube);

  const px = mapX(omc);
  const pyMdd = mapY(mdd);
  const pyZav = mapY(zavAtOmc);

  const mddPin = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 20, 20),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.35, roughness: 0.22 })
  );
  mddPin.position.set(px, pyMdd, -0.2);
  group.add(mddPin);

  const zavPin = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 20, 20),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.35, roughness: 0.22 })
  );
  zavPin.position.set(px, pyZav, 0.18);
  group.add(zavPin);

  const gapH = Math.max(0.06, Math.abs(pyZav - pyMdd));
  const gapBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, gapH, 12),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3 })
  );
  gapBar.position.set(px, (pyMdd + pyZav) / 2, -0.01);
  group.add(gapBar);

  const lblMdd = createLabelSprite(`MDD ${fmtShort(mdd, 1)}`, {
    bg: '#dbeafe', border: '#1d4ed8', color: '#1e3a8a', scaleY: 0.24,
  });
  const lblZav = createLabelSprite(`ZAV ${fmtShort(zavAtOmc, 2)}`, {
    bg: '#fee2e2', border: '#dc2626', color: '#7f1d1d', scaleY: 0.24,
  });
  const lblW = createLabelSprite(`Water Content w (%)`, {
    bg: '#f1f5f9', border: '#64748b', color: '#0f172a', scaleY: 0.22,
  });
  lblW.position.set(0.1, 0.2, 1.05);
  group.add(lblMdd, lblZav, lblW);

  let curExp = 0;
  const apply = () => {
    zavTube.position.z = curExp * 0.42;
    zavPin.position.z = 0.18 + curExp * 0.42;
    proctorTube.position.z = -curExp * 0.28;
    mddPin.position.z = -0.2 - curExp * 0.28;
    lblZav.position.set(px + 0.72, pyZav + 0.22, 0.18 + curExp * 0.42);
    lblMdd.position.set(px - 0.68, pyMdd - 0.16, -0.2 - curExp * 0.28);
  };
  apply();

  return {
    group,
    cameraPos: new THREE.Vector3(2.8, 2.7, 5.8),
    target: new THREE.Vector3(0, 1.2, -0.1),
    applyState: (explode, _b, dt) => {
      if (dt >= 5 || isSoftwareGl) {
        curExp = explode;
        apply();
        return false;
      }
      curExp = THREE.MathUtils.damp(curExp, explode, 10, dt);
      apply();
      return Math.abs(curExp - explode) > 0.002;
    },
    dispose: () => disposeGroup(group),
  };
}

/* ──────────────── 6. 3D BRASS IS SIEVE STACK TOWER (C-Q2) ──────────────── */
function buildSieveStackScene(data: GrainSizeDiagramData, maxAnisotropy: number, isSoftwareGl: boolean): SceneHandle {
  const group = new THREE.Group();
  const soilTex = createSoilTexture('#a16207', '#713f12', '#eab308', maxAnisotropy, 121);
  const screenTex = createMeshScreenTexture(maxAnisotropy);
  addContactShadow(group, 4.2, 4.2);

  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a017, metalness: 0.85, roughness: 0.26 });
  const brassDoubleMat = new THREE.MeshStandardMaterial({
    color: 0xd4a017,
    metalness: 0.85,
    roughness: 0.26,
    side: THREE.DoubleSide,
  });
  const meshScreenMat = new THREE.MeshStandardMaterial({ map: screenTex, metalness: 0.65, roughness: 0.5 });
  const soilMat = new THREE.MeshStandardMaterial({ map: soilTex, roughness: 0.92 });

  const tiers = [...data.rows].sort((a, b) => a.sizeMm - b.sizeMm); // Bottom (75µm) to Top (2mm)
  const panGroup = new THREE.Group();
  const panOuter = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.16, 0.22, 36), brassMat);
  panOuter.position.y = 0.11;
  panOuter.castShadow = !isSoftwareGl;
  panOuter.receiveShadow = true;
  panGroup.add(panOuter);
  const panLbl = createLabelSprite('Pan (Fines)', {
    bg: '#fef9c3', border: '#a16207', color: '#422006', scaleY: 0.20,
  });
  panLbl.position.set(1.78, 0.11, 0);
  panGroup.add(panLbl);
  group.add(panGroup);

  const sieveGroups: THREE.Group[] = [panGroup];
  const maxRet = Math.max(...tiers.map((t) => safeNum(t.retainedG, 0)), 1);

  for (let i = 0; i < tiers.length; i++) {
    const r = tiers[i];
    const sg = new THREE.Group();

    const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.16, 0.24, 36, 1, true), brassDoubleMat);
    ring.position.y = 0.12;
    ring.castShadow = !isSoftwareGl;
    sg.add(ring);

    const screen = new THREE.Mesh(new THREE.CylinderGeometry(1.11, 1.11, 0.024, 28), meshScreenMat);
    screen.position.y = 0.035;
    sg.add(screen);

    const fracH = 0.025 + (safeNum(r.retainedG, 0) / maxRet) * 0.16;
    const mound = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 1.1, fracH, 28), soilMat);
    mound.position.y = 0.045 + fracH / 2;
    sg.add(mound);

    const lbl = createLabelSprite(`${r.label}: ${fmtShort(r.retainedG, 0)}g`, {
      bg: '#ffffff', border: '#b45309', color: '#451a03', scaleY: 0.20,
    });
    lbl.position.set(1.78, 0.12, 0);
    sg.add(lbl);

    group.add(sg);
    sieveGroups.push(sg);
  }

  let curExp = 0.24;
  const apply = () => {
    const baseSpacing = 0.26;
    const extra = curExp * 0.28;
    for (let i = 0; i < sieveGroups.length; i++) {
      sieveGroups[i].position.y = i * (baseSpacing + extra);
    }
  };
  apply();

  return {
    group,
    cameraPos: new THREE.Vector3(4.6, 3.6, 6.2),
    target: new THREE.Vector3(0.45, 1.65, 0),
    applyState: (explode, _b, dt) => {
      const targetExp = 0.22 + explode * 0.78;
      if (dt >= 5 || isSoftwareGl) {
        curExp = targetExp;
        apply();
        return false;
      }
      curExp = THREE.MathUtils.damp(curExp, targetExp, 10, dt);
      apply();
      return Math.abs(curExp - targetExp) > 0.002;
    },
    dispose: () => disposeGroup(group),
  };
}

/* ──────────────── 7. 3D IS 1498 PLASTICITY CHART & ATTERBERG BAR (A-Q10, A-Q20) ──────────────── */
function buildPlasticityScene(data: PlasticityDiagramData, maxAnisotropy: number, isSoftwareGl: boolean): SceneHandle {
  const group = new THREE.Group();
  const gridTex = createDraftingGridTexture(maxAnisotropy);
  addContactShadow(group, 6.0, 4.4);

  // Base IS 1498 Chart Deck (wL: 0..80 -> X: -2.2..2.2, IP: 0..60 -> Z: 1.4..-1.4)
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(5.0, 0.16, 3.4),
    new THREE.MeshStandardMaterial({ map: gridTex, roughness: 0.85 })
  );
  deck.position.y = 0.08;
  deck.receiveShadow = true;
  group.add(deck);

  const mapX = (wL: number) => ((Math.max(0, Math.min(80, wL)) / 80) * 4.4) - 2.2;
  const mapZ = (ip: number) => 1.3 - ((Math.max(0, Math.min(60, ip)) / 60) * 2.6);

  // Raised vertical divider ridges at wL = 35% and wL = 50%
  const ridgeMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.4, metalness: 0.4 });
  for (const wMark of [35, 50]) {
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.08, 2.65), ridgeMat);
    ridge.position.set(mapX(wMark), 0.18, 0);
    group.add(ridge);
    const lbl = createLabelSprite(`wL=${wMark}%`, {
      bg: '#f1f5f9', border: '#64748b', color: '#334155', scaleY: 0.18,
    });
    lbl.position.set(mapX(wMark), 0.34, 1.45);
    group.add(lbl);
  }

  // Zone floor label sprites
  const zones = [
    { txt: 'CL', wL: 24, ip: 16 },
    { txt: 'CI', wL: 42, ip: 27 },
    { txt: 'CH', wL: 64, ip: 42 },
    { txt: 'ML', wL: 27, ip: 3 },
    { txt: 'MI', wL: 42, ip: 8 },
    { txt: 'MH', wL: 64, ip: 14 },
  ];
  for (const z of zones) {
    const sp = createLabelSprite(z.txt, {
      bg: 'rgba(241,245,249,0.88)', border: '#cbd5e1', color: '#475569', scaleY: 0.2,
    });
    sp.position.set(mapX(z.wL), 0.22, mapZ(z.ip));
    group.add(sp);
  }

  // Raised Red Translucent A-Line Wall: IP = 0.73(wL - 20) from wL=20 to wL=80
  const ax1 = mapX(20), az1 = mapZ(0);
  const ax2 = mapX(80), az2 = mapZ(0.73 * 60);
  const dx = ax2 - ax1, dz = az2 - az1;
  const aLen = Math.hypot(dx, dz);
  const aWall = new THREE.Mesh(
    new THREE.BoxGeometry(aLen, 0.55, 0.05),
    new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.25,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
    })
  );
  aWall.position.set((ax1 + ax2) / 2, 0.43, (az1 + az2) / 2);
  aWall.rotation.y = -Math.atan2(dz, dx);
  group.add(aWall);

  const aLbl = createLabelSprite('A-Line: 0.73(wL−20)', {
    bg: '#fee2e2', border: '#dc2626', color: '#7f1d1d', scaleY: 0.2,
  });
  aLbl.position.set(mapX(62), 0.92, mapZ(0.73 * 42));
  group.add(aLbl);

  // Soil data marker pillars
  const pointPins: { grp: THREE.Group; baseH: number }[] = [];
  for (let i = 0; i < data.points.length; i++) {
    const pt = data.points[i];
    const pGrp = new THREE.Group();
    const h = 0.45 + (Math.max(10, safeNum(pt.wL, 40)) / 80) * 1.15;
    const color = new THREE.Color(pt.color || '#7c3aed');
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.25, metalness: 0.28 });

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, h, 16), mat);
    stem.position.y = 0.16 + h / 2;
    stem.castShadow = !isSoftwareGl;
    pGrp.add(stem);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 20), mat);
    head.position.y = 0.16 + h + 0.06;
    pGrp.add(head);

    const lbl = createLabelSprite(`${pt.label} (${pt.symbol})`, {
      bg: '#ffffff', border: pt.color || '#7c3aed', color: '#0f172a', scaleY: 0.24,
    });
    lbl.position.set(0, 0.16 + h + 0.42, 0);
    pGrp.add(lbl);

    pGrp.position.set(mapX(pt.wL), 0, mapZ(pt.IP));
    group.add(pGrp);
    pointPins.push({ grp: pGrp, baseH: h });
  }

  // Optional Front 3D Atterberg Consistency Bar (A-Q10)
  let barGrp: THREE.Group | null = null;
  if (data.consistencyBar) {
    const b = data.consistencyBar;
    const maxW = Math.max(b.wL + 15, b.w + 10, 80);
    const barW = 4.4;
    const toX = (val: number) => (Math.max(0, Math.min(maxW, val)) / maxW) * barW - barW / 2;

    barGrp = new THREE.Group();
    const xP = toX(b.wP);
    const xL = toX(b.wL);
    const xW = toX(b.w);

    const addSeg = (x0: number, x1: number, hex: number) => {
      const len = Math.max(0.08, x1 - x0);
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(len, 0.24, 0.42),
        new THREE.MeshStandardMaterial({ color: hex, roughness: 0.45 })
      );
      m.position.set((x0 + x1) / 2, 0.28, 1.98);
      barGrp!.add(m);
    };
    addSeg(-barW / 2, xP, 0xfde68a); // Solid / Semi-solid
    addSeg(xP, xL, 0xc4b5fd);       // Plastic
    addSeg(xL, barW / 2, 0x7dd3fc); // Liquid

    // Natural w marker pin
    const marker = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 0.3, 12),
      new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.3 })
    );
    marker.rotation.x = Math.PI;
    marker.position.set(xW, 0.58, 1.98);
    barGrp.add(marker);

    const wLbl = createLabelSprite(`w = ${b.w}% (IL=${fmtShort(b.IL, 2)})`, {
      bg: '#ffe4e6', border: '#e11d48', color: '#881337', scaleY: 0.22,
    });
    wLbl.position.set(xW, 0.92, 1.98);
    barGrp.add(wLbl);

    group.add(barGrp);
  }

  let curExp = 0;
  const apply = () => {
    aWall.position.y = 0.43 + curExp * 0.45;
    aLbl.position.y = 0.92 + curExp * 0.45;
    for (const pp of pointPins) {
      pp.grp.position.y = curExp * 0.25;
    }
    if (barGrp) barGrp.position.z = curExp * 0.35;
  };
  apply();

  return {
    group,
    cameraPos: new THREE.Vector3(3.6, 3.8, 5.4),
    target: new THREE.Vector3(0, 0.65, data.consistencyBar ? 0.35 : 0),
    applyState: (explode, _b, dt) => {
      if (dt >= 5 || isSoftwareGl) {
        curExp = explode;
        apply();
        return false;
      }
      curExp = THREE.MathUtils.damp(curExp, explode, 10, dt);
      apply();
      return Math.abs(curExp - explode) > 0.002;
    },
    dispose: () => disposeGroup(group),
  };
}

/* ──────────────── 8. 3D IS 1498 COARSE CLASSIFICATION COLUMNS (B-Q8(ii)) ──────────────── */
function buildCoarseClassScene(data: CoarseClassificationDiagramData, maxAnisotropy: number, isSoftwareGl: boolean): SceneHandle {
  const group = new THREE.Group();
  const sandTex = createSoilTexture('#0284c7', '#0369a1', '#38bdf8', maxAnisotropy, 11);
  const gravelTex = createSoilTexture('#92400e', '#451a03', '#b45309', maxAnisotropy, 44);
  addContactShadow(group, 5.8, 3.6);

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.16, 2.8),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.34 })
  );
  plinth.position.y = 0.08;
  plinth.receiveShadow = true;
  group.add(plinth);

  const maxH = 2.25;
  const cols = [
    { label: `Gravel: ${data.gravelPct}%`, pct: data.gravelPct, x: -1.65, color: 0x92400e, map: gravelTex },
    { label: `Sand: ${data.sandPct}%`, pct: data.sandPct, x: 0, color: 0x0284c7, map: sandTex },
    { label: `Fines: ${data.finesPct}%`, pct: data.finesPct, x: 1.65, color: 0xf97316, map: null },
  ];

  const colGroups: THREE.Group[] = [];
  for (const c of cols) {
    const cg = new THREE.Group();
    const h = Math.max(0.08, (Math.max(0, safeNum(c.pct, 0)) / 100) * maxH);
    const mat = c.map
      ? new THREE.MeshStandardMaterial({ map: c.map, roughness: 0.85, metalness: 0.05 })
      : new THREE.MeshStandardMaterial({ color: c.color, roughness: 0.72, metalness: 0.05 });

    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, h, 32), mat);
    bar.position.y = 0.16 + h / 2;
    bar.castShadow = !isSoftwareGl;
    bar.receiveShadow = true;
    cg.add(bar);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.57, 0.025, 8, 32),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.25 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.16 + h;
    cg.add(rim);

    const lbl = createLabelSprite(c.label, {
      bg: '#ffffff', border: `#${c.color.toString(16).padStart(6, '0')}`, color: '#0f172a', scaleY: 0.24,
    });
    lbl.position.set(0, 0.16 + h + 0.34, 0);
    cg.add(lbl);

    cg.position.x = c.x;
    group.add(cg);
    colGroups.push(cg);
  }

  // Front checklist status beacons (Emerald = PASS, Rose = FAIL)
  const checkCount = Math.max(1, data.checks.length);
  for (let i = 0; i < data.checks.length; i++) {
    const chk = data.checks[i];
    const bx = (i - (checkCount - 1) / 2) * 1.15;
    const hex = chk.pass ? 0x10b981 : 0xf43f5e;
    const beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.16, 0.16, 16),
      new THREE.MeshStandardMaterial({ color: hex, roughness: 0.3, metalness: 0.25 })
    );
    beacon.position.set(bx, 0.24, 0.98);
    group.add(beacon);

    const lbl = createLabelSprite(`${chk.pass ? '✓' : '✗'} ${chk.value}`, {
      bg: chk.pass ? '#ecfdf5' : '#fff1f2',
      border: chk.pass ? '#059669' : '#e11d48',
      color: chk.pass ? '#064e3b' : '#881337',
      scaleY: 0.19,
    });
    lbl.position.set(bx, 0.56, 0.98);
    group.add(lbl);
  }

  const grpLbl = createLabelSprite(`IS 1498: ${data.classification}`, {
    bg: '#0f172a', border: '#64748b', color: '#ffffff', scaleY: 0.28,
  });
  grpLbl.position.set(0, 2.55, -0.55);
  group.add(grpLbl);

  let curExp = 0;
  const apply = () => {
    colGroups[0].position.x = -1.65 - curExp * 0.45;
    colGroups[2].position.x = 1.65 + curExp * 0.45;
    colGroups[1].position.y = curExp * 0.3;
  };
  apply();

  return {
    group,
    cameraPos: new THREE.Vector3(2.8, 2.8, 5.9),
    target: new THREE.Vector3(0, 1.05, 0.1),
    applyState: (explode, _b, dt) => {
      if (dt >= 5 || isSoftwareGl) {
        curExp = explode;
        apply();
        return false;
      }
      curExp = THREE.MathUtils.damp(curExp, explode, 10, dt);
      apply();
      return Math.abs(curExp - explode) > 0.002;
    },
    dispose: () => disposeGroup(group),
  };
}

export function canRender3D(_diagram: DiagramData): boolean {
  return true;
}

export function buildSceneForDiagram(
  diagram: DiagramData,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): SceneHandle | null {
  switch (diagram.kind) {
    case 'phase':
      return buildPhaseScene(diagram, maxAnisotropy, isSoftwareGl);
    case 'cylinder':
      return buildCylinderScene(diagram, maxAnisotropy, isSoftwareGl);
    case 'borrow':
      return buildBorrowScene(diagram, maxAnisotropy, isSoftwareGl);
    case 'wax':
      return buildWaxScene(diagram, maxAnisotropy, isSoftwareGl);
    case 'proctor':
      return buildProctorScene(diagram, maxAnisotropy, isSoftwareGl);
    case 'grain-size':
      return buildSieveStackScene(diagram, maxAnisotropy, isSoftwareGl);
    case 'plasticity':
      return buildPlasticityScene(diagram, maxAnisotropy, isSoftwareGl);
    case 'coarse-class':
      return buildCoarseClassScene(diagram, maxAnisotropy, isSoftwareGl);
    default:
      return null;
  }
}
