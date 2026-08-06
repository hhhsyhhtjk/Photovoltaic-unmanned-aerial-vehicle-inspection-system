const state = {
  activeView: "overview",
  tasks: [
    { name: "苏州光伏基地 · 例行巡检", scene: "光伏", area: "苏州 / 吴江区", owner: "陈思远", progress: 78, status: "执行中" },
    { name: "张北风场 · 叶片专项检查", scene: "风机", area: "张家口 / 张北县", owner: "王海宁", progress: 42, status: "执行中" },
    { name: "南昌输电线 · 春季复核", scene: "电力", area: "南昌 / 红谷滩", owner: "赵子昂", progress: 100, status: "已完成" },
    { name: "盐城海上风电 · 红外巡检", scene: "风机", area: "盐城 / 黄海海域", owner: "李晨", progress: 0, status: "待执行" }
  ],
  alerts: [
    { title: "光伏组件热斑疑似异常", detail: "苏州光伏基地 · #A-03-118", time: "刚刚", tone: "danger", read: false },
    { title: "风机叶片边缘出现裂纹", detail: "张北风场 · WT-07", time: "12分钟前", tone: "warning", read: false },
    { title: "输电线路绝缘子污秽", detail: "南昌输电线 · LK-218", time: "28分钟前", tone: "danger", read: false },
    { title: "巡检数据回传延迟", detail: "盐城海上风电 · UAV-04", time: "41分钟前", tone: "warning", read: false }
  ]
};

window.__threeDemoReady = false;

