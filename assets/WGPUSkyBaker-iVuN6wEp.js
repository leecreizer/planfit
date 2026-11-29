import{x as E}from"./mutracer-BAH4-aFC.js";import{T as S,I as T,R as x,G as P,S as k}from"./skyModel-BVtnrVyv.js";import"./preload-helper-Ct5FWWRu.js";const R=`
struct Params{sun:vec4f,sunWorld:vec4f,size:vec4f,scale:vec4f,ambient:vec4f}
@group(0)@binding(0)var<uniform>params:Params;
@group(0)@binding(1)var transmittanceTable:texture_2d<f32>;
@group(0)@binding(2)var multipleTable:texture_2d<f32>;
@group(0)@binding(3)var skyTable:texture_2d<f32>;
@group(0)@binding(4)var irradianceTable:texture_2d<f32>;
@group(0)@binding(5)var output:texture_storage_2d<rgba32float,write>;
const PI=3.14159265358979;
const R_GROUND=6360.0;
const R_TOP=6460.0;
const CAMERA_ALTITUDE=0.2;
const RAYLEIGH=vec3f(5.802e-3,13.558e-3,33.1e-3);
const MIE_SCATTERING=3.996e-3;
const MIE_EXTINCTION=4.44e-3;
const MIE_G=0.8;
const OZONE=vec3f(0.65e-3,1.881e-3,0.085e-3);
const ALBEDO=vec3f(${P.join(", ")});
const T_SIZE=vec2u(256,64);
const MS_ALTITUDES=32u;
const SV_SIZE=vec2u(96,192);

fn aV(r:f32,mu:f32,radius:f32)->f32{return(radius-r)*(radius+r)+r*r*mu*mu;}
fn pQ(r:f32,mu:f32)->bool{return mu<0.0&&aV(r,mu,R_GROUND)>=0.0;}
fn nh(r:f32,mu:f32)->f32{return max(-r*mu-sqrt(max(aV(r,mu,R_GROUND),0.0)),0.0);}
fn kC(r:f32,mu:f32)->f32{return max(-r*mu+sqrt(max(aV(r,mu,R_TOP),0.0)),0.0);}
fn rt(r:f32)->vec3f{
let h=max(r-R_GROUND,0.0);
return vec3f(exp(-h/8.0),exp(-h/1.2)* ${S},max(0.0,1.0-abs(h-25.0)/15.0));
}
fn extinction(d:vec3f)->vec3f{return RAYLEIGH*d.x+MIE_EXTINCTION*d.y+OZONE*d.z;}
fn po(x:f32)->f32{return x*x*(R_TOP-R_GROUND);}
fn iV(h:f32)->f32{return sqrt(clamp(h/(R_TOP-R_GROUND),0.0,1.0));}
fn fJ(table:texture_2d<f32>,p:vec2f)->vec3f{
let size=vec2i(textureDimensions(table));
let q=clamp(p,vec2f(0.0),vec2f(size-1));
let i=min(vec2i(floor(q)),max(size-2,vec2i(0)));
let f=clamp(q-vec2f(i),vec2f(0.0),vec2f(1.0));
let j=min(i+1,size-1);
let a=textureLoad(table,i,0).rgb;
let b=textureLoad(table,vec2i(j.x,i.y),0).rgb;
let c=textureLoad(table,vec2i(i.x,j.y),0).rgb;
let d=textureLoad(table,j,0).rgb;
return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
}
fn gq(r:f32,mu:f32)->vec3f{
return fJ(transmittanceTable,vec2f((clamp(mu,-1.0,1.0)+1.0)*0.5*f32(T_SIZE.x-1u),iV(r-R_GROUND)*f32(T_SIZE.y-1u)));
}
fn pv(nu:f32)->f32{
let g2=MIE_G*MIE_G;
return 3.0/(8.0*PI)*((1.0-g2)*(1.0+nu*nu))/((2.0+g2)*pow(1.0+g2-2.0*MIE_G*nu,1.5));
}
struct Er{radiance:vec3f,throughput:vec3f}
fn Bh(origin:vec3f,dir:vec3f,steps:u32,full:bool,zQ:vec3f)->Er{
let r=length(origin);
let mu=dot(origin,dir)/r;
let ground=pQ(r,mu);
var len=kC(r,mu);
if(ground){len=nh(r,mu);}
let nu=dot(dir,params.sun.xyz);
var kK=1.0/(4.0*PI);
var wu=kK;
if(full){kK=3.0/(16.0*PI)*(1.0+nu*nu);wu=pv(nu);}
var result=Er(vec3f(0.0),vec3f(0.0));
var view=vec3f(1.0);
var previous=0.0;
for(var i=0u;i<steps;i++){
let s=f32(i+1u)/f32(steps);
let next=len*s*s;
let dt=next-previous;
let p=origin+dir*(0.5*(previous+next));
previous=next;
let pr=length(p);
let d=rt(pr);
let e=extinction(d);
let AJ=gq(pr,dot(p,params.sun.xyz)/pr);
let qf=RAYLEIGH*d.x;
let qe=MIE_SCATTERING*d.y;
var ms=vec3f(0.0);
if(full){ms=fJ(multipleTable,vec2f(iV(pr-R_GROUND)*f32(MS_ALTITUDES-1u),0.0));}
let source=AJ*(qf*kK+qe*wu)+(qf+qe)*ms;
let segment=exp(-e*dt);
let weight=(1.0-segment)/max(e,vec3f(1e-9));
result.radiance+=view*source*weight;
result.throughput+=view*(qf+qe)*weight;
view*=segment;
}
if(ground){
let p=origin+dir*len;
let pr=length(p);
let yD=dot(p,params.sun.xyz)/pr;
let irradiance=gq(pr,yD)*max(yD,0.0)+zQ;
result.radiance+=view*ALBEDO/PI*irradiance;
}
return result;
}
fn tI(row:f32)->f32{
let x=row/f32(SV_SIZE.y-1u)*2.0-1.0;
return sign(x)*x*x*(PI/2.0);
}
fn jr(e:f32)->f32{
let x=sign(e)*sqrt(abs(e)/(PI/2.0));
return clamp((x+1.0)*0.5,0.0,1.0)*f32(SV_SIZE.y-1u);
}
@compute@workgroup_size(8,8)
fn transmittance(@builtin(global_invocation_id)id:vec3u){
if(any(id.xy>=T_SIZE)){return;}
let mu=f32(id.x)/f32(T_SIZE.x-1u)*2.0-1.0;
let r=R_GROUND+po(f32(id.y)/f32(T_SIZE.y-1u));
if(pQ(r,mu)){textureStore(output,vec2i(id.xy),vec4f(0.0,0.0,0.0,1.0));return;}
let len=kC(r,mu);
var depth=vec3f(0.0);
for(var i=0u;i<48u;i++){
let t=(f32(i)+0.5)/48.0*len;
depth+=extinction(rt(sqrt(t*t+2.0*r*mu*t+r*r)))*(len/48.0);
}
textureStore(output,vec2i(id.xy),vec4f(exp(-depth),1.0));
}
@compute@workgroup_size(8,8)
fn multiple(@builtin(global_invocation_id)id:vec3u){
if(id.x>=MS_ALTITUDES||id.y>0u){return;}
let r=R_GROUND+po(f32(id.x)/f32(MS_ALTITUDES-1u));
var second=vec3f(0.0);
var un=vec3f(0.0);
for(var i=0u;i<64u;i++){
let mu=1.0-2.0*(f32(i)+0.5)/64.0;
let phi=f32(i)*PI*(3.0-sqrt(5.0));
let s=sqrt(1.0-mu*mu);
let result=Bh(vec3f(0.0,r,0.0),vec3f(s*cos(phi),mu,s*sin(phi)),20u,false,vec3f(0.0));
second+=result.radiance/64.0;
un+=result.throughput/64.0;
}
textureStore(output,vec2i(id.xy),vec4f(second/(1.0-un),1.0));
}
@compute@workgroup_size(8,8)
fn skyView(@builtin(global_invocation_id)id:vec3u){
if(any(id.xy>=SV_SIZE)){return;}
let e=tI(f32(id.y));
let phi=f32(id.x)/f32(SV_SIZE.x-1u)*PI;
var sky=vec3f(0.0);
if(params.size.w>0.0){sky=textureLoad(irradianceTable,vec2i(0),0).rgb;}
let result=Bh(vec3f(0.0,R_GROUND+CAMERA_ALTITUDE,0.0),vec3f(cos(e)*cos(phi),sin(e),cos(e)*sin(phi)),40u,true,sky);
textureStore(output,vec2i(id.xy),vec4f(result.radiance,1.0));
}
@compute@workgroup_size(8,8)
fn irradiance(@builtin(global_invocation_id)id:vec3u){
if(id.x>=2u||id.y>0u){return;}
var sky=vec3f(0.0);
for(var i=0u;i<128u;i++){
let e=(f32(i)+0.5)/128.0*(PI/2.0);
let weight=2.0*sin(e)*cos(e)*(PI/2.0/128.0)*(PI/48.0);
for(var j=0u;j<48u;j++){
let phi=(f32(j)+0.5)/48.0*PI;
sky+=fJ(skyTable,vec2f(phi/PI*f32(SV_SIZE.x-1u),jr(e)))*weight;
}
}
if(id.x==0u){textureStore(output,vec2i(id.xy),vec4f(sky,1.0));return;}
let AJ=gq(R_GROUND+CAMERA_ALTITUDE,params.sun.y);
let kF=vec3f(0.2126,0.7152,0.0722);
let horizontal=dot(sky,kF)+dot(AJ,kF)*max(params.sun.y,0.0);
let scale= ${T} /sqrt(max(horizontal, ${x} *1e-3)* ${x});
textureStore(output,vec2i(id.xy),vec4f(AJ,scale));
}
fn ie(texel:vec2f)->vec3f{
let theta=texel.y/params.size.y*PI;
let phi=texel.x/params.size.x*2.0*PI;
return vec3f(-sin(theta)*cos(phi),cos(theta),-sin(theta)*sin(phi));
}
@compute@workgroup_size(8,8)
fn map(@builtin(global_invocation_id)id:vec3u){
if(any(id.xy>=vec2u(params.size.xy))){return;}
let texel=vec2f(id.xy)+0.5;
let dir=ie(texel);
let xU=abs(atan2(dir.z,dir.x)-params.sun.w);
let yp=xU-floor(xU/(2.0*PI))*(2.0*PI);
let ev=min(yp,2.0*PI-yp);
let e=asin(clamp(dir.y,-1.0,1.0));
var radiance=fJ(skyTable,vec2f(ev/PI*f32(SV_SIZE.x-1u),jr(e)));
let sun=textureLoad(irradianceTable,vec2i(1,0),0);
let radius=params.sunWorld.w;
let vR=PI/params.size.y;
if(acos(clamp(dot(dir,params.sunWorld.xyz),-1.0,1.0))<radius+3.0*vR/max(sqrt(1.0-dir.y*dir.y),0.05)){
var coverage=0.0;
for(var y=0u;y<6u;y++){for(var x=0u;x<6u;x++){
let d=ie(texel-0.5+(vec2f(f32(x),f32(y))+0.5)/6.0);
let angle=2.0*asin(min(length(d-params.sunWorld.xyz)*0.5,1.0));
let t=angle/radius;
if(t<1.0){coverage+=1.0-0.6*(1.0-sqrt(1.0-t*t));}
}}
let vP=2.0*PI*(1.0-cos(radius));
radiance+=coverage/36.0/(vP*(1.0-0.6/3.0))*sun.rgb;
}
textureStore(output,vec2i(id.xy),vec4f(radiance*sun.a*params.scale.xyz+params.ambient.xyz,1.0));
}
`;class M{device;tables;uniforms;pipelines;inputs={transmittance:[],multiple:[1,2],skyView:[1,2,4],irradiance:[1,3],map:[3,4]};time;constructor(e){this.device=e;const a=(t,i,r)=>e.createTexture({label:t,size:[i,r],format:"rgba32float",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.STORAGE_BINDING});this.tables={transmittance:a("Sky transmittance",256,64),multiple:a("Sky multiple scattering",32,1),skyView:a("Sky view",96,192),irradiance:a("Sky irradiance",2,1)},this.uniforms=[0,1].map(()=>e.createBuffer({label:"Sky parameters",size:80,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}));const n=e.createShaderModule({label:"Procedural sky",code:R});this.pipelines={};for(const t of Object.keys(this.inputs)){const i=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,buffer:{type:"uniform"}},...this.inputs[t].map(r=>({binding:r,visibility:GPUShaderStage.COMPUTE,texture:{sampleType:"unfilterable-float"}})),{binding:5,visibility:GPUShaderStage.COMPUTE,storageTexture:{access:"write-only",format:"rgba32float"}}]});this.pipelines[t]=e.createComputePipeline({label:`Sky ${t}`,layout:e.createPipelineLayout({bindGroupLayouts:[i]}),compute:{module:n,entryPoint:t}})}}bake(e,a){const{width:n,height:t,sky:i,intensity:r,ambient:h}=e;if(n>this.device.limits.maxTextureDimension2D||t>this.device.limits.maxTextureDimension2D)throw new RangeError("ProceduralSky resolution exceeds the device texture size limit.");const{elevation:y,azimuth:g}=E(i.time),u=y*Math.PI/180,c=g*Math.PI/180,f=new Float32Array([Math.cos(u),Math.sin(u),0,c,Math.cos(u)*Math.cos(c),Math.sin(u),Math.cos(u)*Math.sin(c),k*Math.PI/180,n,t,0,0,r,r,r,1,...h,0]);this.device.queue.writeBuffer(this.uniforms[0],0,f),f[11]=1,this.device.queue.writeBuffer(this.uniforms[1],0,f);const d=this.device.createCommandEncoder({label:"Procedural sky"}),s=(l,p,b=!1)=>{const m=this.pipelines[l],I={1:this.tables.transmittance,2:l==="multiple"?this.tables.transmittance:this.tables.multiple,3:this.tables.skyView,4:this.tables.irradiance},_=this.device.createBindGroup({layout:m.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.uniforms[b?1:0]}},...this.inputs[l].map(v=>({binding:v,resource:I[v].createView()})),{binding:5,resource:p.createView()}]}),o=d.beginComputePass({label:`Sky ${l}`});o.setPipeline(m),o.setBindGroup(0,_),o.dispatchWorkgroups(Math.ceil(p.width/8),Math.ceil(p.height/8)),o.end()};this.time===void 0&&s("transmittance",this.tables.transmittance),this.time!==i.time&&(s("multiple",this.tables.multiple),s("skyView",this.tables.skyView),s("irradiance",this.tables.irradiance),s("skyView",this.tables.skyView,!0)),s("map",a,!0),this.device.queue.submit([d.finish()]),this.time=i.time}dispose(){Object.values(this.tables).forEach(e=>e.destroy()),this.uniforms.forEach(e=>e.destroy())}}export{M as WGPUSkyBaker};
