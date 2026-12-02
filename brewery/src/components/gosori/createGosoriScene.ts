// three.js 로 고소리 장면을 만들고 움직입니다. React 와 상관없는 순수 three 코드라, 화면 컴포넌트(Gosori3D)는
// "만들기 · 단면 켜고 끄기 · 멈추기 · 치우기" 만 부릅니다. 모양 숫자와 움직임 계산은 lib/gosori3d.ts 에 있습니다.
// three 는 무거워서 이 파일째로 필요할 때만 불러옵니다(동적 import).
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  BODY,
  BOTTLE,
  BOTTLE_MOUTH_Y,
  BOTTLE_X,
  BOWL,
  dropY,
  POT,
  type Profile,
  SOOL_Y,
  SPOUT,
  SPOUT_END,
  steamAt,
  WATER_Y,
  radiusAt,
  cycle,
} from "@/lib/gosori3d";

const STEAM_COUNT = 28;
const DROP_COUNT = 2;
const DROP_PERIOD = 1.3; // 초. 방울 하나가 떨어지는 데 걸리는 시간

export type GosoriScene = {
  setCutaway(on: boolean): void;
  setRunning(on: boolean): void;
  dispose(): void;
};

/** globals.css 의 색 토큰을 읽습니다. (색 값은 그곳 한 곳에서만 정함) */
function token(name: string): THREE.Color {
  const v = getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim();
  return new THREE.Color(v || "gray");
}

/** 모양 점들을 부드러운 곡선으로 이어(점이 적으면 각져 보여서) 돌려 만듭니다. */
function lathe(profile: Profile, segments = 64) {
  const curve = new THREE.SplineCurve(profile.map(([r, y]) => new THREE.Vector2(r, y)));
  return new THREE.LatheGeometry(curve.getPoints(profile.length * 10), segments);
}

