# 第二届 SIS 上海国际学校足球邀请赛

**2026~2027 · 奖杯与奖牌设计初稿 V0.2**

[下载 3D 页面](https://raw.githubusercontent.com/guoc3268-gif/CodexFile/main/sis-winter-cup-awards/v0.2/viewer/index.html) · [查看 A3 交接稿（PDF，11 页）](sis-awards-v0.2.pdf)

保存 3D 页面的 HTML 文件并用支持 WebGL 的浏览器打开。七款模型和查看器内置在 HTML 中，打开后可以离线切换团队奖项和个人奖杯，拖动旋转、滚轮或双指缩放，也可以直接切换六个固定视角。桌面上聚焦画布后，可用方向键旋转和加减键缩放。

![奖杯与奖牌总览](overview.png)

## 造型

保留第一稿「登阶」的双翼、横梁托球和阶梯基座。新版每侧增加一道回折外翼，给主体和外翼之间留出缝隙。主翼折面增加亮脊和深色嵌线，底座以香槟金细边分层。奖牌延续球场横线与阶梯刻线，增加倒角、双弧包边与深色名次嵌片。器物标志和挂带字标均用 SIS。

| 奖项 | 概念规格 | 分面图 | 3D 模型 |
| --- | --- | --- | --- |
| 冠军奖杯 | 高 580 mm，宽约 330 mm，深 204 mm | [六视图](boards/02-trophy-six-views.svg) · [结构与铭牌](boards/03-trophy-details.svg) | [GLB](viewer/models/trophy.glb) |
| 冠军金牌 | 86 × 96 mm · 坯体厚 6.5 mm | [六视图](boards/04-medal-gold.svg) | [GLB](viewer/models/gold.glb) |
| 亚军银牌 | 86 × 96 mm · 坯体厚 6.5 mm | [六视图](boards/05-medal-silver.svg) | [GLB](viewer/models/silver.glb) |
| 季军铜牌 | 86 × 96 mm · 坯体厚 6.5 mm | [六视图](boards/06-medal-bronze.svg) | [GLB](viewer/models/bronze.glb) |
| 射手王奖杯 | 约 175 × 118 × 340 mm | [六视图](boards/09-scorer-six-views.svg) | [GLB](viewer/models/scorer.glb) |
| 助攻王奖杯 | 约 180 × 118 × 330 mm | [六视图](boards/10-assist-six-views.svg) | [GLB](viewer/models/assist.glb) |
| 最佳门将奖杯 | 约 175 × 118 × 320 mm | [六视图](boards/11-keeper-six-views.svg) | [GLB](viewer/models/keeper.glb) |
| 挂带 | 宽 25 mm · 三款共用 | [正背、布边、裁切端与穿带](boards/07-ribbon.svg) | |

![射手王、助攻王、最佳门将奖杯](individual-awards.png)

射手王用一支斜升折刃和第二道短刃表达射门。助攻王用金银两条错层折翼托起球体。最佳门将把包住球的臂形承托放进深色球门框。三款个人奖杯正面刻 SIS 与奖项名，背面用指定赛事全称及 2026~2027。

## 设计深化

- SVG 可编辑。中文使用 Noto Sans CJK SC。奖杯及奖牌的 GLB 使用米作为长度单位，可导入 Blender 查验与改形。
- 杯身和铭牌的正、背布置及三款奖牌的刻字已按分面图标出。三款奖牌背面均预留队名区。
- 这版尺寸、颜色和材质是概念方向。供应商需在打样前确认双翼及球座的连接、基座配重、奖牌通槽倒圆和实际色样。

本次使用的视觉、六视图、模型、互动和 PDF 方法已汇总到共享技能库。 [award-design-handoff](https://github.com/guoc3268-gif/Skills-Collected/tree/main/.agents/skills/award-design-handoff)