const viewMeta = {
  overview: { title: "巡检态势总览", crumb: "运行总览" },
  tasks: { title: "巡检任务中心", crumb: "巡检任务" },
  alerts: { title: "缺陷与告警中心", crumb: "缺陷中心" },
  assets: { title: "设备台账", crumb: "设备台账" },
  reports: { title: "分析报告", crumb: "分析报告" },
  workflow: { title: "巡检交互流程", crumb: "功能演示 / 交互流程" },
  aiResults: { title: "AI缺陷识别结果", crumb: "功能演示 / AI识别" },
  workorders: { title: "工单管理与处理流程", crumb: "功能演示 / 工单管理" },
  analytics: { title: "数据算法可视化分析", crumb: "功能演示 / 数据分析" },
  comparison: { title: "无人巡检方案对比", crumb: "功能演示 / 方案对比" },
  portal: { title: "光伏发电无人机巡检系统", crumb: "场景演示 / 系统首页" },
  solarTwin: { title: "光伏场站监控", crumb: "场景演示 / 光伏场站" },
  aiMap: { title: "AI地图识别", crumb: "场景演示 / AI地图" },
  uavSolution: { title: "无人机光伏巡检解决方案", crumb: "场景演示 / 解决方案" }
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function renderAlerts() {
  const pendingCount = state.alerts.filter((alert) => !alert.read).length;
  $("#alertCount").textContent = String(pendingCount).padStart(2, "0");
  $("#alertList").innerHTML = state.alerts.map((alert) => `
    <article class="alert-item ${alert.tone === "warning" ? "warning" : ""} ${alert.read ? "read" : ""}">
      <span class="alert-mark"></span>
      <div><strong>${alert.title}</strong><p>${alert.detail}</p></div>
      <time>${alert.read ? "已读" : alert.time}</time>
    </article>
  `).join("");
}

function sceneClass(scene) {
  return scene === "光伏" ? "solar" : scene === "风机" ? "wind" : "";
}

function statusClass(status) {
  return status === "执行中" ? "running" : status === "已完成" ? "done" : "pending";
}

function renderTasks() {
  $("#taskTableBody").innerHTML = state.tasks.map((task) => `
    <tr>
      <td>${task.name}</td>
      <td><span class="scene-tag ${sceneClass(task.scene)}">${task.scene}</span></td>
      <td>${task.area}</td>
      <td>${task.owner}</td>
      <td class="progress-cell"><div class="progress-line"><div class="progress-track"><i style="width:${task.progress}%"></i></div><span>${task.progress}%</span></div></td>
      <td><span class="status-tag ${statusClass(task.status)}">${task.status}</span></td>
      <td><button class="row-more" data-task="${task.name}" title="查看任务">···</button></td>
    </tr>
  `).join("");
  $$("[data-task]").forEach((button) => button.addEventListener("click", () => showToast(`已打开任务：${button.dataset.task}`)));
}

function setActiveView(view) {
  state.activeView = view;
  window.__activeDemoView = view;
  $$(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.view === view));
  $("#breadcrumbCurrent").textContent = viewMeta[view].crumb;
  $("#pageTitle").textContent = viewMeta[view].title;
  if (view === "overview") {
    $("#overviewView").classList.remove("hidden");
    $("#secondaryView").classList.add("hidden");
    return;
  }
  $("#overviewView").classList.add("hidden");
  $("#secondaryView").classList.remove("hidden");
  const kickerMap = {
    tasks: "TASK CENTER",
    alerts: "ALERT CENTER",
    assets: "ASSET REGISTER",
    reports: "REPORT CENTER",
    workflow: "INTERACTION FLOW",
    aiResults: "AI DEFECT REVIEW",
    workorders: "WORK ORDER HUB",
    analytics: "ALGORITHM ANALYTICS",
    comparison: "SOLUTION COMPARISON",
    portal: "SCENE SHOWCASE",
    solarTwin: "SCENE SHOWCASE",
    aiMap: "SCENE SHOWCASE",
    uavSolution: "SCENE SHOWCASE"
  };
  $("#secondaryKicker").textContent = kickerMap[view] || "DEMO SHOWCASE";
  $("#secondaryTitle").textContent = viewMeta[view].title;
  const descriptionMap = {
    tasks: "统一管理创建、执行和验收流程。",
    alerts: "集中查看 AI 识别结果和异常处置状态。",
    assets: "维护无人机、载荷与新能源设备档案。",
    reports: "按场景生成巡检效率与缺陷趋势报告。",
    workflow: "从站点管理、航线规划到巡检报告，串起一体化巡检闭环。",
    aiResults: "展示数字化场站、缺陷标注和巡检报告管理等 AI 识别结果。",
    workorders: "把巡检报告、故障指引和处置材料汇总到统一工单流程。",
    analytics: "用可视化样例展示热斑、遮挡、短路等算法分析结果。",
    comparison: "对照传统人工巡检与无人机方案的效率、安全、成本和智能化能力。",
    portal: "光伏发电无人机巡检系统的入口大屏与核心能力导航。",
    solarTwin: "光伏场站实时发电、设备状态和环境温度的监控场景。",
    aiMap: "在地图场景中查看目标区域、红外结果和缺陷处置状态。",
    uavSolution: "展示无人机光伏巡检方案的航线、载荷、识别和数据闭环。"
  };
  $("#secondaryDescription").textContent = descriptionMap[view] || "演示模式功能资料。";
  $("#secondaryContent").innerHTML = buildSecondaryContent(view);
  window.dispatchEvent(new CustomEvent("demo-view-change", { detail: view }));
  $$("[data-secondary-task]").forEach((button) => button.addEventListener("click", () => openTaskDetail(button.dataset.secondaryTask)));
  $$("[data-showcase-back]").forEach((button) => button.addEventListener("click", () => setActiveView("overview")));
  $$("[data-showcase-preview]").forEach((button) => button.addEventListener("click", () => openAssetPreview(button.dataset.showcasePreview, button.dataset.previewTitle)));
}

