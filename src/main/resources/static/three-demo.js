import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const DEMO_KEYS = new Set(["portal", "solarTwin", "aiMap", "uavSolution"]);
let activeDemo = null;

class ThreeDemo {
  constructor(root, key) {
    this.root = root;
    this.key = key;
    this.canvas = root.querySelector("[data-three-canvas]");
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.drone = null;
    this.route = null;
    this.scanBeam = null;
    this.hotspots = [];
    this.clickables = [];
    this.infraredMaterials = [];
    this.running = false;
    this.infrared = false;
    this.simTime = 0;
    this.frame = 0;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.clock = new THREE.Clock();
    this.initialCamera = { position: new THREE.Vector3(8, 6, 10), target: new THREE.Vector3(0, 0, 0) };
    this.onResize = this.resize.bind(this);
    this.onClick = this.handleCanvasClick.bind(this);
  }

  init() {
    try {
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x071525);
      this.scene.fog = new THREE.Fog(0x071525, 16, 42);
      this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
      this.camera.position.copy(this.initialCamera.position);
      this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.15;
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.controls = new OrbitControls(this.camera, this.canvas);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.08;
      this.controls.minDistance = 3.5;
      this.controls.maxDistance = 21;
      this.controls.target.copy(this.initialCamera.target);
      this.addLights();
      this.addBaseScene();
      if (this.key === "portal") this.addPortalScene();
      if (this.key === "solarTwin") this.addSolarTwinScene();
      if (this.key === "aiMap") this.addAiMapScene();
      if (this.key === "uavSolution") this.addSolutionScene();
      this.loadDrone();
      this.bindControls();
      window.addEventListener("resize", this.onResize);
      this.resize();
      this.setLoading(false);
      this.setMetrics();
      this.animate();
    } catch (error) {
      console.error("Three.js 初始化失败", error);
      this.setLoading(false);
      this.setState("三维引擎不可用");
      this.setHint("当前浏览器未启用 WebGL，资料图仍可正常查看。", true);
    }
  }

  addLights() {
    const hemi = new THREE.HemisphereLight(0x9edfff, 0x06101d, 1.9);
    this.scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffffff, 2.8);
    key.position.set(7, 12, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    this.scene.add(key);
    const rim = new THREE.PointLight(0x39d7c5, 5, 15, 2);
    rim.position.set(-6, 4, -3);
    this.scene.add(rim);
  }

  addBaseScene() {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(34, 26), new THREE.MeshStandardMaterial({ color: 0x081a2a, roughness: 0.88, metalness: 0.12 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);
    const grid = new THREE.GridHelper(32, 32, 0x174b62, 0x0d3043);
    grid.position.y = 0.012;
    grid.material.transparent = true;
    grid.material.opacity = 0.42;
    this.scene.add(grid);
  }

  addPortalScene() {
    this.addSolarArray(4, 7, -4.5, -2.2, 0.95);
    this.addSolarArray(3, 5, 4.2, 1.7, 0.95);
    this.addControlBuilding(-1.1, 0.25, 2.7, 2.2, 0.8, 1.4, 0x1b4d6b);
    this.addRoute("portalRoute", [new THREE.Vector3(-7, 1.9, 5), new THREE.Vector3(-1.5, 3.6, 2.5), new THREE.Vector3(2.3, 2.4, -1), new THREE.Vector3(7, 3.1, -4)]);
    this.addHotspot(new THREE.Vector3(-1.1, 1.1, 2.7), "综合控制舱", "系统在线 · 12 项任务");
    this.addHotspot(new THREE.Vector3(1.5, 0.7, 0.7), "光伏阵列 A-03", "发电效率 98.2%", 0xf1b968);
  }

  addSolarTwinScene() {
    this.addSolarArray(6, 10, -4.8, -2.4, 0.78);
    this.addSolarArray(4, 8, 4.4, 1.3, 0.78);
    this.addControlBuilding(-0.7, 0.22, 3.5, 1.7, 0.75, 1.15, 0x234f68);
    this.addCoolingTower(1.2, 0.6, 3.5);
    this.addHotspot(new THREE.Vector3(0.2, 0.8, 1.3), "逆变器 INV-07", "设备状态：正常", 0x39d7c5);
    this.addHotspot(new THREE.Vector3(-4.4, 0.7, -2.5), "组件区 A-03", "实时功率 12,560 kW", 0xf1b968);
    this.addHotspot(new THREE.Vector3(4.1, 0.7, 1.2), "环境监测点", "环境温度 26°C", 0x68a7f7);
  }

  addAiMapScene() {
    this.addSolarArray(4, 8, -4.8, 1.3, 0.8);
    this.addSolarArray(3, 6, 3.4, -2.6, 0.8);
    this.addControlBuilding(0, 0.35, 0, 4.4, 0.7, 3.1, 0x1f405c);
    this.addRoute("aiRoute", [new THREE.Vector3(-7, 2.2, -5), new THREE.Vector3(-2, 3.3, 0), new THREE.Vector3(2.5, 2.6, 3.5), new THREE.Vector3(7, 2.9, -2)]);
    this.addHotspot(new THREE.Vector3(-1.4, 1.2, 0.2), "热斑疑似异常", "置信度 96.8% · A-03-118", 0xff7d7b);
    this.addHotspot(new THREE.Vector3(2.8, 1.1, -2.3), "遮挡识别", "置信度 91.2% · B-07-024", 0xf1b968);
    this.addHotspot(new THREE.Vector3(-3.9, 0.9, 1.8), "组件缺失", "待复核 · C-02-008", 0xff7d7b);
  }

  addSolutionScene() {
    this.addSolarArray(5, 10, -4.8, -2.1, 0.82);
    this.addSolarArray(4, 8, 4.1, 1.8, 0.82);
    this.addRoute("solutionRoute", [new THREE.Vector3(-8, 3.2, 5), new THREE.Vector3(-2.2, 4.4, 2), new THREE.Vector3(2.8, 3.2, -1), new THREE.Vector3(8, 3.8, -4.5)]);
    this.addScanBeam();
    this.addHotspot(new THREE.Vector3(-4.1, 0.8, -2.1), "航线节点 01", "可见光 + 红外采集", 0x39d7c5);
    this.addHotspot(new THREE.Vector3(4, 0.8, 1.8), "AI 识别节点", "热斑 / 遮挡 / 污渍", 0xff7d7b);
  }

  addSolarArray(rows, columns, x, z, scale) {
    const group = new THREE.Group();
    const panelMaterial = new THREE.MeshStandardMaterial({ color: 0x14658f, roughness: 0.25, metalness: 0.48, emissive: 0x041a2c, emissiveIntensity: 0.55 });
    const panelGeometry = new THREE.BoxGeometry(1.1 * scale, 0.055, 0.64 * scale);
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < columns; col += 1) {
        const panel = new THREE.Mesh(panelGeometry, panelMaterial.clone());
        panel.position.set((col - (columns - 1) / 2) * 1.22 * scale, 0.66 + row * 0.07, (row - (rows - 1) / 2) * 0.84 * scale);
        panel.rotation.x = -0.24;
        panel.castShadow = true;
        panel.receiveShadow = true;
        panel.userData.panelMaterial = panel.material;
        this.infraredMaterials.push(panel.material);
        group.add(panel);
        const support = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 8), new THREE.MeshStandardMaterial({ color: 0x7c9eaf, metalness: 0.7, roughness: 0.3 }));
        support.position.set(panel.position.x, 0.35, panel.position.z);
        group.add(support);
      }
    }
    group.position.set(x, 0, z);
    this.scene.add(group);
  }

  addControlBuilding(x, y, z, width, height, depth, color) {
    const building = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), new THREE.MeshStandardMaterial({ color, roughness: 0.58, metalness: 0.22 }));
    building.position.set(x, y + height / 2, z);
    building.castShadow = true;
    building.receiveShadow = true;
    this.scene.add(building);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(width * 0.84, 0.08, depth * 0.84), new THREE.MeshStandardMaterial({ color: 0x39d7c5, emissive: 0x0b6a66, emissiveIntensity: 0.7 }));
    roof.position.set(x, y + height + 0.04, z);
    this.scene.add(roof);
  }

  addCoolingTower(x, y, z) {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.62, 1.1, 16), new THREE.MeshStandardMaterial({ color: 0x7a9daf, roughness: 0.76 }));
    tower.position.set(x, y + 0.55, z);
    tower.castShadow = true;
    this.scene.add(tower);
  }

  addRoute(name, points) {
    const curve = new THREE.CatmullRomCurve3(points);
    this.route = curve;
    const geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(80));
    const line = new THREE.Line(geometry, new THREE.LineDashedMaterial({ color: 0x39d7c5, dashSize: 0.26, gapSize: 0.16, linewidth: 2 }));
    line.computeLineDistances();
    line.userData.route = name;
    this.scene.add(line);
    const nodeGeometry = new THREE.SphereGeometry(0.07, 10, 10);
    for (let i = 0; i < points.length; i += 1) {
      const node = new THREE.Mesh(nodeGeometry, new THREE.MeshBasicMaterial({ color: 0x39d7c5 }));
      node.position.copy(points[i]);
      this.scene.add(node);
    }
  }

  addScanBeam() {
    const material = new THREE.MeshBasicMaterial({ color: 0x39d7c5, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false });
    this.scanBeam = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.5, 32, 1, true), material);
    this.scanBeam.rotation.x = Math.PI;
    this.scanBeam.position.set(0, 2.8, 0);
    this.scene.add(this.scanBeam);
  }

  addHotspot(position, title, detail, color = 0xff7d7b) {
    const marker = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.4, roughness: 0.25 }));
    marker.position.copy(position);
    marker.userData.hotspot = { title, detail, marker };
    this.scene.add(marker);
    this.clickables.push(marker);
    this.hotspots.push(marker.userData.hotspot);
    const halo = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.23, 32), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7, side: THREE.DoubleSide }));
    halo.rotation.x = -Math.PI / 2;
    halo.position.set(position.x, 0.06, position.z);
    halo.userData.hotspotHalo = true;
    this.scene.add(halo);
  }

  loadDrone() {
    const loader = new GLTFLoader();
    loader.load("models/drone1.glb", (gltf) => {
      this.drone = gltf.scene;
      const bounds = new THREE.Box3().setFromObject(this.drone);
      const size = bounds.getSize(new THREE.Vector3());
      const largest = Math.max(size.x, size.y, size.z) || 1;
      this.drone.scale.setScalar(2.1 / largest);
      this.drone.traverse((node) => { if (node.isMesh) { node.castShadow = true; node.receiveShadow = true; } });
      this.drone.position.set(0, 2.5, 0);
      this.scene.add(this.drone);
      this.setHint("三维模型已加载 · 可拖拽旋转和滚轮缩放");
    }, undefined, (error) => {
      console.warn("无人机 GLB 加载失败", error);
      this.setHint("无人机模型加载失败，场站三维场景仍可操作。", true);
    });
  }

  bindControls() {
    this.canvas.addEventListener("click", this.onClick);
    this.root.querySelector("[data-three-hotspots]").addEventListener("click", (event) => {
      const button = event.target.closest("[data-hotspot-index]");
      if (button) this.selectHotspot(Number(button.dataset.hotspotIndex));
    });
  }

  handleAction(action) {
    if (action === "reset") this.resetView();
    if (action === "simulate") {
      this.running = !this.running;
      const button = this.root.querySelector('[data-three-action="simulate"]');
      if (button) button.textContent = this.running ? "暂停演示" : "开始演示";
      this.setState(this.running ? "巡检执行中" : "待机");
    }
    if (action === "mode") {
      this.infrared = !this.infrared;
      const button = this.root.querySelector('[data-three-action="mode"]');
      if (button) button.textContent = this.infrared ? "可见光图层" : "红外图层";
      this.updateMaterials();
    }
  }

  handleCanvasClick(event) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.clickables, false);
    if (hits.length) this.selectHotspot(this.hotspots.indexOf(hits[0].object.userData.hotspot));
  }

  selectHotspot(index) {
    const selected = this.hotspots[index];
    if (!selected) return;
    this.hotspots.forEach((item) => item.marker.scale.setScalar(item === selected ? 1.45 : 1));
    this.setState("对象已选中");
    this.setHint(`${selected.title} · ${selected.detail}`);
    this.root.querySelectorAll("[data-hotspot-index]").forEach((button) => button.classList.toggle("active", Number(button.dataset.hotspotIndex) === index));
  }

  updateMaterials() {
    this.infraredMaterials.forEach((material, index) => {
      material.color.set(this.infrared ? new THREE.Color().setHSL(0.02 + (index % 7) * 0.012, 0.88, 0.48) : new THREE.Color(0x14658f));
      material.emissive.set(this.infrared ? 0x8a1e12 : 0x041a2c);
      material.emissiveIntensity = this.infrared ? 1.2 : 0.55;
    });
    this.setState(this.infrared ? "红外图层" : "可见光图层");
  }

  resetView() {
    if (!this.camera || !this.controls) { this.setState("三维引擎不可用"); return; }
    this.camera.position.copy(this.initialCamera.position);
    this.controls.target.copy(this.initialCamera.target);
    this.controls.update();
    this.setState("视角已重置");
  }

  setMetrics() {
    const values = this.key === "solarTwin" ? { objects: "42", online: "98.2%", alerts: "02", coverage: "78%" } : this.key === "aiMap" ? { objects: "36", online: "94.6%", alerts: "05", coverage: "63%" } : this.key === "uavSolution" ? { objects: "28", online: "100%", alerts: "03", coverage: "68%" } : { objects: "31", online: "96.8%", alerts: "04", coverage: "82%" };
    Object.entries(values).forEach(([key, value]) => { const node = this.root.querySelector(`[data-three-metric="${key}"]`); if (node) node.textContent = value; });
    const list = this.root.querySelector("[data-three-hotspots]");
    list.innerHTML = this.hotspots.map((item, index) => `<button class="three-hotspot-item" data-hotspot-index="${index}"><span class="three-hotspot-dot"></span><span><strong>${item.title}</strong><small>${item.detail}</small></span></button>`).join("");
  }

  setLoading(visible) { const node = this.root.querySelector("[data-three-loading]"); if (node) node.classList.toggle("hidden", !visible); }
  setState(text) { this.root.querySelectorAll("[data-three-state]").forEach((node) => { node.textContent = text; }); }
  setHint(text, danger = false) { const node = this.root.querySelector("[data-three-hint]"); if (node) { node.textContent = text; node.classList.toggle("danger", danger); } }

  resize() {
    if (!this.renderer || !this.camera) return;
    const width = Math.max(this.canvas.clientWidth, 320);
    const height = Math.max(this.canvas.clientHeight, 300);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  animate() {
    this.frame = requestAnimationFrame(() => this.animate());
    const delta = this.clock.getDelta();
    if (this.running) {
      this.simTime = (this.simTime + delta * 0.075) % 1;
      if (this.drone && this.route) {
        const point = this.route.getPointAt(this.simTime);
        const next = this.route.getPointAt((this.simTime + 0.01) % 1);
        this.drone.position.copy(point);
        this.drone.lookAt(next);
        this.drone.rotation.y += Math.PI;
      }
      if (this.scanBeam && this.drone) { this.scanBeam.position.copy(this.drone.position); this.scanBeam.position.y -= 0.55; this.scanBeam.visible = true; }
    } else if (this.scanBeam) {
      this.scanBeam.visible = this.key === "uavSolution";
    }
    this.hotspots.forEach((item, index) => { item.marker.rotation.y += delta * 0.7; item.marker.position.y = item.marker.userData.baseY || item.marker.position.y; item.marker.userData.baseY = item.marker.position.y; });
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    window.removeEventListener("resize", this.onResize);
    this.canvas.removeEventListener("click", this.onClick);
    if (this.controls) this.controls.dispose();
    if (this.renderer) { this.renderer.dispose(); this.renderer.forceContextLoss(); }
    this.root.querySelector("[data-three-hotspots]").innerHTML = "";
  }
}

function activateDemo(view) {
  if (activeDemo) { activeDemo.dispose(); activeDemo = null; }
  const root = document.querySelector(`[data-three-demo="${view}"]`);
  if (!root) return;
  activeDemo = new ThreeDemo(root, view);
  activeDemo.init();
}

window.addEventListener("demo-view-change", (event) => {
  const view = event.detail;
  if (DEMO_KEYS.has(view)) activateDemo(view);
  else if (activeDemo) { activeDemo.dispose(); activeDemo = null; }
});

window.addEventListener("three-demo-action", (event) => {
  if (activeDemo && event.detail?.demoKey === activeDemo.key) activeDemo.handleAction(event.detail.action);
});

window.__threeDemoReady = true;

// app.js can render a scene before this module finishes loading. Reconcile the
// latest view once the listener is ready so the first navigation click is not lost.
if (DEMO_KEYS.has(window.__activeDemoView)) activateDemo(window.__activeDemoView);
