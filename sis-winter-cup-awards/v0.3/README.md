# 第二届 SIS 上海国际学校足球邀请赛

**2026~2027 · 奖杯与奖牌设计初稿 V0.3**

[下载离线 3D 页面](https://raw.githubusercontent.com/guoc3268-gif/CodexFile/main/sis-winter-cup-awards/v0.3/viewer/index.html) · [查看 A3 设计师交接稿（PDF，11 页）](sis-awards-v0.3.pdf)

![冠军奖杯和三款奖牌](overview.png)

## 设计方向

冠军杯从大力神杯的托举动作出发，用两道向上旋拧的金属面连接八角底座与金球。球面保留足球的五边形和六边形分缝，深绿嵌线沿双翼上升，配合底座的深绿腰线。
[大力神杯实物参考](https://commons.wikimedia.org/wiki/Category:FIFA_World_Cup_Trophy)

个人奖杯各有自己的剪影。射手王是抬起鞋尖的金靴，刻画鞋口、鞋带和鞋钉。助攻王在两条前后错位的金银轨迹交汇处托起球。最佳门将用弯曲的指节与有护掌纹的手套收住来球。
[世界杯金靴与金手套参考](https://en.wikipedia.org/wiki/FIFA_World_Cup_awards)

金、银、铜三款奖牌采用共同的圆形轮廓、顶部弧形贯通挂带口与深绿珐琅面。三款以金属色和名次区分。背面保留赛事全称、届次与刻名留白区。

![射手王、助攻王、最佳门将三款奖杯](individual-awards.png)

## 六视图与模型

| 奖项 | 概念尺寸 | 交接画板 | 模型 |
| --- | --- | --- | --- |
| 冠军奖杯 | 约 254 × 219 × 696 mm | [六视图](boards/02-trophy-six-views.svg) · [材质与铭牌](boards/03-trophy-details.svg) | [GLB](viewer/models/trophy.glb) |
| 冠军金牌 | 直径 90 mm · 金属坯厚 7.4 mm | [六视图](boards/04-medal-gold.svg) | [GLB](viewer/models/gold.glb) |
| 亚军银牌 | 直径 90 mm · 金属坯厚 7.4 mm | [六视图](boards/05-medal-silver.svg) | [GLB](viewer/models/silver.glb) |
| 季军铜牌 | 直径 90 mm · 金属坯厚 7.4 mm | [六视图](boards/06-medal-bronze.svg) | [GLB](viewer/models/bronze.glb) |
| 射手王 | 约 218 × 129 × 325 mm | [六视图](boards/09-scorer-six-views.svg) | [GLB](viewer/models/scorer.glb) |
| 助攻王 | 约 203 × 127 × 338 mm | [六视图](boards/10-assist-six-views.svg) | [GLB](viewer/models/assist.glb) |
| 最佳门将 | 约 167 × 131 × 356 mm | [六视图](boards/11-keeper-six-views.svg) | [GLB](viewer/models/keeper.glb) |
| 挂带 | 宽 25 mm · 三款共用 | [正背、布边、裁切端与穿带](boards/07-ribbon.svg) | |

- 保存 HTML 后，用支持 WebGL 2 的近期浏览器打开，七款模型都可离线查看。拖动旋转，滚轮或双指缩放。聚焦画布后也可用方向键和加减键。
- GLB 采用米为单位，建模组件按部件命名，可导入 Blender 深化。SVG 的文字与版面可编辑，其中器物图像来自对应 3D 模型的渲染。
- 尺寸是设计初稿建议。打样时请复核冠军杯的配重与握持、球体和双翼的固定、奖牌弧口强度和倒圆、铭牌刻名内容及实物色样。

采用已归档的[赛事奖项设计与交接技能](https://github.com/guoc3268-gif/Skills-Collected/tree/main/.agents/skills/award-design-handoff)。