function threeDemoPanel(demoKey, title) {
  return `<section class="three-demo-panel" data-three-demo="${demoKey}">
    <div class="three-demo-heading">
      <div><div class="section-kicker">INTERACTIVE 3D</div><h3>三维场景 · ${title}</h3><p>拖拽旋转 · 滚轮缩放 · 点击热点查看对象状态</p></div>
      <div class="three-demo-actions"><button class="outline-button" data-three-action="reset">重置视角</button><button class="primary-button" data-three-action="simulate">开始演示</button><button class="outline-button" data-three-action="mode">红外图层</button></div>
    </div>
    <div class="three-demo-body">
      <div class="three-viewport"><canvas class="three-canvas" data-three-canvas aria-label="三维巡检场景"></canvas><div class="three-loading" data-three-loading>正在加载三维场景…</div><div class="three-canvas-hud"><span data-three-state>初始化</span><span data-three-hud>拖动查看</span></div></div>
      <aside class="three-inspector"><div class="three-inspector-head"><span>SCENE TELEMETRY</span><b data-three-state>待机</b></div><div class="three-stat-grid"><div><span>场景对象</span><strong data-three-metric="objects">--</strong></div><div><span>在线设备</span><strong data-three-metric="online">--</strong></div><div><span>识别异常</span><strong data-three-metric="alerts">--</strong></div><div><span>覆盖进度</span><strong data-three-metric="coverage">--</strong></div></div><div class="three-hotspot-title">可交互对象</div><div class="three-hotspots" data-three-hotspots></div><p class="three-hint" data-three-hint>选择场景中的标记，查看对象详情。</p></aside>
    </div>
  </section>`;
}

function showcasePage({ image, alt, badge, title, description, bullets, note, reference = false, demoKey = "" }) {
  return `<div class="showcase-layout ${reference ? "reference-layout" : ""}">
    <div class="showcase-media ${reference ? "mobile-reference" : ""}">
      <img src="${image}" alt="${alt}" loading="eager" decoding="async" />
    </div>
    <div class="showcase-copy">
      <span class="showcase-badge">${badge}</span>
      <h3>${title}</h3>
      <p>${description}</p>
      <ul>${bullets.map((bullet) => `<li>${bullet}</li>`).join("")}</ul>
      <p class="showcase-note">${note}</p>
      <div class="showcase-actions">
        <button class="outline-button" data-showcase-back>返回运行总览</button>
        <button class="primary-button" data-showcase-preview="${image}" data-preview-title="${title}">打开高清原图 ↗</button>
      </div>
    </div>
  </div>${demoKey ? threeDemoPanel(demoKey, title) : ""}`;
}

