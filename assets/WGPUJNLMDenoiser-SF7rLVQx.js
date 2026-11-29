import{bw as I,be as G,bf as x,bg as z,bh as R,bb as D,bd as U,bx as C,bc as W}from"./mutracer-BAH4-aFC.js";import"./preload-helper-Ct5FWWRu.js";function b(a,r,e){return a==="textures"?`@group(0)@binding(${r})var ${e}:texture_2d<f32>;`:`@group(0)@binding(${r})var<storage,read> ${e}:array<vec4f>;`}function c(a,r,e){return a==="textures"?`textureLoad(${r}, ${e},0)`:`${r}[he(${e})]`}function O(a,r,e,o){const i=new ArrayBuffer(16);return new Uint32Array(i,0,2).set([a,r]),new Float32Array(i,8,2).set([D*Math.max(e,.001),U(o)]),i}const t=8,v=`
struct JNLMParams{
size:vec2u,
colorSensitivity:f32,

dilation:f32,
}
@group(0)@binding(0)var<uniform>params:JNLMParams;
`,H=`
${v}
${I}
@group(0)@binding(1)var<storage,read>accumulation:array<ShadowCatcherAccumulation>;
@group(0)@binding(2)var<storage,read>normalBuffer:array<vec4f>;
@group(0)@binding(3)var<storage,read_write>rawGuide:array<vec2f>;

@compute@workgroup_size(${t}, ${t},1)
fn main(@builtin(global_invocation_id)id:vec3u){
let size=params.size;
if(id.x>=size.x||id.y>=size.y){return;}
let ue=id.x+(size.y-1u-id.y)*size.x;
let n=normalBuffer[ue].a;
let moments=accumulation[ue].moments;
let mean=moments.x/max(n,1.0);

var variance=-1.0;
if(n>=2.0){
variance=max(moments.y-n*mean*mean,0.0)/(n*(n-1.0));
}
rawGuide[id.x+id.y*size.x]=vec2f(mean,variance);
}
`,V=`
${v}
@group(0)@binding(1)var<storage,read>rawGuide:array<vec2f>;
@group(0)@binding(2)var<storage,read_write>guide:array<vec2f>;

@compute@workgroup_size(${t}, ${t},1)
fn main(@builtin(global_invocation_id)id:vec3u){
let size=params.size;
if(id.x>=size.x||id.y>=size.y){return;}
let center=rawGuide[id.x+id.y*size.x];
var ov=0.0;
var kO=0.0;
var qE=0.0;
var kG=0.0;
for(var dy=-1;dy<=1;dy++){
for(var dx=-1;dx<=1;dx++){
let q=clamp(vec2i(id.xy)+vec2i(dx,dy),vec2i(0),vec2i(size)-1);
let value=rawGuide[u32(q.x)+u32(q.y)*size.x];
qE+=value.x;
kG+=value.x*value.x;
if(value.y>=0.0){
ov+=value.y;
kO+=1.0;
}
}
}
var variance:f32;
if(center.y>=0.0){
variance=ov/kO;
}else{
let ot=qE/9.0;
variance=max(kG/9.0-ot*ot,0.0)*9.0/8.0;
}
guide[id.x+id.y*size.x]=vec2f(center.x,variance);
}
`;function k(a="textures"){return`
${v}
@group(0)@binding(1)var colorTex:texture_2d<f32>;
@group(0)@binding(2)var<storage,read_write>outColor:array<vec4f>;
${a==="buffers"?`${I}
@group(0)@binding(3)var<storage,read>normalAccumulation:array<vec4f>;
@group(0)@binding(4)var<storage,read_write>normal:array<vec4f>;
@group(0)@binding(5)var<storage,read>shadowAccumulation:array<ShadowCatcherAccumulation>;
@group(0)@binding(6)var<storage,read_write>shadow:array<vec4f>;
@group(0)@binding(7)var albedoTex:texture_2d<f32>;
@group(0)@binding(8)var<storage,read_write>albedo:array<vec4f>;`:""}

@compute@workgroup_size(${t}, ${t},1)
fn main(@builtin(global_invocation_id)id:vec3u){
if(id.x>=params.size.x||id.y>=params.size.y){return;}
outColor[id.x+id.y*params.size.x]=textureLoad(colorTex,vec2i(id.xy),0);
${a==="buffers"?`  let index=id.x+id.y*params.size.x;
let ue=id.x+(params.size.y-1u-id.y)*params.size.x;
let n=normalAccumulation[ue];
let samples=max(n.a,1.0);
normal[index]=vec4f(n.rgb/samples*0.5+0.5,select(0.0,1.0,dot(n.rgb,n.rgb)>0.1));
shadow[index]=shadowAccumulation[ue].mask/samples;
albedo[index]=textureLoad(albedoTex,vec2i(id.xy),0);`:""}
}
`}const J=k();function q({searchRadius:a,patchRadius:r,albedoBandwidth:e,normalBandwidth:o}=G,i="textures"){const n=(2*r+1)**2;return`
${v}
@group(0)@binding(1)var<storage,read>guide:array<vec2f>;
@group(0)@binding(2)var<storage,read>color:array<vec4f>;
${b(i,3,"albedoTex")}
${b(i,4,"normalTex")}
@group(0)@binding(5)var<storage,read_write>outColor:array<vec4f>;
@group(0)@binding(6)var<storage,read_write>outGuide:array<vec2f>;
${b(i,7,"shadowCatcherTex")}

const SEARCH_RADIUS= ${a};
const PATCH_RADIUS= ${r};
const PATCH_SIZE= ${n};

const VARIANCE_CANCELLATION=1.0;

const INV_ALBEDO_BANDWIDTH2= ${(1/e**2).toFixed(6)};
const INV_COVERAGE_BANDWIDTH2= ${(1/R**2).toFixed(6)};
const INV_NORMAL_BANDWIDTH2= ${(1/o**2).toFixed(6)};

const CENTER_WEIGHT_MIN=0.01;

fn he(p:vec2i)->u32{
let q=clamp(p,vec2i(0),vec2i(params.size)-1);
return u32(q.x)+u32(q.y)*params.size.x;
}

fn oz(q:vec2i,bs:vec4f,centerNormal:vec3f)->f32{
let albedo= ${c(i,"albedoTex","q")};

let tB=max((albedo.rgb+bs.rgb)*0.5,vec3f(${x}));
let nT=(albedo.rgb-bs.rgb)/tB;
let fI=albedo.a-bs.a;
let oj= ${c(i,"normalTex","q")}.rgb-centerNormal;
return max(
dot(nT,nT)*INV_ALBEDO_BANDWIDTH2
+fI*fI*INV_COVERAGE_BANDWIDTH2,
dot(oj,oj)*INV_NORMAL_BANDWIDTH2
);
}

fn premultiplied(c:vec4f)->vec4f{
return vec4f(c.rgb*c.a,c.a);
}

@compute@workgroup_size(${t}, ${t},1)
fn main(@builtin(global_invocation_id)id:vec3u){
let size=vec2i(params.size);
let p=vec2i(id.xy);
if(p.x>=size.x||p.y>=size.y){return;}
let step=i32(params.dilation);
let bs= ${c(i,"albedoTex","p")};
let gv= ${c(i,"normalTex","p")};
let centerNormal=gv.rgb;
let index=he(p);

if(gv.a<=0.0&& ${c(i,"shadowCatcherTex","p")}.r<=0.0){
outColor[index]=color[index];
outGuide[index]=guide[index];
return;
}

var nW:array<vec2f,PATCH_SIZE>;
var k=0;
for(var dy=-PATCH_RADIUS;dy<=PATCH_RADIUS;dy++){
for(var dx=-PATCH_RADIUS;dx<=PATCH_RADIUS;dx++){
nW[k]=guide[he(p+vec2i(dx,dy)*step)];
k++;
}
}
let k2=params.colorSensitivity*params.colorSensitivity;

var sum=vec4f(0.0);
let hW=max(bs.rgb,vec3f(${x}));
var pM=vec3f(0.0);
var hA=vec3f(0.0);
var iF=vec3f(0.0);
var tK=0.0;
var hC=0.0;
var fO=0.0;
var hG=0.0;
for(var sy=-SEARCH_RADIUS;sy<=SEARCH_RADIUS;sy++){
for(var sx=-SEARCH_RADIUS;sx<=SEARCH_RADIUS;sx++){
let q=p+vec2i(sx,sy)*step;
if(
(sx==0&&sy==0)||
q.x<0||q.y<0||q.x>=size.x||q.y>=size.y
){continue;}

let features=oz(q,bs,centerNormal);
if(features>16.0){continue;}

var gV=0.0;
k=0;
for(var dy=-PATCH_RADIUS;dy<=PATCH_RADIUS;dy++){
for(var dx=-PATCH_RADIUS;dx<=PATCH_RADIUS;dx++){
let a=nW[k];
let b=guide[he(q+vec2i(dx,dy)*step)];
let delta=a.x-b.x;
gV+=(delta*delta
-VARIANCE_CANCELLATION*(a.y+min(a.y,b.y)))
/(1e-10+k2*(a.y+b.y));
k++;
}
}
gV/=f32(PATCH_SIZE);

let weight=exp(-max(max(gV,0.0),features));
let index=he(q);
let c=color[index];
let g=guide[index];

let a=(${c(i,"albedoTex","q")}.rgb-bs.rgb)/hW;
let value=premultiplied(c);
sum+=value*weight;
pM+=a*weight;
hA+=a*a*weight;
iF+=a*value.rgb*weight;
tK+=g.x*weight;
hC+=g.y*weight*weight;
fO+=weight;
hG=max(hG,weight);
}
}

let center=color[index];
let nV=guide[index];
let dU=max(hG,CENTER_WEIGHT_MIN);
let totalWeight=fO+dU;
let AT=premultiplied(center);
let mean=(sum+AT*dU)/totalWeight;

let eT=pM/totalWeight;
let oA=max(hA/totalWeight-eT*eT,vec3f(0.0));
let vk=iF/totalWeight-eT*mean.rgb;

let gZ=bs.rgb+eT*hW;
let st=mean.rgb*hW/max(gZ,vec3f(${x}));
let slope=clamp(vk/(oA+vec3f(${z})),vec3f(0.0),st);
let corrected=mean.rgb-slope*eT;
let filtered=vec4f(max(corrected,vec3f(0.0)),max(mean.a,0.0));
let rgb=select(
center.rgb,
filtered.rgb/max(filtered.a,1e-6),
filtered.a>1e-6
);
outColor[index]=vec4f(rgb,filtered.a);
outGuide[index]=vec2f(
(tK+nV.x*dU)/totalWeight,
(hC+nV.y*dU*dU)
/(totalWeight*totalWeight)
);
}
`}const P=W;class K{_device;_paramsBuffers=[];_guidePipeline;_variancePipeline;_loadColorPipeline;_filterPipeline;_filterShapeKey="";_guides=[];_colors=[];_width=0;_height=0;constructor(r){this._device=r;for(let e=0;e<=P;e++)this._paramsBuffers.push(r.createBuffer({label:"JNLM params",size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}));this._guidePipeline=this._createPipeline("JNLM guide",H),this._variancePipeline=this._createPipeline("JNLM variance",V),this._loadColorPipeline=this._createPipeline("JNLM load color",J)}_createPipeline(r,e){return C(this._device).createComputePipeline({label:r,layout:"auto",compute:{module:C(this._device).createShaderModule({label:r,code:e}),entryPoint:"main"}})}_getFilterPipeline(r){const e=JSON.stringify(r);return(!this._filterPipeline||e!==this._filterShapeKey)&&(this._filterPipeline=this._createPipeline("JNLM filter",q(r)),this._filterShapeKey=e),this._filterPipeline}reserveCapacity(){}_ensureBuffers(r,e){if(r<=this._width&&e<=this._height&&this._colors.length)return;r=Math.max(r,this._width),e=Math.max(e,this._height),this._destroyBuffers();const o=r*e,i=(n,_)=>this._device.createBuffer({label:n,size:o*_,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC});this._guides=[i("JNLM guide A",8),i("JNLM guide B",8)],this._colors=[i("JNLM color A",16),i("JNLM color B",16)],this._width=r,this._height=e}_destroyBuffers(){for(const r of[...this._guides,...this._colors])r.destroy();this._guides=[],this._colors=[]}encode(r,e){const{width:o,height:i,shape:n}=e;this._ensureBuffers(o,i);const _=Math.min(Math.max(Math.round(n.iterations),1),P);this._paramsBuffers.forEach((s,u)=>{const m=O(o,i,e.strength,Math.max(u-1,0));this._device.queue.writeBuffer(s,0,m)});const w=this._device,y=this._getFilterPipeline(n),f=(s,u,m)=>w.createBindGroup({layout:s.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:u}},...m.map(($,E)=>({binding:E+1,resource:$}))]}),[A,h]=this._guides,[T,L]=this._colors,p=this._paramsBuffers[0],N=[[this._guidePipeline,f(this._guidePipeline,p,[{buffer:e.accumulation},{buffer:e.normalAccumulation},{buffer:h}])],[this._variancePipeline,f(this._variancePipeline,p,[{buffer:h},{buffer:A}])],[this._loadColorPipeline,f(this._loadColorPipeline,p,[e.color.createView(),{buffer:T}])]],S=e.albedo.createView(),B=e.normal.createView(),M=e.shadowCatcher.createView();let d=[A,h],l=[T,L];for(let s=1;s<=_;s++)N.push([y,f(y,this._paramsBuffers[s],[{buffer:d[0]},{buffer:l[0]},S,B,{buffer:l[1]},{buffer:d[1]},M])]),d=[d[1],d[0]],l=[l[1],l[0]];const g=r.beginComputePass({label:"JNLM denoise"});for(const[s,u]of N)g.setPipeline(s),g.setBindGroup(0,u),g.dispatchWorkgroups(Math.ceil(o/t),Math.ceil(i/t));return g.end(),l[0]}getMemoryBytes(){return[...this._paramsBuffers,...this._guides,...this._colors].reduce((r,e)=>r+e.size,0)}dispose(){for(const r of this._paramsBuffers)r.destroy();this._destroyBuffers()}}export{t as JNLM_WORKGROUP_SIZE,K as WGPUJNLMDenoisePass,q as createJNLMFilterWGSL,H as jnlmGuideWGSL,J as jnlmLoadColorWGSL,V as jnlmVarianceWGSL};
