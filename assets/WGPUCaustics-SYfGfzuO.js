import{bQ as S,bR as I,bS as D,bT as _,bU as O,bV as B,bW as R,bX as G,bY as E,bZ as v,b_ as M,b$ as z,c0 as A,c1 as N,c2 as k,c3 as L,c4 as W,c5 as q,c6 as $,c7 as j,c8 as F,F as H,c9 as K,ca as p,cb as Y,cc as V,cd as Z,ce as C}from"./mutracer-BAH4-aFC.js";import{cf as le,cg as me}from"./mutracer-BAH4-aFC.js";import"./preload-helper-Ct5FWWRu.js";const X=`
fn mU(index:u32,value:f32){
if(!(value>0.0)||!(value<3.402823e38)){return;}
var previous=atomicLoad(&splats[index]);
loop{
let sum=bitcast<f32>(previous)+value;
let Bw=bitcast<u32>(sum);
let result=atomicCompareExchangeWeak(&splats[index],previous,Bw);
if(result.exchanged){break;}
previous=result.old_value;
}
}
`,Q=`
fn causticAdjoint(view:vec3f,Bo:vec3f,shading:vec3f,geometric:vec3f)->f32{
let kd=abs(dot(view,shading)*dot(Bo,geometric));
let ag=abs(dot(view,geometric)*dot(Bo,shading));
if(ag==0.0){return 0.0;}
return kd/ag;
}
`,T=112,J=`
fn causticUnitRandom(value:f32)->f32{
return clamp((value-EPS)/(1.0-2.0*EPS),0.0,0.99999994);
}
`;function ne(c,e,t,i="lightTracing",r="",n=!0,s=!1,a=!1,o=!1,d=!1,u={},l=!1){const m=!!c.USE_ANISOTROPY_DIRECTIONS||!!c.USE_COAT_NORMAL_FRAMES,f=!!c.USE_COAT_NORMAL_FRAMES;return(o?`enable wgpu_binding_array;
`:"")+S(c,!0)+`
${Object.keys(A).map(h=>`const ${h} = ${!!c[h]};`).join(`
`)}
${I}
${N({materialHooks:u,independentTextures:o,compactVertices:a,analyticLightStorage:d,hasAnisotropyDirections:m,hasCoatNormals:f,caustics:!0})}
${D}
${k({materialHooks:u,independentTextures:o,hasAnisotropyDirections:m,hasCoatNormals:f,caustics:!0})}
${L({materialHooks:u,perInstanceBounds:s,compactVertices:a,hasDisplacement:t,blasLayoutMask:e,hasAnisotropyDirections:m,hasCoatNormals:f,sceneIntersections:r})}
${_}
${O}
${B}
${R}
${G}
${W(m,f,u)}
${q(l)}
${$.replace(/\b(?:USE_BACKGROUND|USE_BACKGROUND_MAP|USE_GROUNDED_BACKGROUND)\b/g,h=>`((rtUniform.backgroundFlags& ${{USE_BACKGROUND:1,USE_BACKGROUND_MAP:2,USE_GROUNDED_BACKGROUND:4}[h]})!=0)`)}
${j(!1,!1)}
${Q}
struct CausticLightUniform{
casterSphere:vec4f,
viewProjection:mat4x4f,
photonCount:u32,
batch:u32,
mnee:u32,
cameraScale:f32,
casterCount:u32,
choiceCount:u32,
orthographic:u32,
experiments:u32,
}
@group(3)@binding(0)var<uniform>caustic:CausticLightUniform;
${i==="lightTracing"?"@group(3) @binding(1) var<storage,read_write> splats: array<atomic<u32>>;":`${E}
@group(3)@binding(1)var photons:texture_storage_2d<rgba32uint,write>;
@group(3)@binding(3)var photonDirections:texture_storage_2d<r32uint,write>;
fn photonStore(i:u32,value:vec4u){
let width=textureDimensions(photons).x;
textureStore(photons,vec2i(vec2u(i%width,i/width)),value);
}
fn tq(i:u32,value:u32){
let buckets=min(${v}u,1u<<(32u-countLeadingZeros(max(256u,caustic.photonCount*2u)-1u)));
let index=8u+buckets*4u+caustic.photonCount*2u+i;
let width=textureDimensions(photonDirections).x;
textureStore(photonDirections,vec2i(vec2u(index%width,index/width)),vec4u(value));
}
`}
@group(3)@binding(2)var causticDistribution:texture_2d<f32>;

${J}
fn gu(dim:u32)->f32{return ${n?"causticUnitRandom(sample1D(dim))":"sample1D(dim)"}
;
}
fn je(dim:u32)->vec2f{
let value=sample2D(dim);
return
${n?"vec2f(causticUnitRandom(value.x),causticUnitRandom(value.y))":"value"}
;
}
fn qt(i:u32)->vec4f{
let width=textureDimensions(causticDistribution).x;
return textureLoad(causticDistribution,vec2i(vec2u(i%width,i/width)),0);
}
fn dO(i:u32)->vec4f{
return qt(i);
}

var<private>mN:vec3f;
var<private>causticEmissionAreaPdf:f32;
fn mT(origin:vec3f,position:vec3f,normal:vec3f,emission:vec3f,area:f32,pmf:f32,result:ptr<function,LightSampleRec>){
mN=position;
causticEmissionAreaPdf=pmf/max(area,1e-20);
let offset=position-origin;
(*result).dist=length(offset);
(*result).direction=offset/max((*result).dist,1e-20);
(*result).normal=normal;
(*result).emission=emission;
(*result).pdf=pmf;
}
fn vj(origin:vec3f,rnd:vec3f,result:ptr<function,LightSampleRec>){
causticEmissionAreaPdf=0.0;
(*result).pdf=0.0;
(*result).sourceType=0u;
(*result).isDelta=false;
if(caustic.choiceCount==0u){
return;
}
let scaled=rnd.z*f32(caustic.choiceCount);
let column=min(u32(scaled),caustic.choiceCount-1u);
let entry=qt(caustic.casterCount+column*2u);
let selected=select(bitcast<u32>(entry.y),column,fract(scaled)<entry.x);
let choice=bitcast<vec4u>(qt(caustic.casterCount+selected*2u));
let pmf=qt(caustic.casterCount+selected*2u+1u).x;
(*result).sourceIndex=choice.w;
if(choice.z==1u){
(*result).sourceType=0u;
jM(rnd.xy,result);
(*result).pdf*=pmf;
}
else if(choice.z==2u){
(*result).sourceType=2u;
var light=analyticLights[choice.w];
let kind=i32(light.litType);
if(kind==RECT_LIGHT){
let position=light.position+light.u*(rnd.x-.5)+light.v*(rnd.y-.5);
mT(origin,position,normalize(cross(light.u,light.v)),light.emission,light.area,pmf,result);
(*result).isDelta=light.radiusOrSpread<=.001;
bI(light,position,light.position-.5*(light.u+light.v),result);
}
else if((kind==SPHERE_LIGHT||kind==SPOT_LIGHT)&&light.radiusOrSpread>0.0){
let z=1.0-2.0*rnd.x;
let dN=sqrt(max(0.0,1.0-z*z));
let normal=vec3f(dN*cos(TWOPI*rnd.y),dN*sin(TWOPI*rnd.y),z);
mT(origin,light.position+light.radiusOrSpread*normal,normal,light.emission,light.area,pmf,result);
}
else{
light.selectionPmf=1.0;
sampleAnalyticLight(light,origin,rnd.xy,result);
(*result).pdf*=pmf;
}
}
else{
(*result).sourceType=1u;
let triangle=getEmissiveTriangle(i32(choice.w));
let u=sqrt(rnd.x);
let bary=vec3f(1.0-u,u*(1.0-rnd.y),u*rnd.y);
let position=bary.x*triangle.p0+bary.y*triangle.p1+bary.z*triangle.p2;
let normal=normalize(cross(triangle.p1-triangle.p0,triangle.p2-triangle.p0));
let uv=bary.x*triangle.uv0+bary.y*triangle.uv1+bary.z*triangle.uv2;
let uv1=bary.x*triangle.secondaryUv0+bary.y*triangle.secondaryUv1+bary.z*triangle.secondaryUv2;
mT(origin,position,normal,getMaterialEmission(i32(triangle.materialIndex),uv,uv1),triangle.area,pmf,result);
}
(*result).selectionPmf=pmf;
}
fn nK(s:vec4f,origin:vec3f)->f32{
let ap=dot(s.xyz-origin,s.xyz-origin);
return select(-1.0,sqrt(max(0.0,1.0-s.w*s.w/ap)),ap>s.w*s.w);
}

fn ek(s:vec4f)->f32{
if((caustic.experiments&2u)==0u){return 1.0;}
let rq=caustic.viewProjection*vec4f(s.xyz,1.0);
let m=caustic.viewProjection;
let extent=s.w*max(length(vec3f(m[0].x,m[1].x,m[2].x)),length(vec3f(m[0].y,m[1].y,m[2].y)));
if(rq.w<=0.0||abs(rq.x)>rq.w+extent||abs(rq.y)>rq.w+extent){return.05;}
return.05+min(1.0,extent*extent/max(rq.w*rq.w,1e-20));
}
fn wW(origin:vec3f,rnd:vec3f,pdf:ptr<function,f32>,kg:ptr<function,f32>)->vec3f{
var total=0.0;
for(var i=0u;i<caustic.casterCount;i++){
total+=(1.0-nK(dO(i),origin))*ek(dO(i));
}
var choice=rnd.z*total;
var selected=dO(0u);
for(var i=0u;i<caustic.casterCount;i++){
let sphere=dO(i);
selected=sphere;
choice-=(1.0-nK(sphere,origin))*ek(sphere);
if(choice<=0.0){
break;
}
}
*kg=selected.w;
let offset=selected.xyz-origin;
let axis=normalize(select(vec3f(0.0,0.0,1.0),offset,dot(offset,offset)>1e-20));
let cosine=mix(1.0,nK(selected,origin),rnd.x);
let zP=sqrt(max(0.0,1.0-cosine*cosine));
var t:vec3f;
var b:vec3f;
sampling_orthonormal_basis(axis,&t,&b);
let direction=axis*cosine+(t*cos(TWOPI*rnd.y)+b*sin(TWOPI*rnd.y))*zP;

var overlaps=0.0;
for(var i=0u;i<caustic.casterCount;i++){
let sphere=dO(i);
let c=nK(sphere,origin);
if(c<0.0||dot(normalize(sphere.xyz-origin),direction)>=c){
overlaps+=ek(sphere);
}
}
*pdf=overlaps/max(TWOPI*total,1e-20);
return direction;
}
${i==="lightTracing"?`${X}
fn causticCameraConnect(si:SurfaceInteraction,material:OpenPbrResolvedMaterial,jx:Ray,flux:vec3f,extinction:vec3f){
let eye=cameraUniform.viewInv[3].xyz;
let forward=-normalize(cameraUniform.viewInv[2].xyz);
let vC=je(causticDim(68u));
let radius=cameraUniform.apertureRadius*sqrt(vC.x);
var lens=eye+radius*(cos(TWOPI*vC.y)*cameraUniform.viewInv[0].xyz+sin(TWOPI*vC.y)*cameraUniform.viewInv[1].xyz);
if(caustic.orthographic!=0u){
lens=si.position-forward*dot(si.position-eye,forward);
}
let DU=lens-si.position;
let ap=dot(DU,DU);
let direction=normalize(DU);
let BS=lens+(si.position-lens)*cameraUniform.focusDistance/max(dot(si.position-lens,forward),1e-12);
let projected=select(BS,si.position,caustic.orthographic!=0u);
let rq=caustic.viewProjection*vec4f(projected,1.0);
if(rq.w<=0.0||dot(si.position-eye,forward)<=0.0){
return;
}
let CZ=rq.xy/rq.w*0.5+0.5;
if(any(CZ<vec2f(0.0))||any(CZ>=vec2f(1.0))){
return;
}
var shadow:Ray;
let origin=offsetSurfaceRay(si.position,si.faceNormal,direction,jx.o);
initRay(&shadow,origin,direction);
if(intersectSceneShadow(shadow,sqrt(ap)-dot(origin-si.position,direction),si.triangleIndex,si.instanceIndex)){
return;
}
var m=material;
let normal=select(-si.normal,si.normal,dot(si.normal,-jx.d)>=0.0);
m.inside=dot(si.faceNormal,-jx.d)<0.0;
m.relativeIor=select(1.0/m.specularIor,m.specularIor,m.inside);
${m?"  m.directionTangent=si.directionTangent;m.directionBitangent=si.directionBitangent;m.geometryTangent=si.geometryTangent;m.geometryBitangent=si.geometryBitangent;":""}
${f?"  m.coatNormal=normal;m.geometricNormal=select(-si.faceNormal,si.faceNormal,dot(si.faceNormal,-jx.d)>=0.0);":""}
let prepared=cf(si.tangent,m,-jx.d,normal);
var pdf:f32;
let response=openpbr_eval_prepared(prepared,direction,&pdf);
let oU=dot(-direction,-normalize(cameraUniform.viewInv[2].xyz));
if(oU<=0.0){
return;
}
let BV=caustic.cameraScale*rtUniform.outputSize.x*rtUniform.outputSize.y/
select(max(ap*oU*oU*oU,1e-12),1.0,caustic.orthographic!=0u);
let transmittance=exp(-extinction*sqrt(ap));
let value=flux*transmittance*response*causticAdjoint(-jx.d,direction,normal,si.faceNormal)*BV/f32(caustic.photonCount);
let pixel=vec2u(CZ*rtUniform.outputSize);
let index=(pixel.x+pixel.y*u32(rtUniform.outputSize.x))*3u;
mU(index,value.x);
mU(index+1u,value.y);
mU(index+2u,value.z);
}
`:""}
@compute@workgroup_size(64)
fn main(@builtin(global_invocation_id)id:vec3u){
let photonIndex=id.x+id.y*4194240u;
if(photonIndex>=caustic.photonCount){
return;
}
${i==="photonMapping"?"photonStore(photonIndex,vec4u(0u));":""}
aK=vec2u(photonIndex%u32(rtUniform.outputSize.x),photonIndex/u32(rtUniform.outputSize.x));
aw=caustic.batch;
samplingBounce=0u;
hashedCounter=0u;
gc(aK,i32(ak(caustic.batch,rtUniform.sequenceSeed)));
var wavelength=0.0;
var wavelengthPdf=1.0;
if(SPECTRAL){
wavelength=spectrumSample(${M}u,gu(causticDim(69u)),&wavelengthPdf);
}
var ls:LightSampleRec;
vj(caustic.casterSphere.xyz,vec3f(je(causticDim(60u)),gu(causticDim(61u))),&ls);
if(ls.pdf<=0.0){
return;
}
var infinite=ls.sourceType==0u;
if(ls.sourceType==2u){
infinite=i32(analyticLights[ls.sourceIndex].litType)==DIRECTIONAL_LIGHT;
}
var origin=caustic.casterSphere.xyz+ls.direction*ls.dist;
if(causticEmissionAreaPdf>0.0){origin=mN;}
var direction:vec3f;
var flux:vec3f;
var kg=caustic.casterSphere.w;
if(infinite){
direction=-ls.direction;

var area=0.0;
for(var i=0u;i<caustic.casterCount;i++){
let s=dO(i);
area+=s.w*s.w*ek(s);
}
var choice=gu(causticDim(63u))*area;
var sphere=dO(0u);
for(var i=0u;i<caustic.casterCount;i++){
sphere=dO(i);
choice-=sphere.w*sphere.w*ek(sphere);
if(choice<=0.0){
break;
}
}
kg=sphere.w;
var t:vec3f;
var b:vec3f;
sampling_orthonormal_basis(direction,&t,&b);
let rnd=je(causticDim(62u));
origin=sphere.xyz-direction*dot(sphere.xyz-caustic.casterSphere.xyz,direction)-direction*caustic.casterSphere.w;
origin+=sphere.w*sqrt(rnd.x)*(t*cos(TWOPI*rnd.y)+b*sin(TWOPI*rnd.y));
var overlaps=0.0;
for(var i=0u;i<caustic.casterCount;i++){
let s=dO(i);
let offset=origin-s.xyz;
let projected=offset-direction*dot(offset,direction);
if(dot(projected,projected)<=s.w*s.w){
overlaps+=ek(s);
}
}
let diskPdf=overlaps/max(PI*area,1e-20);
flux=ls.emission/(ls.pdf*diskPdf);
}
else if(ls.sourceType==2u&&i32(analyticLights[ls.sourceIndex].litType)==RECT_LIGHT&&ls.isDelta){

direction=ls.normal;
flux=ls.emission/causticEmissionAreaPdf;
}
else{
var areaPdf=ls.pdf*abs(dot(ls.normal,-ls.direction))/max(ls.dist*ls.dist,1e-20);
if(causticEmissionAreaPdf>0.0){areaPdf=causticEmissionAreaPdf;}
if(ls.isDelta){
areaPdf=ls.selectionPmf;
}
if(areaPdf<=0.0){
return;
}
var directionPdf:f32;
direction=wW(origin,vec3f(je(causticDim(62u)),gu(causticDim(63u))),&directionPdf,&kg);
var emission=ls.emission;
var pH=max(0.0,dot(ls.normal,direction));
if(ls.sourceType==2u){
let source=analyticLights[ls.sourceIndex];
emission=source.emission;
if(i32(source.litType)==SPOT_LIGHT){
emission*=evaluateSpotEmissionMultiplier(source,direction);
}
if(ls.isDelta){
pH=1.0;
}
if(i32(source.litType)==RECT_LIGHT&&pH<cos(0.5*PI*source.radiusOrSpread)){
return;
}
if(i32(source.litType)==RECT_LIGHT){
var zD:LightSampleRec;
zD.emission=emission;
bI(source,origin,source.position-0.5*(source.u+source.v),&zD);
emission=zD.emission;
}
}
flux=emission*pH/(areaPdf*directionPdf);
}
if(SPECTRAL){
flux*=spectrumRgb(wavelength)/(wavelengthPdf*${z}.0);
}
var ray:Ray;
initRay(&ray,origin+direction*rayRoundoff(origin,kg),direction);
var AU=0u;
var CI=false;
var xP=-1;
var extinction=vec3f(0.0);
var scattering=vec3f(0.0);
var si:SurfaceInteraction;
si.triangleIndex=-1;
si.instanceIndex=-1;
var refracted=false;
for(var depth=0;
${i==="photonMapping"?"depth<=max(rtUniform.bounces,0)":"depth<20"}
;
depth++){
samplingBounce=u32(depth);
intersectScene(ray,&si,depth,true,refracted,false);
if(!si.hit){
return;
}
var m:OpenPbrResolvedMaterial;
${F("&m","si",u,!0)}
if(m.alpha<1.0&&gu(causticDim(79u))>=m.alpha){
initRay(&ray,aq(si.position,ray.d,ray.o),ray.d);
continue;
}
if(m.materialType==SHADOW_CATCHER){
return;
}
let segment=distance(ray.o,si.position);
let channel=min(u32(sample1D(bb(MEDIUM_CHANNEL))*3.0),2u);
if(extinction[channel]>0.0&&any(scattering>vec3f(0.0))){
let sampled=-log(max(sample1D(bb(MEDIUM_DISTANCE)),1e-7))/extinction[channel];

if(sampled<segment){
return;
}
}
let transmittance=exp(-extinction*segment);
let qh=(transmittance.x+transmittance.y+transmittance.z)/3.0;
flux*=transmittance/select(1.0,max(qh,1e-20),any(scattering>vec3f(0.0)));
if(SPECTRAL){
m.specularIor=sampling_cauchy_ior(spectrumIorWavelength(wavelength),m.specularIor,m.transmissionDispersionScale,m.dispersionAbbeNumber);
}
if(!isCausticSpecular(m)){
let Ca=ls.sourceType!=0u;
let r1=Ca&&AU==1u&&CI&&m.baseWeight*(1.0-m.baseMetalness)*(1.0-m.transmissionWeight)>0.0&&m.subsurfaceWeight==0.0;
if(AU>0u
${i==="lightTracing"?"&&!(caustic.mnee!=0u&&r1)":""}){${i==="lightTracing"?"causticCameraConnect(si,m,ray,flux,extinction);":`
let position=bitcast<vec3u>(si.position);
photonStore(photonIndex,vec4u(position,xu(flux)));
if((caustic.experiments&1u)!=0u){
var maximum=1e-8;
for(var i=0u;i<caustic.casterCount;i++){maximum=max(maximum,dO(i).w);}
let buckets=min(${v}u,1u<<(32u-countLeadingZeros(max(256u,caustic.photonCount*2u)-1u)));
let index=8u+buckets*4u+caustic.photonCount*3u+photonIndex;
let width=textureDimensions(photonDirections).x;
textureStore(photonDirections,vec2i(vec2u(index%width,index/width)),vec4u(bitcast<u32>(kg/maximum)));
}
let jx=vec2u(round(tf(-ray.d)*255.0));
let normal=vec2u(round(tf(si.faceNormal)*vec2f(255.0,127.0)));
tq(photonIndex,normal.x|(normal.y<<8u)|(select(0u,1u,r1)<<15u)|(jx.x<<16u)|(jx.y<<24u));
`}
}
return;
}
let view=-ray.d;
let normal=select(-si.normal,si.normal,dot(si.normal,view)>=0.0);
m.inside=dot(si.faceNormal,view)<0.0;
m.relativeIor=select(1.0/m.specularIor,m.specularIor,m.inside);
${m?"    m.directionTangent=si.directionTangent;m.directionBitangent=si.directionBitangent;m.geometryTangent=si.geometryTangent;m.geometryBitangent=si.geometryBitangent;":""}
${f?"    m.coatNormal=normal;m.geometricNormal=select(-si.faceNormal,si.faceNormal,dot(si.faceNormal,view)>=0.0);":""}
let prepared=cf(si.tangent,m,view,normal);
var next:vec3f;
var pdf:f32;
var transmission:bool;
var roughness:f32;
var specular:bool;
var diffuse:bool;
var lobe:u32;
var marginal:f32;
var full:vec3f;
let response=openpbr_sample_prepared(prepared,vec3f(sample2D(bb(BSDF_DIRECTION)),sample1D(bb(BSDF_LOBE))),&next,&pdf,&transmission,&roughness,&specular,&diffuse,&lobe,&marginal,&full);
if(!(pdf>0.0)){
return;
}
if(AU==0u&&ls.sourceType==0u&&transmission){
var reverse:Ray;
initRay(&reverse,si.position,-ray.d);
let bg=gn(reverse);
flux*=bg.rgb*bg.a/max(ls.emission,vec3f(1e-20));
}
flux*=response/pdf*causticAdjoint(view,next,normal,si.faceNormal);

if(transmission&&!m.thinWalled){
flux/=m.relativeIor*m.relativeIor;
}

if(transmission&&!m.thinWalled&&m.mediumType>0&&(!m.inside||xP==si.materialIndex)){
xP=select(si.materialIndex,-1,m.inside);
extinction=select(m.mediumExtinction,vec3f(0.0),m.inside);
scattering=select(m.mediumScattering,vec3f(0.0),m.inside);
}
AU++;
CI=AU==1u&&((isCausticT(m)&&transmission)||(isCausticR(m)&&!transmission));
var zk=offsetSurfaceRay(si.position,si.faceNormal,next,ray.o);
if(transmission){zk=aq(si.position,next,ray.o);}
refracted=transmission;
initRay(&ray,zk,next);
}
}
`}const ee=`
@group(0)@binding(0)var<storage,read_write>splats:array<atomic<u32>>;
@group(0)@binding(1)var<storage,read_write>accumulation:array<vec4f>;
@compute@workgroup_size(64)
fn main(@builtin(global_invocation_id)id:vec3u,@builtin(num_workgroups)groups:vec3u){

let pixel=id.x+id.y*groups.x*64u;
if(pixel>=arrayLength(&accumulation)){
return;
}
let i=pixel*3u;
accumulation[pixel]+=vec4f(vec3f(bitcast<f32>(atomicLoad(&splats[i])),bitcast<f32>(atomicLoad(&splats[i+1u])),bitcast<f32>(atomicLoad(&splats[i+2u]))),1.0);
}
`;function te(c){const e=new ArrayBuffer(T),t=new Float32Array(e),i=new Uint32Array(e),r=H(c.viewProjection);for(let n=0;n<4;n++)t[n]=c.casterSphere[n];for(let n=0;n<16;n++)t[n+4]=r[n];return i[20]=c.photons,i[21]=c.batch,i[22]=0,t[23]=c.cameraScale,i[24]=c.casterCount??0,i[25]=c.choiceCount??0,i[26]=+!!c.orthographic,i[27]=c.experiments??0,e}class ie{device;photonMapping;distribution;emissionGroups=new WeakMap;casterCount=0;choiceCount=0;pipeline;outputs=new Map;uniform;layout;accumulate;constructor(e,t=!1){this.device=e,this.photonMapping=t,this.uniform=e.createBuffer({label:"Caustic light uniforms",size:T,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.layout=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.COMPUTE,...t?{storageTexture:{access:"write-only",format:"rgba32uint"}}:{buffer:{type:"storage"}}},{binding:2,visibility:GPUShaderStage.COMPUTE,texture:{sampleType:"unfilterable-float"}},...t?[{binding:3,visibility:GPUShaderStage.COMPUTE,storageTexture:{access:"write-only",format:"r32uint"}}]:[]]}),this.accumulate=e.createComputePipeline({label:"Caustic batch accumulation",layout:"auto",compute:{module:e.createShaderModule({code:ee}),entryPoint:"main"}})}async prepare(e,t,i=!1){const r=this.device.createShaderModule({label:"Caustic light tracing",code:e}),s=(await r.getCompilationInfo()).messages.filter(a=>a.type==="error");if(s.length)throw Error(s.map(a=>`Caustic WGSL ${a.lineNum}:${a.linePos} ${a.message}`).join(`
`));return this.device.createComputePipelineAsync({label:"Caustic light tracing",layout:this.device.createPipelineLayout(i?K({bindGroupLayouts:[...t,this.layout]}):{bindGroupLayouts:[...t,this.layout]}),compute:{module:r,entryPoint:"main"}})}use(e){this.pipeline=e}setDistribution(e,t){this.choiceCount=t.count,this.casterCount=e.length,this.distribution?.destroy(),this.emissionGroups=new WeakMap;const i=Math.max(1,e.length+t.count*2),r=Math.min(i,this.device.limits.maxTextureDimension2D),n=Math.ceil(i/r);this.distribution=this.device.createTexture({label:"Caustic emission distribution",size:[r,n],format:"rgba32float",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});const s=new Float32Array(r*n*4);e.forEach((a,o)=>s.set(a,o*4)),s.set(t.data,e.length*4),this.device.queue.writeTexture({texture:this.distribution},s,{bytesPerRow:r*16},[r,n])}get(e){return this.outputs.get(e)?.accumulation}bytes(e){const t=this.outputs.get(e);return t?t.splats.size+t.accumulation.size:0}release(e){const t=this.outputs.get(e);t?.splats.destroy(),t?.accumulation.destroy(),this.outputs.delete(e)}encode(e,t,i,r){const{width:n,height:s}=r;let a=this.outputs.get(i);if(a&&a.accumulation.size!==n*s*16&&(this.release(i),a=void 0),a||(a={splats:this.device.createBuffer({label:"Caustic floating-point splats",size:n*s*12,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),resolveGroup:void 0,accumulation:this.device.createBuffer({label:"Caustic batch accumulation",size:n*s*16,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST})},a.resolveGroup=this.device.createBindGroup({layout:this.accumulate.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:a.splats}},{binding:1,resource:{buffer:a.accumulation}}]}),this.outputs.set(i,a)),r.clear&&e.clearBuffer(a.accumulation),!r.run||!this.pipeline)return;e.clearBuffer(a.splats),this.emit(e,t,a.splats,r);const o=e.beginComputePass({label:"Caustic batch accumulation",...r.querySet?{timestampWrites:{querySet:r.querySet,beginningOfPassWriteIndex:4,endOfPassWriteIndex:5}}:{}});o.setPipeline(this.accumulate),o.setBindGroup(0,a.resolveGroup);const d=Math.ceil(n*s/64),u=Math.min(d,this.device.limits.maxComputeWorkgroupsPerDimension);o.dispatchWorkgroups(u,Math.ceil(d/u)),o.end()}emit(e,t,i,r){if(!this.pipeline)return;const n=te({...r,experiments:+!!p.photonPerCasterRadius|+!!p.causticViewImportance<<1,casterCount:this.casterCount,choiceCount:this.choiceCount});this.device.queue.writeBuffer(this.uniform,0,n);const s=e.beginComputePass({label:"Caustic photons",...r.querySet?{timestampWrites:{querySet:r.querySet,beginningOfPassWriteIndex:r.photonMapping?6:2,endOfPassWriteIndex:r.photonMapping?7:3}}:{}});s.setPipeline(this.pipeline),r.resourceTable&&Y(s,r.resourceTable),t.forEach((d,u)=>s.setBindGroup(u,d));let a=this.emissionGroups.get(i);a||(a=this.device.createBindGroup({layout:this.layout,entries:[{binding:0,resource:{buffer:this.uniform}},{binding:1,resource:this.photonMapping?i.createView():{buffer:i}},{binding:2,resource:this.distribution.createView()},...this.photonMapping?[{binding:3,resource:r.photonDirections.createView()}]:[]]}),this.emissionGroups.set(i,a)),s.setBindGroup(t.length,a);const o=Math.ceil(r.photons/64);s.dispatchWorkgroups(Math.min(o,65535),Math.ceil(o/65535)),s.end()}dispose(){for(const e of this.outputs.keys())this.release(e);this.uniform.destroy(),this.distribution?.destroy()}}class oe{device;placeholder;emission;targets=new Map;layout;pipelines;constructor(e){this.device=e,this.placeholder=e.createTexture({label:"Inactive photon binding",size:[1,1],format:"r32uint",usage:GPUTextureUsage.TEXTURE_BINDING}),this.emission=new ie(e,!0),this.layout=e.createBindGroupLayout({entries:[{binding:0,visibility:4,texture:{sampleType:"uint"}},{binding:1,visibility:4,buffer:{type:"storage"}},{binding:2,visibility:4,buffer:{type:"uniform"}},{binding:4,visibility:4,storageTexture:{access:"write-only",format:"r32uint"}}]});const t=e.createShaderModule({label:"Photon hash grid",code:V}),i=e.createPipelineLayout({bindGroupLayouts:[this.layout]});this.pipelines=["count","scanBlocks","scanSums","scatter"].map(r=>e.createComputePipeline({label:"Photon "+r,layout:i,compute:{module:t,entryPoint:r}}))}ensure(e,t){const i=this.device,r=i.limits.maxTextureDimension2D,n=p.photonBudgetBytes??128*1024*1024,s=!!p.photonPerCasterRadius,a=s?32:28;let o=Math.max(1,Math.min(Math.round(t),Math.floor(i.limits.maxStorageBufferBindingSize/Z),Math.floor((r*r-v*4-8)/(s?4:3)),Math.floor(((p.photonBudgetBytes??128*1024*1024)-13*1024*1024)/a)));const d=y=>{const{buckets:x,texels:U}=C(y,s),b=P=>Math.min(P,r)*Math.ceil(P/r);return(x+x/256)*32+b(y)*16+b(U)*4+32};for(;o>1&&d(o)>n;)o=Math.max(1,o-Math.ceil((d(o)-n)/a));const u=this.targets.get(e);if(u?.count===o&&u.perCasterRadius===s)return u;this.release(e);const{buckets:l,texels:m}=C(o,s),f=o,h=Math.min(f,r),w=Math.ceil(f/h),g={count:o,buckets:l,perCasterRadius:s,grid:i.createBuffer({label:"Photon hash buckets",size:(l+l/256)*32,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),uniform:i.createBuffer({label:"Photon grid parameters",size:32,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),data:i.createTexture({label:"Packed photon positions and flux",size:[h,w],format:"rgba32uint",usage:GPUTextureUsage.STORAGE_BINDING|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_SRC}),headers:i.createTexture({label:"Photon grid headers",size:[Math.min(m,r),Math.ceil(m/r)],format:"r32uint",usage:GPUTextureUsage.STORAGE_BINDING|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_SRC})};return g.group=this.device.createBindGroup({layout:this.layout,entries:[{binding:0,resource:g.data.createView()},{binding:1,resource:{buffer:g.grid}},{binding:2,resource:{buffer:g.uniform}},{binding:4,resource:g.headers.createView()}]}),this.targets.set(e,g),g}get(e){return this.targets.get(e)}encode(e,t,i,r,n){const s=this.targets.get(i);p.capturePhotons&&(p.photonBatch={device:this.device,data:s.headers,emitted:s.count,packed:!0}),e.clearBuffer(s.grid),this.emission.emit(e,t,s.data,{...n,photons:s.count,photonMapping:!0,photonDirections:s.headers});const a=new ArrayBuffer(32);new Float32Array(a)[0]=r,new Uint32Array(a)[1]=s.count,new Float32Array(a)[2]=p.photonScreenRadius===!1?0:2,new Float32Array(a)[3]=p.photonSkipQuery?1:p.photonSkipVisible?2:0,new Uint32Array(a)[4]=s.buckets,new Float32Array(a)[5]=re(r,n,new Float32Array(a)[2]),new Uint32Array(a)[6]=+s.perCasterRadius|Math.min(65535,Math.max(0,Math.round(p.photonDeepScreenPixels??0)))<<8,this.device.queue.writeBuffer(s.uniform,0,a);const o=s.group,d=n.querySet?void 0:e.beginComputePass({label:"Photon grid"});this.pipelines.forEach((u,l)=>{const m=d??e.beginComputePass({label:["Photon count","Photon scan blocks","Photon scan sums","Photon scatter"][l],timestampWrites:{querySet:n.querySet,beginningOfPassWriteIndex:8+l*2,endOfPassWriteIndex:9+l*2}});m.setPipeline(u),m.setBindGroup(0,o);const f=l===1?s.buckets/256:l===2?1:Math.ceil((l===3?Math.max(s.count,s.buckets):s.count)/64);m.dispatchWorkgroups(Math.min(f,65535),l===1||l===2?2:Math.ceil(f/65535)),d||m.end()}),d?.end()}release(e){const t=this.targets.get(e);t&&(t.grid.destroy(),t.uniform.destroy(),t.data.destroy(),t.headers.destroy(),this.targets.delete(e))}bytes(e){const t=this.targets.get(e);return t?t.grid.size+t.uniform.size+t.data.width*t.data.height*16+t.headers.width*t.headers.height*4:0}dispose(){for(const e of this.targets.keys())this.release(e);this.emission.dispose(),this.placeholder.destroy()}}function re(c,e,t=2){const i=e.viewProjection,r=e.casterSphere,n=e.orthographic?1:Math.abs(i[3]*r[0]+i[7]*r[1]+i[11]*r[2]+i[15]),s=Math.hypot(i[0],i[4],i[8]),a=2*n/(e.width*s)*t;return t>0&&Number.isFinite(a)&&a>0?Math.min(c,Math.max(1e-8,a)):c}export{ie as WGPUCausticLightPass,oe as WGPUPhotonMap,ne as causticLightCompute,le as defaultPhotonMapPhotons,me as photonRadius};