function buildSecondaryContent(view) {
  if (view === "tasks") {
    return `<table class="secondary-table"><thead><tr><th>任务名称</th><th>场景</th><th>区域</th><th>负责人</th><th>进度</th><th>状态</th><th></th></tr></thead><tbody>${state.tasks.map((task) => `<tr><td>${task.name}</td><td><span class="scene-tag ${sceneClass(task.scene)}">${task.scene}</span></td><td>${task.area}</td><td>${task.owner}</td><td>${task.progress}%</td><td><span class="status-tag ${statusClass(task.status)}">${task.status}</span></td><td><button class="text-button" data-secondary-task="${task.name}">查看 →</button></td></tr>`).join("")}</tbody></table>`;
  }
  if (view === "alerts") {
    return `<div class="stat-blocks"><div class="stat-block"><span>待处理告警</span><strong class="red-text">05</strong></div><div class="stat-block"><span>今日已闭环</span><strong>21</strong></div><div class="stat-block"><span>平均响应时间</span><strong>18<small>min</small></strong></div></div><div style="height:22px"></div><table class="secondary-table"><thead><tr><th>告警内容</th><th>来源设备</th><th>优先级</th><th>发现时间</th><th>状态</th></tr></thead><tbody>${state.alerts.map((alert) => `<tr><td>${alert.title}</td><td>${alert.detail.split(" · ")[0]}</td><td><span class="status-tag ${alert.tone === "danger" ? "pending" : "running"}">${alert.tone === "danger" ? "高" : "中"}</span></td><td>${alert.time}</td><td>待处理</td></tr>`).join("")}</tbody></table>`;
  }
  if (view === "assets") return `<div class="stat-blocks"><div class="stat-block"><span>无人机</span><strong>12</strong></div><div class="stat-block"><span>可见光载荷</span><strong>18</strong></div><div class="stat-block"><span>红外载荷</span><strong>09</strong></div></div><div style="height:22px"></div><table class="secondary-table"><thead><tr><th>设备编号</th><th>设备类型</th><th>所属区域</th><th>在线状态</th><th>最近巡检</th></tr></thead><tbody><tr><td>UAV-04</td><td>Matrice 350 RTK</td><td>盐城海上风电</td><td><span class="status-tag running">在线</span></td><td>18:32</td></tr><tr><td>UAV-07</td><td>M300 RTK</td><td>张北风场</td><td><span class="status-tag running">在线</span></td><td>18:29</td></tr><tr><td>IR-09</td><td>红外热成像仪</td><td>苏州光伏基地</td><td><span class="status-tag done">待机</span></td><td>17:58</td></tr></tbody></table>`;
  if (view === "workflow") return showcasePage({
    image: "imgs/2_pages.png",
    alt: "巡检交互流程资料图",
    badge: "README FUNCTION 02",
    title: "巡检交互流程",
    description: "以一体化巡检平台为中心，串联站场管理、航线管理、巡检管理、消缺管理与机库联动。",
    bullets: ["01 · 站场管理：维护新能源站点和设备范围", "02 · 航线管理：创建、调整和复用巡检航线", "03 · 巡检管理：发起计划巡检与联动巡检", "04 · 消缺管理：将异常发现转入处置闭环"],
    note: "来源：仓库 README 功能资料 · 高清原图可在预览中查看"
  });
  if (view === "aiResults") return showcasePage({
    image: "imgs/3_arch.png",
    alt: "AI缺陷识别结果展示资料图",
    badge: "README FUNCTION 03",
    title: "AI缺陷识别结果展示",
    description: "从数字化场站与资产盘点，到精细化航线制作、巡检报告管理和算法模型分析，形成识别结果展示链路。",
    bullets: ["数字化场站：查看场区与资产空间关系", "精细化航线：按目标区域规划飞行任务", "报告管理：沉淀识别证据与复核记录", "算法模型：统一查看巡检大数据和识别结果"],
    note: "来源：仓库 README 功能资料 · 页面用于演示资料浏览"
  });
  if (view === "workorders") return showcasePage({
    image: "imgs/4_mobile.png",
    alt: "工单管理与处理流程资料图",
    badge: "README FUNCTION 04",
    title: "工单管理与处理流程",
    description: "将巡检报告、故障指引 APP 和处置材料连接起来，让缺陷从发现到派工、处理、复核有迹可循。",
    bullets: ["巡检报告：按分级分类管理和回溯", "故障指引：定位故障并快速找到处理建议", "处置材料：统一查看流程文档和现场证据", "工单闭环：支持责任分派、进度更新和验收"],
    note: "来源：仓库 README 功能资料 · 高清原图可在预览中查看"
  });
  if (view === "analytics") return showcasePage({
    image: "imgs/5_check.png",
    alt: "数据算法可视化分析资料图",
    badge: "README FUNCTION 05",
    title: "数据算法可视化分析",
    description: "以红外与可见光巡检样例展示热斑、掉落或掀翻、开路、短路、热斑和遮挡等算法识别类型。",
    bullets: ["红外热成像：快速定位温度异常区域", "缺陷分类：按算法结果组织复核任务", "样本对照：支持多场景的识别证据查看", "结果沉淀：为工单和报告提供结构化输入"],
    note: "来源：仓库 README 功能资料 · 页面保持原图比例展示"
  });
  if (view === "comparison") return showcasePage({
    image: "imgs/7_greate.png",
    alt: "无人巡检方案对比资料图",
    badge: "README FUNCTION 06",
    title: "无人巡检方案对比",
    description: "把传统人工巡检与本系统解决方案放在同一张对照页中，突出效率、安全、成本、数据管理和智能化差异。",
    bullets: ["巡检效率：无人机快速覆盖大范围场站", "安全性：减少高空、复杂环境下的人工暴露", "运营成本：降低人工、工时和设备损耗", "智能化：AI 识别、数据驱动和多维分析"],
    note: "来源：仓库 README 功能资料 · 适合演示视频中的方案说明页"
  });
  if (view === "portal") return showcasePage({
    image: "imgs/refs/mobile_home.jpg",
    alt: "光伏发电无人机巡检系统首页参考图",
    badge: "SCENE REFERENCE 01",
    title: "系统首页大屏",
    description: "展示光伏发电无人机巡检系统的入口场景，以预警服务、数据分析、资源管理和系统管理组织主要能力。",
    bullets: ["预警服务：集中查看异常与待处理事件", "数据分析：进入巡检数据和指标分析", "资源管理：管理场站、设备和影像资料", "系统管理：维护用户、权限和基础配置"],
    note: "来源：用户补充的场景参考图 · 页面仅展示演示资料",
    reference: true,
    demoKey: "portal"
  });
  if (view === "solarTwin") return showcasePage({
    image: "imgs/refs/solar_twin.jpg",
    alt: "光伏场站监控参考图",
    badge: "SCENE REFERENCE 02",
    title: "光伏场站监控",
    description: "对应光伏孪生场站的实时监控场景，突出发电量、发电效率、设备状态和环境温度等信息。",
    bullets: ["实时发电量：查看场站当前输出", "发电效率：对比场站运行效率变化", "设备状态：识别正常、异常和离线设备", "环境温度：辅助判断组件和逆变设备工况"],
    note: "来源：用户补充的场景参考图 · 页面仅展示演示资料",
    reference: true,
    demoKey: "solarTwin"
  });
  if (view === "aiMap") return showcasePage({
    image: "imgs/refs/ai_map.jpg",
    alt: "AI地图识别参考图",
    badge: "SCENE REFERENCE 03",
    title: "AI地图识别",
    description: "对应地图工作台中的目标区域、红外结果和识别记录浏览场景，适合作为 AI 缺陷识别页的扩展示意。",
    bullets: ["地图定位：快速定位巡检目标和场区", "结果叠加：在影像上查看识别区域", "记录筛选：按任务和缺陷类型筛选", "处置联动：将结果提交到复核或工单"],
    note: "来源：用户补充的场景参考图 · 页面仅展示演示资料",
    reference: true,
    demoKey: "aiMap"
  });
  if (view === "uavSolution") return showcasePage({
    image: "imgs/refs/uav_solution_clean.png",
    alt: "无人机光伏巡检解决方案参考图",
    badge: "SCENE REFERENCE 04",
    title: "无人机光伏巡检解决方案",
    description: "展示航线规划、飞行状态、红外热成像、可见光影像和 AI 识别结果组成的完整解决方案。",
    bullets: ["航线规划：自动生成并调整巡检路径", "多载荷采集：同步获得红外与可见光影像", "AI 识别：快速发现热斑、遮挡和结构异常", "数据闭环：形成报告、工单和历史追溯"],
    note: "来源：用户补充的场景参考图 · 页面仅展示演示资料",
    reference: true,
    demoKey: "uavSolution"
  });
  return `<div class="report-visual"><img src="imgs/6_flow.png" alt="平台技术架构图" /><div class="report-copy"><h3>今日巡检摘要</h3><p>基于已完成的 18 项任务，平台自动汇总今日巡检覆盖、缺陷识别和处置效率。</p><ul><li>巡检覆盖面积：1,284 km²</li><li>识别缺陷：26 项，其中高优先级 5 项</li><li>AI 识别准确率：93.4%</li><li>预计节省人工时：128 h</li></ul><button class="outline-button" id="exportReportButton">导出摘要报告</button></div></div>`;
}

