'use strict';

// Each path describes one side of the illustration. The diagram mirrors it at x=140.
const muscleViews = {
  front: [
    {
      id: 'front-deltoid', name: '三角肌', english: 'Deltoid', region: '肩部', labelY: 25,
      location: '覆盖肩关节外侧，围绕肩部形成圆弧。',
      action: '中束主要让上臂向侧面抬起。前束还帮助上臂向前抬。',
      example: '把手臂从身体两侧抬到肩膀高度。',
      shape: 'M 86 122 C 67 121 54 135 50 151 Q 51 168 64 180 Q 74 157 84 144 Q 91 133 86 122 Z',
    },
    {
      id: 'chest', name: '胸大肌', english: 'Pectoralis major', region: '胸部', labelY: 27,
      location: '覆盖胸前，从锁骨内侧、胸骨和邻近肋软骨延伸到上臂骨。',
      action: '把上臂拉向身体中线，也帮助上臂向内旋转。',
      example: '双手从身体两侧向前合拢，像抱一个大球。',
      shape: 'M 136 132 C 124 127 108 118 91 124 Q 91 138 76 157 Q 90 174 113 176 Q 132 175 137 166 Z',
    },
    {
      id: 'biceps', name: '肱二头肌', english: 'Biceps brachii', region: '上臂', labelY: 33,
      location: '位于上臂前侧，从肩胛骨跨过肩关节和肘关节，连接到前臂的桡骨。',
      action: '弯曲肘关节，并让前臂旋转到掌心朝上。',
      example: '掌心朝上，把水杯从桌面举到胸前。',
      shape: 'M 66 176 Q 75 160 78 165 Q 76 183 71 200 Q 66 218 55 230 Q 48 218 52 203 Q 57 187 66 176 Z',
    },
    {
      id: 'abs', name: '腹直肌', english: 'Rectus abdominis', region: '腹部', labelY: 37,
      location: '沿腹部正中线分布，从耻骨延伸到下胸骨和肋软骨。',
      action: '使躯干向前弯曲，也帮助维持腹压。',
      example: '从仰卧姿势把肩胛骨微微抬离地面。',
      shape: 'M 135 174 Q 126 177 114 183 Q 108 216 112 248 Q 115 269 136 296 Q 137 264 136 230 Z',
    },
    {
      id: 'oblique', name: '腹外斜肌', english: 'External oblique', region: '腹部', labelY: 39,
      location: '覆盖腹部两侧的浅层，从下方肋骨斜向腹部中线和骨盆。',
      action: '参与躯干侧弯。单侧收缩还帮助躯干转向对侧。',
      example: '双脚保持朝前，把身体转向旁边的人。',
      shape: 'M 91 173 Q 101 180 112 181 Q 104 209 110 250 L 114 263 Q 102 260 91 246 Q 99 215 91 173 Z',
    },
    {
      id: 'quadriceps', name: '股四头肌', english: 'Quadriceps femoris', region: '大腿', labelY: 60,
      location: '位于大腿前侧，由股直肌和三块股肌组成。股中间肌位于较深处。',
      action: '四块肌肉共同伸直膝关节。股直肌还帮助抬起大腿。',
      example: '坐在椅子上，把小腿向前抬到膝盖伸直。',
      shape: 'M 89 267 Q 107 271 118 291 Q 128 305 135 312 Q 136 364 130 395 Q 125 414 115 415 Q 104 408 100 389 Q 87 350 84 317 Q 81 288 89 267 Z',
    },
    {
      id: 'tibialis', name: '胫骨前肌', english: 'Tibialis anterior', region: '小腿', labelY: 82,
      location: '位于小腿前侧，肌腹贴着胫骨外侧，肌腱经过踝关节前方。',
      action: '抬起前脚掌，也帮助足底向内转。',
      example: '脚跟踩地，把脚尖朝小腿方向抬起来。',
      shape: 'M 107 426 Q 117 420 121 432 Q 128 468 130 516 L 127 533 Q 124 511 117 494 Q 104 461 107 426 Z',
    },
  ],
  back: [
    {
      id: 'traps', name: '斜方肌', english: 'Trapezius', region: '上背部', labelY: 24,
      location: '位于颈后和上背部的浅层，连接颅骨后部、脊柱、锁骨和肩胛骨。',
      action: '各部分协同控制肩胛骨上提、回缩、下压和向上旋转。',
      example: '耸肩时，斜方肌上束帮助肩胛骨上提。',
      shape: 'M 136 83 Q 130 86 123 94 L 119 105 Q 109 114 89 120 Q 99 135 112 145 Q 127 168 138 201 Z',
    },
    {
      id: 'back-deltoid', name: '三角肌', english: 'Deltoid', region: '肩部', labelY: 25,
      location: '覆盖肩关节外侧。背面主要看到三角肌后束，后束从肩胛冈连到上臂骨。',
      action: '后束帮助上臂向后伸，也参与上臂向外旋转。',
      example: '手臂自然下垂时，把手臂向身后抬起。',
      shape: 'M 86 122 C 66 120 53 139 50 154 Q 51 170 64 175 Q 73 165 87 149 Q 96 135 86 122 Z',
    },
    {
      id: 'triceps', name: '肱三头肌', english: 'Triceps brachii', region: '上臂', labelY: 34,
      location: '位于上臂后侧，三束肌肉汇到一起，连接到肘部的尺骨鹰嘴。',
      action: '伸直肘关节。长头也参与把上臂向后拉。',
      example: '手撑桌面推起身体时，肘关节逐渐伸直。',
      shape: 'M 71 165 Q 79 160 77 176 Q 75 194 67 215 Q 61 228 53 230 Q 49 216 52 202 Q 54 184 61 175 Z',
    },
    {
      id: 'lats', name: '背阔肌', english: 'Latissimus dorsi', region: '中下背部', labelY: 36,
      location: '覆盖中下背部两侧，从下胸段脊柱、胸腰筋膜和骨盆附近连到上臂骨。',
      action: '把上臂拉向身体并向后伸，也帮助上臂内旋。',
      example: '把举过头顶的手向下拉到身体两侧。',
      shape: 'M 88 151 Q 110 162 125 187 L 137 211 L 136 251 Q 117 240 98 229 Q 96 209 90 193 Q 84 174 83 161 Z',
    },
    {
      id: 'glutes', name: '臀大肌', english: 'Gluteus maximus', region: '臀部', labelY: 49,
      location: '覆盖臀部后方，连接骨盆后侧和股骨，并与髂胫束相连。',
      action: '把大腿向后伸，也帮助大腿向外旋转。',
      example: '从椅子上站起来时，把髋关节伸直。',
      shape: 'M 101 250 Q 120 249 135 264 L 138 297 Q 132 311 120 319 Q 98 312 86 296 Q 83 275 101 250 Z',
    },
    {
      id: 'hamstrings', name: '腘绳肌群', english: 'Hamstrings', region: '大腿', labelY: 62,
      location: '位于大腿后侧，包括股二头肌、半腱肌和半膜肌。',
      action: '帮助弯曲膝关节。跨过髋关节的部分也能把大腿向后伸。',
      example: '站立时弯曲一侧膝盖，把脚跟往臀部方向抬。',
      shape: 'M 86 305 Q 109 321 133 313 Q 132 344 130 372 Q 129 400 123 418 L 114 417 Q 105 401 100 385 Q 89 356 86 328 Z',
    },
    {
      id: 'calves', name: '腓肠肌', english: 'Gastrocnemius', region: '小腿', labelY: 81,
      location: '位于小腿后侧浅层，从股骨下端跨过膝关节，并经跟腱连接脚跟。',
      action: '让前脚掌向下压、脚跟抬起，也帮助弯曲膝关节。',
      example: '双脚踩地踮脚时，腓肠肌帮助抬起脚跟。',
      shape: 'M 108 426 Q 115 420 119 433 Q 127 420 132 443 Q 136 466 125 488 Q 121 501 123 522 Q 119 509 117 498 Q 105 483 104 461 Q 102 438 108 426 Z',
    },
  ],
};

