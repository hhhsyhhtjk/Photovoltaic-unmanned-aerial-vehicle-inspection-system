# 本地展示页

仓库原始内容是 Spring Boot 后端接口样例和功能截图，已补充一个可独立运行的静态演示页：

- 页面位置：`src/main/resources/static/index.html`
- 可交互内容：场景导航、任务列表、创建任务、告警标记已读、设备台账、分析报告，以及 9 个高清功能演示页
- 后端可用时，创建任务会尝试调用 `POST /api/tasks`；后端不可用时自动切换为本地演示模式
- README 资料页：巡检交互流程、AI 缺陷识别、工单管理、数据算法分析、无人巡检方案对比
- 场景参考页：系统首页大屏、光伏场站监控、AI 地图识别、无人机光伏巡检解决方案
- 高清原图资源已复制到 `src/main/resources/static/imgs`；每个演示页都可以点击“打开高清原图”查看完整资料

## 推荐启动方式

环境依赖已经集中在 `E:\System Model\environment-config`，包括 JDK 17、Maven 3.9.16、Node.js 和 Playwright 工具。PowerShell 中执行：

```powershell
Set-Location 'E:\System Model\environment-config'
. .\setup-env.ps1
Set-Location 'E:\System Model\3D MAX\energy-uav-platform'
& "$env:JAVA_HOME\bin\java.exe" -jar '.\target\smart-energy-uav-platform-0.1.0.jar'
```

然后打开：<http://localhost:8080>

## 不依赖 Java 的快速展示

在仓库根目录运行：

```bash
python -m http.server 5173 -d src/main/resources/static
```

然后打开：<http://localhost:5173>

也可以直接双击 `src/main/resources/static/index.html`，但通过本地 HTTP 服务打开时图片和交互更稳定。

## 录屏建议

建议按下面顺序演示：

1. 运行总览：介绍三大场景、实时航线、告警队列和关键指标。
2. 点击“创建巡检任务”：选择场景和区域，提交一个新任务。
3. 点击“巡检任务”和“缺陷中心”：展示任务闭环、告警处置。
4. 点击“设备台账”和“分析报告”：展示设备档案和自动汇总能力。
5. 点击“功能演示”：依次展示 README 中的 5 张功能资料图，并点击“打开高清原图”查看细节。
6. 点击“场景演示”：展示补充的系统首页、光伏场站、AI 地图和解决方案参考页。

页面右下角的 `Demo Mode` 表示这是一套用于展示的本地模拟数据；补充的 4 个场景页是用户提供的参考资料，不代表生产环境已接入真实无人机或 AI 模型。

## GitHub 远程观看

GitHub Pages 发布地址：<https://hhhsyhhtjk.github.io/Photovoltaic-unmanned-aerial-vehicle-inspection-system/>

仓库通过 `.github/workflows/pages.yml` 自动发布 `src/main/resources/static`，无需启动 Java 后端即可观看前端演示；创建任务等需要后端的操作会自动回退到本地演示模式。