function openModal() { $("#taskModal").classList.remove("hidden"); $("input[name=name]").focus(); }
function closeModal() { $("#taskModal").classList.add("hidden"); }
function openTaskDetail(taskName) {
  const task = state.tasks.find((item) => item.name === taskName);
  if (!task) {
    showToast("未找到该任务");
    return;
  }
  $("#taskDetailTitle").textContent = task.name;
  $("#taskDetailContent").innerHTML =
    '<div class="detail-grid">' +
      '<div class="detail-item"><span>巡检场景</span><strong>' + task.scene + '</strong></div>' +
      '<div class="detail-item"><span>执行区域</span><strong>' + task.area + '</strong></div>' +
      '<div class="detail-item"><span>负责人</span><strong>' + task.owner + '</strong></div>' +
      '<div class="detail-item"><span>当前状态</span><strong><span class="status-tag ' + statusClass(task.status) + '">' + task.status + '</span></strong></div>' +
      '<div class="detail-item full"><span>执行进度</span><div class="detail-progress"><div class="progress-line"><div class="progress-track"><i style="width:' + task.progress + '%"></i></div><span>' + task.progress + '%</span></div></div></div>' +
    '</div>' +
    '<div class="detail-footer"><button class="outline-button" id="detailCloseAction">关闭详情</button></div>';
  $("#taskDetailModal").classList.remove("hidden");
  $("#detailCloseAction").addEventListener("click", closeTaskDetail);
}
function closeTaskDetail() { $("#taskDetailModal").classList.add("hidden"); }
function openPreview() {
  $("#previewImage").src = "imgs/1_platform.png";
  $("#previewImage").alt = "一体化巡检平台功能截图";
  $("#previewTitle").textContent = "一体化巡检平台";
  $("#openArchitectureButton").textContent = "查看技术架构图";
  $("#previewMetaText").textContent = "仓库原有功能资料 · 关闭弹窗即可返回无人机总览";
  $("#previewModal").classList.remove("hidden");
}
function openAssetPreview(src, title) {
  $("#previewImage").src = src;
  $("#previewImage").alt = title;
  $("#previewTitle").textContent = title;
  $("#openArchitectureButton").textContent = "查看技术架构图";
  $("#previewMetaText").textContent = "高清演示资料 · 保持原图比例，可滚动查看";
  $("#previewModal").classList.remove("hidden");
}
function closePreview() { $("#previewModal").classList.add("hidden"); }
function showArchitecturePreview() {
  $("#previewImage").src = "imgs/6_flow.png";
  $("#previewImage").alt = "智慧能源无人机巡检平台技术架构图";
  $("#previewTitle").textContent = "平台技术架构图";
  $("#openArchitectureButton").textContent = "返回平台预览";
  $("#previewMetaText").textContent = "技术架构图 · 点击右上角 × 返回无人机总览";
}
function applyRegionFilter(scope) {
  const mapStage = $(".map-stage");
  mapStage.classList.remove("region-east-focus", "region-north-focus");
  const labels = {
    all: "全部区域 · 06 台飞行器执行中",
    east: "华东区域 · 03 台飞行器执行中",
    north: "华北区域 · 02 台飞行器执行中"
  };
  if (scope === "east") mapStage.classList.add("region-east-focus");
  if (scope === "north") mapStage.classList.add("region-north-focus");
  $("#mapFocusLabel").textContent = labels[scope] || labels.all;
  showToast("已切换至" + (scope === "east" ? "华东区域" : scope === "north" ? "华北区域" : "全部区域"));
}
function showToast(message) { const toast = $("#toast"); toast.textContent = message; toast.classList.add("show"); window.clearTimeout(showToast.timer); showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2600); }

