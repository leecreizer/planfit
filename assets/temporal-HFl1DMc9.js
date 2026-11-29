import{R as se,c as F,i as oe,m as ne,a as ce}from"./mutracer-BAH4-aFC.js";import{c as ue}from"./oidn-CSyr4AP5.js";import"./preload-helper-Ct5FWWRu.js";import"./version-C7PFt30-.js";const le=`
struct Params{size:vec2u,slot:u32,samples:u32}
struct Record{endpoint:vec4u,motion:vec4f}
@group(0)@binding(0)var<uniform>p:Params;
@group(0)@binding(1)var<storage,read>radianceSum:array<vec4f>;
@group(0)@binding(2)var<storage,read>albedoSum:array<vec4f>;
@group(0)@binding(3)var<storage,read>records:array<Record>;
@group(0)@binding(4)var<storage,read>hdr:array<vec4f>;
@group(0)@binding(5)var radianceOut:texture_storage_2d_array<rgba16float,write>;
@group(0)@binding(6)var endpointOut:texture_storage_2d_array<rgba32uint,write>;
struct CameraData{vp:mat4x4f,lens:vec4f}
@group(0)@binding(7)var<storage,read>cameraData:array<CameraData>;

fn tG(at:vec2i)->u32{
return u32(at.x)+p.size.x*(p.size.y-1u-u32(at.y));
}

fn ne(at:vec2i)->Record{
return records[p.size.x*p.size.y+tG(at)];
}
fn qz(at:vec2i,key:vec3u)->bool{
if(any(at<vec2i(0))||any(at>=vec2i(p.size))){return false;}
return all(records[tG(at)].endpoint.xyz==key);
}

fn normalDerivative(a:Record,b:Record)->f32{
let dp=b.motion.xyz-a.motion.xyz;
let dn=bitcast<vec3f>(b.endpoint.xyz)-bitcast<vec3f>(a.endpoint.xyz);
return dot(dn,dp)/max(dot(dp,dp),1e-12);
}

fn kA(at:vec2i,axis:vec2i,key:vec3u,center:Record)->vec3f{
let Ex=qz(at-axis,key);
let Ew=qz(at+axis,key);
var lo=center;
var hi=center;
if(Ex){lo=ne(at-axis);}
if(Ew){hi=ne(at+axis);}
let mid=normalDerivative(lo,hi);
let noise=abs(normalDerivative(center,hi)-normalDerivative(lo,center))*.5;
return vec3f(mid,noise,select(0.,1.,Ex&&Ew));
}

fn vl(pixel:vec2i,source:u32,record:Record,samples:f32)->vec3f{
let mq=record.motion.xy;
let rl=record.motion.zw;
let distance=bitcast<f32>(record.endpoint.z);
if(distance==0.||any(abs(mq)>=vec2f(p.size))||any(abs(rl)>=vec2f(p.size))){
return vec3f(mq,1.);
}
let camera=cameraData[p.slot];
let position=ne(pixel);
let depth=bitcast<f32>(position.endpoint.w);
if(!(depth>0.)||!(camera.lens.x>0.)){return vec3f(mq,1.);}
let normal=bitcast<vec3f>(position.endpoint.xyz);
let key=records[source].endpoint.xyz;
let kx=kA(pixel,vec2i(1,0),key,position);
let ky=kA(pixel,vec2i(0,1),key,position);
let k=vec2f(kx.x,ky.x);
let parallax=mq-rl;
let lobes=unpack2x16float(record.endpoint.w);
let cosine=lobes.y;
let vp=camera.vp;
let ED=vec3f(vp[0].w,vp[1].w,vp[2].w);
if(dot(ED,ED)<=1e-12){return vec3f(mq,1.);}
let CN=vp*vec4f(position.motion.xyz,1.);
let BH=vp*vec4f(normal,0.);
let uc=(BH.xy-CN.xy/CN.w*BH.w)*vec2f(f32(p.size.x),-f32(p.size.y));
var np=vec2f(1,0);
if(dot(uc,uc)>1e-8){np=normalize(uc);}
let sg=np*np;
let projected=(vec2f(pixel)+.5-.5*vec2f(p.size))/camera.lens.x;
let wg=depth*sqrt(1.+dot(projected,projected));
let zr=select(wg,distance*wg/(wg+distance),distance>0.);
let CX=vec2f(dot(k,sg),dot(k,sg.yx));
let power=2.*zr*vec2f(1./max(.05,cosine),cosine);
let u=power*CX;
let ag=1.+u;
if(max(abs(u.x),abs(u.y))<1e-4){return vec3f(mq,1.);}
if(any(ag<vec2f(.25))||min(kx.z,ky.z)==0.){return vec3f(mq,-2.);}
let Bz=vec2f(-np.y,np.x);
let components=vec2f(dot(parallax,np),dot(parallax,Bz));
let adjusted=components/ag;
let correction=adjusted.x*np+adjusted.y*Bz;
let BY=max(abs(k.x),abs(k.y))*wg*length(correction)/(camera.lens.x*max(.2,cosine));
let ye=vec2f(kx.y,ky.y);
let EI=power*vec2f(dot(ye,sg),dot(ye,sg.yx));
let yh=length(adjusted*EI/ag);
let aperture=camera.lens.x*camera.lens.y*(1./max(depth,1e-4)-select(0.,1./(depth+distance),distance>0.));
let iP=length(correction)*BY+yh+aperture*max(abs(u.x/ag.x),abs(u.y/ag.y));

let Dg=.5+camera.lens.x*lobes.x*lobes.x/max(ag.x,ag.y);
let yl=sqrt(max(1.,samples/3.))-1.;
let uQ=yl*(.5+iP)/Dg;
if(uQ>=1.){return vec3f(mq,1.);}
let trust=(1.-smoothstep(.10,.45,iP))*smoothstep(.25,.48,cosine)*
(1.-smoothstep(.5,1.,uQ));

let Br=select(-2.,-trust,trust>=0.00006103515625);
return vec3f(rl+correction,Br);
}

fn sC(raw:vec4u)->u32{
let distance=bitcast<f32>(raw.z);

let Dh=clamp(log2(max(distance,exp2(-120.))),-120.,120.);
let yL=1u+u32(round((Dh+120.)*256.));
let depth=select(select(yL,65535u,distance<0.),0u,raw.z==0u);
let lobes=vec2u(round(clamp(unpack2x16float(raw.w),vec2f(0),vec2f(1))*255.));
return depth|(lobes.x<<16u)|(lobes.y<<24u);
}
@compute@workgroup_size(8,8)fn main(@builtin(global_invocation_id)g:vec3u){
if(any(g.xy>=p.size)){return;}
let source=tG(vec2i(g.xy));
let targetIndex=g.y*p.size.x+g.x;
let record=records[2u*p.size.x*p.size.y+source];
let samples=select(f32(p.samples),albedoSum[source].w,albedoSum[source].w>0.0);
let reflected=clamp(radianceSum[source].rgb/max(1.0,samples),vec3f(0),max(hdr[targetIndex].rgb,vec3f(0)));
let finite=all(abs(reflected)<=vec3f(65504));
let corrected=vl(vec2i(g.xy),source,record,samples);
textureStore(radianceOut,vec2i(g.xy),i32(p.slot),vec4f(select(vec3f(0),reflected,finite),corrected.z));

let displacement=pack2x16float(clamp(corrected.xy,vec2f(-65504),vec2f(65504)));
textureStore(endpointOut,vec2i(g.xy),i32(p.slot),
vec4u(record.endpoint.xy,displacement,sC(record.endpoint)));
}
`;function de(s){return`
@group(0)@binding(${s})var reflected:texture_2d_array<f32>;
@group(0)@binding(${s+1})var endpoints:texture_2d_array<u32>;
@group(0)@binding(${s+2})var<storage,read_write>reflectedTotal:array<vec4f>;
const OPTICAL_SILHOUETTE=14.;

fn oF(at:vec2i,frame:u32)->f32{
return textureLoad(reflected,at,i32(frame),0).a;
}

fn vH(model:f32)->f32{
return select(select(-model,0.,model<-1.),1.,model>=0.);
}

fn reflection(at:vec2i,frame:u32)->vec3f{
return textureLoad(reflected,at,i32(frame),0).rgb;
}

fn uO(at:vec2i,sP:vec3f)->vec3f{
let ER=radiance(at,p.source);
let tg=max(sP,vec3f(0.));
return min(tg,reflection(at,p.source)*(tg/max(ER,vec3f(1e-12))));
}

fn endpoint(at:vec2i,frame:u32)->vec4u{
return textureLoad(endpoints,at,i32(frame),0);
}
fn lP(record:vec4u)->u32{return record.w&65535u;}
fn iQ(record:vec4u)->vec2f{
return vec2f((vec2u(record.w)>>vec2u(16u,24u))&vec2u(255u))/255.;
}

fn qK(q:vec2f,frame:u32,id:vec3u,revision:u32,key:vec2u)->vec4f{
if(!wn(q)){return vec4f(0);}
let origin=vec2i(floor(q));
let phase=fract(q);
var motion=vec2f(0);var support=0.;var confidence=0.;
for(var dy=0;dy<2;dy++){for(var dx=0;dx<2;dx++){
let at=min(origin+vec2i(dx,dy),vec2i(p.size)-1);
let record=endpoint(at,frame);
if(!ds(at,frame,id,revision)||any(record.xy!=key)){continue;}
let delta=unpack2x16float(record.z);
let trust=vH(oF(at,frame));
if(trust<=0.||any(abs(delta)>=vec2f(p.size))){continue;}
let w=select(1.-phase.x,phase.x,dx==1)*select(1.-phase.y,phase.y,dy==1);
support+=w;
confidence+=w*trust;
motion+=w*delta;
}}
return vec4f(motion/max(support,1e-6),support,confidence/max(support,1e-6));
}

fn kq(a:vec4u,b:vec4u)->f32{
let d0=lP(a);
let d1=lP(b);
if(d0==0u||d1==0u){return 0.;}
let ra=iQ(a).x;
let rb=iQ(b).x;
let roughness=exp(-8.*abs(ra*ra-rb*rb));
if(d0==65535u||d1==65535u){return select(0.,roughness,d0==d1);}
let error=1.-exp2(-abs(f32(d1)-f32(d0))/256.);
return roughness*(1.-smoothstep(.08,.35,error));
}

fn ru(at:vec2i,slot:u32,id:vec3u,revision:u32,record:vec4u)->bool{
let offsets=array<vec2i,4>(vec2i(-1,0),vec2i(1,0),vec2i(0,-1),vec2i(0,1));
for(var i=0u;i<4u;i++){
let q=at+offsets[i];
if(any(q<vec2i(0))||any(q>=vec2i(p.size))||!ds(q,slot,id,revision)){return false;}
let old=endpoint(q,slot);
if(any(old.xy!=record.xy)||kq(record,old)<.6){return false;}
}
return true;
}

fn countReflectionTap(index:u32,reason:u32){
if((p.mode&32u)==0u){return;}
let offset=index+p.size.x*p.size.y*2u;
var bins=bitcast<vec4u>(reflectedTotal[offset]);
bins[reason/4u]+=1u<<(8u*(reason%4u));
reflectedTotal[offset]=bitcast<vec4f>(bins);
}

fn qD(q:vec2f,seed:vec2f,frame:u32,id:vec3u,revision:u32,key:vec2u)->vec4f{
var xK=seed;
for(var iteration=0;iteration<4;iteration++){
let m=qK(xK,frame,id,revision,key);
if(m.z<.5){return vec4f(0,0,0,4);}
xK=q-m.xy;
}
let check=qK(xK,frame,id,revision,key);
if(check.z<.5){return vec4f(0,0,0,4);}
if(distance(xK+check.xy,q)>.25){return vec4f(0,0,0,5);}
return vec4f(xK,min(check.z,check.w),0);
}

fn zH(x:vec2i,id:vec3u,revision:u32,record:vec4u,DS:vec2f)->vec4f{
let count=arrayLength(&cameras);
let zX=select(-1,1,p.delta>0);
var q=vec2f(x);
var frame=p.current;
var confidence=1.;
for(var step=0;step<abs(p.delta);step++){
let next=u32((i32(frame)+zX+i32(count))%i32(count));
if(zX<0){
let m=qK(q,frame,id,revision,record.xy);
if(m.z<.5){return vec4f(0,0,0,3);}
q+=m.xy;
confidence=min(confidence,min(m.z,m.w));
}else{
let uk=q+(DS-vec2f(x))/f32(p.delta);
let previousMotion=qK(q,frame,id,revision,record.xy);
let BB=select(uk,q-previousMotion.xy,previousMotion.z>=.5);
var rD=qD(q,BB,next,id,revision,record.xy);

if(rD.z<=0.&&distance(BB,uk)>.5){
rD=qD(q,uk,next,id,revision,record.xy);
}
if(rD.z<=0.){return rD;}
q=rD.xy;
confidence=min(confidence,rD.z);
}
if(!wn(q)){return vec4f(0,0,0,6);}
let candidate=vec2i(floor(q+0.5));
if(!ds(candidate,next,id,revision)){return vec4f(0,0,0,7);}
let prior=endpoint(candidate,next);
if(any(prior.xy!=record.xy)){return vec4f(0,0,0,8);}

confidence=min(confidence,kq(record,prior));
if(confidence<=0.){return vec4f(0,0,0,9);}
frame=next;
}
return vec4f(q,confidence,0);
}

fn virtualWeight(x:vec2i,landing:vec4f,wP:f32,record:vec4u)->vec2f{
if(landing.z<=0.){return vec2f(0,landing.w);}
let nearest=vec2i(floor(landing.xy+0.5));
let pos=surface(x,p.current,0u);
let vJ=surface(nearest,p.source,0u);
if(vJ.w<=0.0001||abs(vJ.w-wP)>.05*wP){return vec2f(0,10);}
if(abs(coc(pos.w,p.current)-coc(vJ.w,p.source))>.5){return vec2f(0,11);}
if(iO(nearest,p.source)){return vec2f(0,10);}
let normal=surface(x,p.current,1u).xyz;
let pk=surface(nearest,p.source,1u).xyz;
let alignment=clamp(dot(normal,pk),-1.,1.);

let roughness=iQ(record).x;
let lobe=max(.04,2.*roughness*roughness);
let angle=acos(alignment);
let normalWeight=1.-smoothstep(lobe,lobe*2.+.01,angle);
if(normalWeight<=0.){return vec2f(0,12);}
let coverage=smoothstep(.94,1.,min(gF(x,p.current),gF(nearest,p.source)));
let footprint=oB(x,landing.xy,nearest,vJ.w);
if(coverage<=0.||footprint<=0.){return vec2f(0,13);}
return vec2f(min(landing.z,vH(oF(nearest,p.source)))*normalWeight*coverage*footprint,0);
}

fn zY(at:vec2i,depth:f32)->vec3f{
let vp=cameras[p.current].vp;
let perspective=dot(vec3f(vp[0].w,vp[1].w,vp[2].w),vec3f(vp[0].w,vp[1].w,vp[2].w))>1e-12;
let scale=select(1.,depth,perspective)/cameras[p.current].lens.x;
return vec3f((vec2f(at)-.5*vec2f(p.size))*vec2f(1,-1)*scale,depth);
}

fn kA(x:vec2i,axis:vec2i,id:vec3u,revision:u32)->f32{
let vp=cameras[p.current].vp;
let right=normalize(vec3f(vp[0].x,vp[1].x,vp[2].x));
let up=normalize(vec3f(vp[0].y,vp[1].y,vp[2].y));
let basis=mat3x3f(right,up,normalize(cross(up,right)));
var Al=array<vec2i,2>(x,x);
for(var side=0;side<2;side++){
let at=x+select(-axis,axis,side==1);
if(all(at>=vec2i(0))&&all(at<vec2i(p.size))&&ds(at,p.current,id,revision)&&
surface(at,p.current,0u).w>0.0001){Al[side]=at;}
}
if(all(Al[0]==Al[1])){return 0.;}
let a=zY(Al[0],surface(Al[0],p.current,0u).w);
let b=zY(Al[1],surface(Al[1],p.current,0u).w);
let dp=basis*(b-a);
let dn=surface(Al[1],p.current,1u).xyz-surface(Al[0],p.current,1u).xyz;
return dot(dn,dp)/max(dot(dp,dp),1e-12);
}

fn Bs(x:vec2i,id:vec3u,revision:u32,record:vec4u,parallax:vec2f)->f32{
let code=lP(record);
let slip=length(parallax);
let depth=surface(x,p.current,0u).w;
let zr=exp2((f32(code)-1.)/256.-120.);
let sky=code==65535u;
let lens=cameras[p.current].lens;
let aperture=lens.x*lens.y*(1./max(depth,1e-4)-select(1./(depth+zr),0.,sky));
if(code==0u||slip+aperture<1e-4){return 1.;}
let kx=kA(x,vec2i(1,0),id,revision);
let ky=kA(x,vec2i(0,1),id,revision);
let direction=parallax/max(slip,1e-6);
let scale=2.*iQ(record).y*select(zr*depth/(depth+zr),depth,sky);
let u=scale*vec2f(kx*direction.x*direction.x+ky*direction.y*direction.y,
select(ky,kx,abs(kx)>abs(ky)));
if(any(1.+u<vec2f(.25))){return 0.;}
let error=dot(vec2f(slip,aperture),abs(u/(1.+u)));
return 1.-smoothstep(.1,.5,error);
}

fn tA(
x:vec2i,index:u32,tap:mR,q:vec3f,weight:f32,sP:vec3f,EU:f32,
metallic:f32,fc:f32,jZ:bool
){
let record=endpoint(x,p.current);
let lobes=iQ(record);
let zv=1.-lobes.x;

let roughness=lobes.x;
let dominant=mix(1.,zv*zv*(.5+.5*lobes.y),
smoothstep(0.,.25,roughness));
let id=qC(x,p.current);
let revision=jJ(x,p.current);
let delta=unpack2x16float(record.z);
let Bg=mh(x,p.current).xy;
let zG=lP(record)!=0u&&all(abs(delta)<vec2f(p.size));
var Df=vec4f(0,0,0,2);
if(lP(record)!=0u&&dominant>0.01&&gF(x,p.current)>.94){
Df=zH(x,id,revision,record,q.xy);
}

let CJ=select(vec2f(0),(delta-Bg)*f32(abs(p.delta)),zG);
let parallax=select(CJ,Df.xy-q.xy,Df.z>0.);
let model=oF(x,p.current);
var trust=vH(model);
if(model>=0.){trust=Bs(x,id,revision,record,parallax);}
var validation=virtualWeight(x,Df,q.z,record);
let vV=vec2i(floor(Df.xy+0.5));
let wp=metallic>METALLIC_THRESHOLD;
if(jZ&&roughness<.15&&trust>0.&&validation.x>0.&&
(fc<.95||length(parallax)>.15)&&
(!ru(x,p.current,id,revision,record)||
!ru(vV,p.source,id,revision,record))){
validation=vec2f(0.,OPTICAL_SILHOUETTE);
}

let footprint=max(.5,cameras[p.current].lens.x*roughness*roughness);
let xC=smoothstep(footprint,2.*footprint,length(parallax));
let wC=select(mix(fc,1.,xC),1.,!jZ||roughness>=.15);
let amount=dominant*validation.x*wC;
let rG=uO(tap.at,sP);
let xX=endpoint(tap.at,p.source);
let slip=length(CJ);
let Aq=select(0.,kq(record,xX),all(xX.xy==record.xy));
let mismatch=select(0.,dominant*smoothstep(.25,2.,slip)*(1.-Aq),zG);

let fade=mix(1.,smoothstep(.05,.20,roughness),smoothstep(.25,2.,select(slip,length(parallax),jZ)));
let fallback=select(1.,fade,wp||jZ);
let wl=mix(1.,(1.-amount)*(1.-mismatch)*fallback,trust);
var surfaceWeight=select(weight*min(fc,wl),0.,validation.y==OPTICAL_SILHOUETTE);
if(surfaceWeight>0.){surfaceWeight*=hZ(x,tap.at,true);}
var ut=EU*amount*trust;
if(ut>0.){ut*=hZ(x,vV,true);}
total[index]+=vec4f((sP-rG)*weight,weight);
reflectedTotal[index]+=vec4f(rG*surfaceWeight+
reflection(vV,p.source)*ut,surfaceWeight+ut);
if((p.mode&32u)!=0u){
let offset=p.size.x*p.size.y;
countReflectionTap(index,u32(validation.y));
reflectedTotal[index+offset]+=vec4f(f32(weight>0.),f32(ut>0.),f32(Df.z>0.),1.);
}
}
`}const E=4096,I=32,N=`
const GUIDE_MASK=65535u;
const CENTER_HIT=1u<<18u;
const HDR_OVERFLOW=1u<<20u;
const HDR_MISSING=1u<<21u;
`,C="r32uint",$=4,H=`
const METALLIC_THRESHOLD=0.10;
fn uN(roughness:vec2f,gloss:u32,reflections:bool)->u32{
let r=select(0.,roughness.x,abs(roughness.x)<=3.402823e38);
if(reflections&&!(roughness.y>METALLIC_THRESHOLD)){
if(gloss>>8u==0u){return u32(round(clamp(r,0.,1.)*65535.));}
return((gloss&255u)*257u)|((gloss>>8u)<<16u);
}

let ta=u32(round(clamp(roughness.y,0.,1.)*65530.));
let metallic=select(min(ta,6553u),max(ta,6554u),
roughness.y>METALLIC_THRESHOLD);
return u32(round(clamp(r,0.,1.)*65535.))|(metallic<<16u);
}
fn tu(record:u32)->vec3f{
let upper=record>>16u;
let metallic=upper>6553u;
return vec3f(f32(record&65535u)/65535.,f32(upper)/65530.,select(f32(upper)/255.,0.,metallic));
}
`,G=`${N}
fn nj(at:vec2i,slot:u32)->u32{
return u32(textureLoad(motions,at,i32(slot),0).w);
}
fn mh(at:vec2i,slot:u32)->vec4f{
let sample=textureLoad(motions,at,i32(slot),0);
return vec4f(sample.xyz,f32(u32(sample.w)&3u));
}
`,Y=`
const OVERFLOW_BUCKETS=${E}u;
struct Overflow{index:atomic<u32>,color:vec4f}
fn rT(index:u32,probe:u32,slot:u32)->u32{
return slot*OVERFLOW_BUCKETS+((index*2654435761u+probe)&(OVERFLOW_BUCKETS-1u));
}
`,fe=`
fn ws(at:vec2i,slot:u32,width:u32)->vec4f{
let value=textureLoad(hdr,at,i32(slot),0);
if((nj(at,slot)&HDR_OVERFLOW)==0u){return value;}
let key=u32(at.y)*width+u32(at.x)+1u;
for(var probe=0u;probe<OVERFLOW_BUCKETS;probe++){
let vY=rT(key,probe,slot);
let found=atomicLoad(&overflow[vY].index);
if(found==key){return overflow[vY].color;}
if(found==0u){break;}
}
return vec4f(0);
}
`,K=`
fn bF(at:vec2i,slot:u32,field:u32)->vec4f{
let surface=textureLoad(surfaces,at,i32(slot*2u+1u),0);
let hit=f32((nj(at,slot)&CENTER_HIT)!=0u);
if(field==1u){return vec4f(surface.w,0,0,hit);}
return vec4f(surface.xyz,hit);
}
`,pe=`
struct Params{size:vec2u,a:u32,b:u32,delta:i32,stage:u32,axis:u32,pad:u32}
struct Camera{vp:mat4x4f,lens:vec4f}
@group(0)@binding(0)var<uniform>p:Params;
@group(0)@binding(1)var surfaces:texture_2d_array<f32>;
@group(0)@binding(2)var ids:texture_2d_array<u32>;
@group(0)@binding(3)var<storage,read>cameras:array<Camera>;

fn qC(x:vec2i,frame:u32)->vec3u{return textureLoad(ids,x,i32(frame),0).xyz;}
fn hF(x:vec2i,frame:u32)->u32{return textureLoad(ids,x,i32(frame),0).w;}
fn ds(x:vec2i,frame:u32,id:vec3u,revision:u32)->bool{return all(qC(x,frame)==id)&&hF(x,frame)==revision;}
@group(0)@binding(6)var motions:texture_2d_array<f32>;
${G}
${K}
fn inside(q:vec2f)->bool{return all(q>=vec2f(0))&&all(q<=vec2f(p.size)-1.0);}
fn nearest(q:vec2f)->vec2i{return clamp(vec2i(floor(q+0.5)),vec2i(0),vec2i(p.size)-1);}
fn fW(q:vec2f,frame:u32,id:vec3u,revision:u32)->vec4f{
if(!inside(q)){return vec4f(0);}
let origin=vec2i(floor(q));let phase=fract(q);var value=vec4f(0);var fO=0.0;
for(var dy=0;dy<2;dy++){for(var dx=0;dx<2;dx++){
let at=origin+vec2i(dx,dy);if(any(at>=vec2i(p.size))){continue;}
let sample=mh(at,frame);
if(sample.w!=3.0||!ds(at,frame,id,revision)){continue;}
let weight=select(1.0-phase.x,phase.x,dx==1)*select(1.0-phase.y,phase.y,dy==1);
value+=sample*weight;fO+=weight;
}}
if(fO<=0.0){return vec4f(0);}
return vec4f(value.xyz/fO,3.0);
}
fn kQ(q:vec2f,frame:u32,field:u32,id:vec3u,revision:u32)->vec4f{
if(!inside(q)){return vec4f(0);}
let origin=vec2i(floor(q));let phase=fract(q);var value=vec4f(0);var fO=0.0;
for(var dy=0;dy<2;dy++){for(var dx=0;dx<2;dx++){
let at=origin+vec2i(dx,dy);if(any(at>=vec2i(p.size))||!ds(at,frame,id,revision)){continue;}
let sample=bF(at,frame,field);if(sample.w<=0.0){continue;}
let weight=select(1.0-phase.x,phase.x,dx==1)*select(1.0-phase.y,phase.y,dy==1);
value+=sample*weight;fO+=weight;
}}
if(fO<=0.0){return vec4f(0);}
value/=fO;
if(field==2u){value=vec4f(normalize(value.xyz),1.0);}
return value;
}
fn trace(q0:vec2f,id:vec3u,delta:i32,first:u32,capacity:u32)->vec4f{
let revision=hF(nearest(q0),first);
var q=q0;var depth=kQ(q,first,1u,id,revision).x;var n=kQ(q,first,2u,id,revision).xyz;
for(var step=0;step<abs(delta);step++){
let hE=i32(first)+select(-step,step+1,delta>0);
let nq=u32((hE+i32(capacity))%i32(capacity));
let wF=u32((hE-1+i32(capacity))%i32(capacity));
let CK=kQ(q,select(wF,nq,delta<0),2u,id,revision);
if(CK.w<=0.0||dot(n,CK.xyz)<0.95){return vec4f(q,depth,0);}
var next=q;var motion=vec4f(0);
if(delta<0){
motion=fW(q,nq,id,revision);if(motion.w!=3.0){return vec4f(q,depth,0);}
next=q+motion.xy;depth=motion.z;
}else{
motion=fW(q,nq,id,revision);if(motion.w!=3.0){return vec4f(q,depth,0);}
next=q-motion.xy;
var found=true;
for(var iteration=0;iteration<4;iteration++){
let edge=fW(next,nq,id,revision);if(edge.w!=3.0){found=false;break;}
next=q-edge.xy;motion=edge;
}
if(!found){return vec4f(q,depth,0);}
let edge=fW(next,nq,id,revision);
if(edge.w!=3.0||length(next+edge.xy-q)>=0.05){return vec4f(q,depth,0);}
let lO=kQ(next,nq,1u,id,revision);
if(lO.w<=0.0){return vec4f(q,depth,0);}
depth+=lO.x-motion.z;
}
if(!inside(next)){return vec4f(q,depth,0);}
let Dz=kQ(next,select(nq,wF,delta<0),2u,id,revision);
if(Dz.w<=0.0||dot(n,Dz.xyz)<0.95){return vec4f(q,depth,0);}
q=next;n=Dz.xyz;
}
return vec4f(q,depth,1);
}
`,he=pe+`
@group(0)@binding(4)var<storage,read_write>mapping:array<vec4f>;
@group(0)@binding(5)var<storage,read_write>counts:array<atomic<u32>>;
fn reject(x:vec2i,q:vec4f,y:vec2i)->u32{
let pos=bF(x,p.a,0u);let id=qC(x,p.a);
let revision=hF(x,p.a);
if(!(pos.w>0.5)){return 0u;}
if(!(q.w>0.5&&inside(q.xy)&&q.z>0.0)){return 1u;}
if(!ds(y,p.b,id,revision)){return 2u;}
let depth=bF(y,p.b,1u);
if(!(depth.w>0.5&&abs(depth.x-q.z)<=0.015*max(q.z,depth.x))){return 3u;}
let n=bF(x,p.a,2u);let o=bF(y,p.b,2u);
if(!(n.w>0.5&&o.w>0.5)){return 4u;}
return 9u;
}
var<workgroup>tU:array<atomic<u32>,20>;
@compute@workgroup_size(8,8)fn main(@builtin(global_invocation_id)g:vec3u,@builtin(local_invocation_index)local:u32){
if(all(g.xy<p.size)){
let x=vec2i(g.xy);let path=trace(vec2f(x),qC(x,p.a),p.delta,p.a,p.pad);
let q=vec4f(path.xy,path.z,path.w);let y=nearest(q.xy);
let reason=reject(x,q,y);
let at=select(vec2f(-1),q.xy,reason>=2u);
mapping[g.y*p.size.x+g.x]=vec4f(at,select(0.0,1.0,reason==9u),f32(reason));
if(p.axis==1u){
atomicAdd(&tU[reason],1u);
if(g.x>=1000u&&g.y<330u){atomicAdd(&tU[reason+10u],1u);}
}
}
workgroupBarrier();
if(p.axis==1u&&local<20u){
let count=atomicLoad(&tU[local]);
if(count>0u){atomicAdd(&counts[local],count);}
}
}
`,me=`
struct Params{size:vec2u,a:u32,b:u32,delta:i32,stage:u32,axis:u32,pad:u32}
@group(0)@binding(0)var<uniform>p:Params;
@group(0)@binding(1)var images:texture_2d_array<f32>;
@group(0)@binding(2)var<storage,read_write>total:array<vec4f>;
@group(0)@binding(3)var<storage,read_write>output:array<vec4f>;
@compute@workgroup_size(8,8)fn main(@builtin(global_invocation_id)g:vec3u){
if(any(g.xy>=p.size)){return;}
let color=textureLoad(images,vec2i(g.xy),i32(p.a),0);
let idx=g.y*p.size.x+g.x;
if(p.stage==0u){total[idx]=vec4f(color.rgb,1.0);return;}
output[idx]=vec4f(total[idx].rgb/total[idx].w,color.w);
}
`,ve=`
struct Params{size:vec2u,a:u32,b:u32,delta:i32,stage:u32,axis:u32,pad:u32}
@group(0)@binding(0)var<uniform>p:Params;
@group(0)@binding(1)var inputImage:texture_2d_array<f32>;
@group(0)@binding(2)var outputImage:texture_storage_2d_array<rgba16float,write>;
fn reflect(x:i32,n:i32)->i32{return select(select(x,2*n-x-2,x>=n),-x,x<0);}
@compute@workgroup_size(8,8)fn main(@builtin(global_invocation_id)g:vec3u){
if(any(g.xy>=p.size)){return;}
let x=vec2i(g.xy);var value=vec3f(0);var weights=0.0;
for(var k=-5;k<=5;k++){
let at=x+select(vec2i(k,0),vec2i(0,k),p.axis==1u);
let uv=vec2i(reflect(at.x,i32(p.size.x)),reflect(at.y,i32(p.size.y)));
let weight=exp(-0.5*pow(f32(abs(k))/1.2,2.0));
value+=textureLoad(inputImage,uv,i32(select(p.a,0u,p.axis==1u)),0).xyz*weight;weights+=weight;
}
textureStore(outputImage,x,i32(select(0u,p.a,p.axis==1u)),vec4f(value/weights,1));
}
`,J=`
struct Params{size:vec2u,a:u32,b:u32,delta:i32,stage:u32,axis:u32,pad:u32}
@group(0)@binding(0)var<uniform>p:Params;
@group(0)@binding(1)var<storage,read>input:array<vec4f>;
@group(0)@binding(2)var dst:texture_storage_2d_array<rgba16float,write>;
@compute@workgroup_size(8,8)fn main(@builtin(global_invocation_id)g:vec3u){
if(any(g.xy>=p.size)){return;}
var color=input[g.y*p.size.x+g.x];
if(p.stage==4u){
let linear=max(color.rgb,vec3f(0));
let encoded=select(1.055*pow(linear,vec3f(1.0/2.4))-0.055,12.92*linear,linear<=vec3f(0.0031308));
color=vec4f(clamp(encoded,vec3f(0),vec3f(1))*255.0,255);
}
textureStore(dst,vec2i(g.xy),i32(p.a),color);
}
`,ge=`
struct Params{size:vec2u,a:u32,b:u32,delta:i32,stage:u32,axis:u32,pad:u32}
@group(0)@binding(0)var<uniform>p:Params;
@group(0)@binding(1)var<storage,read>input:array<vec4u>;
@group(0)@binding(2)var<storage,read>revisions:array<vec2u>;
@group(0)@binding(3)var dst:texture_storage_2d_array<rgba32uint,write>;
fn hF(id:u32)->u32{
var low=0u;var high=p.pad;
for(var iteration=0u;iteration<32u&&low<high;iteration++){
let mid=low+(high-low)/2u;let entry=revisions[mid];
if(entry.x==id){return entry.y;}
if(entry.x<id){low=mid+1u;}else{high=mid;}
}
return 0u;
}
@compute@workgroup_size(8,8)fn main(@builtin(global_invocation_id)g:vec3u){
if(any(g.xy>=p.size)){return;}
let identity=input[g.y*p.size.x+g.x];
textureStore(dst,vec2i(g.xy),i32(p.a),vec4u(identity.xyz,hF(identity.z)));
}
`,ye=`
struct Params{size:vec2u,slot:u32,centerRecords:u32}
@group(0)@binding(0)var<uniform>p:Params;
@group(0)@binding(1)var<storage,read>depth:array<vec4f>;
@group(0)@binding(2)var<storage,read>normal:array<vec4f>;
@group(0)@binding(3)var<storage,read>roughness:array<vec4f>;
@group(0)@binding(4)var<storage,read>albedo:array<vec4f>;
@group(0)@binding(5)var<storage,read>color:array<vec4f>;
@group(0)@binding(6)var<storage,read>motion:array<vec4f>;
@group(0)@binding(7)var surfaceOut:texture_storage_2d_array<rgba16float,write>;
@group(0)@binding(8)var hdrOut:texture_storage_2d_array<rgba16float,write>;
@group(0)@binding(9)var motionOut:texture_storage_2d_array<rgba32float,write>;
${Y}
@group(0)@binding(10)var<storage,read_write>overflow:array<Overflow>;
@group(0)@binding(11)var materialOut:texture_storage_2d_array<${C},write>;
${N}
${H}
fn nearestHalf(value:f32)->f32{
let dK=abs(value);if(dK==0.||dK>65504.){return value;}
let step=select(exp2(floor(log2(dK))-10.),exp2(-24.),dK<exp2(-14.));
let scaled=dK/step;let lower=floor(scaled);let fraction=scaled-lower;
let Dc=select(0.,1.,fraction>.5||(fraction==.5&&(u32(lower)&1u)==1u));
return sign(value)*(lower+Dc)*step;
}
fn ww(value:vec4f)->vec4f{return vec4f(nearestHalf(value.x),nearestHalf(value.y),nearestHalf(value.z),nearestHalf(value.w));}
@compute@workgroup_size(8,8)fn main(@builtin(global_invocation_id)g:vec3u){
if(any(g.xy>=p.size)){return;}
let i=g.y*p.size.x+g.x;
let at=vec2i(g.xy);
let layer=i32(p.slot);
var nZ=vec2f(0.);
var gloss=0u;
if(p.centerRecords!=0u){
let source=2u*(p.size.x*p.size.y+(p.size.y-1u-g.y)*p.size.x+g.x);
nZ=vec2f(depth[source].w,depth[source+1u].w);
gloss=u32(max(0.,nZ.y-1.));
}else{
nZ=depth[i].xw;
}
let hit=nZ.y>.5;
let surface=vec4f(normal[i].xyz,nZ.x);
textureStore(surfaceOut,at,layer*2,ww(surface));
textureStore(surfaceOut,at,layer*2+1,surface);

let r=roughness[i];
textureStore(materialOut,at,layer,vec4u(uN(r.xy,gloss,p.centerRecords!=0u),0,0,0));
let peak=max(albedo[i].x,max(albedo[i].y,albedo[i].z));
let guide=u32(floor(255.*sqrt(clamp(peak,0.,1.))+.5));
let coverage=u32(floor(255.*clamp(r.w,0.,1.)+.5));
let m=motion[i];
var flags=u32(m.w)|(guide<<10u)|(coverage<<2u)|
select(0u,CENTER_HIT,hit);

let rgba=color[i];
let ET=vec4f(ww(vec4f(clamp(rgba.rgb,vec3f(-65504),vec3f(65504)),0.)).rgb,rgba.a);
if(any(!(abs(rgba)<=vec4f(65504)))){
flags|=HDR_MISSING;
let key=i+1u;
for(var probe=0u;probe<OVERFLOW_BUCKETS;probe++){
let vY=rT(key,probe,p.slot);
loop{
let Eu=atomicCompareExchangeWeak(&overflow[vY].index,0u,key);
if(Eu.exchanged){
overflow[vY].color=vec4f(rgba.rgb,select(nearestHalf(rgba.a),rgba.a,abs(rgba.a)>65504.));
flags=(flags&~HDR_MISSING)|HDR_OVERFLOW;
break;
}
if(Eu.old_value!=0u){break;}
}
if((flags&HDR_OVERFLOW)!=0u){break;}
}
}
textureStore(hdrOut,at,layer,ET);

textureStore(motionOut,at,layer,vec4f(m.xyz,f32(flags)));
}
`;class xe{device;label;buffer;constructor(e,t){this.device=e,this.label=t,this.buffer=this.create(8),this.device.queue.writeBuffer(this.buffer,0,new Uint32Array(2))}create(e){return this.device.createBuffer({label:this.label,size:e,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST})}async write(e){const t=Math.max(8,e.length*8);if(t>this.buffer.size){await this.device.queue.onSubmittedWorkDone();const r=this.buffer;this.buffer=this.create(t),r.destroy()}const i=new Uint32Array(Math.max(2,e.length*2));for(let r=0;r<e.length;r++)i[r*2]=e[r][0],i[r*2+1]=e[r][1];return this.device.queue.writeBuffer(this.buffer,0,i),this.buffer}dispose(){this.buffer.destroy()}}class M{device;width;height;capacity;guideCapacity;bytes;frames=new Map;resources=new Map;guideFrames=new Map;revisions;capturePipeline;guidePipeline;idPipeline;reflectionPipeline;reflections;params;surface;motion;material;id;raw;guides;meta;overflow;customGuides;static async create(e,t,i,r,a,o,n=!1){const c=new M(e,t,i,r,a);try{return await c.init(o,n),c}catch(u){throw c.dispose(),u}}constructor(e,t,i,r,a){this.device=e,this.width=t,this.height=i,this.capacity=r,this.guideCapacity=a,this.bytes=t*i*16}texture(e,t,i="rgba16float"){const r=this.device.createTexture({label:e,size:[this.width,this.height,t],format:i,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.STORAGE_BINDING|GPUTextureUsage.COPY_SRC}),a=i===C?$:i==="rgba16float"?8:16;return this.resources.set(r,this.width*this.height*t*a),r}buffer(e,t,i=GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC){const r=this.device.createBuffer({label:e,size:t,usage:i});return this.resources.set(r,t),r}async init(e,t){const i=this.device;this.surface=this.texture("Temporal surface history",this.capacity*2),this.motion=this.texture("Temporal motion and surface flags",this.capacity,"rgba32float"),this.material=this.texture("Temporal surface materials",this.capacity,C),this.id=this.texture("Temporal IDs and material revisions",this.capacity,"rgba32uint"),this.raw=this.texture("Temporal HDR history",this.capacity),this.guides=this.texture("Temporal spatial guides",this.guideCapacity*2),this.meta=this.buffer("Temporal cameras",this.capacity*80),this.overflow=this.buffer("Temporal HDR overflow",this.capacity*E*I),this.params=this.buffer("Temporal capture parameters",32,GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST),this.revisions=new xe(i,"Temporal material revision table"),e&&(this.customGuides=Array.from({length:this.guideCapacity},()=>({albedo:this.buffer("Temporal custom albedo guide",this.bytes),normal:this.buffer("Temporal custom normal guide",this.bytes)})));const r=async(a,o)=>{const n=i.createShaderModule({label:a,code:o});return i.createComputePipelineAsync({label:a,layout:"auto",compute:{module:n,entryPoint:"main"}})};this.capturePipeline=await r("Temporal history capture",ye),this.guidePipeline=await r("Temporal guide capture",J),this.idPipeline=await r("Temporal ID capture",ge),t&&(this.reflections={radiance:this.texture("Temporal reflected radiance",this.capacity),endpoint:this.texture("Temporal reflection endpoints and motion",this.capacity,"rgba32uint")},this.reflectionPipeline=await r("Temporal reflection capture",le))}slot(e){return e%this.capacity}guideSlot(e){return e%this.guideCapacity}async capture(e,t,i,r=[],a,o){const n=this.device;if(this.reflections&&!a)throw new Error("Temporal capture is missing reflection inputs.");const c=this.slot(e),u=this.guideSlot(e),l=n.createCommandEncoder({label:"Clear temporal overflow and copy custom guides"}),d=E*I;l.clearBuffer(this.overflow,c*d,d);const p=this.customGuides?.[u];p&&(l.copyBufferToBuffer(i.albedo,0,p.albedo,0,this.bytes),l.copyBufferToBuffer(i.normal,0,p.normal,0,this.bytes)),n.queue.submit([l.finish()]),this.dispatch(this.capturePipeline,[c,+!!o],[o??i.centerDepth,i.centerNormal,i.roughness,i.albedo,i.color,i.motion,this.surface,this.raw,this.motion,this.overflow,this.material]),n.queue.writeBuffer(this.meta,c*80,new Float32Array([...Array.from(t.viewProjection),this.height*t.projection[5]*.5,t.apertureRadius,t.focusDistance,0])),this.reflections&&a&&this.dispatch(this.reflectionPipeline,[c,a.samples],[a.radiance,a.albedo,a.records,i.color,this.reflections.radiance,this.reflections.endpoint,this.meta]);const f=await this.revisions.write(r);this.dispatch(this.idPipeline,[c,0,0,0,0,r.length],[i.id,f,this.id]),this.dispatch(this.guidePipeline,[u*2,0,0,0],[i.albedo,this.guides]),this.dispatch(this.guidePipeline,[u*2+1,0,0,0],[i.normal,this.guides]),this.frames.set(c,e),this.guideFrames.set(u,e)}getCustomGuides(e){const t=this.guideSlot(e);if(!this.customGuides||this.guideFrames.get(t)!==e)throw new Error("Missing custom guides for frame "+e);return this.customGuides[t]}dispatch(e,t,i){const r=this.device;r.queue.writeBuffer(this.params,0,new Uint32Array([this.width,this.height,...t]));const a=r.createBindGroup({layout:e.getBindGroupLayout(0),entries:[this.params,...i].map((c,u)=>({binding:u,resource:c instanceof GPUBuffer?{buffer:c}:c.createView({dimension:"2d-array"})}))}),o=r.createCommandEncoder(),n=o.beginComputePass();n.setPipeline(e),n.setBindGroup(0,a),n.dispatchWorkgroups(Math.ceil(this.width/8),Math.ceil(this.height/8)),n.end(),r.queue.submit([o.finish()])}memory(){return{total:[...this.resources.values()].reduce((e,t)=>e+t,0)+this.revisions.buffer.size}}dispose(){this.revisions?.dispose();for(const e of this.resources.keys())e.destroy();this.resources.clear()}}const U=`
struct Params{size:vec2u,a:u32,b:u32,delta:i32,stage:u32,axis:u32,pad:u32}
@group(0)@binding(0)var<uniform>p:Params;
fn sq(x:f32)->f32{return x*x;}
fn bounded(x:vec2f)->bool{return all(x>=vec2f(0))&&all(x<=vec2f(p.size-1u));}
`,we=U+`
@group(0)@binding(1)var source:texture_2d_array<f32>;
@group(0)@binding(2)var reduced:texture_storage_2d_array<rgba16float,write>;
@compute@workgroup_size(8,8)fn main(@builtin(global_invocation_id)g:vec3u){
if(any(g.xy>=textureDimensions(reduced))){return;}
let x=vec2i(g.xy)*2;
let end=vec2i(textureDimensions(source))-1;
var value=0.0;
for(var y=0;y<2;y++){
for(var k=0;k<2;k++){
let s=textureLoad(source,min(x+vec2i(k,y),end),i32(p.a),0).rgb;
value+=dot(s,vec3f(0.299,0.587,0.114));
}
}
textureStore(reduced,vec2i(g.xy),i32(p.a),vec4f(vec3f(value*0.25),1));
}
`,V=`
fn yN(size:vec2u)->vec2u{return(size+2u)/3u;}
fn Da(x:vec2f)->vec2f{return(x-1.0)/3.0;}
`;function T(s,e){return`
fn ${s}(x:vec2f,size:vec2u)->vec2f{
let uv=clamp(Da(x),vec2f(0),vec2f(size-1u));
let i=vec2u(floor(uv));let j=min(i+1u,size-1u);let f=fract(uv);
return mix(mix(${e}[i.y*size.x+i.x],${e}[i.y*size.x+j.x],f.x),
mix(${e}[j.y*size.x+i.x],${e}[j.y*size.x+j.x],f.x),f.y);
}
`}const be=U+V+`
@group(0)@binding(1)var image:texture_2d_array<f32>;
@group(0)@binding(2)var<storage,read>coarse:array<vec2f>;
@group(0)@binding(3)var<storage,read>geometry:array<vec4f>;
@group(0)@binding(4)var<storage,read_write>flow:array<vec2f>;
`+T("sampleCoarse","coarse")+`
fn pixel(x:vec2i,frame:u32)->f32{
return textureLoad(image,clamp(x,vec2i(0),vec2i(textureDimensions(image))-1),i32(frame),0).r;
}
fn sample(x:vec2f,frame:u32)->f32{
let i=vec2i(floor(x));let f=fract(x);
return mix(mix(pixel(i,frame),pixel(i+vec2i(1,0),frame),f.x),
mix(pixel(i+vec2i(0,1),frame),pixel(i+vec2i(1,1),frame),f.x),f.y);
}
fn nB(center:vec2f,motion:vec2f)->f32{
var sum=0.0;var EC=0.0;
for(var y=-3;y<=4;y++){
for(var x=-3;x<=4;x++){
let at=center+vec2f(f32(x),f32(y));
let diff=sample(at+motion,p.b)-sample(at,p.a);
sum+=diff;EC+=diff*diff;
}
}
return(EC-0.98*sum*sum/64.0)/64.0;
}
@compute@workgroup_size(8,8)fn main(@builtin(global_invocation_id)g:vec3u){
let size=textureDimensions(image);let n=yN(size);
if(any(g.xy>=n)){return;}
let center=min(vec2f(g.xy)*3.0+1.0,vec2f(size-1u));
let scale=f32(p.axis);
let full=clamp((center+0.5)*scale-0.5,vec2f(0),vec2f(p.size-1u));
let at=vec2u(round(full));
let geo=geometry[at.y*p.size.x+at.x];
var motion=vec2f(0);
if(p.axis<8u){
motion=2.0*sampleCoarse((center+0.5)*0.5-0.5,yN((size+1u)/2u));
}
var best=nB(center,motion);
if(p.stage==5u){
motion=coarse[g.y*n.x+g.x];
best=nB(center,motion);
let own=motion;
var average=own;
var count=1.0;
for(var y=-1;y<=1;y++){
for(var x=-1;x<=1;x++){
if(x==0&&y==0){continue;}
let near=vec2u(clamp(vec2i(g.xy)+vec2i(x,y),vec2i(0),vec2i(n)-1));
let candidate=coarse[near.y*n.x+near.x];
let zu=dot(candidate-own,candidate-own);
let cost=nB(center,candidate)+0.015*zu;
if(cost<best){motion=candidate;best=cost;}
let weight=exp(-zu/0.6);
average+=candidate*weight;count+=weight;
}
}
average/=count;
if(nB(center,average)<=best+0.25){motion=average;}
}
if(p.stage!=5u&&geo.w>=2.0){
let candidate=(geo.xy-vec2f(at))/scale;
let error=nB(center,candidate);
if(error<best){motion=candidate;best=error;}
}

let seed=motion;
let step=select(1.0,2.0,p.axis==8u);
for(var y=-1;y<=1&&p.stage!=5u;y++){
for(var x=-1;x<=1;x++){
let offset=vec2f(f32(x),f32(y))*step;
let error=nB(center,seed+offset)+0.02*dot(offset,offset);
if(error<best){motion=seed+offset;best=error;}
}
}
let base=motion;
for(var iteration=0u;iteration<select(6u,2u,p.stage==5u);iteration++){
var gx=0.0;var gy=0.0;var dd=0.0;
var xx=0.0;var xy=0.0;var yy=0.0;var xd=0.0;var yd=0.0;
for(var y=-3;y<=4;y++){
for(var x=-3;x<=4;x++){
let at=center+vec2f(f32(x),f32(y));
let q=at+motion;
let diff=sample(q,p.b)-sample(at,p.a);
let dx=0.5*(sample(q+vec2f(1,0),p.b)-sample(q-vec2f(1,0),p.b));
let dy=0.5*(sample(q+vec2f(0,1),p.b)-sample(q-vec2f(0,1),p.b));
gx+=dx;gy+=dy;dd+=diff;
xx+=dx*dx;xy+=dx*dy;yy+=dy*dy;xd+=dx*diff;yd+=dy*diff;
}
}
xx+=3.0-gx*gx/64.0;xy-=gx*gy/64.0;yy+=3.0-gy*gy/64.0;
xd-=gx*dd/64.0;yd-=gy*dd/64.0;
let update=vec2f(yy*xd-xy*yd,xx*yd-xy*xd)/max(xx*yy-xy*xy,1e-5);
let Et=select(2.0,0.35,p.stage==5u);
motion=base+clamp(motion-base-clamp(update,vec2f(-1),vec2f(1)),vec2f(-Et),vec2f(Et));
}
flow[g.y*n.x+g.x]=motion;
}
`,ze=U+V+`
@group(0)@binding(1)var images:texture_2d_array<f32>;
@group(0)@binding(2)var blurred:texture_2d_array<f32>;
@group(0)@binding(3)var<storage,read>geometry:array<vec4f>;
@group(0)@binding(4)var<storage,read>forward:array<vec2f>;
@group(0)@binding(5)var<storage,read>backward:array<vec2f>;
@group(0)@binding(6)var<storage,read_write>total:array<vec4f>;
@group(0)@binding(7)var<storage,read_write>paths:array<u32>;
@group(0)@binding(8)var<storage,read>reverseGeometry:array<vec4f>;
@group(0)@binding(9)var identities:texture_2d_array<u32>;
@group(0)@binding(10)var<storage,read>changedMaterials:array<u32>;
`+T("sampleForward","forward")+T("sampleBackward","backward")+`
fn sample(image:texture_2d_array<f32>,x:vec2f,frame:u32)->vec3f{
let uv=clamp(x,vec2f(0),vec2f(p.size-1u));
let i=vec2i(floor(uv));let j=min(i+1,vec2i(p.size)-1);let f=fract(uv);
let a=textureLoad(image,i,i32(frame),0).rgb;
let b=textureLoad(image,vec2i(j.x,i.y),i32(frame),0).rgb;
let c=textureLoad(image,vec2i(i.x,j.y),i32(frame),0).rgb;
let d=textureLoad(image,j,i32(frame),0).rgb;
return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
}
@compute@workgroup_size(8,8)fn main(@builtin(global_invocation_id)g:vec3u){
if(any(g.xy>=p.size)){return;}
let i=g.y*p.size.x+g.x;
let row=p.b*p.pad;let wa=changedMaterials[row];let material=textureLoad(identities,vec2i(g.xy),i32(p.axis),0).z;
if(wa==0xffffffffu){paths[i]=0u;return;}
var low=0u;var high=wa;var changed=false;
for(var iteration=0u;iteration<32u&&low<high;iteration++){
let mid=low+(high-low)/2u;let id=changedMaterials[row+1u+mid];
if(id==material){changed=true;break;}if(id<material){low=mid+1u;}else{high=mid;}
}
if(changed){paths[i]=0u;return;}
let x=vec2f(g.xy);let n=yN((p.size+1u)/2u);
let flow=sampleForward((x+0.5)*0.5-0.5,n)*2.0;
let vA=x+flow;
let geo=geometry[i];
let center=textureLoad(blurred,vec2i(g.xy),i32(p.a),0).rgb;
let imageDiff=abs(sample(blurred,vA,p.b)-center);
let geoDiff=abs(sample(blurred,geo.xy,p.b)-center);
let distance=length(geo.xy-vA);
let qJ=geo.z>0.0&&(distance<=0.5||
(distance<=1.5&&dot(geoDiff-imageDiff,vec3f(1.0/3.0))<=0.5));
let y=select(vA,geo.xy,qJ);
var reverse=sampleBackward((y+0.5)*0.5-0.5,n)*2.0;
if(qJ){
let at=vec2u(round(y));
let vO=reverseGeometry[at.y*p.size.x+at.x];
if(vO.z>0.0&&length(vO.xy-x)<=1.0){
reverse=vO.xy-vec2f(at);
}
}
let AX=exp(-sq(length(y-x+reverse)/2.2));
let difference=select(imageDiff,geoDiff,qJ);
let weight=exp(-sq(f32(p.delta)/2.25)-sq(dot(difference,vec3f(1.0/24.0))))*AX;
total[i]+=vec4f(sample(images,y,p.b)*weight,weight);
paths[i]=select(select(2u,1u,qJ),0u,weight<0.001);
}
`,y=[2,4,8];class D{history;capacity;static async create(e,t,i=0){const r=new D(e,t,i);try{return await r.init(),r}catch(a){throw r.dispose(),a}}constructor(e,t,i){this.history=e,this.capacity=t;const{device:r,width:a,height:o,bytes:n}=e;Object.assign(this,{device:r,width:a,height:o,bytes:n,materialCapacity:Math.max(1,i)}),this.resources=new Map}texture(e,t,i="rgba16float",r=this.width,a=this.height){const o=this.device.createTexture({label:e,size:[r,a,t],format:i,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.COPY_SRC|GPUTextureUsage.STORAGE_BINDING});return this.resources.set(o,r*a*t*(i==="rgba16float"?8:16)),o}buffer(e,t=GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC){const i=this.device.createBuffer({size:e,usage:t});return this.resources.set(i,e),i}async init(){const e=this.device,t=this.capacity;this.map=this.buffer(this.bytes),this.counts=this.buffer(80),this.total=this.buffer(this.bytes),this.output=this.buffer(this.bytes),this.params=this.buffer(32,GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST),this.changedMaterials=this.buffer(t*(this.materialCapacity+1)*4),this.display=this.texture("OIDN display history",t),this.blurTemp=this.texture("Horizontal blur scratch",1),this.blurred=this.texture("Blurred display history",t),this.pyramid=y.map(l=>this.texture("Image match pyramid",t,"rgba16float",Math.ceil(this.width/l),Math.ceil(this.height/l))),this.reverseMap=this.buffer(this.bytes),this.paths=this.buffer(this.bytes/4),this.forward=y.map(l=>this.flowGrid(l)),this.backward=y.map(l=>this.flowGrid(l)),this.empty=this.buffer(8),this.forwardRefined=this.flowGrid(y[0]),this.backwardRefined=this.flowGrid(y[0]);const i={buffer:{type:"uniform"}},r={buffer:{type:"storage"}},a={buffer:{type:"read-only-storage"}},o={texture:{sampleType:"unfilterable-float",viewDimension:"2d-array"}},n={texture:{sampleType:"uint",viewDimension:"2d-array"}},c={storageTexture:{access:"write-only",format:"rgba16float",viewDimension:"2d-array"}},u={reproject:[he,[i,o,n,a,r,r,o]],accumulate:[me,[i,o,r,r]],snapshot:[J,[i,a,c]],combine:[ze,[i,o,o,a,a,a,r,r,a,n,a]],match:[be,[i,o,a,a,r]],pyramid:[we,[i,o,c]],blur:[ve,[i,o,c]]};this.pipelines={};for(const[l,[d,p]]of Object.entries(u)){const f=e.createShaderModule({label:l,code:d}),h=(await f.getCompilationInfo()).messages.filter(g=>g.type==="error");if(h.length)throw Error(l+": "+h.map(g=>g.message).join(`
`));const m=e.createBindGroupLayout({entries:p.map((g,v)=>({binding:v,visibility:GPUShaderStage.COMPUTE,...g}))});this.pipelines[l]=await e.createComputePipelineAsync({layout:e.createPipelineLayout({bindGroupLayouts:[m]}),compute:{module:f,entryPoint:"main"}})}}memory(){return{total:[...this.resources.values()].reduce((e,t)=>e+t,0)}}async ensureMaterialCapacity(e){const t=Math.max(1,e);if(t<=this.materialCapacity)return;await this.device.queue.onSubmittedWorkDone();const i=this.changedMaterials;this.resources.delete(i),this.materialCapacity=t,this.changedMaterials=this.buffer(this.capacity*(t+1)*4),i.destroy()}writeMaterialChanges(e,t){if(!this.changedMaterials)return;const i=new Uint32Array(t.length+1);i[0]=t.length,i.set(t,1);const r=(this.materialCapacity+1)*4;this.device.queue.writeBuffer(this.changedMaterials,this.slot(e)*r,i)}clearMaterialChanges(){if(!this.changedMaterials)return;const e=this.materialCapacity+1,t=new Uint32Array(this.capacity*e);for(let i=0;i<this.capacity;i++)t[i*e]=4294967295;this.device.queue.writeBuffer(this.changedMaterials,0,t)}slot(e){return(e%this.capacity+this.capacity)%this.capacity}paramsFor(e,t,i=0,r=0){return[this.width,this.height,this.slot(e),this.slot(t),t-e,i,r,this.capacity]}flowGrid(e){return this.buffer(Math.ceil(this.width/(e*3))*Math.ceil(this.height/(e*3))*8)}async dispatch(e,t,i,r,a=this.width,o=this.height){const n=this.device;n.queue.writeBuffer(this.params,0,new Uint32Array(i));const c=this.pipelines[e],u=n.createBindGroup({layout:c.getBindGroupLayout(0),entries:t.map((p,f)=>({binding:f,resource:p instanceof GPUBuffer?{buffer:p}:p.createView({dimension:"2d-array"})}))}),l=n.createCommandEncoder(),d=l.beginComputePass();d.setPipeline(c),d.setBindGroup(0,u),d.dispatchWorkgroups(Math.ceil(a/8),Math.ceil(o/8)),d.end(),n.queue.submit([l.finish()])}async mapping(e,t,i=!1,r=this.map){const a=this.history;for(let o=Math.min(e,t);o<=Math.max(e,t);o++)if(a.frames.get(a.slot(o))!==o)throw Error("Missing history "+o);i&&this.device.queue.writeBuffer(this.counts,0,new Uint32Array(20)),await this.dispatch("reproject",[this.params,a.surface,a.id,a.meta,r,this.counts,a.motion],[this.width,this.height,a.slot(e),a.slot(t),t-e,4,Number(i),a.capacity],"post-geometry")}async match(e,t,i,r,a){for(let n=y.length-1;n>=0;n--){const c=y[n];await this.dispatch("match",[this.params,this.pyramid[n],i[n+1]??this.empty,r,i[n]],this.paramsFor(e,t,4,c),"match-1/"+c,Math.ceil(this.width/(3*c)),Math.ceil(this.height/(3*c)))}const o=y[0];await this.dispatch("match",[this.params,this.pyramid[0],i[0],r,a],this.paramsFor(e,t,5,o),"match-propagate",Math.ceil(this.width/(3*o)),Math.ceil(this.height/(3*o)))}async filter(e,t,i=!1,r,a=new Map){this.clearMaterialChanges();const o=[this.params,this.display,this.total,this.output];await this.dispatch("accumulate",o,this.paramsFor(e,e),"post-init");const n={};for(const c of t){await this.mapping(e,c,i),i&&(n[c-e]=Array.from(new Uint32Array(await this.read(this.counts,80)))),this.writeMaterialChanges(c,a.get(c)??[]),await this.mapping(c,e,!1,this.reverseMap),await this.match(e,c,this.forward,this.map,this.forwardRefined),await this.match(c,e,this.backward,this.reverseMap,this.backwardRefined);const u=this.paramsFor(e,c,4,this.history.slot(e));u[7]=this.materialCapacity+1,await this.dispatch("combine",[this.params,this.display,this.blurred,this.map,this.forwardRefined,this.backwardRefined,this.total,this.paths,this.reverseMap,this.history.id,this.changedMaterials],u,"combine"),r&&await r(c,new Uint32Array(await this.read(this.paths,this.bytes/4)))}return await this.dispatch("accumulate",o,this.paramsFor(e,e,2),"post-resolve"),n}async prepareDisplay(e){await this.dispatch("blur",[this.params,this.display,this.blurTemp],this.paramsFor(e,e,0,0),"blur-x"),await this.dispatch("blur",[this.params,this.blurTemp,this.blurred],this.paramsFor(e,e,0,1),"blur-y");for(let t=0;t<y.length;t++){const i=this.pyramid[t];await this.dispatch("pyramid",[this.params,t?this.pyramid[t-1]:this.display,i],this.paramsFor(e,e),"pyramid-1/"+y[t],i.width,i.height)}}async setDisplayBuffer(e,t){await this.dispatch("snapshot",[this.params,t,this.display],this.paramsFor(e,e,4),"display-snapshot"),await this.prepareDisplay(e)}async read(e=this.output,t=this.bytes){const i=this.device,r=i.createBuffer({size:t,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});try{const a=i.createCommandEncoder();return a.copyBufferToBuffer(e,0,r,0,t),i.queue.submit([a.finish()]),await r.mapAsync(GPUMapMode.READ),r.getMappedRange().slice(0)}finally{r.destroy()}}dispose(){for(const e of this.resources.keys())e.destroy();this.resources.clear()}}const qe=`
fn surface(x:vec2i,frame:u32,field:u32)->vec4f{
let data=textureLoad(surfaces,x,i32(frame*2u),0);
let flags=nj(x,frame);
let hit=(flags&CENTER_HIT)!=0u;
if(field==0u){return vec4f(0,0,0,select(0.,data.w,hit));}
return vec4f(data.xyz,f32(hit));
}
fn qC(x:vec2i,frame:u32)->vec3u{
return textureLoad(ids,x,i32(frame),0).xyz;
}
@group(0)@binding(9)var motions:texture_2d_array<f32>;
${G}
fn wn(q:vec2f)->bool{return all(q>=vec2f(0))&&all(q<=vec2f(p.size)-1.0);}
fn jJ(x:vec2i,frame:u32)->u32{return select(0u,textureLoad(ids,x,i32(frame),0).w,(p.mode&4u)!=0u);}
fn ds(x:vec2i,frame:u32,id:vec3u,revision:u32)->bool{return all(qC(x,frame)==id)&&jJ(x,frame)==revision;}
fn fW(q:vec2f,frame:u32,id:vec3u,revision:u32)->vec4f{
if(!wn(q)){return vec4f(0);}let origin=vec2i(floor(q));let phase=fract(q);var value=vec4f(0);var total=0.;
for(var dy=0;dy<2;dy++){for(var dx=0;dx<2;dx++){
let at=origin+vec2i(dx,dy);if(any(at>=vec2i(p.size))||!ds(at,frame,id,revision)){continue;}
let m=mh(at,frame);if(m.w!=3.){continue;}
let w=select(1.-phase.x,phase.x,dx==1)*select(1.-phase.y,phase.y,dy==1);value+=m*w;total+=w;
}}
if(total<=0.){return vec4f(0);}return vec4f(value.xyz/total,3.);
}

fn vN(q:vec2f,hE:u32,prior:u32,id:vec3u,revision:u32)->vec4f{
let previous=fW(q,prior,id,revision);
let xK=q-select(vec2f(0.0),previous.xy,previous.w==3.0);
let qb=fW(xK,hE,id,revision);
if(qb.w==3.0&&fW(q-qb.xy,hE,id,revision).w==3.0){
return qb;
}
let center=vec2i(floor(clamp(xK,vec2f(0),vec2f(p.size)-1.0)+0.5));
let radius=select(4,2,previous.w==3.0);
var best=4.0;
var seed=vec4f(0.0);
for(var y=-radius;y<=radius;y++){
for(var x=-radius;x<=radius;x++){
let at=center+vec2i(x,y);
if(any(at<vec2i(0))||any(at>=vec2i(p.size))||!ds(at,hE,id,revision)){
continue;
}
let motion=mh(at,hE);
if(motion.w!=3.0){continue;}
let iP=vec2f(at)+motion.xy-q;
let error=dot(iP,iP);
if(error<best){
best=error;
seed=motion;
}
}
}
return seed;
}
fn oP(q:vec2f,hE:u32,id:vec3u,revision:u32,seed:vec4f)->vec4f{
if(seed.w!=3.0){return vec4f(0.0);}
var next=q-seed.xy;
for(var iteration=0;iteration<4;iteration++){
let edge=fW(next,hE,id,revision);
if(edge.w!=3.0){return vec4f(0.0);}
next=q-edge.xy;
}
let edge=fW(next,hE,id,revision);
if(edge.w!=3.0||length(next+edge.xy-q)>=0.05){return vec4f(0.0);}
return vec4f(next,edge.z,1.0);
}
fn kQ(q:vec2f,frame:u32,field:u32,id:vec3u,revision:u32)->vec4f{
if(!wn(q)){return vec4f(0);}let origin=vec2i(floor(q));let phase=fract(q);var value=vec4f(0);var total=0.;
for(var dy=0;dy<2;dy++){for(var dx=0;dx<2;dx++){
let at=origin+vec2i(dx,dy);if(any(at>=vec2i(p.size))||!ds(at,frame,id,revision)){continue;}
let s=surface(at,frame,field);if(s.w<=0.){continue;}
let w=select(1.-phase.x,phase.x,dx==1)*select(1.-phase.y,phase.y,dy==1);value+=s*w;total+=w;
}}if(total<=0.){return vec4f(0);}value/=total;
if(field==1u){value=vec4f(normalize(value.xyz),1.);}return value;
}
fn tl(x:vec2f,id:vec3u,first:u32,delta:i32)->vec4f{
let revision=jJ(vec2i(x),first);
var q=x;var depth=kQ(x,first,0u,id,revision).w;var normal=kQ(x,first,1u,id,revision).xyz;
let capacity=i32(arrayLength(&cameras));
for(var step=0;step<abs(delta);step++){
let BW=i32(first)+select(-step,step+1,delta>0);let hE=u32((BW%capacity+capacity)%capacity);
let prior=(hE+u32(capacity)-1u)%u32(capacity);let src=select(prior,hE,delta<0);let dst=select(hE,prior,delta<0);
let wO=kQ(q,src,1u,id,revision);
if(wO.w<=0.||dot(normal,wO.xyz)<.95){return vec4f(q,depth,0);}
let motion=fW(q,hE,id,revision);
var next:vec2f;
if(delta<0){
if(motion.w!=3.0){return vec4f(q,depth,0);}
next=q+motion.xy;
depth=motion.z;
}else{
var forward=oP(q,hE,id,revision,motion);
if(forward.w==0.0&&p.symmetric==1u){
let seed=vN(q,hE,prior,id,revision);
forward=oP(q,hE,id,revision,seed);
}
if(forward.w==0.0){return vec4f(q,depth,0);}
next=forward.xy;
let lO=kQ(next,hE,0u,id,revision);
if(lO.w<=0.0){return vec4f(q,depth,0);}
depth+=lO.w-forward.z;
}
if(!wn(next)){return vec4f(q,depth,0);}let vm=kQ(next,dst,1u,id,revision);
if(vm.w<=0.||dot(normal,vm.xyz)<.95){return vec4f(q,depth,0);}
q=next;normal=vm.xyz;
}
return vec4f(q,depth,1.);
}
fn BF(x:vec2f,id:vec3u)->vec4f{return tl(x,id,p.current,p.delta);}
fn coc(depth:f32,frame:u32)->f32{
let lens=cameras[frame].lens;
return lens.x*lens.y*abs(1.0/max(depth,1e-4)-1.0/lens.z);
}
`,Oe=`
struct Params{size:vec2u,current:u32,source:u32,delta:i32,symmetric:u32,stage:u32,mode:u32,radiusMin:u32,radiusMax:u32}
struct Camera{vp:mat4x4f,lens:vec4f}
${Y}
@group(0)@binding(0)var<uniform>p:Params;
@group(0)@binding(1)var surfaces:texture_2d_array<f32>;
@group(0)@binding(2)var ids:texture_2d_array<u32>;
@group(0)@binding(3)var hdr:texture_2d_array<f32>;
@group(0)@binding(4)var<storage,read>cameras:array<Camera>;
@group(0)@binding(5)var<storage,read_write>total:array<vec4f>;
@group(0)@binding(6)var<storage,read_write>output:array<vec4f>;
@group(0)@binding(7)var<storage,read_write>overflow:array<Overflow>;
@group(0)@binding(8)var<storage,read_write>rejects:array<atomic<u32>>;
@group(0)@binding(10)var materials:texture_2d_array<u32>;

${H}
fn ym(at:vec2i)->vec3f{
return tu(textureLoad(materials,at,i32(p.current),0).x);
}
fn surfaceRadius(radius:f32,material:vec3f)->f32{
if(material.y<=METALLIC_THRESHOLD||material.x>=.24){return radius;}
return(radius+1.)*smoothstep(.05,.24,material.x)-1.;
}

${qe}
${fe}
fn radiance(x:vec2i,frame:u32)->vec3f{return ws(x,frame,p.size.x).rgb;}
fn iO(x:vec2i,frame:u32)->bool{
return(nj(x,frame)&HDR_MISSING)!=0u;
}
fn nN(q:vec2f,id:vec3u,revision:u32)->vec3f{

if(p.symmetric==1u){return kQ(q,p.source,1u,id,revision).xyz;}
let nearest=clamp(vec2i(floor(q+0.5)),vec2i(0),vec2i(p.size)-1);
return surface(nearest,p.source,1u).xyz;
}
fn CM(q:vec2f,frame:u32)->vec3f{
let vp=cameras[frame].vp;
let right=vec3f(vp[0].x,vp[1].x,vp[2].x);
let up=vec3f(vp[0].y,vp[1].y,vp[2].y);
let perspective=vec3f(vp[0].w,vp[1].w,vp[2].w);
if(dot(perspective,perspective)<1e-12){return normalize(cross(up,right));}
let forward=normalize(perspective);
let offset=vec2f(dot(right,forward),dot(up,forward));
let wS=right-offset.x*forward;
let zI=up-offset.y*forward;
let ndc=(2.*(q+.5)/vec2f(p.size)-1.)*vec2f(1.,-1.)-offset;
return normalize(forward+ndc.x*wS/dot(wS,wS)+ndc.y*zI/dot(zI,zI));
}

fn oO(material:vec3f)->bool{
return material.z>.005&&material.x<.15;
}
fn oX(x:vec2i,q:vec2f,material:vec3f)->f32{
if(!oO(material)){return 1.;}
let n=normalize(surface(x,p.current,1u).xyz);
let pk=nN(q,qC(x,p.current),jJ(x,p.current));
let current=reflect(CM(vec2f(x),p.current),n);
let iN=reflect(CM(q,p.source),pk);
let focal=cameras[p.current].lens.x;
let slip=focal*length(current-iN);
let tolerance=max(.15,.12*focal*material.x*material.x);
let EM=smoothstep(.005,.035,material.z)*(1.-smoothstep(.075,.15,material.x));
return 1.-EM*smoothstep(.035,tolerance,slip);
}
fn ph(at:vec2i,qI:f32,AK:vec3f,id:vec3u,revision:u32)->u32{
let vJ=surface(at,p.source,0u);
let pk=surface(at,p.source,1u);
if(!(vJ.w>0.0001&&pk.w>0.0)){return 5u;}
if(!ds(at,p.source,id,revision)){return 7u;}
if(abs(vJ.w-qI)>0.015*qI){return 8u;}
if(dot(pk.xyz,AK)<0.95){return 9u;}
return 0u;
}
fn Dm(x:vec2i,q:vec3f,nearest:vec2i,partial:bool)->u32{
let pos=surface(x,p.current,0u);
if(!(pos.w>0.0001)){return 1u;}
if(!(all(q.xy>=vec2f(0))&&all(q.xy<=vec2f(p.size)-1.0)&&q.z>0.0)){return 3u;}

if((p.mode&128u)==0u&&!(abs(coc(pos.w,p.current)-coc(q.z,p.source))<=0.5)){return 4u;}
let id=qC(x,p.current);
let revision=jJ(x,p.current);
let dX=nN(q.xy,id,revision);
if(partial){return ph(nearest,q.z,dX,id,revision);}
let origin=vec2i(floor(q.xy));
for(var dy=0;dy<=1;dy++){for(var dx=0;dx<=1;dx++){
let at=min(origin+vec2i(dx,dy),vec2i(p.size)-1);
let reason=ph(at,q.z,dX,id,revision);
if(reason!=0u){return reason;}
}}
return 0u;
}
fn oB(x:vec2i,q:vec2f,nearest:vec2i,qI:f32)->f32{
let origin=vec2i(floor(q));
let phase=fract(q);
let pos=surface(x,p.current,0u);
let normal=surface(x,p.current,1u);
let id=qC(x,p.current);
let revision=jJ(x,p.current);
let dX=nN(q,id,revision);
var coverage=0.0;
for(var dy=0;dy<2;dy++){for(var dx=0;dx<2;dx++){
let at=min(origin+vec2i(dx,dy),vec2i(p.size)-1);
if(ph(at,qI,dX,id,revision)==0u){
coverage+=select(1-phase.x,phase.x,dx==1)*select(1-phase.y,phase.y,dy==1);
}
}}

let offset=q-vec2f(nearest);
return select(0.35*coverage*exp(-16.*dot(offset,offset)),1.,coverage>.9999);
}
`,Se=s=>`
fn oi(at:vec2i,frame:u32,id:vec3u,revision:u32,center:vec4f)->bool{
if(any(at<vec2i(0))||any(at>=vec2i(p.size))){return false;}
let flags=nj(at,frame);
if((flags&(CENTER_HIT|HDR_MISSING))!=CENTER_HIT||((flags>>2u)&255u)<250u){return false;}
let key=textureLoad(ids,at,i32(frame),0);
if(any(key.xyz!=id)||key.w!=revision){return false;}
let guide=textureLoad(surfaces,at,i32(frame*2u),0);
return dot(guide.xyz,center.xyz)>=.97&&abs(guide.w-center.w)<.025*center.w;
}

fn tT(at:vec2i,frame:u32,reflectedSignal:bool)->vec3f{
${s?"if (reflectedSignal) { return reflection(at,frame); }":""}
return radiance(at,frame);
}

fn hZ(x:vec2i,y:vec2i,reflectedSignal:bool)->f32{
if((p.mode&16u)==0u){return 1.;}
let id=qC(x,p.current);
let revision=jJ(x,p.current);
let current=vec4f(surface(x,p.current,1u).xyz,surface(x,p.current,0u).w);
let source=vec4f(surface(y,p.source,1u).xyz,surface(y,p.source,0u).w);
let kF=vec3f(.2126,.7152,.0722);
var sum=vec3f(0);
var CL=vec3f(0);
var count=0.;

for(var dy=-4;dy<=4;dy+=2){for(var dx=-4;dx<=4;dx+=2){
let offset=vec2i(dx,dy);
let a=x+offset;
let b=y+offset;
if(!oi(a,p.current,id,revision,current)||
!oi(b,p.source,id,revision,source)){continue;}
let ca=tT(a,p.current,reflectedSignal);
let cb=tT(b,p.source,reflectedSignal);
let difference=clamp((cb-ca)/max(.02,dot(ca+cb,kF)),vec3f(-1),vec3f(1));
sum+=difference;
CL+=difference*difference;
count+=1.;
}}
if(count<4.){return 0.;}
let mean=sum/count;
let Fm=sqrt(max(vec3f(0),CL/count-mean*mean)/(count-1.));
let yK=abs(mean)-.75*Fm;
return 1.-smoothstep(.015,.055,max(yK.x,max(yK.y,yK.z)));
}
`,Re=`
fn qF(x:vec2i,frame:u32)->u32{
return(nj(x,frame)>>2u)&GUIDE_MASK;
}
fn gF(x:vec2i,frame:u32)->f32{
return f32(qF(x,frame)&255u)/255.;
}
fn vd(x:vec2i,tap:vec2i,pos:vec4f,rgb:vec3f)->vec3f{
let current=qF(x,p.current);
let source=qF(tap,p.source);
if(min(current&255u,source&255u)>246u){return rgb;}
let nL=f32(current>>8u);
let pg=f32(source>>8u);
if(min(nL,pg)<8.||abs(nL-pg)<1.){return rgb;}

let zr=i32(clamp(ceil(coc(pos.w,p.current))+1.,2.,4.));
let id=qC(x,p.current);
var background=vec3f(0);
var count=0.;
for(var dy=-1;dy<=1;dy++){
for(var dx=-1;dx<=1;dx++){
if(dx==0&&dy==0){continue;}
let at=clamp(x+vec2i(dx,dy)*zr,vec2i(0),vec2i(p.size)-1);
let depth=surface(at,p.current,0u).w;
if(depth>0.&&any(qC(at,p.current)!=id)){return rgb;}
if(depth==0.&&(qF(at,p.current)&255u)<=8u){
background+=radiance(at,p.current);
count+=1.;
}
}
}
if(count<2.){return rgb;}
background/=count;
let ratio=clamp((nL*nL)/(pg*pg),.5,1.8);
let qb=max(vec3f(0),background+(rgb-background)*ratio);
return mix(rgb,qb,.75);
}

struct mR{at:vec2i,support:f32}
fn Ci(x:vec2i,pos:vec4f,q:vec3f,original:mR)->mR{
let wv=surface(original.at,p.source,0u).w;
if(wv>.0001&&wv<q.z*.985){return original;}
let normal=surface(x,p.current,1u);
let id=qC(x,p.current);
let revision=jJ(x,p.current);
let coverage=gF(x,p.current);
var best=0.;
var at=original.at;
for(var dy=-1;dy<=1;dy++){
for(var dx=-1;dx<=1;dx++){
let tap=original.at+vec2i(dx,dy);
if(any(tap<vec2i(0))||any(tap>=vec2i(p.size))){continue;}
let dX=nN(q.xy,id,revision);
let why=ph(tap,q.z,dX,id,revision);
if(why!=0u&&why!=9u){continue;}
let source=surface(tap,p.source,0u);
let alignment=dot(dX,surface(tap,p.source,1u).xyz);
if(alignment<.80||abs(source.w-q.z)>.015*q.z){continue;}
let forward=vec2f(tap)-q.xy;
let xV=tl(vec2f(tap),id,p.source,-p.delta);
if(xV.w<=.5){continue;}
let reverse=xV.xy-vec2f(x);
let zT=max(dot(forward,forward),dot(reverse,reverse));
if(zT>2.25){continue;}
let fI=coverage-gF(tap,p.source);
let Ez=exp(-1.5*zT-(1.-min(alignment,1.))*24.-fI*fI*18.);
if(Ez>best){
best=Ez;
at=tap;
}
}
}
let confidence=best*1.2*(4.-f32(abs(p.delta)))/3.;
let Bj=1.-smoothstep(.85,1.,min(coverage,gF(at,p.source)));
let kF=vec3f(.2126,.7152,.0722);
let nY=max(.005,dot(radiance(x,p.current),kF));
let DH=max(.005,dot(radiance(at,p.source),kF));
let change=log(DH/nY);
let support=confidence*exp(-Bj*(1.6*pow(max(change,0.),2.)+.2*pow(min(change,0.),2.)));
if(support>original.support){return mR(at,support);}
return original;
}
`,_e=(s=!1,e=!1,t)=>`
@compute@workgroup_size(8,8)fn main(@builtin(global_invocation_id)g:vec3u){
if(any(g.xy>=p.size)){return;}
let x=vec2i(g.xy);let index=g.y*p.size.x+g.x;
if(p.stage==0u){
total[index]=vec4f(radiance(x,p.current),1.0);${e?`
let reflected=reflection(x,p.current);
total[index]=vec4f(total[index].rgb-reflected,1.0);
reflectedTotal[index]=vec4f(reflected,1.0);${t?`
    reflectedTotal[index] *= centerSampleWeight(x);`:""}
