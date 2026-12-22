/* =========================================================
   GempaEdu — Scene kelas virtual 3D (Three.js)
   ========================================================= */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

(function () {
  "use strict";

  const stage = document.getElementById("sim-stage");
  const canvas = document.getElementById("scene-canvas");
  if (!stage || !canvas) return;

  let renderer, scene, camera, controls, clock;
  let roomGroup, dust, dustMaterial;
  let boardTexture;
  const characters = [];
  const rosters = [];
  const state = {
    shaking: false,
    shakeTime: 0,
    savedCam: new THREE.Vector3(),
    savedTarget: new THREE.Vector3(),
    crouchTarget: 0,
    evac: false,
    assembly: false,
    evacStart: 0,
    activeId: null,
    ready: false
  };

  const ASSEMBLY = { x: 11.7, z: 1.2, radius: 1.05 };
  const DOOR_INSIDE = { x: 7.15, z: 1.6 };
  const DOOR_OUTSIDE = { x: 8.8, z: 1.6 };
  /* ---- Lingkungan simulasi (kelas / desa OKU Timur / permukiman) ---- */
  let currentEnv = "kelas";
  let ENV_ANCHORS = {
    kelas: { doorIn: DOOR_INSIDE, doorOut: DOOR_OUTSIDE, assembly: ASSEMBLY, cam: { pos: [10.6, 8.4, 16.2], target: [2.1, 1.35, 0.7] } },
    desa: { doorIn: { x: 6.0, z: 0.4 }, doorOut: { x: 7.6, z: 0.4 }, assembly: { x: 11.6, z: 0.6, radius: 1.05 }, cam: { pos: [11.5, 9.5, 15.5], target: [2.2, 1.1, 0.9] } },
    kota: { doorIn: { x: 5.8, z: 0.4 }, doorOut: { x: 7.4, z: 0.4 }, assembly: { x: 11.4, z: 0.8, radius: 1.05 }, cam: { pos: [11.0, 9.0, 15.0], target: [2.0, 1.1, 0.9] } }
  };
  let anchors = ENV_ANCHORS.kelas;

  const clockRef = { t: 0 };

  /* ---------------- helpers ---------------- */
  /* Gaya kartun: toon shading 3 tingkat (seperti film animasi) */
  let toonGradient = null;
  function toonMap() {
    if (!toonGradient) {
      toonGradient = new THREE.DataTexture(new Uint8Array([70, 150, 255]), 3, 1, THREE.RedFormat);
      toonGradient.minFilter = THREE.NearestFilter;
      toonGradient.magFilter = THREE.NearestFilter;
      toonGradient.generateMipmaps = false;
      toonGradient.needsUpdate = true;
    }
    return toonGradient;
  }

  function mat(color, options) {
    const opts = options || {};
    const props = {
      color: color,
      gradientMap: toonMap()
    };
    if (opts.transparent) props.transparent = true;
    if (opts.opacity !== undefined) props.opacity = opts.opacity;
    if (opts.side !== undefined) props.side = opts.side;
    if (opts.map !== undefined) props.map = opts.map;
    if (opts.emissive !== undefined) props.emissive = opts.emissive;
    return new THREE.MeshToonMaterial(props);
  }

  function roundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function labelSprite(text, accent) {
    const c = document.createElement("canvas");
    c.width = 320;
    c.height = 84;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = "rgba(4, 18, 43, 0.88)";
    roundedRect(ctx, 8, 8, 304, 68, 22);
    ctx.fill();
    ctx.strokeStyle = accent || "#2dd4bf";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = accent || "#2dd4bf";
    ctx.beginPath();
    ctx.arc(34, 42, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 30px 'Plus Jakarta Sans', Arial, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 52, 43);

    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(1.55, 0.41, 1);
    return sprite;
  }

  function signSprite(text, bg, fg) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 160;
    const ctx = c.getContext("2d");
    ctx.fillStyle = bg;
    roundedRect(ctx, 6, 6, 500, 148, 24);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.35)";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.font = "bold 54px 'Plus Jakarta Sans', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 256, 84);
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(2.5, 0.78, 1);
    return sprite;
  }

  function boardTextureMake() {
    const c = document.createElement("canvas");
    c.width = 1200;
    c.height = 560;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 10;
    ctx.strokeRect(18, 18, c.width - 36, c.height - 36);

    ctx.fillStyle = "#047857";
    ctx.font = "bold 74px 'Plus Jakarta Sans', Arial, sans-serif";
    ctx.fillText("FISIKA GEMPA", 62, 116);

    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(62, 140, 120, 10);

    ctx.fillStyle = "#334155";
    ctx.font = "500 38px 'Plus Jakarta Sans', Arial, sans-serif";
    ctx.fillText("Gelombang P  →  Gelombang S  →  Permukaan", 62, 218);

    ctx.fillStyle = "#047857";
    ctx.font = "bold 44px 'Plus Jakarta Sans', Arial, sans-serif";
    ctx.fillText("Drop  ·  Cover  ·  Hold On", 62, 306);

    ctx.strokeStyle = "#059669";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    const baseY = 430;
    ctx.moveTo(70, baseY);
    const wave = [0, -14, 22, -46, 34, -12, 8, -34, 30, -8, 4, -22, 16, 0];
    wave.forEach(function (v, i) { ctx.lineTo(70 + i * 34, baseY + v); });
    ctx.lineTo(70 + wave.length * 34, baseY);
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "500 26px 'Plus Jakarta Sans', Arial, sans-serif";
    ctx.fillText("log E ≈ 4,8 + 1,5 M   ·   vS = √(μ/ρ)", 690, 430);

    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.arc(1160, 80, 12, 0, Math.PI * 2);
    ctx.fill();

    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  }

  /* ---------------- environment ---------------- */
  function buildRoom() {
    roomGroup = new THREE.Group();
    scene.add(roomGroup);

    // room floor
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.24, 12),
      mat(0xf3ddab, { roughness: 0.9 })
    );
    floor.position.set(0, -0.12, 0);
    roomGroup.add(floor);

    const grid = new THREE.GridHelper(16, 16, 0xd9b075, 0xe6c48e);
    grid.position.y = 0.012;
    grid.material.transparent = true;
    grid.material.opacity = 0.32;
    roomGroup.add(grid);

    // back wall
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(16, 5, 0.24),
      mat(0xfff1c4, { roughness: 0.85 })
    );
    backWall.position.set(0, 2.5, -6);
    roomGroup.add(backWall);

    // left wall
    const leftWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 5, 12),
      mat(0xffe9b3, { roughness: 0.85 })
    );
    leftWall.position.set(-8, 2.5, 0);
    roomGroup.add(leftWall);

    // right wall with doorway (gap z 0.3 .. 2.9)
    const rightA = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5, 6.3), mat(0xffe9b3));
    rightA.position.set(8, 2.5, -2.85);
    roomGroup.add(rightA);

    const rightB = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5, 3.1), mat(0xffe9b3));
    rightB.position.set(8, 2.5, 4.45);
    roomGroup.add(rightB);

    // doorway frame
    const frameMat = mat(0x2f9e77, { roughness: 0.6 });
    [-0.05, 3.05].forEach(function (z) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.1, 0.16), frameMat);
      post.position.set(8, 1.55, z);
      roomGroup.add(post);
    });
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 3.3), frameMat);
    lintel.position.set(8, 3.14, 1.5);
    roomGroup.add(lintel);

    // exit sign
    const exitSign = signSprite("EXIT", "#059669", "#ecfdf5");
    exitSign.position.set(7.55, 3.65, 1.5);
    exitSign.scale.set(1.5, 0.47, 1);
    roomGroup.add(exitSign);

    // exterior ground + assembly point
    const outside = new THREE.Mesh(
      new THREE.BoxGeometry(12, 0.2, 12),
      mat(0x0b352c, { roughness: 1 })
    );
    outside.position.set(13.6, -0.1, 0);
    roomGroup.add(outside);

    const path = new THREE.Mesh(
      new THREE.BoxGeometry(7, 0.02, 2.4),
      mat(0x5fb98d, { roughness: 0.95 })
    );
    path.position.set(11.5, 0.01, 1.6);
    roomGroup.add(path);

    const circle = new THREE.Mesh(
      new THREE.CircleGeometry(1.5, 48),
      new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
    );
    circle.rotation.x = -Math.PI / 2;
    circle.position.set(ASSEMBLY.x, 0.025, ASSEMBLY.z);
    roomGroup.add(circle);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.36, 1.5, 48),
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(ASSEMBLY.x, 0.03, ASSEMBLY.z);
    roomGroup.add(ring);

    const assemblySign = signSprite("TITIK KUMPUL", "#065f46", "#d1fae5");
    assemblySign.position.set(ASSEMBLY.x, 2.3, ASSEMBLY.z + 0.3);
    assemblySign.scale.set(2.4, 0.75, 1);
    roomGroup.add(assemblySign);

    // whiteboard
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(6.95, 3.2, 0.1),
      mat(0x27674a, { roughness: 0.6 })
    );
    frame.position.set(0, 2.95, -5.84);
    roomGroup.add(frame);

    boardTexture = boardTextureMake();
    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(6.6, 3.0),
      new THREE.MeshBasicMaterial({ map: boardTexture })
    );
    board.position.set(0, 2.95, -5.78);
    roomGroup.add(board);

    const tray = new THREE.Mesh(new THREE.BoxGeometry(2, 0.08, 0.18), mat(0x94a3b8));
    tray.position.set(0, 1.4, -5.72);
    roomGroup.add(tray);

    // windows on back wall
    const windowMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x1d63c9,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.1
    });
    [-5.9, 5.9].forEach(function (x) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.5), windowMat);
      win.position.set(x, 3.3, -5.86);
      roomGroup.add(win);

      const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.7, 0.08), mat(0xe8f6ff, { roughness: 0.5 }));
      winFrame.position.set(x, 3.3, -5.9);
      roomGroup.add(winFrame);

      const barV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.55, 0.1), mat(0x9fd9bb));
      barV.position.set(x, 3.3, -5.8);
      roomGroup.add(barV);
      const barH = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.06, 0.1), mat(0x9fd9bb));
      barH.position.set(x, 3.3, -5.8);
      roomGroup.add(barH);
    });

    // clock
    const clockFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.4, 32),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    );
    clockFace.position.set(6.6, 4.2, -5.86);
    roomGroup.add(clockFace);
    const clockRim = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.03, 8, 32), mat(0x2f6b4f));
    clockRim.position.set(6.6, 4.2, -5.84);
    roomGroup.add(clockRim);
    const hand1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.02), mat(0x0f172a));
    hand1.position.set(6.6, 4.29, -5.83);
    roomGroup.add(hand1);
    const hand2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.02), mat(0x0f172a));
    hand2.position.set(6.68, 4.2, -5.83);
    roomGroup.add(hand2);

    // posters on left wall
    const posterA = posterPlane("SIAGA", "#f59e0b", "#04122b");
    posterA.position.set(-7.86, 3.0, -2.4);
    posterA.rotation.y = Math.PI / 2;
    roomGroup.add(posterA);

    const posterB = posterPlane("DROP · COVER · HOLD ON", "#047857", "#d1fae5");
    posterB.position.set(-7.86, 3.0, 2.3);
    posterB.rotation.y = Math.PI / 2;
    roomGroup.add(posterB);

    // ceiling light strips
    [-3.5, 0, 3.5].forEach(function (z) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 0.08, 0.3),
        new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
      );
      strip.position.set(0, 4.78, z);
      roomGroup.add(strip);
    });

    // teacher desk
    buildDesk(-4.8, -4.9, 0x9a6b3a, true);
    buildDesk(-6.2, -4.9, 0x9a6b3a, false);

    // student desks
    const studentDefs = window.GEMPA_DATA.characters.filter(function (c) { return c.role !== "GURU"; });
    studentDefs.forEach(function (def) {
      buildDesk(def.position[0], def.position[2] - 0.78, 0xb07d47, false);
    });

    // characters
    window.GEMPA_DATA.characters.forEach(function (def, index) {
      const character = buildCharacter(def, index);
      characters.push(character);
      rosters.push(character);
    });
  }

  /* ---------------- lingkungan luar: desa OKU Timur & permukiman ---------------- */
  function disposeGroup(group) {
    if (!group) return;
    scene.remove(group);
    group.traverse(function (obj) {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach(function (m) {
          if (m.map) m.map.dispose();
          m.dispose();
        });
      }
    });
  }

  function clearEnvironment() {
    clearCast();
    disposeGroup(roomGroup);
    roomGroup = null;
  }

  function clearCast() {
    characters.length = 0;
    rosters.length = 0;
  }

  function addCast(group) {
    window.GEMPA_DATA.characters.forEach(function (def, index) {
      const character = buildCharacter(def, index);
      group.add(character);
      characters.push(character);
      rosters.push(character);
    });
  }

  function houseLimas(x, z, bodyColor, roofColor, scale) {
    const s = scale || 1;
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.6 * s, 1.6 * s, 2.2 * s), mat(bodyColor, { roughness: 0.9 }));
    body.position.set(x, 0.8 * s, z);
    roomGroup.add(body);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.15 * s, 1.35 * s, 4), mat(roofColor, { roughness: 0.75 }));
    roof.position.set(x, 1.6 * s + 0.67 * s, z);
    roof.rotation.y = Math.PI / 4;
    roomGroup.add(roof);

    const win = new THREE.Mesh(new THREE.BoxGeometry(0.55 * s, 0.5 * s, 0.05 * s), mat(0xfff7d6));
    win.position.set(x + 0.6 * s, 0.95 * s, z + 1.11 * s);
    roomGroup.add(win);

    const door = new THREE.Mesh(new THREE.BoxGeometry(0.6 * s, 1.05 * s, 0.06 * s), mat(0x6b4423, { roughness: 0.8 }));
    door.position.set(x - 0.55 * s, 0.55 * s, z + 1.11 * s);
    roomGroup.add(door);
  }

  function palmTree(x, z, scale) {
    const s = scale || 1;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * s, 0.11 * s, 2.4 * s, 7), mat(0x8a6b45, { roughness: 0.95 }));
    trunk.position.set(x, 1.2 * s, z);
    roomGroup.add(trunk);

    const leafGeo = new THREE.ConeGeometry(0.5 * s, 1.5 * s, 5);
    for (let i = 0; i < 5; i++) {
      const leaf = new THREE.Mesh(leafGeo, mat(0x2f8f57, { roughness: 0.85 }));
      const ang = (i / 5) * Math.PI * 2;
      leaf.position.set(x + Math.cos(ang) * 0.42 * s, 2.55 * s, z + Math.sin(ang) * 0.42 * s);
      leaf.rotation.set(Math.cos(ang) * 0.7, ang, -Math.sin(ang) * 0.7);
      roomGroup.add(leaf);
    }
  }

  function assemblyField(x, z) {
    const field = new THREE.Mesh(new THREE.CircleGeometry(2.6, 28), mat(0x8fd6a8, { roughness: 1 }));
    field.rotation.x = -Math.PI / 2;
    field.position.set(x, 0.02, z);
    roomGroup.add(field);

    const ring = new THREE.Mesh(new THREE.RingGeometry(2.0, 2.18, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.03, z);
    roomGroup.add(ring);

    const sign = signSprite("TITIK KUMPUL", "#065f46", "#d1fae5");
    sign.position.set(x, 2.6, z);
    roomGroup.add(sign);
  }

  function buildDesa() {
    roomGroup = new THREE.Group();
    scene.add(roomGroup);

    // tanah & sawah
    const ground = new THREE.Mesh(new THREE.BoxGeometry(26, 0.1, 20), mat(0x7cc47f, { roughness: 1 }));
    ground.position.set(2, -0.05, 1);
    roomGroup.add(ground);

    const sawahA = new THREE.Mesh(new THREE.BoxGeometry(10, 0.06, 4.6), mat(0x6bbd72, { roughness: 1 }));
    sawahA.position.set(-5.5, 0.03, -5.6);
    roomGroup.add(sawahA);
    const sawahB = sawahA.clone();
    sawahB.position.set(-5.5, 0.03, 4.4);
    roomGroup.add(sawahB);

    // jalan desa
    const road = new THREE.Mesh(new THREE.BoxGeometry(26, 0.04, 2.6), mat(0xb59a6d, { roughness: 1 }));
    road.position.set(2, 0.025, 1.4);
    roomGroup.add(road);

    // rumah warga bergaya limas
    houseLimas(-4.4, -1.9, 0xf2e7d5, 0x7a4f2b, 1.05);
    houseLimas(-0.6, -2.2, 0xefe0c8, 0x8a5a33, 0.9);
    houseLimas(3.2, -2.1, 0xf5ecd8, 0x6f4526, 1.0);
    houseLimas(-2.2, 3.9, 0xf0e4cf, 0x7d5230, 0.85);

    // sekolah sederhana
    const school = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.1, 2.4), mat(0xe9f4e2, { roughness: 0.85 }));
    school.position.set(5.4, 1.05, -2.4);
    roomGroup.add(school);
    const schoolRoof = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.16, 2.9), mat(0x2f8f57, { roughness: 0.6 }));
    schoolRoof.position.set(5.4, 2.18, -2.4);
    roomGroup.add(schoolRoof);
    const schoolSign = signSprite("SEKOLAH", "#047857", "#ecfdf5");
    schoolSign.position.set(5.4, 2.75, -2.4);
    roomGroup.add(schoolSign);

    // pepohonan
    palmTree(-7.3, 1.0, 1.0);
    palmTree(9.6, 2.9, 0.9);
    palmTree(8.2, -4.6, 1.05);
    palmTree(-6.6, -4.3, 0.85);

    // titik kumpul
    assemblyField(11.6, 0.6);
    addCast(roomGroup);
  }

  function buildKota() {
    roomGroup = new THREE.Group();
    scene.add(roomGroup);

    // permukaan permukiman
    const ground = new THREE.Mesh(new THREE.BoxGeometry(26, 0.1, 20), mat(0xb9d8b1, { roughness: 1 }));
    ground.position.set(2, -0.05, 1);
    roomGroup.add(ground);

    // jalan grid
    const roadV = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.04, 20), mat(0xb59a6d, { roughness: 1 }));
    roadV.position.set(1.2, 0.025, 1);
    roomGroup.add(roadV);
    const roadH = new THREE.Mesh(new THREE.BoxGeometry(20, 0.04, 1.6), mat(0xb59a6d, { roughness: 1 }));
    roadH.position.set(2, 0.025, 1.2);
    roomGroup.add(roadH);

    // rumah padat (2 baris)
    const bodyColors = [0xf2e7d5, 0xefe0c8, 0xf5ecd8, 0xe9dcc3, 0xf0e4cf, 0xf7f0e2];
    const roofColors = [0x7a4f2b, 0x8a5a33, 0x6f4526, 0x7d5230, 0x6b4423, 0x91603a];
    for (let i = 0; i < 6; i++) {
      houseLimas(-3.6 + i * 2.4, -2.6, bodyColors[i % 6], roofColors[i % 6], 0.72);
      houseLimas(-3.6 + i * 2.4, 4.2, bodyColors[(i + 2) % 6], roofColors[(i + 3) % 6], 0.72);
    }

    // menara air kecil sebagai penanda permukiman
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 3.2, 8), mat(0x8a8f98, { metalness: 0.4 }));
    pole.position.set(9.8, 1.6, -2.6);
    roomGroup.add(pole);
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.9, 12), mat(0xd6e5d2, { roughness: 0.6 }));
    tank.position.set(9.8, 3.35, -2.6);
    roomGroup.add(tank);

    palmTree(-7.5, 4.6, 0.95);
    palmTree(9.4, 3.4, 0.8);

    assemblyField(11.4, 0.8);
    addCast(roomGroup);
  }

  function switchEnv(envName) {
    if (!ENV_ANCHORS[envName] || envName === currentEnv) return;
    resetScene();
    clearEnvironment();
    currentEnv = envName;
    anchors = ENV_ANCHORS[envName];

    if (envName === "desa") buildDesa();
    else if (envName === "kota") buildKota();
    else buildRoom();

    // kamera
    const cam = anchors.cam;
    camera.position.set(cam.pos[0], cam.pos[1], cam.pos[2]);
    controls.target.set(cam.target[0], cam.target[1], cam.target[2]);
    controls.update();
    resetScene();
    resize();
  }

  window.addEventListener("sim:env", function (event) {
    const name = event.detail && event.detail.env;
    if (name) switchEnv(name);
  });

  function posterPlane(text, bg, fg) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 640;
    const ctx = c.getContext("2d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 640);
    ctx.strokeStyle = "rgba(255,255,255,.35)";
    ctx.lineWidth = 8;
    ctx.strokeRect(18, 18, 476, 604);
    ctx.fillStyle = fg;
    ctx.font = "bold 300px 'Plus Jakarta Sans', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("!", 256, 290);
    ctx.font = "bold 34px 'Plus Jakarta Sans', Arial, sans-serif";
    const words = text.split(" · ");
    words.forEach(function (word, i) {
      ctx.fillText(word, 256, 430 + i * 52);
    });
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    return new THREE.Mesh(
      new THREE.PlaneGeometry(1.35, 1.7),
      new THREE.MeshBasicMaterial({ map: texture })
    );
  }

  function buildDesk(x, z, topColor, teacher) {
    const desk = new THREE.Group();
    desk.position.set(x, 0, z);

    const top = new THREE.Mesh(
      new THREE.BoxGeometry(teacher ? 1.9 : 1.5, 0.09, teacher ? 0.9 : 0.78),
      mat(topColor, { roughness: 0.62 })
    );
    top.position.y = 0.78;
    desk.add(top);

    const legMat = mat(0xc98a4b, { roughness: 0.4, metalness: 0.35 });
    const w = teacher ? 1.79 : 1.39;
    const d = teacher ? 0.79 : 0.67;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (pair) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.78, 0.07), legMat);
      leg.position.set((w / 2) * pair[0], 0.39, (d / 2) * pair[1]);
      desk.add(leg);
    });

    // books / stationery
    if (!teacher) {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.035, 0.26),
        mat([0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0xa78bfa][Math.floor(Math.random() * 5)])
      );
      book.position.set(-0.25, 0.835, 0.06);
      book.rotation.y = 0.2;
      desk.add(book);
      const pencil = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.3, 6),
        mat(0xfbbf24)
      );
      pencil.position.set(0.3, 0.84, -0.1);
      pencil.rotation.z = Math.PI / 2;
      pencil.rotation.y = 0.4;
      desk.add(pencil);
    } else {
      const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.03, 0.38), mat(0x94a3b8, { metalness: 0.5 }));
      laptopBase.position.set(0.35, 0.84, 0.04);
      desk.add(laptopBase);
      const screen = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.34, 0.02), mat(0x0f172a, { metalness: 0.4 }));
      screen.position.set(0.35, 1.02, -0.14);
      screen.rotation.x = -0.28;
      desk.add(screen);
    }

    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(teacher ? 1 : 0.8, 24),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.18 })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.015;
    desk.add(shadow);
    roomGroup.add(desk);
  }

  function buildCharacter(def, index) {
    const group = new THREE.Group();
    group.position.set(def.position[0], 0, def.position[2]);
    group.userData.def = def;
    group.userData.base = new THREE.Vector3(def.position[0], 0, def.position[2]);
    group.userData.index = index;
    group.userData.crouch = 0;
    group.userData.target = null;
    group.userData.waypoints = [];
    group.userData.walkPhase = Math.random() * Math.PI * 2;
    group.userData.moveDelay = 0;
    group.userData.walking = false;
    group.userData.baseArmX = 0.04;

    const isTeacher = def.role === "GURU";
    const pants = mat(isTeacher ? 0x1e293b : 0x243b53, { roughness: 0.9 });
    const shirt = mat(def.shirt || (isTeacher ? 0x0f3b7a : 0x1d63c9), { roughness: 0.82 });
    const skin = mat(def.skin || 0xe6ab80, { roughness: 0.78 });
    const hair = mat(isTeacher ? 0x1b2430 : 0x1f2937, { roughness: 0.95 });

    // legs
    [-0.13, 0.13].forEach(function (x) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.72, 10), pants);
      leg.position.set(x, 0.36, 0);
      group.add(leg);

      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.09, 0.28), mat(0x0b1220, { roughness: 0.8 }));
      shoe.position.set(x, 0.045, -0.04);
      group.add(shoe);
    });

    // torso
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.72, 14), shirt);
    torso.position.y = 1.04;
    group.add(torso);

    // shoulders
    const shoulders = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.16, 0.28), shirt);
    shoulders.position.y = 1.32;
    group.add(shoulders);

    if (isTeacher) {
      const collar = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.18, 4), mat(0xf8fafc));
      collar.position.set(0, 1.33, -0.24);
      collar.rotation.y = Math.PI / 4;
      group.add(collar);
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.28, 0.025), mat(0xf59e0b));
      tie.position.set(0, 1.13, -0.285);
      group.add(tie);
    } else {
      const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.18), mat(def.color || 0x1d63c9, { roughness: 0.85 }));
      backpack.position.set(0, 1.03, 0.27);
      group.add(backpack);
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.02), mat(0x0f172a));
      strap.position.set(0, 1.16, 0.37);
      group.add(strap);
    }

    // arms (pivot groups)
    const armL = new THREE.Group();
    armL.position.set(-0.34, 1.3, 0);
    armL.rotation.z = 0.14;
    const armLGeo = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.58, 8), shirt);
    armLGeo.position.y = -0.28;
    armL.add(armLGeo);
    const handL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), skin);
    handL.position.y = -0.59;
    armL.add(handL);
    group.add(armL);

    const armR = new THREE.Group();
    armR.position.set(0.34, 1.3, 0);
    armR.rotation.z = -0.14;
    const armRGeo = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.58, 8), shirt);
    armRGeo.position.y = -0.28;
    armR.add(armRGeo);
    const handR = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), skin);
    handR.position.y = -0.59;
    armR.add(handR);
    group.add(armR);

    // neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.1, 8), skin);
    neck.position.y = 1.44;
    group.add(neck);

    // head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.235, 20, 16), skin);
    head.position.y = 1.7;
    group.add(head);

    // hair
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.245, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hair
    );
    hairCap.position.y = 1.725;
    group.add(hairCap);

    // eyes — gaya kartun: besar dengan kilau putih
    const eyeMat = mat(0x111827, { roughness: 0.4 });
    [-0.082, 0.082].forEach(function (x) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 10), eyeMat);
      eye.position.set(x, 1.72, -0.208);
      group.add(eye);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      glint.position.set(x + 0.012, 1.738, -0.234);
      group.add(glint);
    });

    // senyum kartun
    const mouth = new THREE.Mesh(
      new THREE.TorusGeometry(0.04, 0.009, 6, 14, Math.PI),
      mat(0x9a3412, { roughness: 0.4 })
    );
    mouth.position.set(0, 1.655, -0.214);
    mouth.rotation.z = Math.PI;
    group.add(mouth);

    if (isTeacher) {
      const glassMat = mat(0x0f172a, { roughness: 0.3, metalness: 0.4 });
      [-0.085, 0.085].forEach(function (x) {
        const lens = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.011, 6, 16), glassMat);
        lens.position.set(x, 1.72, -0.218);
        group.add(lens);
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.012, 0.012), glassMat);
      bridge.position.set(0, 1.72, -0.22);
      group.add(bridge);
    }

    // name label
    const label = labelSprite(def.name, def.color || "#2dd4bf");
    label.position.y = 2.42;
    group.add(label);
    group.userData.label = label;

    // highlight ring
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.34, 0.47, 36),
      new THREE.MeshBasicMaterial({ color: def.color || 0xf59e0b, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.018;
    ring.visible = false;
    group.add(ring);
    group.userData.ring = ring;

    // contact shadow
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.34, 24),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25 })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.012;
    group.add(shadow);

    group.userData.armL = armL;
    group.userData.armR = armR;
    roomGroup.add(group);
    return group;
  }

  function buildDust() {
    const count = 150;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 15;
      positions[i * 3 + 1] = Math.random() * 4.6 + 0.2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 11;
      speeds[i] = 0.35 + Math.random() * 0.9;
    }
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.userData.speeds = speeds;

    dustMaterial = new THREE.PointsMaterial({
      color: 0xd8b483,
      size: 0.045,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      sizeAttenuation: true
    });
    dust = new THREE.Points(geometry, dustMaterial);
    dust.frustumCulled = false;
    roomGroup.add(dust);
  }

  /* ---------------- state transitions ---------------- */
  function startShake() {
    if (!state.shaking) {
      state.shaking = true;
      state.shakeTime = 0;
      state.savedCam.copy(camera.position);
      state.savedTarget.copy(controls.target);
      controls.enabled = false;
    }
  }

  function stopShake() {
    if (!state.shaking) return;
    state.shaking = false;
    camera.position.copy(state.savedCam);
    controls.target.copy(state.savedTarget);
    roomGroup.position.set(0, 0, 0);
    roomGroup.rotation.z = 0;
    controls.enabled = true;
    controls.update();
  }

  function setCrouch(target) {
    state.crouchTarget = target;
    characters.forEach(function (character) {
      if (character.userData.def.role !== "GURU" || target > 0) {
        character.userData.crouchTarget = target;
      } else {
        character.userData.crouchTarget = target;
      }
    });
  }

  function startEvac() {
    if (state.evac) return;
    state.evac = true;
    state.assembly = false;
    state.evacStart = clockRef.t;
    state.crouchTarget = 0;

    characters.forEach(function (character, index) {
      const def = character.userData.def;
      character.userData.crouchTarget = 0;
      character.userData.walking = true;
      character.userData.moveDelay = index * 0.32;
      character.userData.waypoints = [
        new THREE.Vector3(def.position[0] * 0.25, 0, 3.6),
        new THREE.Vector3(anchors.doorIn.x, 0, anchors.doorIn.z + (index % 2) * 0.25),
        new THREE.Vector3(anchors.doorOut.x, 0, anchors.doorOut.z + (index % 3) * 0.3),
        holdingPoint(index)
      ];
      character.userData.target = character.userData.waypoints.shift();
    });
  }

  function holdingPoint(index) {
    var angle = (index / 5) * Math.PI * 2 - Math.PI / 2;
    return new THREE.Vector3(
      anchors.assembly.x + Math.cos(angle) * 1.9,
      0,
      anchors.assembly.z + Math.sin(angle) * 1.9
    );
  }

  function assemblyPoint(index) {
    var angle = (index / 5) * Math.PI * 2 - Math.PI / 2;
    return new THREE.Vector3(
      anchors.assembly.x + Math.cos(angle) * (anchors.assembly.radius || ASSEMBLY.radius),
      0,
      anchors.assembly.z + Math.sin(angle) * (anchors.assembly.radius || ASSEMBLY.radius)
    );
  }

  function assemble() {
    state.assembly = true;
    if (!state.evac) {
      state.evac = true;
      state.evacStart = clockRef.t;
    }
    characters.forEach(function (character, index) {
      const isTeacher = character.userData.def.role === "GURU";
      character.userData.waypoints = [];
      character.userData.target = isTeacher
        ? new THREE.Vector3(anchors.assembly.x + 1.75, 0, anchors.assembly.z + 1.35)
        : assemblyPoint(index);
      character.userData.walking = true;
      character.userData.moveDelay = index * 0.12;
      character.userData.lookAtAssembly = true;
    });
  }

  function resetScene() {
    state.shaking = false;
    state.evac = false;
    state.assembly = false;
    state.crouchTarget = 0;
    state.activeId = null;
    controls.enabled = true;

    camera.position.set(10.6, 8.4, 16.2);
    controls.target.set(2.1, 1.35, 0.7);
    controls.update();

    roomGroup.position.set(0, 0, 0);
    roomGroup.rotation.z = 0;

    characters.forEach(function (character) {
      const base = character.userData.base;
      character.position.copy(base);
      character.rotation.set(0, 0, 0);
      character.scale.set(1, 1, 1);
      character.visible = true;
      character.userData.crouch = 0;
      character.userData.crouchTarget = 0;
      character.userData.target = null;
      character.userData.waypoints = [];
      character.userData.walking = false;
      character.userData.moveDelay = 0;
      character.userData.lookAtAssembly = false;
      character.userData.armL.rotation.set(0, 0, 0.14);
      character.userData.armR.rotation.set(0, 0, -0.14);
      character.userData.ring.visible = false;
      character.userData.label.material.opacity = 1;
    });

    if (dustMaterial) dustMaterial.opacity = 0;
  }

  function resetView() {
    if (state.shaking) return;
    controls.target.set(2.1, 1.35, 0.7);
    camera.position.set(10.6, 8.4, 16.2);
    controls.update();
  }

  function setActive(id) {
    state.activeId = id;
    characters.forEach(function (character) {
      var active = character.userData.def.id === id;
      character.userData.ring.visible = active;
      character.userData.label.material.opacity = active ? 1 : 0.72;
      character.userData.label.scale.set(active ? 1.68 : 1.55, active ? 0.45 : 0.41, 1);
    });
  }

  /* ---------------- animation ---------------- */
  function updateCharacter(character, dt, t) {
    const data = character.userData;
    const def = data.def;

    if (data.moveDelay > 0) {
      data.moveDelay -= dt;
    } else if (data.target) {
      const target = data.target;
      const direction = new THREE.Vector3().subVectors(target, character.position);
      const distance = direction.length();
      const speed = 1.75;
      if (distance > 0.06) {
        direction.normalize();
        character.position.addScaledVector(direction, Math.min(speed * dt, distance));
        const targetRot = Math.atan2(-direction.x, -direction.z);
        character.rotation.y = targetRot;
        data.walking = true;
        character.position.y = Math.abs(Math.sin(t * 9 + data.walkPhase)) * 0.035;
      } else {
        character.position.copy(target);
        character.position.y = 0;
        data.walking = false;
        if (data.waypoints.length) {
          data.target = data.waypoints.shift();
        } else {
          data.target = null;
          if (state.assembly) {
            const center = new THREE.Vector3(anchors.assembly.x, 0, anchors.assembly.z);
            const dir = new THREE.Vector3().subVectors(center, character.position);
            if (def.role !== "GURU") {
              character.rotation.y = Math.atan2(-dir.x, -dir.z);
            } else {
              character.rotation.y = Math.atan2(-0.2, -1);
            }
          }
        }
      }
    } else if (!data.walking) {
      character.position.y = Math.sin(t * 1.8 + data.walkPhase) * 0.008;
    }

    // crouch interpolation
    const targetCrouch = data.crouchTarget || 0;
    data.crouch += (targetCrouch - data.crouch) * Math.min(1, dt * 6);
    const scaleY = 1 - 0.4 * data.crouch;
    character.scale.y = scaleY;
    data.label.scale.y = (state.activeId === def.id ? 0.45 : 0.41) / scaleY;

    data.armL.rotation.x = 0.04 - 1.15 * data.crouch;
    data.armR.rotation.x = 0.04 - 1.15 * data.crouch;
    data.armL.rotation.z = 0.14 + 0.42 * data.crouch;
    data.armR.rotation.z = -0.14 - 0.42 * data.crouch;

    // subtle idle gesture for teacher when speaking
    if (def.role === "GURU" && data.crouch < 0.05 && state.activeId === def.id) {
      data.armR.rotation.x = 0.04 + Math.sin(t * 2.2) * 0.22 - 0.15;
      data.armR.rotation.z = -0.14 - Math.max(0, Math.sin(t * 2.2)) * 0.12;
    }

    if (data.ring.visible) {
      const pulse = 1 + Math.sin(t * 3.4) * 0.08;
      data.ring.scale.set(pulse, pulse, pulse);
      data.ring.material.opacity = 0.65 + Math.sin(t * 3.4) * 0.2;
    }
  }

  function updateDust(dt, t) {
    if (!dust) return;
    const targetOpacity = state.shaking ? 0.55 : 0;
    dustMaterial.opacity += (targetOpacity - dustMaterial.opacity) * Math.min(1, dt * 4);
    if (dustMaterial.opacity < 0.01) return;

    const positions = dust.geometry.attributes.position;
    const speeds = dust.geometry.userData.speeds;
    for (let i = 0; i < positions.count; i += 1) {
      let y = positions.getY(i) - speeds[i] * dt;
      let x = positions.getX(i) + Math.sin(t * 2 + i) * dt * 0.25;
      if (y < 0.1) {
        y = 4.5;
        x = (Math.random() - 0.5) * 15;
      }
      positions.setY(i, y);
      positions.setX(i, x);
    }
    positions.needsUpdate = true;
  }

  function animate() {
    requestAnimationFrame(animate);
    if (!renderer) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    clockRef.t = t;

    if (document.hidden) return;

    if (state.shaking) {
      state.shakeTime += dt;
      const amp = 0.075;
      camera.position.set(
        state.savedCam.x + Math.sin(t * 38) * amp + Math.sin(t * 71) * amp * 0.4,
        state.savedCam.y + Math.cos(t * 33) * amp * 0.8,
        state.savedCam.z + Math.sin(t * 45) * amp
      );
      camera.lookAt(state.savedTarget);
      roomGroup.position.x = Math.sin(t * 31) * 0.045;
      roomGroup.position.z = Math.cos(t * 27) * 0.035;
      roomGroup.rotation.z = Math.sin(t * 24) * 0.004;
    } else {
      roomGroup.position.x += (0 - roomGroup.position.x) * Math.min(1, dt * 8);
      roomGroup.position.z += (0 - roomGroup.position.z) * Math.min(1, dt * 8);
      roomGroup.rotation.z += (0 - roomGroup.rotation.z) * Math.min(1, dt * 8);
      controls.update();
    }

    characters.forEach(function (character) { updateCharacter(character, dt, t); });
    updateDust(dt, t);
    renderer.render(scene, camera);
  }

  /* ---------------- init ---------------- */
  function init() {
    clock = new THREE.Clock();
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xbfeecb);
    scene.fog = new THREE.Fog(0xbfeecb, 28, 52);

    camera = new THREE.PerspectiveCamera(43, 1, 0.1, 120);
    camera.position.set(10.6, 8.4, 16.2);

    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    controls = new OrbitControls(camera, canvas);
    controls.target.set(2.1, 1.35, 0.7);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 7;
    controls.maxDistance = 30;
    controls.minPolarAngle = 0.6;
    controls.maxPolarAngle = 1.42;
    controls.rotateSpeed = 0.6;
    controls.zoomSpeed = 0.8;
    controls.update();

    const hemi = new THREE.HemisphereLight(0xd8f3e3, 0x9fd8b8, 1.15);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffecd2, 2.4);
    key.position.set(7, 14, 9);
    scene.add(key);

    const fill = new THREE.DirectionalLight(0x9be8c8, 1.1);
    fill.position.set(-8, 7, -4);
    scene.add(fill);

    const warm = new THREE.PointLight(0xffb45c, 26, 22, 2);
    warm.position.set(0, 4.4, -3);
    scene.add(warm);

    const cool = new THREE.PointLight(0x38bdf8, 18, 20, 2);
    cool.position.set(6, 3.6, 5);
    scene.add(cool);

    buildRoom();
    buildDust();
    resize();

    if ("ResizeObserver" in window) {
      new ResizeObserver(resize).observe(stage);
    } else {
      window.addEventListener("resize", resize);
    }

    canvas.addEventListener("webglcontextlost", function (event) {
      event.preventDefault();
      window.dispatchEvent(new CustomEvent("sim:error"));
    });

    /* events */
    window.addEventListener("sim:action", function (event) {
      const detail = event.detail || {};
      const action = detail.action;
      if (action === "SHAKE") {
        setCrouch(0);
        startShake();
      } else if (action === "DROP_COVER") {
        setCrouch(1);
        startShake();
      } else if (action === "STOP_SHAKE" || action === "CHOICE") {
        stopShake();
        setCrouch(0);
      } else if (action === "EVACUATE") {
        stopShake();
        startEvac();
      } else if (action === "ASSEMBLY") {
        stopShake();
        assemble();
      } else if (action === "RESET") {
        resetScene();
      } else if (action === "RESET_VIEW") {
        resetView();
      }
    });

    window.addEventListener("sim:focus", function (event) {
      setActive(event.detail && event.detail.characterId);
    });

    animate();

    // first frame -> ready
    requestAnimationFrame(function () {
      window.SimSceneReady = true;
      window.dispatchEvent(new CustomEvent("sim:ready"));
    });
  }

  function resize() {
    if (!renderer || !stage) return;
    const width = Math.max(stage.clientWidth, 1);
    const height = Math.max(stage.clientHeight, 1);
    renderer.setSize(width, height, false);
    if (camera) {
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
  }

  function boot() {
    if (!window.GEMPA_DATA || !window.GEMPA_DATA.characters) {
      window.setTimeout(boot, 60);
      return;
    }
    try {
      init();
    } catch (error) {
      console.error("Scene 3D gagal dimuat:", error);
      window.dispatchEvent(new CustomEvent("sim:error", { detail: { error: String(error) } }));
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
