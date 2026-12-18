// Hospital geometry. Static props share a single draw call per floor.
const T=THREE, PI=Math.PI, rand=Math.random, V=(...a)=>new T.Vector3(...a)
let renderer,scene,camera,world,hunter,friend,shadows,lights,grain,shared
const $=id=>document.getElementById(id), roomZ=i=>9-6*Math.floor(i/2), side=i=>i%2?1:-1
const depts=['急诊中心','住院部','手术中心','隔离病区']
const wards=[
 ['分诊室','处置室','药房','输液室','抢救室','配电室','观察室','值班室'],
 ['病房','护士站','病房','换药室','洗衣房','病房','库房','医生办公室'],
 ['准备室','消毒室','麻醉科','手术室','器械室','恢复室','手术室','更衣室'],
 ['值班室','隔离室','监护室','档案室','实验室','观察室','控制室','隔离室']]
const roomName=(f,i)=>f+'0'+(i+1)+' '+wards[f-1][i]
function setup(){
 if(renderer)return
 renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
 $('world').append(renderer.domElement)
 scene=new T.Scene();scene.background=new T.Color(0x061314)
 camera=new T.PerspectiveCamera(70,1,.04,47);camera.rotation.order='YXZ'
 const c=document.createElement('canvas');c.width=c.height=512
 const g=c.getContext('2d');g.fillStyle='#999';g.fillRect(0,0,512,512)
 for(let d=2;d<513;d*=2){
  let m=document.createElement('canvas');m.width=m.height=d;let ctx=m.getContext('2d')
  let pixels=ctx.createImageData(d,d),data=pixels.data
  for(let i=0;i<data.length;i+=4){data[i]=data[i+1]=data[i+2]=rand()*255;data[i+3]=255}
  ctx.putImageData(pixels,0,0)
  g.globalAlpha=d==512?.42:.23;g.drawImage(m,0,0,512,512)
 }
 grain=new T.CanvasTexture(c);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.colorSpace=T.NoColorSpace
 newMaterial()
 resize()
}
const art={}
for(const [name,url] of Object.entries(artwork)){
 let tex=new T.TextureLoader().load(url)
 tex.wrapS=tex.wrapT=T.MirroredRepeatWrapping;tex.anisotropy=4;art[name]=tex
}
let reflected,mirror
function newMaterial(){
 mirror=new T.PerspectiveCamera();mirror.rotation.order='YXZ'
 reflected=new T.WebGLRenderTarget(512,320,{depthBuffer:true})
 lights={hallSide:{value:1},noiseTex:{value:grain},time:{value:0},light:{value:1},flash:{value:0},torch:{value:V()},tone:{value:V()},flicker:{value:1},
  wallMap:{value:art.wall},tiles:{value:art.tile},reflection:{value:null},contact:{value:null},screen:{value:new T.Vector2()},eye:{value:V()}}
 shared=new T.ShaderMaterial({uniforms:lights,side:T.DoubleSide,
 vertexShader:`attribute vec3 tint;
 varying vec3 p,n,rgb;
 void main(){rgb=tint;p=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform sampler2D noiseTex,wallMap,tiles,reflection,contact;
 uniform float time,light,flash,flicker,hallSide;
 uniform vec2 screen;
 uniform vec3 torch,tone,eye;
 varying vec3 p,n,rgb;
 void main(){
 bool ground=rgb.x< -1.5;
 bool wall=rgb.x<0.&&!ground;
 if(ground&&cameraPosition.y<0.)discard;
 vec3 ray=p-eye;float dist=length(ray);vec3 rd=ray/dist;
 vec2 uv=abs(n.y)>.7?p.xz:vec2(abs(n.x)>.7?p.z:p.x,p.y);
 float grit=texture2D(noiseTex,uv*.31).r;
 float mottled=texture2D(noiseTex,uv*vec2(.68,.14)).r;
 float stains=clamp((mottled-.32)*2.,0.,1.);
 float hall=1.-smoothstep(2.1,2.55,abs(p.x));
 vec3 lamp=vec3(sign(p.x)*5.*(1.-hall),3.08,floor(p.z/6.)*6.+3.);
 vec3 dl=lamp-p;
 float d=length(dl);
 float blink=1.-flicker*.56*step(.957,sin(time*4.+lamp.z)*sin(time*21.));
 float spot=pow(max(dot(rd,torch),0.),19.);
 float cone=(spot*.72+.23*pow(spot,0.18)+.07*exp(-abs(spot-.24)*50.))*max(.18,dot(-rd,n))/(.73+.05*dist*dist);
 vec3 lit=tone*(.085+blink*(.25+max(0.,dot(n,normalize(dl))))*4.15/(1.+d*d)*(.52+.48*hall));
 float nearest=clamp(floor((7.33-p.z)/6.+.5),0.,2.);
 vec3 emergency=vec3((mod(nearest+hallSide,2.)*2.-1.)*1.75,2.22,7.33-6.*nearest);
 float range=length(emergency-p);
 lit+=vec3(1.,.049,.022)*2.3*exp(-1.8*range)*(.88+.12*sin(time*3.));
 lit+=vec3(.99,.07,.035)*4./(1.+pow(abs(p.z+13.),2.)+p.x*p.x);
 lit+=vec3(1.,.99,.9)*(cone+flash*1.4);
 vec3 base=rgb;
 if(wall){
  base=texture2D(wallMap,vec2(uv.x*.168+.35,p.y/3.2)).rgb;
  base*=.47+.58*smoothstep(.0,.33,3.22-p.y);
  base*=1.-.29*exp(-abs(p.y-.83)*15.);
 }else if(ground){
  base=texture2D(tiles,p.xz*.31).rgb;
 }else{
  vec3 grime=texture2D(wallMap,uv*vec2(.76,.93)+.13).rgb;
  base*=.56+.65*grime;
 }
 vec3 col=base*lit*(.55+grit*.52+stains*.29);
 if(ground){
  float occlusion=texture2D(contact,p.xz/vec2(17.,28.)+.5).r;
  float wet=smoothstep(.32,.62,mottled*.7+.3*grit);
  vec2 suv=gl_FragCoord.xy/screen;
  vec2 delta=vec2((grit-.5)*.012,(mottled-.5)*.072+(grit-.52)*.028);
  vec3 mir=texture2D(reflection,vec2(suv.x,1.-suv.y)+delta).rgb;
  float fresnel=pow(1.-abs(rd.y),2.);
  float f=(.12+.74*fresnel)*wet;
  col=mix(col,mir,f);
  col*=occlusion;
  col+=tone*pow(max(0.,dot(reflect(rd,n),normalize(dl))),39.)*grit*.42*blink*occlusion;
 }
 if(p.y>3.16 && n.y<-.8){vec2 tile=fract(uv*vec2(1.,.5));if(min(tile.x,tile.y)<.014) col*=.19;}
 col*=.47+.53*smoothstep(.0,.42,p.y+abs(n.y));
 if(max(rgb.x,max(rgb.y,rgb.z))>1.05)col=rgb;
 float fog=1.-exp(-dist*dist*.0033);
 col=mix(col,vec3(.013,.042,.049)+tone*.156*max(0.,dot(rd,torch)),fog);
 gl_FragColor=vec4(col*light,1.);
 }`})
}
function contactMap(){
 let c=document.createElement('canvas');c.width=544;c.height=896
 let g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,544,896)
 g.fillStyle='#262626';g.shadowColor='#000';g.shadowBlur=19
 for(let [x,u,z,v] of blocks)g.fillRect(272+x*32,448+z*32,(u-x)*32,(v-z)*32)
 g.shadowBlur=6;g.fillStyle='#151515'
 for(let [x,u,z,v] of blocks)g.fillRect(272+x*32,448+z*32,(u-x)*32,(v-z)*32)
 lights.contact.value?.dispose()
 let t=new T.CanvasTexture(c);t.flipY=false;lights.contact.value=t
}
function resize(){
 if(!renderer)return
 let w=innerWidth,h=innerHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(1900000/(w*h))))
 renderer.setSize(w,h);renderer.getDrawingBufferSize(lights.screen.value);reflected.setSize(Math.ceil(w*.43),Math.ceil(h*.43));camera.aspect=w/h;camera.fov=w<h?84:70;camera.updateProjectionMatrix()
}
addEventListener('resize',resize)
const boxShape=new T.BoxGeometry().toNonIndexed(),ballShape=new T.SphereGeometry(1,12,10).toNonIndexed(),rodShape=new T.CylinderGeometry(1,1,1,8).toNonIndexed()
const dark=0x182023,steel=0x677675,cloth=0xafa991,white=0xd2d3c7,ink=0x080d10,cyan=[.52,1.38,1.15],red=[1.3,.12,.06]
function batch(parent){
 let root=new T.Group();parent.add(root)
 let pos=[],norm=[],tint=[]
 function add(shape,x,y,z,w,h,d,color,rot){
  let m=new T.Matrix4().compose(V(x,y,z),rot||new T.Quaternion(),V(w,h,d))
  let ns=new T.Matrix3().getNormalMatrix(m),v=V(),{position:a,normal:b}=shape.attributes
  let co=Array.isArray(color)?color:[(color>>16)/255,(color>>8&255)/255,(color&255)/255]
  for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(b,i).applyNormalMatrix(ns);norm.push(v.x,v.y,v.z);tint.push(...co)}
 }
 const box=(x,y,z,w,h,d,c,a=0)=>add(boxShape,x,y,z,w,h,d,c,new T.Quaternion().setFromAxisAngle(V(0,1,0),a))
 const ball=(...a)=>add(ballShape,...a)
 function rod(a,b,r,c){let dir=V(...b).sub(V(...a)),mid=V(...a).addScaledVector(dir,.5);add(rodShape,...mid,r,dir.length(),r,c,new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()))}
 function finish(){let geo=new T.BufferGeometry();for(let [key,arr] of [['position',pos],['normal',norm],['tint',tint]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,3))
 root.add(new T.Mesh(geo,shared));return root}
 return {box,ball,rod,finish,root}
}
function sign(txt,x,y,z,w,h,angle=0,bg='#112526',fg='#d8e4db'){
 let c=document.createElement('canvas');c.width=512;c.height=128
 let g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,128);g.strokeStyle=fg;g.lineWidth=3;g.strokeRect(7,7,498,114)
 g.textBaseline='middle';g.textAlign='center';g.fillStyle=fg;g.font='bold 72px sans-serif';if(/^\d{3}$/.test(txt)){g.translate(256,68);g.scale(1.85,1.22);g.fillText(txt,0,0);g.resetTransform()}else g.fillText(txt,256,68,475)
 g.globalAlpha=.21;g.fillStyle='#141817'
 for(let j=0;j<480;j++)g.fillRect(rand()*512,rand()*128,rand()*3,rand()*6)
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 let obj=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}))
 obj.position.set(x,y,z);obj.rotation.y=angle;world.add(obj);return obj
}
function glow(x,y,z,color,size,alpha=.35){
 const c=document.createElement('canvas');c.width=c.height=128;let ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#ffff');g.addColorStop(.3,'#fff5');g.addColorStop(1,'#fff0');ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 let spr=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),color,opacity:alpha,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 spr.position.set(x,y,z);spr.scale.setScalar(size);world.add(spr);return spr
}
let blocks=[],objects=[],liftSign
function build(f){
 if(world){scene.remove(world);world.traverse(o=>{if(o.isMesh||o.isPoints)o.geometry.dispose();if(o.material&&o.material!==shared){o.material.map?.dispose();o.material.dispose()}})}
 world=new T.Group();scene.add(world);blocks=[];objects=[]
 let {box:B,ball:S,rod:R,finish}=batch(world)
 const trim=[0x336363,0x485578,0x4b6756,0x673b3e][f-1]
 lights.hallSide.value=f;lights.tone.value.set(...[[.49,.88,.86],[.57,.72,1.],[.55,.94,.69],[.91,.59,.55]][f-1])
 function solid(x,z,w,d){blocks.push([x-w/2,x+w/2,z-d/2,z+d/2])}
 function wall(x,z,w,d){
  solid(x,z,w,d);B(x,1.6,z,w,3.2,d,[-1,0,0]);
  B(x,.12,z,w+.05,.24,d+.05,dark);B(x,.88,z,w+.09,.095,d+.09,steel)
 }
 B(0,-.05,0,17,.1,28,[-2,0,0]);B(0,3.22,0,17,.04,28,0x7d8884)
 for(let s of [-1,1]){
  wall(0,s*14,17,.2);wall(8.2*s,0,.2,28)
  for(let z of [-12,-6,0,6,12])wall(5.2*s,z,6,.17)
  for(let z of [-13,13])wall(2.2*s,z,.2,2)
  for(let k=0;k<3;k++)R([s*(1.55+k*.16),3,-13.9],[s*(1.55+k*.16),3,13.9],.06,k?steel:0x723731)
 }
 function bed(x,z){
  solid(x,z,2.14,1);B(x,.53,z,2.1,.14,.98,steel);B(x,.69,z,2,.23,.94,cloth)
  B(x,.836,z,.51,.12,.71,white);B(x+.39,.815,z,1.17,.07,.969,trim)
  for(let s of [-1,1])for(let j of [-1,1]){let a=x+s*1,b=z+j*.45;R([a,.12,b],[a,1.01,b],.032,steel);S(a,.108,b,.055,.11,.11,dark);B(a,.94,z,.05,.06,.91,steel)}
 }
 function cabinet(x,z,h){
  solid(x,z,1,.64);B(x,h/2,z,1,h,.64,steel);B(x,h,z,1.06,.06,.71,white)
  for(let i=0;i<3;i++)for(let s of [-1,1]){let y=(i+.54)*h/3;B(x,y,z+s*.33,.94,h*.295,.04,0x849891);B(x,y+.04,z+s*.37,.27,.032,.05,dark)}
  for(let i=-1;i<2;i++){let a=x+i*.18;B(a,h+.115,z,.105,.18,.1,i?white:0x86553c);B(a,h+.23,z,.07,.05,.07,dark)}
 }
 for(let i=0;i<8;i++){
  let s=side(i),z=roomZ(i),x=s*2.2
  for(let j of [-1,1]){wall(x,z+j*1.92,.18,2.16);B(x,1.22,z+j*.85,.26,2.44,.105,steel)}
  B(x,2.81,z,.2,.78,1.78,[-1,0,0]);B(x,2.42,z,.25,.09,1.84,steel)
  sign(roomName(f,i),s*2.08,2.72,z,1.61,.405,-s*PI/2)
  // Recessed doors, grilles and latch
  B(s*3.01,1.17,z-.79,1.57,2.34,.08,trim);solid(s*3.01,z-.79,1.57,.09)
  B(s*3,1.64,z-.79,.76,.74,.11,ink);B(s*3.62,1,z-.685,.2,.07,.11,steel)
  for(let j of [-1,1])B(s*(3+.18*j),1.64,z-.79,.026,.74,.14,steel)
  // Windows, cabinets, wheel beds and IV poles
  B(s*8.06,1.91,z,.1,1.47,3.57,dark)
  for(let a=-1;a<=1;a++){B(s*8,1.91,z+1.14*a,.04,1.34,1.06,0x376375);for(let j=0;j<7;j++)B(s*7.95,2.52-j*.11,z+1.14*a,.072,.04,1.09,steel)}
  if(i%3!==1)bed(5.6*s,z+1.83)
  else for(let k=0;k<3;k++)cabinet((4.6+k*1.22)*s,z+2.38,1.87)
  cabinet(6.8*s,z-2.38,.97);cabinet(5.65*s,z-2.38,i%2?1.75:1.02)
  // Diagnostic monitors and surgical lamps
  if((i+f)%2===0){
   const mx=6.8*s,mz=z-2.12
   B(mx,1.32,mz,.78,.54,.16,dark);B(mx,1.32,mz+.087,.68,.445,.02,ink)
   for(let j=0;j<18;j++){
    const point=k=>[mx-.31+k*.034,1.31+([0,.02,0,-.04,.155,-.095,.025,0,0][k%9]),mz+.105]
    R(point(j),point(j+1),.006,cyan)
   }
  }
  if(f===3||i===4){
   R([5.4*s,3.16,z+2],[5.4*s,2.53,z+2],.041,steel)
   R([5.4*s,2.53,z+2],[5.82*s,2.22,z+1.64],.041,steel)
   S(5.82*s,2.15,z+1.64,.48,.17,.48,steel)
   for(let j=0;j<5;j++)S(5.82*s+Math.cos(1.257*j)*.24,2.03,z+1.64+Math.sin(1.257*j)*.24,.111,.06,.111,cyan)
  }
  let a=s*4.08,b=z+1.83
  R([a,.02,b],[a,2.18,b],.025,steel);B(a,2.18,b,.47,.04,.04,steel);B(a+.17,1.95,b,.19,.33,.12,white)
  for(let j=0;j<3;j++)R([a,.12,b],[a+.28*Math.cos(j*2.09),.03,b+.28*Math.sin(j*2.09)],.025,dark)
  B(s*5,3.11,z,1.53,.12,.44,steel);B(s*5,3.03,z,1.36,.04,.31,cyan)
  if(i%2)continue
  B(0,3.1,z,1.59,.12,.5,steel)
  for(let j of [-1,1])B(0,3,z+j*.12,1.41,.08,.075,cyan)
  glow(0,2.91,z,0x9affeb,4.35,.55)
  let k=i/2
  if(k>0){
   let t
   for(let n=0;n<2;n++){
    t=n?1:-1;let j=t*1.97;B(j,1.76,z+3,.25,.46,.54,steel)
    for(let flip of [-1,1])sign(f+'0'+(i+n+1),j-t*.22,1.84,z+3+.29*flip,.76,.29,flip>0?0:PI,'#aac4b6','#112324')
   }
  }
 }
 // Angled transport chair with spoke wheels, push grips and footrests.
 function chair(x,z,a){
  const pt=(w,y,d)=>[x+Math.cos(a)*w+Math.sin(a)*d,y,z+Math.cos(a)*d-Math.sin(a)*w]
  const bar=(u,v,r=.016,c=steel)=>R(pt(...u),pt(...v),r,c)
  const slab=(u,w,h,d,c)=>B(...pt(...u),w,h,d,c,a)
  solid(x,z,1.09,1.18)
  slab([0,.48,0],.54,.073,.5,0x243031);slab([0,.73,-.245],.53,.47,.044,dark)
  for(let v of [-1,1]){
   let w=.265*v
   bar([w,.22,-.18],[w,1,-.27]);bar([w,1,-.27],[w,1,-.44],.027,ink)
   bar([w,.18,.19],[w,.69,.19]);bar([w,.69,.19],[w,.69,-.25])
   slab([w,.72,0],.07,.065,.45,dark)
   bar([w,.42,.2],[w,.138,.45]);slab([w*.6,.128,.5],.18,.025,.18,dark)
   bar([w,.16,.2],[-w,.43,-.2]);bar([w,.15,.2],[w,.25,-.2])
   S(...pt(w,.09,.21),.07,.09,.07,ink)
   for(let i=0;i<24;i++){
    const rim=(j,r,o=0)=>[w*1.24+o,.336+Math.sin(PI*j/12)*r,-.14+Math.cos(PI*j/12)*r]
    bar(rim(i,.31),rim(i+1,.31),.025,ink)
    bar(rim(i,.275,v*.04),rim(i+1,.275,v*.04),.009,0xa3aaa8)
    bar(rim(i,0),rim(i,.304),.0036,steel)
   }
   bar([w,.336,-.14],[w*1.35,.336,-.14],.04,steel)
  }
 }
 for(let k=0;k<3;k++){
  const t=(k+f)%2?1:-1,z=6-6*k
  if(k!==1)chair(1.31*t,z+.27,.74*t)
  else cabinet(1.51*t,z,1.02)
  const x=-1.42*t
  solid(x,z,1.04,2.08)
  B(x,.61,z,.92,.1,2.04,steel);B(x,.73,z,.88,.16,1.96,cloth)
  S(x,.848,z-.71,.405,.101,.26,white)
  for(let v of [-1,1]){
   let w=x+v*.434
   for(let j of [-1,1]){
    let d=z+j*.99
    R([w,.142,d],[w,1.02,d],.026,steel)
    S(w,.101,d,.048,.103,.103,ink)
    R([x-.435,1.046,d],[x+.435,1.046,d],.026,steel)
    R([x-.435,.85,d],[x+.435,.85,d],.013,steel)
   }
   R([w,.18,z-.99],[w,.58,z+.98],.023,steel)
   R([w,.58,z-.99],[w,.18,z+.98],.023,steel)
   R([w,.94,z-.6],[w,.94,z+.64],.022,steel)
   for(let j=-3;j<=3;j++)R([w,.61,z+j*.2],[w,.94,z+j*.2],.009,steel)
  }
  if(k===0){
   R([x,.62,z-.99],[x,2.06,z-.99],.018,steel);R([x-.2,2.06,z-.99],[x+.2,2.06,z-.99],.016,steel)
   B(x-.16,1.88,z-.99,.135,.28,.074,0xb9c6bb)
   R([x-.16,1.76,z-.99],[x-.16,.91,z-.65],.006,steel)
  }
  // Caged emergency lamp on the wall
  let j=t*1.953
  B(j,2.22,z+1.33,.2,.36,.21,dark)
  S(j-t*.102,2.22,z+1.33,.09,.149,.085,red)
  for(let n=-1;n<2;n++)B(j-t*.14,2.22+n*.085,z+1.33,.14,.012,.177,steel)
  glow(j-t*.27,2.2,z+1.33,0xff2919,1.96,.89)
 }
 for(let i=0;i<75;i++)B((rand()-.5)*4,.008,rand()*26-13,.21,.006,.29,rand()>.6?cloth:steel,rand()*PI)
 for(let i=0;i<10;i++){let x=rand()*2.4-1.2,z=rand()*20-11,y=3
  for(let j=0;j<7;j++){let yy=3-Math.sin((j+1)*PI/7)*(.38+i*.09);R([x,y,z],[x+.06,yy,z+.21],.016,ink);x+=.06;z+=.21;y=yy}}
 B(0,1.32,-13.69,2.72,2.64,.31,dark)
 for(let s of [-1,1]){B(s*.57,1.23,-13.51,1.11,2.46,.06,steel);B(s*1.25,1.29,-13.42,.12,2.58,.14,0xadb3a7)}
 B(1.55,1.3,-13.75,.24,.46,.25,dark);B(1.55,1.36,-13.6,.11,.11,.06,red)
 B(0,2.91,-13.64,.42,.15,.24,red);glow(0,2.88,-13.32,0xff2200,3,.9)
 liftSign=sign(f+'F   电 梯',0,2.66,-13.38,1.24,.31,0,'#32191c','#ffb193')
 sign('安全通道 封闭',0,1.75,13.83,1.9,.48,PI)
 finish()
 const dust=new T.BufferGeometry();dust.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1400},()=>[(rand()-.5)*13,rand()*3.1,rand()*27-13]).flat(),3))
 shadows=new T.Points(dust,new T.PointsMaterial({size:.019,color:0xabded6,transparent:true,opacity:.35}));world.add(shadows)
 contactMap();hunter=actor(true);friend=actor(false);friend.visible=f===4;friend.position.set(6.46,0,-8.99);friend.rotation.y=-PI/2
}
// Camera-facing photographic actors, depth-tested against the architecture.
function actor(boss){
 const group=new T.Group();world.add(group)
 const height=boss?2.43:1.77
 const tex=boss?art.boss:art.friend
 const uniforms={...lights,portrait:{value:tex},stunned:{value:0},isHunter:{value:boss?1:0}}
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms,
 vertexShader:`varying vec2 tc;varying vec3 pos;
 void main(){tc=uv;pos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`,
 fragmentShader:`uniform sampler2D portrait;
 uniform float light,flash,stunned,isHunter,time;
 uniform vec3 tone,torch,eye;
 varying vec2 tc;varying vec3 pos;
 void main(){
  vec4 pixel=texture2D(portrait,tc);
  if(pixel.a<.55)discard;
  vec3 ray=pos-eye;float dist=length(ray);
  float lamp=.5-.5*cos(pos.z*1.0472);
  float beam=pow(max(0.,dot(normalize(ray),torch)),10.)/(1.+dist*dist*.018);
  vec3 illum=(.33+.51*lamp)*mix(vec3(1.),tone,.51)+vec3(1.,.98,.87)*(.74*beam+flash);
  vec3 color=pixel.rgb*illum*(.66+.34*smoothstep(.01,.36,tc.y));
  color*=mix(1.,1.15,isHunter);
  color+=vec3(.21,.57,.68)*stunned;
  color=mix(color,vec3(.02,.052,.055)+tone*.133,1.-exp(-dist*dist*.0033));
  gl_FragColor=vec4(color*light,1.);
 }`})
 const shape=new T.Mesh(new T.PlaneGeometry(height*(boss?2/3:.5),height),mat)
 shape.position.y=height*.5-(boss?.017:.009)
 group.add(shape)
 const blob=document.createElement('canvas');blob.width=blob.height=64
 const pen=blob.getContext('2d'),shade=pen.createRadialGradient(32,32,3,32,32,32)
 shade.addColorStop(0,'#000f');shade.addColorStop(.36,'#000b');shade.addColorStop(1,'#0000');pen.fillStyle=shade;pen.fillRect(0,0,64,64)
 const shadow=new T.Mesh(new T.PlaneGeometry(1.25,1.53),new T.MeshBasicMaterial({map:new T.CanvasTexture(blob),transparent:true,depthWrite:false}))
 shadow.rotation.x=-PI/2;shadow.position.y=.017;group.add(shadow)
 group.animate=(t,moving,stun)=>{
  group.rotation.y=Math.atan2(camera.position.x-group.position.x,camera.position.z-group.position.z)
  uniforms.stunned.value=stun?.68+.17*Math.sin(t*4):0
  shape.position.y=height*.5-(boss?.017:.009)+(boss&&!stun?.022+.017*Math.sin(t*3):0)
 }
 return group
}
function item(i,kind,label){
 let b=batch(world),x=side(i)*5.47,z=roomZ(i)
 let note=kind==='note'
 b.box(0,.45,0,.64,.91,.5,steel);b.box(0,.91,0,.74,.04,.55,dark)
 b.box(0,1.155,0,.1,.4,.3,note?cloth:dark);b.box(0,1.159,0,.11,.295,.224,note?white:cyan)
 b.box(0,1.39,0,.12,.056,.19,note?cloth:steel)
 let model=b.finish();model.position.set(x,0,z);let block=[x-.32,x+.32,z-.25,z+.25];blocks.push(block);let halo=glow(x-.14*side(i),1.3,z,note?0xffde90:0x34ffed,1.68,.54)
 let badge=sign(label,x-.1*side(i),1.76,z,1.32,.33,-side(i)*PI/2,note?'#382d23':'#123331',note?'#ffdc9e':'#9effea')
 objects.push({i,x,z,kind,label,model,halo,badge,block})
}
function render(t,p,stun,moving,level,reduce){
 camera.position.set(p.x,1.57+Math.sin(p.bob)*.026,p.z)
 camera.rotation.set(p.pitch,p.yaw,Math.sin(p.bob*.5)*.005)
 camera.getWorldDirection(lights.torch.value)
 lights.time.value=t;lights.light.value=level;lights.flicker.value=reduce?0:1;lights.flash.value=stun>3.6&&!reduce?.36:0
 shadows.position.y=Math.sin(t)*.08
 hunter.animate(t,moving,stun>0);friend.animate(t,friend.walking?1:0,false)
 for(let o of objects)o.halo.material.opacity=.5+.22*Math.sin(t*3)
 lights.eye.value.copy(camera.position)
 mirror.position.copy(camera.position);mirror.position.y*=-1
 mirror.rotation.set(-camera.rotation.x,camera.rotation.y,-camera.rotation.z)
 mirror.projectionMatrix.copy(camera.projectionMatrix)
 lights.reflection.value=null
 renderer.setRenderTarget(reflected);renderer.render(scene,mirror)
 renderer.setRenderTarget(null);lights.reflection.value=reflected.texture
 renderer.render(scene,camera)
}