if((p.mode&32u)!=0u){reflectedTotal[index+p.size.x*p.size.y]=vec4f(0);reflectedTotal[index+2u*p.size.x*p.size.y]=vec4f(0);}`:""}${t?`
    total[index] *= centerSampleWeight(x);`:""}${s?`
albedoSum[index]=vec4f(yY(x,p.current),0.);
normalSum[index]=vec4f(yZ(x,p.current),0.);`:""}
return;
}
if(p.stage==2u){output[index]=vec4f(total[index].rgb/total[index].a,ws(x,p.current,p.size.x).a);${e?`
output[index]+=vec4f(reflectedTotal[index].rgb/reflectedTotal[index].a,0.0);`:""}${s?`
albedoSum[index]/=total[index].a;
normalSum[index]/=total[index].a;`:""} return;}
if(iO(x,p.current)){return;}
let pos=surface(x,p.current,0u);
if(pos.w<=0.0001){return;}
var radius=f32(p.radiusMax);
if((p.mode&1u)!=0u){radius=clamp(f32(p.radiusMin)+f32(p.radiusMax-p.radiusMin)*max(coc(pos.w,p.current)-2.0,0.0),f32(p.radiusMin),f32(p.radiusMax));}
let distance=abs(f32(p.delta));
if(distance>radius){return;}
let material=ym(x);

let surfaceWindow=select(radius,surfaceRadius(radius,material),(p.mode&4u)!=0u);
${e?"":"if (distance > surfaceWindow) { return; }"}
let path=BF(vec2f(x),qC(x,p.current));
let q=path.xyz;
if(path.w<=.5){${e?" countReflectionTap(index,1u);":""}return;}
let nearest=clamp(vec2i(floor(q.xy+0.5)),vec2i(0),vec2i(p.size)-1);
let partial=(p.mode&2u)!=0u;
let reason=Dm(x,q,nearest,partial);
`,Pe=`
@group(0)@binding(11)var guides:texture_2d_array<f32>;
@group(0)@binding(12)var<storage,read_write>albedoSum:array<vec4f>;
@group(0)@binding(13)var<storage,read_write>normalSum:array<vec4f>;
fn yY(at:vec2i,slot:u32)->vec3f{

return textureLoad(guides,at,i32(slot*2u),0).rgb;
}
fn yZ(at:vec2i,slot:u32)->vec3f{
let n=textureLoad(guides,at,i32(slot*2u+1u),0);

return select(vec3f(0),(n.rgb-0.5)*2.0,n.a>0.0);
}
`,W=(s,e=!1,t)=>`${Oe}
${s?Pe:""}${Re}
${t?`
@group(0)@binding(${11+(s?3:0)+(e?3:0)})var<storage,read>sampleTiles:array<u32>;
fn wK(at:vec2i,slot:u32)->f32{
let step= ${t}u;
let grid=(p.size+step-1u)/step;
let tile=vec2u(at)/step;
return f32(sampleTiles[(slot*grid.y+tile.y)*grid.x+tile.x])/3.;
}

