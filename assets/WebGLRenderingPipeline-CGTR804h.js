import{p as na,s as la,T as M,b as ca,t as fa,A as da,v as ua,d as ma,e as qe,f as pa,O as Q,g as Be,h as De,j as Ne,k as gt,C as ha,S as va,U as ga,l as _t,n as _a,I as P,o as ot,q as V,r as xa,u as $e,w as ba,z as ya,x as Sa,D as Se,y as Wt,B as Ea,M as Fe,E as Aa,F as Ta,G as Pa,H as Ma,J as Ra,K as Ee,L as Ia,N as Oa,P as wa,Q as ee,V as Ca,W as Ht,X as La,Y as xt,Z as Ba,_ as Da,$ as k,a0 as Na,a1 as za,a2 as bt,a3 as Ua,a4 as Fa,a5 as ka,a6 as Wa,a7 as Ha,a8 as Xe,a9 as yt,aa as Ga,c as Ye,ab as R,ac as Va,ad as ja,ae as qa,af as $a,ag as Xa,ah as Ya,ai as Ja,aj as Za,ak as Ka,al as Qa,am as ei,an as St,ao as ti,ap as Et,aq as ai,ar as ii,as as ri,at as Je,au as oi,av as si,aw as At,ax as be,ay as Tt,az as ni,aA as li,aB as ci,aC as fi,aD as di,aE as ui,aF as mi,aG as pi,aH as hi,aI as vi,aJ as gi,aK as _i,aL as xi,aM as bi,aN as yi,aO as Si,aP as Pt,aQ as Ei,aR as Mt,aS as Ai,aT as Rt,aU as Ti,aV as It,aW as Pi,aX as Mi,i as Ot,m as wt,a as Ct,aY as Ri,aZ as Lt,a_ as Ii,a$ as Oi,b0 as le,b1 as wi,b2 as Ci,b3 as Li,b4 as Bi,b5 as Di,b6 as Ni,b7 as zi,b8 as Ui,b9 as Fi,ba as ki,bb as Gt,bc as Wi,bd as Hi,be as ze,bf as Ze,bg as Gi,bh as Vi,bi as ji,bj as qi,bk as $i,bl as Xi,bm as Yi,bn as Ji,bo as Bt,bp as Dt,bq as Nt}from"./mutracer-BAH4-aFC.js";import{FragmentShader as N,Shader as n,FrameBuffer as ke,WebGLProgramBindings as Ke,glsl as b,createShaderMixin as Te}from"./webgl-BCv28nod.js";import{T as Zi,G as Ki,R as Qi,I as er,S as tr}from"./skyModel-BVtnrVyv.js";import"./preload-helper-Ct5FWWRu.js";function zt(){var o=new Float32Array(9);return o[0]=1,o[4]=1,o[8]=1,o}function ar(o,e){var t=e[0],a=e[1],i=e[2],r=e[3],l=e[4],f=e[5],s=e[6],m=e[7],u=e[8],c=e[9],p=e[10],_=e[11],S=e[12],v=e[13],g=e[14],E=e[15],y=t*f-a*l,T=t*s-i*l,U=t*m-r*l,j=a*s-i*f,H=a*m-r*f,A=i*m-r*s,X=u*v-c*S,ie=u*g-p*S,O=u*E-_*S,re=c*g-p*v,q=c*E-_*v,G=p*E-_*g,D=y*G-T*q+U*re+j*O-H*ie+A*X;return D?(D=1/D,o[0]=(f*G-s*q+m*re)*D,o[1]=(s*O-l*G-m*ie)*D,o[2]=(l*q-f*O+m*X)*D,o[3]=(i*q-a*G-r*re)*D,o[4]=(t*G-i*O+r*ie)*D,o[5]=(a*O-t*q-r*X)*D,o[6]=(v*A-g*H+E*j)*D,o[7]=(g*U-S*A-E*T)*D,o[8]=(S*H-v*U+E*y)*D,o):null}function ir(o,e,t=[],a=[],i=[]){return na(o,e,r=>t[r],r=>a[r],r=>i[r])}const rr=new N({name:"AOV display",outputs:["color"],uniforms:{geometry:n.uniform("sampler2D"),position:n.uniform("sampler2D"),diffuse:n.uniform("sampler2D"),specular:n.uniform("sampler2D"),identity:n.uniform("usampler2D"),motion:n.uniform("sampler2D"),normalDepth:n.uniform("sampler2D"),centerPosition:n.uniform("sampler2D"),kind:n.uniform("int"),samples:n.uniform("float"),mapping:n.uniform("vec4"),idComponent:n.uniform("int")},main:`
uint AZ(uint v){
v=(v^(v>>16u))*0x7feb352du;
v=(v^(v>>15u))*0x846ca68bu;
return v^(v>>16u);
}
vec3 srgb(vec3 rgb){
return mix(1.055*pow(max(rgb,vec3(0.0)),vec3(1.0/2.4))-0.055,
12.92*rgb,lessThanEqual(rgb,vec3(0.0031308)));
}
void main(){
ivec2 p=ivec2(gl_FragCoord.xy);
vec4 point=texelFetch(position,p,0),g=texelFetch(geometry,p,0);
float inv=1.0/max(point.w,1.0),alpha=point.w/max(samples,1.0);
vec3 color=vec3(0.0);
if(kind==0){
color=vec3(clamp((g.x*inv-mapping.x)/(mapping.y-mapping.x),0.0,1.0));
}else if(kind==1){
color=clamp(point.xyz*inv/mapping.z*.5+.5,0.0,1.0);
}else if(kind==2){
color=clamp(g.yzw*inv,0.0,1.0);
}else if(kind==3||kind==4){
vec4 r=kind==3?texelFetch(diffuse,p,0):texelFetch(specular,p,0);
alpha=r.w/max(samples,1.0);
color=srgb(clamp(r.xyz/max(r.w,1.0),0.0,1.0));
}else if(kind==5){
uvec4 ids=texelFetch(identity,p,0);
alpha=ids.x==0xffffffffu?0.0:1.0;
uint h=AZ(ids[idComponent]);
color=.2+.8*vec3(float(h&255u),float((h>>8u)&255u),
float((h>>16u)&255u))/255.0;
}else if(kind>=9){
vec4 nd=texelFetch(normalDepth,p,0),cp=texelFetch(centerPosition,p,0);
alpha=cp.w;
if(kind==9)color=clamp(nd.xyz*.5+.5,0.0,1.0);
else if(kind==10)color=vec3(clamp((nd.w-mapping.x)/(mapping.y-mapping.x),0.0,1.0));
else color=clamp(cp.xyz/mapping.z*.5+.5,0.0,1.0);
}else{
vec4 m=texelFetch(motion,p,0);
alpha=m.w!=0.0?1.0:0.0;
float dK=length(m.xy),hue=0.0;
if(dK>0.0)hue=fract(atan(m.y,m.x)/6.28318530718+1.0);
vec3 v=abs(fract(vec3(hue)+vec3(0.0,2.0/3.0,1.0/3.0))*6.0-3.0);
color=clamp(v-1.0,0.0,1.0)*clamp(dK/mapping.w,0.0,1.0);
}
if(alpha<=0.0)color=vec3(0.0);
out_color=vec4(color,clamp(alpha,0.0,1.0));
}`});class B{_renderer;_bindings;_sourceShader;_outputs;_frameBuffer=new ke;_outputTextures={};_targetOutputs=new Map;useTarget(e){let t=this._targetOutputs.get(e);t||this._targetOutputs.set(e,t={}),this._outputTextures=t}_outputParams={};_reserveCapacity=!1;_capacityWidth=1;_capacityHeight=1;_width=1;_height=1;_renderToScreen=!1;constructor(e,t,a){this._renderer=t,this._sourceShader=a.shader,this._bindings=new Ke(this._samplingShader(a.shader)),this._outputs=a.outputs||a.shader.outputs,this.setOutputParams(Object.fromEntries(this._outputs.map(i=>[i,a.outputParams?.[i]||{}])))}setShader(e,t=[],a=[]){const i={...e.uniforms,...this._bindings.uniforms},r={...e.defines,...this._bindings.defines};for(const l of t)delete i[l];for(const l of a)delete r[l];this._sourceShader=e,this._bindings=new Ke(this._samplingShader(e,this._reserveCapacity,i,r))}reserveCapacity(){this._reserveCapacity||(this._reserveCapacity=!0,this._bindings=new Ke(this._samplingShader(this._sourceShader,!0,this._bindings.uniforms,this._bindings.defines)))}_samplingShader(e,t=!1,a=e.uniforms,i=e.defines){const r=Object.keys(e.uniforms).filter(f=>e.uniforms[f].type==="sampler2D");if(a={...a},t)for(const f of r)a[`${f}RegionSize`]={type:"ivec2",value:[1,1]};const l=new N({name:e.name,outputs:e.outputs,outputTypes:e.outputTypes,defines:i,uniforms:a,includes:[{defines:{},uniforms:{},main:"",functions:[()=>la(r,t),...e.functions]}],main:e.main});return l.parallelCompile=e.parallelCompile,l}setSize(e,t){this._width===e&&this._height===t||(this._width=Math.max(1,e),this._height=Math.max(1,t),this._capacityWidth=Math.max(this._capacityWidth,this._width),this._capacityHeight=Math.max(this._capacityHeight,this._height),this.setUniform("viewportSize",[this._width,this._height]))}setOutputs(e){for(const t of this._outputs)e.includes(t)||(this._outputTextures[t]?.dispose(this._renderer.gl),delete this._outputTextures[t]);this._outputs.splice(0,this._outputs.length,...e)}setOutputParams(e){this._outputParams=e}setRenderToScreen(e=!0){this._renderToScreen=e}setUniform(e,t){return this._bindings.set(e,t)}setUniforms(e){this._bindings.setUniforms(e)}getUniform(e){return this._bindings.get(e)}setDefines(e){let t=!1;for(const[a,i]of Object.entries(e)){const r=this._bindings.defines[a];i?r!==i&&(this._bindings.setDefine(a,i),t=!0):a in this._bindings.defines&&(this._bindings.deleteDefine(a),t=!0)}return t}_retainedOutputs=new Set;retainOutput(e){Object.values(this._outputTextures).includes(e)&&this._retainedOutputs.add(e)}releaseOutput(e){this._retainedOutputs.delete(e)&&(Object.values(this._outputTextures).includes(e)||e.dispose(this._renderer.gl))}loadDiagnosticOutputs(e){for(const t of Object.keys(e))this._outputTextures[t]?.dispose(this._renderer.gl),this._outputTextures[t]=e[t]}getOutput(e){return this._outputTextures[e]}_prepareOutputs(e){const t=this._renderer.gl;for(const a of this._outputs){const i=e?.[a],r=this._outputTextures[a],l=r&&this._retainedOutputs.has(r)&&(r.width!==this._width||r.height!==this._height),f=i||(l?new M(this._outputParams[a]):void 0)||this._outputTextures[a]||new M(this._outputParams[a]);f.ensureStorage(t,this._reserveCapacity?this._capacityWidth:this._width,this._reserveCapacity?this._capacityHeight:this._height,this._outputParams[a]),this._outputTextures[a]=f,ca(f,this._width,this._height)}}isProgramReady(e){return e&&this._bindings.setUniforms(e),this._renderer.isProgramCompiled(this._bindings.getProgram(this._renderer))}createPass(e,t,a={}){const i=this._renderer,r=i.gl;this._renderToScreen?r.bindFramebuffer(r.FRAMEBUFFER,null):(this._prepareOutputs(t),this._frameBuffer.bind(i,this._outputs.map(f=>this._outputTextures[f])));const l=a.viewport||{x:0,y:0,width:this._width,height:this._height};if(i.setViewport(l.x,l.y,l.width,l.height),a.clear&&(r.disable(r.SCISSOR_TEST),r.clearColor(0,0,0,0),r.clear(r.COLOR_BUFFER_BIT)),a.scissor?(r.enable(r.SCISSOR_TEST),r.scissor(a.scissor.x,a.scissor.y,a.scissor.width,a.scissor.height)):r.disable(r.SCISSOR_TEST),this._reserveCapacity)for(const[f,s]of Object.entries(e)){const m=fa(s);this.setUniform(`${f}RegionSize`,[m.width,m.height])}return this._bindings.setUniforms(e),this._bindings.bind(i)?(r.disable(r.DEPTH_TEST),a.blend?(r.enable(r.BLEND),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.ONE,r.ONE)):r.disable(r.BLEND),r.drawArrays(r.TRIANGLES,0,3),r.disable(r.SCISSOR_TEST),!0):(r.disable(r.SCISSOR_TEST),!1)}releaseTarget(e){const t=this._targetOutputs.get(e);if(t){this._targetOutputs.delete(e);for(const a of Object.values(t))a.dispose(this._renderer.gl);t===this._outputTextures&&(this._outputTextures={})}}getMemoryBytes(e){const t=e?this._targetOutputs.get(e)??{}:this._outputTextures;return Array.from(new Set([...Object.values(t),...this._retainedOutputs])).reduce((a,i)=>a+i.getMemoryBytes(),0)}dispose(){const e=this._renderer.gl;Array.from(new Set([this._outputTextures,...this._targetOutputs.values()])).flatMap(t=>Object.values(t)).forEach(t=>t.dispose(e)),this._retainedOutputs.forEach(t=>t.dispose(e)),this._retainedOutputs.clear(),this._frameBuffer.dispose(this._renderer)}}async function or(o,e,t,a){const i=o.createBuffer();if(!i)throw new Error("Unable to allocate depth readback buffer.");let r=null;const l=new Float32Array(e*t*4),f=o.getParameter(o.PIXEL_PACK_BUFFER_BINDING);try{if(o.bindBuffer(o.PIXEL_PACK_BUFFER,i),o.bufferData(o.PIXEL_PACK_BUFFER,l.byteLength,o.STREAM_READ),o.readPixels(0,0,e,t,o.RGBA,o.FLOAT,0),o.bindBuffer(o.PIXEL_PACK_BUFFER,f),r=o.fenceSync(o.SYNC_GPU_COMMANDS_COMPLETE,0),!r)throw new Error("Unable to create depth readback fence.");o.flush();const s=performance.now();return await new Promise((m,u)=>{let c;const p=v=>{clearTimeout(c),a.removeEventListener("abort",_),v?u(v):m()},_=()=>p(new Error("Depth query cancelled.")),S=()=>{if(a.aborted){_();return}const v=o.clientWaitSync(r,0,0);v===o.WAIT_FAILED||o.isContextLost()?p(new Error("Depth readback failed.")):v===o.ALREADY_SIGNALED||v===o.CONDITION_SATISFIED?p():performance.now()-s>5e3?p(new Error("Depth readback timed out.")):c=setTimeout(S,16)};a.addEventListener("abort",_,{once:!0}),c=setTimeout(S,0)}),o.bindBuffer(o.PIXEL_PACK_BUFFER,i),o.getBufferSubData(o.PIXEL_PACK_BUFFER,0,l),l}finally{o.bindBuffer(o.PIXEL_PACK_BUFFER,f),r&&o.deleteSync(r),o.deleteBuffer(i)}}function Ae(o,e,t,a){const i=a?new Uint8Array(e*t*4):new Float32Array(e*t*4);o.readPixels(0,0,e,t,o.RGBA,a?o.UNSIGNED_BYTE:o.FLOAT,i);const r=new Float32Array(i.length);for(let l=0;l<t;l++)for(let f=0;f<e*4;f++)r[l*e*4+f]=i[(t-l-1)*e*4+f]/(a?255:1);return r}const sr=["geometry","position","diffuse","specular"];class nr{renderer;displayPass;history=new da;width=0;height=0;samples=0;centerReady=!1;primary;frame;accumulation=[];previousCenter;center;scene=new M({type:5125,minFilter:9728,magFilter:9728});constructor(e){this.renderer=e}reset(){if(this.centerReady){const e=this.previousCenter;this.previousCenter=this.center,this.center=e}this.samples=0,this.centerReady=!1,this.frame=void 0}resize(e,t,a=!1){if(e===this.width&&t===this.height){if(a===!!this.primary)return;if(this.reset(),a){const r={width:e,height:t,type:5126,minFilter:9728,magFilter:9728};this.primary={normalDepth:new M(r),centerPosition:new M(r)}}else{const r=this.renderer.gl;this.primary?.normalDepth.dispose(r),this.primary?.centerPosition.dispose(r),this.primary=void 0}return}this.dispose(),this.history.clear(),this.reset(),this.width=e,this.height=t;const i={width:e,height:t,type:5126,minFilter:9728,magFilter:9728};for(let r=0;r<2;r++)this.accumulation.push(Object.fromEntries(sr.map(l=>[l,new M(i)])));this.previousCenter={id:new M({...i,type:5125}),motion:new M(i)},this.center={id:new M({...i,type:5125}),motion:new M(i)},a&&(this.primary={normalDepth:new M(i),centerPosition:new M(i)})}setScene(e){const t=Math.min(1024,Math.max(1,Math.ceil(e.length/4))),a=Math.ceil(e.length/(t*4)),i=new Uint32Array(t*a*4);i.set(e),this.scene.source={data:i,width:t,height:a}}visualize(e,t){if(!this.samples||!this.center)throw new Error("AOV output is not ready");ua(t),this.displayPass??=new B("AOV display",this.renderer,{shader:rr,outputs:["color"]});const a=this.displayPass;return a.setSize(this.width,this.height),a.setUniforms({kind:qe(e),samples:this.samples,mapping:[...t.depthRange,t.positionScale,t.motionScale],idComponent:ma.indexOf(t.idComponent)}),a.createPass({...this.accumulation[(this.samples-1)%2],identity:this.center.id,motion:this.center.motion,normalDepth:this.primary?.normalDepth??this.center.motion,centerPosition:this.primary?.centerPosition??this.center.motion}),a.getOutput("color")}async read(e){const t=this.renderer.gl,a=new ke,i=this.width,r=this.height;try{const l=this.accumulation[(this.samples-1)%2],f=e==="depth"||e==="roughness"?"geometry":qe(e)===3?"diffuse":qe(e)===4?"specular":"position";if(a.bind(this.renderer,[e==="id"?this.center.id:e==="motion"?this.center.motion:e==="centerPosition"?this.primary.centerPosition:e==="centerNormal"||e==="centerDepth"?this.primary.normalDepth:l[f]]),e==="id"){const u=new Uint32Array(i*r*4),c=new Uint32Array(u.length);t.readPixels(0,0,i,r,t.RGBA_INTEGER,t.UNSIGNED_INT,u);for(let p=0;p<r;p++)c.set(u.subarray((r-1-p)*i*4,(r-p)*i*4),p*i*4);return{width:i,height:r,data:c}}const s=Ae(t,i,r,!1);if(e==="centerPosition")return{width:i,height:r,data:s};if(e==="centerNormal"||e==="centerDepth"){a.bind(this.renderer,[this.primary.centerPosition]);const u=Ae(t,i,r,!1);for(let c=0;c<s.length;c+=4)e==="centerDepth"?s.set([s[c+3],0,0,u[c+3]],c):s[c+3]=u[c+3];return{width:i,height:r,data:s}}if(e==="motion"){for(let u=0;u<s.length;u+=4){const c=s[u+3];s[u+2]=c,s[u+3]=c!==0?3:0}return{width:i,height:r,data:s}}a.bind(this.renderer,[l.position]);const m=Ae(t,i,r,!1);for(let u=0;u<i*r;u++){const c=u*4,p=m[c+3],_=p>0?1/p:0,S=p/Math.max(1,this.samples);if(e==="depth")s.set([s[c]*_,0,0,S],c);else if(e==="roughness")s.set([s[c+1]*_,s[c+2]*_,s[c+3]*_,S],c);else if(e==="position")s.set([s[c]*_,s[c+1]*_,s[c+2]*_,S],c);else{const v=s[c+3],g=v>0?1/v:0;s.set([s[c]*g,s[c+1]*g,s[c+2]*g,v/Math.max(1,this.samples)],c)}}return{width:i,height:r,data:s}}finally{a.dispose(this.renderer)}}get bytes(){return this.width*this.height*(192+(this.primary?32:0)+(this.displayPass?4:0))+this.scene.width*this.scene.height*16}dispose(){this.displayPass?.dispose(),this.displayPass=void 0;const e=this.renderer.gl;for(const t of this.accumulation)for(const a of Object.values(t))a.dispose(e);this.accumulation.length=0,this.center?.id.dispose(e),this.center?.motion.dispose(e),this.center=void 0,this.primary?.normalDepth.dispose(e),this.primary?.centerPosition.dispose(e),this.primary=void 0,this.previousCenter?.id.dispose(e),this.previousCenter?.motion.dispose(e),this.previousCenter=void 0,this.scene.dispose(e)}}class lr{renderer;readFrameBuffer=new ke;drawFrameBuffer=new ke;constructor(e){this.renderer=e}copy(e,t,a,i){i??=new M({type:e.storageType});const r=this.renderer.gl;i.ensureStorage(r,t,a,{type:e.storageType}),this.readFrameBuffer.bind(this.renderer,[e],r.READ_FRAMEBUFFER),this.drawFrameBuffer.bind(this.renderer,[i],r.DRAW_FRAMEBUFFER),(e.width<t||e.height<a)&&(r.disable(r.SCISSOR_TEST),r.clearColor(0,0,0,0),r.clear(r.COLOR_BUFFER_BIT));const l=Math.min(t,e.width),f=Math.min(a,e.height);return r.blitFramebuffer(0,0,l,f,0,0,l,f,r.COLOR_BUFFER_BIT,r.NEAREST),i}dispose(){this.readFrameBuffer.dispose(this.renderer),this.drawFrameBuffer.dispose(this.renderer)}}function cr(o,e,t){const a=pa(o,e,t,4096),i=a.emissiveTexels+a.choiceCount,r=new Float32Array(Math.max(1,i+a.choiceCount)*4);r.set(a.lightData.subarray(0,i*4));const l=new Int32Array(r.buffer);for(let f=0;f<a.choiceCount;f++){const s=l[(a.emissiveTexels+f)*4+2],m=l[(a.emissiveTexels+f)*4+3];r[(i+f)*4]=s===1?a.environmentPmf:s===2?a.analyticPmfs[m]:e[m].selectionPmf}return{...a,data:r,pmfOffset:i}}const Vt=b`
const int OPENPBR_LOBE_FUZZ=0;
const int OPENPBR_LOBE_COAT=1;
const int OPENPBR_LOBE_METAL=2;
const int OPENPBR_LOBE_SPECULAR=3;
const int OPENPBR_LOBE_TRANSMISSION=4;
const int OPENPBR_LOBE_DIFFUSE=5;
const int OPENPBR_LOBE_SUBSURFACE=6;
const int OPENPBR_LOBE_COUNT=7;

struct OpenPbrBasis{
vec3 tangent;
vec3 bitangent;
vec3 normal;
};

struct OpenPbrPreparedBsdf{
OpenPbrResolvedMaterial material;
OpenPbrBasis basis;
OpenPbrBasis coatBasis;
bool directionFrames;
#ifdef USE_COAT_NORMAL_FRAMES
vec3 coatViewLocal;
#endif
vec3 viewLocal;
vec3 diffuseColor;
float specularEtaTOverEtaI;
float refractionEtaTOverEtaI;
float transmissionReflectionIor;
float thinFilmExteriorIor;
float thinFilmBaseIor;
float specularAlpha;
float diffuseSpecularEnergyCompensation;
vec3 coatBaseScale;
vec3 metalMsScale;
float metalMsFactor;
float metalMsProbability;

vec3 dielectricMsReflectionScale;
vec3 dielectricMsTransmissionScale;
float dielectricMsViewLoss;
float dielectricMsReflectionRatio;
float dielectricMsProbability;

float weights[OPENPBR_LOBE_COUNT];
float probabilities[OPENPBR_LOBE_COUNT];
};

float aD(vec3 color){
return dot(color,vec3(0.212671,0.715160,0.072169));
}

float bL(float bA){
float value=(bA-1.0)/(bA+1.0);
return value*value;
}

float bi(
float bA,
float specularWeight
){
float zt=min(
bL(bA)*specularWeight,
0.9999
);
float zB=sqrt(zt);
float oa=(1.0+zB)/(1.0-zB);
return bA<1.0?1.0/oa:oa;
}

float af(float cI,float relativeIor){
if(abs(relativeIor-1.0)<1e-6){
return 0.0;
}
return sampling_dielectric_fresnel(cI,relativeIor);
}

float aG(float ior){
if(ior<1.0){
return 15.0-((1.0/ior-1.0)/1.5)*15.0;
}
return 16.0+((ior-1.0)/1.5)*15.0;
}

float F(int yC,int row){
return texelFetch(openPbrEnergyLut,ivec2(yC,row),0).r;
}

float ha(
float dY,
float bS,
float ju
){
float bC=clamp(dY,0.0,31.0);
float aM=clamp(bS,0.0,31.0);
float bw=clamp(ju,0.0,31.0);
int em=int(floor(bC));
int aR=int(floor(aM));
int cR=int(floor(bw));
int ja=min(em+1,31);
int cn=min(aR+1,31);
int fA=min(cR+1,31);
float cr=bC-float(em);
float cG=aM-float(aR);
float mZ=bw-float(cR);

float Cn=F(cR,em*32+aR);
float Co=F(fA,em*32+aR);
float Cp=F(cR,em*32+cn);
float Cq=F(fA,em*32+cn);
float Cr=F(cR,ja*32+aR);
float Cs=F(fA,ja*32+aR);
float Ct=F(cR,ja*32+cn);
float Cu=F(fA,ja*32+cn);
float v00=mix(Cn,Cr,cr);
float v01=mix(Co,Cs,cr);
float v10=mix(Cp,Ct,cr);
float v11=mix(Cq,Cu,cr);
return mix(
mix(v00,v10,cG),
mix(v01,v11,cG),
mZ
);
}

float hH(float dY,float bS){
float bC=clamp(dY,0.0,31.0);
float aM=clamp(bS,0.0,31.0);
int em=int(floor(bC));
int aR=int(floor(aM));
int ja=min(em+1,31);
int cn=min(aR+1,31);
float cr=bC-float(em);
float cG=aM-float(aR);
float v00=F(aR,1024+em);
float v01=F(cn,1024+em);
float v10=F(aR,1024+ja);
float v11=F(cn,1024+ja);
return mix(
mix(v00,v10,cr),
mix(v01,v11,cr),
cG
);
}

float eE(
float dY,
float bS,
float ju
){
float bC=clamp(dY,0.0,31.0);
float aM=clamp(bS,0.0,31.0);
float bw=clamp(ju,0.0,31.0);
int em=int(floor(bC));
int aR=int(floor(aM));
int cR=int(floor(bw));
int ja=min(em+1,31);
int cn=min(aR+1,31);
int fA=min(cR+1,31);
float cr=bC-float(em);
float cG=aM-float(aR);
float mZ=bw-float(cR);

float Cn=F(cR, ${Q} +em*32+aR);
float Co=F(fA, ${Q} +em*32+aR);
float Cp=F(cR, ${Q} +em*32+cn);
float Cq=F(fA, ${Q} +em*32+cn);
float Cr=F(cR, ${Q} +ja*32+aR);
float Cs=F(fA, ${Q} +ja*32+aR);
float Ct=F(cR, ${Q} +ja*32+cn);
float Cu=F(fA, ${Q} +ja*32+cn);
float v00=mix(Cn,Cr,cr);
float v01=mix(Co,Cs,cr);
float v10=mix(Cp,Ct,cr);
float v11=mix(Cq,Cu,cr);
return mix(
mix(v00,v10,cG),
mix(v01,v11,cG),
mZ
);
}

float eD(float dY,float bS){
float bC=clamp(dY,0.0,31.0);
float aM=clamp(bS,0.0,31.0);
int em=int(floor(bC));
int aR=int(floor(aM));
int ja=min(em+1,31);
int cn=min(aR+1,31);
float cr=bC-float(em);
float cG=aM-float(aR);
float v00=F(aR, ${Be} +em);
float v01=F(cn, ${Be} +em);
float v10=F(aR, ${Be} +ja);
float v11=F(cn, ${Be} +ja);
return mix(
mix(v00,v10,cr),
mix(v01,v11,cr),
cG
);
}

float fi(float dY,float bS){
float bC=clamp(dY,0.0,31.0);
float aM=clamp(bS,0.0,31.0);
int em=int(floor(bC));
int aR=int(floor(aM));
int ja=min(em+1,31);
int cn=min(aR+1,31);
float cr=bC-float(em);
float cG=aM-float(aR);
float v00=F(aR, ${De} +em);
float v01=F(cn, ${De} +em);
float v10=F(aR, ${De} +ja);
float v11=F(cn, ${De} +ja);
return mix(
mix(v00,v10,cr),
mix(v01,v11,cr),
cG
);
}

float aZ(float ior,float alpha,float cosine){
return eE(aG(ior),sqrt(alpha)*31.0,cosine*31.0);
}
float bd(float ior,float alpha){
return eD(aG(ior),sqrt(alpha)*31.0);
}
float ce(float ior,float alpha){
return fi(aG(ior),sqrt(alpha)*31.0);
}

float aT(float alpha,float cosine){
float jL=clamp(sqrt(alpha)*31.0,0.0,31.0);
float bw=clamp(cosine*31.0,0.0,31.0);
int r0=int(floor(jL));
int c0=int(floor(bw));
int r1=min(r0+1,31);
int c1=min(c0+1,31);
return mix(
mix(F(c0, ${Ne} +r0),F(c1, ${Ne} +r0),fract(bw)),
mix(F(c0, ${Ne} +r1),F(c1, ${Ne} +r1),fract(bw)),
fract(jL));
}

float cC(float alpha){
float index=clamp(sqrt(alpha)*31.0,0.0,31.0);
int i0=int(floor(index));
return mix(F(i0, ${gt}),
F(min(i0+1,31), ${gt}),fract(index));
}

float bc(float value,float ior){
if(ior>2.5||ior<0.4){
float Bi=bL(2.5);
float progress=(bL(ior)-Bi)/(1.0-Bi);
return(1.0-progress)*value;
}
return value;
}

float av(
float ior,
float alpha,
float cosine
){
float value=ha(
aG(ior),
sqrt(alpha)*31.0,
cosine*31.0
);
return bc(value,ior);
}

float ct(float ior,float alpha){
float value=hH(
aG(ior),
sqrt(alpha)*31.0
);
return bc(value,ior);
}

vec3 openpbr_to_world(OpenPbrBasis basis,vec3 direction){
return direction.x*basis.tangent
+direction.y*basis.bitangent
+direction.z*basis.normal;
}

vec3 openpbr_to_local(OpenPbrBasis basis,vec3 direction){
return vec3(
dot(direction,basis.tangent),
dot(direction,basis.bitangent),
dot(direction,basis.normal)
);
}

OpenPbrBasis fZ(
vec3 aX,
vec3 normal,
float anisotropy
){
OpenPbrBasis basis;
basis.normal=normal;
basis.tangent=vec3(0.0);
#ifdef USE_TANGENT
basis.tangent=aX;
#endif
if(dot(basis.tangent,basis.tangent)<0.001||anisotropy<=0.0){
sampling_orthonormal_basis(normal,basis.tangent,basis.bitangent);
}
else{
basis.bitangent=normalize(cross(normal,basis.tangent));
basis.tangent=normalize(cross(basis.bitangent,normal));
}
return basis;
}

float ml(
float aB,
float ai,
float J,
float ad
){
return(aB*J-ai*ad)
/(aB*J+ai*ad);
}

float mk(
float aB,
float ai,
float J,
float ad
){
return(ai*J-aB*ad)
/(aB*ad+ai*J);
}

float im(
float aB,
float ai,
float J,
float ad
){
return 2.0*aB*J
/(aB*J+ai*ad);
}

float il(
float aB,
float ai,
float J,
float ad
){
return 2.0*aB*J
/(aB*ad+ai*J);
}

vec2 aY(vec2 a,vec2 b){
return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);
}

vec2 bj(vec2 a,vec2 b){
float ag=max(dot(b,b),1e-9);
return vec2(
(a.x*b.x+a.y*b.y)/ag,
(a.y*b.x-a.x*b.y)/ag
);
}

vec2 jE(vec2 value){
float dK=length(value);
float zs=sqrt(max(0.0,0.5*(dK+value.x)));
float fU=sqrt(max(0.0,0.5*(dK-value.x)));
return vec2(zs,value.y>=0.0?fU:-fU);
}

vec2 bX(
float J,
float aB,
vec2 ai,
bool vL
){
float sh=sqrt(max(0.0,1.0-J*J));
vec2 yV=bj(vec2(aB,0.0),ai);
vec2 iT=yV*sh;
vec2 ad=jE(
vec2(1.0,0.0)-aY(iT,iT)
);
if(aY(ai,ad).y<0.0){
ad=-ad;
}

vec2 gG=vec2(aB*J,0.0);
vec2 eV=aY(ai,ad);
if(vL){
vec2 ch=ai*J;
vec2 cc=ad*aB;
return bj(
ch-cc,
ch+cc
);
}
return bj(
gG-eV,
gG+eV
);
}

float eL(
float kf,
float hO,
float sG,
float ql,
vec2 mt,
float phase
){
vec2 qW=vec2(cos(phase),sin(phase));
vec2 jI=aY(mt,qW);
vec2 kd=jI*(hO*ql);
vec2 ag=vec2(1.0,0.0)-jI*sG;
vec2 iS=vec2(kf,0.0)
+bj(kd,ag);
return dot(iS,iS);
}

float ar(
float J,
float wavelength,
float thickness,
float aP,
float cj,
vec2 eO
){
J=clamp(abs(J),1e-5,1.0);
float iH=pow(aP/cj,2.0)
*(1.0-J*J);
if(iH>=1.0){
return 1.0;
}
float dc=sqrt(1.0-iH);
float nS=ml(
aP,cj,J,dc
);
float nR=mk(
aP,cj,J,dc
);
float kW=im(
aP,cj,J,dc
);
float kV=il(
aP,cj,J,dc
);
float hs=cj*dc
/max(aP*J,1e-9);
vec2 zN=bX(
dc,cj,eO,false
);
vec2 zM=bX(
dc,cj,eO,true
);
float phase=2.0*PI*(2.0*cj*thickness*dc)/wavelength;
float AG=eL(
nS,
kW,
-nS,
kW*hs,
zN,
phase
);
float AF=eL(
nR,
kV,
-nR,
kV*hs,
zM,
phase
);
return clamp(0.5*(AG+AF),0.0,1.0);
}

vec3 jd(
float J,
float thickness,
float cj,
float eO,
float aP
){
return vec3(
ar(
J,620.0,thickness,aP,cj,vec2(eO,0.0)
),
ar(
J,540.0,thickness,aP,cj,vec2(eO,0.0)
),
ar(
J,450.0,thickness,aP,cj,vec2(eO,0.0)
)
);
}

vec3 openpbr_metal_fresnel(float cosine,vec3 f0,vec3 tint){
vec3 wL=mix(f0,vec3(1.0),aJ(cosine));
if(all(equal(tint,vec3(1.0)))){return wL;}
float dE=1.0/7.0;
float pG=1.0-dE;
vec3 gC=mix(f0,vec3(1.0),aJ(dE));
float dz=1.0-cosine;
float correction=cosine*aJ(cosine)*dz
/(dE*pow(pG,6.0));
return clamp(wL-correction*(gC-tint*gC),vec3(0.0),vec3(1.0));
}

vec2 cW(float f0,float Am){
float eh=clamp(f0,0.0,0.99);
float hN=sqrt(eh);
float vG=(1.0-eh)/(1.0+eh);
float vD=(1.0+hN)/max(1.0-hN,1e-9);
float ior=mix(vD,vG,clamp(Am,0.0,1.0));
float lR=(
(ior+1.0)*(ior+1.0)*eh
-(ior-1.0)*(ior-1.0)
)/max(1.0-eh,1e-9);
return vec2(ior,sqrt(max(lR,0.0)));
}

vec3 kI(
float J,
float thickness,
float cj,
vec3 wt,
vec3 mg,
float aP
){
return vec3(
ar(
J,
620.0,
thickness,
aP,
cj,
cW(wt.r,mg.r)
),
ar(
J,
540.0,
thickness,
aP,
cj,
cW(wt.g,mg.g)
),
ar(
J,
450.0,
thickness,
aP,
cj,
cW(wt.b,mg.b)
)
);
}

float bP(float thickness,float weight){
return clamp(weight,0.0,1.0)*smoothstep(1e-9,30.0,thickness);
}

vec3 bW(
vec3 eF,
float J,
float thickness,
float cj,
float eO,
float weight,
float aP
){
vec3 tJ=jd(
J,
thickness,
cj,
eO,
aP
);
return mix(
eF,
tJ,
bP(thickness,weight)
);
}

vec3 ol(
vec3 eF,
float J,
float thickness,
float cj,
vec3 wt,
vec3 mg,
float weight,
float aP
){
vec3 tJ=kI(
J,
thickness,
cj,
wt,
mg,
aP
);
return mix(
eF,
tJ,
bP(thickness,weight)
);
}

vec3 bE(
OpenPbrResolvedMaterial material,
vec3 color,
vec3 viewLocal,
vec3 lightLocal,
float gf,
out float pdf
){
pdf=0.0;
if(lightLocal.z<=0.0){
return vec3(0.0);
}

float roughness=material.diffuseRoughness;
float hX=0.5-2.0/(3.0*PI);
float sc=2.0/3.0-28.0/(15.0*PI);
float su=lightLocal.z;
float pU=viewLocal.z;
float directional=dot(lightLocal,viewLocal)-su*pU;
float hU=directional>0.0
?directional/max(max(su,pU),1e-7)
:directional;
float jQ=1.0/(1.0+hX*roughness);
vec3 rj=color*INVPI*jQ
*(1.0+roughness*hU);

float dm=1.0-su;
float outputComplement=1.0-pU;
float sj=dm*(
0.0571085289+dm*(
0.491881867+dm*(
-0.332181442+dm*0.0714429953
)
)
);
float outputGOverPi=outputComplement*(
0.0571085289+outputComplement*(
0.491881867+outputComplement*(
-0.332181442+outputComplement*0.0714429953
)
)
);
float tN=(1.0+roughness*sj)
/(1.0+hX*roughness);
float outputAlbedo=(1.0+roughness*outputGOverPi)
/(1.0+hX*roughness);
float gT=jQ*(1.0+sc*roughness);
vec3 jc=color*color*gT
/max(vec3(1e-7),vec3(1.0)-color*(1.0-gT));
vec3 oD=jc*INVPI
*max(1e-7,1.0-outputAlbedo)
*max(1e-7,1.0-tN)
/max(1e-7,1.0-gT);
pdf=lightLocal.z*INVPI;
return(rj+oD)*gf;
}

float aS(float viewCosine,float roughness){
float x=clamp(viewCosine,0.0,1.0);
float y=clamp(roughness,0.01,1.0);
float scale=y*(0.0206607+1.58491*y)
/(0.0379424+y*(1.32227+y));
float mean=y*(-0.193854+y*(-1.14885+y*(1.7932-0.95943*y*y)))
/(0.046391+y);
float offset=y*(0.000654023+(-0.0207818+0.119681*y)*y)
/(1.26264+y*(-1.92021+y));
float gaussian=exp(-0.5*pow((x-mean)/scale,2.0))
/(scale*sqrt(2.0*PI));
return max(gaussian+offset,0.0);
}

vec3 mj(
OpenPbrResolvedMaterial material,
vec3 viewLocal,
vec3 lightLocal,
out float pdf
){
pdf=0.0;
if(viewLocal.z<=0.0||lightLocal.z<=0.0){
return vec3(0.0);
}
float albedo=aS(
viewLocal.z,
material.fuzzRoughness
);
pdf=lightLocal.z*INVPI;
return material.fuzzColor*albedo*INVPI;
}

vec3 aj(
OpenPbrResolvedMaterial material,
vec3 viewLocal,
vec3 lightLocal,
vec3 aa,
vec3 fresnel,
out float pdf
){
pdf=0.0;
if(lightLocal.z<=0.0){
return vec3(0.0);
}

vec2 alpha=vec2(material.alphaX,material.alphaY);
float distribution=sampling_ggx_ndf(aa,alpha);
float mf=aE(viewLocal,alpha);
float eB=mf
*aE(lightLocal,alpha);

pdf=mf*distribution/(4.0*max(viewLocal.z,1e-8));
return fresnel*distribution*eB
/(4.0*max(lightLocal.z*viewLocal.z,1e-8));
}

vec3 dF(
OpenPbrResolvedMaterial material,
float relativeIor,
vec3 tint,
vec3 viewLocal,
vec3 lightLocal,
vec3 aa,
vec3 fresnel,
out float pdf
){
pdf=0.0;
if(lightLocal.z>=0.0){
return vec3(0.0);
}

float lightHalf=dot(lightLocal,aa);
float viewHalf=dot(viewLocal,aa);

if(viewHalf<=0.0||lightHalf>=0.0){
return vec3(0.0);
}
vec2 alpha=vec2(material.alphaX,material.alphaY);
float distribution=sampling_ggx_ndf(aa,alpha);
float mf=aE(viewLocal,alpha);
float eB=mf
*aE(lightLocal,alpha);
float ag=lightHalf+viewHalf*relativeIor;
ag*=ag;
float tR=abs(lightHalf)/max(ag,1e-8);
float ll=relativeIor*relativeIor;

pdf=mf*max(0.0,viewHalf)*distribution*tR
/max(viewLocal.z,1e-8);
return tint*(vec3(1.0)-fresnel)*distribution*eB
*abs(viewHalf)*tR*ll
/max(abs(lightLocal.z*viewLocal.z),1e-8);
}

vec3 bh(OpenPbrResolvedMaterial material){
#ifdef HAS_MEDIUM
if(material.mediumType>0){
return vec3(1.0);
}
#endif
return material.transmissionColor;
}

float cY(float ah){
return 2.0*ah/(1.0+ah);
}

vec3 au(
vec3 ah,
float transmissionWeight
){
vec3 hl=2.0*ah
/(vec3(1.0)+ah);
return mix(
ah,
hl,
clamp(transmissionWeight,0.0,1.0)
);
}

vec3 bK(
OpenPbrResolvedMaterial material,
float J,
float bA
){
vec3 tint=bh(material);
if(!material.thinWalled){
return tint;
}
float kl=max(0.0,1.0-J*J);
float ej=kl
/max(bA*bA,1e-9);
if(ej>=1.0){
return vec3(0.0);
}
float ad=sqrt(1.0-ej);
return pow(max(tint,vec3(0.0)),vec3(1.0/max(ad,1e-5)));
}

vec3 eg(
OpenPbrResolvedMaterial material,
vec3 viewLocal,
vec3 lightLocal,
out float pdf
){
pdf=0.0;
if(viewLocal.z<=0.0||lightLocal.z>=0.0){
return vec3(0.0);
}
float ad=-lightLocal.z;
float rZ=sampling_dielectric_fresnel(
viewLocal.z,
material.relativeIor
);
pdf=ad*INVPI;
return vec3(1.0-rZ)*INVPI;
}

void ep(inout OpenPbrPreparedBsdf prepared){
float total=prepared.probabilities[OPENPBR_LOBE_FUZZ];
for(int lobe=1;lobe<OPENPBR_LOBE_COUNT;lobe++){
total+=prepared.probabilities[lobe];
}
if(total<=1e-8){
for(int lobe=0;lobe<OPENPBR_LOBE_COUNT;lobe++){
prepared.probabilities[lobe]=0.0;
}
return;
}
float sl=1.0/total;
for(int lobe=0;lobe<OPENPBR_LOBE_COUNT;lobe++){
prepared.probabilities[lobe]*=sl;
}
}

float bN(float eta){
if(abs(eta-1.0)<1e-6){return 0.0;}
if(eta>1.0){return(eta-1.0)/(4.08567+1.00071*eta);}
return 0.997118+0.1014*eta-0.965241*eta*eta-0.130607*eta*eta*eta;
}

vec3 bQ(vec3 f0,vec3 tint){
float dE=1.0/7.0;
vec3 gC=mix(f0,vec3(1.0),aJ(dE));
vec3 b=gC*(vec3(1.0)-tint)/(dE*pow(1.0-dE,6.0));
return clamp(f0+(vec3(1.0)-f0)/21.0-b/126.0,vec3(0.0),vec3(1.0));
}

vec3 cL(OpenPbrResolvedMaterial material,float cosine){
if(cosine<=0.0){return vec3(1.0);}
float oG=sqrt(max(0.0,1.0-(1.0-cosine*cosine)/(material.coatIor*material.coatIor)));
vec3 Az=pow(max(material.coatColor,vec3(0.0)),vec3(0.5/max(oG,1e-5)));
return mix(vec3(1.0),Az,material.coatWeight);
}

float hr(OpenPbrResolvedMaterial material,float cosine){
if(material.coatRoughness<=ROUGHNESS_MIN){
return af(cosine,1.0/material.coatIor);
}

return clamp(1.0-av(material.coatIor,
material.coatRoughness*material.coatRoughness,cosine),0.0,1.0);
}

vec3 ik(OpenPbrPreparedBsdf prepared){
OpenPbrResolvedMaterial material=prepared.material;
float dielectric=1.0-material.baseMetalness;
float opaque=dielectric*(1.0-material.transmissionWeight)*(1.0-material.subsurfaceWeight);
float sss=dielectric*(1.0-material.transmissionWeight)*material.subsurfaceWeight;
float BG=dielectric*material.transmissionWeight;
float gK=bN(prepared.specularEtaTOverEtaI);
float nI=bN(1.0/prepared.transmissionReflectionIor);
float uj=clamp(opaque*gK+(sss+BG)*nI+material.baseMetalness,0.0,1.0);
float la=mix(1.0,material.specularRoughness,uj);
float ks=bN(material.coatIor);
float kr=1.0-(1.0-ks)/(material.coatIor*material.coatIor);
float k=mix(ks,kr,la);
vec3 eb=material.baseMetalness*material.specularWeight*bQ(material.baseWeight*material.baseColor,material.specularColor)
+opaque*mix(material.baseWeight*material.baseColor,vec3(1.0),gK)
+sss*material.subsurfaceColor+vec3(BG);
vec3 delta=vec3(1.0-k)/max(vec3(1.0)-eb*k,vec3(1e-6));
return mix(vec3(1.0),delta,material.coatWeight*material.coatDarkening);
}

vec3 cD(OpenPbrPreparedBsdf prepared,float oh){
if(prepared.material.coatWeight<=0.0){return vec3(1.0);}
if(prepared.material.inside){

return cL(prepared.material,-oh);
}

return prepared.coatBaseScale*cL(prepared.material,oh);
}

OpenPbrBasis bO(OpenPbrBasis fallback,vec3 tangent,vec3 bitangent,vec2 direction){
vec3 t=tangent-fallback.normal*dot(fallback.normal,tangent);
if(dot(t,t)<1e-8){t=fallback.tangent;}
t=normalize(t);
vec3 b=cross(fallback.normal,t)*(dot(cross(fallback.normal,t),bitangent)<0.0?-1.0:1.0);
t=t*direction.x+b*direction.y;
if(dot(t,t)<1e-8){return fallback;}
OpenPbrBasis basis=fallback;
basis.tangent=normalize(t);
basis.bitangent=normalize(cross(basis.normal,basis.tangent));
basis.tangent=normalize(cross(basis.bitangent,basis.normal));
return basis;
}

OpenPbrPreparedBsdf cf(
vec3 tangent,
OpenPbrResolvedMaterial material,
vec3 bJ,
vec3 normal
){
OpenPbrPreparedBsdf prepared;
prepared.material=material;
prepared.basis=fZ(
tangent,
normal,
max(material.specularAnisotropy,material.coatAnisotropy)
);
#ifdef USE_MATERIALX_NORMAL_MAPS
if((material.anisotropyDirectionEnabled&2)!=0&&max(material.specularAnisotropy,material.coatAnisotropy)>0.0){
prepared.basis=bO(prepared.basis,material.geometryTangent,material.geometryBitangent,vec2(1.0,0.0));
}
#endif
prepared.coatBasis=prepared.basis;
prepared.directionFrames=false;
#ifdef USE_COAT_NORMAL_FRAMES

if(material.coatNormalEnabled){
prepared.coatBasis=fZ(material.geometryTangent,material.coatNormal,material.coatAnisotropy);
prepared.directionFrames=true;
}
#endif
if(material.specularAnisotropy>0.0&&(material.anisotropyDirectionEnabled&1)!=0){
prepared.basis=bO(prepared.basis,material.directionTangent,material.directionBitangent,material.anisotropyDirection);
prepared.directionFrames=true;
}
if(material.coatAnisotropy>0.0&&material.coatAnisotropyRotation!=0.0){
prepared.coatBasis=bO(prepared.coatBasis,material.geometryTangent,material.geometryBitangent,vec2(cos(material.coatAnisotropyRotation),sin(material.coatAnisotropyRotation)));
prepared.directionFrames=true;
}
prepared.viewLocal=openpbr_to_local(prepared.basis,bJ);
#ifdef USE_COAT_NORMAL_FRAMES
prepared.coatViewLocal=openpbr_to_local(prepared.coatBasis,bJ);
#endif
prepared.diffuseColor=material.baseColor;

float cJ=1.0-material.baseMetalness;
float ef=cJ
*(1.0-material.transmissionWeight);
prepared.weights[OPENPBR_LOBE_FUZZ]=material.fuzzWeight;
prepared.weights[OPENPBR_LOBE_COAT]=material.coatWeight;
if(material.inside){prepared.weights[OPENPBR_LOBE_COAT]=0.0;}
prepared.weights[OPENPBR_LOBE_METAL]=material.baseMetalness;
prepared.weights[OPENPBR_LOBE_SPECULAR]=cJ;
prepared.weights[OPENPBR_LOBE_TRANSMISSION]=cJ
*material.transmissionWeight;
prepared.weights[OPENPBR_LOBE_DIFFUSE]=ef
*(1.0-material.subsurfaceWeight)*material.baseWeight;
prepared.weights[OPENPBR_LOBE_SUBSURFACE]=ef
*material.subsurfaceWeight;

prepared.specularEtaTOverEtaI=bi(
1.0/material.relativeIor,
material.specularWeight
);
prepared.material.relativeIor=1.0/prepared.specularEtaTOverEtaI;
prepared.refractionEtaTOverEtaI=prepared.specularEtaTOverEtaI;
prepared.transmissionReflectionIor=prepared.material.relativeIor;

if(material.coatWeight>0.0){
float ci=1.0;
if(!material.inside){ci=mix(1.0,material.coatIor,material.coatWeight);}
float br=ci*bi(
material.specularIor/ci,material.specularWeight);
float eM=br/ci;
if(ci>br&&br>=1.0){
eM=1.0/eM;
}
prepared.specularEtaTOverEtaI=eM;
prepared.transmissionReflectionIor=1.0/eM;
prepared.refractionEtaTOverEtaI=br;
if(material.inside){
prepared.refractionEtaTOverEtaI=1.0/br;
prepared.transmissionReflectionIor=br;
}
prepared.material.relativeIor=1.0/prepared.refractionEtaTOverEtaI;
}

prepared.thinFilmExteriorIor=1.0;
prepared.thinFilmBaseIor=prepared.specularEtaTOverEtaI;
if(material.coatWeight>0.0){
if(material.inside){
prepared.thinFilmExteriorIor=1.0/prepared.refractionEtaTOverEtaI;
prepared.thinFilmBaseIor=1.0;
}
else{
prepared.thinFilmExteriorIor=mix(1.0,material.coatIor,material.coatWeight);
prepared.thinFilmBaseIor=prepared.refractionEtaTOverEtaI;
}
}
prepared.specularAlpha=material.specularRoughness
*material.specularRoughness;
float viewCosine=abs(prepared.viewLocal.z);
float ah=af(
viewCosine,
1.0/prepared.specularEtaTOverEtaI
);
vec3 gp=material.specularColor*(
material.thinWalled
?mix(
ah,
cY(ah),
material.transmissionWeight
)
:ah
);
vec3 jB=material.specularWeight*openpbr_metal_fresnel(
viewCosine,
material.baseWeight*material.baseColor,
material.specularColor
);
float ft=material.thinWalled
?cY(af(viewCosine,prepared.transmissionReflectionIor))
:af(viewCosine,prepared.transmissionReflectionIor);
vec3 hP=bK(
material,
viewCosine,
prepared.refractionEtaTOverEtaI
);
float jT=av(
prepared.specularEtaTOverEtaI,
prepared.specularAlpha,
viewCosine
);
float hu=ct(
prepared.specularEtaTOverEtaI,
prepared.specularAlpha
);
prepared.diffuseSpecularEnergyCompensation=jT
/max(hu,1e-12);

prepared.probabilities[OPENPBR_LOBE_FUZZ]=prepared.weights[OPENPBR_LOBE_FUZZ]
*aD(material.fuzzColor)
*max(aS(
viewCosine,
material.fuzzRoughness
),0.02);
prepared.probabilities[OPENPBR_LOBE_COAT]=0.0;
prepared.coatBaseScale=vec3(1.0);
if(material.coatWeight>0.0&&!material.inside){
#ifdef USE_COAT_NORMAL_FRAMES
float coatViewCosine=material.coatNormalEnabled?max(prepared.coatViewLocal.z,0.0):viewCosine;
float mW=hr(material,coatViewCosine);
#else
float mW=hr(material,viewCosine);
#endif
prepared.probabilities[OPENPBR_LOBE_COAT]=prepared.weights[OPENPBR_LOBE_COAT]*mW;
prepared.coatBaseScale=cL(material,
#ifdef USE_COAT_NORMAL_FRAMES
coatViewCosine
#else
viewCosine
#endif
)
*(1.0-prepared.weights[OPENPBR_LOBE_COAT]*mW)*ik(prepared);
}
prepared.probabilities[OPENPBR_LOBE_METAL]=prepared.weights[OPENPBR_LOBE_METAL]
*aD(jB);
prepared.metalMsScale=vec3(0.0);
prepared.metalMsFactor=0.0;
prepared.metalMsProbability=0.0;
if(material.specularRoughness>=0.04&&prepared.weights[OPENPBR_LOBE_METAL]>0.0){
vec3 jm=bQ(material.baseWeight*material.baseColor,material.specularColor);
prepared.metalMsScale=material.specularWeight*jm*jm;
float ur=aT(prepared.specularAlpha,viewCosine);
prepared.metalMsFactor=ur/max(cC(prepared.specularAlpha),1e-12);
float fX=prepared.weights[OPENPBR_LOBE_METAL]*aD(prepared.metalMsScale)*ur;
prepared.probabilities[OPENPBR_LOBE_METAL]+=fX;
prepared.metalMsProbability=fX/max(prepared.probabilities[OPENPBR_LOBE_METAL],1e-12);
}
prepared.probabilities[OPENPBR_LOBE_SPECULAR]=prepared.weights[OPENPBR_LOBE_SPECULAR]
*aD(gp);
prepared.probabilities[OPENPBR_LOBE_TRANSMISSION]=prepared.weights[OPENPBR_LOBE_TRANSMISSION]
*(1.0-ft)
*aD(hP);

prepared.dielectricMsReflectionScale=vec3(0.0);
prepared.dielectricMsTransmissionScale=vec3(0.0);
prepared.dielectricMsViewLoss=0.0;
prepared.dielectricMsReflectionRatio=0.0;
prepared.dielectricMsProbability=0.0;
if(!material.thinWalled&&material.transmissionWeight>0.0&&
prepared.specularAlpha>=0.0016&&prepared.weights[OPENPBR_LOBE_TRANSMISSION]>0.0&&
abs(prepared.refractionEtaTOverEtaI-1.0)>1e-6){
float oE=prepared.weights[OPENPBR_LOBE_TRANSMISSION]+prepared.weights[OPENPBR_LOBE_SUBSURFACE];
prepared.dielectricMsReflectionScale=(material.inside?vec3(1.0):material.specularColor)*oE;
prepared.dielectricMsTransmissionScale=hP*prepared.weights[OPENPBR_LOBE_TRANSMISSION]
+vec3(prepared.weights[OPENPBR_LOBE_SUBSURFACE]);
prepared.dielectricMsReflectionRatio=ce(prepared.refractionEtaTOverEtaI,prepared.specularAlpha);
prepared.dielectricMsViewLoss=aZ(prepared.refractionEtaTOverEtaI,prepared.specularAlpha,viewCosine);
vec3 rQ=mix(prepared.dielectricMsTransmissionScale,prepared.dielectricMsReflectionScale,prepared.dielectricMsReflectionRatio);
float fX=aD(rQ)*prepared.dielectricMsViewLoss;
prepared.probabilities[OPENPBR_LOBE_TRANSMISSION]+=fX;
prepared.dielectricMsProbability=fX/max(prepared.probabilities[OPENPBR_LOBE_TRANSMISSION],1e-12);
}
prepared.probabilities[OPENPBR_LOBE_DIFFUSE]=prepared.weights[OPENPBR_LOBE_DIFFUSE]
*aD(prepared.diffuseColor)
*prepared.diffuseSpecularEnergyCompensation;
prepared.probabilities[OPENPBR_LOBE_SUBSURFACE]=prepared.weights[OPENPBR_LOBE_SUBSURFACE]
*(1.0-ft)
*aD(material.subsurfaceColor)
*prepared.diffuseSpecularEnergyCompensation;

if(material.coatWeight>0.0&&material.thinFilmWeight>0.0){
float ob=0.02*bP(material.thinFilmThickness,material.thinFilmWeight);
prepared.probabilities[OPENPBR_LOBE_SPECULAR]=max(prepared.probabilities[OPENPBR_LOBE_SPECULAR],prepared.weights[OPENPBR_LOBE_SPECULAR]*ob);
prepared.probabilities[OPENPBR_LOBE_METAL]=max(prepared.probabilities[OPENPBR_LOBE_METAL],prepared.weights[OPENPBR_LOBE_METAL]*material.specularWeight*ob);
}
if(material.coatWeight>0.0&&!material.inside){
float hv=max(max(prepared.coatBaseScale.x,prepared.coatBaseScale.y),prepared.coatBaseScale.z);
prepared.probabilities[OPENPBR_LOBE_METAL]*=hv;
prepared.probabilities[OPENPBR_LOBE_SPECULAR]*=hv;
prepared.probabilities[OPENPBR_LOBE_TRANSMISSION]*=hv;
prepared.probabilities[OPENPBR_LOBE_DIFFUSE]*=hv;
prepared.probabilities[OPENPBR_LOBE_SUBSURFACE]*=hv;
}
ep(prepared);
return prepared;
}

float cX(OpenPbrPreparedBsdf prepared,float cosine,bool reflection){
if(prepared.material.coatWeight<=0.0){
return af(cosine,prepared.material.relativeIor);
}
float mH=af(cosine,prepared.transmissionReflectionIor);
if(!reflection){return mH;}
float qV=af(cosine,1.0/prepared.specularEtaTOverEtaI);
float xq=prepared.material.transmissionWeight+(1.0-prepared.material.transmissionWeight)*prepared.material.subsurfaceWeight;
return mix(qV,mH,xq);
}

vec3 openpbr_eval_prepared(
OpenPbrPreparedBsdf prepared,
vec3 lightDirection,
out float pdf
){
OpenPbrResolvedMaterial material=prepared.material;
vec3 viewLocal=prepared.viewLocal;
vec3 lightLocal=openpbr_to_local(prepared.basis,lightDirection);
bool reflection=lightLocal.z*viewLocal.z>0.0;
#ifdef USE_COAT_NORMAL_FRAMES
bool independentCoat=material.coatNormalEnabled;
bool geometricReflection=dot(material.geometricNormal,lightDirection)>0.0;
float coatLightCosine=dot(prepared.coatBasis.normal,lightDirection);
bool coatReflection=geometricReflection&&prepared.coatViewLocal.z>0.0&&coatLightCosine>0.0;
#endif

vec3 aa;
if(reflection){
aa=normalize(lightLocal+viewLocal);
}
else{
aa=normalize(lightLocal+viewLocal*material.relativeIor);
}
if(aa.z<0.0){
aa=-aa;
}

vec3 response=vec3(0.0);
pdf=0.0;
float lobePdf=0.0;
float viewHalf=abs(dot(viewLocal,aa));
float diffuseSpecularEnergyCompensation=
prepared.diffuseSpecularEnergyCompensation
*av(
prepared.specularEtaTOverEtaI,
prepared.specularAlpha,
abs(lightLocal.z)
);

#ifdef USE_COAT_NORMAL_FRAMES
if(!independentCoat||(lightLocal.z!=0.0&&reflection==geometricReflection)){
#endif
if(reflection){
if(prepared.weights[OPENPBR_LOBE_DIFFUSE]>0.0){
response+=prepared.weights[OPENPBR_LOBE_DIFFUSE]*bE(
material,
prepared.diffuseColor,
viewLocal,
lightLocal,
diffuseSpecularEnergyCompensation,
lobePdf
);
pdf+=prepared.probabilities[OPENPBR_LOBE_DIFFUSE]*lobePdf;
}

if(prepared.weights[OPENPBR_LOBE_SUBSURFACE]>0.0&&material.thinWalled){
response+=0.5*prepared.weights[OPENPBR_LOBE_SUBSURFACE]*bE(
material,
material.subsurfaceColor,
viewLocal,
lightLocal,
diffuseSpecularEnergyCompensation,
lobePdf
);
pdf+=prepared.probabilities[OPENPBR_LOBE_SUBSURFACE]*0.5*lobePdf;
}

if(prepared.weights[OPENPBR_LOBE_SPECULAR]>0.0){
vec3 cw=vec3(cX(prepared,viewHalf,true));
if(material.thinFilmWeight>0.0){
cw=bW(
cw,
viewHalf,
material.thinFilmThickness,
material.thinFilmIor,
prepared.thinFilmBaseIor,
material.thinFilmWeight,
prepared.thinFilmExteriorIor
);
}
if(material.thinWalled){
cw=au(
cw,
material.transmissionWeight
);
}
vec3 fresnel=material.specularColor*cw;
response+=prepared.weights[OPENPBR_LOBE_SPECULAR]*aj(
material,
viewLocal,
lightLocal,
aa,
fresnel,
lobePdf
);
pdf+=prepared.probabilities[OPENPBR_LOBE_SPECULAR]*lobePdf;
}

if(prepared.weights[OPENPBR_LOBE_METAL]>0.0){
vec3 fresnel=openpbr_metal_fresnel(
viewHalf,
material.baseWeight*material.baseColor,
material.specularColor
);
if(material.thinFilmWeight>0.0){
fresnel=ol(
fresnel,
viewHalf,
material.thinFilmThickness,
material.thinFilmIor,
material.baseWeight*material.baseColor,
material.specularColor,
material.thinFilmWeight,
prepared.thinFilmExteriorIor
);
}
fresnel*=material.specularWeight;
response+=prepared.weights[OPENPBR_LOBE_METAL]*aj(
material,
viewLocal,
lightLocal,
aa,
fresnel,
lobePdf
);
if(prepared.metalMsFactor>0.0){
float factor=min(prepared.metalMsFactor*aT(prepared.specularAlpha,lightLocal.z),1.0/max(lightLocal.z,1e-8));
response+=prepared.weights[OPENPBR_LOBE_METAL]*prepared.metalMsScale*factor*INVPI;
lobePdf=mix(lobePdf,0.5*INVPI,prepared.metalMsProbability);
}
pdf+=prepared.probabilities[OPENPBR_LOBE_METAL]*lobePdf;
}
}
else{
vec3 fresnel=vec3(cX(prepared,viewHalf,false));
if(material.thinFilmWeight>0.0){
fresnel=bW(
fresnel,
viewHalf,
material.thinFilmThickness,
material.thinFilmIor,
prepared.thinFilmBaseIor,
material.thinFilmWeight,
prepared.thinFilmExteriorIor
);
}
if(prepared.weights[OPENPBR_LOBE_TRANSMISSION]>0.0){
if(material.thinWalled){
vec3 nP=vec3(lightLocal.xy,-lightLocal.z);
vec3 thinWallHalf=normalize(nP+viewLocal);
if(thinWallHalf.z<0.0){
thinWallHalf=-thinWallHalf;
}
float thinWallViewHalf=abs(dot(viewLocal,thinWallHalf));
vec3 oK=vec3(cX(prepared,thinWallViewHalf,false));
if(material.thinFilmWeight>0.0){
oK=bW(
oK,
thinWallViewHalf,
material.thinFilmThickness,
material.thinFilmIor,
prepared.thinFilmBaseIor,
material.thinFilmWeight,
prepared.thinFilmExteriorIor
);
}
vec3 hl=au(
oK,
1.0
);
vec3 tint=bK(
material,
abs(viewLocal.z),
prepared.refractionEtaTOverEtaI
);
response+=prepared.weights[OPENPBR_LOBE_TRANSMISSION]
*aj(
material,
viewLocal,
nP,
thinWallHalf,
tint*(vec3(1.0)-hl),
lobePdf
);
}
else{
response+=prepared.weights[OPENPBR_LOBE_TRANSMISSION]
*dF(
material,
material.relativeIor,
bh(material),
viewLocal,
lightLocal,
aa,
fresnel,
lobePdf
);
}
if(prepared.dielectricMsProbability>0.0){
lobePdf*=1.0-prepared.dielectricMsProbability;
}
pdf+=prepared.probabilities[OPENPBR_LOBE_TRANSMISSION]*lobePdf;
}
if(prepared.weights[OPENPBR_LOBE_SUBSURFACE]>0.0){
if(material.thinWalled){
vec3 sb=vec3(lightLocal.xy,-lightLocal.z);
response+=0.5*prepared.weights[OPENPBR_LOBE_SUBSURFACE]
*bE(
material,
material.subsurfaceColor,
viewLocal,
sb,
diffuseSpecularEnergyCompensation,
lobePdf
);
lobePdf*=0.5;
}
else{
response+=prepared.weights[OPENPBR_LOBE_SUBSURFACE]*eg(
material,
viewLocal,
lightLocal,
lobePdf
);
}
pdf+=prepared.probabilities[OPENPBR_LOBE_SUBSURFACE]*lobePdf;
}
}

if(prepared.dielectricMsProbability>0.0){
float cosine=abs(lightLocal.z);
if(cosine>0.0){
float ior=(reflection?prepared.refractionEtaTOverEtaI:1.0/prepared.refractionEtaTOverEtaI);
float ratio=(reflection?prepared.dielectricMsReflectionRatio:1.0-prepared.dielectricMsReflectionRatio);
float sa=prepared.dielectricMsViewLoss*aZ(ior,prepared.specularAlpha,cosine)
/max(bd(ior,prepared.specularAlpha),1e-12);
float factor=min(sa*ratio,1.0/cosine);
vec3 scale=(reflection?prepared.dielectricMsReflectionScale:prepared.dielectricMsTransmissionScale);
response+=scale*factor*INVPI;
pdf+=prepared.probabilities[OPENPBR_LOBE_TRANSMISSION]*prepared.dielectricMsProbability*ratio*0.5*INVPI;
}
}

#ifdef USE_COAT_NORMAL_FRAMES
} 
#endif
if(material.coatWeight>0.0){
response*=cD(prepared,
#ifdef USE_COAT_NORMAL_FRAMES
independentCoat?coatLightCosine:lightLocal.z
#else
lightLocal.z
#endif
);
}
#ifdef USE_COAT_NORMAL_FRAMES
if(independentCoat){response*=abs(lightLocal.z);}
#endif

if(
#ifdef USE_COAT_NORMAL_FRAMES
(independentCoat?coatReflection:reflection)
#else
reflection
#endif
&&prepared.weights[OPENPBR_LOBE_COAT]>0.0){
vec3 dW=viewLocal;
vec3 mY=lightLocal;
vec3 coatHalf=aa;
float coatViewHalf=viewHalf;
if(prepared.directionFrames){
dW=openpbr_to_local(prepared.coatBasis,openpbr_to_world(prepared.basis,viewLocal));
#ifdef USE_COAT_NORMAL_FRAMES
if(independentCoat){dW=prepared.coatViewLocal;}
#endif
mY=openpbr_to_local(prepared.coatBasis,lightDirection);
coatHalf=normalize(mY+dW);
if(coatHalf.z<0.0){coatHalf=-coatHalf;}
coatViewHalf=abs(dot(dW,coatHalf));
}

vec3 nX=vec3(af(
coatViewHalf,
1.0/material.coatIor
));
OpenPbrResolvedMaterial dV=material;
vec2 lu=aN(material.coatRoughness,material.coatAnisotropy);
dV.alphaX=lu.x;
dV.alphaY=lu.y;
response+=prepared.weights[OPENPBR_LOBE_COAT]
#ifdef USE_COAT_NORMAL_FRAMES
*(independentCoat?max(coatLightCosine,0.0):1.0)
#endif
*aj(
dV,
dW,
mY,
coatHalf,
nX,
lobePdf
);
pdf+=prepared.probabilities[OPENPBR_LOBE_COAT]*lobePdf;
}

if(
#ifdef USE_COAT_NORMAL_FRAMES
(independentCoat?geometricReflection:reflection)
#else
reflection
#endif
&&prepared.weights[OPENPBR_LOBE_FUZZ]>0.0){
float vs=aS(
abs(viewLocal.z),
material.fuzzRoughness
);
response*=max(
vec3(0.0),
vec3(1.0-prepared.weights[OPENPBR_LOBE_FUZZ]*vs)
);
response+=prepared.weights[OPENPBR_LOBE_FUZZ]
#ifdef USE_COAT_NORMAL_FRAMES
*(independentCoat?max(lightLocal.z,0.0):1.0)
#endif
*mj(
material,
viewLocal,
lightLocal,
lobePdf
);
pdf+=prepared.probabilities[OPENPBR_LOBE_FUZZ]*lobePdf;
}

#ifdef USE_COAT_NORMAL_FRAMES
if(independentCoat){return response;}
#endif
return response*abs(lightLocal.z);
}

vec3 wB(
vec3 tangent,
OpenPbrResolvedMaterial material,
vec3 bJ,
vec3 normal,
vec3 lightDirection,
out float pdf
){
OpenPbrPreparedBsdf prepared=cf(
tangent,
material,
bJ,
normal
);
return openpbr_eval_prepared(prepared,lightDirection,pdf);
}

float openpbr_pdf(
vec3 tangent,
OpenPbrResolvedMaterial material,
vec3 bJ,
vec3 normal,
vec3 lightDirection
){
float pdf;
wB(
tangent,
material,
bJ,
normal,
lightDirection,
pdf
);
return pdf;
}

vec3 openpbr_sample_prepared(
OpenPbrPreparedBsdf prepared,
vec3 ck,
out vec3 lightDirection,
out float pdf,
out bool isTransmissionEvent
){
OpenPbrResolvedMaterial material=prepared.material;
vec3 viewLocal=prepared.viewLocal;
float cF=ck.x;
float gk=ck.y;
float bp=ck.z;
pdf=0.0;
isTransmissionEvent=false;
lightDirection=prepared.basis.normal;

if(!prepared.material.thinWalled&&
abs(prepared.material.relativeIor-1.0)<=1e-6&&
prepared.probabilities[OPENPBR_LOBE_TRANSMISSION]>=1.0-1e-6){
lightDirection=openpbr_to_world(prepared.basis,-viewLocal);
pdf=1.0;
isTransmissionEvent=true;
return(bh(prepared.material)*cD(prepared,
#ifdef USE_COAT_NORMAL_FRAMES
prepared.material.coatNormalEnabled?dot(prepared.coatBasis.normal,lightDirection):-prepared.viewLocal.z
#else
-prepared.viewLocal.z
#endif
));
}

float cdf[OPENPBR_LOBE_COUNT];
cdf[OPENPBR_LOBE_FUZZ]=prepared.probabilities[OPENPBR_LOBE_FUZZ];
for(int lobe=1;lobe<OPENPBR_LOBE_COUNT;lobe++){
cdf[lobe]=cdf[lobe-1]+prepared.probabilities[lobe];
}
if(cdf[OPENPBR_LOBE_SUBSURFACE]<=0.0){
return vec3(0.0);
}

vec3 lightLocal;
if(bp<cdf[OPENPBR_LOBE_FUZZ]||(
bp>=cdf[OPENPBR_LOBE_TRANSMISSION]&&bp<cdf[OPENPBR_LOBE_DIFFUSE]
)){
lightLocal=aO(vec2(cF,gk));
}
else if(bp<cdf[OPENPBR_LOBE_COAT]){
vec3 dW=viewLocal;
if(prepared.directionFrames){dW=openpbr_to_local(prepared.coatBasis,openpbr_to_world(prepared.basis,viewLocal));}
#ifdef USE_COAT_NORMAL_FRAMES
if(material.coatNormalEnabled){dW=prepared.coatViewLocal;}
#endif
vec3 aa=aC(
dW,

aN(material.coatRoughness,material.coatAnisotropy),
vec2(cF,gk)
);
if(aa.z<0.0){
aa=-aa;
}
lightLocal=normalize(reflect(-dW,aa));
#ifdef USE_COAT_NORMAL_FRAMES
if(material.coatNormalEnabled){
lightDirection=openpbr_to_world(prepared.coatBasis,lightLocal);
if(lightLocal.z<=0.0||dot(material.geometricNormal,lightDirection)<=0.0){return vec3(0.0);}
return openpbr_eval_prepared(prepared,lightDirection,pdf);
}
#endif
if(prepared.directionFrames){lightLocal=openpbr_to_local(prepared.basis,openpbr_to_world(prepared.coatBasis,lightLocal));}
}
else if(bp<cdf[OPENPBR_LOBE_SPECULAR]){
bool wp=bp<cdf[OPENPBR_LOBE_METAL];
float xo=(bp-cdf[OPENPBR_LOBE_COAT])/max(prepared.probabilities[OPENPBR_LOBE_METAL],1e-12);
if(wp&&xo<prepared.metalMsProbability){
float z=cF;
float dN=sqrt(max(0.0,1.0-z*z));
float azimuth=TWOPI*gk;
lightLocal=vec3(dN*cos(azimuth),dN*sin(azimuth),z);
}
else{
vec3 aa=aC(
viewLocal,
vec2(material.alphaX,material.alphaY),
vec2(cF,gk)
);
if(aa.z<0.0){
aa=-aa;
}
lightLocal=normalize(reflect(-viewLocal,aa));
}
}
else if(bp<cdf[OPENPBR_LOBE_TRANSMISSION]){
isTransmissionEvent=true;

float Cb=(bp-cdf[OPENPBR_LOBE_SPECULAR])/max(prepared.probabilities[OPENPBR_LOBE_TRANSMISSION],1e-12);
if(prepared.dielectricMsProbability>0.0&&Cb<prepared.dielectricMsProbability){
float ratio=prepared.dielectricMsReflectionRatio;
bool pl=cF<ratio;
float z;
if(pl){z=min(cF/ratio,0.99999994);}
else{z=-min((cF-ratio)/(1.0-ratio),0.99999994);}
float dN=sqrt(max(0.0,1.0-z*z));
float azimuth=TWOPI*gk;
lightLocal=vec3(dN*cos(azimuth),dN*sin(azimuth),z);
isTransmissionEvent=!pl;
}
else{
vec3 aa=aC(
viewLocal,
vec2(material.alphaX,material.alphaY),
vec2(cF,gk)
);
if(aa.z<0.0){
aa=-aa;
}
float viewHalf=abs(dot(viewLocal,aa));
vec3 fresnel=vec3(af(
viewHalf,
prepared.material.relativeIor
));
if(material.thinFilmWeight>0.0){
fresnel=bW(
fresnel,
viewHalf,
material.thinFilmThickness,
material.thinFilmIor,
prepared.thinFilmBaseIor,
material.thinFilmWeight,
prepared.thinFilmExteriorIor
);
}
if(material.thinWalled){
vec3 jH=normalize(reflect(-viewLocal,aa));
lightLocal=vec3(jH.xy,-jH.z);
}
else{
lightLocal=refract(
-viewLocal,
aa,
prepared.material.relativeIor
);
if(dot(lightLocal,lightLocal)<=1e-8){
isTransmissionEvent=false;
return vec3(0.0);
}
lightLocal=normalize(lightLocal);
}
}
}
else{
isTransmissionEvent=true;
if(material.thinWalled){
float nl=cF;
bool uo=nl>=0.5;
cF=uo
?(nl-0.5)*2.0
:nl*2.0;
lightLocal=aO(vec2(cF,gk));
if(uo){
lightLocal.z=-lightLocal.z;
}
else{
isTransmissionEvent=false;
}
}
else{
lightLocal=aO(vec2(cF,gk));
lightLocal.z=-lightLocal.z;
}
}

lightDirection=openpbr_to_world(prepared.basis,lightLocal);

if(lightLocal.z==0.0||(lightLocal.z<0.0)!=isTransmissionEvent){
return vec3(0.0);
}
#ifdef USE_COAT_NORMAL_FRAMES
if(material.coatNormalEnabled&&
((dot(material.geometricNormal,lightDirection)<=0.0)!=isTransmissionEvent)){return vec3(0.0);}
#endif
return openpbr_eval_prepared(prepared,lightDirection,pdf);
}

vec3 zj(
vec3 tangent,
OpenPbrResolvedMaterial material,
vec3 ck,
vec3 bJ,
vec3 normal,
out vec3 lightDirection,
out float pdf,
out bool isTransmissionEvent
){
OpenPbrPreparedBsdf prepared=cf(tangent,material,bJ,normal);
return openpbr_sample_prepared(prepared,ck,lightDirection,pdf,isTransmissionEvent);
}`,lt=b`
vec3 aC(vec3 view,vec2 alpha,vec2 samplePoint){
vec3 sO=vec3(alpha,1.0);
vec3 cm=normalize(sO*view);
float us=min(cm.z,1.0);
float lI=1.0+us;
float mi=(1.0-samplePoint.y)*lI;
float xt=samplePoint.y*lI;
float zi=mi+(1.0-us);
float dN=sqrt(max(0.0,zi*xt));
float azimuth=TWOPI*samplePoint.x;
vec3 oI=vec3(
cm.x+dN*cos(azimuth),
cm.y+dN*sin(azimuth),
mi
);
return normalize(sO*oI);
}

float sampling_ggx_ndf(vec3 sf,vec2 alpha){
vec3 iE=vec3(
sf.x/alpha.x,
sf.y/alpha.y,
sf.z
);
float ag=dot(iE,iE);
return 1.0/(
PI*alpha.x*alpha.y*ag*ag
);
}

float aE(vec3 direction,vec2 alpha){
float fh=abs(direction.z);
if(fh<=1e-8){
return 0.0;
}
vec2 jK=alpha*direction.xy;
float oJ=dot(jK,jK)
/(fh*fh);
return 2.0/(1.0+sqrt(1.0+oJ));
}

float aJ(float cosine){
float dz=clamp(1.0-cosine,0.0,1.0);
return pow(dz,5.0);
}

float sampling_dielectric_fresnel(float J,float cS){
float jY=clamp(abs(J),0.0,1.0);
float mD=cS*cS
*max(0.0,1.0-jY*jY);
if(mD>=1.0){
return 1.0;
}

float oW=sqrt(max(0.0,1.0-mD));
float bk=(jY-cS*oW)
/max(jY+cS*oW,1e-8);
float ua=(cS*jY-oW)
/max(cS*jY+oW,1e-8);
return 0.5*(
bk*bk+ua*ua
);
}

vec2 hj(vec2 samplePoint){
vec2 offset=2.0*samplePoint-vec2(1.0);
if(offset.x==0.0&&offset.y==0.0){
return vec2(0.0);
}

float radius;
float angle;
if(abs(offset.x)>abs(offset.y)){
radius=offset.x;
angle=0.25*PI*(offset.y/offset.x);
}
else{
radius=offset.y;
angle=0.5*PI-0.25*PI*(offset.x/offset.y);
}
return radius*vec2(cos(angle),sin(angle));
}

vec3 aO(vec2 samplePoint){
vec2 ng=hj(samplePoint);
return vec3(
ng,
sqrt(max(0.0,1.0-dot(ng,ng)))
);
}

float aH(float firstPdf,float secondPdf){
float scale=max(firstPdf,secondPdf);
if(scale<=0.0){
return 0.0;
}
vec2 normalized=vec2(firstPdf,secondPdf)/scale;
vec2 squared=normalized*normalized;
return squared.x/(squared.x+squared.y);
}

void sampling_orthonormal_basis(in vec3 normal,out vec3 tangent,out vec3 bitangent){
float jP=normal.z>=0.0?1.0:-1.0;
float factor=-1.0/(jP+normal.z);
float xy=normal.x*normal.y*factor;
tangent=vec3(
1.0+jP*normal.x*normal.x*factor,
jP*xy,
-jP*normal.x
);
bitangent=vec3(
xy,
jP+normal.y*normal.y*factor,
-normal.y
);
}

vec3 sampling_spectral_rgb_filter(vec3 rgb,int channel){
if(channel==0){
return rgb;
}
vec3 xI=vec3(0.0);
xI[channel-1]=1.0;
return rgb*xI;
}

float sampling_cauchy_ior(
float wavelength,
float iq,
float iD,
float vh
){
if(wavelength==0.0||iD<=0.0){
return iq;
}

const float FRAUNHOFER_C=656.3;
const float FRAUNHOFER_D=587.6;
const float FRAUNHOFER_F=486.1;
float lW=1.0/(
1.0/(FRAUNHOFER_F*FRAUNHOFER_F)
-1.0/(FRAUNHOFER_C*FRAUNHOFER_C)
);
float qQ=max(vh/iD,1e-6);
float vZ=(iq-1.0)*lW/qQ;
float Ag=iq
-vZ/(FRAUNHOFER_D*FRAUNHOFER_D);
return Ag+vZ/(wavelength*wavelength);
}

vec3 ei(
vec3 hB,
float anisotropy,
vec2 samplePoint
){
float cosine;
if(abs(anisotropy)<0.001){
cosine=1.0-2.0*samplePoint.y;
}
else{
float ratio=(1.0-anisotropy*anisotropy)
/(1.0+anisotropy-2.0*anisotropy*samplePoint.y);
cosine=(
ratio*ratio-1.0-anisotropy*anisotropy
)/(2.0*anisotropy);
}

float zP=sqrt(max(0.0,1.0-cosine*cosine));
float azimuth=TWOPI*samplePoint.x;
vec3 tangent;
vec3 bitangent;
sampling_orthonormal_basis(hB,tangent,bitangent);
return tangent*(zP*cos(azimuth))
+bitangent*(zP*sin(azimuth))
+hB*cosine;
}

float bf(float cosine,float anisotropy){
float ag=1.0+anisotropy*anisotropy
+2.0*anisotropy*cosine;
return INV4PI*(1.0-anisotropy*anisotropy)
/(ag*sqrt(ag));
}
`,fr=`
const vec4 ig[128]=vec4[128](
vec4(-0.971247852,-0.202764958,0.999698818,0.0245412290),
vec4(-0.808660269,0.547487736,0.997290432,0.0735645667),
vec4(-0.942509234,0.187289074,0.992479563,0.122410677),
vec4(-0.763038993,-0.558020830,0.985277653,0.170961902),
vec4(-0.929654300,-0.00785388052,0.975702107,0.219101235),
vec4(-0.656618595,0.740912974,0.963776052,0.266712785),
vec4(-0.817265987,0.373183846,0.949528158,0.313681751),
vec4(-0.793490529,-0.386950523,0.932992816,0.359895051),
vec4(-0.860713601,-0.105764769,0.914209723,0.405241340),
vec4(-0.604139447,0.619064212,0.893224299,0.449611336),
vec4(-0.787263036,0.281084418,0.870086968,0.492898226),
vec4(-0.673318744,-0.468566477,0.844853580,0.534997642),
vec4(-0.799623907,0.0901312605,0.817584813,0.575808227),
vec4(-0.570307195,-0.676738262,0.788346410,0.615231633),
vec4(-0.627450705,0.452229142,0.757208824,0.653172851),
vec4(-0.698281944,-0.294418186,0.724247098,0.689540565),
vec4(-0.726036906,-0.153989345,0.689540505,0.724247098),
vec4(-0.523753047,0.608020604,0.653172791,0.757208884),
vec4(-0.671607554,0.233185455,0.615231574,0.788346410),
vec4(-0.491990626,-0.494420350,0.575808167,0.817584813),
vec4(-0.678437173,0.0412081257,0.534997642,0.844853580),
vec4(-0.495611340,-0.807542920,0.492898196,0.870086968),
vec4(-0.508582473,0.402262419,0.449611306,0.893224299),
vec4(-0.537693322,-0.333672792,0.405241281,0.914209783),
vec4(-0.614562631,-0.0568606183,0.359894961,0.932992816),
vec4(-0.452296555,0.809743226,0.313681662,0.949528217),
vec4(-0.492342144,0.317682207,0.266712755,0.963776052),
vec4(-0.403601944,-0.406031638,0.219101220,0.975702107),
vec4(-0.537260950,0.137945175,0.170961857,0.985277653),
vec4(-0.404928178,-0.715918541,0.122410625,0.992479563),
vec4(-0.386338592,0.556550741,0.0735644922,0.997290432),
vec4(-0.445942074,-0.242918074,0.0245411359,0.999698818),
vec4(-0.459759980,-0.175696611,-0.0245412234,0.999698818),
vec4(-0.359771132,0.682195961,-0.0735645741,0.997290432),
vec4(-0.412575692,0.205535084,-0.122410707,0.992479503),
vec4(-0.336475104,-0.646421731,-0.170961946,0.985277653),
vec4(-0.429363400,0.0166855231,-0.219101310,0.975702107),
vec4(-0.319253087,-0.925218344,-0.266712844,0.963776052),
vec4(-0.294470191,0.430103362,-0.313681722,0.949528158),
vec4(-0.281283021,-0.387403429,-0.359895051,0.932992816),
vec4(-0.358183086,-0.0808178857,-0.405241340,0.914209723),
vec4(-0.271769434,0.854052365,-0.449611366,0.893224299),
vec4(-0.244775921,0.311606824,-0.492898166,0.870087028),
vec4(-0.244355842,-0.552090824,-0.534997702,0.844853520),
vec4(-0.283291280,0.112162955,-0.575808167,0.817584813),
vec4(-0.224362880,-0.823741674,-0.615231693,0.788346350),
vec4(-0.210826442,0.610893846,-0.653172851,0.757208824),
vec4(-0.191608176,-0.297364026,-0.689540684,0.724246979),
vec4(-0.207833603,-0.124338157,-0.724247158,0.689540505),
vec4(-0.176593989,0.814833522,-0.757208824,0.653172851),
vec4(-0.158949688,0.293469012,-0.788346469,0.615231514),
vec4(-0.152046368,-0.648668587,-0.817584813,0.575808167),
vec4(-0.167782038,0.0643178672,-0.844853640,0.534997463),
vec4(-0.128430068,-0.907204390,-0.870087028,0.492898136),
vec4(-0.115809105,0.572147131,-0.893224299,0.449611366),
vec4(-0.103222348,-0.403248310,-0.914209783,0.405241221),
vec4(-0.112737618,-0.0319865458,-0.932992816,0.359895051),
vec4(-0.0796749964,0.955433667,-0.949528217,0.313681602),
vec4(-0.0672519580,0.453793734,-0.963776052,0.266712725),
vec4(-0.0551275201,-0.538435221,-0.975702167,0.219101071),
vec4(-0.0426490456,0.204346836,-0.985277653,0.170961812),
vec4(-0.0306719355,-0.790655255,-0.992479503,0.122410700),
vec4(-0.0184057076,0.708510995,-0.997290492,0.0735644475),
vec4(-0.00613544276,-0.291185349,-0.999698818,0.0245412104),
vec4(0.00613530306,-0.244297966,-0.999698818,-0.0245413855),
vec4(0.0184059385,0.755400777,-0.997290432,-0.0735646188),
vec4(0.0306059923,0.253786176,-0.992479503,-0.122410871),
vec4(0.0429276451,-0.743136168,-0.985277653,-0.170961991),
vec4(0.0701737553,0.00441496586,-0.975702107,-0.219101235),
vec4(0.0674433559,-0.992085159,-0.963776052,-0.266712904),
vec4(0.0794365108,0.499346048,-0.949528158,-0.313681781),
vec4(0.0915081054,-0.485832185,-0.932992756,-0.359895200),
vec4(0.101071075,-0.0861614645,-0.914209723,-0.405241400),
vec4(0.116242222,0.872919321,-0.893224180,-0.449611515),
vec4(0.126407236,0.359021723,-0.870086908,-0.492898285),
vec4(0.139908314,-0.603366435,-0.844853580,-0.534997642),
vec4(0.168981716,0.0979395211,-0.817584693,-0.575808346),
vec4(0.164669126,-0.853637457,-0.788346410,-0.615231633),
vec4(0.175589874,0.605686426,-0.757208705,-0.653172970),
vec4(0.181917489,-0.321471483,-0.724247038,-0.689540625),
vec4(0.219242185,-0.135647133,-0.689540565,-0.724247098),
vec4(0.212299466,0.790099680,-0.653172910,-0.757208765),
vec4(0.208243251,0.240495890,-0.615231574,-0.788346469),
vec4(0.234419063,-0.640313387,-0.575808048,-0.817584932),
vec4(0.315854102,0.0532567836,-0.534997344,-0.844853759),
vec4(0.260333687,-0.894772291,-0.492898196,-0.870086968),
vec4(0.265374005,0.502337217,-0.449611217,-0.893224359),
vec4(0.267429054,-0.339113116,-0.405241072,-0.914209843),
vec4(0.380209267,-0.0445682108,-0.359895110,-0.932992756),
vec4(0.307221651,0.891683638,-0.313681692,-0.949528217),
vec4(0.296788067,0.329054117,-0.266712576,-0.963776112),
vec4(0.317195147,-0.457708418,-0.219100907,-0.975702226),
vec4(0.419729054,0.148764044,-0.170961887,-0.985277653),
vec4(0.349995196,-0.727014899,-0.122410536,-0.992479563),
vec4(0.356363803,0.594497383,-0.0735642835,-0.997290492),
vec4(0.434345096,-0.231501341,-0.0245412868,-0.999698818),
vec4(0.480473697,-0.164373189,0.0245413091,-0.999698818),
vec4(0.392657876,0.681903303,0.0735647827,-0.997290432),
vec4(0.492657542,0.218807966,0.122411035,-0.992479503),
vec4(0.409054011,-0.584142148,0.170961916,-0.985277653),
vec4(0.569577277,0.0289491210,0.219101399,-0.975702107),
vec4(0.442882210,-0.855257273,0.266713053,-0.963775992),
vec4(0.459734946,0.387970626,0.313681692,-0.949528217),
vec4(0.513070345,-0.343044043,0.359895140,-0.932992756),
vec4(0.629031241,-0.0690753013,0.405241549,-0.914209664),
vec4(0.483215511,0.773316741,0.449611664,-0.893224120),
vec4(0.586818159,0.310843110,0.492898226,-0.870086968),
vec4(0.528679490,-0.427168757,0.534997761,-0.844853461),
vec4(0.683721542,0.126429096,0.575808465,-0.817584634),
vec4(0.517971814,-0.658907175,0.615231574,-0.788346410),
vec4(0.548397303,0.476606160,0.653172910,-0.757208765),
vec4(0.695181608,-0.259932309,0.689540744,-0.724246919),
vec4(0.748597383,-0.117820688,0.724247038,-0.689540625),
vec4(0.556980729,0.641256869,0.757208884,-0.653172791),
vec4(0.741829991,0.268901259,0.788346529,-0.615231454),
vec4(0.647817433,-0.477341115,0.817584991,-0.575807929),
vec4(0.816602290,0.0779312477,0.844853580,-0.534997642),
vec4(0.599919200,-0.671730816,0.870087087,-0.492898077),
vec4(0.724726558,0.447135508,0.893224418,-0.449611068),
vec4(0.810727239,-0.307791352,0.914209723,-0.405241370),
vec4(0.882583082,-0.0201240778,0.932992816,-0.359894961),
vec4(0.645550549,0.729843259,0.949528277,-0.313681543),
vec4(0.839177251,0.362342149,0.963776171,-0.266712397),
vec4(0.839526892,-0.399391353,0.975702107,-0.219101220),
vec4(0.928934336,0.175204813,0.985277653,-0.170961723),
vec4(0.774228692,-0.569184363,0.992479563,-0.122410372),
vec4(0.815476179,0.537282884,0.997290432,-0.0735645965),
vec4(0.968665719,-0.214761987,0.999698818,-0.0245411228)
);
`,dr=fr+`
void aovReflectance(OpenPbrPreparedBsdf prepared,bool uw,bool mL,out vec3 diffuse,out vec3 specular){
diffuse=vec3(0.0);specular=vec3(0.0);
vec3 view=prepared.viewLocal;
if(view.z<=1e-6){return;}
OpenPbrResolvedMaterial material=prepared.material;
vec2 alpha=vec2(material.alphaX,material.alphaY);
float ow=aE(view,alpha);
float kB=prepared.weights[OPENPBR_LOBE_DIFFUSE];
float gI=prepared.weights[OPENPBR_LOBE_METAL];
float specularWeight=prepared.weights[OPENPBR_LOBE_SPECULAR];
float er=1.0;
if(mL&&prepared.dielectricMsProbability>0.0){
er=max(bd(prepared.refractionEtaTOverEtaI,prepared.specularAlpha),1e-12);
}
vec3 cm=normalize(vec3(alpha,1.0)*view);
float us=min(cm.z,1.0);
float lI=1.0+us;
uint count=256u;
for(uint i=0u;i<uint(NO_UNROLL(256));i++){
uint pair=i/2u;
vec2 u=vec2((float(pair)+0.5)/float(count/2u),
fract(float(reverseBits(pair))*2.3283064365386963e-10+0.37));
vec4 proposal=ig[pair];

bool iR=prepared.specularAlpha<0.001;
vec3 light=vec3(proposal.xy,sqrt(max(0.0,1.0-dot(proposal.xy,proposal.xy))));
if(iR){light=aO(u);}
if((i&1u)!=0u){
float mi=(1.0-u.y)*lI;
float dN=sqrt(max(0.0,(mi+(1.0-us))*(u.y*lI)));
vec3 aa=normalize(vec3(alpha,1.0)*vec3(cm.xy+dN*proposal.zw,mi));
if(iR){aa=aC(view,alpha,u);}
light=reflect(-view,aa);
}

if(light.z<=0.0){continue;}
vec3 aa=normalize(view+light);
float specularPdf=ow*sampling_ggx_ndf(aa,alpha)/(4.0*view.z);
float pdf=0.5*(light.z*INVPI+specularPdf);

vec3 aA=openpbr_to_local(prepared.basis,openpbr_to_world(prepared.basis,light));
if(aA.z<=0.0){continue;}
float scale=abs(aA.z)/(pdf*float(count));
if(uw&&kB>0.0){
float compensation=prepared.diffuseSpecularEnergyCompensation*av(
prepared.specularEtaTOverEtaI,prepared.specularAlpha,abs(aA.z));
float unusedPdf=0.0;
diffuse+=kB*bE(material,prepared.diffuseColor,
view,aA,compensation,unusedPdf)*scale;
}
if(mL){
vec3 evaluatedHalf=normalize(view+aA);
float viewHalf=abs(dot(view,evaluatedHalf));
vec3 fresnel=vec3(0.0);
if(specularWeight>0.0){
vec3 dielectric=vec3(af(viewHalf,material.relativeIor));
if(material.thinWalled){dielectric=au(dielectric,material.transmissionWeight);}
fresnel+=specularWeight*material.specularColor*dielectric;
}
if(gI>0.0){
fresnel+=gI*material.specularWeight*openpbr_metal_fresnel(viewHalf,
material.baseWeight*material.baseColor,material.specularColor);
}
float vF=sampling_ggx_ndf(evaluatedHalf,alpha)*ow
*aE(aA,alpha)/(4.0*max(aA.z*view.z,1e-8));
vec3 reflection=fresnel*vF;
if(gI>0.0&&prepared.metalMsFactor>0.0){
float factor=min(prepared.metalMsFactor*aT(prepared.specularAlpha,aA.z),1.0/max(aA.z,1e-8));
reflection+=gI*prepared.metalMsScale*factor*INVPI;
}
if(prepared.dielectricMsProbability>0.0){
float sa=prepared.dielectricMsViewLoss*aZ(
prepared.refractionEtaTOverEtaI,prepared.specularAlpha,abs(aA.z))/er;
float factor=min(sa*prepared.dielectricMsReflectionRatio,1.0/abs(aA.z));
reflection+=prepared.dielectricMsReflectionScale*factor*INVPI;
}
specular+=reflection*scale;
}
}
return;
}
`,He=b`
#define PI 3.14159265359
#define TWOPI 6.28318530718
#define INVPI 0.31830988618
#define INVPI2 0.10132118364
#define EPS 0.0005
#define INF 1.0e999
#define INV4PI 0.07957747154594766

#define ROUGHNESS_MIN 0.001

float rayRoundoff(vec3 position,float distance){
vec3 p=abs(position);
return max(max(p.x,max(p.y,p.z)),abs(distance))*4.7683716e-7;
}

float surfaceRayRoundoff(vec3 position,vec3 aL){
return rayRoundoff(max(abs(position),abs(aL)),0.0);
}

vec3 offsetSurfaceRay(vec3 position,vec3 geometricNormal,vec3 direction,vec3 aL){
vec3 normal=dot(geometricNormal,direction)>=0.0?geometricNormal:-geometricNormal;
return position+normal*surfaceRayRoundoff(position,aL);
}

vec3 aq(vec3 position,vec3 direction,vec3 aL){
float rK=surfaceRayRoundoff(position,aL);
bool Aw=distance(aL,position)<=2.0*rK;
return position+(Aw?rK:-rK)*direction;
}

`;function jt(o={}){return Te({uniforms:{lightsTex:n.uniform("sampler2D"),iesProfileData:n.uniform("sampler2D"),iesProfileColumns:n.uniform("int",1),pixelSize:n.uniform("vec2"),jitter:n.uniform("vec2"),sampleCount:n.uniform("int"),envLightSelectionPmf:n.uniform("float",0)},defines:{STANDARD:0,UNLIT:ga,SHADOW_CATCHER:va,SPOT_LIGHT:ha},main:b`
const vec3 luminance=vec3(0.2126,0.7152,0.0722);
const int DV=8;

#define RAY_MAX_DISTANCE 9999.0

#define NO_UNROLL(X) (X + min(0, sampleCount))
#define NO_UNROLLU(X) (X + uint(min(0, sampleCount)))

struct Ray{
vec3 o;
vec3 d;
float tMax;
};

struct SurfaceInteraction{
bool hit;
vec3 position;
vec3 normal; 
#ifdef USE_COAT_NORMAL_FRAMES
vec3 coatNormal;
#endif
vec3 vertexNormal; 
vec3 shadowOffset; 

vec2 uv;
vec2 uv1;
vec3 vertexColor;

#ifdef USE_TANGENT
vec3 tangent;
#endif
vec3 directionTangent;
vec3 directionBitangent;
vec3 geometryTangent;
vec3 geometryBitangent;
vec3 faceNormal; 

bool isTransparency;

bool albedoSampled;

int triangleIndex;
int instanceIndex;
int materialIndex;
#ifdef AOV_TRACE
vec2 barycentrics;
#endif

int mediumType;
vec3 mediumExtinction;
vec3 mediumScattering;
float mediumAnisotropy;
};

struct OpenPbrResolvedMaterial{
int materialType;

float specularRoughness;${o.core0??""}
float baseMetalness;
vec3 baseColor;
float specularIor;
vec3 emission;
float transmissionWeight;
bool thinWalled;
float specularAnisotropy;
float alpha;

float transmissionDispersionScale;
float dispersionAbbeNumber;
float thinFilmThickness;
float thinFilmIor;
float thinFilmWeight;

int mediumType;
vec3 mediumExtinction;
vec3 mediumScattering;
float mediumAnisotropy;

float baseWeight;
float diffuseRoughness;
float specularWeight;
vec3 specularColor;
float subsurfaceWeight;
vec3 subsurfaceColor;
vec3 transmissionColor;
float fuzzWeight;
vec3 fuzzColor;
float fuzzRoughness;
float coatWeight;
vec3 coatColor;
float coatRoughness;
float coatAnisotropy;
vec2 anisotropyDirection;
int anisotropyDirectionEnabled;
float coatAnisotropyRotation;
vec3 directionTangent;
vec3 directionBitangent;
vec3 geometryTangent;
vec3 geometryBitangent;
#ifdef USE_COAT_NORMAL_FRAMES
vec3 coatNormal;
bool coatNormalEnabled;
vec3 geometricNormal;
#endif
float coatIor;
float coatDarkening;

float bevel;

float relativeIor;
bool inside;
float alphaX;
float alphaY;
};

struct Light{
vec3 position;
vec3 emission;
vec3 u;
vec3 v;
float radius;
float area;
float type;
int textureIndex;
float spread;
float selectionPmf;
float selectionCdf;
vec3 iesReference;
};

void initRay(inout Ray ray,vec3 origin,vec3 direction){
ray.o=origin;
ray.d=direction;
ray.tMax=RAY_MAX_DISTANCE;
}

ivec2 yf(int i,int lv){
ivec2 u;
u.y=i>>lv; 
u.x=i-(u.y<<lv); 
return u;
}

vec4 fetchData(sampler2D s,int i,int lv){
return texelFetch(s,yf(i,lv),0);
}

ivec4 fetchData(highp isampler2D s,int i,int lv){
return texelFetch(s,yf(i,lv),0);
}

struct Path{

bool scatteringMediumEntered;
Ray ray;
vec3 li;
float alpha;
vec3 beta;
bool fromEye;
bool abort;
float scatteringPdf;
bool scatteringIsDelta;
bool isNextRefraction;${o.core1??""}
};

struct LightSampleRec{
vec3 normal;
vec3 emission;
vec3 direction;
float dist;
float pdf;
bool isDelta;
int sourceType;
int sourceIndex;
};

Light fetchLight(int i){
int firstTexel=i*6;
vec4 positionAndPmf=texelFetch(
lightsTex,
ivec2(firstTexel,0),
0
);
vec4 emissionAndCdf=texelFetch(
lightsTex,
ivec2(firstTexel+1,0),
0
);
vec4 rL=texelFetch(
lightsTex,
ivec2(firstTexel+2,0),
0
);
vec4 oN=texelFetch(
lightsTex,
ivec2(firstTexel+3,0),
0
);
vec4 shape=texelFetch(
lightsTex,
ivec2(firstTexel+4,0),
0
);
return Light(
positionAndPmf.xyz,
emissionAndCdf.xyz,
rL.xyz,
oN.xyz,
shape.x,
shape.y,
shape.z,
int(oN.w),
rL.w,
positionAndPmf.w,
emissionAndCdf.w,
texelFetch(lightsTex,ivec2(firstTexel+5,0),0).xyz
);
}

float cT(int ew,int oq){
int jR=ew+oq/4;
vec4 packed=texelFetch(
iesProfileData,
ivec2(jR%iesProfileColumns,jR/iesProfileColumns),
0
);
return packed[oq%4];
}

float nE(int ew,vec2 uv){
if(ew<0)return 1.0;
vec2 pixel=fract(uv)*128.0-0.5;
ivec2 p0=ivec2(floor(pixel));
vec2 f=fract(pixel);
int xa=p0.x<0?127:p0.x;
int xb=p0.x>=127?0:p0.x+1;
int ya=p0.y<0?127:p0.y;
int yb=p0.y>=127?0:p0.y+1;
float a=cT(ew,ya*128+xa);
float b=cT(ew,ya*128+xb);
float c=cT(ew,yb*128+xa);
float d=cT(ew,yb*128+xb);
return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
}

float evaluateSpotEmissionMultiplier(Light light,vec3 ec){
vec3 axis=normalize(light.u);
float cI=dot(axis,ec);
float AW=light.v.y>light.v.x+1e-6
?smoothstep(light.v.x,light.v.y,cI)
:step(light.v.x,cI);
if(AW<=0.0||light.textureIndex<0)return AW;
vec3 wS=light.iesReference;
vec3 zI=cross(axis,wS);
float vertical=acos(clamp(cI,-1.0,1.0));
float horizontal=atan(dot(ec,zI),dot(ec,wS));
return AW*nE(light.textureIndex,vec2(vertical/PI,horizontal/TWOPI+0.5));
}
`})}const ce=jt();function qt(o={}){return Te({uniforms:{materialBuffer:n.uniform("sampler2D"),materialBufferColumns:n.uniform("int",1),mapInfo:n.arrayUniform("vec4","NUM_MAPS"),mapTransform:n.arrayUniform("vec4","NUM_MAPS"),mapUvChannel:n.arrayUniform("float","NUM_MAPS"),mapColorLinear:n.arrayUniform("float","NUM_MAPS"),mapWrap:n.arrayUniform("vec2","NUM_MAPS"),map:n.uniform("sampler2DArray")},defines:{NUM_MATERIALS:1},main:b`
${_a()}
#ifdef HAS_GLTF_ANISOTROPY
vec2 ea(float roughness,float strength){
if(strength==0.0){return vec2(roughness,0.0);}
float u=roughness*roughness;
float a=u+(1.0-u)*strength*strength;
if(a==0.0){return vec2(0.0);}
return vec2(pow((a*a+u*u)*0.5,0.25),clamp(1.0-u/a,0.0,1.0));
}

#endif

vec3 pd(vec3 c){
return mix(pow(c*0.9478672986+0.0521327014,vec3(2.4)),c*0.0773993808,vec3(lessThan(c,vec3(0.04045))));
}
vec4 fetchMatData(int i){
return fetchData(materialBuffer,i,materialBufferColumns);
}

float oo(float alpha,int alphaMode,float alphaCutoff){
if(alphaMode== ${_t.opaque}){
return 1.0;
}
if(alphaMode== ${_t.mask}){
return alpha>=alphaCutoff?1.0:0.0;
}
return alpha;
}

float BT(int idx){
return fetchMatData(idx*MAT_DATA_SIZE+MAT_ROW_COLOR).w;
}

vec2 ae(int val){
return vec2(float(val>>8),float(val&0xff)/255.0);
}

#ifdef NUM_MAPS
vec3 decodeMapColor(int index,vec3 c){
if(int(round(mapColorLinear[index]))%2==1){return c;}
return pd(c);
}
bool iY(int index){
#ifdef NUM_UDIM_MAPS
return mapColorLinear[index]>1.5;
#else
return false;
#endif
}

vec2 getMapSize(int index){
return mapInfo[index].xy;
}

float getMapLayer(int index){
return floor(mapInfo[index].z);
}

vec2 getMapOffset(int index){
return vec2(fract(mapInfo[index].z),mapInfo[index].w);
}

float gR(float value,float mode){
if(mode<0.5)return fract(value);
if(mode<1.5)return clamp(value,0.0,1.0);
return 1.0-abs(1.0-(value-2.0*floor(value*0.5)));
}

vec2 wrappedMapUv(int index,vec2 uv){
vec4 transform=mapTransform[index];
vec2 value=uv*transform.xy+transform.zw;
if(iY(index))return value/10.0;
return vec2(gR(value.x,mapWrap[index].x),gR(value.y,mapWrap[index].y));
}

vec2 getMapUV(int index,vec2 uv){
vec2 iu=wrappedMapUv(index,uv);
vec2 hS=1.0/vec2(textureSize(map,0).xy);
vec2 eA=getMapOffset(index);
vec2 iw=getMapSize(index)+hS;
if(iY(index)){
vec2 fM=0.5*hS/iw;
vec2 cell=floor(iu*10.0);
iu=(cell+clamp(fract(iu*10.0),fM*10.0,1.0-fM*10.0))/10.0;
}
vec2 sK=eA-0.5*hS;
vec2 oC=eA+iw-hS;
return clamp(
sK+iu*iw,
eA,
oC
);
}

vec2 getMapUvSet(int index,vec2 uv,vec2 uv1){
return mapUvChannel[index]>0.5?uv1:uv;
}

vec4 fD(int index,ivec2 coordinate,ivec2 size,ivec2 origin,vec2 modes){
ivec2 p=clamp(coordinate,ivec2(0),size-1);
if(modes.x<0.5)p.x=((coordinate.x%size.x)+size.x)%size.x;
if(modes.y<0.5)p.y=((coordinate.y%size.y)+size.y)%size.y;
return texelFetch(map,ivec3(origin+p,int(getMapLayer(index))),0);
}

vec4 sampleMap(int index,vec2 uv){
vec2 transformed=uv*mapTransform[index].xy+mapTransform[index].zw;
if(iY(index)&&(transformed.x<0.0||transformed.y<0.0||transformed.x>=10.0||transformed.y>=10.0))return vec4(0.0);
ivec2 size=ivec2(round(getMapSize(index)*vec2(textureSize(map,0).xy)+1.0));
vec2 texel=wrappedMapUv(index,uv)*vec2(size)-0.5;
vec2 modes=mapWrap[index];
if(!iY(index)&&((size.x>1&&modes.x<0.5&&(texel.x<0.0||texel.x>float(size.x-1)))||
(size.y>1&&modes.y<0.5&&(texel.y<0.0||texel.y>float(size.y-1))))){
ivec2 base=ivec2(floor(texel));
vec2 weight=fract(texel);
ivec2 origin=ivec2(round(getMapOffset(index)*vec2(textureSize(map,0).xy)-0.5));
return mix(
mix(fD(index,base,size,origin,modes),fD(index,base+ivec2(1,0),size,origin,modes),weight.x),
mix(fD(index,base+ivec2(0,1),size,origin,modes),fD(index,base+ivec2(1,1),size,origin,modes),weight.x),weight.y);
}
return texture(map,vec3(getMapUV(index,uv),getMapLayer(index)));
}
#endif

vec2 aN(float roughness,float anisotropy){
float alpha=roughness*roughness;
float tC=ROUGHNESS_MIN*ROUGHNESS_MIN;
if(anisotropy==0.0){return vec2(max(tC,alpha));}
float dz=1.0-anisotropy;
float ys=alpha*sqrt(2.0/(1.0+dz*dz));
return max(vec2(tC),vec2(ys,dz*ys));
}

vec4 fetchIns(int i);
vec3 nk(int instanceIndex){
if(instanceIndex<0)return vec3(1.0);
return fetchIns(instanceIndex* ${P+""} +9).rgb;
}

void getMaterial(
inout OpenPbrResolvedMaterial mat,
int materialIndex,
vec2 uv,
vec2 uv1,
int instanceIndex,
vec3 vertexColor
){
int i=materialIndex*MAT_DATA_SIZE;
vec4 sY=fetchMatData(i+MAT_ROW_COLOR);
vec4 roughnessAndNormal=fetchMatData(i+MAT_ROW_ROUGHNESS_NORMAL);
vec4 hq=fetchMatData(i+MAT_ROW_METALLIC_MAPS);
vec4 jf=fetchMatData(i+MAT_ROW_EMISSION);
vec4 hY=fetchMatData(i+MAT_ROW_IOR_TRANSMISSION);
vec4 misc=fetchMatData(i+MAT_ROW_MISC);
vec4 rn=fetchMatData(i+MAT_ROW_ALPHA_FILM);
vec4 oT=fetchMatData(i+MAT_ROW_BASE_CONTROLS);
vec4 tk=fetchMatData(i+MAT_ROW_SPECULAR_FUZZ);
vec4 subsurface=fetchMatData(i+MAT_ROW_SUBSURFACE);
vec4 Ff=fetchMatData(i+MAT_ROW_FUZZ);
vec4 coat=fetchMatData(i+MAT_ROW_COAT);
vec4 oV=fetchMatData(i+MAT_ROW_COAT_CONTROLS);
vec4 qA=fetchMatData(i+MAT_ROW_FILM_DISPERSION);
vec4 rk=fetchMatData(i+MAT_ROW_STANDALONE_MAPS);
int mapAlphaUsage=int(misc.a);

mat.baseColor=sY.rgb;
mat.materialType=int(sY.w);
mat.specularRoughness=roughnessAndNormal.x;
mat.baseMetalness=hq.x;
mat.specularAnisotropy=clamp(hq.y,0.0,1.0);
mat.emission=jf.rgb;
mat.inside=false;
mat.specularIor=hY.x;
mat.transmissionWeight=hY.y;
#ifdef HAS_MEDIUM
mat.mediumType=int(hY.z);
#else
mat.mediumType=0;
#endif
mat.thinWalled=hY.w>0.5;
mat.bevel=misc.r;
mat.transmissionDispersionScale=misc.g;
mat.dispersionAbbeNumber=max(qA.y,1e-6);
mat.thinFilmThickness=misc.b;
mat.thinFilmIor=rn.b;
mat.thinFilmWeight=clamp(qA.x,0.0,1.0);

mat.thinFilmThickness*=1000.0;
mat.baseWeight=clamp(oT.x,0.0,1.0);
mat.diffuseRoughness=clamp(oT.y,0.0,1.0);
mat.specularWeight=max(0.0,oT.z);
mat.subsurfaceWeight=clamp(oT.w,0.0,1.0);
mat.specularColor=max(tk.rgb,vec3(0.0));
mat.fuzzWeight=clamp(tk.w,0.0,1.0);
mat.subsurfaceColor=max(subsurface.rgb,vec3(0.0));
mat.transmissionColor=max(fetchMatData(i+MAT_ROW_TRANSMISSION_COLOR).rgb,vec3(0.0));
mat.fuzzColor=max(Ff.rgb,vec3(0.0));
mat.fuzzRoughness=clamp(Ff.w,0.0,1.0);
mat.coatColor=max(coat.rgb,vec3(0.0));
mat.coatWeight=clamp(coat.w,0.0,1.0);
mat.coatRoughness=clamp(oV.x,ROUGHNESS_MIN,1.0);
mat.coatAnisotropy=clamp(oV.y,0.0,1.0);
mat.coatIor=max(oV.z,1.0);
mat.coatDarkening=clamp(oV.w,0.0,1.0);

#ifdef HAS_MEDIUM
mat.mediumExtinction=max(fetchMatData(i+MAT_ROW_MEDIUM_EXTINCTION).rgb,vec3(0.0));
mat.mediumAnisotropy=clamp(fetchMatData(i+MAT_ROW_MEDIUM_EXTINCTION).a,-1.0,1.0);
mat.mediumScattering=max(fetchMatData(i+MAT_ROW_MEDIUM_SCATTERING).rgb,vec3(0.0));
mat.mediumType=max(max(mat.mediumExtinction.x,mat.mediumExtinction.y),mat.mediumExtinction.z)>0.0?1:0;
#endif

#ifdef HAS_ALPHA
mat.alpha=rn.r;
#else
mat.alpha=1.0;
#endif

#ifdef NUM_DIFFUSE_MAPS
int diffuseMapIndex=int(hq.z);
if(diffuseMapIndex>=0){
vec4 diffuse=sampleMap(
diffuseMapIndex,getMapUvSet(diffuseMapIndex,uv,uv1)
);

mat.baseColor*=decodeMapColor(diffuseMapIndex,diffuse.rgb);

if(mapAlphaUsage== ${ot.transmission+""}){
mat.transmissionWeight=1.0-diffuse.a;
}
else if(mapAlphaUsage== ${ot.alpha+""}){
mat.alpha*=diffuse.a;
}
}
#endif

${V("alphaMap","glsl")}

mat.alpha=oo(
mat.alpha,int(fetchMatData(i+MAT_ROW_ALPHA).w),rk.w
);

${V("transmissionMap","glsl")}

#ifdef NUM_METALLIC_ROUGHNESS_MAPS
int metallicRoughnessMapIndex=int(hq.w);
if(metallicRoughnessMapIndex>=0){
vec4 gJ=sampleMap(
metallicRoughnessMapIndex,
getMapUvSet(metallicRoughnessMapIndex,uv,uv1)
);
mat.baseMetalness*=gJ.b;
mat.specularRoughness*=gJ.g;
}
#endif

${V("roughnessMap","glsl")}

${V("metalnessMap","glsl")}

#ifdef NUM_EMISSIVE_MAPS
int emissiveMapIndex=int(jf.w);
if(emissiveMapIndex>=0){
vec3 emissive=sampleMap(
emissiveMapIndex,getMapUvSet(emissiveMapIndex,uv,uv1)
).rgb;
mat.emission*=decodeMapColor(emissiveMapIndex,emissive);
}
#endif

#ifdef NUM_COAT_WEIGHT_MAPS
int jt=int(fetchMatData(i+MAT_ROW_LAYER_MAPS).x);
if(jt>=0&&mat.materialType==0){
float vq=clamp(coat.w,0.0,1.0)*sampleMap(
jt,getMapUvSet(jt,uv,uv1)
).r;
mat.emission*=mix(vec3(1.0),sqrt(max(coat.rgb,vec3(0.0))),vq);
}
#endif

${xa("glsl")}

${V("coatWeightMap","glsl")}
#ifdef USE_COAT_NORMAL_FRAMES

mat.coatNormalEnabled=mat.coatWeight>0.0&&(roughnessAndNormal.y>=0.0||fetchMatData(i+MAT_ROW_LAYER_MAPS).z>=0.0);
#endif

${V("coatRoughnessMap","glsl")}

${V("fuzzColorMap","glsl")}

${V("fuzzRoughnessMap","glsl")}

${V("specularWeightMap","glsl")}

${V("specularColorMap","glsl")}

vec4 nM=fetchMatData(i+MAT_ROW_DIRECTION_NORMAL);
mat.anisotropyDirection=vec2(1.0,0.0);
mat.anisotropyDirectionEnabled=nM.y!=0.0?1:0;
#ifdef USE_MATERIALX_NORMAL_MAPS
if(fract(roughnessAndNormal.y)>0.25)mat.anisotropyDirectionEnabled|=2;
#endif
mat.coatAnisotropyRotation=fetchMatData(i+MAT_ROW_FILM_TEXTURE).x;
#ifdef NUM_ANISOTROPY_MAPS
if(nM.x>=0.0){
int index=int(nM.x);
vec4 texel=sampleMap(index,getMapUvSet(index,uv,uv1));
mat.specularAnisotropy*=texel.b;
vec2 direction=texel.rg*2.0-1.0;
if(dot(direction,direction)>1e-4)mat.anisotropyDirection=normalize(direction);
mat.anisotropyDirectionEnabled|=1;
}
#endif
#ifdef HAS_GLTF_ANISOTROPY
if(fetchMatData(i+MAT_ROW_FILM_TEXTURE).y>0.5&&mat.specularAnisotropy>0.0){
vec2 tY=ea(clamp(mat.specularRoughness,0.0,1.0),mat.specularAnisotropy);
mat.specularRoughness=tY.x;
mat.specularAnisotropy=tY.y;
}
#endif
if((mat.anisotropyDirectionEnabled&1)!=0){
float theta=nM.y;
vec2 d=mat.anisotropyDirection;
mat.anisotropyDirection=vec2(cos(theta)*d.x-sin(theta)*d.y,sin(theta)*d.x+cos(theta)*d.y);
}

if(mat.coatWeight>0.0&&mat.coatRoughness>0.0){
float jn=mat.specularRoughness*mat.specularRoughness;
float jp=mat.coatRoughness*mat.coatRoughness;
mat.specularRoughness=mix(mat.specularRoughness,
pow(min(1.0,jn*jn+2.0*jp*jp),0.25),mat.coatWeight);
}
vec3 color=nk(instanceIndex)*vertexColor;
mat.baseColor*=color;
if(mat.materialType==UNLIT)mat.emission*=color;

${o.material0??""}  mat.specularRoughness=clamp(mat.specularRoughness,ROUGHNESS_MIN,1.0);
mat.baseMetalness=clamp(mat.baseMetalness,0.0,1.0);
vec2 specularAlpha=aN(mat.specularRoughness,mat.specularAnisotropy);
mat.alphaX=specularAlpha.x;
mat.alphaY=specularAlpha.y;
}

#if defined(NUM_NORMAL_MAPS)
vec3 sd(int materialIndex,vec2 uv,vec3 normal,vec3 dp1,vec3 dp2,vec2 rX,vec2 rY){
int i=materialIndex*MAT_DATA_SIZE;
vec4 roughnessAndNormal=fetchMatData(i+MAT_ROW_ROUGHNESS_NORMAL);
int normalMapIndex=int(roughnessAndNormal.y);
if(normalMapIndex>=0
#ifdef USE_MATERIALX_NORMAL_MAPS
&&fract(roughnessAndNormal.y)<0.25
#endif
){

vec3 wf=cross(dp2,normal);
vec3 wd=cross(normal,dp1);
vec3 dpdu=wf*rX.x+wd*rY.x;
vec3 yI=wf*rX.y+wd*rY.y;
float eu=max(dot(dpdu,dpdu),dot(yI,yI));
if(eu>1e-12){
float yU=inversesqrt(eu);
dpdu*=yU;
yI*=yU;
}
else{

vec3 qZ=abs(normal.z)<0.999
?vec3(0.0,0.0,1.0)
:vec3(0.0,1.0,0.0);
dpdu=normalize(cross(qZ,normal));
yI=cross(normal,dpdu);
}

vec3 n=2.0*sampleMap(normalMapIndex,uv).rgb-1.0;
n.xy*=roughnessAndNormal.zw;
n=normalize(n);

mat3 tbn=mat3(dpdu,yI,normal);

return normalize(tbn*n);
}else{
return normal;
}
}
#endif

#ifdef USE_MATERIALX_NORMAL_MAPS
void materialx_normal(inout SurfaceInteraction si){
vec4 m=fetchMatData(si.materialIndex*MAT_DATA_SIZE+MAT_ROW_ROUGHNESS_NORMAL);
if(fract(m.y)<0.25)return;
int index=int(m.y);
vec3 value=sampleMap(index,getMapUvSet(index,si.uv,si.uv1)).rgb;
vec3 d=value*2.0-1.0;
if(dot(value,value)==0.0)d=vec3(0.0,0.0,1.0);
si.normal=normalize(normalize(si.geometryTangent)*d.x*m.z+normalize(si.geometryBitangent)*d.y*m.w+si.vertexNormal*d.z);
}
#endif

`})}const fe=qt();function Qe(o,e="",t="RAY_MAX_DISTANCE",a=!0,i="resolveCoincident"){const r=b`
ivec3 vertexOffset=ivec3(floatBitsToInt(fetchIns(insIdx* ${P}).y));
for(int k=0;k<primitiveCount;k++){
int triangleIndex=primitiveOffset+k;
${e}
vec4 r3=fetchBVH(triangleIndex);
ivec3 index=floatBitsToInt(r3.xyz)+vertexOffset;
fP tri=fP(
fetchData(positionBuffer,index.x,vertexColumns).xyz,
fetchData(positionBuffer,index.y,vertexColumns).xyz,
fetchData(positionBuffer,index.z,vertexColumns).xyz
);
eY hit=gH(o,d,tri,eo,hp,tMax);

if(hit.t>0.0&&hit.t<=tMax){
vec3 e1=tri.p1-tri.p0;
vec3 e2=tri.p2-tri.p0;
vec3 faceNormal=normalize(cross(e1,e2));
int ji=int(ae(
floatBitsToInt(fetchIns(insIdx* ${P}).z)
).x);
bool ko=fetchMatData(
ji*MAT_DATA_SIZE+MAT_ROW_ALPHA
).z>0.5;

if(!doubleSided&&!ko&&dot(faceNormal,d)>0.0){
continue;
}

${a?b`
if(hit.t>tMax)continue;
if(eP==0){
if(og&&hit.t>=nearest){
Cm= ${i};
continue;
}
Cm= ${i} &&og&&nearest<=hit.t+rayRoundoff(ray.o,hit.t);
nearest=hit.t;
tMax= ${i} ?min(fm,nearest+rayRoundoff(ray.o,nearest)):nearest;
}else{
if(hit.t<nearest){
nearest=hit.t;
tMax=min(fm,nearest+rayRoundoff(ray.o,nearest));
}
if(hit.t>um)continue;
uint Dn=hashedCounter;
int material=ou(ji,index,hit.barycentric);
hashedCounter=Dn;
bool catcher=int(BT(material))==SHADOW_CATCHER;
if(og&&!kk(catcher,node.z,triangleIndex,gr,dS,fu))continue;
gr=catcher;
dS=node.z;
fu=triangleIndex;
}
ao=insIdx;
`:""}
${o}
}
}
`;return b`
ivec3 stack[STACK_SIZE];
float tMax= ${t};

bool og=false;
vec3 iX;
vec3 hitBarycentric;
ivec3 fT;

fP lf;
${a?b`
float fm=tMax;
float um=fm;
bool Cm=false;
int ao=-1;
bool gr=false;
int dS=-1;
int fu=-1;
for(int eP=0;eP<2;eP++){
float nearest=fm;
tMax=fm;
og=false;
`:""}
int top=-1;
int zp=-1;
vec3 o=ray.o;
vec3 d=ray.d;

top=0;
stack[0]=ivec3(0,-1,-1);

int Fi=0;
while(top>=0&&Fi<5000){
Fi++;
ivec3 node=stack[top--];

int insIdx=node.y;

if(insIdx!=zp){
if(insIdx<0){
o=ray.o;
d=ray.d;
}
else{
mat4 w2l=mat4(
fetchIns(insIdx* ${P} +1),
fetchIns(insIdx* ${P} +2),
fetchIns(insIdx* ${P} +3),
fetchIns(insIdx* ${P} +4)
);
o=(w2l*vec4(ray.o,1.0)).xyz;
d=(w2l*vec4(ray.d,0.0)).xyz;
}
eo=maxDimension(abs(d));
hp=pP(d,eo);
zp=insIdx;
}

int bufferOff=insIdx<0?0:blasOffset;
uint gE=insIdx<0?0u:floatBitsToUint(fetchIns(insIdx* ${P}).x);
int hT=int(gE>>30u);
int fH=int(gE&0x3fffffffu);
int primitiveCount=0;
int primitiveOffset=0;

if(hT==3){
uint jC=uint(node.x);
if((jC&0x80000000u)!=0u){
primitiveCount=int((jC>>23u)&0xffu);
primitiveOffset=bufferOff+fH+int(jC&0x007fffffu);
}
else{
int i=node.x+bufferOff;
vec4 lw=fetchBVH(i);
vec4 gz=fetchBVH(i+1);
vec4 qu=fetchBVH(i+2);
vec4 qv=fetchBVH(i+3);
vec4 qw=fetchBVH(i+4);
uint header=floatBitsToUint(lw.w);
int xf=int(header<<24u)>>24;
int xg=int((header>>8u)<<24u)>>24;
int xh=int((header>>16u)<<24u)>>24;
vec3 jg=vec3(
uintBitsToFloat(uint(xf+127)<<23u),
uintBitsToFloat(uint(xg+127)<<23u),
uintBitsToFloat(uint(xh+127)<<23u)
);
uint childBase=floatBitsToUint(gz.x);
uint sQ=floatBitsToUint(gz.y);
uint internalMask=header>>24u;
uint Cf=(d.x<0.0?4u:0u)|
(d.y<0.0?2u:0u)|
(d.z<0.0?1u:0u);
uint hL[12]=uint[12](
floatBitsToUint(qu.x),floatBitsToUint(qu.y),
floatBitsToUint(qu.z),floatBitsToUint(qu.w),
floatBitsToUint(qv.x),floatBitsToUint(qv.y),
floatBitsToUint(qv.z),floatBitsToUint(qv.w),
floatBitsToUint(qw.x),floatBitsToUint(qw.y),
floatBitsToUint(qw.z),floatBitsToUint(qw.w)
);

for(int order=7;order>=0;order--){
uint slot=uint(order)^Cf;
uint zd=slot>=4u
?floatBitsToUint(gz.w)
:floatBitsToUint(gz.z);
uint meta=(zd>>((slot&3u)*8u))&0xffu;
if(meta==0u)continue;
uint pi=(slot&3u)*8u;
uint nJ=slot>>2u;
vec3 AD=vec3(
float((hL[nJ]>>pi)&0xffu),
float((hL[2u+nJ]>>pi)&0xffu),
float((hL[4u+nJ]>>pi)&0xffu)
);
vec3 AC=vec3(
float((hL[6u+nJ]>>pi)&0xffu),
float((hL[8u+nJ]>>pi)&0xffu),
float((hL[10u+nJ]>>pi)&0xffu)
);
vec3 Dx=lw.xyz+AD*jg;
vec3 Dw=lw.xyz+AC*jg;
if(bV(o,d,Dx,Dw,tMax)<=0.0)continue;
uint lB=meta&0x1fu;
if(lB>=24u){
uint qX=internalMask&((1u<<slot)-1u);
uint zJ=childBase+wb(qX);
stack[++top]=ivec3(
fH+int(zJ*5u),insIdx,node.z
);
}
else{
uint triangleCount=wb(meta>>5u);
uint xv=sQ+lB;
uint DK=0x80000000u|
(triangleCount<<23u)|
(xv&0x007fffffu);
stack[++top]=ivec3(int(DK),insIdx,node.z);
}
}
}
}
else if(hT==2){
int i=node.x+bufferOff;
vec4 DC=fetchBVH(i);
vec4 DD=fetchBVH(i+1);
vec4 DE=fetchBVH(i+2);
vec4 DF=fetchBVH(i+3);
primitiveCount=int(floatBitsToUint(DE.w));
if(primitiveCount>0){
primitiveOffset=bufferOff+fH+int(floatBitsToUint(DF.w));
}
else{
int left=fH+int(floatBitsToUint(DC.w)*4u);
int right=fH+int(floatBitsToUint(DD.w)*4u);
float d0=bV(o,d,DC.xyz,DD.xyz,tMax);
float d1=bV(o,d,DE.xyz,DF.xyz,tMax);
if(d0>d1){
if(d0>0.0)stack[++top]=ivec3(left,insIdx,node.z);
if(d1>0.0)stack[++top]=ivec3(right,insIdx,node.z);
}
else{
if(d1>0.0)stack[++top]=ivec3(right,insIdx,node.z);
if(d0>0.0)stack[++top]=ivec3(left,insIdx,node.z);
}
}
}
else if(hT==1){
uint jC=uint(node.x);
if((jC&0x80000000u)!=0u){
primitiveCount=int((jC>>23u)&0xffu);
primitiveOffset=bufferOff+fH+int(jC&0x007fffffu);
}
else{
int i=node.x+bufferOff;
vec4 BJ=fetchBVH(i);
vec4 wR=fetchBVH(i+1);
vec4 uA=fetchBVH(i+2);
vec4 rP=fetchBVH(i+3);
vec3 nodeMin=BJ.xyz;
vec3 eC=vec3(BJ.w,wR.x,wR.y);
uint pq[4]=uint[4](
floatBitsToUint(wR.z),floatBitsToUint(wR.w),
floatBitsToUint(uA.x),floatBitsToUint(uA.y)
);
vec4 CU=fN(floatBitsToUint(uA.z));
vec4 CV=fN(floatBitsToUint(uA.w));
vec4 CW=fN(floatBitsToUint(rP.x));
vec4 CR=fN(floatBitsToUint(rP.y));
vec4 CS=fN(floatBitsToUint(rP.z));
vec4 CT=fN(floatBitsToUint(rP.w));
vec3 invD=traversalInverse(d);
vec3 padding=fL(invD,o);
vec4 tx0=(nodeMin.x+CU*eC.x-o.x)*invD.x;
vec4 tx1=(nodeMin.x+CR*eC.x-o.x)*invD.x;
vec4 ty0=(nodeMin.y+CV*eC.y-o.y)*invD.y;
vec4 ty1=(nodeMin.y+CS*eC.y-o.y)*invD.y;
vec4 tz0=(nodeMin.z+CW*eC.z-o.z)*invD.z;
vec4 tz1=(nodeMin.z+CT*eC.z-o.z)*invD.z;
vec4 qj=max(max((min(tx0,tx1)-vec4(padding.x)),(min(ty0,ty1)-vec4(padding.y))),(min(tz0,tz1)-vec4(padding.z)));
vec4 xE=min(min((max(tx0,tx1)+vec4(padding.x)),(max(ty0,ty1)+vec4(padding.y))),(max(tz0,tz1)+vec4(padding.z)));
vec4 distance=mix(xE,qj,greaterThan(qj,vec4(0.0)));
distance=mix(distance,vec4(-1.0),greaterThan(qj,min(xE,vec4(tMax))));
float fQ[4]=float[4](distance.x,distance.y,distance.z,distance.w);

for(int order=0;order<4;order++){
float ey=-1.0;
int eI=-1;
for(int child=0;child<4;child++){
if(pq[child]!=0u&&fQ[child]>ey){
ey=fQ[child];
eI=child;
}
}
if(eI>=0&&ey>0.0){
uint rp=pq[eI];
int lJ=int(rp);
if((rp&0x80000000u)==0u){
lJ+=fH;
}
stack[++top]=ivec3(lJ,insIdx,node.z);
fQ[eI]=-1.0;
}
}
}
}
else{
int i=node.x+bufferOff;
vec4 r1=fetchBVH(i);
int bl=floatBitsToInt(r1.w);

if(bl>=0){
int left=node.x+2;
int right=bl+fH;

float d0=bV(o,d,fetchBVH(left+bufferOff).xyz,fetchBVH(left+1+bufferOff).xyz,tMax);
float d1=bV(o,d,fetchBVH(right+bufferOff).xyz,fetchBVH(right+1+bufferOff).xyz,tMax);
if(d0>d1){
if(d0>0.0){
stack[++top]=ivec3(left,insIdx,node.z);
}
if(d1>0.0){
stack[++top]=ivec3(right,insIdx,node.z);
}
}
else{
if(d1>0.0){
stack[++top]=ivec3(right,insIdx,node.z);
}
if(d0>0.0){
stack[++top]=ivec3(left,insIdx,node.z);
}
}
}
else{
if(insIdx<0){
for(int k=0;k<-bl;k++){
vec4 r3=fetchBVH(i+2+k);
int box=floatBitsToInt(r3.w);
if(bV(ray.o,ray.d,fetchBVH(box).xyz,fetchBVH(box+1).xyz,tMax)>0.0){
stack[++top]=floatBitsToInt(r3.yxz);
}
}
}
else{
primitiveCount=-bl;
primitiveOffset=i+2;
}
}
}
if(primitiveCount>0){
${r}
}
}
${a?b`
if(!Cm||eP==1)break;
um=tMax;
}
`:""}
`}const te=Te({defines:{VERTEX_ATTRIBUTE_STRIDE:2},uniforms:{positionBuffer:n.uniform("sampler2D"),vertexAttributes:n.uniform("sampler2D"),bvhBuffer:n.uniform("sampler2D"),bvhColumns:n.uniform("int",1),vertexColumns:n.uniform("int",1),vertexAttributeColumns:n.uniform("int",1),instancesOffset:n.uniform("int",0),blasOffset:n.uniform("int"),isEmptyScene:n.uniform("bool")},main:b`
struct fP{
vec3 p0;
vec3 p1;
vec3 p2;
};
#ifdef NUM_LIGHTS
float iJ(float rad,vec3 pos,Ray r){
vec3 op=pos-r.o;
float eps=0.001;
float b=dot(op,r.d);
float det=b*b-dot(op,op)+rad*rad;
if(det<0.0)
return INF;

det=sqrt(det);
float t1=b-det;
if(t1>eps)
return t1;

float t2=b+det;
if(t2>eps)
return t2;

return INF;
}

float qS(vec3 pos,vec3 u,vec3 v,vec3 n,Ray r){
float dt=dot(r.d,n);
float t=(dot(n,pos)-dot(n,r.o))/dt;

if(t>EPS){
vec3 p=r.o+r.d*t;
vec3 vi=p-pos;
float a1=dot(u/dot(u,u),vi);
if(a1>=0.0&&a1<=1.0){
float a2=dot(v/dot(v,v),vi);
if(a2>=0.0&&a2<=1.0){
return t;
}
}
}

return INF;
}

float sphereSolidAnglePdf(vec3 origin,vec3 center,float radius){
float am=distance(origin,center);
if(am<=radius)return INV4PI;
float sinThetaMaxSquared=min(1.0,radius*radius/(am*am));
float cosThetaMax=sqrt(max(0.0,1.0-sinThetaMaxSquared));

float oneMinusCosThetaMax=sinThetaMaxSquared/(1.0+cosThetaMax);
return 1.0/max(TWOPI*oneMinusCosThetaMax,1e-8);
}

float jz(Ray r,Light light,out LightSampleRec lightSample){

float d=INF;
vec3 u=light.u;
vec3 v=light.v;
int type=int(light.type);

#ifdef HAS_RECT_LIGHTS
if(type==RECT_LIGHT){

vec3 pos=light.position-u*0.5-v*0.5;
vec3 normal=normalize(cross(u,v));
if(dot(normal,r.d)>0.) 
return INF;

d=qS(pos,u,v,normal,r);
if(d<0.){
d=INF;
}
else{
float cI=dot(-r.d,normal);
float spread=light.spread;
if(cI>=cos(spread*PI/2.0)){
lightSample.pdf=(d*d)/(light.area*cI);
lightSample.emission=light.emission;
}
}
}
#endif
#ifdef HAS_DISK_LIGHTS
if(type==5){vec3 normal=normalize(cross(u,v));if(dot(normal,r.d)>=0.0)return INF;
d=dot(light.position-r.o,normal)/dot(normal,r.d);vec3 hit=r.o+r.d*d-light.position;float radius=max(length(u),1e-8);
if(d<=EPS||dot(hit,hit)>radius*radius)return INF;float cosine=dot(-r.d,normal);
lightSample.direction=r.d;lightSample.normal=normal;lightSample.dist=d;lightSample.pdf=d*d/max(light.area*cosine,1e-8);lightSample.emission=light.emission;}
#endif
#ifdef HAS_CYLINDER_LIGHTS
if(type==6){vec3 axis=normalize(u),oc=r.o-light.position,rd=r.d-axis*dot(r.d,axis),od=oc-axis*dot(oc,axis);
float a=dot(rd,rd),b=dot(od,rd),c=dot(od,od)-light.radius*light.radius,disc=b*b-a*c;if(a<=1e-12||disc<0.0)return INF;
float root=sqrt(disc),near=(-b-root)/a,far=(-b+root)/a;d=near>EPS?near:far;float AR=dot(oc+r.d*d,axis);
if(d<=EPS||abs(AR)>.5*length(u))return INF;vec3 hit=r.o+r.d*d,normal=normalize(hit-light.position-axis*AR);float cosine=dot(-r.d,normal);
if(cosine<=0.0)return INF;lightSample.direction=r.d;lightSample.normal=normal;lightSample.dist=d;lightSample.pdf=d*d/max(light.area*cosine,1e-8);lightSample.emission=light.emission;}
#endif
#ifdef HAS_SPHERE_LIGHTS
if(type==SPHERE_LIGHT){
if(light.radius<=0.0){
vec3 mG=light.position-r.o;
float projection=dot(mG,r.d);
vec3 bk=mG-projection*r.d;
if(projection<=EPS||dot(bk,bk)>1e-8)return INF;
d=projection;
lightSample.direction=r.d;
lightSample.normal=-r.d;
lightSample.dist=d;
lightSample.pdf=1.0;
lightSample.isDelta=true;
}else{
d=iJ(light.radius,light.position,r);
lightSample.isDelta=false;
}
if(d<0.){
d=INF;
}
else{
if(light.radius>0.0){
lightSample.pdf=sphereSolidAnglePdf(r.o,light.position,light.radius);
}
lightSample.emission=light.radius<=0.0
?light.emission/max(d*d,1e-8)
:light.emission;
}
}
#endif
#ifdef HAS_SPOT_LIGHTS
if(type==SPOT_LIGHT){
if(light.radius<=0.0){
vec3 mG=light.position-r.o;
float projection=dot(mG,r.d);
vec3 bk=mG-projection*r.d;
if(projection<=EPS||dot(bk,bk)>1e-8)return INF;
d=projection;
lightSample.direction=r.d;
lightSample.normal=-r.d;
lightSample.dist=d;
lightSample.pdf=1.0;
lightSample.isDelta=true;
}else{
d=iJ(light.radius,light.position,r);
lightSample.isDelta=false;
}
if(d!=INF){
vec3 DI=r.o+d*r.d;
float pV=evaluateSpotEmissionMultiplier(light,normalize(r.o-DI));
if(pV<=0.0)return INF;
if(light.radius>0.0){
lightSample.pdf=sphereSolidAnglePdf(r.o,light.position,light.radius);
}
lightSample.emission=light.emission*pV*(light.radius<=0.0
?1.0/max(d*d,1e-8)
:1.0);
}
}
#endif

return d;
}
#endif

int gb(ivec4 m0,ivec4 m1,ivec4 m2,vec3 bary){
vec2 m00=ae(m0.x);
vec2 m01=ae(m0.y);
vec2 m02=ae(m0.z);
vec2 m10=ae(m1.x);
vec2 m11=ae(m1.y);
vec2 m12=ae(m1.z);
vec2 m20=ae(m2.x);
vec2 m21=ae(m2.y);
vec2 m22=ae(m2.z);
float w00=m00.y*bary.x;
float w01=m01.y*bary.x;
float w02=m02.y*bary.x;
float w10=m10.y*bary.y;
float w11=m11.y*bary.y;
float w12=m12.y*bary.y;
float w20=m20.y*bary.z;
float w21=m21.y*bary.z;
float w22=m22.y*bary.z;

float iA=w00+w01+w02+w10+w11+w12+w20+w21+w22;

w00=w00/iA;
w01=w01/iA+w00;
w02=w02/iA+w01;
w10=w10/iA+w02;
w11=w11/iA+w10;
w12=w12/iA+w11;
w20=w20/iA+w12;
w21=w21/iA+w20;
w22=w22/iA+w21;

float rand=cA(0u);
float qT;
if(rand<w00){
qT=m00.x;
}else if(rand<w01){
qT=m01.x;
}else if(rand<w02){
qT=m02.x;
}else if(rand<w10){
qT=m10.x;
}else if(rand<w11){
qT=m11.x;
}else if(rand<w12){
qT=m12.x;
}else if(rand<w20){
qT=m20.x;
}else if(rand<w21){
qT=m21.x;
}else{
qT=m22.x;
}
return int(qT);
}

vec4 fetchIns(int i);

vec4 bB(int vertex,int slot){
return fetchData(vertexAttributes,vertex*VERTEX_ATTRIBUTE_STRIDE+slot,vertexAttributeColumns);
}
vec3 fetchVertexNormal(int vertex){return bB(vertex,0).xyz;}
vec2 eJ(int vertex){return bB(vertex,1).xy;}
ivec4 el(int vertex){
return ivec4(bB(vertex,0).w,bB(vertex,1).zw,0.0);
}
vec2 dZ(int vertex){
#ifdef USE_UV1
return bB(vertex,VERTEX_UV1_SLOT).xy;
#else
return vec2(0.0);
#endif
}
#ifdef USE_TANGENT
vec4 ez(int vertex){return bB(vertex,VERTEX_TANGENT_SLOT);}
#endif

mat2x3 fe(vec3 normal,vec3 dp1,vec3 dp2,vec2 rX,vec2 rY,vec4 aX){
float determinant=rX.x*rY.y-rX.y*rY.x;
vec3 t=aX.xyz;
vec3 b=vec3(0.0);

float vw=abs(aX.w)>1.5?0.0:aX.w;
if(abs(determinant)>1e-12){
vec3 dt=(dp1*rY.y-dp2*rX.y)/determinant;
vec3 db=(dp2*rX.x-dp1*rY.x)/determinant;
if(dot(t,t)<1e-8){t=dt;}
if(vw==0.0){vw=(dot(cross(normal,dt),db)<0.0?-1.0:1.0);}
}
t-=normal*dot(normal,t);
if(dot(t,t)<1e-8){
float jP=(normal.z>=0.0?1.0:-1.0);
float factor=-1.0/(jP+normal.z);
float xy=normal.x*normal.y*factor;
t=vec3(1.0+jP*normal.x*normal.x*factor,jP*xy,-jP*normal.x);
b=vec3(xy,jP+normal.y*normal.y*factor,-normal.y);
}
else{t=normalize(t);b=normalize(cross(normal,t));}
return mat2x3(t,b*(vw<0.0?-1.0:1.0));
}

bool kk(bool catcher,int instance,int triangle,bool gr,int dS,int fu){
if(catcher!=gr)return!catcher;
return instance<dS||(instance==dS&&triangle<fu);
}

int ou(int fallback,ivec3 index,vec3 barycentric){
ivec4 m0=el(index.x);
ivec4 m1=el(index.y);
ivec4 m2=el(index.z);
if(m0.x>0||m1.x>0||m2.x>0)return gb(m0,m1,m2,barycentric);
return fallback;
}

void iG(inout SurfaceInteraction si,fP tri,vec3 barycentric,ivec3 index){
si.hit=true;
si.position=barycentric.x*tri.p0+barycentric.y*tri.p1+barycentric.z*tri.p2;
si.vertexColor=vec3(1.0);
#ifdef USE_VERTEX_COLOR
si.vertexColor=barycentric.x*bB(index.x,VERTEX_COLOR_SLOT).rgb
+barycentric.y*bB(index.y,VERTEX_COLOR_SLOT).rgb
+barycentric.z*bB(index.z,VERTEX_COLOR_SLOT).rgb;
#endif

vec3 n0=fetchVertexNormal(index.x);
vec3 n1=fetchVertexNormal(index.y);
vec3 n2=fetchVertexNormal(index.z);
vec3 normal=normalize(barycentric.x*n0+barycentric.y*n1+barycentric.z*n2);
si.vertexNormal=normal;

vec3 geometricNormal=normalize(cross(tri.p1-tri.p0,tri.p2-tri.p0));
vec3 mE=barycentric.x*n0+barycentric.y*n1+barycentric.z*n2;
float a=dot(n2-n0,tri.p0-tri.p2);
float b=dot(n2-n1,tri.p1-tri.p2);
float c=dot(n1-n0,tri.p1-tri.p0);
float h=a*barycentric.x*(barycentric.x-1.0)
+(a+b+c)*barycentric.x*barycentric.y
+b*barycentric.y*(barycentric.y-1.0);
if(dot(mE,geometricNormal)>0.0){
float h0=max(max(dot(tri.p1-tri.p0,n0),dot(tri.p2-tri.p0,n0)),0.0);
float h1=max(max(dot(tri.p0-tri.p1,n1),dot(tri.p2-tri.p1,n1)),0.0);
float h2=max(max(dot(tri.p0-tri.p2,n2),dot(tri.p1-tri.p2,n2)),0.0);
h0=max(dot(tri.p0-si.position,n0)+h0,0.0);
h1=max(dot(tri.p1-si.position,n1)+h1,0.0);
h2=max(dot(tri.p2-si.position,n2)+h2,0.0);
h=max(min(min(h0,h1),h2),h*0.5);
}
else{
float h0=max(max(dot(tri.p0-tri.p1,n0),dot(tri.p0-tri.p2,n0)),0.0);
float h1=max(max(dot(tri.p1-tri.p0,n1),dot(tri.p1-tri.p2,n1)),0.0);
float h2=max(max(dot(tri.p2-tri.p0,n2),dot(tri.p2-tri.p1,n2)),0.0);
h0=max(dot(si.position-tri.p0,n0)+h0,0.0);
h1=max(dot(si.position-tri.p1,n1)+h1,0.0);
h2=max(dot(si.position-tri.p2,n2)+h2,0.0);
h=min(-min(min(h0,h1),h2),h*0.5);
}
si.shadowOffset=mE*h;

si.materialIndex=ou(si.materialIndex,index,barycentric);

vec2 uv0=eJ(index.x);
vec2 uv1=eJ(index.y);
vec2 uv2=eJ(index.z);
#if defined(NUM_DIFFUSE_MAPS) || defined(NUM_NORMAL_MAPS) || defined(NUM_METALLIC_ROUGHNESS_MAPS) || defined(NUM_ROUGHNESS_MAPS) || defined(NUM_METALNESS_MAPS) || defined(NUM_EMISSIVE_MAPS) || defined(NUM_THIN_FILM_MAPS) || defined(NUM_ANISOTROPY_MAPS) || defined(NUM_COAT_NORMAL_MAPS)
vec2 uv=barycentric.x*uv0+barycentric.y*uv1+barycentric.z*uv2;
vec2 secondaryUv0=dZ(index.x);
vec2 secondaryUv1=dZ(index.y);
vec2 secondaryUv2=dZ(index.z);
vec2 cP=barycentric.x*secondaryUv0
+barycentric.y*secondaryUv1
+barycentric.z*secondaryUv2;

vec4 oL=fetchMatData(si.materialIndex*MAT_DATA_SIZE+MAT_ROW_UV);
int uvProjection=int(oL.r);
if(uvProjection>0){
uv=hK(uvProjection,si.position,normal,oL.zw);
cP=uv;
}else{
uv*=oL.zw;
cP*=oL.zw;
}
#else
vec2 uv=vec2(0.0);
vec2 cP=vec2(0.0);
#endif

#ifdef USE_COAT_NORMAL_FRAMES
si.coatNormal=normal;
#ifdef NUM_COAT_NORMAL_MAPS
float sX=fetchMatData(si.materialIndex*MAT_DATA_SIZE+MAT_ROW_LAYER_MAPS).z;
#endif
#endif
vec4 directionMaterial=fetchMatData(si.materialIndex*MAT_DATA_SIZE+MAT_ROW_DIRECTION_NORMAL);
float Ai=fetchMatData(si.materialIndex*MAT_DATA_SIZE+MAT_ROW_FILM_TEXTURE).x;
if(
#ifdef USE_MATERIALX_NORMAL_MAPS
fract(fetchMatData(si.materialIndex*MAT_DATA_SIZE+MAT_ROW_ROUGHNESS_NORMAL).y)>0.25||
#endif
directionMaterial.x>=0.0||directionMaterial.y!=0.0||Ai!=0.0
#ifdef USE_COAT_NORMAL_FRAMES
||fetchMatData(si.materialIndex*MAT_DATA_SIZE+MAT_ROW_COAT).w>0.0
#endif
){
vec3 dp1=tri.p0-tri.p2;
vec3 dp2=tri.p1-tri.p2;
vec4 aX=vec4(0.0);
#ifdef USE_TANGENT
aX=barycentric.x*ez(index.x)
+barycentric.y*ez(index.y)
+barycentric.z*ez(index.z);
#endif
mat2x3 fB=fe(normal,dp1,dp2,uv0-uv2,uv1-uv2,aX);
si.geometryTangent=fB[0];
si.geometryBitangent=fB[1];
mat2x3 gW=fB;
#ifdef NUM_ANISOTROPY_MAPS
if(
#ifdef USE_MATERIALX_NORMAL_MAPS
fract(fetchMatData(si.materialIndex*MAT_DATA_SIZE+MAT_ROW_ROUGHNESS_NORMAL).y)>0.25||
#endif
directionMaterial.x>=0.0&&mapUvChannel[int(directionMaterial.x)]>0.5){
vec2 a=dZ(index.x);
vec2 b=dZ(index.y);
vec2 c=dZ(index.z);
gW=fe(normal,dp1,dp2,a-c,b-c,(aX.w==0.0?vec4(0.0):aX));
}
#endif
si.directionTangent=gW[0];
si.directionBitangent=gW[1];
#if defined(USE_COAT_NORMAL_FRAMES) && defined(NUM_COAT_NORMAL_MAPS)
if(sX>=0.0){
int mX=int(sX);
mat2x3 ps=fB;
if(mapUvChannel[mX]>0.5){
vec2 a=dZ(index.x);
vec2 b=dZ(index.y);
vec2 c=dZ(index.z);
ps=fe(normal,dp1,dp2,a-c,b-c,
aX.w==0.0?vec4(0.0):aX);
}
vec3 decoded=sampleMap(mX,getMapUvSet(mX,uv,cP)).rgb*2.0-1.0;
vec3 mapped=ps[0]*decoded.x*directionMaterial.z
+ps[1]*decoded.y*directionMaterial.w+normal*decoded.z;
if(dot(mapped,mapped)>1e-12){si.coatNormal=normalize(mapped);}
}
#endif
}

si.uv=uv;
si.uv1=cP;

#ifdef USE_TANGENT
vec3 t0=ez(index.x).xyz;
vec3 t1=ez(index.y).xyz;
vec3 t2=ez(index.z).xyz;
si.tangent=normalize(barycentric.x*t0+barycentric.y*t1+barycentric.z*t2);
#endif
#if defined(NUM_NORMAL_MAPS)
vec3 dp1=tri.p0-tri.p2;
vec3 dp2=tri.p1-tri.p2;
vec2 rX=uv0-uv2;
vec2 rY=uv1-uv2;
si.normal=sd(
si.materialIndex,uv,normal,dp1,dp2,rX,rY
);
#else
si.normal=normal;
#endif
}

struct eY{
float t;
vec3 barycentric;
};

vec4 fetchBVH(int i){
return fetchData(bvhBuffer,i,bvhColumns);
}

vec4 fetchIns(int i){
return fetchData(bvhBuffer,instancesOffset+i,bvhColumns);
}

uint wb(uint value){
value-=(value>>1u)&0x55555555u;
value=(value&0x33333333u)+((value>>2u)&0x33333333u);
value=(value+(value>>4u))&0x0f0f0f0fu;
return(value*0x01010101u)>>24u;
}

vec4 fN(uint pb){
return vec4(
float(pb&0xffu),
float((pb>>8u)&0xffu),
float((pb>>16u)&0xffu),
float(pb>>24u)
)/255.0;
}

eY gH(vec3 o,vec3 d,fP tri,int eo,vec3 hp,float tMax){
eY ti;

vec3 p0t=tri.p0-o;
vec3 p1t=tri.p1-o;
vec3 p2t=tri.p2-o;

if(eo==0){
p0t=p0t.yzx;
p1t=p1t.yzx;
p2t=p2t.yzx;
}else if(eo==1){
p0t=p0t.zxy;
p1t=p1t.zxy;
p2t=p2t.zxy;
}

p0t.xy+=hp.xy*p0t.z;
p1t.xy+=hp.xy*p1t.z;
p2t.xy+=hp.xy*p2t.z;

vec3 e=vec3(
p1t.x*p2t.y-p1t.y*p2t.x,
p2t.x*p0t.y-p2t.y*p0t.x,
p0t.x*p1t.y-p0t.y*p1t.x
);

#ifdef DEPTH_QUERY_MODE
vec3 xc=abs(vec3(p1t.x*p2t.y,p2t.x*p0t.y,p0t.x*p1t.y))
+abs(vec3(p1t.y*p2t.x,p2t.y*p0t.x,p0t.y*p1t.x));
e=mix(e,vec3(0.0),lessThanEqual(abs(e),xc*1e-6));
#endif

if(any(lessThan(e,vec3(0)))&&any(greaterThan(e,vec3(0)))){
return ti;
}

float det=e.x+e.y+e.z;
#ifdef DEPTH_QUERY_MODE
if(det==0.0)return ti;
#endif

p0t.z*=hp.z;
p1t.z*=hp.z;
p2t.z*=hp.z;
float wQ=(e.x*p0t.z+e.y*p1t.z+e.z*p2t.z);

if(abs(wQ)>abs(tMax*det)){
return ti;
}

float yT=1./det;
ti.t=wQ*yT;
ti.barycentric=e*yT;

return ti;
}

struct Box{
vec3 min;
vec3 max;
};

vec3 traversalInverse(vec3 d){
#ifdef DEPTH_QUERY_MODE
vec3 ag=mix(d,mix(vec3(1e-20),vec3(-1e-20),lessThan(d,vec3(0.0))),lessThan(abs(d),vec3(1e-20)));
return 1.0/ag;
#else
return 1.0/d;
#endif
}

vec3 fL(vec3 invD,vec3 o){
#ifdef DEPTH_QUERY_MODE
return abs(invD)*max(vec3(1.0),abs(o))*1e-6;
#else
return vec3(0.0);
#endif
}

float bV(vec3 o,vec3 d,vec3 Ec,vec3 Eb,float tMax){
#ifdef DEPTH_QUERY_MODE
vec3 invD=traversalInverse(d);
vec3 Dq=(Ec-o)*invD;
vec3 Dr=(Eb-o)*invD;
vec3 padding=fL(invD,o);
#else
vec3 Dq=(Ec-o)/d;
vec3 Dr=(Eb-o)/d;
vec3 padding=vec3(0.0);
#endif
vec3 qj=min(Dq,Dr)-padding;
vec3 xE=max(Dq,Dr)+padding;
float t0=max(qj.x,max(qj.y,qj.z));
float t1=min(xE.x,min(xE.y,xE.z));

return(t0>t1||t0>tMax)?-1.0:(t0>0.0?t0:t1);
}

int maxDimension(vec3 v){
return v.x>v.y?(v.x>v.z?0:2):(v.y>v.z?1:2);
}

vec3 pP(vec3 d,int eo){

if(eo==0){
return vec3(-d.y,-d.z,1.0)/d.x;
}else if(eo==1){
return vec3(-d.z,-d.x,1.0)/d.y;
}else{
return vec3(-d.x,-d.y,1.0)/d.z;
}
}

void intersectScene(in Ray ray,inout SurfaceInteraction si,bool doubleSided,bool resolveCoincident){
si.hit=false;

if(isEmptyScene){
return;
}

int eo=maxDimension(abs(ray.d));
vec3 hp=pP(ray.d,eo);
int sourceTriangle=si.triangleIndex;
int sourceInstance=si.instanceIndex;

${Qe(b`
si.triangleIndex=triangleIndex;
lf=tri;
iX=faceNormal;
hitBarycentric=hit.barycentric;
fT=index;
og=true;
`,"if (triangleIndex == sourceTriangle && insIdx == sourceInstance) continue;")}

if(og){
si.instanceIndex=ao;
#ifdef AOV_TRACE
si.barycentrics=hitBarycentric.xy;
#endif
si.materialIndex=int(ae(floatBitsToInt(fetchIns(ao* ${P}).z)).x);

iG(si,lf,hitBarycentric,fT);
mat4 l2w=mat4(
fetchIns(ao* ${P} +5),
fetchIns(ao* ${P} +6),
fetchIns(ao* ${P} +7),
fetchIns(ao* ${P} +8)
);
mat4 w2l=mat4(
fetchIns(ao* ${P} +1),
fetchIns(ao* ${P} +2),
fetchIns(ao* ${P} +3),
fetchIns(ao* ${P} +4)
);
mat3 aI=transpose(mat3(w2l));
si.faceNormal=normalize(aI*iX);
si.vertexNormal=normalize(aI*si.vertexNormal);
si.normal=normalize(aI*si.normal);
#ifdef USE_COAT_NORMAL_FRAMES
si.coatNormal=normalize(aI*si.coatNormal);
#endif
#ifdef USE_TANGENT
if(dot(si.tangent,si.tangent)>0.0){
si.tangent=normalize(mat3(l2w)*si.tangent);
}
#endif
si.shadowOffset=(l2w*vec4(si.shadowOffset,0.0)).xyz;
si.directionTangent=mat3(l2w)*si.directionTangent;
si.directionBitangent=mat3(l2w)*si.directionBitangent;
si.geometryTangent=mat3(l2w)*si.geometryTangent;
si.geometryBitangent=mat3(l2w)*si.geometryBitangent;
si.position=(l2w*vec4(si.position,1.0)).xyz;
#ifdef USE_MATERIALX_NORMAL_MAPS
materialx_normal(si);
#endif
}
}

void intersectSceneBevel(in Ray ray,inout SurfaceInteraction si,int instanceIndex,float maxDistance){
si.hit=false;

if(isEmptyScene){
return;
}

bool doubleSided=true;
int eo=maxDimension(abs(ray.d));
vec3 hp=pP(ray.d,eo);

${Qe(b`
si.triangleIndex=triangleIndex;
lf=tri;
iX=faceNormal;
hitBarycentric=hit.barycentric;
fT=index;
og=true;
`,b`
if(insIdx!=instanceIndex){
continue;
}
`,"maxDistance",!0,"false")}

if(og){
si.instanceIndex=ao;
si.materialIndex=int(ae(floatBitsToInt(fetchIns(ao* ${P}).z)).x);
iG(si,lf,hitBarycentric,fT);
mat4 l2w=mat4(
fetchIns(ao* ${P} +5),
fetchIns(ao* ${P} +6),
fetchIns(ao* ${P} +7),
fetchIns(ao* ${P} +8)
);
mat4 w2l=mat4(
fetchIns(ao* ${P} +1),
fetchIns(ao* ${P} +2),
fetchIns(ao* ${P} +3),
fetchIns(ao* ${P} +4)
);
mat3 aI=transpose(mat3(w2l));
si.faceNormal=normalize(aI*iX);
si.vertexNormal=normalize(aI*si.vertexNormal);
si.normal=normalize(aI*si.normal);
#ifdef USE_COAT_NORMAL_FRAMES
si.coatNormal=normalize(aI*si.coatNormal);
#endif
#ifdef USE_TANGENT
if(dot(si.tangent,si.tangent)>0.0){
si.tangent=normalize(mat3(l2w)*si.tangent);
}
#endif
si.shadowOffset=(l2w*vec4(si.shadowOffset,0.0)).xyz;
si.directionTangent=mat3(l2w)*si.directionTangent;
si.directionBitangent=mat3(l2w)*si.directionBitangent;
si.geometryTangent=mat3(l2w)*si.geometryTangent;
si.geometryBitangent=mat3(l2w)*si.geometryBitangent;
si.position=(l2w*vec4(si.position,1.0)).xyz;
#ifdef USE_MATERIALX_NORMAL_MAPS
materialx_normal(si);
#endif
}
}

bool intersectSceneShadow(in Ray ray,float lightDistance,int lN,int lM){

if(isEmptyScene){
return false;
}

bool doubleSided=true;
int eo=maxDimension(abs(ray.d));
vec3 hp=pP(ray.d,eo);

${Qe(b`
bool lh=true;
vec3 barycentric=hit.barycentric;
vec3 position=barycentric.x*tri.p0+barycentric.y*tri.p1+barycentric.z*tri.p2;

if(lh){
#ifdef HAS_ALPHA
int materialIndex=int(ae(floatBitsToInt(fetchIns(insIdx* ${P}).z)).x);
ivec4 m0=el(index.x);
ivec4 m1=el(index.y);
ivec4 m2=el(index.z);

if(m0.x>0||m1.x>0||m2.x>0){
materialIndex=gb(m0,m1,m2,barycentric);
}

int ii=materialIndex*MAT_DATA_SIZE;
int mapAlphaUsage=int(fetchMatData(ii+MAT_ROW_MISC).a);
float alpha=fetchMatData(ii+MAT_ROW_ALPHA_FILM).r;
#ifdef NUM_DIFFUSE_MAPS
if(mapAlphaUsage== ${ot.alpha+""}){
int diffuseMapIndex=int(fetchMatData(ii+MAT_ROW_METALLIC_MAPS).z);
if(diffuseMapIndex>=0){
vec2 uv0=eJ(index.x);
vec2 uv1=eJ(index.y);
vec2 uv2=eJ(index.z);
vec2 uv=barycentric.x*uv0+barycentric.y*uv1+barycentric.z*uv2;
vec4 oL=fetchMatData(ii+MAT_ROW_UV);
int uvProjection=int(oL.r);
if(uvProjection>0){
uv=hK(uvProjection,position,iX,oL.zw);
}else{
uv*=oL.zw;
}

alpha*=sampleMap(diffuseMapIndex,uv).a;
}
}
#endif
#ifdef NUM_ALPHA_MAPS
int alphaMapIndex=int(fetchMatData(ii+MAT_ROW_STANDALONE_MAPS).z);
if(alphaMapIndex>=0){
vec2 uv0=eJ(index.x);
vec2 uv1=eJ(index.y);
vec2 uv2=eJ(index.z);
vec2 uv=barycentric.x*uv0+barycentric.y*uv1+barycentric.z*uv2;
vec4 oL=fetchMatData(ii+MAT_ROW_UV);
int uvProjection=int(oL.r);
if(uvProjection>0){
uv=hK(uvProjection,position,iX,oL.zw);
}else{
uv*=oL.zw;
}
alpha*=sampleMap(alphaMapIndex,uv).g;
}
#endif
float alphaCutoff=fetchMatData(ii+MAT_ROW_STANDALONE_MAPS).a;
alpha=oo(
alpha,int(fetchMatData(ii+MAT_ROW_ALPHA).w),alphaCutoff
);
if(cA(0u)>alpha){
lh=false;
}
#endif
}
if(lh){
return true;
}
`,b`
if(triangleIndex==lN&&insIdx==lM){
continue;
}
`,"min(max(lightDistance, 0.0), RAY_MAX_DISTANCE)",!1)}
return false;
}
`}),Ge=b`
vec2 sphericalProjection(vec3 pos){
vec3 n=normalize(pos);
float theta=atan(n.x,n.z)/(2.0*PI)+0.5;
float phi=acos(n.y)/PI;
return vec2(theta,1.0-phi);
}

vec2 ku(vec3 pos,vec3 normal,vec2 uvScale){
vec3 dI=abs(normal);
vec2 uv=vec2(0.0);
if(dI.x>dI.y&&dI.x>dI.z){
uv=pos.yz;
}else if(dI.y>dI.x&&dI.y>dI.z){
uv=pos.xz;
}else{
uv=pos.xy;
}
return fract(uv*uvScale);
}

vec2 iZ(vec3 pos,vec3 normal){
float theta=atan(pos.z,pos.x)/(2.0*PI)+0.5;
return vec2(theta,pos.y);
}

vec2 hK(int ga,vec3 pos,vec3 normal,vec2 uvScale){
if(ga== ${$e.triplanar+""}){
return ku(pos,normal,uvScale);
}else if(ga== ${$e.spherical+""}){
return sphericalProjection(pos)*uvScale;
}else if(ga== ${$e.cylindrical+""}){
return iZ(pos,normal)*uvScale;
}
return vec2(0.0);
}
`,ur=`
uint reverseBits(uint x){
x=((x&0x55555555u)<<1u)|((x>>1u)&0x55555555u);
x=((x&0x33333333u)<<2u)|((x>>2u)&0x33333333u);
x=((x&0x0f0f0f0fu)<<4u)|((x>>4u)&0x0f0f0f0fu);
x=((x&0x00ff00ffu)<<8u)|((x>>8u)&0x00ff00ffu);
return(x<<16u)|(x>>16u);
}

const uint CAMERA_PIXEL=0u;
const uint CAMERA_LENS=1u;
const uint CAMERA_WAVELENGTH=2u;
const uint CAMERA_BEVEL_BASE=3u;
const uint LIGHT_SELECT=0u;
const uint LIGHT_POSITION=1u;
const uint BSDF_LOBE=2u;
const uint BSDF_DIRECTION=3u;
const uint MEDIUM_CHANNEL=4u;
const uint MEDIUM_DISTANCE=5u;
const uint PHASE_DIRECTION=6u;
const uint RUSSIAN_ROULETTE=7u;
const uint BOUNCE_STRIDE=64u;

uvec2 aK;
uint aw;
uint samplingBounce=0u;
uint hashedCounter=0u;
uint cM(uint mJ){
uint x=mJ;
x^=x>>16u;x*=0x7feb352du;
x^=x>>15u;x*=0x846ca68bu;
return x^(x>>16u);
}
uint ak(uint a,uint b){
return cM(a^cM(b+0x9e3779b9u));
}
uint kb(uint mJ,uint seed){
uint x=mJ+seed;
x^=x*0x6c50b47cu;x^=x*0xb82f1e52u;
x^=x*0xc7afe638u;x^=x*0x8d22f6e6u;
return x;
}
uint zm(uint x,uint seed){
return reverseBits(kb(reverseBits(x),seed));
}

uint wN(uint mJ){
uint r=reverseBits(mJ);
${ba.map(([o,e])=>`r^=(r<< ${o}u)&0x${e.toString(16)}u;`).join(`
  `)}
return r;
}
vec2 El(uint index,uint seed){
uint i=zm(index,ak(seed,0u));
uint x=reverseBits(kb(i,ak(seed,1u)));
uint y=zm(wN(i),ak(seed,2u));
return vec2(float(x>>8u),float(y>>8u))*(1.0/16777216.0);
}
uint Au(uvec2 p){
uvec2 v=p&uvec2(255u);
v=(v|(v<<uvec2(4u)))&uvec2(0x0f0fu);
v=(v|(v<<uvec2(2u)))&uvec2(0x3333u);
v=(v|(v<<uvec2(1u)))&uvec2(0x5555u);
return v.x|(v.y<<1u);
}
${ya.map((o,e)=>`const uint Z_PERM_${e} = ${o}u;`).join(`
`)}
uint mM(uint AA){
uint group=AA>>2u;
uint word=Z_PERM_5;
${[0,1,2,3,4].map(o=>`word=group== ${o}u?Z_PERM_${o} :word;`).join(`
  `)}
return(word>>((AA&3u)*8u))&255u;
}
uint uB(uint nr,uint dim,uint logSPP){
uint odd=logSPP&1u;
uint BN=8u+((logSPP+1u)>>1u);
uint result=0u;
for(int digit=int(BN)-1;digit>=int(odd);digit--){
uint shift=2u*uint(digit)-odd;

uint yR=0u;
if(shift<30u){yR=nr>>(shift+2u);}
uint AA=(cM(yR^(0x55555555u*dim))>>24u)%24u;
uint d=(nr>>shift)&3u;
result|=((mM(AA)>>(2u*d))&3u)<<shift;
}
if(odd!=0u){
result|=(nr&1u)^(cM((nr>>1u)^(0x55555555u*dim))&1u);
}
return result;
}

uint bb(uint slot){
return CAMERA_BEVEL_BASE+uint(BEVEL_SAMPLES)+samplingBounce*BOUNCE_STRIDE+slot;
}

uvec4 iB;
uint iC;
bool gs=false;
bool dw=false;
uint dT;
uint hx;
vec2 fv;
void dM(uint dim){

uint mp=aK.x+aK.y*uint(round(1.0/pixelSize.x));
uvec4 key=uvec4(dim,aw,mp,uint(sequenceSeed));
if(gs&&all(equal(iB,key))&&iC==uint(zSobolLogSPP)){return;}
iB=key;iC=uint(zSobolLogSPP);
gs=true;dw=false;
uint seed=ak(ak(mp,dim),uint(sequenceSeed));
uint index=aw;
if(samplingPattern==1){
uint logSPP=uint(zSobolLogSPP);
if(index==0u){logSPP=0u;}
else{index-=1u;}

uint kM=index>>logSPP;
uint mask=(1u<<logSPP)-1u;
uint nr=(Au(aK)<<logSPP)|(index&mask);
index=uB(nr,dim,logSPP);
uvec2 tile=aK>>uvec2(8u);
seed=ak(ak(dim,uint(sequenceSeed)),ak(tile.x,tile.y));

if(aw!=0u){kM+=1u;}
seed=ak(seed,kM);
}
dT=zm(index,ak(seed,0u));
hx=seed;
uint x=reverseBits(kb(dT,ak(seed,1u)));
fv.x=float(x>>8u)*(1.0/16777216.0);
}
vec2 nG(uint dim){
dM(dim);
if(!dw){
uint y=zm(wN(dT),ak(hx,2u));
fv.y=float(y>>8u)*(1.0/16777216.0);
dw=true;
}
return EPS+(1.0-2.0*EPS)*fv;
}
float sample1D(uint dim){
if(samplingPattern==2){return EPS+(1.0-2.0*EPS)*rand();}
dM(dim);
return EPS+(1.0-2.0*EPS)*fv.x;
}
vec2 sample2D(uint dim){
if(samplingPattern==2){
float x=sample1D(dim);float y=sample1D(dim);
return vec2(x,y);
}
return nG(dim);
}

float cA(uint slot){
uint dim=ak(ak(samplingBounce,slot),hashedCounter)|0x80000000u;
hashedCounter+=1u;
if(samplingPattern==2){return EPS+(1.0-2.0*EPS)*rand();}

uint mp=aK.x+aK.y*uint(round(1.0/pixelSize.x));
uint seed=ak(ak(mp,dim),uint(sequenceSeed));
uint i=zm(aw,ak(seed,0u));
uint x=reverseBits(kb(i,ak(seed,1u)));
return EPS+(1.0-2.0*EPS)*(float(x>>8u)*(1.0/16777216.0));
}
`,ae=Te({uniforms:{samplingPattern:n.uniform("int",0),sequenceSeed:n.uniform("int",0),zSobolLogSPP:n.uniform("int",0)},main:b`
${ur}

void vB(){
aK=uvec2(v_Texcoord/pixelSize);
aw=uint(sampleCount);
samplingBounce=0u;hashedCounter=0u;
}

vec2 xS(){
if(samplingPattern==0||samplingPattern==1){
return(sample2D(CAMERA_PIXEL)-0.5)*pixelSize;
}
return jitter;
}
`}),$t=`
Ray dj(vec2 coord){
vec4 origin=projectionInv*vec4(coord*2.0-1.0,-1.0,1.0);
vec4 center=projectionInv*vec4(coord*2.0-1.0,1.0,1.0);
vec3 direction=center.xyz*origin.w-origin.xyz*center.w;
Ray cam;
initRay(cam,(viewInv*vec4(origin.xyz/origin.w,1.0)).xyz,
normalize((viewInv*vec4(direction,0.0)).xyz));
return cam;
}
`,ct=`
${$t}
vec2 my(vec2 p){
p=2.0*p-1.0;
bool greater=abs(p.x)>abs(p.y);
float r=greater?p.x:p.y;
float theta=greater?0.25*PI*p.y/p.x:PI*(0.5-0.25*p.x/p.y);
return r*vec2(cos(theta),sin(theta));
}

Ray rF(){
Ray cam=dj(v_Texcoord+xS());
if(cameraApertureRadius>0.0){

vec3 eye=viewInv[3].xyz;
vec3 forward=-normalize(viewInv[2].xyz);
vec3 lc=eye+cam.d*(cameraFocusDistance/dot(cam.d,forward));
vec2 xm=cameraApertureRadius*my(sample2D(CAMERA_LENS));
vec3 origin=vec3(viewInv*vec4(xm,0.0,1.0));
initRay(cam,origin,normalize(lc-origin));
}
return cam;
}
`,Ve=b`
uvec4 s0;

void gc(vec2 p,int frame){

s0=uvec4(p,uint(frame),uint(p.x)+uint(p.y));
}

void DP(inout uvec4 v){
v=v*1664525u+1013904223u;
v.x+=v.y*v.w;v.y+=v.z*v.x;v.z+=v.x*v.y;v.w+=v.y*v.z;
v=v^(v>>16u);
v.x+=v.y*v.w;v.y+=v.z*v.x;v.z+=v.x*v.y;v.w+=v.y*v.z;
}

float rand(){
DP(s0);return float(s0.x)/float(0xffffffffu);
}

`,mr=`
uint gh(int index){ivec2 size=textureSize(aovScene,0);uvec4 v=texelFetch(aovScene,ivec2((index/4)%size.x,(index/4)/size.x),0);return v[index%4];}
vec3 fK(int offset){return vec3(uintBitsToFloat(gh(offset)),uintBitsToFloat(gh(offset+1)),uintBitsToFloat(gh(offset+2)));}
mat4 ht(int offset){mat4 m;for(int i=0;i<4;i++)for(int j=0;j<4;j++)m[i][j]=uintBitsToFloat(gh(offset+i*4+j));return m;}
vec3 dR(uint offset,uint vertex){uint word=offset+vertex*3u;return vec3(uintBitsToFloat(gh(int(word))),uintBitsToFloat(gh(int(word+1u))),uintBitsToFloat(gh(int(word+2u))));}

vec4 cq(vec3 world,mat4 transform,mat4 bG,vec2 size){
vec4 fY=transform*vec4(world,1.0);
vec4 rq=bG*fY;
float w=1.0/rq.w;
return vec4((rq.xy*w*0.5+0.5)*size,w,dot(fY.xyz-fK(44),fK(48))*w);
}

float eQ(vec3 world,vec3 normal,mat4 transform,mat4 bG,vec2 size,float scale,vec4 origin){
vec3 helper=abs(normal.x)>0.9?vec3(0.0,1.0,0.0):vec3(1.0,0.0,0.0);
vec3 t1=normalize(cross(normal,helper));vec3 t2=cross(normal,t1);
vec4 a=cq(world+t1*scale,transform,bG,size)-origin;
vec4 b=cq(world+t2*scale,transform,bG,size)-origin;
float det=a.x*b.y-a.y*b.x;
if(abs(det)<1e-6)return-1.0;
vec2 d=floor(origin.xy)+0.5-origin.xy;
float s=(d.x*b.y-d.y*b.x)/det,t=(a.x*d.y-a.y*d.x)/det;
vec2 reciprocal=origin.zw+s*a.zw+t*b.zw;
if(reciprocal.x<=0.0)return-1.0;
return reciprocal.y/reciprocal.x;
}
Ray Dt(vec2 uv){
return dj(uv);
}
bool jl(Ray DJ,out SurfaceInteraction si,out OpenPbrResolvedMaterial material){
Ray ray=DJ;si.triangleIndex=-1;si.instanceIndex=-1;
for(int layer=0;layer<32;layer++){
intersectScene(ray,si,false,layer==0);if(!si.hit)return false;
getMaterial(material,si.materialIndex,si.uv,si.uv1,si.instanceIndex,si.vertexColor);
if(material.materialType!=SHADOW_CATCHER&&material.alpha>=0.5)return true;
ray.o=aq(si.position,ray.d,ray.o);
}
return false;
}
`;function et(o,e=!1){const t=new N({name:o?"AOV center":"AOV accumulation",outputs:o?e?["id","motion","normalDepth","centerPosition"]:["id","motion"]:["geometry","position","diffuse","specular"],outputTypes:o?{id:"uvec4"}:{},defines:{DEPTH_QUERY_MODE:!0,AOV_TRACE:!0},includes:[ce,fe,te,ae],uniforms:{viewProjectionInv:n.uniform("mat4"),projectionInv:n.uniform("mat4"),viewInv:n.uniform("mat4"),cameraApertureRadius:n.uniform("float",0),cameraFocusDistance:n.uniform("float",10),viewportSize:n.uniform("vec2"),aovScene:n.uniform("usampler2D"),previousId:n.uniform("usampler2D"),previousMotion:n.uniform("sampler2D"),previousGeometry:n.uniform("sampler2D"),previousPosition:n.uniform("sampler2D"),previousDiffuse:n.uniform("sampler2D"),previousSpecular:n.uniform("sampler2D"),openPbrEnergyLut:n.uniform("sampler2D"),aovMask:n.uniform("int",0),aovSample:n.uniform("int",0)},main:`
${He}
${Ve}
${ae.main}
${ce.main}
${Ge}
${fe.main}
${te.main}
${ct}
${o?"":lt+Vt+dr}
${mr}
void main(){
${o?`
out_id=uvec4(0xffffffffu);out_motion=vec4(0.0);
${e?"out_normalDepth=vec4(0.0); out_centerPosition=vec4(0.0);":""}
Ray ray=Dt((floor(gl_FragCoord.xy)+0.5)/viewportSize);
SurfaceInteraction si;OpenPbrResolvedMaterial material;
if(!jl(ray,si,material))return;
${e?`out_normalDepth=vec4(si.normal,max(dot(si.position-viewInv[3].xyz,-normalize(viewInv[2].xyz)),0.0));
out_centerPosition=vec4(si.position,1.0);`:""}
int offset=52+si.instanceIndex*24;
out_id=uvec4(gh(offset),gh(offset+1),gh(int(gh(16))+si.materialIndex),gh(int(gh(17))+si.triangleIndex));

out_motion.z=dot(si.position-fK(36),fK(40));
if(gh(offset+2)==0u)return;
mat4 transform=ht(offset+4),df=transform,bG=ht(0);
vec4 fY=transform*vec4(si.position,1.0);vec3 fl=si.position,wy=si.faceNormal;
if(gh(offset+3)!=0u){
ivec3 indices=floatBitsToInt(fetchBVH(si.triangleIndex).xyz);
vec3 p0=dR(gh(offset+3),uint(indices.x)),p1=dR(gh(offset+3),uint(indices.y)),p2=dR(gh(offset+3),uint(indices.z));
vec3 bary=vec3(si.barycentrics,1.0-si.barycentrics.x-si.barycentrics.y);
vec3 zh=(transform*vec4(p0,1.0)).xyz,Bm=(transform*vec4(p1,1.0)).xyz,Bn=(transform*vec4(p2,1.0)).xyz;
fY=vec4(zh*bary.x+Bm*bary.y+Bn*bary.z,1.0);fl=fY.xyz;wy=normalize(cross(Bm-zh,Bn-zh));
df=mat4(1.0);
}
vec4 sz=bG*fY;
if(sz.w<=0.0)return;
vec3 zg=sz.xyz/sz.w;vec2 jD=(zg.xy*0.5+0.5)*viewportSize;
if(any(lessThan(jD,vec2(0.0)))||any(greaterThanEqual(jD,viewportSize))||abs(zg.z)>1.0)return;
uvec4 identity=texelFetch(previousId,ivec2(jD),0);float DN=texelFetch(previousMotion,ivec2(jD),0).z;
if(any(notEqual(identity.xy,out_id.xy)))return;
vec4 origin=cq(fl,df,bG,viewportSize);
float lk=eQ(fl,wy,df,bG,viewportSize,max(out_motion.z,1e-3)*1e-2,origin);
if(lk<=0.0||abs(DN-lk)>max(1e-4,lk*1e-3))return;
float previousDepth=dot(fY.xyz-fK(44),fK(48));
out_motion=vec4((jD-gl_FragCoord.xy)*vec2(1.0,-1.0),out_motion.z,previousDepth);
`:`
ivec2 coord=ivec2(gl_FragCoord.xy);
out_geometry=aovSample==0?vec4(0.0):texelFetch(previousGeometry,coord,0);
out_position=aovSample==0?vec4(0.0):texelFetch(previousPosition,coord,0);
out_diffuse=aovSample==0?vec4(0.0):texelFetch(previousDiffuse,coord,0);
out_specular=aovSample==0?vec4(0.0):texelFetch(previousSpecular,coord,0);
vB();aK=uvec2(floor(gl_FragCoord.xy));
gc(floor(gl_FragCoord.xy),int(aw^cM(uint(sequenceSeed))));
Ray ray=Dt((floor(gl_FragCoord.xy)+sample2D(CAMERA_PIXEL))/viewportSize);
if(cameraApertureRadius>0.0){
vec3 eye=viewInv[3].xyz,forward=-normalize(viewInv[2].xyz);
vec3 lc=eye+ray.d*(cameraFocusDistance/dot(ray.d,forward));
vec2 lens=cameraApertureRadius*my(sample2D(CAMERA_LENS));
vec3 origin=(viewInv*vec4(lens,0.0,1.0)).xyz;
initRay(ray,origin,normalize(lc-origin));
}
SurfaceInteraction si;OpenPbrResolvedMaterial material;
if(!jl(ray,si,material))return;
float depth=max(dot(si.position-viewInv[3].xyz,-normalize(viewInv[2].xyz)),0.0);
bool unsupported=material.materialType!=STANDARD||material.alpha<1.0||material.coatWeight>0.0||material.fuzzWeight>0.0||material.specularAnisotropy>0.0||material.subsurfaceWeight>0.0||dot(material.mediumScattering,material.mediumScattering)>0.0||material.bevel>0.0||material.thinFilmWeight>0.0||material.transmissionDispersionScale>0.0;
out_geometry+=vec4(depth,material.specularRoughness,material.baseMetalness,unsupported?1.0:0.0);
#ifdef AOV_REFLECTANCE
if((aovMask&24)!=0&&!unsupported){
vec3 normal=si.normal,face=si.faceNormal;float cosine=-dot(normal,ray.d),fR=-dot(face,ray.d);
if(material.thinWalled&&(material.transmissionWeight>0.0||material.subsurfaceWeight>0.0)){
if(cosine<0.0){normal=-normal;cosine=-cosine;}if(fR<0.0){face=-face;fR=-fR;}
}
if(fR>=0.0&&cosine<0.0){normal=face;cosine=fR;}
if(cosine<0.0)normal=-normal;
material.inside=cosine<=0.0&&!material.thinWalled;material.relativeIor=cosine>0.0?1.0/material.specularIor:material.specularIor;
vec3 tangent=vec3(0.0);
#ifdef USE_TANGENT
tangent=si.tangent;
#endif
OpenPbrPreparedBsdf prepared=cf(tangent,material,-ray.d,normal);
vec3 diffuse,specular;aovReflectance(prepared,(aovMask&8)!=0,(aovMask&16)!=0,diffuse,specular);
if((aovMask&8)!=0)out_diffuse+=vec4(diffuse,1.0);
if((aovMask&16)!=0)out_specular+=vec4(specular,1.0);
}
#endif

if((aovMask&384)!=0&&material.materialType==STANDARD&&material.alpha>=1.0&&material.transmissionWeight<=0.0&&dot(material.mediumScattering,material.mediumScattering)<=0.0){
float metal=clamp(material.baseMetalness,0.0,1.0);
vec3 base=material.baseWeight*material.baseColor;
vec3 layer=mix(vec3(1.0),material.coatColor,clamp(material.coatWeight,0.0,1.0));
float f=(material.specularIor-1.0)/(material.specularIor+1.0);
if((aovMask&128)!=0)out_diffuse+=vec4(layer*base*(1.0-metal),1.0);
if((aovMask&256)!=0)out_specular+=vec4(layer*(metal*base+(1.0-metal)*material.specularWeight*material.specularColor*f*f),1.0);
}
out_position+=vec4(si.position,1.0);
`}
}
`});return t.parallelCompile=!0,t}const st=[256,64],Xt=[32,1],nt=[96,192],Pe=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
out vec4 color;
const float PI=3.14159265358979;
const float R_GROUND=6360.0;
const float R_TOP=6460.0;
const float CAMERA_ALTITUDE=0.2;
const vec3 RAYLEIGH=vec3(5.802e-3,13.558e-3,33.1e-3);
const float MIE_SCATTERING=3.996e-3;
const float MIE_EXTINCTION=4.44e-3;
const float MIE_G=0.8;
const vec3 OZONE=vec3(0.65e-3,1.881e-3,0.085e-3);
const ivec2 T_SIZE=ivec2(${st[0]}, ${st[1]});
const int MS_ALTITUDES= ${Xt[0]};
const ivec2 SV_SIZE=ivec2(${nt[0]}, ${nt[1]});
uniform vec3 uSun; 
uniform float uTurbidity;
uniform vec3 uAlbedo;

float aV(float r,float mu,float radius){return(radius-r)*(radius+r)+r*r*mu*mu;}
bool pQ(float r,float mu){return mu<0.0&&aV(r,mu,R_GROUND)>=0.0;}
float nh(float r,float mu){return max(-r*mu-sqrt(max(aV(r,mu,R_GROUND),0.0)),0.0);}
float kC(float r,float mu){return max(-r*mu+sqrt(max(aV(r,mu,R_TOP),0.0)),0.0);}

vec3 rt(float r){
float h=max(r-R_GROUND,0.0);
return vec3(exp(-h/8.0),exp(-h/1.2)*uTurbidity,max(0.0,1.0-abs(h-25.0)/15.0));
}
vec3 extinction(vec3 d){return RAYLEIGH*d.x+MIE_EXTINCTION*d.y+OZONE*d.z;}

float po(float x){return x*x*(R_TOP-R_GROUND);}
float iV(float h){return sqrt(clamp(h/(R_TOP-R_GROUND),0.0,1.0));}

vec3 fJ(sampler2D table,vec2 p){
ivec2 size=textureSize(table,0);
vec2 q=clamp(p,vec2(0.0),vec2(size-1));
ivec2 i=min(ivec2(floor(q)),max(size-2,ivec2(0)));
vec2 f=clamp(q-vec2(i),0.0,1.0);
ivec2 j=min(i+1,size-1);
vec3 a=texelFetch(table,i,0).rgb,b=texelFetch(table,ivec2(j.x,i.y),0).rgb;
vec3 c=texelFetch(table,ivec2(i.x,j.y),0).rgb,d=texelFetch(table,j,0).rgb;
return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
}
`,Yt=`
uniform sampler2D uTransmittance;
uniform sampler2D uMultiple;
uniform bool uFull;
uniform vec3 uSkyIrradiance;

vec3 gq(float r,float mu){
return fJ(uTransmittance,vec2((clamp(mu,-1.0,1.0)+1.0)*0.5*float(T_SIZE.x-1),
iV(r-R_GROUND)*float(T_SIZE.y-1)));
}

float pv(float nu){
float g2=MIE_G*MIE_G;
return 3.0/(8.0*PI)*((1.0-g2)*(1.0+nu*nu))/((2.0+g2)*pow(1.0+g2-2.0*MIE_G*nu,1.5));
}

void Bh(vec3 origin,vec3 dir,int steps,out vec3 radiance,out vec3 throughput){
float r=length(origin);
float mu=dot(origin,dir)/r;
bool ground=pQ(r,mu);
float len=ground?nh(r,mu):kC(r,mu);
float nu=dot(dir,uSun);
float kK=uFull?3.0/(16.0*PI)*(1.0+nu*nu):1.0/(4.0*PI);
float wu=uFull?pv(nu):1.0/(4.0*PI);
radiance=vec3(0.0);
throughput=vec3(0.0);
vec3 view=vec3(1.0);
float previous=0.0;
for(int i=0;i<steps;i++){

float s=float(i+1)/float(steps);
float next=len*s*s;
float dt=next-previous;
vec3 p=origin+dir*(0.5*(previous+next));
previous=next;
float pr=length(p);
vec3 d=rt(pr);
vec3 e=extinction(d);
vec3 AJ=gq(pr,dot(p,uSun)/pr);
vec3 qf=RAYLEIGH*d.x;
float qe=MIE_SCATTERING*d.y;
vec3 ms=vec3(0.0);
if(uFull){
float x=iV(pr-R_GROUND)*float(MS_ALTITUDES-1);
ms=fJ(uMultiple,vec2(x,0.0));
}
vec3 source=AJ*(qf*kK+qe*wu)+(qf+qe)*ms;

vec3 segment=exp(-e*dt);
vec3 weight=(1.0-segment)/max(e,vec3(1e-9));
radiance+=view*source*weight;
throughput+=view*(qf+qe)*weight;
view*=segment;
}
if(ground){
vec3 p=origin+dir*len;
float pr=length(p);
float yD=dot(p,uSun)/pr;
vec3 irradiance=gq(pr,yD)*max(yD,0.0)+uSkyIrradiance;
radiance+=view*uAlbedo/PI*irradiance;
}
}
`,pr=Pe+`
void main(){
ivec2 p=ivec2(gl_FragCoord.xy);
float mu=float(p.x)/float(T_SIZE.x-1)*2.0-1.0;
float r=R_GROUND+po(float(p.y)/float(T_SIZE.y-1));
if(pQ(r,mu)){color=vec4(0.0,0.0,0.0,1.0);return;}
float len=kC(r,mu);
vec3 depth=vec3(0.0);
const int STEPS=48;
for(int i=0;i<STEPS;i++){
float t=(float(i)+0.5)/float(STEPS)*len;
depth+=extinction(rt(sqrt(t*t+2.0*r*mu*t+r*r)))*(len/float(STEPS));
}
color=vec4(exp(-depth),1.0);
}
`,hr=Pe+Yt+`
void main(){
float r=R_GROUND+po(floor(gl_FragCoord.x)/float(MS_ALTITUDES-1));
const int DIRECTIONS=64;
vec3 second=vec3(0.0),un=vec3(0.0);
for(int i=0;i<DIRECTIONS;i++){

float mu=1.0-2.0*(float(i)+0.5)/float(DIRECTIONS);
float phi=float(i)*PI*(3.0-sqrt(5.0));
float s=sqrt(1.0-mu*mu);
vec3 radiance,throughput;
Bh(vec3(0.0,r,0.0),vec3(s*cos(phi),mu,s*sin(phi)),20,radiance,throughput);
second+=radiance/float(DIRECTIONS);
un+=throughput/float(DIRECTIONS);
}
color=vec4(second/(1.0-un),1.0);
}
`,ft=`
float tI(float row){
float x=row/float(SV_SIZE.y-1)*2.0-1.0;
return sign(x)*x*x*(PI/2.0);
}
float jr(float e){
float x=sign(e)*sqrt(abs(e)/(PI/2.0));
return clamp((x+1.0)*0.5,0.0,1.0)*float(SV_SIZE.y-1);
}
`,vr=Pe+Yt+ft+`
void main(){
ivec2 p=ivec2(gl_FragCoord.xy);
float e=tI(float(p.y));
float phi=float(p.x)/float(SV_SIZE.x-1)*PI;
vec3 radiance,throughput;
Bh(vec3(0.0,R_GROUND+CAMERA_ALTITUDE,0.0),vec3(cos(e)*cos(phi),sin(e),cos(e)*sin(phi)),40,radiance,throughput);
color=vec4(radiance,1.0);
}
`,gr=Pe+ft+`
uniform sampler2D uTransmittance;
uniform sampler2D uSkyView;
void main(){
vec3 sky=vec3(0.0);
const int ROWS=128,COLUMNS=48;
for(int i=0;i<ROWS;i++){
float e=(float(i)+0.5)/float(ROWS)*(PI/2.0);

float weight=2.0*sin(e)*cos(e)*(PI/2.0/float(ROWS))*(PI/float(COLUMNS));
for(int j=0;j<COLUMNS;j++){
float phi=(float(j)+0.5)/float(COLUMNS)*PI;
sky+=fJ(uSkyView,vec2(phi/PI*float(SV_SIZE.x-1),jr(e)))*weight;
}
}
if(int(gl_FragCoord.x)==0){color=vec4(sky,1.0);return;}
float r=R_GROUND+CAMERA_ALTITUDE;
vec3 AJ=fJ(uTransmittance,vec2((uSun.y+1.0)*0.5*float(T_SIZE.x-1),iV(CAMERA_ALTITUDE)*float(T_SIZE.y-1)));
vec3 kF=vec3(0.2126,0.7152,0.0722);
float horizontal=dot(sky,kF)+dot(AJ,kF)*max(uSun.y,0.0);

const float REFERENCE= ${Qi};
float scale= ${er} /sqrt(max(horizontal,REFERENCE*1e-3)*REFERENCE);
color=vec4(AJ,scale);
}
`,_r=Pe+ft+`
uniform sampler2D uSkyView;
uniform sampler2D uIrradiance;
uniform vec2 uSize;
uniform float uAzimuth;
uniform vec3 uSunWorld;
uniform float uSunRadius;

vec3 ie(vec2 texel){
float theta=texel.y/uSize.y*PI;
float phi=texel.x/uSize.x*2.0*PI;
return vec3(-sin(theta)*cos(phi),cos(theta),-sin(theta)*sin(phi));
}

void main(){
vec3 dir=ie(gl_FragCoord.xy);
float ev=abs(atan(dir.z,dir.x)-uAzimuth);
ev=min(mod(ev,2.0*PI),2.0*PI-mod(ev,2.0*PI));
float e=asin(clamp(dir.y,-1.0,1.0));
vec3 radiance=fJ(uSkyView,vec2(ev/PI*float(SV_SIZE.x-1),jr(e)));
vec4 sun=texelFetch(uIrradiance,ivec2(1,0),0);

float vR=PI/uSize.y;
if(acos(clamp(dot(dir,uSunWorld),-1.0,1.0))<uSunRadius+3.0*vR/max(sqrt(1.0-dir.y*dir.y),0.05)){
const int N=6;
const float LIMB=0.6;
float coverage=0.0;
for(int y=0;y<N;y++)for(int x=0;x<N;x++){
vec3 d=ie(gl_FragCoord.xy-0.5+(vec2(x,y)+0.5)/float(N));

float angle=2.0*asin(min(length(d-uSunWorld)*0.5,1.0));
float t=angle/uSunRadius;
if(t<1.0)coverage+=1.0-LIMB*(1.0-sqrt(1.0-t*t));
}
float vP=2.0*PI*(1.0-cos(uSunRadius));
radiance+=coverage/float(N*N)/(vP*(1.0-LIMB/3.0))*sun.rgb;
}
color=vec4(radiance*sun.a,1.0);
}
`,xr=`#version 300 es
void main(){
vec2 p=vec2(gl_VertexID==1?3.0:-1.0,gl_VertexID==2?3.0:-1.0);
gl_Position=vec4(p,0.0,1.0);
}
`;class br{gl;programs;targets;map;constructor(){const t=(typeof OffscreenCanvas<"u"?new OffscreenCanvas(1,1):document.createElement("canvas")).getContext("webgl2",{antialias:!1,depth:!1,stencil:!1,alpha:!1});if(!t)throw new Error("The procedural sky needs WebGL 2.");if(!t.getExtension("EXT_color_buffer_float"))throw new Error("The procedural sky needs float render targets (EXT_color_buffer_float).");this.gl=t,t.bindVertexArray(t.createVertexArray()),this.programs={transmittance:this.program(pr),multiple:this.program(hr),skyView:this.program(vr),irradiance:this.program(gr),map:this.program(_r)},this.targets={transmittance:this.target(...st),multiple:this.target(...Xt),skyView:this.target(...nt),irradiance:this.target(2,1)}}bake(e,t=2048,a=1024){const i=this.gl;if(i.isContextLost())throw new Error("The procedural sky lost its WebGL context.");const{elevation:r,azimuth:l}=Sa(e),f=tt(r),s=tt(l),m=E=>(i.useProgram(E),this.uniform(E,"uSun",y=>i.uniform3f(y,Math.cos(f),Math.sin(f),0)),this.uniform(E,"uTurbidity",y=>i.uniform1f(y,Zi)),this.uniform(E,"uAlbedo",y=>i.uniform3fv(y,Ki)),E),{transmittance:u,multiple:c,skyView:p,irradiance:_}=this.targets,S=(E,y,T)=>{m(E),this.bind(E,"uTransmittance",0,u),this.bind(E,"uMultiple",1,y?c:_),this.uniform(E,"uFull",U=>i.uniform1i(U,y?1:0)),this.uniform(E,"uSkyIrradiance",U=>i.uniform3fv(U,T))};this.draw(m(this.programs.transmittance),u),S(this.programs.multiple,!1,[0,0,0]),this.draw(this.programs.multiple,c),S(this.programs.skyView,!0,[0,0,0]),this.draw(this.programs.skyView,p),m(this.programs.irradiance),this.bind(this.programs.irradiance,"uTransmittance",0,u),this.bind(this.programs.irradiance,"uSkyView",1,p),this.draw(this.programs.irradiance,_);const v=this.read(_).subarray(0,3);S(this.programs.skyView,!0,Array.from(v)),this.draw(this.programs.skyView,p),(!this.map||this.map.width!==t||this.map.height!==a)&&(this.map&&this.release(this.map),this.map=this.target(t,a));const g=m(this.programs.map);return this.bind(g,"uSkyView",0,p),this.bind(g,"uIrradiance",1,_),this.uniform(g,"uSize",E=>i.uniform2f(E,t,a)),this.uniform(g,"uAzimuth",E=>i.uniform1f(E,s)),this.uniform(g,"uSunWorld",E=>i.uniform3f(E,Math.cos(f)*Math.cos(s),Math.sin(f),Math.cos(f)*Math.sin(s))),this.uniform(g,"uSunRadius",E=>i.uniform1f(E,tt(tr))),this.draw(g,this.map),{data:this.read(this.map),width:t,height:a}}dispose(){this.gl.getExtension("WEBGL_lose_context")?.loseContext()}program(e){const t=this.gl,a=(r,l)=>{const f=t.createShader(r);if(t.shaderSource(f,l),t.compileShader(f),!t.getShaderParameter(f,t.COMPILE_STATUS))throw new Error(`Sky shader: ${t.getShaderInfoLog(f)}`);return f},i=t.createProgram();if(t.attachShader(i,a(t.VERTEX_SHADER,xr)),t.attachShader(i,a(t.FRAGMENT_SHADER,e)),t.linkProgram(i),!t.getProgramParameter(i,t.LINK_STATUS))throw new Error(`Sky program: ${t.getProgramInfoLog(i)}`);return i}target(e,t){const a=this.gl,i=a.createTexture();a.bindTexture(a.TEXTURE_2D,i),a.texStorage2D(a.TEXTURE_2D,1,a.RGBA32F,e,t),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.NEAREST),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.NEAREST);const r=a.createFramebuffer();if(a.bindFramebuffer(a.FRAMEBUFFER,r),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,i,0),a.checkFramebufferStatus(a.FRAMEBUFFER)!==a.FRAMEBUFFER_COMPLETE)throw new Error("The procedural sky cannot render to float textures.");return{texture:i,framebuffer:r,width:e,height:t}}release(e){this.gl.deleteFramebuffer(e.framebuffer),this.gl.deleteTexture(e.texture)}uniform(e,t,a){const i=this.gl.getUniformLocation(e,t);i&&a(i)}bind(e,t,a,i){const r=this.gl;r.activeTexture(r.TEXTURE0+a),r.bindTexture(r.TEXTURE_2D,i.texture),this.uniform(e,t,l=>r.uniform1i(l,a))}draw(e,t){const a=this.gl;a.useProgram(e),a.bindFramebuffer(a.FRAMEBUFFER,t.framebuffer),a.viewport(0,0,t.width,t.height),a.drawArrays(a.TRIANGLES,0,3)}read(e){const t=this.gl,a=new Float32Array(e.width*e.height*4);return t.bindFramebuffer(t.FRAMEBUFFER,e.framebuffer),t.readPixels(0,0,e.width,e.height,t.RGBA,t.FLOAT,a),a}}function tt(o){return o*Math.PI/180}class yr{baker;images=new WeakMap;sky;resolve(e){if(!e||!("sky"in e))return e;const t=this.images.get(e);if(t)return t;const{width:a,height:i,sky:{time:r},intensity:l,ambient:f}=e;this.baker??=new br,(!this.sky||this.sky.time!==r||this.sky.width!==a||this.sky.height!==i)&&(this.sky={time:r,...this.baker.bake(r,a,i)});let s=this.sky.data;(l!==1||f.some(u=>u!==0))&&(s=s.map((u,c)=>c%4===3?u:u*l+f[c%4]));const m={width:a,height:i,data:s};return this.images.set(e,m),m}dispose(){this.baker?.dispose(),this.baker=void 0,this.sky=void 0}}const Sr=new N({name:"depthQuery",outputs:["depth"],defines:{DEPTH_QUERY_MODE:!0},includes:[ce,fe,te,ae],uniforms:{depthArea:n.uniform("vec4"),viewProjectionInv:n.uniform("mat4"),projectionInv:n.uniform("mat4"),viewInv:n.uniform("mat4")},main:`
${He}
${Ve}
${ae.main}
${ce.main}
${Ge}
${fe.main}
${te.main}
${$t}

void main(){
bool picking=depthArea.z<0.0;
if(picking&&any(greaterThan(gl_FragCoord.xy,vec2(1.0)))){out_depth=vec4(0.0);return;}
vec2 offset=floor(gl_FragCoord.xy)/ ${Se-1}.0*2.0-1.0;
vec2 uv=picking?depthArea.xy:depthArea.xy+depthArea.zw*offset*vec2(1.0,-1.0);
out_depth=vec4(0.0);
if(any(lessThan(uv,vec2(0.0)))||any(greaterThan(uv,vec2(1.0))))return;
Ray ray=dj(uv);
vec3 eye=viewInv[3].xyz;
vec3 forward=-normalize(viewInv[2].xyz);
SurfaceInteraction si;
si.triangleIndex=-1;
si.instanceIndex=-1;
for(int layer=0;layer<32;layer++){
intersectScene(ray,si,false,true);
if(!si.hit)return;
OpenPbrResolvedMaterial material;
getMaterial(material,si.materialIndex,si.uv,si.uv1,si.instanceIndex,si.vertexColor);
if(material.materialType!=SHADOW_CATCHER&&material.alpha>0.0){
if(picking){
uint instance=uint(si.instanceIndex)+1u,materialIndex=uint(si.materialIndex)+1u;
out_depth=vec4(float(instance&65535u),float(instance>>16u),
float(materialIndex&65535u),float(materialIndex>>16u));
}else out_depth.r=max(dot(si.position-eye,forward),0.0);
return;
}
ray.o=aq(si.position,ray.d,ray.o);
}
}
`}),Er=`
struct eX{
bool ready;vec4 result;RayTraceAuxiliary aux;
uvec4 rng;uint counter;uint bounce;
};
eX eU[2];
bool spActive=true;
int spChannel;
int sL=0;
int ge=-1;
struct sU{
SurfaceInteraction si;OpenPbrResolvedMaterial mat;RayTraceAuxiliary aux;
uvec4 rng;uint counter;uint bounce;
};
sU nF;
bool gO(OpenPbrResolvedMaterial mat){
return mat.transmissionDispersionScale>0.0&&mat.specularIor!=1.0;
}
void sM(inout Path path){
spActive=false;pathChannel=spChannel;
path.li=sampling_spectral_rgb_filter(path.li,spChannel);
}
vec4 ui(int slot,inout RayTraceAuxiliary aux){
eX qd=eU[slot];
aux=qd.aux;s0=qd.rng;hashedCounter=qd.counter;samplingBounce=qd.bounce;
return vec4(sampling_spectral_rgb_filter(qd.result.rgb,spChannel),qd.result.a);
}
vec4 spFinish(int slot,vec4 result,RayTraceAuxiliary aux){
if(!spActive)return result;
if(spChannel==1)eU[slot]=eX(true,result,aux,s0,hashedCounter,samplingBounce);
return vec4(sampling_spectral_rgb_filter(result.rgb,spChannel),result.a);
}
`,Ar={rng:["uvec4","s0"],counter:["uint","hashedCounter"],bounce:["uint","samplingBounce"]};function Tr(o,e){return`struct ${o}State{
${Object.entries(e).map(([t,[a]])=>`  ${a} ${t};`).join(`
`)}
};
${o}State ${o};
`}function Pr(o,e){return Object.entries(e).map(([t,[,a]])=>`${o}.${t} = ${a};`).join(`
`)}function Mr(o,e){return Object.entries(e).map(([t,[,a]])=>`${a} = ${o}.${t};`).join(`
`)}const Jt=b`
vec4 textureLinear(sampler2D map,vec2 uv){
#ifdef OES_texture_float_linear
return texture(map,uv);
#else
vec2 size=vec2(textureSize(map,0));
vec2 uH=1.0/size;

uv=uv*size-0.5;
vec2 f=fract(uv);
uv=floor(uv)+0.5;

vec4 s1=texture(map,(uv+vec2(0,0))*uH);
vec4 s2=texture(map,(uv+vec2(1,0))*uH);
vec4 s3=texture(map,(uv+vec2(0,1))*uH);
vec4 s4=texture(map,(uv+vec2(1,1))*uH);

return mix(mix(s1,s2,f.x),mix(s3,s4,f.x),f.y);
#endif
}
`,We=Te({uniforms:{environmentRotation:n.uniform("mat3",[1,0,0,0,1,0,0,0,1]),envMap:n.uniform("sampler2D"),envMapDistribution:n.uniform("sampler2D"),backgroundMap:n.uniform("sampler2D"),backgroundMapTransform:n.uniform("vec4",[1,0,1,0]),backgroundMapRotation:n.uniform("mat3",[1,0,0,0,1,0,0,0,1]),groundedBackgroundParams:n.uniform("vec4"),groundedBackgroundCenter:n.uniform("vec2")},main:b`
vec2 fo(vec3 hh){
float phi=mod(atan(-hh.z,-hh.x),TWOPI);
float theta=acos(clamp(hh.y,-1.0,1.0));
return vec2(phi*0.5*INVPI,theta*INVPI);
}

vec2 di(vec3 qp){
return fo(transpose(environmentRotation)*qp);
}

float vu(float u,out int vOffset,out float pdf){
ivec2 size=textureSize(envMap,0);

int left=0;
int right=size.y+1; 
while(left<right){
int mid=(left+right)>>1;
float s=texelFetch(envMapDistribution,ivec2(0,mid),0).x;
if(s<=u){
left=mid+1;
}else{
right=mid;
}
}
vOffset=left-1;

vec2 s0=texelFetch(envMapDistribution,ivec2(0,vOffset),0).xy;
vec2 s1=texelFetch(envMapDistribution,ivec2(0,vOffset+1),0).xy;

pdf=s0.y;

return(float(vOffset)+(u-s0.x)/(s1.x-s0.x))/float(size.y);
}

float vt(float u,int vOffset,out float pdf){
ivec2 size=textureSize(envMap,0);

int left=0;
int right=size.x+1; 
while(left<right){
int mid=(left+right)>>1;
float s=texelFetch(envMapDistribution,ivec2(1+mid,vOffset),0).x;
if(s<=u){
left=mid+1;
}else{
right=mid;
}
}
int sS=left-1;

vec2 s0=texelFetch(envMapDistribution,ivec2(1+sS,vOffset),0).xy;
vec2 s1=texelFetch(envMapDistribution,ivec2(1+sS+1,vOffset),0).xy;

pdf=s0.y;

return(float(sS)+(u-s0.x)/(s1.x-s0.x))/float(size.x);
}

float envMapSolidAnglePdf(vec2 partialPdf,float v){
if(!(v>0.0&&v<1.0)){return 0.0;}
float sinTheta=sin(min(v,1.0-v)*PI);
return partialPdf.x*partialPdf.y*INVPI2/(2.0*sinTheta);
}

vec3 sJ(vec2 random,out vec2 uv,out float pdf){
vec2 partialPdf;
int vOffset;

uv.y=vu(random.x,vOffset,partialPdf.y);
uv.x=vt(random.y,vOffset,partialPdf.x);

float phi=uv.x*TWOPI;
float theta=uv.y*PI;
float cI=cos(theta);
float sinTheta=sin(theta);
float BL=cos(phi);
float Cj=sin(phi);

vec3 dir=vec3(-sinTheta*BL,cI,-sinTheta*Cj);

pdf=envMapSolidAnglePdf(partialPdf,uv.y);

return environmentRotation*dir;
}

float envMapPdf(vec2 uv){
vec2 size=vec2(textureSize(envMap,0));

ivec2 pixel=clamp(ivec2(uv*size),ivec2(0),ivec2(size)-ivec2(1));

float zn=texelFetch(envMapDistribution,ivec2(1+pixel.x,pixel.y),0).y;
float zo=texelFetch(envMapDistribution,ivec2(0,pixel.y),0).y;

return envMapSolidAnglePdf(vec2(zn,zo),uv.y);
}

float dJ(vec3 point,float height,float radius){
float gL=length(point);
if(gL<0.00001){
return-radius;
}

float ke=radius*point.y/gL;
float jS=-1.5*height;
float surfaceRadius;
if(ke>=0.0){
surfaceRadius=radius;
}else if(ke<jS){
surfaceRadius=-height*gL/point.y;
}else{
float factor=1.0
-ke*ke/(3.0*jS*jS);
surfaceRadius=radius*factor;
}
return gL-surfaceRadius;
}

vec3 fC(vec3 origin,vec3 d){
#ifdef USE_GROUNDED_BACKGROUND
float height=groundedBackgroundParams.x;
float radius=groundedBackgroundParams.y;
float Ei=groundedBackgroundParams.z;
vec3 bY=normalize(d);
vec3 bD=origin-vec3(
groundedBackgroundCenter.x,
Ei+height,
groundedBackgroundCenter.y
);

float fk=dot(bD,bY);
float aV=fk*fk
-dot(bD,bD)+radius*radius;
if(aV>0.0){
float cK=-fk+sqrt(aV);
if(
cK>0.0
&&dJ(bD,height,radius)<=0.0
){
vec3 rJ=bD+bY*cK;
if(rJ.y>=0.0){
return normalize(rJ);
}

if(bY.y<-0.00001&&radius>1.5*height){
float jw=(-height-bD.y)/bY.y;
vec3 rB=bD+bY*jw;
float se=(2.0/3.0)
*sqrt(radius*radius-2.25*height*height);
if(jw>0.0&&length(rB.xz)<=se){
return normalize(rB);
}
}

float cV=0.0;
for(int i=0;i<14;i++){
float fV=(cV+cK)*0.5;
vec3 tX=bD+bY*fV;
if(dJ(tX,height,radius)>0.0){
cK=fV;
}else{
cV=fV;
}
}
vec3 hit=bD+bY*((cV+cK)*0.5);
return normalize(hit);
}
}
#endif
return d;
}

vec4 cE(vec3 origin,vec3 d){
d=fC(origin,d);
#ifdef USE_BACKGROUND
vec4 t=backgroundMapTransform;
d=vec3(t.x*d.x-t.y*d.z,d.y,t.y*d.x+t.x*d.z);
vec4 ba=textureLinear(backgroundMap,fo(transpose(backgroundMapRotation)*d));
return vec4(ba.rgb*t.z,ba.a);
#else
return textureLinear(backgroundMap,di(d));
#endif
}`});function Zt(o={},e=!1){return b`
float emissiveHitMisWeight(SurfaceInteraction si,Path path){

float EL=dot(si.faceNormal,-path.ray.d);
if(EL<=0.0&&fetchMatData(si.materialIndex*MAT_DATA_SIZE+MAT_ROW_ALPHA).z<0.5)return 0.0;
#ifdef HAS_EMISSIVE_LIGHTS
if(!path.fromEye&&emissiveWeightTotal>0.0){
vec3 emission=fetchMatData(si.materialIndex*MAT_DATA_SIZE+MAT_ROW_EMISSION).rgb;
float value=dot(emission,vec3(.2126,.7152,.0722)),cosine=dot(si.faceNormal,-path.ray.d);
if(value>0.0&&cosine>0.0){float d=distance(si.position,path.ray.o);return aH(path.scatteringPdf,value/emissiveWeightTotal*d*d/cosine);}
}
#endif
return 1.0;
}

vec3 tv(SurfaceInteraction si,OpenPbrResolvedMaterial mat,OpenPbrPreparedBsdf prepared,inout Path path,vec3 ffnormal,bool isSurface){
float occluded=1.0;
vec3 pT=vec3(sample2D(bb(LIGHT_POSITION)),sample1D(bb(LIGHT_SELECT)));

LightSampleRec lightSample;
sampleLight(si.position,pT,lightSample,false);${o.sample0??""}
${e?`  if(dispersionWavelengths==1){
lightSample.emission=sampling_spectral_rgb_filter(lightSample.emission,pathChannel);
}`:"  lightSample.emission=sampling_spectral_rgb_filter(lightSample.emission,pathChannel);"}

vec3 lightDir=lightSample.direction;
vec3 uI=-path.ray.d;
float lightPdf=lightSample.pdf;

float cosThetaL=dot(ffnormal,lightDir);
#ifdef USE_COAT_NORMAL_FRAMES
if(isSurface&&mat.coatNormalEnabled){cosThetaL=dot(mat.geometricNormal,lightDir);}
#endif

if(lightPdf<=0.0||max(max(lightSample.emission.x,lightSample.emission.y),lightSample.emission.z)<=0.0){
return vec3(0.0);
}

${e?`  
if(dispersionWavelengths!=1){
lightSample.emission=sampling_spectral_rgb_filter(lightSample.emission,pathChannel);
}
`:""}  float scatteringPdf=0.0;
vec3 f=vec3(0.0);
if(isSurface){
if(cosThetaL<=0.0&&mat.transmissionWeight<=0.0&&mat.subsurfaceWeight<=0.0){
return vec3(0.0);
}
f=openpbr_eval_prepared(prepared,lightDir,scatteringPdf);
}
else{
scatteringPdf=bf(
dot(uI,lightDir),
si.mediumAnisotropy
);
f=vec3(scatteringPdf);
}

if(scatteringPdf<=0.0||max(max(f.x,f.y),f.z)<=0.0){
return vec3(0.0);
}

Ray pS;
vec3 cB=si.position;
if(isSurface&&dot(si.faceNormal,lightDir)*dot(si.faceNormal,path.ray.d)>0.0){
cB-=lightDir*surfaceRayRoundoff(si.position,path.ray.o);
}else if(isSurface){
cB=offsetSurfaceRay(si.position,si.faceNormal,lightDir,path.ray.o);
const float shadowTerminatorCutoff=0.1;
float dL=dot(si.normal,lightDir);
#ifdef USE_COAT_NORMAL_FRAMES
if(mat.coatNormalEnabled){dL=dot(si.faceNormal,lightDir);}
#endif
vec3 geometricNormal=dL<0.0?-si.faceNormal:si.faceNormal;
dL=abs(dL);
float jv=dot(geometricNormal,lightDir);
float sw=dL<shadowTerminatorCutoff
?clamp(
2.0-(jv+dL)/shadowTerminatorCutoff,
0.0,
1.0
)
:clamp(1.0-jv/shadowTerminatorCutoff,0.0,1.0);
cB+=si.shadowOffset*sw;
}
float uh=lightSample.dist-dot(cB-si.position,lightDir);
vec3 tj=lightDir;
if(lightSample.sourceType==1){
vec3 endpoint=si.position+lightDir*lightSample.dist;
endpoint=offsetSurfaceRay(endpoint,lightSample.normal,-lightDir,si.position);
tj=normalize(endpoint-cB);
uh=distance(endpoint,cB);
}
initRay(pS,cB,tj);
if(intersectSceneShadow(pS,uh,si.triangleIndex,si.instanceIndex)){
return vec3(0.0);
}

#ifdef USE_ENVMAP

if(isSurface&&cosThetaL<0.0&&lightSample.sourceType==0){
vec4 background=cE(pS.o,lightDir);
lightSample.emission=sampling_spectral_rgb_filter(background.rgb*background.a,pathChannel);
}
#endif

float misWeight=lightSample.isDelta
?1.0
:aH(lightPdf,scatteringPdf);
${o.sample1??""}  return misWeight>0.0
?misWeight*lightSample.emission*f/lightPdf
:vec3(0.0);
}

#ifdef USE_COAT_NORMAL_FRAMES
vec3 eZ(vec3 tP,vec3 face,vec3 view){
bool front=dot(face,view)>=0.0;
vec3 BQ=front?face:-face;
vec3 wh=front?tP:-tP;
if(dot(tP,face)<=0.0||dot(wh,view)<=1e-6){return BQ;}
return wh;
}
#endif
void SampleMaterial(inout SurfaceInteraction si,OpenPbrResolvedMaterial mat,inout Path path){
vec3 BZ=vec3(sample2D(bb(BSDF_DIRECTION)),sample1D(bb(BSDF_LOBE)));
#ifdef USE_COAT_NORMAL_FRAMES
vec3 originalFace=si.faceNormal;
vec3 pZ=si.normal;
#endif
float ndv1=-dot(si.faceNormal,path.ray.d);
float ze=-dot(si.normal,path.ray.d);
if((mat.transmissionWeight>0.0||mat.subsurfaceWeight>0.0)&&mat.thinWalled){

if(ndv1<0.0){
si.faceNormal=-si.faceNormal;
ndv1=-ndv1;
}
if(ze<0.0){
si.normal=-si.normal;
ze=-ze;
}
}

bool uq=ndv1>=0.0&&ze<0.0;
float ndv=uq?ndv1:ze;
vec3 normal=uq?si.faceNormal:si.normal;

mat.inside=ndv<=0.0&&!mat.thinWalled;

mat.relativeIor=ndv>0.0?(1.0/mat.specularIor):mat.specularIor;
vec3 ffnormal=ndv>=0.0?normal:-normal;
#ifdef USE_COAT_NORMAL_FRAMES
if(mat.coatNormalEnabled){
vec3 view=-path.ray.d;
float gX=dot(originalFace,view);
mat.geometricNormal=gX>=0.0?originalFace:-originalFace;
ffnormal=eZ(pZ,originalFace,view);
mat.coatNormal=eZ(si.coatNormal,originalFace,view);
mat.inside=gX<=0.0&&!mat.thinWalled;
mat.relativeIor=(gX>0.0||mat.thinWalled)?1.0/mat.specularIor:mat.specularIor;
}
#endif

float scatteringPdf;
vec3 cO;
path.scatteringIsDelta=false;
bool mediumSampled=false;
bool crossedBoundary=false;
OpenPbrPreparedBsdf prepared;

#ifdef HAS_MEDIUM
int mediumType=si.mediumType;
float d=distance(si.position,path.ray.o);
vec3 rh=path.ray.o;
vec3 extinction=si.mediumExtinction;
vec3 scattering=min(si.mediumScattering,extinction);
float zc=max(max(extinction.x,extinction.y),extinction.z);
if(mediumType>0&&zc>0.0){

int qU=min(int(sample1D(bb(MEDIUM_CHANNEL))*3.0),2);
float gw=extinction[qU];
float jO=gw>0.0
?min(-log(max(sample1D(bb(MEDIUM_DISTANCE)),1e-7))/gw,d)
:d;
mediumSampled=jO<d;
vec3 transmittance=exp(-extinction*jO);
vec3 density=mediumSampled
?extinction*transmittance
:transmittance;
float mediumPdf=max(
(density.x+density.y+density.z)/3.0,
1e-8
);
if(mediumSampled){
path.beta*=transmittance*scattering/mediumPdf;

if(all(equal(path.beta,vec3(0.0)))){path.abort=true;return;}

path.ray.o=rh+jO*path.ray.d;
si.position=path.ray.o;

si.triangleIndex=-1;
si.instanceIndex=-1;
path.li+=tv(si,mat,prepared,path,ffnormal,false)*path.beta;

cO=ei(
-path.ray.d,
si.mediumAnisotropy,
sample2D(bb(PHASE_DIRECTION))
);
scatteringPdf=bf(
dot(cO,-path.ray.d),
si.mediumAnisotropy
);
}
else{
path.beta*=transmittance/mediumPdf;

if(all(equal(path.beta,vec3(0.0)))){path.abort=true;return;}
}
}
#endif

if(!mediumSampled){

vec3 surfaceEmission=sampling_spectral_rgb_filter(mat.emission,pathChannel);
${o.sample2??""}path.li+=emissiveHitMisWeight(si,path)*surfaceEmission*path.beta;${o.sample3??""}
if(mat.materialType==UNLIT){
path.abort=true;
return;
}
vec3 ul=vec3(0.0);
#ifdef USE_TANGENT
ul=si.tangent;
#endif
mat.directionTangent=si.directionTangent;
mat.directionBitangent=si.directionBitangent;
mat.geometryTangent=si.geometryTangent;
mat.geometryBitangent=si.geometryBitangent;
prepared=cf(ul,mat,-path.ray.d,ffnormal);
path.li+=tv(si,mat,prepared,path,ffnormal,true)*path.beta;
${o.sample4??""}    
bool isNextRefraction;
vec3 f=openpbr_sample_prepared(
prepared,
BZ,
cO,
scatteringPdf,
isNextRefraction
);

path.scatteringIsDelta=!prepared.material.thinWalled&&
abs(prepared.material.relativeIor-1.0)<=1e-6&&
prepared.probabilities[OPENPBR_LOBE_TRANSMISSION]>=1.0-1e-6;

if(!(scatteringPdf>0.0)||any(isnan(f))||any(isinf(f))||
dot(cO,cO)<0.5){
path.scatteringPdf=0.0;
path.abort=true;
return;
}
${o.sample5??""}    path.beta*=f/scatteringPdf;

if(all(equal(path.beta,vec3(0.0)))){path.abort=true;return;}
crossedBoundary=!mat.thinWalled&&
isNextRefraction;
path.isNextRefraction=isNextRefraction;
vec3 aL=path.ray.o;
if(isNextRefraction){
path.ray.o=aq(si.position,cO,aL);
}else{
#ifdef USE_COAT_NORMAL_FRAMES
path.ray.o=offsetSurfaceRay(si.position,originalFace,cO,aL);
#else
path.ray.o=offsetSurfaceRay(si.position,si.faceNormal,cO,aL);
#endif
}
}

path.scatteringPdf=scatteringPdf;
initRay(path.ray,path.ray.o,cO);
if(mediumSampled){${o.sample6??""}
path.isNextRefraction=false;
}
path.fromEye=false;

#ifdef HAS_MEDIUM

if(!mediumSampled&&crossedBoundary&&mat.mediumType>0){
if(ndv1>=0.0){

si.mediumType=si.materialIndex+1;
si.mediumExtinction=mat.mediumExtinction;
si.mediumScattering=mat.mediumScattering;
path.scatteringMediumEntered=path.scatteringMediumEntered||any(greaterThan(mat.mediumScattering,vec3(0.0)));
si.mediumAnisotropy=mat.mediumAnisotropy;
}
else if(si.mediumType==si.materialIndex+1){
si.mediumType=0;
si.mediumExtinction=vec3(0.0);
si.mediumScattering=vec3(0.0);
si.mediumAnisotropy=0.0;
}
}
#endif
}
`}Zt();const Rr=`
vec4 eH(int i){return fetchData(emissiveLightData,i,emissiveLightColumns);}
void rf(vec3 x,vec3 rnd,inout LightSampleRec ls){
ls.pdf=0.0;ls.isDelta=false;ls.sourceType=0;ls.sourceIndex=-1;
if(emissiveChoiceCount<=0)return;
float scaled=rnd.z*float(emissiveChoiceCount);int column=min(int(scaled),emissiveChoiceCount-1);
vec4 first=eH(emissiveChoiceOffset+column);
int chosen=fract(scaled)<first.x?column:floatBitsToInt(first.y);
vec4 choice=eH(emissiveChoiceOffset+chosen);int kind=floatBitsToInt(choice.z),index=floatBitsToInt(choice.w);
float pmf=eH(emissivePmfOffset+chosen).x;
if(kind==1){
#ifdef USE_ENVMAP
jM(rnd.xy,ls);ls.pdf*=pmf;
#endif
}else if(kind==2){
#ifdef NUM_LIGHTS
Light light=fetchLight(index);

ls.sourceType=2;ls.sourceIndex=index;
sampleAnalyticLight(light,x,rnd.xy,ls);ls.pdf*=pmf;
#endif
}else if(kind==3){
vec4 a=eH(index*6),b=eH(index*6+1),c=eH(index*6+2);
vec4 d=eH(index*6+3),e=eH(index*6+4),f=eH(index*6+5);
float u=sqrt(rnd.x);vec3 bary=vec3(1.0-u,u*(1.0-rnd.y),u*rnd.y);
vec3 p=a.xyz*bary.x+b.xyz*bary.y+c.xyz*bary.z;
ls.normal=normalize(cross(b.xyz-a.xyz,c.xyz-a.xyz));ls.direction=normalize(p-x);ls.dist=distance(x,p);
float cosine=dot(ls.normal,-ls.direction);if(cosine<=0.0)return;
OpenPbrResolvedMaterial m;
getMaterial(m,int(c.w),bary.x*d.xy+bary.y*d.zw+bary.z*e.xy,bary.x*e.zw+bary.y*f.xy+bary.z*f.zw,0,vec3(1.0));
ls.emission=m.emission;ls.pdf=pmf*ls.dist*ls.dist/max(b.w*cosine,1e-8);ls.sourceType=1;ls.sourceIndex=index;
}
}
`,Kt=b`
#ifdef NUM_LIGHTS
void fq(
in Light light,
in vec3 shadingPoint,
in vec2 samplePoint,
inout LightSampleRec result
){
vec3 rM=light.position-shadingPoint;
float am=length(rM);
if(light.radius<=0.0){
if(am<=1e-6){
result.direction=vec3(0.0,0.0,1.0);
result.normal=vec3(0.0,0.0,-1.0);
result.dist=0.0;
result.pdf=1.0;
result.emission=vec3(0.0);
result.isDelta=true;
return;
}
result.direction=rM/am;
result.normal=-result.direction;
result.dist=am;
result.pdf=1.0;
result.emission=light.emission/max(am*am,1e-8);
result.isDelta=true;
return;
}
float radius=max(light.radius,1e-6);
result.isDelta=false;
vec3 direction;

if(am<=radius){
float z=1.0-2.0*samplePoint.x;
float dN=sqrt(max(0.0,1.0-z*z));
float azimuth=TWOPI*samplePoint.y;
direction=vec3(dN*cos(azimuth),dN*sin(azimuth),z);
result.pdf=INV4PI;
}
else{
vec3 axis=rM/am;
float rI=min(
1.0,
radius*radius/(am*am)
);
float AY=sqrt(max(0.0,1.0-rI));

float oQ=rI/(1.0+AY);
float pX=samplePoint.x*oQ;
float cosine=1.0-pX;
float zP=sqrt(max(0.0,pX*(2.0-pX)));
float azimuth=TWOPI*samplePoint.y;
vec3 tangent;
vec3 bitangent;
sampling_orthonormal_basis(axis,tangent,bitangent);
direction=axis*cosine
+tangent*(zP*cos(azimuth))
+bitangent*(zP*sin(azimuth));
result.pdf=1.0/max(TWOPI*oQ,1e-8);
}

float kS=dot(direction,rM);
float aV=kS*kS
-dot(rM,rM)+radius*radius;
float root=sqrt(max(0.0,aV));
float cV=kS-root;
float cK=kS+root;
result.dist=cV>1e-6?cV:cK;
result.direction=direction;
vec3 surfacePoint=shadingPoint+direction*result.dist;
result.normal=normalize(surfacePoint-light.position);
result.emission=light.emission;
}

void bI(
in Light light,
in vec3 surfacePoint,
in vec3 lowerLeft,
inout LightSampleRec result
){
#ifdef NUM_MAPS
if(light.textureIndex>=0){
float width=length(light.u);
float height=length(light.v);
vec3 ev=surfacePoint-lowerLeft;
vec2 uv=vec2(
dot(ev,light.u/width)/width,
dot(ev,light.v/height)/height
);
result.emission*=sampleMap(light.textureIndex,uv).rgb;
}
#endif
}

void lZ(
in Light light,
in vec3 shadingPoint,
in vec2 samplePoint,
inout LightSampleRec result
){
vec3 normal=normalize(cross(light.u,light.v));
vec3 lowerLeft=light.position-0.5*(light.u+light.v);
float spread=clamp(light.spread,0.0,1.0);

if(spread<=0.001){
float hg=dot(normal,shadingPoint-light.position);
vec3 surfacePoint=shadingPoint-normal*hg;
vec3 ev=surfacePoint-lowerLeft;
float width=length(light.u);
float height=length(light.v);
vec2 uv=vec2(
dot(ev,light.u/width)/width,
dot(ev,light.v/height)/height
);
if(hg<=0.0||any(lessThan(uv,vec2(0.0)))
||any(greaterThan(uv,vec2(1.0)))){
result.emission=vec3(0.0);
result.pdf=0.0;
return;
}
result.direction=-normal;
result.dist=hg;
result.normal=normal;
result.emission=light.emission;
result.pdf=1.0;
result.isDelta=true;
bI(light,surfacePoint,lowerLeft,result);
return;
}

vec3 surfacePoint=lowerLeft
+light.u*samplePoint.x
+light.v*samplePoint.y;
vec3 offset=surfacePoint-shadingPoint;
float ap=dot(offset,offset);
result.dist=sqrt(ap);
result.direction=offset/result.dist;
result.normal=normal;
float aW=dot(-result.direction,normal);
float sN=cos(0.5*PI*spread);
if(aW<=0.0||aW<sN){
result.emission=vec3(0.0);
result.pdf=0.0;
return;
}
result.emission=light.emission;
result.pdf=ap/max(light.area*aW,1e-8);
bI(light,surfacePoint,lowerLeft,result);
}

void gY(
in Light light,
in vec3 shadingPoint,
inout LightSampleRec result
){
result.direction=normalize(-light.u);
result.normal=-result.direction;
result.emission=light.emission;
result.dist=INF;
result.pdf=1.0;
result.isDelta=true;
}

void lY(in Light light,in vec3 shadingPoint,in vec2 samplePoint,inout LightSampleRec result){
float r=sqrt(samplePoint.x),phi=TWOPI*samplePoint.y;
vec3 surfacePoint=light.position+light.u*(r*cos(phi))+light.v*(r*sin(phi));
vec3 normal=normalize(cross(light.u,light.v));
vec3 offset=surfacePoint-shadingPoint;
float ap=dot(offset,offset);
result.dist=sqrt(ap);result.direction=offset/max(result.dist,1e-8);result.normal=normal;
float aW=dot(-result.direction,normal);
if(aW<=0.0){result.emission=vec3(0.0);result.pdf=0.0;return;}
result.emission=light.emission;result.pdf=ap/max(light.area*aW,1e-8);
}

void jb(in Light light,in vec3 shadingPoint,in vec2 samplePoint,inout LightSampleRec result){
vec3 axis=normalize(light.u),wG=normalize(light.v),AE=normalize(cross(axis,wG));
float phi=TWOPI*samplePoint.y;vec3 normal=wG*cos(phi)+AE*sin(phi);
vec3 surfacePoint=light.position+light.u*(samplePoint.x-.5)+normal*light.radius;
vec3 offset=surfacePoint-shadingPoint;float ap=dot(offset,offset);
result.dist=sqrt(ap);result.direction=offset/max(result.dist,1e-8);result.normal=normal;
float aW=dot(-result.direction,normal);
if(aW<=0.0){result.emission=vec3(0.0);result.pdf=0.0;return;}
result.emission=light.emission;result.pdf=ap/max(light.area*aW,1e-8);
}

void mb(
in Light light,
in vec3 shadingPoint,
in vec2 samplePoint,
inout LightSampleRec result
){
fq(light,shadingPoint,samplePoint,result);
vec3 surfacePoint=shadingPoint+result.direction*result.dist;
result.emission*=evaluateSpotEmissionMultiplier(
light,
normalize(shadingPoint-surfacePoint)
);
}

void sampleAnalyticLight(
in Light light,
in vec3 shadingPoint,
in vec2 samplePoint,
inout LightSampleRec result
){
int bR=int(light.type);
#ifdef HAS_RECT_LIGHTS
if(bR==RECT_LIGHT){
lZ(light,shadingPoint,samplePoint,result);
return;
}
#endif
#ifdef HAS_SPHERE_LIGHTS
if(bR==SPHERE_LIGHT){
fq(light,shadingPoint,samplePoint,result);
return;
}
#endif
#ifdef HAS_SPOT_LIGHTS
if(bR==SPOT_LIGHT){
mb(light,shadingPoint,samplePoint,result);
return;
}
#endif
#ifdef HAS_DIRECTIONAL_LIGHTS
if(bR==DIRECTIONAL_LIGHT){
gY(light,shadingPoint,result);
}
#endif
#ifdef HAS_DISK_LIGHTS
if(bR==5){lY(light,shadingPoint,samplePoint,result);return;}
#endif
#ifdef HAS_CYLINDER_LIGHTS
if(bR==6){jb(light,shadingPoint,samplePoint,result);return;}
#endif
}
#endif

void jM(in vec2 samplePoint,inout LightSampleRec result){
vec2 uv;
result.direction=sJ(samplePoint,uv,result.pdf);
result.emission=textureLinear(envMap,uv).rgb;
result.dist=INF;
}

#ifdef HAS_EMISSIVE_LIGHTS
${Rr}
#endif

void sampleLight(
in vec3 shadingPoint,
in vec3 randomSampleValue,
inout LightSampleRec result,
bool yg
){
#ifdef HAS_EMISSIVE_LIGHTS
rf(shadingPoint,randomSampleValue,result);return;
#endif
result.sourceType=0;result.sourceIndex=-1;
result.isDelta=false;
float selector=randomSampleValue.z;
bool mV=false;
#ifdef USE_ENVMAP
mV=selector<envLightSelectionPmf;
if(mV){
jM(randomSampleValue.xy,result);
result.pdf*=envLightSelectionPmf;
}
#endif

#ifdef NUM_LIGHTS
if(!mV){
int kL=NUM_LIGHTS-1;
for(int index=0;index<NUM_LIGHTS;index++){
if(selector<fetchLight(index).selectionCdf){
kL=index;
break;
}
}
result.sourceType=2;result.sourceIndex=kL;
Light vc=fetchLight(kL);
sampleAnalyticLight(
vc,
shadingPoint,
randomSampleValue.xy,
result
);
result.pdf*=vc.selectionPmf;
}
#endif
}
`,Ir=b`
#if defined(HAS_TRANSMISSION) || defined(HAS_ALPHA)
if(!si.isTransparency&&BOUNCES<16&&depth*2>BOUNCES){
path.abort=true;
return;
}
#endif
`,Or=b`
for(int Es=0;Es<BOUNCES;Es++){{
if(path.abort){
return vec4(path.li,path.alpha);
}
bounce(path,depth,si,mat,outAux);
}}
`,wr=b`
bool isOpaque=!si.isTransparency;
int activeBounceLimit=min(BOUNCES,bounceLimit);
for(int idx=0;idx<min(BOUNCES*3, ${Fe});idx++){
if(isOpaque&&idx>activeBounceLimit){
path.abort=true;
}
if(path.abort){
return vec4(path.li,path.alpha);
}
bounce(path,depth,si,mat,outAux);
}
`;function at(...o){const e=o[0]?.channelIndependentLight??!1,t=o[0]?.shareSpectralPrefix??!1,a={path:["Path","path"],si:["SurfaceInteraction","si"],mat:["OpenPbrResolvedMaterial","mat"],aux:["RayTraceAuxiliary","outAux"],depth:["int","depth"],event:["int","idx"],ignored:["bool","sampleIgnored"],opaque:["bool","isOpaque"],...Ar},r=Aa()?.fragment(typeof o[0]=="object"?[]:o)?.fragments,l=qt(r),f=jt(r),s=Zt(r,e),m=Wt();return new N({name:"rayTraceFrag",outputs:["color","albedo","normal","moments"],defines:{BOUNCES:2},uniforms:{emissiveLightData:n.uniform("sampler2D"),emissiveLightColumns:n.uniform("int"),emissiveChoiceOffset:n.uniform("int"),emissiveChoiceCount:n.uniform("int"),emissivePmfOffset:n.uniform("int"),emissiveWeightTotal:n.uniform("float",0),cameraApertureRadius:n.uniform("float",0),cameraFocusDistance:n.uniform("float",10),viewProjectionInv:n.uniform("mat4"),projectionInv:n.uniform("mat4"),viewInv:n.uniform("mat4"),transmissiveOutputAlphaMin:n.uniform("float"),openPbrEnergyLut:n.uniform("sampler2D"),viewportSize:n.uniform("vec2"),spectralChannel:n.uniform("int",0),bevelEnabled:n.uniform("bool",!0),dispersionWavelengths:n.uniform("int",3),bounceLimit:n.uniform("int",8)},includes:[f,l,te,ae,We],main:b`
${He}

${Ve}
${ae.main}

${Jt}

${f.main}

${Ge}

${l.main}
${te.main}
${We.main}

${lt}
${Ea}
${Vt}

float tM;
float pathWavelength;
int tL;
int pathChannel;

${Kt}
${""}${s}

${ct}
struct RayTraceAuxiliary{

vec3 albedo;
vec3 normal;
bool isBlank;

bool isShadowCatcher;
};

${t?Er+Tr("spSurface",a):""}void ${t?"shadeSurfaceVertex":"bounce"}(inout Path path,inout int depth,inout SurfaceInteraction si,inout OpenPbrResolvedMaterial mat,inout RayTraceAuxiliary outAux${t?", out bool sampleIgnored":""}){${t?`
  sampleIgnored = false;`:""}
samplingBounce=uint(max(depth,0));

${m?Ir:""}

bool isShadowCatcher=mat.materialType==SHADOW_CATCHER;
if(isShadowCatcher){
if(path.fromEye){

outAux.albedo=vec3(1.0);
outAux.normal=dot(si.normal,path.ray.d)>0.0?-si.normal:si.normal;
si.hit=false;
outAux.isShadowCatcher=true;
}
else{

#ifdef USE_ENVMAP
if(path.isNextRefraction){

vec4 bg=cE(path.ray.o,path.ray.d);
bg.rgb=sampling_spectral_rgb_filter(bg.rgb,pathChannel);
float da=path.scatteringIsDelta?1.0
:aH(path.scatteringPdf,
envMapPdf(di(path.ray.d))*envLightSelectionPmf);
path.li+=da*path.beta*bg.rgb*bg.a;
path.alpha=max(path.alpha,bg.a);
}
else{
vec2 Ba=di(path.ray.d);
vec3 emission=textureLinear(envMap,Ba).rgb;
emission=sampling_spectral_rgb_filter(emission,pathChannel);
path.li+=path.beta*emission*
aH(
path.scatteringPdf,
envMapPdf(Ba)*envLightSelectionPmf
);
}
#else
vec4 bg=cE(path.ray.o,path.ray.d);
bg.rgb=sampling_spectral_rgb_filter(bg.rgb,pathChannel);
path.li+=path.beta*bg.rgb*bg.a;
#endif
path.abort=true;
return;
}
}

if(!si.hit){

vec4 bg=cE(path.ray.o,path.ray.d);

bg.rgb=sampling_spectral_rgb_filter(bg.rgb,pathChannel);
if(path.fromEye){
path.li=bg.rgb*bg.a;
path.alpha=bg.a;

outAux.isBlank=bg.a<0.01;
}
else{
Ray cam=dj(v_Texcoord+xS());
bool qk=dot(cam.d,path.ray.d)>0.0;
if(transmissiveOutputAlphaMin<1.0){
if(qk){
path.alpha=max(path.alpha,bg.a);
}else{
path.alpha=1.0;
}
}
#if !defined(USE_ENVMAP)

if(qk){
path.li+=path.beta*aH(path.scatteringPdf,1.0)*bg.rgb;
}
#endif
}
path.abort=true;
return;
}

${t?"  sampleIgnored = false;":"  bool sampleIgnored = false;"}
if((mat.materialType==STANDARD||mat.materialType==UNLIT)){
if(transmissiveOutputAlphaMin<1.0){

float alpha=max(1.0-mat.transmissionWeight,1.0-pow(1.0-transmissiveOutputAlphaMin,float(depth)));
path.alpha=max(alpha,path.alpha);
}
float alpha=mat.alpha;
if(alpha<1.0){

path.alpha=max(path.alpha,alpha);
if(cA(3u)>alpha){
sampleIgnored=true;
}
}
if(!sampleIgnored){
SampleMaterial(si,mat,path);
}
else{
path.ray.o=aq(si.position,path.ray.d,path.ray.o);
}
}

if(!si.albedoSampled&&!sampleIgnored){

if((mat.materialType==STANDARD||mat.materialType==UNLIT)&&
!(mat.transmissionWeight>0.5||
(mat.specularRoughness<=0.02&&mat.baseMetalness>0.98))){

outAux.albedo=mat.baseColor;
outAux.normal=dot(si.normal,si.position-vec3(viewInv[3]))>0.0
?-si.normal
:si.normal;
si.albedoSampled=true;
}
if(depth>4){
si.albedoSampled=true;
}
}

#ifdef USE_RR
int zO=path.scatteringMediumEntered?RR_MAX:2;
if(depth>=zO&&!sampleIgnored){

float sr=max(max(path.beta.x,path.beta.y),path.beta.z);
float q=max(0.0,1.0-sr);
if(sample1D(bb(RUSSIAN_ROULETTE))<q){

path.alpha=1.0;
path.abort=true;
}
else{
path.beta/=1.0-q;
}
}
#endif

if(path.abort){
return;
}

${t?`  return;
}
void tm(inout Path path,inout int depth,inout SurfaceInteraction si,inout OpenPbrResolvedMaterial mat,bool sampleIgnored){
`:""}  
${t?"":`  intersectScene(path.ray,si,true,false);
getMaterial(mat,si.materialIndex,si.uv,si.uv1,si.instanceIndex,si.vertexColor);
si.isTransparency=mat.transmissionWeight>0.001||mat.subsurfaceWeight>0.001||mat.alpha<0.999;
`}

if(dispersionWavelengths==1&&si.hit&&mat.transmissionWeight>0.001&&mat.transmissionDispersionScale>0.001){
pathWavelength=tM;
pathChannel=tL;
}
if(mat.transmissionWeight>0.001&&pathWavelength>0.0){
mat.specularIor=sampling_cauchy_ior(
pathWavelength,
mat.specularIor,
mat.transmissionDispersionScale,
mat.dispersionAbbeNumber
);
}

if(sampleIgnored){
return;
}

bool iK=cA(3u)<mat.alpha;
#ifdef NUM_LIGHTS

LightSampleRec lightSample;
for(int i=0;i<NUM_LIGHTS;i++){

Light light=fetchLight(i);
float d=jz(path.ray,light,lightSample);
bool occluded=si.hit&&d>distance(si.position,path.ray.o);
if(d!=INF&&!(occluded&&iK)){
lightSample.pdf*=light.selectionPmf;
float misWeight=aH(path.scatteringPdf,lightSample.pdf);
lightSample.emission=sampling_spectral_rgb_filter(lightSample.emission,pathChannel);
${""}path.li+=misWeight*path.beta*lightSample.emission;${""}

path.alpha=1.0;
path.abort=true;
}
}
#endif

#ifdef USE_ENVMAP
if(!(si.hit&&iK)){
if(path.isNextRefraction){

vec4 bg=cE(path.ray.o,path.ray.d);
bg.rgb=sampling_spectral_rgb_filter(bg.rgb,pathChannel);
float da=path.scatteringIsDelta?1.0
:aH(path.scatteringPdf,
envMapPdf(di(path.ray.d))*envLightSelectionPmf);
path.li+=da*path.beta*bg.rgb*bg.a;
path.alpha=max(path.alpha,bg.a);
path.abort=true;
return;
}
vec2 uv=di(path.ray.d);
vec3 emission=textureLinear(envMap,uv).rgb;
float misWeight=aH(
path.scatteringPdf,
envMapPdf(uv)*envLightSelectionPmf
);
emission=sampling_spectral_rgb_filter(emission,pathChannel);
path.li+=path.beta*emission*misWeight;

#if !defined(USE_BACKGROUND)
path.alpha=1.0;
#endif
path.abort=true;
return;
}
#endif

depth++;
}

vec2 mS(float radius,float xi){
float x=0.25;
for(int iteration=0;iteration<10;iteration++){
float x2=x*x;
float x3=x2*x;
float nt=1.0-x;
float value=10.0*x2-20.0*x3+15.0*x2*x2-
4.0*x2*x3-xi;
float pw=20.0*x*nt*nt*nt;
if(abs(value)<1e-6||pw==0.0)break;
x=clamp(x-value/pw,0.0,1.0);
}
float kZ=x*radius;
return vec2(
kZ,
sqrt(max(radius*radius-kZ*kZ,0.0))
);
}

float bevelCubicPdf(float radius,float hz){
if(hz>=radius)return 0.0;
float falloff=radius-hz;
return falloff*falloff*falloff;
}

vec3 lT(SurfaceInteraction source,float radius){
vec3 geometricNormal=source.faceNormal;
if(dot(geometricNormal,source.vertexNormal)<0.0)geometricNormal=-geometricNormal;
vec3 tangent;
vec3 bitangent;
sampling_orthonormal_basis(geometricNormal,tangent,bitangent);
vec3 normalSum=vec3(0.0);

for(int jN=0;jN<BEVEL_SAMPLES;jN++){
vec2 tD=sample2D(CAMERA_BEVEL_BASE+uint(jN));
float cH=tD.x;
float sF=tD.y;
vec3 dD=geometricNormal;
vec3 gA=tangent;
vec3 eG=bitangent;
float hc=0.5;
float jG=0.25;
float hI=0.25;
if(cH<0.5){
cH*=2.0;
}
else if(cH<0.75){
vec3 qi=dD;
dD=gA;
gA=qi;
hc=0.25;
jG=0.5;
cH=(cH-0.5)*4.0;
}
else{
vec3 qi=dD;
dD=eG;
eG=qi;
hc=0.25;
hI=0.5;
cH=(cH-0.75)*4.0;
}

vec2 hV=mS(radius,sF);
float phi=TWOPI*cH;
vec3 vn=hV.x*
(cos(phi)*gA+sin(phi)*eG);
Ray ray;
initRay(
ray,
source.position+dD*hV.y+vn,
-dD
);
SurfaceInteraction hit;
intersectSceneBevel(
ray,
hit,
source.instanceIndex,
max(2.0*hV.y,EPS)
);
if(!hit.hit)continue;

float nC=hc*abs(dot(dD,hit.faceNormal));
float qa=jG*abs(dot(gA,hit.faceNormal));
float mn=hI*abs(dot(eG,hit.faceNormal));
float weight=nC/max(
nC*nC+qa*qa+
mn*mn,
1e-8
);
weight*=bevelCubicPdf(radius,distance(hit.position,source.position))/
max(bevelCubicPdf(radius,hV.x),1e-8);
normalSum+=weight*hit.vertexNormal;
}

if(dot(normalSum,normalSum)<=1e-12)return source.normal;
vec3 lG=normalize(normalSum);
vec3 result=source.normal+lG-source.vertexNormal;
return dot(result,result)>1e-12?normalize(result):source.normal;
}

vec4 cU(SurfaceInteraction si,Ray ray,OpenPbrResolvedMaterial mat,inout RayTraceAuxiliary outAux){
Path path;path.scatteringMediumEntered=false;
path.ray=ray;
path.li=vec3(0);
path.alpha=transmissiveOutputAlphaMin<1.0?0.0:1.0;
path.beta=vec3(1.0);
path.fromEye=true;${""}
path.scatteringPdf=0.0;
path.scatteringIsDelta=false;
path.isNextRefraction=false;
path.abort=false;
int depth=0;
${t?`  int spSlot=sL++;
if(spActive&&spChannel>1&&eU[spSlot].ready)return ui(spSlot,outAux);
bool isOpaque=!si.isTransparency;
bool sampleIgnored=false,spResume=false;
int spEvent=0;
if(spActive&&spChannel>1&&ge==spSlot){
int idx=0;
${Mr("spSurface",a)}
spEvent=idx;spResume=true;sM(path);
}
int activeBounceLimit=min(BOUNCES,bounceLimit);
for(int idx= ${m?"0":"spEvent"};idx< ${m?"BOUNCES":`min(BOUNCES*3, ${Fe})`};idx++){
${m?"    if (idx < spEvent) continue;":"    if (isOpaque && idx > activeBounceLimit) path.abort = true;"}
if(path.abort)break;
if(!spResume){
shadeSurfaceVertex(path,depth,si,mat,outAux,sampleIgnored);
if(!path.abort){
intersectScene(path.ray,si,true,false);
getMaterial(mat,si.materialIndex,si.uv,si.uv1,si.instanceIndex,si.vertexColor);
si.isTransparency=mat.transmissionWeight>0.001||mat.subsurfaceWeight>0.001||mat.alpha<0.999;
}
}
spResume=false;
if(!path.abort){
if(spActive&&mat.transmissionWeight>0.001&&gO(mat)){
${Pr("spSurface",a)}
ge=spSlot;sM(path);
}
tm(path,depth,si,mat,sampleIgnored);
}
}
return spFinish(spSlot,vec4(path.li,path.alpha),outAux);`:`${m?Or:wr}
return vec4(path.li,path.alpha);`}
}

vec4 ka(SurfaceInteraction si,Ray ray,OpenPbrResolvedMaterial mat,inout RayTraceAuxiliary outAux){
float coverage=clamp(mat.alpha,0.0,1.0);
if(!si.hit||(mat.materialType!=STANDARD&&mat.materialType!=UNLIT)||coverage>=1.0){
return cU(si,ray,mat,outAux);
}

Ray Ab=ray;
Ab.o=aq(si.position,ray.d,ray.o);
SurfaceInteraction lF=si;
lF.albedoSampled=false;
intersectScene(Ab,lF,false,false);
OpenPbrResolvedMaterial rR;
getMaterial(rR,lF.materialIndex,lF.uv,lF.uv1,lF.instanceIndex,lF.vertexColor);
RayTraceAuxiliary backAux=outAux;
if(lF.hit&&(rR.materialType==STANDARD||rR.materialType==UNLIT)){
backAux.albedo=rR.transmissionWeight>0.5
?vec3(1.0)
:rR.baseColor;
backAux.normal=dot(
lF.normal,
lF.position-vec3(viewInv[3])
)>0.0
?-lF.normal
:lF.normal;
lF.albedoSampled=rR.transmissionWeight>0.5;
}
vec4 back=cU(lF,Ab,rR,backAux);
if(coverage<=0.0){
outAux=backAux;
return back;
}

SurfaceInteraction Eh=si;
OpenPbrResolvedMaterial Bb=mat;
Bb.alpha=1.0;
RayTraceAuxiliary wk=outAux;
vec4 front=cU(Eh,ray,Bb,wk);
outAux.albedo=mix(backAux.albedo,wk.albedo,coverage);
vec3 aU=mix(backAux.normal,wk.normal,coverage);
outAux.normal=dot(aU,aU)>1e-12
?normalize(aU)
:vec3(0.0);
outAux.isBlank=backAux.isBlank&&wk.isBlank;
return mix(back,front,coverage);
}

vec4 integrator(Ray ray,out RayTraceAuxiliary outAux){

SurfaceInteraction si;
si.triangleIndex=-1;
si.instanceIndex=-1;
OpenPbrResolvedMaterial mat;

si.albedoSampled=false;
#ifdef HAS_MEDIUM
si.mediumType=0;
si.mediumExtinction=vec3(0.0);
si.mediumScattering=vec3(0.0);
si.mediumAnisotropy=0.0;
#endif

${t?`  if (spChannel == 1) {
`:""}  intersectScene(ray,si,false,true);
getMaterial(mat,si.materialIndex,si.uv,si.uv1,si.instanceIndex,si.vertexColor);
si.isTransparency=mat.transmissionWeight>0.001||mat.subsurfaceWeight>0.001||mat.alpha<0.999;

#ifdef HAS_BEVEL
if(bevelEnabled&&mat.bevel>0.0){
si.normal=lT(si,mat.bevel);
}
#endif

if(si.hit&&(mat.materialType==STANDARD||mat.materialType==UNLIT)){
outAux.albedo=mat.transmissionWeight>0.5?vec3(1.0):mat.baseColor;
outAux.normal=dot(si.normal,si.position-vec3(viewInv[3]))>0.0
?-si.normal
:si.normal;

si.albedoSampled=mat.transmissionWeight>0.5;
}

${t?`    nF=sU(si,mat,outAux,s0,hashedCounter,samplingBounce);
}else{
si=nF.si;mat=nF.mat;outAux=nF.aux;
s0=nF.rng;hashedCounter=nF.counter;samplingBounce=nF.bounce;
}
spActive= !(mat.transmissionDispersionScale > 0.001 && mat.specularIor != 1.0);
pathChannel=spActive?0:spChannel;
sL=0;
`:""}  if(mat.transmissionDispersionScale>0.001){
mat.specularIor=sampling_cauchy_ior(
pathWavelength,
mat.specularIor,
mat.transmissionDispersionScale,
mat.dispersionAbbeNumber
);
}
return ka(si,ray,mat,outAux);
}

void ${t?"traceSpectralWavelength":"main"}(${t?"int channel":""}){

${""}  vB();
gc(v_Texcoord*viewportSize,int(uint(sampleCount)^cM(uint(sequenceSeed))));

${t?`  spChannel = channel;
`:""}  pathWavelength=0.0;
pathChannel=0;
if(spectralChannel>0){
float aF=sample1D(CAMERA_WAVELENGTH);
if(dispersionWavelengths==1){
tL=min(int(aF*3.0),2)+1;
tM=cl(tL-1,fract(aF*3.0));
}else{
pathChannel= ${t?"spChannel":"spectralChannel"};
pathWavelength=cl(${t?"spChannel":"spectralChannel"} -1,aF);
}
}

Ray cam=rF();

RayTraceAuxiliary outAux;
outAux.albedo=vec3(0.0);
outAux.normal=vec3(0.0);
outAux.isBlank=false;
outAux.isShadowCatcher=false;

vec4 liAndAlpha=integrator(cam,outAux);

#ifdef CLAMPING
float clamping=float(CLAMPING);
liAndAlpha.rgb=clamp(liAndAlpha.rgb,-clamping,clamping);
#endif

if(pathWavelength>0.0){

liAndAlpha.rgb*=3.0;
if(dispersionWavelengths!=1){

liAndAlpha.a/=3.0;
}
}
if(!(liAndAlpha.x<INF&&liAndAlpha.x>-EPS)){
liAndAlpha=vec4(0,0,0,1);
}

out_color= ${"liAndAlpha"};
out_albedo=vec4(outAux.albedo,outAux.isBlank?0.0:1.0);
out_normal=vec4(outAux.normal,1.0);

float ld=dot(liAndAlpha.rgb,vec3(0.2126,0.7152,0.0722));
out_moments=outAux.isShadowCatcher
?vec4(0.0)
:vec4(ld,ld*ld,1.0,0.0);

}${t?`
void main(){
eU[0].ready=false;eU[1].ready=false;
vec4 color=vec4(0.0),albedo=vec4(0.0),normal=vec4(0.0),moments=vec4(0.0);

for(int channel=1;channel<=dispersionWavelengths;channel++){
traceSpectralWavelength(channel);
color+=out_color;albedo+=out_albedo;normal+=out_normal;moments+=out_moments;
}
out_color=color;out_albedo=albedo;out_normal=normal;out_moments=moments;
}
`:""}`})}const Cr=b`
const uint SHADOW_CATCHER_LIGHT_SAMPLES=4u;

uint mQ(uint candidate,uint slot){
return candidate==0u?bb(slot):bb(9u+(candidate-1u)*3u+slot);
}

vec2 sampleShadowCatcher(SurfaceInteraction si,int bounce,inout Path path){
vec3 uI=-path.ray.d;
vec2 counts=vec2(0.0);

#if defined(NUM_LIGHTS) || defined(USE_ENVMAP)
for(uint candidate=0u;candidate<SHADOW_CATCHER_LIGHT_SAMPLES;candidate++){
LightSampleRec lightSample;
vec3 pT=vec3(
sample2D(mQ(candidate,LIGHT_POSITION)),
sample1D(mQ(candidate,LIGHT_SELECT))
);
sampleLight(si.position,pT,lightSample,false);

vec3 lightDir=lightSample.direction;
float cosThetaL=dot(si.normal,lightDir);
float tZ=dot(si.normal,uI)*cosThetaL;
if(lightSample.pdf>0.0&&tZ>=0.0){
if(dot(lightSample.emission,luminance)*abs(cosThetaL)>0.0){
Ray ray;
vec3 origin=offsetSurfaceRay(si.position,si.faceNormal,lightDir,path.ray.o);
float distance=lightSample.dist-dot(origin-si.position,lightDir);
initRay(ray,origin,lightDir);
bool occluded=intersectSceneShadow(ray,distance,si.triangleIndex,si.instanceIndex);
counts+=vec2(occluded?1.0:0.0,1.0);
}
}
}
#endif
path.fromEye=false;
return counts;
}
`,Ut=new N({name:"shadowCatcher",outputs:["shadowCatcher","catcherBackground","catcherMoments"],defines:{BOUNCES:2},uniforms:{dispersionWavelengths:n.uniform("int",3),spectralChannel:n.uniform("int",0),viewportSize:n.uniform("vec2"),viewProjectionInv:n.uniform("mat4"),projectionInv:n.uniform("mat4"),viewInv:n.uniform("mat4"),cameraApertureRadius:n.uniform("float",0),cameraFocusDistance:n.uniform("float",10)},includes:[ce,fe,te,ae,We],main:b`
${He}
${Ve}
${ae.main}

${Jt}

${ce.main}
${Ge}

${fe.main}
${te.main}
${We.main}

${lt}
${Kt}
${Cr}
${ct}

vec4 integrator(inout Ray ray,out vec4 background,out vec2 shadowCounts){
background=vec4(0.0);
shadowCounts=vec2(0.0);
Path path;path.scatteringMediumEntered=false;
path.ray=ray;
path.li=vec3(0);
path.alpha=1.0;
path.beta=vec3(1.0);
path.fromEye=true;
path.scatteringPdf=0.0;
path.abort=false;

SurfaceInteraction si;
si.triangleIndex=-1;
si.instanceIndex=-1;

intersectScene(path.ray,si,false,true);
if(!si.hit){

return vec4(0.0,0.0,0.0,1.0);
}

OpenPbrResolvedMaterial mat;
getMaterial(mat,si.materialIndex,si.uv,si.uv1,si.instanceIndex,si.vertexColor);
if(mat.materialType!=SHADOW_CATCHER){

return vec4(0.0,0.0,0.0,1.0);
}

vec4 bg=cE(ray.o,ray.d);
background=vec4(bg.rgb*bg.a,bg.a);
if(!path.abort){
shadowCounts=sampleShadowCatcher(si,0,path);
}
return vec4(1.0,bg.a,bg.a>=0.01?1.0:0.0,0.0);
}

void main(){
vB();
gc(v_Texcoord*viewportSize,int(uint(sampleCount)^cM(uint(sequenceSeed))));

if(spectralChannel>0){sample1D(CAMERA_WAVELENGTH);}
Ray cam=rF();
vec4 background;
vec2 shadowCounts;
vec4 liAndAlpha=integrator(cam,background,shadowCounts);

if(!(liAndAlpha.x<INF&&liAndAlpha.x>-EPS)){
liAndAlpha=vec4(0.0);
shadowCounts=vec2(0.0);
}

out_shadowCatcher=vec4(liAndAlpha.rgb,shadowCounts.x);
out_catcherBackground=background;

float visibility=1.0-(shadowCounts.y>0.0?shadowCounts.x/shadowCounts.y:0.0);
float ld=visibility*(background.a>=0.01
?dot(background.rgb/background.a,vec3(0.2126,0.7152,0.0722))
:1.0);
out_catcherMoments=liAndAlpha.r>0.0
?vec4(ld,ld*ld,1.0,shadowCounts.y)
:vec4(0.0);

}`});function Lr(o){const e=[],t=new Map,a=[];Ca();for(const r of o){const l=Ta(r.transform);for(let f=0;f<Pa(r);f++){let s=r.geometry;s=Br(s,Ma(r,f,new Float64Array(16),l)),s.normal?Ee(s.normal.array,3,0,void 0,Ht,void 0):Ra(s);const m=r.materials.map(u=>{const c=Ia(u);let p=t.get(c);return p===void 0&&(p=t.size,t.set(c,p),a.push(u)),p});e.push({geometry:s,materialIndex:m})}}return{geometry:Oa(e.map(({geometry:r})=>r),e.map(({materialIndex:r})=>r),new Map,!0),materials:a}}function Br(o,e){const{position:t,normal:a,uv:i,uv1:r,color:l,tangent:f,materialIndex:s,indices:m}={position:o.position.array,normal:o.normal.array,uv:o.uv&&o.uv.array,uv1:o.uv1&&o.uv1.array,color:o.color&&o.color.array,tangent:o.tangent&&o.tangent.array,materialIndex:o.materialIndex&&o.materialIndex.array,indices:o.indexArray},u=new wa({position:new ee(new Float32Array(t),o.position.itemSize),normal:new ee(new Float32Array(a),o.normal.itemSize),uv:i&&new ee(i,o.uv.itemSize),uv1:r&&new ee(r,o.uv1.itemSize),color:l&&new ee(l,o.color.itemSize),tangent:f&&new ee(new Float32Array(f),o.tangent.itemSize),materialIndex:s&&new ee(s,o.materialIndex.itemSize),indices:m&&new ee(m,o.indices.itemSize)});let c=ar(zt(),e);return c==null&&(c=zt()),Ee(u.position.array,3,0,void 0,La,e),u.normal&&(Ee(u.normal.array,3,0,void 0,xt,c),Ee(u.normal.array,3,0,void 0,Ht)),u.tangent&&Ee(u.tangent.array,3,0,void 0,xt,c),u}function Ft(o){let e=2;const t=l=>l?e++:-1,a=t(o.tangent),i=t(o.color),r=t(o.uv1);return{stride:e,tangent:a,color:i,uv1:r}}function Dr(o){return{VERTEX_ATTRIBUTE_STRIDE:o.stride,VERTEX_TANGENT_SLOT:o.tangent,VERTEX_COLOR_SLOT:o.color,USE_UV1:o.uv1>=0,VERTEX_UV1_SLOT:o.uv1}}function oe(o,e,t,a,i,r=0){if(!a)return;const l=a.array,f=a.itemSize;for(let s=0;s<t.length&&r+s<f;s++)o[e*4+t[s]]=l[i*f+r+s]}function it(o,e,t,a=0,i=o.vertexCount-a){t.fill(0,a*e.stride*4,(a+i)*e.stride*4);for(let r=a;r<a+i;r++){const l=r*e.stride;oe(t,l,[0,1,2],o.normal,r),oe(t,l,[3],o.materialIndex,r),oe(t,l+1,[0,1],o.uv,r),oe(t,l+1,[2,3],o.materialIndex,r,1),e.tangent>=0&&oe(t,l+e.tangent,[0,1,2,3],o.tangent,r),e.color>=0&&oe(t,l+e.color,[0,1,2],o.color,r),e.uv1>=0&&oe(t,l+e.uv1,[0,1],o.uv1,r)}return t}const Ue=.25;function Nr(o,e,t,a,i,r){const l=ir(e,t,a,i,r);o.source={data:l,width:l.length/4,height:1}}class zr{_aovPrimitiveCache=new Ba;_renderer;_meshes=[];_emissiveActive=!1;_directLightLegacy;_emissiveCache=new Da;_emissiveTex=new M(k);_sceneEnvironment=new Na;_rectLightTextures=new za;_analyticLights=[];_analyticLightSelectionPmfs=new Float32Array(0);_analyticLightSelectionCdfs=new Float32Array(0);_envLightSelectionPmf=0;_materialData;_maxTextureArrayBytes=bt;_preparedMeshData;_membershipCache=new Ua;_pendingMembershipData;_graphMaterials=0;_materialChanges=new Fa;_pendingMaterialUpdate;_pendingGeometryUpdates=new Set;_needsUpdateMeshData=!0;_appendOnly=!1;_needsUpdateMeshMembership=!1;_needsRefitTLAS=!1;_dirtyTransformMeshes=new Set;_dirtyColorMeshes=new Set;_tlas;_bvhData;_instancesOffset=0;_blasBase=0;_instanceCapacity=0;_blasCapacity=0;_uploadedBlases=[];_vertexAttributeData;_vertexAttributeLayout;_meshSnapshot=[];_snapshotByMesh=new WeakMap;_needsUpdateAnalyticLightsBuffer=!0;_debugBvhData;_lightTex=new M(k);_iesProfileTex=new M(k);_iesProfileColumns=1;_iesProfileTexelOffsets=new Int32Array(0);_openPbrEnergyLut=new M({...k,source:{data:Ha(),width:Wa,height:ka}});_envMap=new M(Xe);_envMapDistribution=new M(Xe);_envImageSource;_skySource=new yr;_backgroundTex=new M(Xe);_hasEnvMap=!1;_hasBackground=!1;_groundedBackgroundParams=new Float32Array([0,0,0,0]);_groundedBackgroundCenter=new Float32Array([0,0]);_backgroundMapTransform=yt();_backgroundMapRotation=new Float32Array([1,0,0,0,1,0,0,0,1]);_bounces=2;_bevelSamples=Ga;_clamping;_samplingCode=-1;_sequenceSeed=0;_zLogSPP=0;_positionBufferTex=new M(k);_vertexAttributeTex=new M(k);_bvhBufferTex=new M(k);_hasTransmission=!1;_hasAlpha=!1;_invalid=!1;_transmissiveAlphaMin=1;_mainPass;_shadowCatcherPass;_viewProjInv=Ye();_projectionInv=Ye();_apertureRadius=0;_focusDistance=10;_aovPass;_aovCenter;_aovPrimary=!1;_tracePasses;_depthPass;_depthAbort=new AbortController;_depthAspect=1;_hasShadowCatcher=!1;_spectral=!1;_shareSpectralPrefix=!0;_independentSpectralPaths=!1;constructor(e){this._renderer=e;const t={type:R.FLOAT,minFilter:R.LINEAR,magFilter:R.LINEAR,wrapS:R.CLAMP_TO_EDGE,wrapT:R.CLAMP_TO_EDGE},a=at();a.parallelCompile=!0,Ut.parallelCompile=!0,this._mainPass=new B("rayTrace",e,{shader:a,outputs:["color","albedo","normal","moments"],outputParams:{color:t,albedo:t,normal:t,moments:t}}),this._shadowCatcherPass=new B("shadowCatcher",e,{shader:Ut,outputs:["shadowCatcher","catcherBackground","catcherMoments"],outputParams:{shadowCatcher:t,catcherBackground:t,catcherMoments:t}}),this._depthPass=new B("Depth query",e,{shader:Sr,outputs:["depth"],outputParams:{depth:k}}),this._aovPass=new B("AOV accumulation",e,{shader:et(!1),outputs:["geometry","position","diffuse","specular"],outputParams:Object.fromEntries(["geometry","position","diffuse","specular"].map(i=>[i,k]))}),this._aovCenter=new B("AOV center",e,{shader:et(!0),outputs:["id","motion"],outputParams:{id:{...k,type:5125},motion:k,normalDepth:k,centerPosition:k}}),this._tracePasses=[this._aovPass,this._aovCenter,this._mainPass,this._shadowCatcherPass,this._depthPass],this._tracePasses.forEach(i=>{i.setDefines({OES_texture_float_linear:!!e.gl.getExtension("OES_texture_float_linear")})}),this._mainPass.setUniform("openPbrEnergyLut",this._openPbrEnergyLut),this._aovPass.setUniform("openPbrEnergyLut",this._openPbrEnergyLut)}preparePrograms(){if(!this.prepare())return!1;const e=this._mainPass.isProgramReady(),t=!this._hasShadowCatcher||this._shadowCatcherPass.isProgramReady();return e&&t}createPass(e,t,a=!1){if(!this.prepare())return;const i={clear:e,blend:!e,scissor:t};this._mainPass.createPass({},void 0,i),this._hasShadowCatcher&&!a&&this._shadowCatcherPass.createPass({},void 0,i)}getOutput(e){return e==="shadowCatcher"||e==="catcherBackground"||e==="catcherMoments"?this._shadowCatcherPass.getOutput(e):this._mainPass.getOutput(e)}setBounce(e){const t=Lt(e,Fe),a=this._bounces!==t;return this._bounces=t,a}setClamping(e){const t=this._clamping!==e;return this._clamping=e,t}setBevelSamples(e){const t=Ui(e),a=this._bevelSamples!==t;return a&&(this._bevelSamples=t),a}_setEnvMap(e){!Va(e,this._envImageSource)&&e&&(this._envMap.source=e,this._envMapDistribution.source=ja(e)),this._envImageSource=e,this._tracePasses.forEach(t=>{t.setUniform("envMap",e?this._envMap:null),t.setUniform("envMapDistribution",e?this._envMapDistribution:null),t.setUniform("envLightSelectionPmf",this._envLightSelectionPmf),t.setDefines({USE_ENVMAP:!!e})}),this._hasEnvMap=!!e}setBackground(e){this._backgroundMapTransform.set(yt(e));const t=qa(e);this._backgroundMapRotation.set([t[0],t[1],t[2],t[4],t[5],t[6],t[8],t[9],t[10]]);const a=e?this._skySource.resolve($a(e)):void 0;a&&(this._backgroundTex.source=a),this._hasBackground=!!a;const i=e&&!Array.isArray(e)&&"type"in e&&e.type==="GroundedSkybox"?e:void 0;this._groundedBackgroundParams.set(i?[Math.max(i.height,1e-4),Math.max(i.radius,1e-4),i.groundHeight??0,1]:[0,0,0,0]),this._groundedBackgroundCenter.set(i?.center??[0,0])}setTransmissiveOutputAlphaMin(e){const t=this._transmissiveAlphaMin!==e;return this._transmissiveAlphaMin=e,t}setMeshes(e,t){this._appendOnly=!!t?.added?.length;for(const s of t?.colors??[])this._dirtyColorMeshes.add(s);if(Xa(e)&&(this._needsUpdateMeshData=!0),t&&this._preparedMeshData&&this._materialData&&!this._needsUpdateMeshData&&e===this._meshes){const s=this._materialChanges.classify(t.materials??[]);if(s.level!=="geometry"&&Ya(this._preparedMeshData,t.geometries??[])){t.materials?.length&&(this._pendingMaterialUpdate=Ja(this._pendingMaterialUpdate,s,t.materials),Za(this._meshSnapshot,t.materials));for(const m of t.geometries??[])this._pendingGeometryUpdates.add(m);for(const m of this._meshSnapshot)this._pendingGeometryUpdates.has(m.geometry)&&(m.geometryVersion=m.geometry.version);for(const m of t.transforms??[]){const u=this._snapshotByMesh.get(m);if(u){for(let c=0;c<16;c++)u.matrix[c]=m.transform[c];this._dirtyTransformMeshes.add(m),this._needsRefitTLAS=!0}}for(const m of t.visibility??[]){const u=this._snapshotByMesh.get(m);u&&(u.visible=m.visible),this._needsUpdateMeshMembership=!0}return!!t.materials?.length||!!t.transforms?.length||!!t.colors?.length||!!t.geometries?.length||!!t.visibility?.length}}const a=!!t?.materials?.length,i=Ka(e),r=Qa(i,this._meshSnapshot),l=!this._needsUpdateMeshData&&r&&this._preparedMeshData?this._membershipCache.update(this._preparedMeshData,e):void 0;if(l){const s=ei(this._meshSnapshot,l.materials,this._preparedMeshData.materials);return this._pendingMembershipData=l,this._meshes=e,this._meshSnapshot=i,this._snapshotByMesh=St(i),this._needsUpdateMeshMembership=!0,this._needsRefitTLAS=!1,this._dirtyTransformMeshes.clear(),s&&(this._pendingMaterialUpdate={level:"textures",emission:!0,emissiveMap:!0,materials:new Set(l.materials)}),!0}const f=i.length!==this._meshSnapshot.length||i.some((s,m)=>{const u=this._meshSnapshot[m];return!u||s.mesh!==u.mesh||s.visible!==u.visible||s.instanceCount!==u.instanceCount||s.instanceVersion!==u.instanceVersion||s.instanceTransforms!==u.instanceTransforms||s.geometry!==u.geometry||s.colorVersion!==u.colorVersion||s.instanceColors!==u.instanceColors||s.materials.length!==u.materials.length||s.materials.some((c,p)=>c!==u.materials[p])||s.materialKeys.some((c,p)=>c!==u.materialKeys[p])||s.geometryVersion!==u.geometryVersion||s.matrix.some((c,p)=>c!==u.matrix[p])});return i.forEach((s,m)=>{const u=this._meshSnapshot[m];u&&s.geometry===u.geometry&&(s.geometryVersion!==u.geometryVersion||s.positionArray!==u.positionArray||s.indexArray!==u.indexArray)&&(s.materials[0]?.displacementMap&&Math.abs(s.materials[0].displacementScale)>1e-6||ti(this._preparedMeshData,s.geometry)||!Et(s.geometry)||!ai(Et(s.geometry),s.geometry))&&ii(s.geometry,void 0)}),this._meshSnapshot=i,this._snapshotByMesh=St(i),!f&&t&&!a?!1:(this._meshes=e,this._needsUpdateMeshData=!0,this._needsRefitTLAS=!1,this._dirtyTransformMeshes.clear(),this._debugBvhData=void 0,!0)}setTextureAtlasBudget(e){const t=Number.isFinite(e)?Math.max(4,Math.floor(e)):bt;return t===this._maxTextureArrayBytes?!1:(this._maxTextureArrayBytes=t,this._needsUpdateMeshData=!0,!0)}getDebugBVHData(){if(!this._debugBvhData){const e=Lr(this._meshes),t=ri(e.geometry);this._debugBvhData={buffer:t.buffer}}return this._debugBvhData}_loadDiagnosticAccumulation(e,t){this._mainPass.loadDiagnosticOutputs({color:e.color,albedo:e.albedo,normal:e.normal,moments:e.moments}),this._shadowCatcherPass.loadDiagnosticOutputs({shadowCatcher:e.shadowCatcher,catcherBackground:e.catcherBackground,catcherMoments:e.catcherMoments}),this._hasShadowCatcher=t}getDiagnostics(){return{textureAtlas:this._materialData?.textureAtlasStats,materialGraphs:this._graphMaterials?{revision:0,installedRevision:0,status:"failed",topologyCount:0,diagnostics:[{code:"unsupported-backend",message:"Material graphs require WebGPU; WebGL 2 renders the constant material fallback."}]}:void 0}}_updateMeshData(){const e=this._preparedMeshData,t=this._materialData,a=this._vertexAttributeLayout;this._pendingGeometryUpdates.clear(),this._needsUpdateMeshData=!1;let i=Je(this._meshes,{displacement:!1,mergeAttributes:!this._appendOnly});if(this._appendOnly&&e&&e.geometries.length<i.geometries.length&&e.geometries.every((p,_)=>p===i.geometries[_])){const p=oi(e.geometry,i,e.geometries.length);p?i={...i,geometry:p,mergedAttributes:!0}:i=Je(this._meshes,{displacement:!1})}else i.mergedAttributes||(i=Je(this._meshes,{displacement:!1}));i={...i,geometry:si(i.geometry)},this._preparedMeshData=i,this._membershipCache.capture(i),this._pendingMembershipData=void 0,this._needsUpdateMeshMembership=!1;const r=i.geometry,l=i.materials;this._tlas=At(i.instances,i.blases),this._uploadBVH(i.blases);const f=this._vertexAttributeLayout=Ft(r);let s=0,m=0;if(r.position.array.length>0){const p=e?.geometry.vertexCount??0,_=!!e&&p<r.vertexCount&&e.geometries.every((g,E)=>g===i.geometries[E])&&!!a&&a.stride===f.stride&&a.tangent===f.tangent&&a.color===f.color&&a.uv1===f.uv1,S=this._positionBufferTex.source?.data;if(_&&S&&S.length>=r.position.array.length){const g=p*3;S.set(r.position.array.subarray(g),g),this._positionBufferTex.updateDataRange(this._renderer.gl,S,g*4,(r.position.array.length-g)*4),m=Math.log2(this._positionBufferTex.source.width)}else{const g=new Float32Array(Math.ceil(r.position.array.length*1.5/3)*3);g.set(r.position.array),m=be(this._positionBufferTex,g,3).columnsLog}const v=r.vertexCount*f.stride*4;if(_&&this._vertexAttributeData&&this._vertexAttributeData.length>=v){it(r,f,this._vertexAttributeData,p,r.vertexCount-p);const g=p*f.stride*16;this._vertexAttributeTex.updateDataRange(this._renderer.gl,this._vertexAttributeData,g,(r.vertexCount-p)*f.stride*16),s=Math.log2(this._vertexAttributeTex.source.width)}else this._vertexAttributeData=it(r,f,new Float32Array(Math.ceil(v*1.5/4)*4)),s=be(this._vertexAttributeTex,this._vertexAttributeData,4).columnsLog}const u=this._appendOnly&&e&&t&&l.length===e.materials.length&&l.every((p,_)=>p===e.materials[_]);u||this._materialData?.dispose(this._renderer.gl);const c=u?t:new Tt(l,this._analyticLights,{maxTextureArrayBytes:this._maxTextureArrayBytes,maxTextureArrayLayers:this._renderer.gl.getParameter(this._renderer.gl.MAX_ARRAY_TEXTURE_LAYERS),maxTextureDimension2D:this._renderer.gl.getParameter(this._renderer.gl.MAX_TEXTURE_SIZE)});this._materialData=c,this._tracePasses.forEach(p=>{p.setUniforms({bvhBuffer:this._bvhBufferTex,positionBuffer:this._positionBufferTex,vertexAttributes:this._vertexAttributeTex,vertexColumns:m,vertexAttributeColumns:s,isEmptyScene:+(i.instances.length===0)})}),u||this._updateMaterialConstants(l,c,r),this._materialChanges.capture(l),this._pendingMaterialUpdate=void 0,this._appendOnly=!1}_uploadBVH(e){const t=this._tlas,a=new Float32Array(t.instancesBuffer),i=t.buffer.byteLength/4,r=this._uploadedBlases;let l=this._bvhData;if(l&&i<=this._blasBase&&a.length<=this._instanceCapacity&&r.length===e.length&&e.every((p,_)=>p.bvh.buffer===r[_])){const p=this._instancesOffset*4;l.set(new Float32Array(t.buffer)),l.set(a,p);const _=this._renderer.gl;i&&this._bvhBufferTex.updateDataRange(_,l,0,i*4),a.length&&this._bvhBufferTex.updateDataRange(_,l,p*4,a.length*4);return}const f=l&&i<=this._blasBase&&a.length<=this._instanceCapacity&&r.length<e.length&&r.every((p,_)=>p===e[_].bvh.buffer),s=new Float32Array(ni(e));if(f&&s.length<=this._blasCapacity){const p=r.reduce((S,v)=>S+v.byteLength/4,0);l.set(new Float32Array(t.buffer)),l.set(s.subarray(p),this._blasBase+p),l.set(a,this._instancesOffset*4);const _=this._renderer.gl;i&&this._bvhBufferTex.updateDataRange(_,l,0,i*4),s.length>p&&this._bvhBufferTex.updateDataRange(_,l,(this._blasBase+p)*4,(s.length-p)*4),a.length&&this._bvhBufferTex.updateDataRange(_,l,this._instancesOffset*16,a.length*4),this._uploadedBlases=e.map(S=>S.bvh.buffer);return}const m=p=>Math.ceil((p+Math.min(p>>2,1<<18)+64)/4)*4,u=this._blasBase=m(i);this._blasCapacity=m(s.length);const c=u+this._blasCapacity;this._instanceCapacity=m(a.length),this._uploadedBlases=e.map(p=>p.bvh.buffer),l=this._bvhData=new Float32Array(c+this._instanceCapacity),l.set(new Float32Array(t.buffer)),l.set(s,u),l.set(a,c),this._instancesOffset=c/4,be(this._bvhBufferTex,l,4),this._tracePasses.forEach(p=>p.setUniforms({bvhColumns:li(l.length/4).columnsLog,blasOffset:u/4,instancesOffset:this._instancesOffset}))}_uploadInstanceRanges(e,t){const a=new Uint8Array(this._tlas.instancesBuffer),i=this._bvhData,r=this._instancesOffset*16,l=t?t.slice():void 0;for(const{offset:f,size:s}of e)new Uint8Array(i.buffer).set(a.subarray(f,f+s),r+f),l?l.push({offset:r+f,size:s}):this._bvhBufferTex.updateDataRange(this._renderer.gl,i,r+f,s);l&&this._bvhBufferTex.updateDataRanges(this._renderer.gl,i,l)}_updateMaterialConstants(e,t,a){e=t.capabilityMaterials??e;const i=50,r=e.some(m=>m.shadowCatcher),l=e.some(m=>m.bevelSize>0),f=e.some(ci);this._hasShadowCatcher=r,this._graphMaterials=(t.materials??e).filter(m=>!!m.graph).length,this._hasTransmission=e.some(m=>m.transmissionWeight>0||m.mapAlphaUsage==="transmission"),this._hasAlpha=e.some(m=>fi(m)!=="opaque");const s=e.some(m=>m.transmissionDispersionScale>0);if(s!==!!this._spectral){this._spectral=s;const m=at({channelIndependentLight:s,shareSpectralPrefix:s&&this._shareSpectralPrefix});m.parallelCompile=!0,this._mainPass.setShader(m)}this._tracePasses.forEach(m=>{m.setDefines({OES_texture_float_linear:!0,STACK_SIZE:i,USE_VERTEX_COLOR:a.color!=null,USE_TANGENT:a.tangent!=null&&e.some(u=>pi(u)||u.normalMap?.normalMapFrame==="materialx"),...Dr(Ft(a)),USE_MATERIALX_NORMAL_MAPS:e.some(u=>u.normalMap?.normalMapFrame==="materialx"),USE_COAT_NORMAL_FRAMES:e.some(u=>u.normalMap?.normalMapFrame==="materialx"||u.coatWeight>0&&(!!u.normalMap||!!u.coatNormalMap)),HAS_TRANSMISSION:this._hasTransmission,HAS_GLTF_ANISOTROPY:e.some(u=>u.specularAnisotropyModel==="gltf"&&u.specularAnisotropy>0),HAS_BEVEL:l,HAS_MEDIUM:f,HAS_ALPHA:this._hasAlpha,BEVEL_SAMPLES:this._bevelSamples,RECT_LIGHT:mi,SPHERE_LIGHT:ui,DIRECTIONAL_LIGHT:di,USE_RR:!0,RR_MAX:12,...t.defines}),t.setToPass(m)})}_updateMeshMembership(){const e=hi(this._pendingMembershipData??this._preparedMeshData,this._meshes);this._preparedMeshData=e,this._tlas=At(e.instances,e.blases),this._uploadBVH(e.blases),this._tracePasses.forEach(t=>t.setUniform("isEmptyScene",+(e.instances.length===0))),this._pendingMembershipData=void 0,this._needsUpdateMeshMembership=!1,this._debugBvhData=void 0}_updateGeometryData(){const e=this._preparedMeshData,t=this._tlas;vi(e.instances);const a=gi(e,this._pendingGeometryUpdates),i=this._vertexAttributeLayout,r=this._vertexAttributeData;for(const{first:l,count:f}of a.vertices){const s=e.geometry.position;this._positionBufferTex.updateDataRange(this._renderer.gl,s.array,l*s.itemSize*4,f*s.itemSize*4),it(e.geometry,i,r,l,f),this._vertexAttributeTex.updateDataRange(this._renderer.gl,r,l*i.stride*16,f*i.stride*16)}for(const l of a.meshes)this._dirtyTransformMeshes.add(l);if(a.relocated)for(const l of e.instanceBindings)this._dirtyTransformMeshes.add(l.mesh);if(a.resized)e.instances=Pt(e.instanceBindings),Mt(t,e.instances,e.blases),this._uploadBVH(e.blases);else{const l=[];for(const{blas:f,offset:s}of a.blases){const m=this._blasBase*4+s;new Uint8Array(this._bvhData.buffer).set(new Uint8Array(f.buffer),m),l.push({offset:m,size:f.buffer.byteLength})}for(const{offset:f,size:s}of _i(l))this._bvhBufferTex.updateDataRange(this._renderer.gl,this._bvhData,f,s)}this._needsRefitTLAS=!0,this._pendingGeometryUpdates.clear(),this._debugBvhData=void 0}_updateMeshColors(){const e=this._preparedMeshData,t=this._tlas;if(e&&t){const a=xi(e.instanceBindings,e.instances,this._dirtyColorMeshes),i=bi(t,e.instances,a);this._uploadInstanceRanges(i)}this._dirtyColorMeshes.clear()}_refitMeshInstances(){const e=this._preparedMeshData,t=this._tlas,a=yi(e.instanceBindings,this._dirtyTransformMeshes,e.instances);if(!a.size&&this._dirtyTransformMeshes.size&&Si(e.instances,e.instanceBindings)){this._dirtyTransformMeshes.clear(),this._needsRefitTLAS=!1;return}const i=e.instances;if(e.instances=Pt(e.instanceBindings,e.instances,a),!Ei(i,e.instances)){this._pendingMembershipData=e,this._updateMeshMembership(),this._dirtyTransformMeshes.clear(),this._needsRefitTLAS=!1;return}const r=Mt(t,e.instances,e.blases,a,!0);for(const{offset:l,size:f}of r.tlasRanges)this._bvhData.set(new Float32Array(t.buffer,l,f/4),l/4);this._uploadInstanceRanges(r.instanceRanges,r.tlasRanges),this._dirtyTransformMeshes.clear(),this._needsRefitTLAS=!1,this._debugBvhData=void 0}_updateMaterialData(){const e=this._pendingMaterialUpdate,t=this._preparedMeshData;let a=this._materialData;e.level==="textures"?(a.dispose(this._renderer.gl),a=this._materialData=new Tt(t.materials,this._analyticLights,{maxTextureArrayBytes:this._maxTextureArrayBytes,maxTextureArrayLayers:this._renderer.gl.getParameter(this._renderer.gl.MAX_ARRAY_TEXTURE_LAYERS),maxTextureDimension2D:this._renderer.gl.getParameter(this._renderer.gl.MAX_TEXTURE_SIZE)}),this._needsUpdateAnalyticLightsBuffer=!0):a.repackParams(t.materials),this._updateMaterialConstants(t.materials,a,t.geometry),(e.emission||e.emissiveMap)&&(t.emissiveBindings=t.instanceBindings.filter(i=>i.materialIndices.some(r=>Ai(t.materials[r])))),this._materialChanges.capture([...e.materials]),this._pendingMaterialUpdate=void 0}setLights(e){const t=e.filter(v=>v.type==="DirectionalLight"||v.type==="SphereLight"||v.type==="SpotLight"||v.type==="RectLight"||v.type==="DiskLight"||v.type==="CylinderLight");if(t.length>Rt)throw new RangeError(`At most ${Rt} analytic lights are supported.`);const a=t.length,i=this._skySource.resolve(this._sceneEnvironment.update(e)),r=Ti(e),l=[r[0],r[1],r[2],r[4],r[5],r[6],r[8],r[9],r[10]];this._tracePasses.forEach(v=>v.setUniform("environmentRotation",l));const f=It(i),s=t.map(Pi),m=f+s.reduce((v,g)=>v+g,0),u=t.length+(i?1:0),c=u>0?1/u:0;this._envLightSelectionPmf=i?m>0?(1-Ue)*c+Ue*(f/m):c:0,this._analyticLightSelectionPmfs=Float32Array.from(s,v=>m>0?(1-Ue)*c+Ue*(v/m):c),this._directLightLegacy={env:this._envLightSelectionPmf,pmfs:this._analyticLightSelectionPmfs};let p=this._envLightSelectionPmf;this._analyticLightSelectionCdfs=Float32Array.from(this._analyticLightSelectionPmfs,v=>(p+=v,p)),this._analyticLightSelectionCdfs.length>0&&(this._analyticLightSelectionCdfs[this._analyticLightSelectionCdfs.length-1]=1),this._tracePasses.forEach(v=>{v.setDefines({NUM_LIGHTS:a,HAS_SPHERE_LIGHTS:!!t.find(g=>g.type==="SphereLight"),HAS_SPOT_LIGHTS:!!t.find(g=>g.type==="SpotLight"),HAS_RECT_LIGHTS:!!t.find(g=>g.type==="RectLight"),HAS_DIRECTIONAL_LIGHTS:!!t.find(g=>g.type==="DirectionalLight"),HAS_DISK_LIGHTS:!!t.find(g=>g.type==="DiskLight"),HAS_CYLINDER_LIGHTS:!!t.find(g=>g.type==="CylinderLight")})});const _=this._rectLightTextures.update(t);this._analyticLights=t;const S=Mi(t);this._iesProfileTexelOffsets=S.offsets,this._iesProfileColumns=be(this._iesProfileTex,S.data.length?S.data:new Float32Array(4),4).columns,_&&(this._needsUpdateMeshData=!0),this._needsUpdateAnalyticLightsBuffer=!0,this._setEnvMap(i)}_getViewProjInv(e,t){Ot(t,e.getProjectionMatrix(this._depthAspect)),wt(t,e.transform,t)}setCamera(e){const t=this._viewProjInv;this._apertureRadius=Ct(e),this._focusDistance=e.focusDistance,Ot(this._projectionInv,e.getProjectionMatrix(this._depthAspect)),wt(t,e.transform,this._projectionInv),this._tracePasses.forEach(a=>{a.setUniform("viewProjectionInv",t),a.setUniform("projectionInv",this._projectionInv),a.setUniform("viewInv",e.transform),a.setUniform("cameraApertureRadius",this._apertureRadius),a.setUniform("cameraFocusDistance",e.focusDistance)})}cameraChanged(e){const t=Ye();return this._getViewProjInv(e,t),!Ri(this._viewProjInv,t)||Ct(e)!==this._apertureRadius||e.focusDistance!==this._focusDistance}setSize(e,t,a=e/t){this._depthAspect=a,this._tracePasses.forEach(i=>{i.setSize(i===this._depthPass?Se:e,i===this._depthPass?Se:t),i.setUniform("pixelSize",[1/e,1/t])})}setJitter(e,t){this._tracePasses.forEach(a=>{a.setUniform("jitter",[e,t])})}releaseTarget(e){this._mainPass.releaseTarget(e),this._shadowCatcherPass.releaseTarget(e)}getTargetMemoryBytes(e){return this._mainPass.getMemoryBytes(e)+this._shadowCatcherPass.getMemoryBytes(e)}useTarget(e){this._mainPass.useTarget(e),this._shadowCatcherPass.useTarget(e)}setQuality(e){const t=this._independentSpectralPaths;this._independentSpectralPaths=!1;const a=e.dispersionWavelengths!==1;if(this._spectral&&(a!==this._shareSpectralPrefix||t)){const i=at({channelIndependentLight:!0,shareSpectralPrefix:a});i.parallelCompile=!0,this._mainPass.setShader(i)}this._shareSpectralPrefix=a,this._tracePasses.forEach(i=>{i.setUniform("bounceLimit",Lt(e.bounces,Fe)),i.setUniform("bevelEnabled",e.bevel),i.setUniform("dispersionWavelengths",e.dispersionWavelengths)})}setSpectralChannel(e){this._tracePasses.forEach(t=>{t.setUniform("spectralChannel",e)})}setSampleCount(e){this._tracePasses.forEach(t=>{t.setUniform("sampleCount",e)})}isInvalid(){return this._invalid}hasShadowCatcher(){return this._hasShadowCatcher}hasDispersion(){return this._spectral}hasSharedSpectralPrefix(){return this._shareSpectralPrefix&&!this._independentSpectralPaths}_graphModuleLoad;_graphModuleError;prepare(){if(this._graphModuleError)throw this._graphModuleError;if(!ki()&&this._meshes.some(t=>t.materials.some(a=>!!a.graph)))return this._graphModuleLoad??=Ii().then(()=>{},t=>{this._graphModuleError=new Error("Material Graph texture-slot module failed to load.",{cause:t})}),!1;this._needsUpdateMeshData?this._updateMeshData():this._needsUpdateMeshMembership&&this._updateMeshMembership(),this._pendingGeometryUpdates.size&&this._updateGeometryData(),this._needsRefitTLAS&&this._refitMeshInstances(),this._dirtyColorMeshes.size&&this._updateMeshColors(),this._pendingMaterialUpdate&&this._updateMaterialData();const e=this._preparedMeshData;if(e){const t=this._emissiveCache.collect(e.emissiveBindings,e.materials);if(this._mainPass.setDefines({HAS_EMISSIVE_LIGHTS:t.length>0}),!t.length&&this._emissiveActive&&this._directLightLegacy&&(this._envLightSelectionPmf=this._directLightLegacy.env,this._analyticLightSelectionPmfs=Float32Array.from(this._directLightLegacy.pmfs),this._tracePasses.forEach(a=>a.setUniform("envLightSelectionPmf",this._envLightSelectionPmf)),this._needsUpdateAnalyticLightsBuffer=!0),this._emissiveActive=t.length>0,t.length){const a=cr(this._analyticLights,t,It(this._envImageSource));this._envLightSelectionPmf=a.environmentPmf,this._analyticLightSelectionPmfs=Float32Array.from(a.analyticPmfs);const i=be(this._emissiveTex,a.data,4).columnsLog;this._mainPass.setUniforms({emissiveLightData:this._emissiveTex,emissiveLightColumns:i,emissiveChoiceOffset:a.emissiveTexels,emissiveChoiceCount:a.choiceCount,emissivePmfOffset:a.pmfOffset,emissiveWeightTotal:a.totalWeight,envLightSelectionPmf:a.environmentPmf}),this._needsUpdateAnalyticLightsBuffer=!0}}if(this._needsUpdateAnalyticLightsBuffer){const t=this._analyticLights;t.length>0&&Nr(this._lightTex,t,this._materialData.getLightTexturesIndices(),this._analyticLightSelectionPmfs,this._analyticLightSelectionCdfs,this._iesProfileTexelOffsets),this._needsUpdateAnalyticLightsBuffer=!1}return this._tracePasses.forEach(t=>{t.setUniform("backgroundMap",this._hasBackground?this._backgroundTex:this._hasEnvMap?this._envMap:null),t.setUniform("transmissiveOutputAlphaMin",Math.max(Math.min(1,this._transmissiveAlphaMin),0)),t.setUniform("lightsTex",this._lightTex),t.setUniform("iesProfileData",this._iesProfileTex),t.setUniform("iesProfileColumns",this._iesProfileColumns),t.setUniform("groundedBackgroundParams",this._groundedBackgroundParams),t.setUniform("groundedBackgroundCenter",this._groundedBackgroundCenter),t.setUniform("backgroundMapTransform",this._backgroundMapTransform),t.setUniform("backgroundMapRotation",this._backgroundMapRotation),t.setDefines({BOUNCES:Wt()?Math.min(this._bounces,3)*(this._hasTransmission||this._hasAlpha?2:1):this._bounces,CLAMPING:this._clamping||void 0,BEVEL_SAMPLES:this._bevelSamples,USE_BACKGROUND:this._hasBackground,USE_GROUNDED_BACKGROUND:this._groundedBackgroundParams[3]>0})}),!0}setSamplingPattern(e,t,a=0){const i=Oi(e),r=Fi(i===1?t-1:t),l=this._samplingCode!==i||this._sequenceSeed!==a>>>0||i===1&&this._zLogSPP!==r;return this._samplingCode=i,this._sequenceSeed=a>>>0,this._zLogSPP=r,this._tracePasses.forEach(f=>{f.setUniform("samplingPattern",i),f.setUniform("sequenceSeed",this._sequenceSeed),f.setUniform("zSobolLogSPP",r)}),l}setSampleSequenceOffset(e){}prepareAovs(e,t,a,i,r){if(!r.length)return!0;if(e.history.captureDeformation=r.includes("motion"),!this.prepare())return!1;if(!this._preparedMeshData||!this._tlas)return!0;if(!this._renderer.gl.getExtension("EXT_color_buffer_float"))throw new Error("AOV requires EXT_color_buffer_float");const f=(le(r)&wi)!==0;if(f!==this._aovPrimary&&(this._aovCenter.setShader(et(!0,f)),this._aovCenter.setOutputs(f?["id","motion","normalDepth","centerPosition"]:["id","motion"]),this._aovPrimary=f),e.resize(a,i,f),this._aovPass.setDefines({AOV_REFLECTANCE:(le(r)&Ci)!==0}),!e.frame){const c=Li(this._preparedMeshData,this._tlas,t,a,i,e.history,this._aovPrimitiveCache.get(this._preparedMeshData,this._tlas,this._blasBase/4));e.frame=c.frame,e.setScene(c.words)}this._aovCenter.setUniform("aovScene",e.scene),this._aovCenter.setUniform("previousId",e.previousCenter.id),this._aovCenter.setUniform("previousMotion",e.previousCenter.motion),this._aovPass.setUniform("aovScene",e.scene),this._aovCenter.setSize(a,i),this._aovPass.setSize(a,i);const s=e.accumulation[(e.samples+1)%2],m=this._aovCenter.isProgramReady(),u=this._aovPass.isProgramReady({previousGeometry:s.geometry,previousPosition:s.position,previousDiffuse:s.diffuse,previousSpecular:s.specular});return m&&u}renderAovs(e,t,a,i,r,l,f,s=0){if(!this.prepareAovs(e,t,a,i,f))return!1;if(!f.length||!this._preparedMeshData||!this._tlas)return!0;e.centerReady||(this._aovCenter.createPass({},{...e.center,...e.primary}),e.centerReady=!0,e.history.accept(e.frame));const m=Math.min(r,l);for((le(f)&Bi)===0&&(e.samples=m);e.samples<m;){const u=e.accumulation[e.samples%2],c=e.accumulation[(e.samples+1)%2];this._aovPass.setUniform("aovMask",le(f)),this._aovPass.setUniform("aovSample",e.samples),this._aovPass.setUniform("sampleCount",e.samples+s),this._aovPass.createPass({previousGeometry:c.geometry,previousPosition:c.position,previousDiffuse:c.diffuse,previousSpecular:c.specular},u),e.samples++}return!0}async pickSurface(e,t,a){const i=this._preparedMeshData,r=this._tlas;if(!i||!r)return;const l=await this._readDepthSamples({x:e,y:t,size:0},a,!0);if(!(!l||i!==this._preparedMeshData||r!==this._tlas))return Di(i,r,l)}readDepthSamples(e,t){return this._readDepthSamples(e,t)}async _readDepthSamples(e,t,a=!1){if(this._depthAbort.signal.aborted||this._invalid||!this._preparedMeshData||!this._renderer.isAllProgramCompiled()||!this.prepare())return;const i=Ni(e,t??this._depthAspect);a&&i.set([-1,-1],2),this._depthPass.setUniform("depthArea",i),this._depthPass.createPass({});const r=await or(this._renderer.gl,Se,Se,this._depthAbort.signal);return a?r.slice(0,4):zi(r)}dispose(){this._skySource.dispose(),this._depthAbort.abort(),this._materialData?.dispose(this._renderer.gl),this._materialData=void 0,this._tracePasses.forEach(t=>t.dispose());const e=this._renderer.gl;[this._lightTex,this._emissiveTex,this._openPbrEnergyLut,this._envMap,this._envMapDistribution,this._backgroundTex,this._positionBufferTex,this._vertexAttributeTex,this._bvhBufferTex].forEach(t=>t.dispose(e))}}const Ur=new N({name:"normalizeRayTraceOutput",outputs:["color","albedo","normal","shadowCatcher"],uniforms:{colorTex:n.uniform("sampler2D"),albedoTex:n.uniform("sampler2D"),normalTex:n.uniform("sampler2D"),shadowCatcherTex:n.uniform("sampler2D"),catcherMomentsTex:n.uniform("sampler2D"),sampleCount:n.uniform("float",1),lightScale:n.uniform("vec2",[1,1])},main:b`
void main(){
vec2 uv=lightScale*v_Texcoord;
vec4 xH=sample_albedoTex(uv);
float hit=xH.a;
vec4 xQ=sample_normalTex(uv);

float yP=max(xQ.a,1.0);
vec3 albedo=xH.rgb/yP;
vec3 normal=xQ.rgb/yP;
vec4 shadowCatcher=sample_shadowCatcherTex(uv);

float xW=sample_catcherMomentsTex(uv).w;
float opacity=xW>0.0?shadowCatcher.a/xW:0.0;
shadowCatcher/=sampleCount;
shadowCatcher.a=1.0-shadowCatcher.r*opacity;
vec4 yX=sample_colorTex(uv);

vec4 light=vec4(yX.rgb/(hit>0.0?hit:sampleCount),yX.a/sampleCount);

out_normal=dot(normal,normal)>0.1?vec4(normal*0.5+0.5,1.0):vec4(0.0);
out_albedo=vec4(albedo,1.0);
out_shadowCatcher=shadowCatcher;
out_color=light;
}
`});class Fr{_renderer;_pass;_layersPass;constructor(e){this._renderer=e,this._pass=new B("rayTraceOutput",e,{shader:Ur,outputs:["color","albedo","normal","shadowCatcher"],outputParams:{color:{type:R.HALF_FLOAT,minFilter:R.LINEAR,magFilter:R.LINEAR},albedo:{type:R.UNSIGNED_BYTE},normal:{type:R.UNSIGNED_BYTE},shadowCatcher:{type:R.HALF_FLOAT}}}),this._layersPass=new B("rayTraceLayers",e,{shader:new N({name:"normalizeRayTraceLayers",outputs:["foreground","catcherBackground"],uniforms:{colorTex:n.uniform("sampler2D"),albedoTex:n.uniform("sampler2D"),normalTex:n.uniform("sampler2D"),shadowCatcherTex:n.uniform("sampler2D"),catcherBackgroundTex:n.uniform("sampler2D"),sampleCount:n.uniform("float",1)},main:b`
void main(){
vec4 light=sample_colorTex(v_Texcoord);
vec4 mask=sample_shadowCatcherTex(v_Texcoord);
vec4 background=sample_catcherBackgroundTex(v_Texcoord);
float hit=sample_albedoTex(v_Texcoord).a;

float uU=max(sample_normalTex(v_Texcoord).a,1.0)/sampleCount;
float kD=max(hit-mask.b*uU,0.0);
out_foreground=vec4(
(light.rgb-background.rgb*uU)
/(kD>0.0?kD:sampleCount),
clamp((light.a-background.a)/sampleCount,0.0,1.0)
);
out_catcherBackground=background/sampleCount;
}`}),outputs:["foreground","catcherBackground"],outputParams:{foreground:{type:R.HALF_FLOAT},catcherBackground:{type:R.HALF_FLOAT}}})}setSize(e,t){this._pass.setSize(e,t),this._layersPass.setSize(e,t)}setSampleCount(e){this._pass.setUniform("sampleCount",Math.max(e,1)),this._layersPass.setUniform("sampleCount",Math.max(e,1))}createPass(e){this._pass.setOutputs(e.hasShadowCatcher()?["color","albedo","normal","shadowCatcher"]:["color","albedo","normal"]),this._pass.createPass({colorTex:e.getOutput("color"),albedoTex:e.getOutput("albedo"),normalTex:e.getOutput("normal"),shadowCatcherTex:e.hasShadowCatcher()?e.getOutput("shadowCatcher"):this._renderer.emptyTexture,catcherMomentsTex:e.hasShadowCatcher()?e.getOutput("catcherMoments"):this._renderer.emptyTexture},void 0,{clear:!0}),e.hasShadowCatcher()?(this._layersPass.setOutputs(["foreground","catcherBackground"]),this._layersPass.createPass({colorTex:e.getOutput("color"),albedoTex:e.getOutput("albedo"),normalTex:e.getOutput("normal"),shadowCatcherTex:e.getOutput("shadowCatcher"),catcherBackgroundTex:e.getOutput("catcherBackground")},void 0,{clear:!0})):this._layersPass.setOutputs([])}getOutput(e){return e==="foreground"||e==="catcherBackground"?this._layersPass.getOutput(e)??this._renderer.emptyTexture:this._pass.getOutput(e)??this._renderer.emptyTexture}retainOutput(e){this._pass.retainOutput(e),this._layersPass.retainOutput(e)}releaseOutput(e){this._pass.releaseOutput(e),this._layersPass.releaseOutput(e)}getMemoryBytes(){return this._pass.getMemoryBytes()+this._layersPass.getMemoryBytes()}dispose(){this._pass.dispose(),this._layersPass.dispose()}}const kr=new N({name:"blend",uniforms:{colorTex1:n.uniform("sampler2D"),colorTex2:n.uniform("sampler2D"),weight1:n.uniform("float",.5),weight2:n.uniform("float",.5)},main:b`void main(){
out_color=sample_colorTex1(v_Texcoord)*weight1
+sample_colorTex2(v_Texcoord)*weight2;
}`}),Wr=new N({name:"downsample",uniforms:{colorTex:n.uniform("sampler2D")},main:b`void main(){
vec2 d=1.0/vec2(colorTexRegion());
out_color=(sample_colorTex(v_Texcoord+d*vec2(-0.5,-0.5))
+sample_colorTex(v_Texcoord+d*vec2(0.5,-0.5))
+sample_colorTex(v_Texcoord+d*vec2(-0.5,0.5))
+sample_colorTex(v_Texcoord+d*vec2(0.5,0.5)))*0.25;
}`}),kt=new N({name:"gaussianBlur",uniforms:{colorTex:n.uniform("sampler2D"),blurDir:n.uniform("int",0),blurSize:n.uniform("float",1)},main:b`void main(){
vec2 size=vec2(colorTexRegion());
vec2 d=(blurDir==0?vec2(1.0,0.0):vec2(0.0,1.0))*blurSize/size;
out_color=sample_colorTex(v_Texcoord)*0.227027
+(sample_colorTex(v_Texcoord+d*1.384615)+sample_colorTex(v_Texcoord-d*1.384615))*0.316216
+(sample_colorTex(v_Texcoord+d*3.230769)+sample_colorTex(v_Texcoord-d*3.230769))*0.070270;
}`}),Hr=new N({name:"bloomBright",uniforms:{colorTex:n.uniform("sampler2D"),threshold:n.uniform("float",1),scale:n.uniform("float",1)},main:b`
const vec3 Di=vec3(0.2125,0.7154,0.0721);
vec4 median(vec4 a,vec4 b,vec4 c){
return a+b+c-min(min(a,b),c)-max(max(a,b),c);
}
void main(){
vec2 d=1.0/vec2(colorTexRegion());
vec4 texel=sample_colorTex(v_Texcoord);
vec4 s1=sample_colorTex(v_Texcoord-vec2(d.x,0.0));
vec4 s2=sample_colorTex(v_Texcoord+vec2(d.x,0.0));
vec4 s3=sample_colorTex(v_Texcoord-vec2(0.0,d.y));
vec4 s4=sample_colorTex(v_Texcoord+vec2(0.0,d.y));
texel=median(median(texel,s1,s2),s3,s4);
float lum=dot(texel.rgb,Di);
out_color=lum>threshold&&texel.a>0.0
?vec4(texel.rgb*scale,texel.a)
:vec4(0.0,0.0,0.0,texel.a);
}`}),Gr=new N({name:"compose",uniforms:{colorTex:n.uniform("sampler2D"),foregroundTex:n.uniform("sampler2D"),catcherBackgroundTex:n.uniform("sampler2D"),shadowCatcherTex:n.uniform("sampler2D"),bloomTex:n.uniform("sampler2D"),exposure:n.uniform("float",1),shadowCatcherColor:n.uniform("vec3",[0,0,0]),shadowCatcherAlpha:n.uniform("float",1),shadowCatcherEnabled:n.uniform("float",0),bloomIntensity:n.uniform("float",0),toneMappingMode:n.uniform("int",0),contrast:n.uniform("float",1),saturation:n.uniform("float",1),temperature:n.uniform("float",0),tint:n.uniform("float",0),vignette:n.uniform("float",0),outputMode:n.uniform("int",0),sRGBOutput:n.uniform("bool",1)},main:b`
vec3 qP(vec3 color){
color=max(color,0.0);
return mix(1.055*pow(color,vec3(1.0/2.4))-0.055,
color*12.92,lessThanEqual(color,vec3(0.0031308)));
}
vec3 mc(vec3 color){
return clamp(color,0.0,1.0);
}
vec3 kt(vec3 color){
return clamp(color/(vec3(1.0)+color),0.0,1.0);
}
vec3 lK(vec3 color){
color=max(vec3(0.0),color-0.004);
return pow((color*(6.2*color+0.5))/
(color*(6.2*color+1.7)+0.06),vec3(2.2));
}
vec3 sI(vec3 value){
vec3 kd=value*(value+0.0245786)-0.000090537;
vec3 ag=value*(0.983729*value+0.4329510)+0.238081;
return kd/ag;
}
vec3 ox(vec3 color){
const mat3 tO=mat3(
vec3(0.59719,0.07600,0.02840),
vec3(0.35458,0.90834,0.13383),
vec3(0.04823,0.01566,0.83777)
);
const mat3 outputMatrix=mat3(
vec3(1.60475,-0.10208,-0.00327),
vec3(-0.53108,1.10813,-0.07276),
vec3(-0.07367,-0.00605,1.07602)
);
color=tO*(color/0.6);
return clamp(outputMatrix*sI(color),0.0,1.0);
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB=mat3(
vec3(1.6605,-0.1246,-0.0182),
vec3(-0.5876,1.1329,-0.1006),
vec3(-0.0728,-0.0083,1.1187)
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020=mat3(
vec3(0.6274,0.0691,0.0164),
vec3(0.3293,0.9195,0.0880),
vec3(0.0433,0.0113,0.8956)
);
vec3 gS(vec3 value){
vec3 value2=value*value;
vec3 vU=value2*value2;
return 15.5*vU*value2-40.14*vU*value
+31.96*vU-6.868*value2*value
+0.4298*value2+0.1191*value-0.00232;
}
vec3 pn(vec3 color){
const mat3 tQ=mat3(
vec3(0.856627153315983,0.137318972929847,0.11189821299995),
vec3(0.0951212405381588,0.761241990602591,0.0767994186031903),
vec3(0.0482516061458583,0.101439036467562,0.811302368396859)
);
const mat3 sB=mat3(
vec3(1.1271005818144368,-0.1413297634984383,-0.14132976349843826),
vec3(-0.11060664309660323,1.157823702216272,-0.11060664309660294),
vec3(-0.016493938717834573,-0.016493938717834257,1.2519364065950405)
);
color=tQ*(LINEAR_SRGB_TO_LINEAR_REC2020*color);
color=clamp((log2(max(color,1e-10))+12.47393)/16.5,0.0,1.0);
color=sB*gS(color);
color=pow(max(color,0.0),vec3(2.2));
return clamp(LINEAR_REC2020_TO_LINEAR_SRGB*color,0.0,1.0);
}
vec3 bM(vec3 color){
if(toneMappingMode==1)return ox(color);
if(toneMappingMode==2)return lK(color);
if(toneMappingMode==3)return kt(color);
if(toneMappingMode==4)return mc(color);
return pn(color);
}
vec3 fS(vec3 color){
vec3 Ac=vec3(
1.0+temperature*0.16+tint*0.04,
1.0-tint*0.12,
1.0-temperature*0.16+tint*0.04
);
color=max(color*Ac,0.0);
color=max((color-0.18)*contrast+0.18,0.0);
float luminance=dot(color,vec3(0.2126,0.7152,0.0722));
return max(mix(vec3(luminance),color,saturation),0.0);
}
void main(){
vec2 uv=v_Texcoord;
vec4 shadow=sample_shadowCatcherTex(uv);
if(outputMode==1){
out_color=vec4(vec3(shadow.a),1.0);
return;
}

vec4 color=sample_colorTex(uv);
vec4 bloom=sample_bloomTex(uv)*bloomIntensity;
color.rgb+=bloom.rgb;
color.rgb=fS(color.rgb*exposure);
if(sRGBOutput){
float edge=smoothstep(0.2,0.72,distance(uv,vec2(0.5)));
color.rgb*=1.0-vignette*edge;
color.rgb=bM(color.rgb);
color.rgb=qP(color.rgb);
}
color.a=max(color.a,min(dot(bloom.rgb,vec3(0.2125,0.7154,0.0721)),1.0));

if(shadowCatcherEnabled>0.5){
float coverage=clamp(shadow.r,0.0,1.0);

float gM=clamp(
(1.0-shadow.a)/max(coverage,0.000001),0.0,1.0
);
gM=max(gM-(1.0-shadowCatcherAlpha),0.0);
if(coverage>0.0){
vec4 foreground=sample_foregroundTex(uv);
vec4 background=sample_catcherBackgroundTex(uv);
vec3 foregroundColor=fS((foreground.rgb+bloom.rgb)*exposure);
vec3 backgroundColor=fS((background.rgb/max(background.a,0.000001)+bloom.rgb)*exposure);
if(sRGBOutput){
float edge=smoothstep(0.2,0.72,distance(uv,vec2(0.5)));
foregroundColor*=1.0-vignette*edge;
backgroundColor*=1.0-vignette*edge;
foregroundColor=qP(bM(foregroundColor));
backgroundColor=qP(bM(backgroundColor));
}

float opacity=gM;
gM*=coverage;
float pp=clamp(dot(bloom.rgb,vec3(0.2125,0.7154,0.0721)),0.0,1.0);
float iI=max(foreground.a,pp*(1.0-coverage));
float kP=max(background.a,pp*coverage);
float alpha=iI+kP*(1.0-opacity)+gM;
vec3 premultiplied=foregroundColor*iI
+backgroundColor*kP*(1.0-opacity)
+shadowCatcherColor*gM;
color=vec4(premultiplied/max(alpha,0.000001),alpha);
}
}
out_color=color;
}`}),Vr=new N({name:"output",uniforms:{colorTex:n.uniform("sampler2D"),colorDenoisedTex:n.uniform("sampler2D"),denoisedPercent:n.uniform("float",0)},main:b`
void main(){
vec2 uv=v_Texcoord;
vec4 color=mix(
sample_colorTex(uv),
sample_colorDenoisedTex(uv),
denoisedPercent
);
color=vec4(color.rgb*color.a,color.a);
out_color=color;
}`}),se=5,ye={color:{type:R.HALF_FLOAT,minFilter:R.LINEAR,magFilter:R.LINEAR}};class jr{_brightPass;_downsamplePasses=[];_blurHPasses=[];_blurVPasses=[];_blendPasses=[];constructor(e){this._brightPass=new B("bloomBright",e,{shader:Hr,outputs:["color"],outputParams:ye});for(let t=0;t<=se;t++){const a=new B(`bloomDownsample${t}`,e,{shader:Wr,outputs:["color"],outputParams:ye}),i=new B(`bloomBlurH${t}`,e,{shader:kt,outputs:["color"],outputParams:ye}),r=new B(`bloomBlurV${t}`,e,{shader:kt,outputs:["color"],outputParams:ye});i.setUniform("blurDir",0),r.setUniform("blurDir",1),this._downsamplePasses.push(a),this._blurHPasses.push(i),this._blurVPasses.push(r),t>0&&this._blendPasses.push(new B(`bloomBlend${t}`,e,{shader:kr,outputs:["color"],outputParams:ye}))}}reserveCapacity(){[this._brightPass,...this._downsamplePasses,...this._blurHPasses,...this._blurVPasses,...this._blendPasses].forEach(e=>e.reserveCapacity())}setSize(e,t){this._brightPass.setSize(e,t);for(let a=0;a<=se;a++)this._downsamplePasses[a].setSize(e>>a+1,t>>a+1),this._blurHPasses[a].setSize(e>>a+1,t>>a+1),this._blurVPasses[a].setSize(e>>a,t>>a),a>0&&this._blendPasses[a-1].setSize(e>>a-1,t>>a-1)}setBrightThreshold(e){this._brightPass.setUniform("threshold",e)}setRadius(e){const t=1-Math.max(Math.min(e**.3*.8,.8),0);this._blendPasses.forEach(i=>{i.setUniform("weight1",1-t),i.setUniform("weight2",t)});const a=Math.max(Math.min(e*2,1),.2);[...this._blurHPasses,...this._blurVPasses].forEach(i=>i.setUniform("blurSize",a))}createPass(e){this._brightPass.createPass({colorTex:e});for(let t=0;t<=se;t++)this._downsamplePasses[t].createPass({colorTex:t===0?this._brightPass.getOutput("color"):this._downsamplePasses[t-1].getOutput("color")});for(let t=se;t>=0;t--)this._blurHPasses[t].createPass({colorTex:this._downsamplePasses[t].getOutput("color")}),this._blurVPasses[t].createPass({colorTex:this._blurHPasses[t].getOutput("color")});for(let t=se-1;t>=0;t--)this._blendPasses[t].createPass({colorTex1:t===se-1?this._blurVPasses[se].getOutput("color"):this._blendPasses[t+1].getOutput("color"),colorTex2:this._blurVPasses[t].getOutput("color")})}getOutput(){return this._blendPasses[0].getOutput("color")}getMemoryBytes(){return[this._brightPass,...this._downsamplePasses,...this._blurHPasses,...this._blurVPasses,...this._blendPasses].reduce((e,t)=>e+t.getMemoryBytes(),0)}dispose(){[this._brightPass,...this._downsamplePasses,...this._blurHPasses,...this._blurVPasses,...this._blendPasses].forEach(e=>e.dispose())}}const qr=new N({name:"jnlmGuide",outputs:["guide"],uniforms:{momentsTex:n.uniform("sampler2D"),catcherMomentsTex:n.uniform("sampler2D")},main:b`
void main(){
ivec2 p=ivec2(gl_FragCoord.xy);
vec4 moments=load_momentsTex(p,0)+load_catcherMomentsTex(p,0);
float n=moments.z;
float mean=moments.x/max(n,1.0);

float variance=n>=2.0
?max(moments.y-n*mean*mean,0.0)/(n*(n-1.0))
:-1.0;
out_guide=vec4(mean,variance,0.0,1.0);
}`}),$r=new N({name:"jnlmVariance",outputs:["guide"],uniforms:{rawGuideTex:n.uniform("sampler2D")},main:b`
void main(){
ivec2 p=ivec2(gl_FragCoord.xy);
ivec2 size=rawGuideTexRegion();
vec2 center=load_rawGuideTex(p,0).xy;
float ov=0.0;
float kO=0.0;
float qE=0.0;
float kG=0.0;
for(int dy=-1;dy<=1;dy++){
for(int dx=-1;dx<=1;dx++){
vec2 value=load_rawGuideTex(clamp(p+ivec2(dx,dy),ivec2(0),size-1),0).xy;
qE+=value.x;
kG+=value.x*value.x;
if(value.y>=0.0){
ov+=value.y;
kO+=1.0;
}
}
}
float variance;
if(center.y>=0.0){
variance=ov/kO;
}else{
float ot=qE/9.0;
variance=max(kG/9.0-ot*ot,0.0)*9.0/8.0;
}
out_guide=vec4(center.x,variance,0.0,1.0);
}`}),Xr=new N({name:"jnlmFilter",outputs:["color","guide"],defines:{SEARCH_RADIUS:ze.searchRadius,PATCH_RADIUS:ze.patchRadius,INV_ALBEDO_BANDWIDTH2:(1/ze.albedoBandwidth**2).toFixed(6),INV_NORMAL_BANDWIDTH2:(1/ze.normalBandwidth**2).toFixed(6)},uniforms:{guideTex:n.uniform("sampler2D"),colorTex:n.uniform("sampler2D"),albedoTex:n.uniform("sampler2D"),normalTex:n.uniform("sampler2D"),shadowCatcherTex:n.uniform("sampler2D"),colorSensitivity:n.uniform("float",Gt),dilation:n.uniform("int",1),decodeInput:n.uniform("bool",0),encodeOutput:n.uniform("bool",0)},main:b`
#define PATCH_SIZE ((2 * PATCH_RADIUS + 1) * (2 * PATCH_RADIUS + 1))

#define VARIANCE_CANCELLATION 1.0

#define CENTER_WEIGHT_MIN 0.01
#define INV_COVERAGE_BANDWIDTH2 ${(1/Vi**2).toFixed(6)}

ivec2 imageSize;

vec2 loadGuide(ivec2 p){
return load_guideTex(clamp(p,ivec2(0),imageSize-1),0).xy;
}

vec4 pj(ivec2 p){
vec4 c=load_colorTex(p,0);
if(decodeInput)c.rgb=mix(pow((max(c.rgb,0.0)+0.055)/1.055,vec3(2.4)),
c.rgb/12.92,lessThanEqual(c.rgb,vec3(0.04045)));
return vec4(c.rgb*c.a,c.a);
}

float oz(ivec2 q,vec4 bs,vec3 centerNormal){
vec4 albedo=load_albedoTex(q,0);

vec3 tB=max((albedo.rgb+bs.rgb)*0.5,vec3(${Ze}));
vec3 nT=(albedo.rgb-bs.rgb)/tB;
float fI=albedo.a-bs.a;
vec3 oj=load_normalTex(q,0).rgb-centerNormal;
return max(
dot(nT,nT)*INV_ALBEDO_BANDWIDTH2
+fI*fI*INV_COVERAGE_BANDWIDTH2,
dot(oj,oj)*INV_NORMAL_BANDWIDTH2
);
}

void main(){
imageSize=guideTexRegion();
ivec2 p=ivec2(gl_FragCoord.xy);
vec4 bs=load_albedoTex(p,0);
vec4 gv=load_normalTex(p,0);
vec3 centerNormal=gv.rgb;

if(gv.a<=0.0&&load_shadowCatcherTex(p,0).r<=0.0){
vec4 c=pj(p);
vec3 rgb=c.rgb/max(c.a,1e-6);
if(encodeOutput)rgb=mix(1.055*pow(max(rgb,0.0),vec3(1.0/2.4))-0.055,
rgb*12.92,lessThanEqual(rgb,vec3(0.0031308)));
out_color=vec4(rgb,c.a);
out_guide=vec4(loadGuide(p),0.0,1.0);
return;
}

vec2 nW[PATCH_SIZE];
int k=0;
for(int dy=-PATCH_RADIUS;dy<=PATCH_RADIUS;dy++){
for(int dx=-PATCH_RADIUS;dx<=PATCH_RADIUS;dx++){
nW[k]=loadGuide(p+ivec2(dx,dy)*dilation);
k++;
}
}
float k2=colorSensitivity*colorSensitivity;

vec4 sum=vec4(0.0);
vec3 hW=max(bs.rgb,vec3(${Ze}));
vec3 pM=vec3(0.0);
vec3 hA=vec3(0.0);
vec3 iF=vec3(0.0);
float tK=0.0;
float hC=0.0;
float fO=0.0;
float hG=0.0;
for(int sy=-SEARCH_RADIUS;sy<=SEARCH_RADIUS;sy++){
for(int sx=-SEARCH_RADIUS;sx<=SEARCH_RADIUS;sx++){
ivec2 q=p+ivec2(sx,sy)*dilation;
if(
(sx==0&&sy==0)||
q.x<0||q.y<0||q.x>=imageSize.x||q.y>=imageSize.y
)continue;
float features=oz(q,bs,centerNormal);
if(features>16.0)continue;

float gV=0.0;
k=0;
for(int dy=-PATCH_RADIUS;dy<=PATCH_RADIUS;dy++){
for(int dx=-PATCH_RADIUS;dx<=PATCH_RADIUS;dx++){
vec2 a=nW[k];
vec2 b=loadGuide(q+ivec2(dx,dy)*dilation);
float delta=a.x-b.x;
gV+=(delta*delta
-VARIANCE_CANCELLATION*(a.y+min(a.y,b.y)))
/(1e-10+k2*(a.y+b.y));
k++;
}
}
gV/=float(PATCH_SIZE);

float weight=exp(-max(max(gV,0.0),features));
vec2 g=loadGuide(q);

vec3 a=(load_albedoTex(q,0).rgb-bs.rgb)/hW;
vec4 value=pj(q);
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

vec4 center=pj(p);
vec2 nV=loadGuide(p);
float dU=max(hG,CENTER_WEIGHT_MIN);
float totalWeight=fO+dU;
vec4 mean=(sum+center*dU)/totalWeight;

vec3 eT=pM/totalWeight;
vec3 oA=max(hA/totalWeight-eT*eT,vec3(0.0));
vec3 vk=iF/totalWeight-eT*mean.rgb;

vec3 gZ=bs.rgb+eT*hW;
vec3 st=mean.rgb*hW/max(gZ,vec3(${Ze}));
vec3 slope=clamp(vk/(oA+vec3(${Gi})),vec3(0.0),st);
vec3 corrected=mean.rgb-slope*eT;
vec4 filtered=vec4(max(corrected,vec3(0.0)),max(mean.a,0.0));
vec3 rgb=filtered.a>1e-6
?filtered.rgb/max(filtered.a,1e-6)
:center.rgb/max(center.a,1e-6);
if(encodeOutput)rgb=mix(1.055*pow(max(rgb,0.0),vec3(1.0/2.4))-0.055,
rgb*12.92,lessThanEqual(rgb,vec3(0.0031308)));
out_color=vec4(rgb,filtered.a);
out_guide=vec4(
(tK+nV.x*dU)/totalWeight,
(hC+nV.y*dU*dU)
/(totalWeight*totalWeight),
0.0,
1.0
);
}`}),rt={type:R.FLOAT,minFilter:R.NEAREST,magFilter:R.NEAREST};class Yr{_renderer;_guidePass;_variancePass;_filterPasses;constructor(e){this._renderer=e,this._guidePass=new B("jnlmGuide",e,{shader:qr,outputParams:{guide:rt}}),this._variancePass=new B("jnlmVariance",e,{shader:$r,outputParams:{guide:rt}}),this._filterPasses=[0,1].map(()=>new B("jnlmFilter",e,{shader:Xr,outputParams:{color:{type:R.HALF_FLOAT},guide:rt}}))}render(e,t){const{width:a,height:i,shape:r}=e;[this._guidePass,this._variancePass,...this._filterPasses].forEach(c=>c.setSize(a,i)),this._guidePass.createPass({momentsTex:e.moments,catcherMomentsTex:e.catcherMoments??this._renderer.emptyTexture}),this._variancePass.createPass({rawGuideTex:this._guidePass.getOutput("guide")});const f=Gt*Math.max(e.strength,.001),s=Math.min(Wi,Math.max(1,Math.round(r.iterations)));let m=this._variancePass.getOutput("guide"),u=e.color;for(let c=0;c<s;c++){const p=this._filterPasses[c%2];p.setDefines({SEARCH_RADIUS:r.searchRadius,PATCH_RADIUS:String(r.patchRadius),INV_ALBEDO_BANDWIDTH2:(1/r.albedoBandwidth**2).toFixed(6),INV_NORMAL_BANDWIDTH2:(1/r.normalBandwidth**2).toFixed(6)}),p.setUniforms({colorSensitivity:f,dilation:Hi(c),decodeInput:c===0,encodeOutput:c===s-1}),t&&(c===0&&t.push("Decode:DisplayLinear","Denoise:DisplayLinear"),c===s-1&&t.push("Encode:DisplayEncoded")),p.createPass({guideTex:m,colorTex:u,albedoTex:e.albedo,normalTex:e.normal,shadowCatcherTex:e.shadowCatcher}),m=p.getOutput("guide"),u=p.getOutput("color")}return u}reserveCapacity(){[this._guidePass,this._variancePass,...this._filterPasses].forEach(e=>e.reserveCapacity())}retainOutput(e){this._filterPasses.forEach(t=>t.retainOutput(e))}releaseOutput(e){this._filterPasses.forEach(t=>t.releaseOutput(e))}getMemoryBytes(){return[this._guidePass,this._variancePass,...this._filterPasses].reduce((e,t)=>e+t.getMemoryBytes(),0)}dispose(){[this._guidePass,this._variancePass,...this._filterPasses].forEach(e=>e.dispose())}}function Jr(o,e,t){let a=(d,h,x)=>{},i=!1,r=0,l=!1,f=0;const s=new nr(o);let m,u,c=0,p=32,_,S=0,v=!0,g=!1,E=!1,y=1,T=1,U=1,j=1;const H={};let A,X=0,ie=!1,O,re=!1,q=21,G=0,D=1,Me=.6,de=1,ue=0,me=1,pe=1,he=0,ve=0,ge=0,F="final",je=Ji,dt=performance.now(),Re=0;const ne=Yi();let Ie=1;const $=$i(o.gl);$.setDesiredMsPerTile(q);const C=new Fr(o);let Y;const W=t.get("composePass",()=>new B("compose",o,{shader:Gr,outputs:["color"],outputParams:{color:{type:R.UNSIGNED_BYTE}}}));W.setUniforms({exposure:de,shadowCatcherColor:ne,shadowCatcherAlpha:Ie,shadowCatcherEnabled:0,bloomIntensity:0,toneMappingMode:ue,contrast:me,saturation:pe,temperature:he,tint:ve,vignette:ge,outputMode:0,sRGBOutput:1});const _e=t.get("outputPass",()=>new B("output",o,{shader:Vr,outputs:["color"]}));_e.setRenderToScreen();const Oe=t.get("image copy",()=>new lr(o)),ut=Oe.readFrameBuffer;let mt,J,Z,K=!1,we=!1;function Qt(d){const h=c+f,x=Nt(h,2)-.5,w=Nt(h,3)-.5;e.setJitter(x/y,w/T)}function ea(d,h){if(e.setSampleCount(c+f),e.setSampleSequenceOffset(f),Qt(),e.hasDispersion())if(A?.dispersionWavelengths===1)e.setSpectralChannel(1),e.createPass(d,h);else if(e.hasSharedSpectralPrefix())e.setSpectralChannel(1),e.createPass(d,h);else for(let x=1;x<=3;x++)e.setSpectralChannel(x),e.createPass(d&&x===1,h,x>1);else e.setSpectralChannel(0),e.createPass(d,h)}function Ce(d=!1,h=!1){h&&(X=c,ie=e.hasShadowCatcher());const x=Bt(F);if(x&&c===0){if(!A?.aovs?.includes(x))throw new Error(`AOV ${x} is not enabled`);if(!s.samples)return;O=Oe.copy(s.visualize(x,je),y,T,O),re=!1;return}if(X===0)return;h&&(C.setSampleCount(c),C.createPass(e)),W.setSize(y,T),W.setUniforms({exposure:de,toneMappingMode:ue,contrast:me,saturation:pe,temperature:he,tint:ve,vignette:ge,shadowCatcherColor:ne,shadowCatcherAlpha:Ie});const w=C.getOutput("color"),I=G>0,z=c<10||c%10>0,L=t.get("bloom state",()=>({owner:void 0,settings:"",dispose(){}})),xe=`${D}/${Me}`,oa=I&&c>=10&&(!z||L.owner!==H||L.settings!==xe);let vt=G;if(oa?(Y||=t.get("bloom",()=>new jr(o)),Y.setSize(y,T),L.owner=H,L.settings=xe,Y.setBrightThreshold(D),Y.setRadius(Me),u?.push("Bloom:SceneLinear"),Y.createPass(w)):I&&c<10&&(vt=0),W.setUniforms({bloomIntensity:vt,shadowCatcherEnabled:+ie,outputMode:F==="shadow"?1:0}),u?.push("Compose:DisplayEncoded"),W.createPass({colorTex:w,foregroundTex:C.getOutput("foreground"),catcherBackgroundTex:C.getOutput("catcherBackground"),shadowCatcherTex:C.getOutput("shadowCatcher"),bloomTex:I&&Y?Y.getOutput():o.emptyTexture}),J){mt??=t.get("jnlm",()=>new Yr(o));const sa=mt.render({width:y,height:T,moments:e.getOutput("moments"),catcherMoments:e.hasShadowCatcher()?e.getOutput("catcherMoments"):void 0,color:W.getOutput("color"),albedo:C.getOutput("albedo"),normal:C.getOutput("normal"),shadowCatcher:C.getOutput("shadowCatcher"),strength:J.strength,shape:J.shape},u);Z=Oe.copy(sa,y,T,Z),K=!0,J=void 0}let Le=F==="final"&&K&&Z||W.getOutput("color");if(x){if(!A?.aovs?.includes(x))throw new Error(`AOV ${x} is not enabled`);Le=s.visualize(x,je)}else F==="normal"||F==="albedo"?(u?.push("AOV:Raw"),Le=C.getOutput(F)):F==="shadowCatcher"&&(u?.push("AOV:Raw"),Le=C.getOutput("shadowCatcher"));O=Oe.copy(Le,y,T,O),re=F==="final"&&K&&!!Z}function ta(d){const h=performance.now(),x=S,w=$;Dt(()=>{p=Math.max(performance.now()-h-Re,Re>0?16:8),Re=0,x===S&&w===$&&!v&&(_=d&&o.isAllProgramCompiled()?p:void 0)})}function aa(d,h){if(e.isInvalid()||g)return!1;if(!o.isAllProgramCompiled()||(e.setCamera(d),m=d,!e.preparePrograms()))return!0;const x=v;if(x&&s.reset(),A?.aovs?.length&&!e.prepareAovs(s,d,y,T,A.aovs))return!0;if(x&&(S++,_=void 0,e.setCamera(d),$.reset(),c=0,v=!1),c>=h)return Ce(!0),!1;(!we||x)&&(K=!1),ta(!x);const w=c;let I=$.nextTile(_);r>0&&I.isFirstTile&&I.isLastTile?I.samplesPerFrame=r:(!i||!(I.isFirstTile&&I.isLastTile))&&(I.samplesPerFrame=1);try{for(let z=0;z<I.samplesPerFrame&&c<h;z++)ea(c===0&&I.isFirstTile,{x:I.x,y:I.y,width:I.tileWidth,height:I.tileHeight}),I.isLastTile&&c++;c!==w&&A?.aovs?.length&&e.renderAovs(s,d,y,T,Math.max(c,s.samples),A.aovSamples??16,A.aovs,f),c!==w&&(!l||c>=h)&&Ce(c>=h,!0)}catch(z){return console.error(z),g=!0,!1}return c!==w&&a(c,w===0,p),!o.isAllProgramCompiled()}function ia(){e.useTarget(H);const d=1,h=Math.max(1,Math.round(U*d)),x=Math.max(1,Math.round(j*d));e.setSize(h,x,U/j),!(h===y&&x===T)&&(y=h,T=x,$.setSize(y,T),C.setSize(y,T),W.setSize(y,T),Y?.setSize(y,T),c=0,X=0,v=!0)}function pt(d,h){d=Math.max(1,d),h=Math.max(1,h),!(d===U&&h===j)&&(U=d,j=h,_e.setSize(U,j),ia(),c=0,v=!0)}function ht(){document.hidden?dt=performance.now():Re=performance.now()-dt}typeof document<"u"&&document.addEventListener("visibilitychange",ht);function ra(){e.useTarget(H),e.setSize(y,T,U/j),A&&(e.setQuality(A),e.setClamping(A.clamping),e.setTransmissiveOutputAlphaMin(A.transmissiveOutputAlphaMin),e.setBevelSamples(A.bevelSamples),e.setSamplingPattern(A.samplingPattern,A.maxSamples))}return{invalidateDenoisedOutput(){J=void 0,K=!1,we=!1},synchronizeBackground(){},configure(d){if(d.aovs?.length&&(!Number.isInteger(d.aovSamples??16)||(d.aovSamples??16)<1))throw new RangeError("aovSamples must be a positive integer");const h=le(A?.aovs??[]),x=le(d.aovs??[]);(h!==x||A?.aovSamples!==d.aovSamples)&&(s.samples=0),A={...d,aovs:[...d.aovs??[]]};const w=Bt(F);w&&!d.aovs?.includes(w)&&(F="final"),h&&!x&&(s.dispose(),s.history.clear(),s.width=s.height=0,s.reset()),q=Math.max(1,d.timeBudgetMs),i=d.batchSamples,$.setDesiredMsPerTile(q),$.setMaxTiles(d.maxTiles)},activate:ra,canCompleteSampleWithin(d){return p<=d},getOutputTexture(){},applyPostProcesses(){},get presentationComplete(){return!!O},get presentationDenoised(){return re},present(){O&&(_e.setSize(o.canvas.width,o.canvas.height),_e.setUniform("denoisedPercent",0),_e.createPass({colorTex:O,colorDenoisedTex:O}))},getMemory(){return{width:y,height:T,bytes:s.bytes+e.getTargetMemoryBytes(H)+C.getMemoryBytes()+(O?.getMemoryBytes()??0)+(Z?.getMemoryBytes()??0)}},isFirstFrame:()=>v,restartSamples(d=!1){s.reset(),$.reset(),v=!0,c=0,K=!1,we=!1},performDenoise(d){return d.kind!=="jnlm"?Promise.reject(new Error("This denoiser requires WebGPU.")):v||c<1?Promise.resolve(!1):(F!=="final"&&F!=="shadow"||(J=d.denoiser,Ce(!0)),Promise.resolve(!0))},cancelDenoise(){J=void 0},setPreserveDenoisedOutput(d){we=d},trace:aa,drawPostProcess:()=>Ce(!0),setSize:pt,setToneMappingParams(d){const h=d.exposure??1,x={agx:0,aces:1,cineon:2,reinhard:3,linear:4}[d.toneMapping??"agx"]??0,w=d.contrast??1,I=d.saturation??1,z=d.temperature??0,L=d.tint??0,xe=d.vignette??0;return h===de&&x===ue&&w===me&&I===pe&&z===he&&L===ve&&xe===ge?!1:(de=h,ue=x,me=w,pe=I,he=z,ve=L,ge=xe,W.setUniforms({exposure:de,toneMappingMode:ue,contrast:me,saturation:pe,temperature:he,tint:ve,vignette:ge}),!0)},setOfflineRenderOptions(d){r=Math.max(0,Math.round(d.samplesPerBatch)),l=d.deferPostProcess,f=Math.max(0,Math.round(d.sampleSequenceOffset))},setVarianceMoments(d){},setAdaptiveSamplingTargets(d){},async prepareOfflineAdaptiveSampling(d){},getTotalSamplesRendered:()=>c,_displayParity(){return{record(d){u=d},load(d){pt(d.width,d.height),K=!1,J=void 0;const h=z=>new M({width:d.width,height:d.height,source:{data:z,width:d.width,height:d.height},type:R.FLOAT,minFilter:R.NEAREST,magFilter:R.NEAREST}),x=Float32Array.from({length:d.width*d.height*4},(z,L)=>L%4===3?d.moments[Math.floor(L/4)*4+2]:d.shadow[Math.floor(L/4)*8+L%4]),w=Float32Array.from(x,(z,L)=>d.shadow[Math.floor(L/4)*8+4+L%4]),I={color:h(d.color),albedo:h(d.albedo),normal:h(d.normal),moments:h(Float32Array.from(d.moments,(z,L)=>L%4===2?d.samples:z)),shadowCatcher:h(x),catcherBackground:h(w),catcherMoments:h(d.moments)};e._loadDiagnosticAccumulation(I,d.catcher),c=X=d.samples,ie=d.catcher,v=!1,C.setSize(y,T),C.setSampleCount(c),C.createPass(e)}}},getDiagnostics:()=>({...e.getDiagnostics(),shaderCompilation:o.getShaderCompilationDiagnostics()}),flushDiagnostics:async()=>{},setShadowCatcherParams(d,h){const x=d[0]!==ne[0]||d[1]!==ne[1]||d[2]!==ne[2]||h!==Ie;return x&&(Xi(ne,d),Ie=h,W.setUniform("shadowCatcherColor",d),W.setUniform("shadowCatcherAlpha",h)),x},setBloomParams({intensity:d,threshold:h,radius:x}){const w=d!==G||h!==D||x!==Me;return G=d,D=h,Me=x,w},setOnSampleRendered(d){a=d},setAovDisplayOptions(d){je={...d,depthRange:[...d.depthRange]}},setOutput(d){return F===d?!1:(F=d,!0)},async readPresentation(){if(!O)throw new Error("Render has no complete image.");ut.bind(o,[O]);const d=O.width,h=O.height;return{width:d,height:h,data:Ae(o.gl,d,h,O.isByteEncoded)}},aovReady(d){return!!A?.aovs?.includes(d)&&s.samples>0},getAovSamples(){return s.samples},restartAovs(){s.reset()},refineAovs(d,h=c){return h<1||!A?.aovs?.length?!0:(e.setCamera(d),m=d,e.renderAovs(s,d,y,T,h,A.aovSamples??16,A.aovs,f))},async readAov(d){if(!A?.aovs?.includes(d)||!m||c<1&&s.samples<1)throw new Error("AOV output is not ready");for(e.setCamera(m);!e.renderAovs(s,m,y,T,Math.max(c,s.samples),A.aovSamples??16,A.aovs,f);){if(E||o.gl.isContextLost())throw new Error("AOV compilation was interrupted");await new Promise(h=>Dt(()=>h()))}return s.read(d)},async readOutput(d){d==="denoised"&&(!Z||!K)&&(d="hdr");const h=d==="denoised"?Z:C.getOutput(d==="hdr"?"color":d);return ut.bind(o,[h]),{data:Ae(o.gl,y,T,d==="albedo"||d==="normal"),width:y,height:T}},dispose(){E||(E=!0,typeof document<"u"&&document.removeEventListener("visibilitychange",ht),s.dispose(),e.releaseTarget(H),C.dispose(),O?.dispose(o.gl),Z?.dispose(o.gl))}}}function to(o){const e=new zr(o),t=new qi;return ji(e,()=>Jr(o,e,t),!0,t)}export{to as makeWebGLRenderTargets};