export function createGosoriScene(host: HTMLElement, opts: { animate: boolean }): GosoriScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.localClippingEnabled = true;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  // 조금 위에서 내려다봐야 찬물 그릇에 담긴 물이 보입니다.
  camera.position.set(6.4, 5.6, 7.6);

  // 빛: 하늘빛 + 비스듬한 해 + 솥 아래 불빛(일렁임)
  scene.add(new THREE.HemisphereLight(token("paper"), token("clay-dark"), 1.6));
  const sun = new THREE.DirectionalLight(token("paper"), 2.2);
  sun.position.set(4, 8, 6);
  scene.add(sun);
  const fireLight = new THREE.PointLight(token("fire"), 6, 4);
  fireLight.position.set(0, -0.1, 0);
  scene.add(fireLight);

  // 단면: 카메라 쪽 절반을 잘라 속을 보여 줍니다. 매 장면마다 카메라 방향에 맞춰 돌립니다.
  const cutPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
  const clippable: THREE.Material[] = [];
  const disposables: { dispose(): void }[] = [];

  function material(color: THREE.Color, extra: THREE.MeshStandardMaterialParameters = {}, clip = true) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.05, side: THREE.DoubleSide, ...extra });
    if (clip) clippable.push(m);
    disposables.push(m);
    return m;
  }
  function mesh(geometry: THREE.BufferGeometry, m: THREE.Material) {
    disposables.push(geometry);
    const o = new THREE.Mesh(geometry, m);
    scene.add(o);
    return o;
  }

  // 솥 · 몸통 · 찬물 그릇 · 술병
  mesh(lathe(POT), material(token("iron"), { roughness: 0.6, metalness: 0.4 }));
  mesh(lathe(BODY), material(token("clay")));
  mesh(lathe(BOWL), material(token("clay-dark")));
  const bottle = mesh(lathe(BOTTLE, 40), material(token("clay-dark"), {}, false));
  bottle.position.x = BOTTLE_X;

  // 찬물 · 솥 안의 술 (원판)
  const water = mesh(
    new THREE.CircleGeometry(radiusAt(BOWL, WATER_Y) - 0.02, 48),
    material(token("water"), { roughness: 0.2, transparent: true, opacity: 0.9 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = WATER_Y;
  const sool = mesh(new THREE.CircleGeometry(radiusAt(POT, SOOL_Y) - 0.02, 48), material(token("sool"), { roughness: 0.4 }));
  sool.rotation.x = -Math.PI / 2;
  sool.position.y = SOOL_Y;

  // 귀때: 몸통 옆에서 술병 입 위까지 휘어 내려오는 관
  const spoutCurve = new THREE.CatmullRomCurve3(SPOUT.map(([x, y]) => new THREE.Vector3(x, y, 0)));
  mesh(new THREE.TubeGeometry(spoutCurve, 24, 0.075, 12), material(token("clay-dark"), {}, false));

  // 불: 솥 아래 작은 불꽃 다섯 개 (크기가 일렁임)
  const flameGeo = new THREE.ConeGeometry(0.13, 0.45, 12);
  disposables.push(flameGeo);
  const flameMat = new THREE.MeshBasicMaterial({ color: token("fire"), transparent: true, opacity: 0.85 });
  disposables.push(flameMat);
  const flames = Array.from({ length: 5 }, (_, i) => {
    const f = new THREE.Mesh(flameGeo, flameMat);
    const a = (i / 5) * Math.PI * 2;
    f.position.set(Math.cos(a) * 0.5, -0.1, Math.sin(a) * 0.5);
    scene.add(f);
    return f;
  });

  // 김 알갱이 (단면일 때 속에서 보임)
  const dotGeo = new THREE.SphereGeometry(0.06, 10, 8);
  disposables.push(dotGeo);
  const steam = Array.from({ length: STEAM_COUNT }, () => {
    const m = new THREE.MeshBasicMaterial({ color: token("paper"), transparent: true, depthWrite: false });
    disposables.push(m);
    const s = new THREE.Mesh(dotGeo, m);
    scene.add(s);
    return s;
  });

  // 귀때에서 떨어지는 이슬 방울
  const dropMat = new THREE.MeshStandardMaterial({ color: token("water"), roughness: 0.1 });
  disposables.push(dropMat);
  const drops = Array.from({ length: DROP_COUNT }, () => {
    const d = new THREE.Mesh(dotGeo, dropMat);
    d.scale.setScalar(0.9);
    d.position.set(SPOUT_END[0], SPOUT_END[1], 0);
    scene.add(d);
    return d;
  });

  // 끌어서 돌리기. 확대 · 옮기기는 끕니다(페이지 스크롤을 빼앗지 않게).
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0.7, 1.55, 0);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableDamping = opts.animate;
  controls.minPolarAngle = 0.9;
  controls.maxPolarAngle = 1.5;
  controls.autoRotate = opts.animate;
  controls.autoRotateSpeed = 0.8;
  // 손가락으로 위아래로 밀면 페이지가 스크롤되고, 옆으로 밀 때만 돌아가게 합니다.
  renderer.domElement.style.touchAction = "pan-y";
  // 한 번 손대면 저절로 도는 것은 멈춥니다(보던 각도를 지키려고).
  controls.addEventListener("start", () => (controls.autoRotate = false));
  controls.update();

  let cutaway = false;
  const camDir = new THREE.Vector3();

  function update(seconds: number) {
    // 단면 방향: 카메라를 향한 쪽 절반을 자릅니다.
    camDir.set(camera.position.x - controls.target.x, 0, camera.position.z - controls.target.z).normalize();
    cutPlane.normal.set(-camDir.x, 0, -camDir.z);

    for (let i = 0; i < STEAM_COUNT; i++) {
      const p = steamAt(i, STEAM_COUNT, seconds);
      steam[i].position.set(p.x, p.y, p.z);
      (steam[i].material as THREE.MeshBasicMaterial).opacity = cutaway ? p.opacity : 0;
      steam[i].visible = cutaway;
    }
    for (let i = 0; i < DROP_COUNT; i++) {
      const y = dropY(cycle(seconds / DROP_PERIOD + i / DROP_COUNT));
      drops[i].visible = y !== null;
      if (y !== null) drops[i].position.y = Math.max(y, BOTTLE_MOUTH_Y);
    }
    flames.forEach((f, i) => f.scale.set(1, 0.75 + 0.35 * Math.abs(Math.sin(seconds * 7 + i * 1.7)), 1));
    fireLight.intensity = 5 + Math.sin(seconds * 11) * 1.2;
  }

  function render() {
    renderer.render(scene, camera);
  }

  // 그릴 자리 크기에 맞춥니다.
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    render();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  // 움직임: 보일 때만 돕니다. 움직임 줄이기면 돌리거나 단면을 바꿀 때만 다시 그립니다.
  const timer = new THREE.Timer();
  let raf = 0;
  let running = false;
  const loop = (now: number) => {
    timer.update(now);
    controls.update();
    update(timer.getElapsed());
    render();
    raf = requestAnimationFrame(loop);
  };
  if (!opts.animate) {
    update(0);
    render();
    controls.addEventListener("change", () => {
      update(0);
      render();
    });
  }

  return {
    setCutaway(on) {
      cutaway = on;
      for (const m of clippable) {
        m.clippingPlanes = on ? [cutPlane] : [];
        m.needsUpdate = true;
      }
      // 속이 보이도록 솥 안의 술과 김은 단면일 때만 의미가 있습니다. 찬물은 겉에서도 보입니다.
      update(opts.animate ? timer.getElapsed() : 0);
      render();
    },
    setRunning(on) {
      if (!opts.animate || on === running) return;
      running = on;
      if (on) {
        // 멈춰 있던 동안 시간이 한꺼번에 흐르지 않게 다시 잽니다.
        timer.reset();
        raf = requestAnimationFrame(loop);
      } else {
        cancelAnimationFrame(raf);
      }
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      timer.dispose();
      for (const d of disposables) d.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
