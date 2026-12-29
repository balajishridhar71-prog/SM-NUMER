import * as THREE from 'three';
import type {
  BorrowDiagramData,
  CylinderDiagramData,
  DiagramData,
  GrainSizeDiagramData,
  PhaseDiagramData,
  ProctorDiagramData,
  WaxDiagramData,
} from '../types/soil';
import {
  createBeakerScaleTexture,
  createContactShadowTexture,
  createDraftingGridTexture,
  createSoilTexture,
} from './proceduralTextures';

export interface SceneHandle {
  group: THREE.Group;
  cameraPos: THREE.Vector3;
  target: THREE.Vector3;
  applyState: (explode: number, useCompareB: boolean, dt: number) => boolean; // returns true if still moving
  dispose: () => void;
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
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && !disposedGeos.has(mesh.geometry)) {
      mesh.geometry.dispose();
      disposedGeos.add(mesh.geometry);
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        if (!disposedMats.has(m)) {
          const anyM = m as THREE.MeshStandardMaterial;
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

/* ──────────────── 1. 3D 3-PHASE SOIL PRISM ──────────────── */
function buildPhaseScene(data: PhaseDiagramData, maxAnisotropy: number, isSoftwareGl: boolean): SceneHandle {
  const group = new THREE.Group();
  const soilTex = createSoilTexture('#92400e', '#451a03', '#d97706', maxAnisotropy, 17);

  addContactShadow(group, 4.4, 4.4);

  // Heavy machined base plinth + rubber feet
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.28 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.22 });
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.14, 2.36), metalMat);
  plinth.position.y = 0.07;
  plinth.receiveShadow = true;
  plinth.castShadow = true;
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

  // 4 Vertical corner posts of the laboratory phase prism
  const totalH = 2.8;
  const postGeo = new THREE.CylinderGeometry(0.045, 0.045, totalH + 0.18, 16);
  for (const sx of [-1.04, 1.04]) {
    for (const sz of [-1.04, 1.04]) {
      const post = new THREE.Mesh(postGeo, rimMat);
      post.position.set(sx, 0.14 + (totalH + 0.18) / 2, sz);
      post.castShadow = true;
      group.add(post);
    }
  }

  // Top metallic collar frame
  const topBarX = new THREE.BoxGeometry(2.18, 0.05, 0.06);
  const topBarZ = new THREE.BoxGeometry(0.06, 0.05, 2.18);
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
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    roughness: 0.08,
    metalness: 0.0,
    transparent: true,
    opacity: isSoftwareGl ? 0.62 : 0.72,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    depthWrite: false,
  });
  const airMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    roughness: 0.25,
    metalness: 0.0,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
  });
  const airEdgeMat = new THREE.LineBasicMaterial({ color: 0xd97706 });

  const solidBlock = new THREE.Mesh(new THREE.BoxGeometry(1.92, 1, 1.92), solidMat);
  solidBlock.castShadow = true;
  solidBlock.receiveShadow = true;
  group.add(solidBlock);

  // Embedded mineral grain pebbles on top of solids for realistic silhouette
  const pebbleGeo = new THREE.DodecahedronGeometry(0.085, 0);
  const pebbleMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85, metalness: 0.08 });
  const pebbles = new THREE.InstancedMesh(pebbleGeo, pebbleMat, 28);
  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();
  for (let i = 0; i < 28; i++) {
    const a = (i * 2.3999) % (Math.PI * 2);
    const r = 0.2 + ((i * 0.23) % 0.72);
    dummy.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    const s = 0.7 + (i % 5) * 0.14;
    dummy.scale.set(s, s * 0.65, s * 0.9);
    dummy.rotation.set(i * 0.4, i * 0.8, i * 0.2);
    dummy.updateMatrix();
    pebbles.setMatrixAt(i, dummy.matrix);
    cTmp.setHSL(0.075, 0.55, 0.26 + (i % 4) * 0.05);
    pebbles.setColorAt(i, cTmp);
  }
  pebbles.instanceMatrix.needsUpdate = true;
  if (pebbles.instanceColor) pebbles.instanceColor.needsUpdate = true;
  pebbles.computeBoundingSphere();
  pebbles.frustumCulled = false;
  group.add(pebbles);

  const waterBlock = new THREE.Mesh(new THREE.BoxGeometry(1.92, 1, 1.92), waterMat);
  waterBlock.renderOrder = 2;
  group.add(waterBlock);

  // Crisp meniscus rim on top of water
  const waterRim = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.93, 0.02, 1.93)),
    new THREE.LineBasicMaterial({ color: 0x0284c7 })
  );
  group.add(waterRim);

  const airGeo = new THREE.BoxGeometry(1.92, 1, 1.92);
  const airBlock = new THREE.Mesh(airGeo, airMat);
  airBlock.renderOrder = 3;
  const airWire = new THREE.LineSegments(new THREE.EdgesGeometry(airGeo), airEdgeMat);
  airBlock.add(airWire);
  group.add(airBlock);

  // Subtle floating air bubbles inside Air block
  const bubbleGeo = new THREE.SphereGeometry(0.065, 12, 12);
  const bubbleMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.55 });
  const bubbles = new THREE.InstancedMesh(bubbleGeo, bubbleMat, 12);
  for (let i = 0; i < 12; i++) {
    const px = ((i % 4) - 1.5) * 0.42;
    const pz = (Math.floor(i / 4) - 1) * 0.52;
    const py = ((i % 3) - 1) * 0.18;
    dummy.position.set(px, py, pz);
    dummy.scale.setScalar(0.6 + (i % 3) * 0.28);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    bubbles.setMatrixAt(i, dummy.matrix);
  }
  bubbles.instanceMatrix.needsUpdate = true;
  bubbles.frustumCulled = false;
  airBlock.add(bubbles);

  // Damped animation state
  let curExp = 0;
  let curS = 1, curW = 1, curA = 1;

  const computeHeights = (useB: boolean) => {
    const vs = Math.max(0.01, data.vs);
    const vw = useB && data.compareState ? data.compareState.vwB : data.vw;
    const va = useB && data.compareState ? data.compareState.vaB : data.va;
    const sum = Math.max(0.001, vs + Math.max(0, vw) + Math.max(0, va));
    const hS = (vs / sum) * totalH;
    const hW = (Math.max(0, vw) / sum) * totalH;
    const hA = (Math.max(0, va) / sum) * totalH;
    return { hS, hW, hA };
  };

  const init = computeHeights(false);
  curS = init.hS; curW = init.hW; curA = init.hA;

  const applyPositions = () => {
    const base = 0.14;
    const gap = curExp * 0.48;
    solidBlock.scale.set(1, Math.max(0.02, curS), 1);
    solidBlock.position.y = base + curS / 2;
    pebbles.position.y = base + curS + 0.015;

    const showW = curW > 0.015;
    waterBlock.visible = showW;
    waterRim.visible = showW;
    if (showW) {
      waterBlock.scale.set(1, curW, 1);
      waterBlock.position.y = base + curS + gap + curW / 2;
      waterRim.position.y = base + curS + gap + curW;
    }

    const showA = curA > 0.015;
    airBlock.visible = showA;
    if (showA) {
      airBlock.scale.set(1, curA, 1);
      airBlock.position.y = base + curS + curW + (showW ? gap * 2 : gap) + curA / 2;
    }
  };

  applyPositions();

  return {
    group,
    cameraPos: new THREE.Vector3(3.9, 2.9, 4.4),
    target: new THREE.Vector3(0, 1.45, 0),
    applyState: (explode, useCompareB, dt) => {
      const target = computeHeights(useCompareB);
      const lambda = isSoftwareGl ? 30 : 8;
      curExp = THREE.MathUtils.damp(curExp, explode, lambda, dt);
      curS = THREE.MathUtils.damp(curS, target.hS, lambda, dt);
      curW = THREE.MathUtils.damp(curW, target.hW, lambda, dt);
      curA = THREE.MathUtils.damp(curA, target.hA, lambda, dt);
      applyPositions();
      const moving =
        Math.abs(curExp - explode) > 0.002 ||
        Math.abs(curW - target.hW) > 0.002 ||
        Math.abs(curA - target.hA) > 0.002;
      return moving;
    },
    dispose: () => disposeGroup(group),
  };
}

