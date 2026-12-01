# 第二届 SIS 上海国际学校足球邀请赛

**2026~2027 · 奖项设计图 V0.5**

[下载 6 页 A3 结构设计图](sis-awards-structure-v0.5.pdf) · [下载 11 页 A3 六视图](sis-awards-v0.5.pdf) · [下载可离线打开的 3D 页面](https://raw.githubusercontent.com/guoc3268-gif/CodexFile/main/sis-winter-cup-awards/v0.5/viewer/index.html)

![冠军奖杯与三款透明圆牌](overview.png)

## 打样评审图纸

| 图号 | 结构图 | 带标注的内容 |
| --- | --- | --- |
| S01 | [冠军杯外形](drawings/S01-champion-outline.svg) | 总高、最大外廓、双耳接点和底座基准 |
| S02 | [冠军杯剖面](drawings/S02-champion-section.svg) | 中空杯身、板厚、环柄焊点、圆足固定、配重 |
| S03 | [金靴装配](drawings/S03-scorer-mount.svg) | 球靴倾角、前掌承托柱、底面锁固和孔位 |
| S04 | [助攻王结构](drawings/S04-assist-mount.svg) | 支撑脚钢销、摆脚、足球定位和底座孔位 |
| S05 | [最佳门将结构](drawings/S05-keeper-mount.svg) | 后髋承托、躯干与伸臂钢芯、手套托球连接 |
| S06 | [透明圆牌装配](drawings/S06-medal-assembly.svg) | 外环尺寸、PMMA 止口、中央 SIS、背部穿带 |

建议先按图纸做结构评审和首件。实物投产前由供应商复核连接强度、配重、焊缝、夹持公差和样件手感，尤其确认飞扑门将的后髋承力件。图中的螺纹、钢芯与配重为建议结构。GLB 用于校对外观、姿态和比例。

## 外观与模型

冠军奖杯依据用户的欧冠大耳杯参考图，设计为银色中空杯体和高过杯口的环形双耳。正面 SIS 与年份，背面为赛事全称及届次。金靴向下倾斜约 28°，由前掌承托柱支撑。助攻王是支撑脚落地、另一脚向球摆动的球员。最佳门将是伸出单手托球的横向侧扑，承托位于后髋下方。三座个人奖杯都有深色底座及双面铭牌。

![射手王、助攻王、最佳门将](individual-awards.png)

| 奖项 | 外形建议 | 六视图 | GLB |
| --- | --- | --- | --- |
| 冠军奖杯 | 约 528 × 390 × 735 mm（宽 × 深 × 高） | [杯体](boards/02-trophy-six-views.svg) · [结构与刻字](boards/03-trophy-details.svg) | [冠军杯](viewer/models/trophy.glb) |
| 射手王 | 约 310 × 131 × 247 mm | [金靴](boards/09-scorer-six-views.svg) | [射手王](viewer/models/scorer.glb) |
| 助攻王 | 约 300 × 131 × 253 mm | [传球球员](boards/10-assist-six-views.svg) | [助攻王](viewer/models/assist.glb) |
| 最佳门将 | 约 368 × 155 × 279 mm | [飞扑门将](boards/11-keeper-six-views.svg) | [最佳门将](viewer/models/keeper.glb) |
| 金牌 | 圆环 Ø85 mm | [金牌](boards/04-medal-gold.svg) | [金牌](viewer/models/gold.glb) |
| 银牌 | 圆环 Ø85 mm | [银牌](boards/05-medal-silver.svg) | [银牌](viewer/models/silver.glb) |
| 铜牌 | 圆环 Ø85 mm | [铜牌](boards/06-medal-bronze.svg) | [铜牌](viewer/models/bronze.glb) |
| 挂带 | 18 mm 宽，从后部穿带 | [织带两面与穿带](boards/07-ribbon.svg) | |

三款奖牌沿用确认中的透明圆形方案。中央为双面 SIS 字牌，外圈信息留白。保存 HTML 后用支持 WebGL 2 的近期浏览器打开，可离线旋转、缩放及切换模型。GLB 以米为单位，SVG 图纸可在设计软件中编辑。