fn centerSampleWeight(at:vec2i)->f32{
return select(1.,wK(at,p.current),gF(at,p.current)>=1.);
}
fn neighborSampleWeight(x:vec2i,tap:mR)->f32{
return select(1.,wK(tap.at,p.source),
gF(x,p.current)>=1.&&gF(tap.at,p.source)>=1.&&tap.support>=1.);
}
`:""}${e?de(s?14:11):""}${Se(e)}${_e(s,e,t)}  var tap=mR(nearest,0.);
if(reason==0u){
tap.support=1.;
if(partial){tap.support=oB(x,q.xy,nearest,q.z);}
}
if(distance<=surfaceWindow&&partial&&abs(p.delta)<=3&&(reason>=5u||(reason==0u&&tap.support<1.))){
tap=Ci(x,pos,q,tap);
}
${e?`  let accepted=distance<=surfaceWindow&&tap.support>0.&&!iO(tap.at,p.source);
if(distance<=surfaceWindow){atomicAdd(&rejects[select(reason,0u,accepted)],1u);}
let EU=(radius+1.-distance)/(radius+1.);
var weight=0.;
if(accepted){weight=((surfaceWindow+1.-distance)/(surfaceWindow+1.))*tap.support${t?"*neighborSampleWeight(x,tap)":""}*hZ(x,tap.at,false);}
let rgb=select(vec3f(0),vd(x,tap.at,pos,radiance(tap.at,p.source)),accepted);
var fc=1.;
if(accepted){fc=oX(x,q.xy,material);}
tA(x,index,tap,q,weight,rgb,EU,material.y,fc,oO(material));`:`  if(tap.support<=0.||iO(tap.at,p.source)){atomicAdd(&rejects[reason],1u);return;}
atomicAdd(&rejects[0],1u);
let weight=(surfaceWindow+1.-distance)/(surfaceWindow+1.)*tap.support${t?"*neighborSampleWeight(x,tap)":""}*hZ(x,tap.at,false);
let rgb=vd(x,tap.at,pos,radiance(tap.at,p.source));
total[index]+=vec4f(rgb*weight,weight);`}${s?`
if((p.mode&8u)!=0u){
albedoSum[index]+=vec4f(yY(tap.at,p.source)*weight,0.);
normalSum[index]+=vec4f(yZ(tap.at,p.source)*weight,0.);
}`:""}
}
`;class A{history;adaptiveRadius;sampleTileSize;rejects;total;output;guides;params;pipeline;cameraCutPipeline;reflectionSum;experimentBuffer;tilesPerFrame;constructor(e,t,i,r){this.history=e,this.adaptiveRadius=t,this.sampleTileSize=r;const a=e.device,o=GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC;this.total=a.createBuffer({label:"Direct window weighted sum",size:e.bytes,usage:o}),this.output=a.createBuffer({label:"Direct window normalized output",size:e.bytes,usage:o}),i&&(this.guides={albedo:a.createBuffer({label:"Direct window albedo",size:e.bytes,usage:o}),normal:a.createBuffer({label:"Direct window normal",size:e.bytes,usage:o})}),e.reflections&&(this.reflectionSum=a.createBuffer({label:"Reflected radiance weighted sum",size:e.bytes,usage:o})),this.tilesPerFrame=r?Math.ceil(e.width/r)*Math.ceil(e.height/r):0,r&&(this.experimentBuffer=a.createBuffer({label:"Offline temporal sampling",size:e.capacity*this.tilesPerFrame*4,usage:o})),this.rejects=a.createBuffer({label:"Direct window validation counts",size:64,usage:o}),this.params=a.createBuffer({label:"Direct window parameters",size:48,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})}static async create(e,t=!1,i=!1,r){const a=new A(e,t,i,r),o=e.device;try{const n=c=>{const u=o.createShaderModule({label:"Direct temporal window",code:c});return o.createComputePipelineAsync({layout:"auto",compute:{module:u,entryPoint:"main"}})};return a.pipeline=await n(W(i,!!e.reflections,r)),(e.reflections||r)&&(a.cameraCutPipeline=await n(W(i))),a}catch(n){throw a.dispose(),n}}get capacity(){return this.history.capacity}get experimentBytes(){return this.experimentBuffer?.size??0}setSampleTiles(e,t){const i=this.history;if(!this.experimentBuffer||t.tileSize!==this.sampleTileSize||t.width!==i.width||t.height!==i.height||t.targets.length!==this.tilesPerFrame)throw new Error("Temporal sample tiles do not match the window.");i.device.queue.writeBuffer(this.experimentBuffer,i.slot(e)*this.tilesPerFrame*4,t.targets)}async dispatch(e,t,i,r,a,o,n=!0,c=!1){const u=this.history,l=u.device,d=Number(this.adaptiveRadius)|2|Number(n)<<2|Number(!!this.guides&&n)<<3|Number(c)<<4|Number(i&&!n)<<7;l.queue.writeBuffer(this.params,0,new Uint32Array([u.width,u.height,u.slot(e),u.slot(t),t-e,Number(i),r,d,a,o]));const p=[this.params,u.surface,u.id,u.raw,u.meta,this.total,this.output,u.overflow,this.rejects,u.motion,u.material];this.guides&&p.push(u.guides,this.guides.albedo,this.guides.normal),u.reflections&&n&&p.push(u.reflections.radiance,u.reflections.endpoint,this.reflectionSum),this.experimentBuffer&&n&&p.push(this.experimentBuffer);const f=n?this.pipeline:this.cameraCutPipeline??this.pipeline,h=l.createBindGroup({layout:f.getBindGroupLayout(0),entries:p.map((v,x)=>({binding:x,resource:v instanceof GPUBuffer?{buffer:v}:v.createView({dimension:"2d-array"})}))}),m=l.createCommandEncoder(),g=m.beginComputePass();g.setPipeline(f),g.setBindGroup(0,h),g.dispatchWorkgroups(Math.ceil(u.width/8),Math.ceil(u.height/8)),g.end(),l.queue.submit([m.finish()])}async filter(e,t,i,r=i?8:17,a=this.adaptiveRadius?16:r,o){const n=this.history.frames;if(n.get(this.history.slot(e))!==e)throw Error("Current frame is missing.");for(const c of t)if(n.get(this.history.slot(c))!==c)throw Error("Neighbor frame is missing: "+c);this.history.device.queue.writeBuffer(this.rejects,0,new Uint32Array(16)),await this.dispatch(e,e,i,0,r,a);for(const c of t)await this.dispatch(e,c,i,1,r,a,!0,o?.[e]!==o?.[c]);return await this.dispatch(e,e,i,2,r,a),this.output}async read(e=this.output,t=e.size){const i=this.history.device,r=i.createBuffer({size:t,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});try{const a=i.createCommandEncoder();return a.copyBufferToBuffer(e,0,r,0,t),i.queue.submit([a.finish()]),await r.mapAsync(GPUMapMode.READ),r.getMappedRange().slice(0)}finally{r.destroy()}}memory(){return{total:this.total.size+this.output.size+this.rejects.size+this.params.size+this.experimentBytes+(this.reflectionSum?.size??0)+(this.guides?this.guides.albedo.size+this.guides.normal.size:0)}}dispose(){this.experimentBuffer?.destroy(),this.reflectionSum?.destroy(),this.guides?.albedo.destroy(),this.guides?.normal.destroy(),this.total.destroy(),this.output.destroy(),this.rejects.destroy(),this.params.destroy()}}const Be=`
struct Params{size:vec2u,slot:u32,capacity:u32,past:i32,future:i32,revisionStride:u32,geometrySlot:u32}
struct Camera{vp:mat4x4f,lens:vec4f}
@group(0)@binding(0)var<uniform>p:Params;
@group(0)@binding(1)var surfaces:texture_2d_array<f32>;
@group(0)@binding(2)var ids:texture_2d_array<u32>;
@group(0)@binding(3)var colors:texture_2d_array<f32>;
@group(0)@binding(4)var blurred:texture_2d_array<f32>;
@group(0)@binding(5)var<storage,read>cameras:array<Camera>;
@group(0)@binding(6)var<storage,read_write>output:array<vec4f>;
@group(0)@binding(7)var motions:texture_2d_array<f32>;
@group(0)@binding(8)var<storage,read>changedMaterials:array<u32>;

${G}
${K}
fn luminance(rgb:vec3f)->f32{return dot(rgb,vec3f(.2126,.7152,.0722));}
fn inside(q:vec2f)->bool{return all(q>=vec2f(0))&&all(q<=vec2f(p.size)-1.0);}
fn ih(q:vec2f)->vec2i{return clamp(vec2i(floor(q+.5)),vec2i(0),vec2i(p.size)-1);}
fn yj(id:u32,slot:u32)->bool{
let row=slot*p.revisionStride;let count=changedMaterials[row];var low=0u;var high=count;
if(count==0xffffffffu){return true;}
for(var iteration=0u;iteration<32u&&low<high;iteration++){
let mid=low+(high-low)/2u;let value=changedMaterials[row+1u+mid];
if(value==id){return true;}if(value<id){low=mid+1u;}else{high=mid;}
}
return false;
}
fn fW(q:vec2f,slot:u32,id:vec3u,revision:u32)->vec4f{
if(!inside(q)){return vec4f(0);}let origin=vec2i(floor(q));let phase=fract(q);var value=vec4f(0);var total=0.;
for(var dy=0;dy<2;dy++){for(var dx=0;dx<2;dx++){
let at=origin+vec2i(dx,dy);let identity=textureLoad(ids,at,i32(slot),0);if(any(at>=vec2i(p.size))||any(identity.xyz!=id)||identity.w!=revision){continue;}
let m=mh(at,slot);if(m.w!=3.){continue;}
let w=select(1.-phase.x,phase.x,dx==1)*select(1.-phase.y,phase.y,dy==1);value+=m*w;total+=w;
}}if(total<=0.){return vec4f(0);}return vec4f(value.xyz/total,3.);
}
fn trace(dt:i32,x:vec2f,id:vec3u,revision:u32)->vec4f{
var q=x;var depth=bF(ih(q),p.geometrySlot,1).x;var normal=bF(ih(q),p.geometrySlot,2).xyz;
for(var step=0;step<abs(dt);step++){
let BW=i32(p.geometrySlot)+select(-step,step+1,dt>0);let cap=i32(arrayLength(&cameras));let hE=u32((BW%cap+cap)%cap);
let prior=(hE+u32(cap)-1u)%u32(cap);let src=select(prior,hE,dt<0);let dst=select(hE,prior,dt<0);
let EA=ih(q);let EB=textureLoad(ids,EA,i32(src),0);if(any(EB.xyz!=id)||EB.w!=revision||dot(normal,bF(EA,src,2).xyz)<.95){return vec4f(q,depth,0);}
var m=fW(q,hE,id,revision);if(m.w!=3.){return vec4f(q,depth,0);}var next=q;
if(dt<0){next=q+m.xy;depth=m.z;}else{
next=q-m.xy;var found=true;
for(var iteration=0;iteration<4;iteration++){let edge=fW(next,hE,id,revision);if(edge.w!=3.){found=false;break;}next=q-edge.xy;m=edge;}
if(!found){return vec4f(q,depth,0);}let edge=fW(next,hE,id,revision);
if(edge.w!=3.||length(next+edge.xy-q)>=.05){return vec4f(q,depth,0);}
depth+=bF(ih(next),hE,1).x-edge.z;
}
if(!inside(next)){return vec4f(q,depth,0);}let DA=ih(next);
let Ev=textureLoad(ids,DA,i32(dst),0);if(any(Ev.xyz!=id)||Ev.w!=revision||dot(normal,bF(DA,dst,2).xyz)<.95){return vec4f(q,depth,0);}
q=next;normal=bF(DA,dst,2).xyz;
}return vec4f(q,depth,1);
}

`,Ee=`
@compute@workgroup_size(8,8)fn main(@builtin(global_invocation_id)g:vec3u){
if(any(g.xy>=p.size)){return;}
let x=vec2i(g.xy);
let index=g.y*p.size.x+g.x;
let pos=bF(x,p.geometrySlot,0);
let depth=bF(x,p.geometrySlot,1);
let normal=bF(x,p.geometrySlot,2);
if(pos.w<=.5||depth.w<=.5||normal.w<=.5){return;}
let identity=textureLoad(ids,x,i32(p.geometrySlot),0);let id=identity.xyz;let revision=identity.w;
let low=textureLoad(blurred,x,i32(p.slot),0).rgb;
`,Ce=`${Be}
fn Ao(q:vec2f,slot:u32,nY:f32,contrast:f32)->f32{
let near=vec2i(floor(q+.5));
var peak=0.;
for(var dy=-1;dy<=1;dy++){
for(var dx=-1;dx<=1;dx++){
let at=clamp(near+vec2i(dx,dy),vec2i(0),vec2i(p.size)-1);
let color=luminance(textureLoad(colors,at,i32(slot),0).rgb);
let low=luminance(textureLoad(blurred,at,i32(slot),0).rgb);
let strength=smoothstep(.45,.8,(color-low)/max(contrast,1.));
peak=max(peak,strength*smoothstep(-8.,0.,color-nY));
}
}
return peak;
}

${Ee}
let current=output[index];
let nY=luminance(current.rgb);
let contrast=max(0.,nY-luminance(low));
var supported=0.;
var xG=0.;
var Ax=-1.;
var zW=0u;
var sum=vec3f(0);
var mass=0.0;
var pf=0.0;
var maxY=-1.;
var td=vec3f(0.);
var hG=0.;
var xF=0u;

for(var dt=-p.past;dt<=p.future;dt++){
if(dt==0){continue;}
let slot=u32((i32(p.slot)+dt+i32(p.capacity))%i32(p.capacity));
if(yj(id.z,slot)){continue;}
let rw=i32(arrayLength(&cameras));
let geometrySlot=u32((i32(p.geometrySlot)+dt+rw)%rw);
let path=trace(dt,vec2f(x),id,revision);if(path.w<=.5){continue;}
let q=path.xy;
let dX=bF(ih(q),geometrySlot,2).xyz;
if(any(q<vec2f(0))||any(q>vec2f(p.size-1u))){continue;}
let landing=ih(q);let wr=bF(landing,geometrySlot,1);
if(wr.w<=.5||abs(wr.x-path.z)>.015*path.z||
abs(cameras[p.geometrySlot].lens.x*cameras[p.geometrySlot].lens.y*abs(1./max(depth.x,1e-4)-1./cameras[p.geometrySlot].lens.z)-
cameras[geometrySlot].lens.x*cameras[geometrySlot].lens.y*abs(1./max(path.z,1e-4)-1./cameras[geometrySlot].lens.z))>.5){continue;}

if(abs(dt)==1&&contrast>3.){
supported=max(supported,Ao(q,slot,nY,contrast));
}
let origin=vec2i(floor(q));
let phase=fract(q);
var CO=0.;
var rgb=vec3f(0);
var DM=vec3f(0);
var coverage=0.0;
for(var dy=0;dy<2;dy++){
for(var dx=0;dx<2;dx++){
let y=min(origin+vec2i(dx,dy),vec2i(p.size)-1);
let CH=textureLoad(ids,y,i32(geometrySlot),0);if(any(CH.xyz!=id)||CH.w!=revision){continue;}
let DO=bF(y,geometrySlot,0);
let vK=bF(y,geometrySlot,1);
let xR=bF(y,geometrySlot,2);
let EQ=mix(.72,.95,smoothstep(.45,1.,length(vec2f(y)-q)));
if(DO.w<=.5||vK.w<=.5||xR.w<=.5||
abs(vK.x-path.z)>.015*max(vK.x,path.z)||
dot(dX,xR.xyz)<EQ){continue;}
let weight=select(1-phase.x,phase.x,dx==1)*select(1-phase.y,phase.y,dy==1);
coverage+=weight;
let color=textureLoad(colors,y,i32(slot),0).rgb;
let Bf=textureLoad(blurred,y,i32(slot),0).rgb;
rgb+=weight*color;
DM+=weight*Bf;
if(weight>.16&&luminance(color)>=nY-3.&&
luminance(color-Bf)>=max(6.,.75*contrast)){CO=1.;}
}
}
if(coverage<.2){continue;}
let iN=rgb/coverage;
let difference=dot(abs(DM/coverage-low),vec3f(1./3.));
xG+=CO*select(.25,1.,abs(dt)<=1);
if(abs(dt)==1){
zW++;
Ax=max(Ax,luminance(iN));
}
let weight=coverage*exp(-pow(f32(abs(dt))/3.,2.))/(1.+pow(difference/18.,2.));
if(weight>.08){xF++;}
if(luminance(iN)>maxY){
maxY=luminance(iN);
td=weight*iN;
hG=weight;
}
sum+=weight*iN;
mass+=weight;
pf+=weight*luminance(iN)*luminance(iN);
}
if(mass<=0.0){return;}

var mean=sum/mass;
if(xF>=4u&&xG<.5&&mass-hG>1.){
mean=mix(mean,(sum-td)/(mass-hG),.65);
}
let iP=luminance(current.rgb)-luminance(mean);
let spread=sqrt(max(0.,pf/mass-pow(luminance(sum/mass),2.)));

let EK=max(0.,iP-max(2.,.9*spread));
let local=luminance(current.rgb)-luminance(low);
let isolated=zW==select(1u,2u,p.future>0&&p.past>0)&&nY-Ax>10.;
let Bv=select(1.,.45,isolated);
let strength=(1.-smoothstep(.5,2.,xG*Bv))*mass/(.30+mass)*clamp(EK/max(iP,.01),0.,1.)*
smoothstep(0.,7.,local);
let allowed=mix(strength,min(strength,.6/max(abs(iP),1.)),supported);
output[index]=vec4f(mix(current.rgb,mean,allowed),current.a);
}
`;async function Te(s){const e=s.createShaderModule({label:"Direct window impulse correction",code:Ce}),t=(await e.getCompilationInfo()).messages.filter(a=>a.type==="error");if(t.length)throw Error(t.map(a=>a.message).join(`
`));const i=await s.createComputePipelineAsync({layout:"auto",compute:{module:e,entryPoint:"main"}}),r=s.createBuffer({size:32,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return{dispose(){r.destroy()},filter(a,o,n){const c=o-Math.min(o,...n),u=Math.max(o,...n)-o,l=a.history;s.queue.writeBuffer(r,0,new Uint32Array([a.width,a.height,a.slot(o),a.capacity,c,u,a.materialCapacity+1,l.slot(o)]));const d=[r,l.surface,l.id,a.display,a.blurred,l.meta,a.output,l.motion,a.changedMaterials],p=s.createBindGroup({layout:i.getBindGroupLayout(0),entries:d.map((m,g)=>({binding:g,resource:m instanceof GPUBuffer?{buffer:m}:m.createView({dimension:"2d-array"})}))}),f=s.createCommandEncoder(),h=f.beginComputePass();h.setPipeline(i),h.setBindGroup(0,p),h.dispatchWorkgroups(Math.ceil(a.width/8),Math.ceil(a.height/8)),h.end(),s.queue.submit([f.finish()])}}}function X(s){return s.mode==="offline"?s.historyRadius.max+s.postRadius:0}function ke(s,e){return s!==void 0&&e!==s+1}function Ge(s,e){return s===0||e/s<.1}function Me(s,e,t=!1){return s<1?-1:t||e.mode==="interactive"?s-1:s-1-X(e)}function j(s,e,t,i){const r=[];for(let a=1;a<=i;a++){const o=s-a;o>=0&&r.push(o);const n=s+a;t.mode==="offline"&&n<e&&r.push(n)}return r}function R(s,e,t,i){if(!Number.isInteger(s)||s<t||s>i)throw new RangeError(`${e} must be an integer from ${t} through ${i}.`);return s}function Ue(s={}){if(!s||typeof s!="object")throw new TypeError("Temporal denoiser options must be an object.");const e=new Set(["mode","historyRadius","postRadius","stabilizeSparkle","denoiser","accumulateGuides","reflectionMotion","historyInvalidation","memoryBudget"]);for(const d of Object.keys(s))if(!e.has(d))throw new Error(`Unknown temporal denoiser option ${d}.`);const t=s.mode??"offline";if(t!=="offline"&&t!=="interactive")throw new Error("mode must be 'offline' or 'interactive'.");const i=s.historyRadius??(t==="offline"?{min:8,max:16}:17);let r;if(typeof i=="number"){const d=R(i,"historyRadius",0,32);r={min:d,max:d}}else{if(t!=="offline")throw new Error("Adaptive historyRadius is available only in offline mode.");const d=R(i.min,"historyRadius.min",0,32),p=R(i.max,"historyRadius.max",0,32);if(d>p)throw new RangeError("historyRadius.min must not exceed historyRadius.max.");r={min:d,max:p}}const a=R(s.postRadius??3,"postRadius",0,3),o=s.stabilizeSparkle??!0;if(typeof o!="boolean")throw new TypeError("stabilizeSparkle must be a boolean.");if(o&&a===0)throw new Error("stabilizeSparkle requires postRadius greater than zero.");const n=s.denoiser===void 0?{type:"oidn",model:"cleanAuxLarge"}:s.denoiser;if(n&&n.type==="jnlm")throw new Error("JNLM cannot denoise a temporal window.");if(n&&"schedule"in n)throw new Error("Temporal spatial denoiser schedule is fixed.");const c=s.accumulateGuides===void 0?!1:s.accumulateGuides;if(typeof c!="boolean")throw new TypeError("accumulateGuides must be a boolean.");const u=s.reflectionMotion===void 0?!1:s.reflectionMotion;if(typeof u!="boolean")throw new TypeError("reflectionMotion must be a boolean.");const l=s.historyInvalidation??"auto";if(l!=="auto"&&l!=="manual")throw new Error("historyInvalidation must be 'auto' or 'manual'.");if(s.memoryBudget!==void 0&&(!Number.isSafeInteger(s.memoryBudget)||s.memoryBudget<0))throw new RangeError("memoryBudget must be a non-negative safe integer.");return Object.freeze({mode:t,historyRadius:Object.freeze(r),postRadius:a,stabilizeSparkle:o,denoiser:n&&Object.freeze({...n}),accumulateGuides:c,reflectionMotion:u,historyInvalidation:l,memoryBudget:s.memoryBudget})}const Q=4096,Z=32,k=4,b=(s,e)=>Math.ceil(s/e);function ee(s){return s.postRadius?(s.mode==="offline"?2:1)*s.postRadius+1:0}function P(s){const e=s.historyRadius.max,t=s.postRadius;return s.mode==="offline"?Math.max(2*e,e+2*t)+1:Math.max(e,t)+1}function L(s){return s.accumulateGuides&&s.mode==="offline"&&s.denoiser?.type==="oidn"&&s.historyRadius.max>0}function _(s){return s.reflectionMotion&&s.mode==="offline"}function te(s){return L(s)?P(s):s.mode==="offline"?s.historyRadius.max+1:1}function ie(s,e,t,i=0){const r=s*e,a=P(t),o=te(t),n=ee(t),c=a*(r*(56+$)+80+Q*Z)+o*r*16+32,u=r*(L(t)?64:32)+112,l=w.reduce((q,O)=>q+b(s,O)*b(e,O)*8,0),d=De(s,e),p=n?n*(r*16+l)+r*76+d+120:0,f=b(r,64)*4+16+(t.stabilizeSparkle&&t.postRadius>0?32:0),h=k*r*(t.denoiser?.type==="oidn"?96:80),m=t.mode==="offline"?t.postRadius:0,g=r*(m*64+32),v=t.denoiser?.type==="custom"?o*((t.denoiser.aovs?.length??0)+2)*r*16:0,x=Math.max(8,i*8),S=t.postRadius>0?n*Math.max(8,(i+1)*4):0,z=_(t)?r*(24*a+64):0;return c+u+z+p+f+h+g+v+x+S}const w=[2,4,8];function De(s,e){return[...w,...w,w[0],w[0]].reduce((i,r)=>i+b(s,r*3)*b(e,r*3)*8,0)}function re(s,e,t,i,r){if(s>i.maxTextureDimension2D||e>i.maxTextureDimension2D)return!1;const a=P(t),o=ee(t);if(a*2>i.maxTextureArrayLayers||o>i.maxTextureArrayLayers)return!1;const n=s*e,c=n*16,u=a*Q*Z,l=[...w,...w,w[0],w[0]].map(h=>b(s,h*3)*b(e,h*3)*8),d=Math.max(8,r*8),p=t.postRadius>0?o*Math.max(8,(r+1)*4):0;return[c,u,a*80,c/4,b(n,64)*4,d,p,...o?l:[],..._(t)?[n*96]:[]].every(h=>Number.isSafeInteger(h)&&h<=Math.min(i.maxBufferSize,i.maxStorageBufferBindingSize))}function ae(s){const e=new Set,t=[],i=(a,o)=>{const n=`${a.min}:${a.max}:${o}`;e.has(n)||(e.add(n),t.push({...s,historyRadius:Object.freeze({...a}),postRadius:o}))};let r=s.historyRadius;i(r,s.postRadius);for(const a of[8,4,2]){if(r.max<=a)continue;r={min:Math.min(r.min,a),max:a},i(r,s.postRadius)}for(const a of[2,1])s.postRadius>a&&i(r,a);if(r.max>1||s.postRadius>0){const a=Math.min(1,r.max);i({min:a,max:a},0)}return t}function Ae(s,e,t,i,r=0){if(!Number.isInteger(s)||s<1||!Number.isInteger(e)||e<1)throw new RangeError("Temporal dimensions must be positive integers.");const a=ae(t);let o=1/0;for(const n of a){const c=ie(s,e,n,r);if(o=Math.min(o,c),Number.isSafeInteger(c)&&re(s,e,n,i,r)&&(t.memoryBudget===void 0||c<=t.memoryBudget))return Object.freeze({historyRadius:n.historyRadius,postRadius:n.postRadius,bytes:c})}throw Number.isFinite(o)||(o=0),new RangeError(`Temporal memory budget or device limits cannot fit the minimum plan (${o} bytes).`)}function Le(s,e,t,i,r,a=0){const o=ae(t),n=o.findIndex(c=>c.historyRadius.min===i.historyRadius.min&&c.historyRadius.max===i.historyRadius.max&&c.postRadius===i.postRadius);if(!(n<0))for(const c of o.slice(n+1)){const u=ie(s,e,c,a);if(Number.isSafeInteger(u)&&re(s,e,c,r,a)&&(t.memoryBudget===void 0||u<=t.memoryBudget))return Object.freeze({historyRadius:c.historyRadius,postRadius:c.postRadius,bytes:u})}}const Fe=s=>`
struct Frame{size:vec2u,samples:u32,guideSlot:u32}
@group(0)@binding(0)var<uniform>frame:Frame;
@group(0)@binding(1)var<storage,read>accumulated:array<vec4f>;
@group(0)@binding(2)var guides:texture_2d_array<f32>;
@group(0)@binding(3)var<storage,read_write>color:array<vec4f>;
@group(0)@binding(4)var<storage,read_write>albedo:array<vec4f>;
@group(0)@binding(5)var<storage,read_write>normal:array<vec4f>;${s?`
@group(0)@binding(6)var<storage,read>windowAlbedo:array<vec4f>;
@group(0)@binding(7)var<storage,read>windowNormal:array<vec4f>;`:""}
@compute@workgroup_size(8,8)fn main(@builtin(global_invocation_id)g:vec3u){
if(any(g.xy>=frame.size)){return;}
let at=vec2i(g.xy);let rgba=accumulated[g.y*frame.size.x+g.x];
let alb=textureLoad(guides,at,i32(frame.guideSlot*2u),0);${s?"":" let nrm=textureLoad(guides,at,i32(frame.guideSlot*2u+1u),0);"}
let n=f32(frame.samples);let hit=floor(alb.a*n+0.5);let dst=(frame.size.y-1-g.y)*frame.size.x+g.x;
color[dst]=vec4f(rgba.rgb*select(n,hit,hit>0.0),rgba.a*n);
${s?`
let src=g.y*frame.size.x+g.x;
albedo[dst]=vec4f(windowAlbedo[src].rgb*n,hit);
normal[dst]=vec4f(windowNormal[src].rgb*n,n);`:`albedo[dst]=vec4f(alb.rgb*n,hit);
normal[dst]=vec4f(select(vec3f(0),(nrm.rgb-0.5)*2.0*n,nrm.a>0.0),n);`}
}`,Ie=`
@group(0)@binding(0)var<storage,read>position:array<vec4u>;
struct Counts{values:array<atomic<u32>>}
@group(0)@binding(1)var<storage,read_write>counts:Counts;
@compute@workgroup_size(64)fn main(@builtin(global_invocation_id)g:vec3u,@builtin(workgroup_id)group:vec3u){
if(g.x<arrayLength(&position)&&bitcast<f32>(position[g.x].w)>0.5){atomicAdd(&counts.values[group.x],1u);}
}`,We=["centerPosition","centerDepth","centerNormal","roughness","motion","id"];function B(s,e,t,i){const r=s.createBuffer({label:i,size:t,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST}),a=s.createCommandEncoder({label:i});return a.copyBufferToBuffer(e,0,r,0,t),s.queue.submit([a.finish()]),r}function je(s){return typeof GPUOutOfMemoryError<"u"&&s instanceof GPUOutOfMemoryError?!0:typeof s=="object"&&s!==null&&("name"in s&&s.name==="GPUOutOfMemoryError"||"message"in s&&/out of memory/i.test(String(s.message)))}class Ne{index;width;height;_temporalFrame=!0;buffers;source;displayLinear;encodedCodes;device;presentation;storageWidth;storageHeight;valid=!0;constructor(e,t,i,r,a,o,n,c,u){Object.assign(this,{device:e,presentation:t,index:i,width:t.width,height:t.height,storageWidth:r,storageHeight:a,buffers:o,source:n,displayLinear:c,encodedCodes:u})}async readPixels(e="denoised"){if(!this.valid)throw new Error("This temporal frame is no longer borrowed.");if(e!=="denoised"&&e!=="accumulated")throw new Error(`Unknown temporal pixel kind ${e}.`);const t=this.storageWidth*this.storageHeight*16,i=this.device.createBuffer({size:t,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});try{const r=this.device.createCommandEncoder({label:"Temporal frame readback"});r.copyBufferToBuffer(this.buffers[e],0,i,0,t),this.device.queue.submit([r.finish()]),await i.mapAsync(GPUMapMode.READ);const a=new Float32Array(i.getMappedRange().slice(0));if(e==="denoised"&&this.encodedCodes)for(let o=0;o<a.length;o+=4){for(let n=0;n<3;n++){const c=Math.max(0,Math.min(1,a[o+n]/255));a[o+n]=c<=.04045?c/12.92:((c+.055)/1.055)**2.4}a[o+3]=1}return this.presentation._cropOutput({width:this.storageWidth,height:this.storageHeight,data:a})}finally{i.destroy()}}_buffer(e){if(!this.valid)throw new Error("This temporal frame is no longer borrowed.");return this.buffers[e]}_withPresentation(e){if(!this.valid)throw new Error("This temporal frame is no longer borrowed.");return this.presentation.engine.display._withSettings(this.source.settings,()=>this.presentation._composeExternalDenoiseInput({width:this.storageWidth,height:this.storageHeight,samples:this.source.samples,color:this.source.color,albedo:this.source.albedo,normal:this.source.normal})),this.presentation.engine.display._configure(this.presentation),this.presentation._setExternalDenoisedOutput(this.buffers.denoised,this.displayLinear,this.encodedCodes,this.source.baseline),e(this.presentation)}_release(){this.valid&&(this.valid=!1,this.buffers.denoised.destroy(),this.buffers.accumulated.destroy(),this.source.color.destroy(),this.source.albedo.destroy(),this.source.normal.destroy(),this.source.baseline?.destroy())}}class Je{get latency(){return X(this.activeOptions)}options;activeOptions;get plan(){return this._plan}_plan;engine;attached;detachRender;history;window;post;sparkle;oidn;frames=0;pushIndex=0;nextWindow=0;nextOutput=0;finished=[];disposed=!1;flushing=!1;pushing=!1;deviceLost=!1;deviceGeneration;watchedDevice;previousOffset;previousFrameSequence;previousScene;previousCameraSource;previousSceneRevision;warnedOffset=!1;warnedBudget=!1;accumulated=new Map;spatialOutputs=new Map;epoch=0;epochs=[];lightingRevisions=[];materialRevisionFrames=new Map;globalIndices=[];sampleCounts=[];displaySettings=[];customAovs=new Map;replay;composePipeline;motionCoveragePipeline;motionCoverageCounts;composeParams;presentationInputs=new Map;sampleTileSize;constructor(e,t={}){this.engine=e,this.options=Ue(t),this.activeOptions=this.options}_configureOfflineSampling({tileSize:e}){if(this.assertAlive(),this.attached||this.history||this.options.mode!=="offline"||this.options.accumulateGuides||this.options.memoryBudget!==void 0||!Number.isSafeInteger(e)||e<1)throw new Error("Offline sampling experiments require an unattached offline window without accumulated guides and the default memory budget.");this.sampleTileSize=e}attach(e){if(this.assertAlive(),e.engine!==this.engine)throw new Error("Temporal denoiser and render must use the same engine.");if(this.attached&&this.attached!==e)throw new Error("A temporal denoiser can attach to only one render at a time.");if(this.attached===e)throw new Error("This render is already attached.");e.denoiser&&console.warn("The attached render has its own denoiser; temporal capture ignores that result.");const t=this.activeOptions.denoiser?.type==="custom"?this.activeOptions.denoiser.aovs??[]:[],i=e._attachTemporal([...new Set([...We,...t])],_(this.activeOptions));return this.attached=e,this.detachRender=()=>{if(this.attached===e){if(this.pushing)throw new Error("Cannot detach while a temporal push is active.");i(),this.attached=void 0,this.detachRender=void 0}},this.detachRender}async push(e){if(this.assertAlive(),this.flushing)throw new Error("Cannot push while flush is active.");if(this.pushing)throw new Error("A temporal push is already active.");this.pushing=!0;try{if(await this.engine.init(),this.engine.backend!=="webgpu"||!this.engine.device)throw new Error("Temporal denoising requires WebGPU.");if(this.deviceLost||this.deviceGeneration!==void 0&&this.engine._deviceGeneration!==this.deviceGeneration)throw new Error("The WebGPU device was lost; create a new temporal denoiser.");if(e!==this.attached)throw new Error("Temporal push requires the attached render.");if(!e.converged)throw new Error("Temporal push requires a converged render.");if(this.finished.length>=k)throw new Error("Too many finished temporal frames are waiting; drain output before pushing.");if(this.replay&&(e.width!==this.replay.width||e.height!==this.replay.height))throw new Error("Temporal frame dimensions changed within a shot.");const t=e._temporalMetadata;if(!t.camera)throw new Error("Temporal push requires a completed converge call.");if(this.sampleTileSize!==void 0!==!!t.sampleTiles)throw new Error("The render and temporal window must use the same offline sampling mode.");const r=t.captureWidth??e.width,a=t.captureHeight??e.height,o=this.activeOptions.historyInvalidation==="auto"?this.engine._temporalMaterialRevisionEntries:[];if(await this.ensureResources(r,a,o.length),r!==this.history.width||a!==this.history.height)throw new Error("Temporal frame dimensions changed within a shot.");if(!this.replay){const f=new se(this.engine,{width:e.width,height:e.height,maxSamples:1});try{await f.converge({samples:1,camera:t.camera}),this.replay=f}catch(h){throw f.dispose(),h}}const n=t,c=t.targetCamera??t.camera,u=this.frames;t.sampleTiles&&this.window.setSampleTiles(u,t.sampleTiles);const l=t.samples,d=this.engine.display._snapshotSettings();await e._captureTemporal(async f=>{if(f.width!==r||f.height!==a)throw new Error("Temporal render dimensions changed during capture.");const h=n.projection??c.getProjectionMatrix(f.width/f.height),m=F();oe(m,c.transform);const g=n.viewProjection??ne(F(),h,m),v=f.aovs;if(this.activeOptions.denoiser?.type==="custom"){for(const x of this.activeOptions.denoiser.aovs??[])if(!v[x])throw new Error(`Temporal capture is missing custom denoiser AOV ${x}.`)}if(await this.history.capture(u,{viewProjection:g,projection:h,apertureRadius:n.apertureRadius??ce(c),focusDistance:n.focusDistance??c.focusDistance},{color:f.color,albedo:f.albedo,normal:f.normal,centerDepth:v.centerDepth,centerNormal:v.centerNormal,roughness:v.roughness,motion:v.motion,id:v.id},o,f.reflection,f.centerRecords),this.activeOptions.historyInvalidation==="auto"&&v.centerPosition&&u>0&&this.activeOptions.historyRadius.max>0&&this.previousFrameSequence===t.frameSequence-1&&this.previousSceneRevision===t.sceneRevision&&(this.activeOptions.mode==="offline"||this.lightingRevisions[u-1]===t.lightingRevision)&&this.previousScene===t.scene&&this.previousCameraSource===t.cameraSource&&this.epochs[u-1]===this.epoch&&await this.cameraCutCoverage(u,v.centerPosition)&&this.epoch++,this.activeOptions.denoiser?.type==="custom"&&this.activeOptions.denoiser.aovs?.length){const x={},S=this.engine.device.createCommandEncoder({label:"Temporal custom denoiser AOV capture"});for(const z of this.activeOptions.denoiser.aovs){const q=v[z];if(!q)throw new Error(`Temporal capture is missing custom denoiser AOV ${z}.`);const O=this.engine.device.createBuffer({label:`Temporal custom ${z} AOV`,size:q.size,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST});S.copyBufferToBuffer(q,0,O,0,q.size),x[z]=O}this.engine.device.queue.submit([S.finish()]),this.customAovs.set(u,x)}},t.frameSequence),ke(this.previousFrameSequence,t.frameSequence)&&this.epoch++;const p=this.activeOptions.historyInvalidation==="auto";p&&this.previousScene!==void 0&&t.scene!==this.previousScene&&this.epoch++,p&&this.previousSceneRevision!==void 0&&t.sceneRevision!==this.previousSceneRevision&&this.epoch++,p&&this.activeOptions.mode==="interactive"&&u>0&&this.lightingRevisions[u-1]!==t.lightingRevision&&this.epoch++,this.lightingRevisions[u]=p?t.lightingRevision:0,p&&this.previousCameraSource!==void 0&&t.cameraSource!==this.previousCameraSource&&this.epoch++,this.previousOffset===t.sampleSequenceOffset&&!this.warnedOffset&&(this.warnedOffset=!0,console.warn("Consecutive temporal frames use the same sampleSequenceOffset; correlated noise will not average out.")),this.previousOffset=t.sampleSequenceOffset,this.activeOptions.postRadius>0&&this.materialRevisionFrames.set(u,new Map(o)),this.frames++,this.globalIndices[u]=this.pushIndex,this.pushIndex++,this.previousFrameSequence=t.frameSequence,this.previousScene=t.scene,this.previousCameraSource=t.cameraSource,this.previousSceneRevision=t.sceneRevision,this.epochs[u]=this.epoch,this.sampleCounts[u]=l,this.displaySettings[u]=d,await this.process(!1)}finally{this.pushing=!1}}async*drain(){for(this.assertAlive();this.finished.length;){const e=this.finished.shift();try{yield e}finally{e._release()}}}async*flush(){if(this.assertAlive(),this.pushing)throw new Error("Cannot flush while a push is active.");this.flushing=!0;try{for(;this.finished.length||this.nextOutput<this.frames;){if(this.finished.length||await this.process(!0),!this.finished.length)throw new Error("Temporal flush made no progress.");yield*this.drain()}this.resetShot()}finally{this.flushing=!1}}cut(){this.assertAlive(),this.epoch++}dispose(){if(!this.disposed){this.disposed=!0,this.detachRender?.();for(const e of this.finished)e._release();this.finished.length=0;for(const e of this.accumulated.values())e.destroy();this.accumulated.clear();for(const e of this.spatialOutputs.values())e.destroy();this.spatialOutputs.clear();for(const e of this.presentationInputs.values())for(const t of Object.values(e))t.destroy();this.presentationInputs.clear();for(const e of this.customAovs.values())for(const t of Object.values(e))t?.destroy();this.customAovs.clear(),this.releaseResources(),this.replay?.dispose(),this.replay=void 0}}assertAlive(){if(this.disposed)throw new Error("Temporal denoiser is disposed.")}revisionMaterialCapacity=0;async ensureResources(e,t,i=0){if(this.history){const n=Math.max(1,i);if(n>this.revisionMaterialCapacity){const c=n-this.revisionMaterialCapacity,u=this.activeOptions.mode==="offline"?this.activeOptions.postRadius*2+1:this.activeOptions.postRadius+1,l=c*8+(this.activeOptions.postRadius>0?c*u*4:0);if(this.options.memoryBudget!==void 0&&(this._plan?.bytes??0)+l>this.options.memoryBudget)throw new RangeError(`Temporal memory budget cannot fit material revision entries (${(this._plan?.bytes??0)+l} bytes).`);this._plan=Object.freeze({...this._plan,bytes:this._plan.bytes+l}),this.revisionMaterialCapacity=n,await this.post?.ensureMaterialCapacity(i)}return}const r=this.engine.device;if(this.deviceGeneration!==void 0&&this.engine._deviceGeneration!==this.deviceGeneration)throw this.deviceLost=!0,new Error("The WebGPU device was lost; create a new temporal denoiser.");this.deviceGeneration??=this.engine._deviceGeneration,this.watchedDevice!==r&&(this.watchedDevice=r,r.lost.then(()=>{this.deviceLost=!0}));let a=Ae(e,t,this.options,r.limits,i),o=!1;for(;;){this.activeOptions=Object.freeze({...this.options,historyRadius:a.historyRadius,postRadius:a.postRadius}),r.pushErrorScope("out-of-memory");let n;try{await this.allocateResources(e,t,i)}catch(d){n=d}let c;try{c=await r.popErrorScope()}catch(d){throw this.releaseResources(),this.activeOptions=this.options,d}const u=c??n;if(!u){this._plan=Object.freeze({...a,bytes:a.bytes+this.window.experimentBytes}),this.revisionMaterialCapacity=Math.max(1,i),!this.warnedBudget&&(a.historyRadius.min!==this.options.historyRadius.min||a.historyRadius.max!==this.options.historyRadius.max||a.postRadius!==this.options.postRadius)&&(this.warnedBudget=!0,console.warn(`Temporal memory plan reduced to history ${a.historyRadius.min}–${a.historyRadius.max}, post ${a.postRadius} (${a.bytes} bytes).`));return}if(this.releaseResources(),!c&&!je(u)||o)throw this.activeOptions=this.options,u;const l=Le(e,t,this.options,a,r.limits,i);if(!l)throw this.activeOptions=this.options,u;o=!0,a=l}}async allocateResources(e,t,i=0){const r=this.engine.device,{historyRadius:a,denoiser:o}=this.activeOptions,n=L(this.activeOptions),c=_(this.activeOptions);if(this.history=await M.create(r,e,t,P(this.activeOptions),te(this.activeOptions),o?.type==="custom",c),this.window=await A.create(this.history,a.min!==a.max,n,this.sampleTileSize),this.activeOptions.postRadius>0){const d=this.activeOptions.mode==="offline"?this.activeOptions.postRadius*2+1:this.activeOptions.postRadius+1;this.post=await D.create(this.history,d,i),this.activeOptions.stabilizeSparkle&&(this.sparkle=await Te(r))}if(this.activeOptions.denoiser?.type==="oidn"){const{type:d,...p}=this.activeOptions.denoiser;this.oidn=await ue(this.engine,p)}const u=r.createShaderModule({label:"Temporal composition pack",code:Fe(n)});this.composePipeline=await r.createComputePipelineAsync({layout:"auto",compute:{module:u,entryPoint:"main"}});const l=r.createShaderModule({label:"Temporal motion coverage",code:Ie});this.motionCoveragePipeline=await r.createComputePipelineAsync({layout:"auto",compute:{module:l,entryPoint:"main"}}),this.motionCoverageCounts=r.createBuffer({label:"Temporal motion coverage counts",size:Math.ceil(e*t/64)*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST}),this.composeParams=r.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})}async spatial(e,t){const i=this.engine.device,r=this.history.bytes,a=i.createBuffer({label:"Temporal spatial output",size:r,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST});if(this.oidn){const o=this.composeForOIDN(e);await this.oidn.denoise({width:this.history.width,height:this.history.height,...o,output:a})}else if(this.activeOptions.denoiser?.type==="custom"){const o=this.history.getCustomGuides(e),n=this.activeOptions.denoiser.denoiser;await this.engine._prepareCustomDenoiser(n,this.history.width,this.history.height);const c=new AbortController;try{await n.denoise({device:i,width:this.history.width,height:this.history.height,color:t,albedo:o.albedo,normal:o.normal,output:a,aovs:this.customAovs.get(e)},{signal:c.signal,schedule:"converged"})}finally{const u=this.customAovs.get(e);if(u){for(const l of Object.values(u))l?.destroy();this.customAovs.delete(e)}}}else{const o=i.createCommandEncoder();o.copyBufferToBuffer(t,0,a,0,r),i.queue.submit([o.finish()])}return a}async cameraCutCoverage(e,t){const i=this.engine.device,r=this.motionCoverageCounts,a=i.createBuffer({label:"Temporal motion coverage readback",size:r.size,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});try{const o=i.createBindGroup({layout:this.motionCoveragePipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:t}},{binding:1,resource:{buffer:r}}]}),n=i.createCommandEncoder({label:"Temporal motion coverage reduction"});n.clearBuffer(r);const c=n.beginComputePass();c.setPipeline(this.motionCoveragePipeline),c.setBindGroup(0,o),c.dispatchWorkgroups(Math.ceil(t.size/16/64)),c.end(),n.copyBufferToBuffer(r,0,a,0,r.size),i.queue.submit([n.finish()]),await a.mapAsync(GPUMapMode.READ);const u=new Uint32Array(a.getMappedRange().slice(0));let l=0;for(const f of u)l+=f;if(a.unmap(),l===0)return!0;this.engine.device.queue.writeBuffer(this.window.rejects,0,new Uint32Array(16)),await this.window.dispatch(e,e-1,this.activeOptions.mode==="offline",1,this.activeOptions.historyRadius.min,this.activeOptions.historyRadius.max,!1);const p=new Uint32Array(await this.window.read(this.window.rejects,64))[0];return Ge(l,p)}finally{a.mapState==="mapped"&&a.unmap(),a.destroy()}}packExternal(e,t){const i=this.engine.device,r=this.history,a=GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC,o=h=>i.createBuffer({label:"Temporal presentation "+h,size:r.bytes,usage:a}),n={color:o("color"),albedo:o("albedo"),normal:o("normal")};this.presentationInputs.set(e,n);const c=this.sampleCounts[e];i.queue.writeBuffer(this.composeParams,0,new Uint32Array([r.width,r.height,c,r.guideSlot(e)]));const u=[this.composeParams,t,r.guides,n.color,n.albedo,n.normal],l=this.window.guides;l&&u.push(l.albedo,l.normal);const d=i.createBindGroup({layout:this.composePipeline.getBindGroupLayout(0),entries:u.map((h,m)=>({binding:m,resource:h instanceof GPUBuffer?{buffer:h}:h.createView({dimension:"2d-array"})}))}),p=i.createCommandEncoder({label:"Temporal composition pack"}),f=p.beginComputePass();f.setPipeline(this.composePipeline),f.setBindGroup(0,d),f.dispatchWorkgroups(Math.ceil(r.width/8),Math.ceil(r.height/8)),f.end(),i.queue.submit([p.finish()])}composeForOIDN(e){const t=this.presentationInputs.get(e),i=this.sampleCounts[e];return this.engine.display._withSettings(this.displaySettings[e],()=>this.replay._composeExternalDenoiseInput({width:this.history.width,height:this.history.height,samples:i,...t}))}async process(e){if(!this.history)return;const t=Me(this.frames,{...this.activeOptions,postRadius:0},e);for(;this.nextWindow<=t;){if(e&&this.finished.length)return;const i=this.nextWindow++,r=this.activeOptions.historyRadius.max,a=j(i,this.frames,this.activeOptions,r).filter(u=>this.epochs[u]===this.epochs[i]),o=await this.window.filter(i,a,this.activeOptions.mode==="offline",this.activeOptions.historyRadius.min,this.activeOptions.historyRadius.max,this.lightingRevisions),n=this.engine.device;this.accumulated.set(i,B(n,o,this.history.bytes,"Temporal accumulated history")),this.packExternal(i,o);const c=await this.spatial(i,o);this.post?(await this.post.setDisplayBuffer(i,c),c.destroy()):this.spatialOutputs.set(i,c),await this.publishReady(this.activeOptions.mode==="interactive"?this.nextWindow-1:this.nextWindow-1-this.activeOptions.postRadius)}e&&await this.publishReady(this.nextWindow-1)}async publishReady(e){for(;this.nextOutput<=e;){if(this.flushing&&this.finished.length)return;if(this.finished.length>=k)throw new Error("Too many finished temporal frames are waiting; drain output before pushing.");const t=this.nextOutput++,i=j(t,this.nextWindow,{...this.activeOptions,historyRadius:{min:this.activeOptions.postRadius,max:this.activeOptions.postRadius}},this.activeOptions.postRadius).filter(u=>this.epochs[u]===this.epochs[t]&&this.lightingRevisions[u]===this.lightingRevisions[t]),r=this.history.bytes,a=this.engine.device;let o;if(!this.post)o=this.spatialOutputs.get(t),this.spatialOutputs.delete(t);else{const u=this.materialRevisionFrames.get(t)??new Map,l=new Map;for(const d of i){const p=this.materialRevisionFrames.get(d)??new Map,f=[...u].filter(([h,m])=>p.get(h)!==m).map(([h])=>h);l.set(d,f)}await this.post.filter(t,i,!1,void 0,l),this.sparkle?.filter(this.post,t,i),o=B(a,this.post.output,r,"Temporal finished output")}const c={...this.presentationInputs.get(t),samples:this.sampleCounts[t],settings:this.displaySettings[t],baseline:void 0};if(this.activeOptions.denoiser?.type==="oidn"){const u=this.engine.display._withSettings(c.settings,()=>this.replay._composeExternalDenoiseInput({width:this.history.width,height:this.history.height,samples:c.samples,color:c.color,albedo:c.albedo,normal:c.normal}));c.baseline=B(a,u.color,r,"Temporal captured presentation baseline")}this.finished.push(new Ne(a,this.replay,this.globalIndices[t],this.history.width,this.history.height,{denoised:o,accumulated:this.accumulated.get(t)},c,this.activeOptions.denoiser?.type==="oidn",this.activeOptions.postRadius>0)),this.accumulated.delete(t),this.presentationInputs.delete(t),this.materialRevisionFrames.delete(t-this.activeOptions.postRadius)}}resetShot(){this.frames=this.nextWindow=this.nextOutput=this.epoch=0,this.epochs.length=0,this.lightingRevisions.length=0,this.materialRevisionFrames.clear(),this.globalIndices.length=0,this.sampleCounts.length=0,this.displaySettings.length=0,this.previousOffset=void 0,this.previousFrameSequence=void 0,this.previousScene=void 0,this.previousCameraSource=void 0,this.previousSceneRevision=void 0;for(const e of this.accumulated.values())e.destroy();this.accumulated.clear();for(const e of this.spatialOutputs.values())e.destroy();this.spatialOutputs.clear();for(const e of this.presentationInputs.values())for(const t of Object.values(e))t.destroy();this.presentationInputs.clear();for(const e of this.customAovs.values())for(const t of Object.values(e))t?.destroy();this.customAovs.clear(),this.releaseResources(),this.replay?.dispose(),this.replay=void 0,this.activeOptions=this.options}releaseResources(){this.sparkle?.dispose(),this.sparkle=void 0,this.oidn?.dispose(),this.oidn=void 0,this.history?.dispose(),this.history=void 0,this.window?.dispose(),this.window=void 0,this.post?.dispose(),this.post=void 0,this.composeParams?.destroy(),this.composeParams=void 0,this.composePipeline=void 0,this.motionCoveragePipeline=void 0,this.motionCoverageCounts?.destroy(),this.motionCoverageCounts=void 0,this._plan=void 0,this.revisionMaterialCapacity=0}}export{Je as TemporalDenoiser,Ne as TemporalFrame};