/* ──────────────── 2. 3D CYLINDRICAL SPECIMEN (B-Q2(ii)) ──────────────── */
function buildCylinderScene(data: CylinderDiagramData, maxAnisotropy: number, isSoftwareGl: boolean): SceneHandle {
  const group = new THREE.Group();
  const soilTex = createSoilTexture('#8b4513', '#3b1d06', '#c27829', maxAnisotropy, 99);
  addContactShadow(group, 4.2, 4.2);

  const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.88, roughness: 0.25 });
  const boltMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.18 });

  // Machined Base Plate
  const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.52, 0.18, 40), steelMat);
  basePlate.position.y = 0.09;
  basePlate.receiveShadow = true;
  basePlate.castShadow = true;
  group.add(basePlate);

  // 4 Tie Rods & Hex Nuts
  const totalH = 2.8;
  const rodGeo = new THREE.CylinderGeometry(0.035, 0.035, totalH + 0.35, 12);
  const nutGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.06, 6);
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const rx = Math.cos(ang) * 1.24;
    const rz = Math.sin(ang) * 1.24;
    const rod = new THREE.Mesh(rodGeo, boltMat);
    rod.position.set(rx, 0.18 + (totalH + 0.35) / 2, rz);
    rod.castShadow = true;
    group.add(rod);
    const nut = new THREE.Mesh(nutGeo, boltMat);
    nut.position.set(rx, 0.18 + totalH + 0.34, rz);
    group.add(nut);
  }

  // Translucent Cutaway Acrylic Cylinder Shell (260° arc so inside layers pop)
  const shellGeo = new THREE.CylinderGeometry(0.95, 0.95, totalH, 40, 1, true, 0.4, Math.PI * 1.48);
  const shellMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: isSoftwareGl ? 0.25 : 0.32,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const shell = new THREE.Mesh(shellGeo, shellMat);
  shell.position.y = 0.18 + totalH / 2;
  shell.renderOrder = 4;
  group.add(shell);

  // Inner phase cylinders scaled to vsCc, vwCc, vaCc
  const sum = Math.max(1, data.vsCc + data.vwCc + data.vaCc);
  const hS = (data.vsCc / sum) * totalH;
  const hW = (data.vwCc / sum) * totalH;
  const hA = (data.vaCc / sum) * totalH;

  const solidCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 0.9, hS, 36),
    new THREE.MeshStandardMaterial({ map: soilTex, roughness: 0.9, metalness: 0.04 })
  );
  solidCyl.castShadow = true;
  solidCyl.receiveShadow = true;
  group.add(solidCyl);

  const waterCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 0.9, Math.max(0.05, hW), 36),
    new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, roughness: 0.08, transparent: true, opacity: 0.72, clearcoat: 1, depthWrite: false })
  );
  waterCyl.renderOrder = 2;
  group.add(waterCyl);

  const airCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 0.9, Math.max(0.05, hA), 36),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.3, transparent: true, opacity: 0.34, depthWrite: false })
  );
  const airWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.CylinderGeometry(0.905, 0.905, Math.max(0.05, hA), 20)),
    new THREE.LineBasicMaterial({ color: 0xd97706 })
  );
  airCyl.add(airWire);
  airCyl.renderOrder = 3;
  group.add(airCyl);

  // Top Steel Loading Cap
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.14, 36), steelMat);
  cap.castShadow = true;
  group.add(cap);

  let curExp = 0;
  const apply = () => {
    const base = 0.18;
    const gap = curExp * 0.42;
    solidCyl.position.y = base + hS / 2;
    waterCyl.position.y = base + hS + gap + hW / 2;
    airCyl.position.y = base + hS + hW + gap * 2 + hA / 2;
    cap.position.y = base + hS + hW + hA + gap * 3 + 0.07;
  };
  apply();

  return {
    group,
    cameraPos: new THREE.Vector3(3.8, 2.7, 4.3),
    target: new THREE.Vector3(0, 1.5, 0),
    applyState: (explode, _b, dt) => {
      curExp = THREE.MathUtils.damp(curExp, explode, isSoftwareGl ? 30 : 8, dt);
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

  // Drafting ground strip
  const groundMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.95 });
  const ground = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.08, 3.0), groundMat);
  ground.position.y = 0.04;
  ground.receiveShadow = true;
  group.add(ground);

  const volScale = Math.max(data.borrowV, data.fillV, 1);
  const bH = Math.max(0.7, (data.borrowV / volScale) * 1.9);
  const fH = Math.max(0.65, (data.fillV / volScale) * 1.6);

  // Left: Borrow Pit Loose Soil Mass + Stakes
  const borrowGrp = new THREE.Group();
  const borrowBlock = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, bH, 1.75),
    new THREE.MeshStandardMaterial({ map: looseTex, roughness: 0.95 })
  );
  borrowBlock.position.y = 0.08 + bH / 2;
  borrowBlock.castShadow = true;
  borrowBlock.receiveShadow = true;
  borrowGrp.add(borrowBlock);

  const stakeGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.45, 8);
  const stakeMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 });
  for (const sx of [-0.82, 0.82]) {
    for (const sz of [-0.82, 0.82]) {
      const s = new THREE.Mesh(stakeGeo, stakeMat);
      s.position.set(sx, 0.08 + bH + 0.16, sz);
      borrowGrp.add(s);
    }
  }
  borrowGrp.position.x = -1.95;
  group.add(borrowGrp);

  // Center: Brushed steel transfer arrow conduit (Constant Vs)
  const arrowGrp = new THREE.Group();
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 1.05, 16),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.85, roughness: 0.25 })
  );
  shaft.rotation.z = Math.PI / 2;
  arrowGrp.add(shaft);
  const head = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.42, 16),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.5, roughness: 0.3 })
  );
  head.rotation.z = -Math.PI / 2;
  head.position.x = 0.64;
  arrowGrp.add(head);
  arrowGrp.position.set(-0.08, 0.95, 0);
  group.add(arrowGrp);

  // Right: Extruded Trapezoidal Highway Embankment
  const fillGrp = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-1.15, 0);
  shape.lineTo(1.15, 0);
  shape.lineTo(0.65, fH);
  shape.lineTo(-0.65, fH);
  shape.closePath();

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, { depth: 1.7, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 });
  extrudeGeo.center();
  const embankment = new THREE.Mesh(extrudeGeo, new THREE.MeshStandardMaterial({ map: denseTex, roughness: 0.88 }));
  embankment.position.y = 0.08 + fH / 2 + 0.04;
  embankment.castShadow = true;
  embankment.receiveShadow = true;
  fillGrp.add(embankment);

  // Roadway asphalt cap along crest
  const road = new THREE.Mesh(
    new THREE.BoxGeometry(1.24, 0.08, 1.76),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78 })
  );
  road.position.y = 0.08 + fH + 0.08;
  fillGrp.add(road);

  // Dashed lane stripe
  for (const lz of [-0.55, 0, 0.55]) {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.02, 0.28),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    stripe.position.set(0, 0.08 + fH + 0.13, lz);
    fillGrp.add(stripe);
  }

  fillGrp.position.x = 1.85;
  group.add(fillGrp);

  let curExp = 0;
  const apply = () => {
    borrowGrp.position.x = -1.95 - curExp * 0.55;
    fillGrp.position.x = 1.85 + curExp * 0.55;
    arrowGrp.position.y = 0.95 + curExp * 0.35;
  };
  apply();

  return {
    group,
    cameraPos: new THREE.Vector3(0.4, 3.3, 6.2),
    target: new THREE.Vector3(0, 0.95, 0),
    applyState: (explode, _b, dt) => {
      curExp = THREE.MathUtils.damp(curExp, explode, isSoftwareGl ? 30 : 8, dt);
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

  // Lab base pedestal
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.35 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 2.2), baseMat);
  base.position.y = 0.07;
  base.receiveShadow = true;
  group.add(base);

  // Retort Stand Rod & Arm
  const standMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.22 });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 3.55, 16), standMat);
  rod.position.set(-1.05, 1.84, -0.35);
  rod.castShadow = true;
  group.add(rod);

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.25, 12), standMat);
  arm.rotation.z = Math.PI / 2;
  arm.position.set(-0.45, 3.25, -0.15);
  group.add(arm);

  // Glass Beaker via LatheGeometry
  const pts = [
    new THREE.Vector2(0, 0.14),
    new THREE.Vector2(0.88, 0.14),
    new THREE.Vector2(0.92, 0.24),
    new THREE.Vector2(0.92, 2.38),
    new THREE.Vector2(1.02, 2.48),
  ];
  const beakerGeo = new THREE.LatheGeometry(pts, 40);
  const beakerMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5f9,
    roughness: 0.06,
    metalness: 0.05,
    transparent: true,
    opacity: isSoftwareGl ? 0.26 : 0.34,
    side: THREE.DoubleSide,
    depthWrite: false,
    clearcoat: 1.0,
  });
  const beaker = new THREE.Mesh(beakerGeo, beakerMat);
  beaker.position.set(0.15, 0, 0);
  beaker.renderOrder = 4;
  group.add(beaker);

  // Graduated ml Scale wrap
  const scaleTex = createBeakerScaleTexture(Math.max(400, Math.ceil(data.displacedMl / 100) * 100 + 100), maxAnisotropy);
  const scaleMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.935, 0.935, 1.85, 36, 1, true, -0.9, 1.8),
    new THREE.MeshBasicMaterial({ map: scaleTex, transparent: true, depthWrite: false, side: THREE.DoubleSide })
  );
  scaleMesh.position.set(0.15, 1.25, 0);
  scaleMesh.renderOrder = 5;
  group.add(scaleMesh);

  // Water Column inside beaker
  const waterCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.87, 0.87, 1.65, 36),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.08, transparent: true, opacity: 0.56, depthWrite: false })
  );
  waterCyl.position.set(0.15, 0.16 + 1.65 / 2, 0);
  waterCyl.renderOrder = 1;
  group.add(waterCyl);

  // V0 & V1 reference rings
  const ringGeo = new THREE.TorusGeometry(0.885, 0.016, 8, 40);
  const v0Ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0x0369a1 }));
  v0Ring.rotation.x = Math.PI / 2;
  v0Ring.position.set(0.15, 1.42, 0);
  group.add(v0Ring);

  const v1Ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0x0284c7 }));
  v1Ring.rotation.x = Math.PI / 2;
  v1Ring.position.set(0.15, 1.81, 0);
  group.add(v1Ring);

  // Irregular Clay Chunk + Wax Coat Halo on wire
  const chunkGrp = new THREE.Group();
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.9, 8), standMat);
  wire.position.y = 0.95;
  chunkGrp.add(wire);

  const soilTex = createSoilTexture('#78350f', '#451a03', '#b45309', maxAnisotropy, 73);
  const clayGeo = new THREE.IcosahedronGeometry(0.36, 2);
  const clayPos = clayGeo.attributes.position;
  for (let i = 0; i < clayPos.count; i++) {
    const vx = clayPos.getX(i), vy = clayPos.getY(i), vz = clayPos.getZ(i);
    const n = 1 + 0.12 * Math.sin(vx * 7 + vy * 5) * Math.cos(vz * 6);
    clayPos.setXYZ(i, vx * n, vy * n * 0.85, vz * n);
  }
  clayGeo.computeVertexNormals();
  const clay = new THREE.Mesh(clayGeo, new THREE.MeshStandardMaterial({ map: soilTex, roughness: 0.92 }));
  clay.castShadow = true;
  chunkGrp.add(clay);

  // Translucent Amber Paraffin Wax Shell
  const waxShell = new THREE.Mesh(
    clayGeo.clone(),
    new THREE.MeshPhysicalMaterial({ color: 0xfbbf24, roughness: 0.25, transparent: true, opacity: 0.45, depthWrite: false })
  );
  waxShell.scale.setScalar(1.18);
  waxShell.renderOrder = 3;
  chunkGrp.add(waxShell);

  chunkGrp.position.set(0.15, 1.0, 0);
  group.add(chunkGrp);

  let curExp = 0;
  const apply = () => {
    chunkGrp.position.y = 1.0 + curExp * 1.45;
    waxShell.position.x = curExp * 0.95;
    waterCyl.scale.y = 1 - curExp * 0.24;
    waterCyl.position.y = 0.16 + (1.65 * waterCyl.scale.y) / 2;
  };
  apply();

  return {
    group,
    cameraPos: new THREE.Vector3(3.4, 2.7, 4.7),
    target: new THREE.Vector3(0.05, 1.55, 0),
    applyState: (explode, _b, dt) => {
      curExp = THREE.MathUtils.damp(curExp, explode, isSoftwareGl ? 30 : 8, dt);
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
  addContactShadow(group, 5.6, 3.8);

  // Base drafting slab
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 0.14, 2.6),
    new THREE.MeshStandardMaterial({ map: gridTex, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -1 })
  );
  slab.position.y = 0.07;
  slab.receiveShadow = true;
  group.add(slab);

  const wMin = Math.max(2, data.omc - 9);
  const wMax = data.omc + 10;
  const gMin = data.mdd - 3.2;
  const gMax = data.zavAtOmc + 1.4;

  const mapX = (w: number) => ((w - wMin) / (wMax - wMin)) * 3.8 - 1.9;
  const mapY = (g: number) => 0.16 + ((g - gMin) / (gMax - gMin)) * 2.25;

  // Back Reference Wall
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 2.55, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 })
  );
  wall.position.set(0, 1.42, -0.85);
  wall.receiveShadow = true;
  group.add(wall);

  // ZAV Ribbon Curve (Red)
  const zavPoints: THREE.Vector3[] = [];
  for (let w = wMin; w <= wMax; w += 0.6) {
    const gz = (data.G * data.gammaW) / (1 + (w / 100) * data.G);
    zavPoints.push(new THREE.Vector3(mapX(w), Math.min(2.6, Math.max(0.18, mapY(gz))), 0.15));
  }
  const zavTube = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(zavPoints), 40, 0.055, 12, false),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.25, metalness: 0.2 })
  );
  zavTube.castShadow = true;
  group.add(zavTube);

  // Proctor Bell Curve (Blue)
  const proctorPoints: THREE.Vector3[] = [];
  for (let w = Math.max(wMin, data.omc - 7); w <= Math.min(wMax, data.omc + 7); w += 0.5) {
    const dw = w - data.omc;
    const g = data.mdd - 0.045 * dw * dw;
    if (g >= gMin) proctorPoints.push(new THREE.Vector3(mapX(w), mapY(g), -0.2));
  }
  const proctorTube = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(proctorPoints), 40, 0.075, 14, false),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.25, metalness: 0.3 })
  );
  proctorTube.castShadow = true;
  group.add(proctorTube);

  // Translucent Air Void Gap Curtain Wall between MDD & ZAV
  const px = mapX(data.omc);
  const pyMdd = mapY(data.mdd);
  const pyZav = mapY(data.zavAtOmc);

  const mddPin = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 20, 20),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.4, roughness: 0.2 })
  );
  mddPin.position.set(px, pyMdd, -0.2);
  group.add(mddPin);

  const zavPin = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 20, 20),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.4, roughness: 0.2 })
  );
  zavPin.position.set(px, pyZav, 0.15);
  group.add(zavPin);

  const gapBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, Math.max(0.05, pyZav - pyMdd), 12),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3 })
  );
  gapBar.position.set(px, (pyMdd + pyZav) / 2, -0.025);
  group.add(gapBar);

  let curExp = 0;
  const apply = () => {
    zavTube.position.z = curExp * 0.45;
    zavPin.position.z = 0.15 + curExp * 0.45;
    proctorTube.position.z = -curExp * 0.3;
    mddPin.position.z = -0.2 - curExp * 0.3;
  };
  apply();

  return {
    group,
    cameraPos: new THREE.Vector3(3.1, 2.7, 5.1),
    target: new THREE.Vector3(0, 1.2, -0.1),
    applyState: (explode, _b, dt) => {
      curExp = THREE.MathUtils.damp(curExp, explode, isSoftwareGl ? 30 : 8, dt);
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
  addContactShadow(group, 4.0, 4.0);

  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a017, metalness: 0.88, roughness: 0.24 });
  const meshScreenMat = new THREE.MeshStandardMaterial({ color: 0x78716c, metalness: 0.7, roughness: 0.45 });
  const soilMat = new THREE.MeshStandardMaterial({ map: soilTex, roughness: 0.92 });

  const tiers = [...data.rows].sort((a, b) => a.sizeMm - b.sizeMm); // Bottom (75µm) to Top (2mm)
  const panGroup = new THREE.Group();
  const panOuter = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.26, 36), brassMat);
  panOuter.position.y = 0.13;
  panOuter.castShadow = true;
  panOuter.receiveShadow = true;
  panGroup.add(panOuter);
  group.add(panGroup);

  const sieveGroups: THREE.Group[] = [panGroup];
  const maxRet = Math.max(...tiers.map((t) => t.retainedG), 1);

  for (let i = 0; i < tiers.length; i++) {
    const r = tiers[i];
    const sg = new THREE.Group();

    // Open Brass Ring
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.28, 36, 1, true), brassMat);
    ring.material = brassMat.clone();
    (ring.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    ring.position.y = 0.14;
    ring.castShadow = true;
    sg.add(ring);

    // Inner wire screen disk
    const screen = new THREE.Mesh(new THREE.CylinderGeometry(1.13, 1.13, 0.025, 28), meshScreenMat);
    screen.position.y = 0.04;
    sg.add(screen);

    // Actual Soil Retained mound scaled proportionally to retainedG!
    const fracH = 0.03 + (r.retainedG / maxRet) * 0.18;
    const mound = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.12, fracH, 28), soilMat);
    mound.position.y = 0.05 + fracH / 2;
    sg.add(mound);

    group.add(sg);
    sieveGroups.push(sg);
  }

  let curExp = 0.35; // Start slightly fanned so every retained soil mound is visible immediately!
  const apply = () => {
    const baseSpacing = 0.29;
    const extra = curExp * 0.42;
    for (let i = 0; i < sieveGroups.length; i++) {
      sieveGroups[i].position.y = i * (baseSpacing + extra);
    }
  };
  apply();

  return {
    group,
    cameraPos: new THREE.Vector3(4.2, 3.6, 5.2),
    target: new THREE.Vector3(0, 1.85, 0),
    applyState: (explode, _b, dt) => {
      const targetExp = 0.22 + explode * 0.78;
      curExp = THREE.MathUtils.damp(curExp, targetExp, isSoftwareGl ? 30 : 8, dt);
      apply();
      return Math.abs(curExp - targetExp) > 0.002;
    },
    dispose: () => disposeGroup(group),
  };
}

export function canRender3D(diagram: DiagramData): boolean {
  return (
    diagram.kind === 'phase' ||
    diagram.kind === 'cylinder' ||
    diagram.kind === 'borrow' ||
    diagram.kind === 'wax' ||
    diagram.kind === 'proctor' ||
    diagram.kind === 'grain-size'
  );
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
    default:
      return null;
  }
}