const atlasGuides = {
  front: [
    'M123 55 Q127 52 133 56 M147 56 Q153 52 157 55 M140 55 L137 66 Q140 69 143 66 M131 74 Q140 78 149 74',
    'M122 90 Q129 108 137 122 M158 90 Q151 108 143 122 M101 120 Q123 121 139 130 Q157 121 179 120',
    'M114 199 Q125 197 136 200 M112 219 Q126 217 136 221 M112 239 Q125 236 136 241',
    'M48 236 Q40 259 38 280 L30 311 M55 236 Q53 253 45 271 M36 319 L17 339',
    'M99 287 Q109 299 115 330 L114 391 M119 294 Q130 335 123 375 M94 326 Q98 369 107 393',
    'M105 424 Q111 416 123 422 M120 443 L125 481 M124 536 Q120 551 110 557',
  ],
  back: [
    'M123 51 Q128 44 140 44 Q152 44 157 51 M125 77 Q140 88 155 77',
    'M140 90 V255 M102 130 Q117 141 126 164 M118 185 Q128 202 137 213',
    'M52 231 Q42 255 38 281 L31 311 M55 240 Q52 258 45 275 M36 319 L17 339',
    'M93 277 Q103 288 128 292 M97 331 Q111 350 113 393 M124 331 Q125 363 120 400',
    'M119 431 Q120 467 117 485 M119 505 L126 544 M108 551 Q116 555 125 552',
  ],
};
