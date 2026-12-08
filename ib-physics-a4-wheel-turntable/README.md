# 第 12 题 · 翻转车轮与旋转椅

[打开网页文件](https://github.com/guoc3268-gif/CodexFile/blob/main/ib-physics-a4-wheel-turntable/index.html)，点击右上角的下载按钮，再用浏览器打开本地的 `index.html`。可以播放、暂停、拖动翻面角度，切换车轮的初始转向，或调整三个物理量来重新计算。

## 怎么计算

初始取逆时针为正。假设轮子的自转快慢近似不变、绕竖直轴的外力矩可忽略。设轮轴相对于初始方向翻过 θ。

1. 初始总角动量为 $L_\mathrm{总}=I_\mathrm{轮}\omega_0$，其中 $\omega_0$ 带转向的正负号。
2. 翻到角度 θ 时，车轮的竖直角动量为 $L_{\mathrm{轮},z}=L_\mathrm{总}\cos\theta$。
3. 人和椅子获得的角动量为 $L_\mathrm{人椅}=L_\mathrm{总}-L_{\mathrm{轮},z}$。
4. 人椅角速度为 $\Omega=L_\mathrm{人椅}/I_\mathrm{人椅}$。若翻转 180°，得到 $\Omega=2I_\mathrm{轮}\omega_0/I_\mathrm{人椅}$。

取网页的默认示例，轮子起初逆时针，转动惯量 0.40 kg·m²，初始角速度 10.00 rad/s。人椅转动惯量为 5.00 kg·m²。翻转 180° 后，人椅的角动量是 $4.00-(-4.00)=8.00\,\mathrm{J\,s}$，角速度为 $8.00/5.00=1.60\,\mathrm{rad/s}$，方向是逆时针。