async function createTask(form) {
  const formData = new FormData(form);
  const task = { name: formData.get("name"), scene: formData.get("scene"), area: formData.get("area"), owner: "李晨", progress: 0, status: "待执行" };
  try {
    const response = await fetch("/api/tasks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ scene: task.scene, area: task.area, routePlan: formData.get("routePlan"), parameters: { mode: "demo" } }) });
    if (response.ok) showToast("任务已提交到后端接口");
    else throw new Error("backend unavailable");
  } catch (error) {
    showToast("演示任务已创建（本地模式）");
  }
  state.tasks.unshift(task);
  renderTasks();
  closeModal();
}

renderAlerts();
renderTasks();

$$(".nav-item").forEach((item) => item.addEventListener("click", () => setActiveView(item.dataset.view)));
$$('[data-view-link]').forEach((button) => button.addEventListener('click', () => setActiveView(button.dataset.viewLink)));
$("#createTaskButton").addEventListener("click", openModal);
$("#secondaryCreateButton").addEventListener("click", openModal);
$("#closeModalButton").addEventListener("click", closeModal);
$("#cancelModalButton").addEventListener("click", closeModal);
$("#taskModal").addEventListener("click", (event) => { if (event.target.id === "taskModal") closeModal(); });
$("#closeTaskDetailButton").addEventListener("click", closeTaskDetail);
$("#taskDetailModal").addEventListener("click", (event) => { if (event.target.id === "taskDetailModal") closeTaskDetail(); });
$("#closePreviewButton").addEventListener("click", closePreview);
$("#previewModal").addEventListener("click", (event) => { if (event.target.id === "previewModal") closePreview(); });
$("#taskForm").addEventListener("submit", (event) => { event.preventDefault(); createTask(event.currentTarget); });
$("#refreshButton").addEventListener("click", () => showToast("数据已刷新 · 所有服务运行正常"));
$("#settingsButton").addEventListener("click", () => showToast("系统设置已打开（演示模式）"));
$("#acknowledgeButton").addEventListener("click", () => { state.alerts = state.alerts.map((alert) => ({ ...alert, read: true })); renderAlerts(); showToast("告警已全部标记为已读，记录仍保留"); });
$("#previewButton").addEventListener("click", openPreview);
$("#openArchitectureButton").addEventListener("click", () => { if ($("#previewImage").getAttribute("src").includes("6_flow")) openPreview(); else showArchitecturePreview(); });
$$(".hero-filters .filter-button").forEach((button) => button.addEventListener("click", () => { const group = button.parentElement; group.querySelectorAll(".filter-button").forEach((item) => item.classList.remove("active")); button.classList.add("active"); applyRegionFilter(button.dataset.scope); }));
$$(".heading-actions .filter-button").forEach((button) => button.addEventListener("click", () => { const group = button.parentElement; group.querySelectorAll(".filter-button").forEach((item) => item.classList.remove("active")); button.classList.add("active"); }));
document.addEventListener("click", (event) => { if (event.target.id === "exportReportButton") showToast("摘要报告已生成（演示模式）"); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape") { closeModal(); closeTaskDetail(); closePreview(); } });

// Keep the visible 3D controls responsive even if a browser blocks the
// optional Three.js module or WebGL initialization.
document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-three-action]");
  const root = button?.closest("[data-three-demo]");
  if (!button || !root) return;
  const detail = { demoKey: root.dataset.threeDemo, action: button.dataset.threeAction };
  window.dispatchEvent(new CustomEvent("three-demo-action", { detail }));
  if (window.__threeDemoReady) return;
  if (detail.action === "simulate") {
    const running = button.dataset.fallbackRunning !== "true";
    button.dataset.fallbackRunning = String(running);
    button.textContent = running ? "暂停演示" : "开始演示";
    root.querySelectorAll("[data-three-state]").forEach((node) => { node.textContent = running ? "巡检执行中" : "待机"; });
  } else if (detail.action === "mode") {
    const infrared = button.dataset.fallbackMode !== "true";
    button.dataset.fallbackMode = String(infrared);
    button.textContent = infrared ? "可见光图层" : "红外图层";
    root.querySelectorAll("[data-three-state]").forEach((node) => { node.textContent = infrared ? "红外图层" : "可见光图层"; });
  } else if (detail.action === "reset") {
    root.querySelectorAll("[data-three-state]").forEach((node) => { node.textContent = "视角已重置"; });
  }
});
