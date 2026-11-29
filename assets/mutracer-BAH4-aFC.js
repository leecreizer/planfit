const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./openPbrEnergyLut--b9O_6vA.js","./preload-helper-Ct5FWWRu.js","./runtime-Cp7uH6tp.js","./TinyBvhBuilder-Bia0rk2Y.js","./version-C7PFt30-.js","./WGPUCaustics-SYfGfzuO.js","./WGPUSkyBaker-iVuN6wEp.js","./skyModel-BVtnrVyv.js","./WGPUJNLMDenoiser-SF7rLVQx.js","./webgl-BCv28nod.js","./WebGLRenderingPipeline-CGTR804h.js","./oidnNetwork-CthO7Jw9.js","./main-bMhiIYsu.js","./oidn-CSyr4AP5.js","./temporal-HFl1DMc9.js"])))=>i.map(i=>d[i]);
import{_ as Ot}from"./preload-helper-Ct5FWWRu.js";const uc=5,fc=1,hc=2,D_=.6,dc=.4,U_=.1,z_=.02,k_=1e-4,pc=.05,$f=4,os=Object.freeze({strength:1,searchRadius:uc,patchRadius:fc,albedoBandwidth:dc,normalBandwidth:pc,iterations:hc}),N_={searchRadius:uc,patchRadius:fc,albedoBandwidth:dc,normalBandwidth:pc,iterations:hc};function mc(i={}){const e={...os};for(const r of Object.keys(e)){const n=i[r];n!==void 0&&(e[r]=n)}if(!Number.isFinite(e.strength)||e.strength<=0)throw new Error("strength must be finite and positive");for(const[r,n,s]of[["searchRadius",1,16],["patchRadius",0,3],["iterations",1,$f]])if(!Number.isInteger(e[r])||e[r]<n||e[r]>s)throw new Error(`${r} must be an integer from ${n} to ${s}`);for(const r of["albedoBandwidth","normalBandwidth"])if(!Number.isFinite(e[r])||e[r]<1e-4||e[r]>10)throw new Error(`${r} must be finite and from 0.0001 to 10`);const{strength:t,...a}=e;return{type:"jnlm",strength:t,shape:a,dispose(){}}}function F_(i){return 2**i}function It(){var i=new Float32Array(16);return i[0]=1,i[5]=1,i[10]=1,i[15]=1,i}function Gf(i,e,t,a){var r=e[0],n=e[1],s=e[2],o=a[0],l=a[1],c=a[2],u=r-t[0],f=n-t[1],h=s-t[2],d=u*u+f*f+h*h;d>0&&(d=1/Math.sqrt(d),u=u*d,f=f*d,h=h*d);var p=l*h-c*f,g=c*u-o*h,m=o*f-l*u;return d=p*p+g*g+m*m,d>0&&(d=1/Math.sqrt(d),p=p*d,g=g*d,m=m*d),i[0]=p,i[1]=g,i[2]=m,i[3]=0,i[4]=f*m-h*g,i[5]=h*p-u*m,i[6]=u*g-f*p,i[7]=0,i[8]=u,i[9]=f,i[10]=h,i[11]=0,i[12]=r,i[13]=n,i[14]=s,i[15]=1,i}function Wf(i,e){var t=e[0],a=e[1],r=e[2],n=e[4],s=e[5],o=e[6],l=e[8],c=e[9],u=e[10];return i[0]=Math.sqrt(t*t+a*a+r*r),i[1]=Math.sqrt(n*n+s*s+o*o),i[2]=Math.sqrt(l*l+c*c+u*u),i}function jf(i,e,t){var a=t[0],r=t[1],n=t[2];return i[0]=e[0]*a,i[1]=e[1]*a,i[2]=e[2]*a,i[3]=e[3]*a,i[4]=e[4]*r,i[5]=e[5]*r,i[6]=e[6]*r,i[7]=e[7]*r,i[8]=e[8]*n,i[9]=e[9]*n,i[10]=e[10]*n,i[11]=e[11]*n,i[12]=e[12],i[13]=e[13],i[14]=e[14],i[15]=e[15],i}function ls(i,e){return i[0]=e[0],i[1]=e[1],i[2]=e[2],i[3]=e[3],i[4]=e[4],i[5]=e[5],i[6]=e[6],i[7]=e[7],i[8]=e[8],i[9]=e[9],i[10]=e[10],i[11]=e[11],i[12]=e[12],i[13]=e[13],i[14]=e[14],i[15]=e[15],i}function xi(i,e){var t=e[0],a=e[1],r=e[2],n=e[3],s=e[4],o=e[5],l=e[6],c=e[7],u=e[8],f=e[9],h=e[10],d=e[11],p=e[12],g=e[13],m=e[14],_=e[15],v=t*o-a*s,y=t*l-r*s,b=t*c-n*s,x=a*l-r*o,P=a*c-n*o,M=r*c-n*l,w=u*g-f*p,S=u*m-h*p,T=u*_-d*p,C=f*m-h*g,B=f*_-d*g,U=h*_-d*m,D=v*U-y*B+b*C+x*T-P*S+M*w;return D?(D=1/D,i[0]=(o*U-l*B+c*C)*D,i[1]=(r*B-a*U-n*C)*D,i[2]=(g*M-m*P+_*x)*D,i[3]=(h*P-f*M-d*x)*D,i[4]=(l*T-s*U-c*S)*D,i[5]=(t*U-r*T+n*S)*D,i[6]=(m*b-p*M-_*y)*D,i[7]=(u*M-h*b+d*y)*D,i[8]=(s*B-o*T+c*w)*D,i[9]=(a*T-t*B-n*w)*D,i[10]=(p*P-g*b+_*v)*D,i[11]=(f*b-u*P-d*v)*D,i[12]=(o*S-s*C-l*w)*D,i[13]=(t*C-a*S+r*w)*D,i[14]=(g*y-p*x-m*v)*D,i[15]=(u*x-f*y+h*v)*D,i):null}const ar=Nn;function Nn(i,e,t){var a=e[0],r=e[1],n=e[2],s=e[3],o=e[4],l=e[5],c=e[6],u=e[7],f=e[8],h=e[9],d=e[10],p=e[11],g=e[12],m=e[13],_=e[14],v=e[15],y=t[0],b=t[1],x=t[2],P=t[3];return i[0]=y*a+b*o+x*f+P*g,i[1]=y*r+b*l+x*h+P*m,i[2]=y*n+b*c+x*d+P*_,i[3]=y*s+b*u+x*p+P*v,y=t[4],b=t[5],x=t[6],P=t[7],i[4]=y*a+b*o+x*f+P*g,i[5]=y*r+b*l+x*h+P*m,i[6]=y*n+b*c+x*d+P*_,i[7]=y*s+b*u+x*p+P*v,y=t[8],b=t[9],x=t[10],P=t[11],i[8]=y*a+b*o+x*f+P*g,i[9]=y*r+b*l+x*h+P*m,i[10]=y*n+b*c+x*d+P*_,i[11]=y*s+b*u+x*p+P*v,y=t[12],b=t[13],x=t[14],P=t[15],i[12]=y*a+b*o+x*f+P*g,i[13]=y*r+b*l+x*h+P*m,i[14]=y*n+b*c+x*d+P*_,i[15]=y*s+b*u+x*p+P*v,i}const Hf=Vf;function Vf(i,e,t,a,r,n,s){var o=1/(e-t),l=1/(a-r),c=1/(n-s);return i[0]=-2*o,i[1]=0,i[2]=0,i[3]=0,i[4]=0,i[5]=-2*l,i[6]=0,i[7]=0,i[8]=0,i[9]=0,i[10]=2*c,i[11]=0,i[12]=(e+t)*o,i[13]=(r+a)*l,i[14]=(s+n)*c,i[15]=1,i}const qf=Yf;function Yf(i,e,t,a,r){var n=1/Math.tan(e/2);if(i[0]=n/t,i[1]=0,i[2]=0,i[3]=0,i[4]=0,i[5]=n,i[6]=0,i[7]=0,i[8]=0,i[9]=0,i[11]=-1,i[12]=0,i[13]=0,i[15]=0,r!=null&&r!==1/0){var s=1/(a-r);i[10]=(r+a)*s,i[14]=2*r*a*s}else i[10]=-1,i[14]=-2*a;return i}function Xf(i,e,t){var a=Math.sin(t),r=Math.cos(t),n=e[0],s=e[1],o=e[2],l=e[3],c=e[4],u=e[5],f=e[6],h=e[7];return e!==i&&(i[8]=e[8],i[9]=e[9],i[10]=e[10],i[11]=e[11],i[12]=e[12],i[13]=e[13],i[14]=e[14],i[15]=e[15]),i[0]=n*r+c*a,i[1]=s*r+u*a,i[2]=o*r+f*a,i[3]=l*r+h*a,i[4]=c*r-n*a,i[5]=u*r-s*a,i[6]=f*r-o*a,i[7]=h*r-l*a,i}function $_(i){var e=i[0],t=i[1],a=i[2],r=i[3],n=i[4],s=i[5],o=i[6],l=i[7],c=i[8],u=i[9],f=i[10],h=i[11],d=i[12],p=i[13],g=i[14],m=i[15],_=e*s-t*n,v=e*o-a*n,y=t*o-a*s,b=c*p-u*d,x=c*g-f*d,P=u*g-f*p,M=e*P-t*x+a*b,w=n*P-s*x+o*b,S=c*y-u*v+f*_,T=d*y-p*v+g*_;return l*M-r*w+m*S-h*T}function po(i,e){return i[0]=e[0],i[1]=e[1],i}function zi(){var i=new Float32Array(2);return i}function mo(i,e,t){return i[0]=Math.max(e[0],t[0]),i[1]=Math.max(e[1],t[1]),i}function go(i,e,t){return i[0]=Math.min(e[0],t[0]),i[1]=Math.min(e[1],t[1]),i}function Kr(i,e,t){return i[0]=e[0]*t,i[1]=e[1]*t,i}function Ye(i,e,t){return i[0]=e,i[1]=t,i}const Kf=Zf;function Zf(i,e,t){return i[0]=e[0]-t[0],i[1]=e[1]-t[1],i}function Me(){var i=new Float32Array(3);return i}function gc(i,e,t){var a=e[0],r=e[1],n=e[2],s=t[0],o=t[1],l=t[2];return i[0]=r*l-n*o,i[1]=n*s-a*l,i[2]=a*o-r*s,i}function bi(i,e){var t=e[0],a=e[1],r=e[2],n=t*t+a*a+r*r;return n>0&&(n=1/Math.sqrt(n)),i[0]=e[0]*n,i[1]=e[1]*n,i[2]=e[2]*n,i}function Xe(i,e,t,a){return i[0]=e,i[1]=t,i[2]=a,i}function Fn(i,e,t){return i[0]=e[0]-t[0],i[1]=e[1]-t[1],i[2]=e[2]-t[2],i}const vo=Fn;function Zr(i){var e=new Float32Array(3);return e[0]=i[0],e[1]=i[1],e[2]=i[2],e}function Jf(i,e){return i[0]=e[0],i[1]=e[1],i[2]=e[2],i}function _o(i,e,t){var a=new Float32Array(3);return a[0]=i,a[1]=e,a[2]=t,a}function Qf(i){var e=i[0],t=i[1],a=i[2];return Math.sqrt(e*e+t*t+a*a)}function vc(i,e,t){return i[0]=Math.max(e[0],t[0]),i[1]=Math.max(e[1],t[1]),i[2]=Math.max(e[2],t[2]),i}function _c(i,e,t){return i[0]=Math.min(e[0],t[0]),i[1]=Math.min(e[1],t[1]),i[2]=Math.min(e[2],t[2]),i}function G_(i,e,t){var a=e[0],r=e[1],n=e[2];return i[0]=a*t[0]+r*t[3]+n*t[6],i[1]=a*t[1]+r*t[4]+n*t[7],i[2]=a*t[2]+r*t[5]+n*t[8],i}function cs(i,e,t){var a=e[0],r=e[1],n=e[2],s=t[3]*a+t[7]*r+t[11]*n+t[15];return s=s||1,i[0]=(t[0]*a+t[4]*r+t[8]*n+t[12])/s,i[1]=(t[1]*a+t[5]*r+t[9]*n+t[13])/s,i[2]=(t[2]*a+t[6]*r+t[10]*n+t[14])/s,i}const ai=Me();function W_(i,e,t,a,r,n){e=e||3,t=t||0;const s=i.length;for(let o=t;o<s;o+=e)ai[0]=i[o],ai[1]=i[o+1],ai[2]=i[o+2],r(ai,ai,n),i[o]=ai[0],i[o+1]=ai[1],i[o+2]=ai[2];return i}function I(i,e){return i[e]}function Le(i,e,t){i[e]=t}class Ti{name="";transform=It();get position(){return[I(this.transform,12),I(this.transform,13),I(this.transform,14)]}set position(e){Le(this.transform,12,I(e,0)),Le(this.transform,13,I(e,1)),Le(this.transform,14,I(e,2))}lookAt(e,t=[0,1,0]){const a=Wf(new Float32Array(3),this.transform),r=this.position,n=[I(e,0)-I(r,0),I(e,1)-I(r,1),I(e,2)-I(r,2)],s=[n[1]*I(t,2)-n[2]*I(t,1),n[2]*I(t,0)-n[0]*I(t,2),n[0]*I(t,1)-n[1]*I(t,0)],o=Math.hypot(...s)>1e-8?t:Math.abs(n[2])<Math.hypot(...n)*.99?[0,0,-1]:[1,0,0];return Gf(this.transform,r,e,o),jf(this.transform,this.transform,a),this}}class Sa extends Ti{projection="perspective";fStop=0;focusDistance=10;sensorHeight=24;metersPerUnit=1;fov=45;near;far;aspect=void 0;left=-1;right=1;top=1;bottom=-1;zoom=1;constructor(e){super(),this.projection=e.projection,this.near=e.near??.1,this.far=e.far??2e3,e.projection==="perspective"?(this.fov=e.fov??45,this.aspect=e.aspect):(this.left=e.left??-1,this.right=e.right??1,this.bottom=e.bottom??-1,this.top=e.top??1)}copy(e){const t=this;return t.projection=e.projection,t.fov=e.fov,t.near=e.near,t.far=e.far,t.aspect=e.aspect,t.zoom=e.zoom,t.fStop=e.fStop,t.focusDistance=e.focusDistance,t.sensorHeight=e.sensorHeight,t.metersPerUnit=e.metersPerUnit,t.left=e.left,t.right=e.right,t.top=e.top,t.bottom=e.bottom,ls(t.transform,e.transform),this}clone(){return(this.projection==="perspective"?new Sa({projection:"perspective"}):new Sa({projection:"orthographic"})).copy(this)}getProjectionMatrix(e=1){const t=this,a=[];if(t.projection==="perspective"){const r=t.fov*Math.PI/180,n=2*Math.atan(Math.tan(r/2)/Math.max(t.zoom,Number.EPSILON));return qf(a,n,t.aspect??e,t.near,t.far)}return Hf(a,(t.left+t.right)/2-(t.right-t.left)/(2*t.zoom),(t.left+t.right)/2+(t.right-t.left)/(2*t.zoom),(t.bottom+t.top)/2-(t.top-t.bottom)/(2*t.zoom),(t.bottom+t.top)/2+(t.top-t.bottom)/(2*t.zoom),t.near,t.far)}}const rr=4294967295;let yo=0;function yc(){if(yo>=rr)throw new RangeError("AOV ID space exhausted");return yo++}function Ni(i){if(!Number.isInteger(i)||i<0||i>=rr)throw new RangeError("AOV ID must be uint32 excluding 0xFFFFFFFF");return i}const Jr=new WeakMap;class bc extends Ti{get aovId(){return Jr.get(this)}set aovId(e){Jr.set(this,Ni(e))}materials;geometry;visible=!0;_instances;get instanceData(){const e=this._instances;return e?{count:e.count,transforms:e.transforms,colors:e.colors,transformsVersion:e.transformsVersion,colorsVersion:e.colorsVersion}:void 0}get instanceState(){return this._instances}setInstanceState(e){this._instances=e}constructor(e,t){super(),Jr.set(this,yc()),this.geometry=e,this.materials=Array.isArray(t)?t:[t]}}class xc extends bc{constructor(e,t){super(e,t)}}function eh(i,e){for(let t=0;t<e;t++){const a=t*16;i[a]=i[a+5]=i[a+10]=i[a+15]=1}}function th(i,e,t){if(!Number.isInteger(i)||i<0||!(e instanceof Float32Array)||e.length<i*16)throw new RangeError("InstancedMesh requires a nonnegative count and at least 16 * count Float32 transforms.");if(t!==void 0&&(!(t instanceof Float32Array)||t.length<i*3))throw new RangeError("InstancedMesh colors must contain at least 3 * count Float32 values.")}function bo(i,e,t,a){if(!Number.isInteger(i)||!Number.isInteger(e)||i<0||e<0||i+e>t)throw new RangeError(a==="transform"?"Instance transform range must fit the active count.":"Instance color range must fit the active count.")}class At extends xc{get instanceData(){return this}transforms;count;colors;get version(){return this._version}_version=0;_transformVersion=0;_colorVersion=0;get transformsVersion(){return this._transformVersion}get colorsVersion(){return this._colorVersion}constructor(e,t,a){super(e,t),this.count=a.count,this.transforms=a.transforms??new Float32Array(this.count*16),this.colors=a.colors,this.validate(),a.transforms||eh(this.transforms,this.count)}markUpdated(){return this.validate(),this._transformVersion++,this._colorVersion++,this._version++,this}markTransformsUpdated(e=0,t=this.count-e){return this.validate(),bo(e,t,this.count,"transform"),this._transformVersion++,this._version++,this}markColorsUpdated(e=0,t=this.count-e){return this.validate(),bo(e,t,this.count,"color"),this._colorVersion++,this._version++,this}validate(){th(this.count,this.transforms,this.colors)}}function us(i){return i instanceof Uint32Array?i:new Uint32Array(i)}function se(i,e){return i[e]}function Vt(i){return i.length}function Sc(i,e,t){const a=new Float32Array(i.length),r=Me(),n=Me(),s=Me(),o=Me(),l=Me(),c=Me(),u=e?e.length:t;let f,h,d;for(let p=0;p<u;){e?(f=se(e,p++),h=se(e,p++),d=se(e,p++)):(f=p++,h=p++,d=p++),Xe(r,i[f*3],i[f*3+1],i[f*3+2]),Xe(n,i[h*3],i[h*3+1],i[h*3+2]),Xe(s,i[d*3],i[d*3+1],i[d*3+2]),vo(o,r,n),vo(l,n,s),gc(c,o,l);for(let g=0;g<3;g++)a[f*3+g]=a[f*3+g]+c[g],a[h*3+g]=a[h*3+g]+c[g],a[d*3+g]=a[d*3+g]+c[g]}for(let p=0;p<a.length;)Xe(c,a[p],a[p+1],a[p+2]),bi(c,c),a[p++]=c[0],a[p++]=c[1],a[p++]=c[2];return a}function Mc(i){if(!i.vertexCount)return;const e=us(i.indices.array);i.normal=new pe(Sc(i.position.array,e,i.vertexCount),3)}const fs=new WeakSet;function hs(i){return!!i.tangent&&fs.has(i.tangent)}function wc(i){if(!i.position||!i.uv||!i.normal)return;const e=i.vertexCount;if(!e)return;const t=new Float32Array(e*3);Ac(i,new Float32Array(e*3),t),i.tangent=new pe(t,3),fs.add(i.tangent)}const xo=new WeakMap;function ih(i){if(!i.position||!i.uv||!i.normal)return;const e=i.vertexCount;if(!e)return;let t=xo.get(i);t?.length!==e*3&&(t=new Float32Array(e*3),xo.set(i,t)),i.tangent?.array.length!==e*3&&(i.tangent=new pe(new Float32Array(e*3),3)),Ac(i,t,i.tangent.array),fs.add(i.tangent)}function Ac(i,e,t){const a=i.uv?.array,r=i.normal?.array,n=i.position?.array;if(!a||!r||!n||!i.vertexCount)return;const s=i.vertexCount;e.fill(0);const o=us(i.indices.array),l=o?Vt(o):s;for(let c=0;c+2<l;c+=3){const u=o?se(o,c):c,f=o?se(o,c+1):c+1,h=o?se(o,c+2):c+2,d=n[f*3]-n[u*3],p=n[f*3+1]-n[u*3+1],g=n[f*3+2]-n[u*3+2],m=n[h*3]-n[u*3],_=n[h*3+1]-n[u*3+1],v=n[h*3+2]-n[u*3+2],y=a[f*2]-a[u*2],b=a[f*2+1]-a[u*2+1],x=a[h*2]-a[u*2],P=a[h*2+1]-a[u*2+1],M=y*P-x*b;if(Math.abs(M)<1e-12)continue;const w=1/M,S=(d*P-m*b)*w,T=(p*P-_*b)*w,C=(g*P-v*b)*w;for(let B=0;B<3;B++){const U=B===0?u:B===1?f:h;e[U*3]+=S,e[U*3+1]+=T,e[U*3+2]+=C}}for(let c=0;c<s;c++){const u=c*3,f=r[u],h=r[u+1],d=r[u+2],p=e[u]*f+e[u+1]*h+e[u+2]*d;let g=e[u]-f*p,m=e[u+1]-h*p,_=e[u+2]-d*p;const v=Math.hypot(g,m,_);v>1e-8?(g/=v,m/=v,_/=v):g=m=_=0,t[u]=g,t[u+1]=m,t[u+2]=_}}function Ec(i){const e=i.position.array,t=i.boundingBox.min,a=i.boundingBox.max;if(e&&e.length){Xe(t,e[0],e[1],e[2]),Xe(a,e[0],e[1],e[2]);for(let r=3;r<e.length;){const n=e[r++],s=e[r++],o=e[r++];n<I(t,0)&&Le(t,0,n),s<I(t,1)&&Le(t,1,s),o<I(t,2)&&Le(t,2,o),n>I(a,0)&&Le(a,0,n),s>I(a,1)&&Le(a,1,s),o>I(a,2)&&Le(a,2,o)}}}class pe{array;itemSize;constructor(e,t){this.array=e,this.itemSize=t}static getItem(e,t,a){const r=e.array,n=e.itemSize,s=a*n;for(let o=0;o<n;o++)t[o]=se(r,s+o)}static getCount(e){return Vt(e.array)/e.itemSize}}function ah(i){const e=new Uint32Array(i);for(let t=0;t<e.length;t++)e[t]=t;return new pe(e,1)}class Qt{version=0;_topologyVersion=0;get topologyVersion(){return this._topologyVersion}dynamic=!1;position;normal;tangent;uv;uv1;color;indices;_indexSource;_indexVersion=-1;_indices32=new Uint32Array(0);get indexArray(){const e=this.indices.array;return e instanceof Uint32Array?(this._indexSource&&(this._indexSource=void 0,this._indices32=new Uint32Array(0),this._indexVersion=-1),e):((this._indexSource!==e||this._indexVersion!==this.topologyVersion||this._indices32.length!==e.length)&&(this._indices32=new Uint32Array(e),this._indexSource=e,this._indexVersion=this.topologyVersion),this._indices32)}materialIndex;boundingBox={min:Me(),max:Me()};constructor(e){this.position=e.position,this.indices=e.indices??ah(this.vertexCount),this.normal=e.normal??new pe(new Float32Array(this.vertexCount*3),3),e.normal||Mc(this),this.tangent=e.tangent,this.uv=e.uv,this.uv1=e.uv1,this.color=e.color,this.materialIndex=e.materialIndex}markUpdated(){return this._topologyVersion++,this.version++,this}markVerticesUpdated(){return this.version++,this}get vertexCount(){return this.position.array.length/this.position.itemSize}get triangleCount(){return Vt(this.indices.array)/3}}function jt(i){return i==="clamp-to-edge"?1:i==="mirrored-repeat"?2:0}class rh{image;udim;normalMapFrame="cotangent";version=0;flipY=!1;uvScale=[1,1];uvOffset=[0,0];wrapS="repeat";wrapT="repeat";colorSpace;uvChannel=0;constructor(e,t=!1){this.image=e,t&&(this.udim=!0)}markUpdated(){return this.version++,this}}class ht extends rh{source;constructor(e){super(e)}}function qt(i){return!!(i&&i.data)}function ds(i){if(i==="openpbr")return 0;if(i==="gltf")return 1;throw new Error(`Invalid specularAnisotropyModel: ${String(i)}. Expected openpbr or gltf.`)}function So(i,e){return Number.isFinite(i)?Math.min(1,Math.max(0,i)):e}const nh=["r","g","b","a"];function ps(i){const e=nh.indexOf(i);if(e<0)throw new Error(`Invalid thinFilmMapChannel: ${String(i)}; expected r, g, b or a`);return e}function Mo(i,e){return Number.isFinite(i)?Math.max(0,i):e}const wo={specularRoughnessAnisotropy:"specularAnisotropy",coatRoughnessAnisotropy:"coatAnisotropy",subsurfaceScatterAnisotropy:"subsurfaceAnisotropy",geometryOpacity:"opacity",geometryThinWalled:"thinWalled"};function Pc(i){const e={...i};for(const t of Object.keys(wo)){const a=wo[t];if(i[t]!==void 0){if(i[a]!==void 0&&i[a]!==i[t])throw new Error(`Conflicting OpenPBR material parameters: ${t} and ${a}`);Object.assign(e,{[a]:i[t]}),delete e[t]}}return e}const Tc=[{key:"baseWeight",type:"float",default:1,category:"param"},{key:"baseColor",type:"color",default:[.8,.8,.8],category:"param"},{key:"baseDiffuseRoughness",type:"float",default:0,category:"param"},{key:"baseMetalness",type:"float",default:0,category:"param"},{key:"specularWeight",type:"float",default:1,category:"param"},{key:"specularColor",type:"color",default:[1,1,1],category:"param"},{key:"specularRoughness",type:"float",default:.3,category:"param"},{key:"specularIor",type:"float",default:1.5,category:"param"},{key:"specularAnisotropy",type:"float",default:0,category:"param"},{key:"transmissionWeight",type:"float",default:0,category:"param"},{key:"transmissionColor",type:"color",default:[1,1,1],category:"param"},{key:"transmissionDepth",type:"float",default:0,category:"param"},{key:"transmissionScatter",type:"color",default:[0,0,0],category:"param"},{key:"transmissionScatterAnisotropy",type:"float",default:0,category:"param"},{key:"transmissionDispersionScale",type:"float",default:0,category:"param"},{key:"transmissionDispersionAbbeNumber",type:"float",default:20,category:"param"},{key:"subsurfaceWeight",type:"float",default:0,category:"param"},{key:"subsurfaceColor",type:"color",default:[.8,.8,.8],category:"param"},{key:"subsurfaceRadius",type:"float",default:1,category:"param"},{key:"subsurfaceRadiusScale",type:"color",default:[1,.5,.25],category:"param"},{key:"subsurfaceAnisotropy",type:"float",default:0,category:"param"},{key:"fuzzWeight",type:"float",default:0,category:"param"},{key:"fuzzColor",type:"color",default:[1,1,1],category:"param"},{key:"fuzzRoughness",type:"float",default:.5,category:"param"},{key:"coatWeight",type:"float",default:0,category:"param"},{key:"coatColor",type:"color",default:[1,1,1],category:"param"},{key:"coatRoughness",type:"float",default:0,category:"param"},{key:"coatAnisotropy",type:"float",default:0,category:"param"},{key:"coatIor",type:"float",default:1.6,category:"param"},{key:"coatDarkening",type:"float",default:1,category:"param"},{key:"thinFilmWeight",type:"float",default:0,category:"param"},{key:"thinFilmThickness",type:"float",default:.5,category:"param"},{key:"thinFilmIor",type:"float",default:1.4,category:"param"},{key:"emissionColor",type:"color",default:[1,1,1],category:"param"},{key:"emissionLuminance",type:"float",default:0,category:"param"},{key:"opacity",type:"float",default:1,category:"param"},{key:"thinWalled",type:"bool",default:!1,category:"param"},{key:"doubleSided",type:"bool",default:!1,category:"param"},{key:"map",type:"texture",default:void 0,category:"texture"},{key:"alphaMap",type:"texture",default:void 0,category:"texture"},{key:"alphaMode",type:"enum",default:"auto",category:"param"},{key:"alphaCutoff",type:"float",default:0,category:"param"},{key:"emissiveMap",type:"texture",default:void 0,category:"texture"},{key:"normalMap",type:"texture",default:void 0,category:"texture"},{key:"normalScale",type:"vec2",default:[1,1],category:"param"},{key:"metallicRoughnessMap",type:"texture",default:void 0,category:"texture"},{key:"roughnessMap",type:"texture",default:void 0,category:"texture"},{key:"metalnessMap",type:"texture",default:void 0,category:"texture"},{key:"transmissionMap",type:"texture",default:void 0,category:"texture"},{key:"thinFilmMap",type:"texture",default:void 0,category:"texture"},{key:"shadowCatcher",type:"bool",default:!1,category:"param"},{key:"unlit",type:"bool",default:!1,category:"param"},{key:"bevelSize",type:"float",default:0,category:"param"},{key:"mapAlphaUsage",type:"enum",default:"opaque",category:"param"},{key:"uvProjection",type:"enum",default:"none",category:"param"},{key:"uvProjectionScale",type:"vec2",default:[1,1],category:"param"},{key:"displacementUvProjection",type:"enum",default:"none",category:"geometry"},{key:"displacementUvProjectionScale",type:"float",default:1,category:"geometry"},{key:"displacementMap",type:"texture",default:void 0,category:"texture"},{key:"displacementScale",type:"float",default:.1,category:"geometry"},{key:"displacementStepSize",type:"float",default:0,category:"geometry"},{key:"thinFilmThicknessMinimum",type:"float",default:0,category:"param"},{key:"thinFilmMapChannel",type:"enum",default:"r",category:"param"},{key:"coatWeightMap",type:"texture",default:void 0,category:"texture"},{key:"coatRoughnessMap",type:"texture",default:void 0,category:"texture"},{key:"fuzzColorMap",type:"texture",default:void 0,category:"texture"},{key:"fuzzRoughnessMap",type:"texture",default:void 0,category:"texture"},{key:"specularWeightMap",type:"texture",default:void 0,category:"texture"},{key:"specularColorMap",type:"texture",default:void 0,category:"texture"},{key:"anisotropyMap",type:"texture",default:void 0,category:"texture"},{key:"specularAnisotropyRotation",type:"float",default:0,category:"param"},{key:"coatAnisotropyRotation",type:"float",default:0,category:"param"},{key:"specularAnisotropyModel",type:"enum",default:"openpbr",category:"param"},{key:"coatNormalMap",type:"texture",default:void 0,category:"texture"},{key:"coatNormalScale",type:"vec2",default:[1,1],category:"param"},{key:"displacementBias",type:"float",default:0,category:"geometry"}],Ao=["baseWeight","baseColor","baseDiffuseRoughness","baseMetalness","specularWeight","specularColor","specularRoughness","specularIor","specularAnisotropy","transmissionWeight","transmissionColor","transmissionDepth","transmissionScatter","transmissionScatterAnisotropy","transmissionDispersionScale","transmissionDispersionAbbeNumber","subsurfaceWeight","subsurfaceColor","subsurfaceRadius","subsurfaceRadiusScale","subsurfaceAnisotropy","fuzzWeight","fuzzColor","fuzzRoughness","coatWeight","coatColor","coatRoughness","coatAnisotropy","coatIor","coatDarkening","thinFilmWeight","thinFilmThickness","thinFilmIor","emissionColor","emissionLuminance","opacity","thinWalled","doubleSided","map","alphaMap","alphaMode","alphaCutoff","emissiveMap","normalMap","normalScale","metallicRoughnessMap","roughnessMap","metalnessMap","transmissionMap","thinFilmMap","shadowCatcher","unlit","bevelSize","mapAlphaUsage","uvProjection","uvProjectionScale","displacementUvProjection","displacementUvProjectionScale","displacementMap","displacementScale","displacementStepSize","thinFilmThicknessMinimum","thinFilmMapChannel","coatWeightMap","coatRoughnessMap","fuzzColorMap","fuzzRoughnessMap","specularWeightMap","specularColorMap","anisotropyMap","specularAnisotropyRotation","coatAnisotropyRotation","specularAnisotropyModel","coatNormalMap","coatNormalScale","displacementBias"],Cc=["map","alphaMap","emissiveMap","normalMap","metallicRoughnessMap","roughnessMap","metalnessMap","transmissionMap","thinFilmMap","displacementMap","coatWeightMap","coatRoughnessMap","fuzzColorMap","fuzzRoughnessMap","specularWeightMap","specularColorMap","anisotropyMap","coatNormalMap"],sh=["displacementUvProjection","displacementUvProjectionScale","displacementScale","displacementStepSize","displacementBias"],oh=["baseWeight","baseColor","baseDiffuseRoughness","baseMetalness","specularWeight","specularColor","specularRoughness","specularIor","specularAnisotropy","transmissionWeight","transmissionColor","transmissionDepth","transmissionScatter","transmissionScatterAnisotropy","transmissionDispersionScale","transmissionDispersionAbbeNumber","subsurfaceWeight","subsurfaceColor","subsurfaceRadius","subsurfaceRadiusScale","subsurfaceAnisotropy","fuzzWeight","fuzzColor","fuzzRoughness","coatWeight","coatColor","coatRoughness","coatAnisotropy","coatIor","coatDarkening","thinFilmWeight","thinFilmThickness","thinFilmIor","emissionColor","emissionLuminance","opacity","thinWalled","doubleSided","alphaMode","alphaCutoff","normalScale","shadowCatcher","unlit","bevelSize","mapAlphaUsage","uvProjection","uvProjectionScale","thinFilmThicknessMinimum","thinFilmMapChannel","specularAnisotropyRotation","coatAnisotropyRotation","specularAnisotropyModel","coatNormalScale"],Rc=new Map;for(const i of Tc)Rc.set(i.key,i.default);function ee(i){const e=Rc.get(i);return Array.isArray(e)?e.slice():e}function lh(i,e){const t=Pc(e);t.thinFilmMapChannel!==void 0&&ps(t.thinFilmMapChannel),t.specularAnisotropyModel!==void 0&&ds(t.specularAnisotropyModel),t.baseWeight!==void 0&&(i.baseWeight=t.baseWeight),t.baseColor!==void 0&&(i.baseColor=t.baseColor),t.baseDiffuseRoughness!==void 0&&(i.baseDiffuseRoughness=t.baseDiffuseRoughness),t.baseMetalness!==void 0&&(i.baseMetalness=t.baseMetalness),t.specularWeight!==void 0&&(i.specularWeight=t.specularWeight),t.specularColor!==void 0&&(i.specularColor=t.specularColor),t.specularRoughness!==void 0&&(i.specularRoughness=t.specularRoughness),t.specularIor!==void 0&&(i.specularIor=t.specularIor),t.specularAnisotropy!==void 0&&(i.specularAnisotropy=t.specularAnisotropy),t.transmissionWeight!==void 0&&(i.transmissionWeight=t.transmissionWeight),t.transmissionColor!==void 0&&(i.transmissionColor=t.transmissionColor),t.transmissionDepth!==void 0&&(i.transmissionDepth=t.transmissionDepth),t.transmissionScatter!==void 0&&(i.transmissionScatter=t.transmissionScatter),t.transmissionScatterAnisotropy!==void 0&&(i.transmissionScatterAnisotropy=t.transmissionScatterAnisotropy),t.transmissionDispersionScale!==void 0&&(i.transmissionDispersionScale=t.transmissionDispersionScale),t.transmissionDispersionAbbeNumber!==void 0&&(i.transmissionDispersionAbbeNumber=t.transmissionDispersionAbbeNumber),t.subsurfaceWeight!==void 0&&(i.subsurfaceWeight=t.subsurfaceWeight),t.subsurfaceColor!==void 0&&(i.subsurfaceColor=t.subsurfaceColor),t.subsurfaceRadius!==void 0&&(i.subsurfaceRadius=t.subsurfaceRadius),t.subsurfaceRadiusScale!==void 0&&(i.subsurfaceRadiusScale=t.subsurfaceRadiusScale),t.subsurfaceAnisotropy!==void 0&&(i.subsurfaceAnisotropy=t.subsurfaceAnisotropy),t.fuzzWeight!==void 0&&(i.fuzzWeight=t.fuzzWeight),t.fuzzColor!==void 0&&(i.fuzzColor=t.fuzzColor),t.fuzzRoughness!==void 0&&(i.fuzzRoughness=t.fuzzRoughness),t.coatWeight!==void 0&&(i.coatWeight=t.coatWeight),t.coatColor!==void 0&&(i.coatColor=t.coatColor),t.coatRoughness!==void 0&&(i.coatRoughness=t.coatRoughness),t.coatAnisotropy!==void 0&&(i.coatAnisotropy=t.coatAnisotropy),t.coatIor!==void 0&&(i.coatIor=t.coatIor),t.coatDarkening!==void 0&&(i.coatDarkening=t.coatDarkening),t.thinFilmWeight!==void 0&&(i.thinFilmWeight=t.thinFilmWeight),t.thinFilmThickness!==void 0&&(i.thinFilmThickness=t.thinFilmThickness),t.thinFilmIor!==void 0&&(i.thinFilmIor=t.thinFilmIor),t.emissionColor!==void 0&&(i.emissionColor=t.emissionColor),t.emissionLuminance!==void 0&&(i.emissionLuminance=t.emissionLuminance),t.opacity!==void 0&&(i.opacity=t.opacity),t.thinWalled!==void 0&&(i.thinWalled=t.thinWalled),t.doubleSided!==void 0&&(i.doubleSided=t.doubleSided),t.map!==void 0&&(i.map=t.map),t.alphaMap!==void 0&&(i.alphaMap=t.alphaMap),t.alphaMode!==void 0&&(i.alphaMode=t.alphaMode),t.alphaCutoff!==void 0&&(i.alphaCutoff=t.alphaCutoff),t.emissiveMap!==void 0&&(i.emissiveMap=t.emissiveMap),t.normalMap!==void 0&&(i.normalMap=t.normalMap),t.normalScale!==void 0&&(i.normalScale=t.normalScale),t.metallicRoughnessMap!==void 0&&(i.metallicRoughnessMap=t.metallicRoughnessMap),t.roughnessMap!==void 0&&(i.roughnessMap=t.roughnessMap),t.metalnessMap!==void 0&&(i.metalnessMap=t.metalnessMap),t.transmissionMap!==void 0&&(i.transmissionMap=t.transmissionMap),t.thinFilmMap!==void 0&&(i.thinFilmMap=t.thinFilmMap),t.shadowCatcher!==void 0&&(i.shadowCatcher=t.shadowCatcher),t.unlit!==void 0&&(i.unlit=t.unlit),t.bevelSize!==void 0&&(i.bevelSize=t.bevelSize),t.mapAlphaUsage!==void 0&&(i.mapAlphaUsage=t.mapAlphaUsage),t.uvProjection!==void 0&&(i.uvProjection=t.uvProjection),t.uvProjectionScale!==void 0&&(i.uvProjectionScale=t.uvProjectionScale),t.displacementUvProjection!==void 0&&(i.displacementUvProjection=t.displacementUvProjection),t.displacementUvProjectionScale!==void 0&&(i.displacementUvProjectionScale=t.displacementUvProjectionScale),t.displacementMap!==void 0&&(i.displacementMap=t.displacementMap),t.displacementScale!==void 0&&(i.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(i.displacementBias=t.displacementBias),t.displacementStepSize!==void 0&&(i.displacementStepSize=t.displacementStepSize),t.thinFilmThicknessMinimum!==void 0&&(i.thinFilmThicknessMinimum=t.thinFilmThicknessMinimum),t.thinFilmMapChannel!==void 0&&(i.thinFilmMapChannel=t.thinFilmMapChannel),t.coatWeightMap!==void 0&&(i.coatWeightMap=t.coatWeightMap),t.coatRoughnessMap!==void 0&&(i.coatRoughnessMap=t.coatRoughnessMap),t.fuzzColorMap!==void 0&&(i.fuzzColorMap=t.fuzzColorMap),t.fuzzRoughnessMap!==void 0&&(i.fuzzRoughnessMap=t.fuzzRoughnessMap),t.specularWeightMap!==void 0&&(i.specularWeightMap=t.specularWeightMap),t.specularColorMap!==void 0&&(i.specularColorMap=t.specularColorMap),t.anisotropyMap!==void 0&&(i.anisotropyMap=t.anisotropyMap),t.specularAnisotropyRotation!==void 0&&(i.specularAnisotropyRotation=t.specularAnisotropyRotation),t.coatAnisotropyRotation!==void 0&&(i.coatAnisotropyRotation=t.coatAnisotropyRotation),t.specularAnisotropyModel!==void 0&&(i.specularAnisotropyModel=t.specularAnisotropyModel),t.coatNormalMap!==void 0&&(i.coatNormalMap=t.coatNormalMap),t.coatNormalScale!==void 0&&(i.coatNormalScale=t.coatNormalScale)}let Ic=1;const Qr=new WeakMap;function j_(){Ic=1}function ae(i){return i==null?"$":String(i)}function Yt(i){return i==null?"$":[i[0],i[1],i[2]].join("_")}function en(i){if(i==null)return"$";if(i instanceof Float32Array){const e=[];for(let t=0;t<i.length;t++)e.push(i[t]);return e.join("_")}return[i[0],i[1]].join("_")}function Qe(i){return i?(Qr.has(i)||Qr.set(i,Ic++),`${Qr.get(i)}@${i.version}`):"$"}function Ar(i){return[ae(i.baseWeight),Yt(i.baseColor),ae(i.baseDiffuseRoughness),ae(i.baseMetalness),ae(i.specularWeight),Yt(i.specularColor),ae(i.specularRoughness),ae(i.specularIor),ae(i.specularAnisotropy),ae(i.transmissionWeight),Yt(i.transmissionColor),ae(i.transmissionDepth),Yt(i.transmissionScatter),ae(i.transmissionScatterAnisotropy),ae(i.transmissionDispersionScale),ae(i.transmissionDispersionAbbeNumber),ae(i.subsurfaceWeight),Yt(i.subsurfaceColor),ae(i.subsurfaceRadius),Yt(i.subsurfaceRadiusScale),ae(i.subsurfaceAnisotropy),ae(i.fuzzWeight),Yt(i.fuzzColor),ae(i.fuzzRoughness),ae(i.coatWeight),Yt(i.coatColor),ae(i.coatRoughness),ae(i.coatAnisotropy),ae(i.coatIor),ae(i.coatDarkening),ae(i.thinFilmWeight),ae(i.thinFilmThickness),ae(i.thinFilmIor),Yt(i.emissionColor),ae(i.emissionLuminance),ae(i.opacity),ae(i.thinWalled),ae(i.doubleSided),Qe(i.map),Qe(i.alphaMap),ae(i.alphaMode),ae(i.alphaCutoff),Qe(i.emissiveMap),Qe(i.normalMap),en(i.normalScale),Qe(i.metallicRoughnessMap),Qe(i.roughnessMap),Qe(i.metalnessMap),Qe(i.transmissionMap),Qe(i.thinFilmMap),ae(i.shadowCatcher),ae(i.unlit),ae(i.bevelSize),ae(i.mapAlphaUsage),ae(i.uvProjection),en(i.uvProjectionScale),ae(i.displacementUvProjection),ae(i.displacementUvProjectionScale),Qe(i.displacementMap),ae(i.displacementScale),ae(i.displacementStepSize),ae(i.thinFilmThicknessMinimum),ae(i.thinFilmMapChannel),Qe(i.coatWeightMap),Qe(i.coatRoughnessMap),Qe(i.fuzzColorMap),Qe(i.fuzzRoughnessMap),Qe(i.specularWeightMap),Qe(i.specularColorMap),Qe(i.anisotropyMap),ae(i.specularAnisotropyRotation),ae(i.coatAnisotropyRotation),ae(i.specularAnisotropyModel),Qe(i.coatNormalMap),en(i.coatNormalScale),ae(i.displacementBias)].join("_")}const Gi={opaque:0,alpha:2,transmission:3},Jt={none:0,spherical:1,cylindrical:2,triplanar:3},Fi={opaque:0,mask:1,blend:2},tn=new WeakMap;class Bc{get aovId(){return tn.get(this)}set aovId(e){tn.set(this,Ni(e))}constructor(e={}){tn.set(this,yc()),lh(this,e),e.aovId!==void 0&&(this.aovId=Ni(e.aovId))}baseWeight=ee("baseWeight");baseColor=ee("baseColor");baseDiffuseRoughness=ee("baseDiffuseRoughness");baseMetalness=ee("baseMetalness");specularWeight=ee("specularWeight");specularColor=ee("specularColor");specularRoughness=ee("specularRoughness");specularIor=ee("specularIor");specularAnisotropy=ee("specularAnisotropy");transmissionWeight=ee("transmissionWeight");transmissionColor=ee("transmissionColor");transmissionDepth=ee("transmissionDepth");transmissionScatter=ee("transmissionScatter");transmissionScatterAnisotropy=ee("transmissionScatterAnisotropy");transmissionDispersionScale=ee("transmissionDispersionScale");transmissionDispersionAbbeNumber=ee("transmissionDispersionAbbeNumber");subsurfaceWeight=ee("subsurfaceWeight");subsurfaceColor=ee("subsurfaceColor");subsurfaceRadius=ee("subsurfaceRadius");subsurfaceRadiusScale=ee("subsurfaceRadiusScale");subsurfaceAnisotropy=ee("subsurfaceAnisotropy");fuzzWeight=ee("fuzzWeight");fuzzColor=ee("fuzzColor");fuzzRoughness=ee("fuzzRoughness");coatWeight=ee("coatWeight");coatColor=ee("coatColor");coatRoughness=ee("coatRoughness");coatAnisotropy=ee("coatAnisotropy");coatIor=ee("coatIor");coatDarkening=ee("coatDarkening");thinFilmWeight=ee("thinFilmWeight");thinFilmThickness=ee("thinFilmThickness");thinFilmIor=ee("thinFilmIor");thinFilmThicknessMinimum=ee("thinFilmThicknessMinimum");thinFilmMapChannel=ee("thinFilmMapChannel");emissionColor=ee("emissionColor");emissionLuminance=ee("emissionLuminance");opacity=ee("opacity");thinWalled=ee("thinWalled");doubleSided=ee("doubleSided");map;alphaMap;alphaMode=ee("alphaMode");alphaCutoff=ee("alphaCutoff");emissiveMap;normalMap;normalScale=ee("normalScale");metallicRoughnessMap;roughnessMap;metalnessMap;transmissionMap;thinFilmMap;coatWeightMap;coatRoughnessMap;fuzzColorMap;fuzzRoughnessMap;specularWeightMap;specularColorMap;specularAnisotropyModel="openpbr";anisotropyMap;coatNormalMap;coatNormalScale=ee("coatNormalScale");specularAnisotropyRotation=0;coatAnisotropyRotation=0;get specularRoughnessAnisotropy(){return this.specularAnisotropy}set specularRoughnessAnisotropy(e){this.specularAnisotropy=e}get coatRoughnessAnisotropy(){return this.coatAnisotropy}set coatRoughnessAnisotropy(e){this.coatAnisotropy=e}get subsurfaceScatterAnisotropy(){return this.subsurfaceAnisotropy}set subsurfaceScatterAnisotropy(e){this.subsurfaceAnisotropy=e}get geometryOpacity(){return this.opacity}set geometryOpacity(e){this.opacity=e}get geometryThinWalled(){return this.thinWalled}set geometryThinWalled(e){this.thinWalled=e}shadowCatcher=ee("shadowCatcher");unlit=ee("unlit");bevelSize=ee("bevelSize");mapAlphaUsage=ee("mapAlphaUsage");uvProjection=ee("uvProjection");uvProjectionScale=ee("uvProjectionScale");displacementMap;displacementUvProjection=ee("displacementUvProjection");displacementUvProjectionScale=ee("displacementUvProjectionScale");displacementScale=ee("displacementScale");displacementBias=ee("displacementBias");displacementStepSize=ee("displacementStepSize")}function ha(i){return i.alphaMode!=="auto"?i.alphaMode:i.alphaCutoff>0?"mask":i.opacity<1||i.mapAlphaUsage==="alpha"||i.alphaMap?"blend":"opaque"}const Eo=new WeakMap;let ch=0;function Po(i){const e=i.graph,t=Ar(i);if(!e)return t;let a=Eo.get(i);return a===void 0&&(a=++ch,Eo.set(i,a)),`${t}_graph${a}@${e.revision}`}const an=new WeakMap;class Ca extends Bc{constructor(e={}){super(e),this.graph=e.graph}get graph(){return an.get(this)}set graph(e){e?an.set(this,e):an.delete(this)}}function Ra(i){return!!i&&i.type==="ProceduralSky"}const uh=40,fh=15,hh=50;function H_(i){const e=rn(uh),t=n=>{const s=rn(15*(n-12));return Math.atan2(Math.sin(s),Math.cos(s)*Math.sin(e))+Math.PI},a=rn(15*(i-12));return{elevation:Math.asin(Math.cos(e)*Math.cos(a))*180/Math.PI,azimuth:hh+(t(i)-t(fh))*180/Math.PI}}function rn(i){return i*Math.PI/180}function dh(i){if(!Number.isInteger(i.udim)||i.udim<1001||i.udim>1100)throw new RangeError("UDIM tile numbers must be integers from 1001 through 1100.");const{width:e,height:t,data:a}=i.image;if(!Number.isSafeInteger(e)||!Number.isSafeInteger(t)||e<1||t<1)throw new RangeError("UDIM tiles require positive integer dimensions.");if(a.length!==e*t*4)throw new RangeError("UDIM tiles require RGBA pixel data.")}function To(i){if(!i.length)throw new RangeError("UdimTexture requires at least one tile.");if(i.forEach(dh),new Set(i.map(o=>o.udim)).size!==i.length)throw new RangeError("UDIM tile numbers must be unique.");const e=Math.max(...i.map(o=>o.image.width)),t=Math.max(...i.map(o=>o.image.height)),a=i.some(o=>o.image.data instanceof Float32Array||o.image.data instanceof Int32Array),r=e*10,n=t*10,s=a?new Float32Array(r*n*4):new Uint8Array(r*n*4);for(const o of i){const l=o.udim-1001,c=l%10,u=Math.floor(l/10),f=o.image,h=f.data instanceof Uint8Array||f.data instanceof Uint8ClampedArray;for(let d=0;d<t;d++){const p=Math.min(f.height-1,Math.floor((d+.5)*f.height/t));for(let g=0;g<e;g++){const m=Math.min(f.width-1,Math.floor((g+.5)*f.width/e)),_=(p*f.width+m)*4,v=((u*t+d)*r+c*e+g)*4;for(let y=0;y<4;y++)s[v+y]=h&&a?f.data[_+y]/255:f.data[_+y]}}}return{data:s,width:r,height:n}}class ph extends ht{udim=!0;tiles;constructor(e){super(To(e)),this.tiles=e.slice()}markUpdated(){return this.image=To(this.tiles),super.markUpdated()}}function $n(i){return i instanceof ph}class mh{type="AmbientLight";color=[1,1,1];intensity=1;constructor(e={}){this.color=e.color??[1,1,1],this.intensity=e.intensity??1}}class gh extends Ti{type="DirectionalLight";color=[1,1,1];intensity=1;constructor(e={}){super(),this.color=e.color??[1,1,1],this.intensity=e.intensity??1}}class vh extends Ti{type="RectLight";size=[1,1];color=[1,1,1];intensity=1;texture=void 0;spread=1;constructor(e={}){super(),this.size=e.size??[1,1],this.color=e.color??[1,1,1],this.intensity=e.intensity??1,this.texture=e.texture??void 0,this.spread=e.spread??1}}class _h extends vh{constructor(e={}){super(e)}}class yh extends Ti{type="SphereLight";color=[1,1,1];intensity=1;radius=1;constructor(e={}){super(),this.color=e.color??[1,1,1],this.intensity=e.intensity??1,this.radius=e.radius??1}}class bh extends Ti{type="SpotLight";color=[1,1,1];intensity=1;radius=.01;innerAngle=30;outerAngle=45;iesProfile=void 0;constructor(e={}){super(),this.color=e.color??[1,1,1],this.intensity=e.intensity??1,this.radius=e.radius??.01,this.innerAngle=e.innerAngle??30,this.outerAngle=e.outerAngle??45,this.iesProfile=e.iesProfile??void 0}}class xh extends Ti{type="EnvironmentLight";map;intensity=1;constructor(e){super(),this.map=e.map,this.intensity=e.intensity??1}}class Sh extends xh{constructor(e){super(e)}}const gi=128;function Co(i,e){if(e.length===1||i<=e[0])return 0;const t=e.length-1;if(i>=e[t])return t;for(let a=1;a<=t;a++)if(i<=e[a])return a-1+(i-e[a-1])/(e[a]-e[a-1]);return t}function Ri(i,e,t){return i+(e-i)*t}class Mh{name;verticalAngles;horizontalAngles;candelaValues;peakCandela;data;type="IESProfile";size=gi;constructor(e,t,a,r,n,s){this.name=e,this.verticalAngles=t,this.horizontalAngles=a,this.candelaValues=r,this.peakCandela=n,this.data=s}evaluateAngles(e,t){if(e>this.verticalAngles[this.verticalAngles.length-1])return 0;let a=t;const r=this.horizontalAngles[this.horizontalAngles.length-1];r<=180?(a=Math.abs(a),r===90&&a>90&&(a=180-a)):a<0&&(a+=360);const n=Co(e,this.verticalAngles),s=Co(a,this.horizontalAngles),o=Math.floor(n),l=Math.ceil(n),c=Math.floor(s),u=Math.ceil(s),f=n-o,h=s-c,d=this.verticalAngles.length,p=this.candelaValues[c*d+o],g=this.candelaValues[c*d+l],m=this.candelaValues[u*d+o],_=this.candelaValues[u*d+l];return Ri(Ri(p,g,f),Ri(m,_,f),h)/this.peakCandela}sampleBaked(e,t,a=0){const r=e/Math.PI,n=(t-a)/(2*Math.PI)+.5,s=r*gi-.5,o=n*gi-.5,l=Math.floor(s),c=Math.floor(o),u=s-l,f=o-c,h=p=>(p%gi+gi)%gi,d=(p,g)=>this.data[h(g)*gi+h(p)];return Ri(Ri(d(l,c),d(l+1,c),u),Ri(d(l,c+1),d(l+1,c+1),u),f)}}const Va=32,V_=1024,Wt=Va,na=1056,da=1088,ri=1089,ki=2113,sa=2145,nr=2177;function q_(i,e){const t=new Float32Array(Wt*nr);let a=0,r=0;const n=new Uint8Array(Wt);let s=0;for(let o=0;o<nr;o++){if(o===da||o>=ki&&o<sa)continue;const l=s++*(Wt+4);a=a+(i.charCodeAt(l)|i.charCodeAt(l+1)<<8)&65535,r=r+(i.charCodeAt(l+2)|i.charCodeAt(l+3)<<8)&65535;for(let c=0;c<Wt;c++){const u=n[c]+i.charCodeAt(l+4+c)&255;n[c]=u,t[o*Wt+c]=(a+(r-a)*u/255)/65535}}for(let o=0;o<1056;o++){const l=(e.charCodeAt(o*2)|e.charCodeAt(o*2+1)<<8)/65535,c=o<32?da*32+o:ki*32+o-32;t[c]=l}for(let o=0;o<Va;o++){const l=(na+o)*Wt,c=1/(Va-1);let u=0;for(let f=0;f<Va-1;f++){const h=t[l+f],d=t[l+f+1];u+=c*(f*c*(h+d)+c*(h+2*d)/3)}t[da*Wt+o]=u}return t}let Gn,Ro;function wh(){return Ro??=Ot(()=>import("./openPbrEnergyLut--b9O_6vA.js"),__vite__mapDeps([0,1]),import.meta.url).then(i=>{Gn=i.getOpenPbrEnergyLutData()}).catch(i=>{throw Ro=void 0,new Error(`OpenPBR energy table loading failed: ${i instanceof Error?i.message:String(i)}`,{cause:i})})}function Ah(){if(!Gn)throw new Error("OpenPBR energy table is not initialized.");return Gn}const Eh=new WeakSet;function ms(i){const e=new Set(i.filter(t=>Eh.has(t)).map(t=>t.image));return t=>e.has(t.image)?t.image:t}const Ma=["map","alphaMap","normalMap","emissiveMap","metallicRoughnessMap","roughnessMap","metalnessMap","transmissionMap","thinFilmMap","displacementMap","coatWeightMap","coatRoughnessMap","fuzzColorMap","fuzzRoughnessMap","specularWeightMap","specularColorMap","anisotropyMap","coatNormalMap"];function V(i,e,t,a=!1){return{name:i,source:e,type:t,reserved:a}}const Er=[{name:"COLOR",fields:[V("color","color","vec3f"),V("matType","type","f32")]},{name:"ROUGHNESS_NORMAL",fields:[V("roughness","roughness","f32"),V("normalMapIndex","normalMapIndex","f32"),V("normalMapScale","normalScale","vec2f")]},{name:"METALLIC_MAPS",fields:[V("metallic","metallic","f32"),V("anisotropy","anisotropy","f32"),V("diffuseMapIndex","diffuseMapIndex","f32"),V("mrtMapIndex","metallicRoughnessMapIndex","f32")]},{name:"EMISSION",fields:[V("emission","emission","vec3f"),V("emissiveMapIndex","emissiveMapIndex","f32")]},{name:"IOR_TRANSMISSION",fields:[V("ior","ior","f32"),V("transmission","transmission","f32"),V("mediumType","mediumType","f32",!0),V("thin","thin","f32")]},{name:"MISC",fields:[V("bevel","bevelSize","f32"),V("dispersion","dispersion","f32"),V("thinFilmThickness","thinFilmThickness","f32"),V("mapAlphaUsage","mapAlphaUsage","f32")]},{name:"LAYER_MAPS",fields:[V("coatWeightMapIndex","coatWeightMapIndex","f32"),V("coatRoughnessMapIndex","coatRoughnessMapIndex","f32"),V("coatNormalMapIndex","coatNormalMapIndex","f32"),V("fuzzColorMapIndex","fuzzColorMapIndex","f32")]},{name:"UV",fields:[V("uvProjection","uvProjection","f32"),V("displacementMapIndex","displacementMapIndex","f32"),V("uvScale","uvScale","vec2f")]},{name:"DISPLACEMENT",fields:[V("displacementStepSize","displacementStepSize","f32"),V("displacementBias","displacementBias","f32"),V("displacementUvProjection","displacementUvProjection","f32"),V("displacementUvProjectionScale","displacementUvProjectionScale","f32")]},{name:"ALPHA_FILM",fields:[V("alpha","alpha","f32"),V("thinFilmMapIndex","thinFilmMapIndex","f32"),V("thinFilmIor","thinFilmIor","f32"),V("transmissionMapIndex","transmissionMapIndex","f32")]},{name:"BASE_CONTROLS",fields:[V("baseWeight","baseWeight","f32"),V("baseDiffuseRoughness","baseDiffuseRoughness","f32"),V("specularWeight","specularWeight","f32"),V("subsurfaceWeight","subsurfaceWeight","f32")]},{name:"SPECULAR_FUZZ",fields:[V("specularColor","specularColor","vec3f"),V("fuzzWeight","fuzzWeight","f32")]},{name:"TRANSMISSION_COLOR",fields:[V("transmissionColor","transmissionColor","vec3f"),V("transmissionDepth","transmissionDepth","f32")]},{name:"TRANSMISSION_SCATTER",fields:[V("transmissionScatter","transmissionScatter","vec3f"),V("transmissionScatterAnisotropy","transmissionScatterAnisotropy","f32")]},{name:"SUBSURFACE",fields:[V("subsurfaceColor","subsurfaceColor","vec3f"),V("subsurfaceRadius","subsurfaceRadius","f32")]},{name:"FUZZ",fields:[V("fuzzColor","fuzzColor","vec3f"),V("fuzzRoughness","fuzzRoughness","f32")]},{name:"COAT",fields:[V("coatColor","coatColor","vec3f"),V("coatWeight","coatWeight","f32")]},{name:"COAT_CONTROLS",fields:[V("coatRoughness","coatRoughness","f32"),V("coatAnisotropy","coatAnisotropy","f32"),V("coatIor","coatIor","f32"),V("coatDarkening","coatDarkening","f32")]},{name:"FILM_DISPERSION",fields:[V("thinFilmWeight","thinFilmWeight","f32"),V("dispersionAbbeNumber","dispersionAbbeNumber","f32"),V("subsurfaceScatterAnisotropy","subsurfaceScatterAnisotropy","f32"),V("fuzzRoughnessMapIndex","fuzzRoughnessMapIndex","f32")]},{name:"SUBSURFACE_RADIUS",fields:[V("subsurfaceRadiusScale","subsurfaceRadiusScale","vec3f"),V("specularWeightMapIndex","specularWeightMapIndex","f32")]},{name:"MEDIUM_EXTINCTION",fields:[V("mediumExtinction","mediumExtinction","vec3f"),V("mediumAnisotropy","mediumAnisotropy","f32")]},{name:"MEDIUM_SCATTERING",fields:[V("mediumScattering","mediumScattering","vec3f"),V("specularColorMapIndex","specularColorMapIndex","f32")]},{name:"STANDALONE_MAPS",fields:[V("roughnessMapIndex","roughnessMapIndex","f32"),V("metalnessMapIndex","metalnessMapIndex","f32"),V("alphaMapIndex","alphaMapIndex","f32"),V("alphaCutoff","alphaCutoff","f32")]},{name:"ALPHA",fields:[V("_padding1",null,"f32",!0),V("_padding2",null,"f32",!0),V("doubleSided","doubleSided","f32"),V("alphaMode","alphaMode","f32")]},{name:"DIRECTION_NORMAL",fields:[V("anisotropyMapIndex","anisotropyMapIndex","f32"),V("specularAnisotropyRotation","specularAnisotropyRotation","f32"),V("coatNormalScale","coatNormalScale","vec2f")]},{name:"FILM_TEXTURE",fields:[V("coatAnisotropyRotation","coatAnisotropyRotation","f32"),V("specularAnisotropyModel","specularAnisotropyModel","f32"),V("thinFilmThicknessMinimum","thinFilmThicknessMinimum","f32"),V("thinFilmMapChannel","thinFilmMapChannel","f32")]}],gs=Er.length,Lt=gs*4,Wn={f32:1,vec2f:2,vec3f:3};function Pr(){return Er.flatMap((i,e)=>{let t=0;return i.fields.map(a=>{const r=e*16+t*4;return t+=Wn[a.type],{name:a.name,source:a.source,type:a.type,reserved:a.reserved,row:e,component:r%16/4,offset:r}})})}function Ph(){let i=0;const e=Pr().map(t=>{const a=t.type==="vec3f"?16:Wn[t.type]*4,r=Math.ceil(i/a)*a;if(r!==t.offset)throw new Error(`Misaligned material field: ${t.name}`);return i=r+Wn[t.type]*4,`  ${t.name}: ${t.type},`});if(Math.ceil(i/16)*16!==gs*16)throw new Error("Invalid material buffer size");return`struct MaterialBuffer {
${e.join(`
`)}
};`}function Y_(){return[`const int MAT_DATA_SIZE = ${gs};`,...Er.map((i,e)=>`const int MAT_ROW_${i.name} = ${e};`)].join(`
`)}const Th=[{property:"map",index:"diffuseMapIndex",target:"baseColor/alpha/transmissionWeight",channel:"rgb/a",colorSpace:"srgb",operation:"custom",define:"NUM_DIFFUSE_MAPS",feature:"USE_DIFFUSE_MAPS",featureBit:2**1,sampling:"manual"},{property:"alphaMap",index:"alphaMapIndex",target:"alpha",channel:"g",colorSpace:"linear",operation:"multiply",define:"NUM_ALPHA_MAPS",feature:"USE_ALPHA_MAPS",featureBit:2**2,sampling:"multiply"},{property:"normalMap",index:"normalMapIndex",target:"normal",channel:"rgb",colorSpace:"linear",operation:"custom",define:"NUM_NORMAL_MAPS",feature:"USE_NORMAL_MAPS",featureBit:2**9,sampling:"manual"},{property:"emissiveMap",index:"emissiveMapIndex",target:"emission",channel:"rgb",colorSpace:"srgb",operation:"custom",define:"NUM_EMISSIVE_MAPS",feature:"USE_EMISSIVE_MAPS",featureBit:2**7,sampling:"manual"},{property:"metallicRoughnessMap",index:"metallicRoughnessMapIndex",target:"baseMetalness/specularRoughness",channel:"b/g",colorSpace:"linear",operation:"custom",define:"NUM_METALLIC_ROUGHNESS_MAPS",feature:"USE_METALLIC_ROUGHNESS_MAPS",featureBit:2**3,sampling:"manual"},{property:"roughnessMap",index:"roughnessMapIndex",target:"specularRoughness",channel:"g",colorSpace:"linear",operation:"multiply",define:"NUM_ROUGHNESS_MAPS",feature:"USE_ROUGHNESS_MAPS",featureBit:2**4,sampling:"multiply"},{property:"metalnessMap",index:"metalnessMapIndex",target:"baseMetalness",channel:"b",colorSpace:"linear",operation:"multiply",define:"NUM_METALNESS_MAPS",feature:"USE_METALNESS_MAPS",featureBit:2**5,sampling:"multiply"},{property:"transmissionMap",index:"transmissionMapIndex",target:"transmissionWeight",channel:"r",colorSpace:"linear",operation:"multiply",define:"NUM_TRANSMISSION_MAPS",feature:"USE_TRANSMISSION_MAPS",featureBit:2**6,sampling:"multiply"},{property:"thinFilmMap",index:"thinFilmMapIndex",target:"thinFilmThickness",channel:"per-material",colorSpace:"linear",operation:"custom",define:"NUM_THIN_FILM_MAPS",feature:"USE_THIN_FILM_MAPS",featureBit:2**8,sampling:"manual"},{property:"displacementMap",index:"displacementMapIndex",target:"displacement",channel:"r",colorSpace:"linear",operation:"custom",define:null,feature:null,featureBit:0,sampling:"manual"},{property:"coatWeightMap",index:"coatWeightMapIndex",target:"coatWeight",channel:"r",colorSpace:"linear",operation:"multiply",define:"NUM_COAT_WEIGHT_MAPS",feature:"USE_COAT_WEIGHT_MAPS",featureBit:2**15,sampling:"multiply"},{property:"coatRoughnessMap",index:"coatRoughnessMapIndex",target:"coatRoughness",channel:"g",colorSpace:"linear",operation:"multiply",define:"NUM_COAT_ROUGHNESS_MAPS",feature:"USE_COAT_ROUGHNESS_MAPS",featureBit:2**16,sampling:"multiply"},{property:"fuzzColorMap",index:"fuzzColorMapIndex",target:"fuzzColor",channel:"rgb",colorSpace:"srgb",operation:"multiply",define:"NUM_FUZZ_COLOR_MAPS",feature:"USE_FUZZ_COLOR_MAPS",featureBit:2**18,sampling:"multiply"},{property:"fuzzRoughnessMap",index:"fuzzRoughnessMapIndex",target:"fuzzRoughness",channel:"a",colorSpace:"linear",operation:"multiply",define:"NUM_FUZZ_ROUGHNESS_MAPS",feature:"USE_FUZZ_ROUGHNESS_MAPS",featureBit:2**19,sampling:"multiply"},{property:"specularWeightMap",index:"specularWeightMapIndex",target:"specularWeight",channel:"a",colorSpace:"linear",operation:"multiply",define:"NUM_SPECULAR_WEIGHT_MAPS",feature:"USE_SPECULAR_WEIGHT_MAPS",featureBit:2**20,sampling:"multiply"},{property:"specularColorMap",index:"specularColorMapIndex",target:"specularColor",channel:"rgb",colorSpace:"srgb",operation:"multiply",define:"NUM_SPECULAR_COLOR_MAPS",feature:"USE_SPECULAR_COLOR_MAPS",featureBit:2**21,sampling:"multiply"},{property:"anisotropyMap",index:"anisotropyMapIndex",target:"specularAnisotropy/direction",channel:"rg/b",colorSpace:"linear",operation:"custom",define:"NUM_ANISOTROPY_MAPS",feature:"USE_ANISOTROPY_MAPS",featureBit:2**22,sampling:"manual"},{property:"coatNormalMap",index:"coatNormalMapIndex",target:"coatNormal",channel:"rgb",colorSpace:"linear",operation:"custom",define:"NUM_COAT_NORMAL_MAPS",feature:"USE_COAT_NORMAL_MAPS",featureBit:2**17,sampling:"manual"}],Lc=Th,ci=Lc.map(i=>{const e=Pr().find(t=>t.source===i.index);if(!e)throw new Error(`Missing packed texture index: ${i.property}`);return{property:i.property,index:i.index,target:i.target,channel:i.channel,colorSpace:i.colorSpace,operation:i.operation,define:i.define,feature:i.feature,featureBit:i.featureBit,sampling:i.sampling,packed:{row:e.row,component:e.component,wgslField:e.name,glslRow:`MAT_ROW_${Er[e.row].name}`,glslComponent:"xyzw"[e.component]}}}),vs={},Oc=[];for(const i of Lc)i.feature&&(vs[i.feature]=i.featureBit),i.define&&Oc.push(i.define);function Ch(i){const e={};for(const t of ci)t.feature&&t.define&&(e[t.feature]=Number(i[t.define])>0);return e}function Ft(i,e){const t=ci.find(n=>n.property===i);if(!t||t.sampling!=="multiply")throw new Error(`Handwritten texture slot: ${i}`);const a=t.index,r=n=>t.colorSpace==="srgb"?`decodeMapColor(${a}, ${n})`:n;return e==="wgsl"?`
  if (${t.feature}) {
    let ${a} = i32(matData.${t.packed.wgslField});
    if (${a} >= 0) {
      (*ma).${t.target} *= ${r(`sampleMap(
        ${a}, getMapUvSet(${a}, uv, uv1)
      ).${t.channel}`)};
    }
  }
`:`
  #ifdef ${t.define}
    int ${a} = int(fetchMatData(i + ${t.packed.glslRow}).${t.packed.glslComponent});
    if (${a} >= 0) {
      mat.${t.target} *= ${r(`sampleMap(
        ${a}, getMapUvSet(${a}, uv, uv1)
      ).${t.channel}`)};
    }
  #endif
`}function Rh(i){const e=ci.find(t=>t.property==="thinFilmMap");return i==="wgsl"?`
  if (${e.feature}) {
    let thinFilmMapIndex = i32(matData.${e.packed.wgslField});
    if (thinFilmMapIndex >= 0) {
      let filmTexel = sampleMap(thinFilmMapIndex, getMapUvSet(thinFilmMapIndex, uv, uv1));
      // Preserve the legacy nm conversion followed by R multiplication exactly.
      if (matData.thinFilmThicknessMinimum == 0.0 && matData.thinFilmMapChannel == 0.0) {
        (*ma).thinFilmThickness *= filmTexel.r;
      } else {
        (*ma).thinFilmThickness = mix(matData.thinFilmThicknessMinimum,
          matData.thinFilmThickness, filmTexel[i32(matData.thinFilmMapChannel)]) * 1000.0;
      }
    }
  }
`:`
  #ifdef ${e.define}
    int thinFilmMapIndex = int(fetchMatData(i + ${e.packed.glslRow}).${e.packed.glslComponent});
    if (thinFilmMapIndex >= 0) {
      vec4 filmTexel = sampleMap(thinFilmMapIndex, getMapUvSet(thinFilmMapIndex, uv, uv1));
      vec4 filmTextureParams = fetchMatData(i + MAT_ROW_FILM_TEXTURE);
      if (filmTextureParams.z == 0.0 && filmTextureParams.w == 0.0) {
        mat.thinFilmThickness *= filmTexel.r;
      } else {
        mat.thinFilmThickness = mix(filmTextureParams.z, misc.b,
          filmTexel[int(filmTextureParams.w)]) * 1000.0;
      }
    }
  #endif
`}function Dc(i,e){const t={textures:[],indices:{}};for(const a of e)t.indices[a]=Ih(i,a,t.textures);return t}function Ih(i,e,t){const a=[];for(const r of i)if(!(r[e]&&r[e].image))a.push(-1);else{let s=t.indexOf(r[e]);s>=0?a.push(s):(a.push(t.length),t.push(r[e]))}return a}const Uc=3,zc=2;function oi(i){const e=[i.emissionColor[0]*i.emissionLuminance,i.emissionColor[1]*i.emissionLuminance,i.emissionColor[2]*i.emissionLuminance];if(i.unlit||i.shadowCatcher||i.coatWeight<=0||i.coatWeightMap)return e;const t=Math.min(i.coatWeight,1);return e[0]=e[0]*(1+t*(Math.sqrt(Math.max(i.coatColor[0],0))-1)),e[1]=e[1]*(1+t*(Math.sqrt(Math.max(i.coatColor[1],0))-1)),e[2]=e[2]*(1+t*(Math.sqrt(Math.max(i.coatColor[2],0))-1)),e}function kc(i){return!i.thinWalled&&(i.transmissionWeight>0&&i.transmissionDepth>0||i.subsurfaceWeight>0)}function nn(i,e){const t=Number(i);return Number.isFinite(t)?Math.min(1,Math.max(0,t)):e}function Ct(i,e=0){return[nn(i[0],e),nn(i[1],e),nn(i[2],e)]}function Gt(i,e){return e===0?i[0]:e===1?i[1]:i[2]}function sr(i,e){return[e(i[0],0),e(i[1],1),e(i[2],2)]}function Io(i){return[i(0),i(1),i(2)]}function Bh(){return{anisotropy:0,extinction:[0,0,0],scattering:[0,0,0]}}function Lh(i){const e=Math.min(1,Math.max(0,i.transmissionWeight)),t=Math.max(0,i.transmissionDepth);if(e<=0||t<=0||i.thinWalled)return;const a=Ct(i.transmissionColor,1),r=Ct(i.transmissionScatter),n=sr(a,o=>Math.max(0,-Math.log(Math.max(o,1e-6))/t)),s=sr(r,(o,l)=>Gt(n,l)*o);return{anisotropy:Math.min(.999,Math.max(-.999,i.transmissionScatterAnisotropy)),extinction:n,scattering:s}}function Oh(i){if(Math.min(1,Math.max(0,i.subsurfaceWeight))<=0||i.thinWalled)return;const t=Math.max(i.subsurfaceRadius,.001),a=Ct(i.subsurfaceRadiusScale,1),r=Ct(i.subsurfaceColor),n=Math.min(.999,Math.max(-.999,i.subsurfaceAnisotropy)),s=sr(a,l=>1/Math.max(t*l,.001)),o=sr(r,(l,c)=>{const u=4.09712+4.20863*l-Math.sqrt(9.59217+41.6808*l+17.7126*l*l),f=u*u,h=Math.min(1,Math.max(0,(1-f)/(1-n*f)));return Gt(s,c)*h});return{anisotropy:n,extinction:s,scattering:o}}function Dh(i,e,t){const a=e?Math.min(1,Math.max(0,i.transmissionWeight)):0,r=t?(1-a)*Math.min(1,Math.max(0,i.subsurfaceWeight)):0,n=a+r;if(n<=0)return;const s=a/n,o=r/n,l=Io(f=>{const h=e?Gt(e.extinction,f)-Gt(e.scattering,f):0,d=t?Gt(t.extinction,f)-Gt(t.scattering,f):0,p=h*s+d*o,g=((e?Gt(e.scattering,f):0)||0)*s+((t?Gt(t.scattering,f):0)||0)*o;return Math.max(0,p+g)}),c=Io(f=>((e?Gt(e.scattering,f):0)||0)*s+((t?Gt(t.scattering,f):0)||0)*o);return{anisotropy:(e?.anisotropy||0)*s+(t?.anisotropy||0)*o,extinction:l,scattering:c}}function Uh(i){return Dh(i,Lh(i),Oh(i))??Bh()}function Nc(i){const e=i.map(Uh);return{color:i.map(t=>[t.baseColor[0],t.baseColor[1],t.baseColor[2]]),roughness:i.map(t=>t.specularAnisotropyModel==="gltf"?So(t.specularRoughness,.3):t.specularRoughness),emission:i.map(oi),metallic:i.map(t=>t.baseMetalness),ior:i.map(t=>t.specularIor),dispersion:i.map(t=>t.transmissionDispersionScale),thin:i.map(t=>Number(t.thinWalled)),bevelSize:i.map(t=>t.bevelSize),transmission:i.map(t=>t.transmissionWeight),anisotropy:i.map(t=>t.specularAnisotropyModel==="gltf"?So(t.specularAnisotropy,0):t.specularAnisotropy),specularAnisotropyModel:i.map(t=>ds(t.specularAnisotropyModel)),thinFilmThickness:i.map(t=>Mo(t.thinFilmThickness,.5)),thinFilmThicknessMinimum:i.map(t=>Mo(t.thinFilmThicknessMinimum,0)),thinFilmMapChannel:i.map(t=>ps(t.thinFilmMapChannel)),thinFilmIor:i.map(t=>t.thinFilmIor),normalScale:i.map(t=>t.normalScale),mapAlphaUsage:i.map(t=>Gi[t.mapAlphaUsage]),type:i.map(t=>t.shadowCatcher?Uc:t.unlit?zc:0),mediumType:i.map(t=>Number(kc(t))),specularAnisotropyRotation:i.map(t=>Number.isFinite(t.specularAnisotropyRotation)?t.specularAnisotropyRotation:0),coatAnisotropyRotation:i.map(t=>Number.isFinite(t.coatAnisotropyRotation)?t.coatAnisotropyRotation:0),coatNormalScale:i.map(t=>t.coatNormalScale),uvProjection:i.map(t=>Jt[t.uvProjection]||0),uvScale:i.map(t=>t.uvProjectionScale||[1,1]),displacementUvProjection:i.map(t=>Jt[t.displacementUvProjection]||0),displacementUvProjectionScale:i.map(t=>t.displacementUvProjectionScale||1),displacementBias:i.map(t=>t.displacementBias),displacementStepSize:i.map(t=>Number.isFinite(t.displacementStepSize)&&t.displacementStepSize>0?t.displacementStepSize:0),alpha:i.map(t=>t.opacity),alphaMode:i.map(t=>Fi[ha(t)]),alphaCutoff:i.map(t=>Math.max(0,t.alphaCutoff)),doubleSided:i.map(t=>Number(t.doubleSided)),baseWeight:i.map(t=>t.baseWeight),baseDiffuseRoughness:i.map(t=>t.baseDiffuseRoughness),specularWeight:i.map(t=>t.specularWeight),specularColor:i.map(t=>Ct(t.specularColor,1)),transmissionColor:i.map(t=>Ct(t.transmissionColor,1)),transmissionDepth:i.map(t=>Math.max(0,t.transmissionDepth)),transmissionScatter:i.map(t=>Ct(t.transmissionScatter)),transmissionScatterAnisotropy:i.map(t=>t.transmissionScatterAnisotropy),subsurfaceWeight:i.map(t=>t.subsurfaceWeight),subsurfaceColor:i.map(t=>Ct(t.subsurfaceColor)),subsurfaceRadius:i.map(t=>Math.max(0,t.subsurfaceRadius)),subsurfaceRadiusScale:i.map(t=>Ct(t.subsurfaceRadiusScale)),subsurfaceScatterAnisotropy:i.map(t=>t.subsurfaceAnisotropy),fuzzWeight:i.map(t=>t.fuzzWeight),fuzzColor:i.map(t=>Ct(t.fuzzColor,1)),fuzzRoughness:i.map(t=>t.fuzzRoughness),coatWeight:i.map(t=>t.coatWeight),coatColor:i.map(t=>Ct(t.coatColor,1)),coatRoughness:i.map(t=>t.coatRoughness),coatAnisotropy:i.map(t=>t.coatAnisotropy),coatIor:i.map(t=>t.coatIor),coatDarkening:i.map(t=>t.coatDarkening),thinFilmWeight:i.map(t=>t.thinFilmWeight),dispersionAbbeNumber:i.map(t=>t.transmissionDispersionAbbeNumber),mediumExtinction:e.map(t=>t.extinction),mediumScattering:e.map(t=>t.scattering),mediumAnisotropy:e.map(t=>t.anisotropy)}}function Fc(i){return{...Nc(i),diffuseMapIndex:[],alphaMapIndex:[],normalMapIndex:[],emissiveMapIndex:[],metallicRoughnessMapIndex:[],roughnessMapIndex:[],metalnessMapIndex:[],transmissionMapIndex:[],thinFilmMapIndex:[],displacementMapIndex:[],coatWeightMapIndex:[],coatRoughnessMapIndex:[],fuzzColorMapIndex:[],fuzzRoughnessMapIndex:[],specularWeightMapIndex:[],specularColorMapIndex:[],anisotropyMapIndex:[],coatNormalMapIndex:[],mapInfo:[],mapTransform:[],mapWrap:[],mapUvChannel:[],mapColorLinear:[]}}function _s(i,e){const t=Nc(e);i.color=t.color,i.roughness=t.roughness,i.emission=t.emission,i.metallic=t.metallic,i.ior=t.ior,i.dispersion=t.dispersion,i.thin=t.thin,i.bevelSize=t.bevelSize,i.transmission=t.transmission,i.anisotropy=t.anisotropy,i.specularAnisotropyModel=t.specularAnisotropyModel,i.thinFilmThickness=t.thinFilmThickness,i.thinFilmThicknessMinimum=t.thinFilmThicknessMinimum,i.thinFilmMapChannel=t.thinFilmMapChannel,i.thinFilmIor=t.thinFilmIor,i.normalScale=t.normalScale,i.mapAlphaUsage=t.mapAlphaUsage,i.type=t.type,i.mediumType=t.mediumType,i.specularAnisotropyRotation=t.specularAnisotropyRotation,i.coatAnisotropyRotation=t.coatAnisotropyRotation,i.coatNormalScale=t.coatNormalScale,i.uvProjection=t.uvProjection,i.uvScale=t.uvScale,i.displacementUvProjection=t.displacementUvProjection,i.displacementUvProjectionScale=t.displacementUvProjectionScale,i.displacementStepSize=t.displacementStepSize,i.alpha=t.alpha,i.alphaMode=t.alphaMode,i.alphaCutoff=t.alphaCutoff,i.doubleSided=t.doubleSided,i.baseWeight=t.baseWeight,i.baseDiffuseRoughness=t.baseDiffuseRoughness,i.specularWeight=t.specularWeight,i.specularColor=t.specularColor,i.transmissionColor=t.transmissionColor,i.transmissionDepth=t.transmissionDepth,i.transmissionScatter=t.transmissionScatter,i.transmissionScatterAnisotropy=t.transmissionScatterAnisotropy,i.subsurfaceWeight=t.subsurfaceWeight,i.subsurfaceColor=t.subsurfaceColor,i.subsurfaceRadius=t.subsurfaceRadius,i.subsurfaceRadiusScale=t.subsurfaceRadiusScale,i.subsurfaceScatterAnisotropy=t.subsurfaceScatterAnisotropy,i.fuzzWeight=t.fuzzWeight,i.fuzzColor=t.fuzzColor,i.fuzzRoughness=t.fuzzRoughness,i.coatWeight=t.coatWeight,i.coatColor=t.coatColor,i.coatRoughness=t.coatRoughness,i.coatAnisotropy=t.coatAnisotropy,i.coatIor=t.coatIor,i.coatDarkening=t.coatDarkening,i.thinFilmWeight=t.thinFilmWeight,i.dispersionAbbeNumber=t.dispersionAbbeNumber,i.mediumExtinction=t.mediumExtinction,i.mediumScattering=t.mediumScattering,i.mediumAnisotropy=t.mediumAnisotropy}const zh={f32:1,vec2f:2,vec3f:3};function Pt(i){const e=[];if(!i)return e;for(const t of i){const a=t;for(let r=0;r<a.length;r++)e.push(a[r])}return e}function sn(i){const e=[];if(!i)return e;for(const t of i)if(t instanceof Float32Array)e.push(t.length===0?0:t.length===1?t[0]:NaN);else for(let a=0;a<t.length;a++)e.push(t[a]);return e}function ys(i){const e={color:Pt(i.color),type:i.type?.flat()??[],roughness:i.roughness?.flat()??[],normalMapIndex:i.normalMapIndex?.flat()??[],normalScale:sn(i.normalScale),metallic:i.metallic?.flat()??[],anisotropy:i.anisotropy?.flat()??[],diffuseMapIndex:i.diffuseMapIndex?.flat()??[],metallicRoughnessMapIndex:i.metallicRoughnessMapIndex?.flat()??[],emission:Pt(i.emission),emissiveMapIndex:i.emissiveMapIndex?.flat()??[],ior:i.ior?.flat()??[],transmission:i.transmission?.flat()??[],mediumType:i.mediumType?.flat()??[],thin:i.thin?.flat()??[],bevelSize:i.bevelSize?.flat()??[],dispersion:i.dispersion?.flat()??[],thinFilmThickness:i.thinFilmThickness?.flat()??[],mapAlphaUsage:i.mapAlphaUsage?.flat()??[],coatWeightMapIndex:i.coatWeightMapIndex?.flat()??[],coatRoughnessMapIndex:i.coatRoughnessMapIndex?.flat()??[],coatNormalMapIndex:i.coatNormalMapIndex?.flat()??[],fuzzColorMapIndex:i.fuzzColorMapIndex?.flat()??[],uvProjection:i.uvProjection?.flat()??[],displacementMapIndex:i.displacementMapIndex?.flat()??[],uvScale:sn(i.uvScale),displacementStepSize:i.displacementStepSize?.flat()??[],displacementBias:i.displacementBias?.flat()??[],displacementUvProjection:i.displacementUvProjection?.flat()??[],displacementUvProjectionScale:i.displacementUvProjectionScale?.flat()??[],alpha:i.alpha?.flat()??[],thinFilmMapIndex:i.thinFilmMapIndex?.flat()??[],thinFilmIor:i.thinFilmIor?.flat()??[],transmissionMapIndex:i.transmissionMapIndex?.flat()??[],baseWeight:i.baseWeight?.flat()??[],baseDiffuseRoughness:i.baseDiffuseRoughness?.flat()??[],specularWeight:i.specularWeight?.flat()??[],subsurfaceWeight:i.subsurfaceWeight?.flat()??[],specularColor:Pt(i.specularColor),fuzzWeight:i.fuzzWeight?.flat()??[],transmissionColor:Pt(i.transmissionColor),transmissionDepth:i.transmissionDepth?.flat()??[],transmissionScatter:Pt(i.transmissionScatter),transmissionScatterAnisotropy:i.transmissionScatterAnisotropy?.flat()??[],subsurfaceColor:Pt(i.subsurfaceColor),subsurfaceRadius:i.subsurfaceRadius?.flat()??[],fuzzColor:Pt(i.fuzzColor),fuzzRoughness:i.fuzzRoughness?.flat()??[],coatColor:Pt(i.coatColor),coatWeight:i.coatWeight?.flat()??[],coatRoughness:i.coatRoughness?.flat()??[],coatAnisotropy:i.coatAnisotropy?.flat()??[],coatIor:i.coatIor?.flat()??[],coatDarkening:i.coatDarkening?.flat()??[],thinFilmWeight:i.thinFilmWeight?.flat()??[],dispersionAbbeNumber:i.dispersionAbbeNumber?.flat()??[],subsurfaceScatterAnisotropy:i.subsurfaceScatterAnisotropy?.flat()??[],fuzzRoughnessMapIndex:i.fuzzRoughnessMapIndex?.flat()??[],subsurfaceRadiusScale:Pt(i.subsurfaceRadiusScale),specularWeightMapIndex:i.specularWeightMapIndex?.flat()??[],mediumExtinction:Pt(i.mediumExtinction),mediumAnisotropy:i.mediumAnisotropy?.flat()??[],mediumScattering:Pt(i.mediumScattering),specularColorMapIndex:i.specularColorMapIndex?.flat()??[],roughnessMapIndex:i.roughnessMapIndex?.flat()??[],metalnessMapIndex:i.metalnessMapIndex?.flat()??[],alphaMapIndex:i.alphaMapIndex?.flat()??[],alphaCutoff:i.alphaCutoff?.flat()??[],doubleSided:i.doubleSided?.flat()??[],alphaMode:i.alphaMode?.flat()??[],anisotropyMapIndex:i.anisotropyMapIndex?.flat()??[],specularAnisotropyRotation:i.specularAnisotropyRotation?.flat()??[],coatNormalScale:sn(i.coatNormalScale),coatAnisotropyRotation:i.coatAnisotropyRotation?.flat()??[],specularAnisotropyModel:i.specularAnisotropyModel?.flat()??[],thinFilmThicknessMinimum:i.thinFilmThicknessMinimum?.flat()??[],thinFilmMapChannel:i.thinFilmMapChannel?.flat()??[]},t=Pr().map(r=>({type:r.type,offset:r.offset,values:r.source===null?i.type.map(()=>0):e[r.source]??[]})),a=new Float32Array(i.type.length*Lt);for(let r=0;r<i.type.length;r++)for(const n of t){const s=zh[n.type];for(let o=0;o<s;o++)a[r*Lt+n.offset/4+o]=Number(n.values[r*s+o]??-1)}return a}const Wi=384*1024*1024;function Bo(i,e,t){const a=[],r=new Array(i.length),n=i.map((s,o)=>({height:Math.max(1,Math.floor(s.image.height*t)),index:o,width:Math.max(1,Math.floor(s.image.width*t))})).sort((s,o)=>o.height-s.height||o.width-s.width);for(const s of n){let o;for(let l=0;l<a.length&&!o;l++){const c=a[l];for(const u of c.shelves)if(s.height<=u.height&&u.x+s.width<=e){o={height:s.height,index:s.index,width:s.width,layer:l,x:u.x,y:u.y},u.x+=s.width;break}!o&&c.nextY+s.height<=e&&(o={height:s.height,index:s.index,width:s.width,layer:l,x:0,y:c.nextY},c.shelves.push({height:s.height,x:s.width,y:c.nextY}),c.nextY+=s.height)}if(!o){const l=a.length;o={height:s.height,index:s.index,width:s.width,layer:l,x:0,y:0},a.push({nextY:s.height,placements:[],shelves:[{height:s.height,x:s.width,y:0}]})}a[o.layer].placements.push(o),r[s.index]=o}return{pages:a,placements:r}}function $c(i,e,t={},a=e.some(r=>!!r)){const r=a?8:4;if(!i.length)return{independentTextures:!!t.independentTextures,pages:[],placements:[],width:1,height:1,floatStorage:a,bytesPerPixel:r,mapInfo:[],mapTransform:[],mapWrap:[],mapUvChannel:[],mapColorLinear:e,stats:{estimatedBytes:0,height:1,layers:0,packTimeMs:0,scale:1,sourcePixels:0,textureCount:0,width:1}};if(t.independentTextures){const b=t.maxTextureArrayBytes??Wi,x=t.maxTextureDimension2D??1/0,P=new Map,M=[],w=i.map((z,R)=>{const k=t.textureSource?.(z)??z.image;let A=P.get(k);A||(A=new Map,P.set(k,A));let L=A.get(z.flipY);return L===void 0&&(L=M.length,A.set(z.flipY,L),M.push(R)),L}),S=z=>i.map((R,k)=>({index:k,layer:w[k],x:0,y:0,width:Math.max(1,Math.floor(R.image.width*z)),height:Math.max(1,Math.floor(R.image.height*z))})),T=z=>M.reduce((R,k)=>R+z[k].width*z[k].height*r,0);if(M.length*r>b)throw new Error("Material textures cannot fit the budget even at 1×1.");let C=i.reduce((z,R)=>Math.min(z,x/Math.max(R.image.width,R.image.height)),1);if(T(S(C))>b){let z=0,R=C;for(let k=0;k<40;k++){const A=(z+R)/2;T(S(A))<=b?z=A:R=A}C=z}const B=S(C),U=B.reduce((z,R)=>Math.max(z,R.width),1),D=B.reduce((z,R)=>Math.max(z,R.height),1);return{independentTextures:!0,pages:M.map(z=>({nextY:B[z].height,placements:[B[z]],shelves:[]})),placements:B,width:U,height:D,floatStorage:a,bytesPerPixel:r,mapInfo:B.flatMap(z=>[z.width,z.height,z.layer,0]),mapTransform:i.flatMap(z=>[...z.uvScale,...z.uvOffset]),mapWrap:i.flatMap(z=>[jt(z.wrapS),jt(z.wrapT)]),mapUvChannel:i.map(z=>z.uvChannel),mapColorLinear:i.map((z,R)=>z.udim?2+ +!!e[R]:e[R]),stats:{estimatedBytes:T(B),width:U,height:D,layers:M.length,packTimeMs:0,scale:C,sourcePixels:M.reduce((z,R)=>z+i[R].image.width*i[R].image.height,0),textureCount:i.length}}}if(t.textureSource){const b=[],x=[],P=new Map;for(const M of i){const w=t.textureSource(M);let S=P.get(w);S||(S=new Map,P.set(w,S));let T=S.get(M.flipY);T===void 0&&(T=x.length,x.push(M),S.set(M.flipY,T)),b.push(T)}if(x.length<i.length){const M=$c(x,x.map(w=>e[i.indexOf(w)]),{...t,textureSource:void 0},a);for(const w of M.pages)for(const S of w.placements)S.index=i.indexOf(x[S.index]);return{...M,placements:b.map(w=>M.placements[w]),mapInfo:b.flatMap(w=>M.mapInfo.slice(w*4,w*4+4)),mapTransform:i.flatMap(w=>[...w.uvScale,...w.uvOffset]),mapWrap:i.flatMap(w=>[jt(w.wrapS),jt(w.wrapT)]),mapUvChannel:i.map(w=>w.uvChannel),mapColorLinear:e,stats:{...M.stats,textureCount:i.length}}}}const n=t.maxTextureArrayLayers??1/0,s=t.maxTextureDimension2D??1/0,o=t.maxTextureArrayBytes??Wi,l=i.reduce((b,x)=>b+x.image.width*x.image.height,0),c=i.reduce((b,x)=>Math.max(b,x.image.width,x.image.height),1),u=Math.max(1,Math.floor(Math.sqrt(o/r))),f=Math.max(1,Math.floor(Math.min(c,s,u))),h=f*f*r,d=Math.max(1,Math.min(n,Math.floor(o/h))),p=Math.min(1,f/c);let g=Bo(i,f,p),m=p;if(g.pages.length>d){let b=0,x=p,P,M=0;for(let w=0;w<14;w++){const S=(b+x)/2,T=Bo(i,f,S);T.pages.length<=d?(b=S,M=S,P=T):x=S}if(!P)throw new Error(`Unable to fit ${i.length} textures into ${d} atlas layers.`);g=P,m=M}const _=g.placements.reduce((b,x)=>Math.max(b,x.x+x.width),1),v=g.placements.reduce((b,x)=>Math.max(b,x.y+x.height),1),y=g.placements.flatMap(b=>{const x=(b.x+.5)/_,P=(b.y+.5)/v;return[Math.max(b.width-1,0)/_,Math.max(b.height-1,0)/v,b.layer+x,P]});return{independentTextures:!1,pages:g.pages,placements:g.placements,width:_,height:v,floatStorage:a,bytesPerPixel:r,mapInfo:y,mapTransform:i.flatMap(b=>[b.uvScale[0],b.uvScale[1],b.uvOffset[0],b.uvOffset[1]]),mapWrap:i.flatMap(b=>[jt(b.wrapS),jt(b.wrapT)]),mapUvChannel:i.map(b=>b.uvChannel),mapColorLinear:i.map((b,x)=>b.udim?2+ +!!e[x]:e[x]),stats:{estimatedBytes:_*v*g.pages.length*r,height:v,layers:g.pages.length,packTimeMs:0,scale:m,sourcePixels:l,textureCount:i.length,width:_}}}class kh{bufferData;textures;displacementMaps;lightTexturesIndices=[];defines={};atlas;constructor(e,t,a,r={},n){const s=Dc(e,Ma);this.displacementMaps=s.indices.displacementMap.map(o=>s.textures[o]).filter(o=>!!o),this.textures=s.textures.slice();for(const o of t)if(o){const l=r.independentTextures?this.textures.indexOf(o):-1;l>=0?this.lightTexturesIndices.push(l):(this.lightTexturesIndices.push(this.textures.length),this.textures.push(o))}else this.lightTexturesIndices.push(-1);this.bufferData=Fc(e),this.bufferData.diffuseMapIndex=s.indices.map,this.bufferData.alphaMapIndex=s.indices.alphaMap,this.bufferData.normalMapIndex=s.indices.normalMap.map((o,l)=>o>=0&&e[l].normalMap?.normalMapFrame==="materialx"?o+.5:o),this.bufferData.emissiveMapIndex=s.indices.emissiveMap,this.bufferData.metallicRoughnessMapIndex=s.indices.metallicRoughnessMap,this.bufferData.roughnessMapIndex=s.indices.roughnessMap,this.bufferData.metalnessMapIndex=s.indices.metalnessMap,this.bufferData.transmissionMapIndex=s.indices.transmissionMap,this.bufferData.thinFilmMapIndex=s.indices.thinFilmMap,this.bufferData.displacementMapIndex=s.indices.displacementMap,this.bufferData.coatWeightMapIndex=s.indices.coatWeightMap,this.bufferData.coatRoughnessMapIndex=s.indices.coatRoughnessMap,this.bufferData.fuzzColorMapIndex=s.indices.fuzzColorMap,this.bufferData.fuzzRoughnessMapIndex=s.indices.fuzzRoughnessMap,this.bufferData.specularWeightMapIndex=s.indices.specularWeightMap,this.bufferData.specularColorMapIndex=s.indices.specularColorMap,this.bufferData.anisotropyMapIndex=s.indices.anisotropyMap,this.bufferData.coatNormalMapIndex=s.indices.coatNormalMap,this.atlas=$c(this.textures,this.textures.map(a),r,n?this.textures.some(n):void 0),this.bufferData.mapInfo=this.atlas.mapInfo,this.bufferData.mapTransform=this.atlas.mapTransform,this.bufferData.mapWrap=this.atlas.mapWrap,this.bufferData.mapUvChannel=this.atlas.mapUvChannel,this.bufferData.mapColorLinear=this.atlas.mapColorLinear,this.defines={NUM_MAPS:this.textures.length,NUM_UDIM_MAPS:this.textures.filter(o=>o.udim).length};for(const o of ci)o.define&&(this.defines[o.define]=s.indices[o.property].filter(l=>l>=0).length)}repackTextureReferences(e){const t=a=>e.map(r=>{const n=r[a];return n?this.textures.indexOf(n):-1});this.bufferData.diffuseMapIndex=t("map"),this.bufferData.alphaMapIndex=t("alphaMap"),this.bufferData.normalMapIndex=t("normalMap").map((a,r)=>a>=0&&e[r].normalMap?.normalMapFrame==="materialx"?a+.5:a),this.bufferData.emissiveMapIndex=t("emissiveMap"),this.bufferData.metallicRoughnessMapIndex=t("metallicRoughnessMap"),this.bufferData.roughnessMapIndex=t("roughnessMap"),this.bufferData.metalnessMapIndex=t("metalnessMap"),this.bufferData.transmissionMapIndex=t("transmissionMap"),this.bufferData.thinFilmMapIndex=t("thinFilmMap"),this.bufferData.displacementMapIndex=t("displacementMap"),this.bufferData.coatWeightMapIndex=t("coatWeightMap"),this.bufferData.coatRoughnessMapIndex=t("coatRoughnessMap"),this.bufferData.fuzzColorMapIndex=t("fuzzColorMap"),this.bufferData.fuzzRoughnessMapIndex=t("fuzzRoughnessMap"),this.bufferData.specularWeightMapIndex=t("specularWeightMap"),this.bufferData.specularColorMapIndex=t("specularColorMap"),this.bufferData.anisotropyMapIndex=t("anisotropyMap"),this.bufferData.coatNormalMapIndex=t("coatNormalMap")}repackParams(e){_s(this.bufferData,e)}getBufferArray(){return ys(this.bufferData)}}function Tr(i){return i.length}function wi(i,e){return i[e]}function Lo(i){const e=Math.floor(i),t=i-e;return e+ +(t>.5||t===.5&&e%2===1)}function bs(i){const e=i<0||Object.is(i,-0)?32768:0,t=Math.abs(i);if(Number.isNaN(t))return 32256;if(t>=65520)return e|31744;if(t<2**-14)return e|Lo(t*2**24);const a=Math.floor(Math.log2(t));return e|(a+14)*1024+Lo(t/2**(a-10))}function Gc(i,e,t){i[e]=t}function Wc(i,e,t,a,r){const n=a.image;if(!(n.data instanceof Uint8Array||n.data instanceof Uint8ClampedArray)&&!(n.data instanceof Float32Array)&&!(n.data instanceof Int32Array))throw new Error("Material texture data must be Uint8Array, Uint8ClampedArray, Float32Array or Int32Array.");if(!(!r&&i instanceof Uint8Array&&t.width===n.width&&t.height===n.height&&(n.data instanceof Uint8Array&&Oo(i,e,t,n.data,n.width,n.height,a.flipY)||n.data instanceof Uint8ClampedArray&&Oo(i,e,t,n.data,n.width,n.height,a.flipY))))return i instanceof Uint16Array,Do(i,e,t,a,r)}function Oo(i,e,t,a,r,n,s){if(Tr(a)!==r*n*4)throw new Error("Material texture RGBA source length does not match its dimensions.");if(a.buffer===i.buffer)return!1;const o=r*4;for(let l=0;l<t.height;l++){const c=s?n-l-1:l;i.set(a.subarray(c*o,(c+1)*o),((t.y+l)*e+t.x)*4)}return!0}function Do(i,e,t,a,r){const n=a.image;return n.data instanceof Uint8Array||n.data instanceof Uint8ClampedArray?ka(i,e,t,n.data,n.width,n.height,a.flipY,r,255):(n.data instanceof Float32Array,ka(i,e,t,n.data,n.width,n.height,a.flipY,r,1))}function ka(i,e,t,a,r,n,s,o,l){if(Tr(a)!==r*n*4)throw new Error("Material texture RGBA source length does not match its dimensions.");for(let c=0;c<t.height;c++){let u=Math.min(n-1,Math.floor((c+.5)*n/t.height));s&&(u=n-1-u);for(let f=0;f<t.width;f++){const h=Math.min(r-1,Math.floor((f+.5)*r/t.width)),d=(u*r+h)*4,p=((t.y+c)*e+t.x+f)*4;for(let g=0;g<4;g++){const m=wi(a,d+g);Gc(i,p+g,o?bs(m/l):m)}}}}function fi(i=300,e=150,t=!1){if(!t&&typeof document<"u"){const a=document.createElement("canvas");return a.width=i,a.height=e,a}if(typeof OffscreenCanvas<"u")return new OffscreenCanvas(i,e);throw new Error("Canvas creation requires document or OffscreenCanvas.")}const ye={FLOAT:5126,HALF_FLOAT:5131,UNSIGNED_BYTE:5121,RGBA:6408,LINEAR:9729,NEAREST:9728,REPEAT:10497,CLAMP_TO_EDGE:33071,SCISSOR_TEST:3089,COLOR_BUFFER_BIT:16384,DEPTH_BUFFER_BIT:256,LINES:1,TEXTURE_2D:3553,TEXTURE_2D_ARRAY:35866};function oa(i){return!!i&&typeof i=="object"&&"data"in i}class jc{_source;width=1;height=1;target=ye.TEXTURE_2D;_options;_texture;_dirty=!0;_allocated=!1;constructor(e={}){this._options=e,this.source=e.source,this.width=e.width||1,this.height=e.height||1}get storageType(){return this._options.type??ye.UNSIGNED_BYTE}get isByteEncoded(){return(this._options.type??ye.UNSIGNED_BYTE)===ye.UNSIGNED_BYTE}getMemoryBytes(){if(!this._allocated)return 0;const e=this._options.type===ye.FLOAT?4:this._options.type===ye.HALF_FLOAT?2:1;return this.width*this.height*4*e}get source(){return this._source}set source(e){this._source!==e&&(this._source=e,this._dirty=!0,this._allocated=!1)}dirty(){this._dirty=!0}resize(e,t){(this.width!==e||this.height!==t)&&(this.width=e,this.height=t,this._dirty=!0,this._allocated=!1)}ensureStorage(e,t,a,r=this._options){const n=(this._options.type??ye.UNSIGNED_BYTE)!==(r.type??this._options.type??ye.UNSIGNED_BYTE)||this._options.sRGB!==(r.sRGB??this._options.sRGB);if(this._options={...this._options,...r},n&&(this._dirty=!0,this._allocated=!1),this.resize(Math.max(1,t),Math.max(1,a)),this._ensureTexture(e),!this._allocated||this._dirty){this._bindAndConfigure(e);const{internalFormat:s,format:o,type:l}=this._format(e);e.texImage2D(e.TEXTURE_2D,0,s,this.width,this.height,0,o,l,null),this._allocated=!0,this._dirty=!1}return this}bind(e,t){this._ensureTexture(e),e.activeTexture(e.TEXTURE0+t),this._bindAndConfigure(e),(this._dirty||!this._allocated)&&this._upload(e)}updateDataRange(e,t,a,r){if(!r)return;const n=this.source;if(!oa(n)||a<0||r<0||a%t.BYTES_PER_ELEMENT||r%t.BYTES_PER_ELEMENT||a+r>t.byteLength||a+r>n.data.byteLength)throw new RangeError("Invalid data texture byte range");if(n.data.set(t.subarray(a/t.BYTES_PER_ELEMENT,(a+r)/t.BYTES_PER_ELEMENT),a/n.data.BYTES_PER_ELEMENT),this._ensureTexture(e),this._bindAndConfigure(e),this._dirty||!this._allocated){this._upload(e);return}const s=n.data.length/(n.width*n.height),o=n.width*s*n.data.BYTES_PER_ELEMENT,l=Math.floor(a/o),c=Math.ceil((a+r)/o),{format:u,type:f}=this._format(e,s);e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,this._options.flipY?1:0),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,this._options.premultiplyAlpha?1:0),e.texSubImage2D(e.TEXTURE_2D,0,0,l,n.width,c-l,u,f,n.data.subarray(l*n.width*s,c*n.width*s))}updateDataRanges(e,t,a){const r=this.source;if(!oa(r))throw new RangeError("Data texture requires pixel storage");const n=r.data.byteLength/r.height,s=[...a].sort((c,u)=>c.offset-u.offset);let o=0,l=0;for(const c of s)if(c.offset<0||c.size<0||c.offset%t.BYTES_PER_ELEMENT||c.size%t.BYTES_PER_ELEMENT||c.offset+c.size>t.byteLength||c.offset+c.size>r.data.byteLength)throw new RangeError("Invalid data texture byte range");for(const c of s)c.size&&(l>o&&Math.floor(c.offset/n)>Math.ceil(l/n)&&(this.updateDataRange(e,t,o,l-o),o=l=0),l===o&&(o=c.offset),l=Math.max(l,c.offset+c.size));l>o&&this.updateDataRange(e,t,o,l-o)}getWebGLTexture(e){return this._ensureTexture(e),this._texture}dispose(e){this._texture&&e.deleteTexture(this._texture),this._texture=void 0,this._allocated=!1,this._dirty=!0}_ensureTexture(e){this._texture||(this._texture=e.createTexture(),this._dirty=!0,this._allocated=!1)}_bindAndConfigure(e){e.bindTexture(e.TEXTURE_2D,this._texture),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,this._options.minFilter||e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,this._options.magFilter||e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,this._options.wrapS||e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,this._options.wrapT||e.CLAMP_TO_EDGE)}_format(e,t=4){const a=this._options.type||e.UNSIGNED_BYTE;if(a===e.UNSIGNED_INT)return{type:a,format:e.RGBA_INTEGER,internalFormat:e.RGBA32UI};const r=[e.RED,e.RG,e.RGB,e.RGBA],n=[e.R32F,e.RG32F,e.RGB32F,e.RGBA32F],s=[e.R16F,e.RG16F,e.RGB16F,e.RGBA16F];return{type:a,format:r[t-1],internalFormat:a===e.FLOAT?n[t-1]:a===e.HALF_FLOAT?s[t-1]:this._options.sRGB?e.SRGB8_ALPHA8:e.RGBA8}}_upload(e){const t=this.source,a=t&&oa(t)?t.data.byteLength/t.data.BYTES_PER_ELEMENT/(t.width*t.height):4,{internalFormat:r,format:n,type:s}=this._format(e,a);e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,this._options.flipY?1:0),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,this._options.premultiplyAlpha?1:0),t&&oa(t)?(this.width=t.width,this.height=t.height,e.texImage2D(e.TEXTURE_2D,0,r,t.width,t.height,0,n,s,t.data)):t&&!Array.isArray(t)?(this.width=t.width,this.height=t.height,e.texImage2D(e.TEXTURE_2D,0,r,n,s,t)):e.texImage2D(e.TEXTURE_2D,0,r,this.width,this.height,0,n,s,null),this._options.useMipmap&&e.generateMipmap(e.TEXTURE_2D),this._dirty=!1,this._allocated=!0}}class Uo extends jc{target=ye.TEXTURE_2D_ARRAY;get flipYArray(){return this._options.flipYArray||[]}_bindAndConfigure(e){e.bindTexture(e.TEXTURE_2D_ARRAY,this._texture),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MIN_FILTER,this._options.minFilter||e.LINEAR),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MAG_FILTER,this._options.magFilter||e.LINEAR),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_S,this._options.wrapS||e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_T,this._options.wrapT||e.CLAMP_TO_EDGE)}_upload(e){const t=this.source||[],a=Math.max(1,t.length),r=e.getParameter(e.MAX_TEXTURE_SIZE),n=e.getParameter(e.MAX_ARRAY_TEXTURE_LAYERS);if(this.width>r||this.height>r||a>n)throw new Error(`Texture array ${this.width}x${this.height}x${a} exceeds WebGL limits ${r}x${r}x${n}.`);const s=this.storageType,o=s===e.HALF_FLOAT?e.RGBA16F:s===e.FLOAT?e.RGBA32F:this._options.sRGB?e.SRGB8_ALPHA8:e.RGBA8;for(;e.getError()!==e.NO_ERROR;);e.texImage3D(e.TEXTURE_2D_ARRAY,0,o,this.width,this.height,a,0,e.RGBA,s,null);const l=e.getError();if(l!==e.NO_ERROR)throw new Error(`WebGL could not allocate texture array ${this.width}x${this.height}x${a} (error 0x${l.toString(16)}).`);t.forEach((c,u)=>{e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,this._options.flipYArray?.[u]??this._options.flipY?1:0),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,0),e.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,u,c.width,c.height,1,e.RGBA,s,oa(c)?c.data:c);const f=e.getError();if(f!==e.NO_ERROR)throw new Error(`WebGL could not upload texture array layer ${u} (error 0x${f.toString(16)}).`)}),this._dirty=!1,this._allocated=!0}bind(e,t){this._ensureTexture(e),e.activeTexture(e.TEXTURE0+t),this._bindAndConfigure(e),(this._dirty||!this._allocated)&&this._upload(e)}}const zo={metal:1,d3d12:1.5,vulkan:2,unknown:2};function pa(i=typeof navigator>"u"?"":navigator.userAgent){return/Windows/.test(i)?"d3d12":/Macintosh|Mac OS X|iPhone|iPad/.test(i)?"metal":/Linux|Android|CrOS/.test(i)?"vulkan":"unknown"}const Hc=3.83,on={graphFreeMsPerKB:Hc,msPerKB:450,interpreterMsPerKB:300,interpreterFreeKB:3.3},ko={metal:{graphFreeMsPerKB:Hc,msPerKB:21,interpreterMsPerKB:48,interpreterFreeKB:3.6},d3d12:on,vulkan:on,unknown:on},Nh=248e3;function ln(i,e){const t=e.specializedBytes+e.interpreterBytes;return Math.max(e.totalBytes-t,0)/1024*i.graphFreeMsPerKB+e.specializedBytes/1024*i.msPerKB+(e.interpreterBytes?i.interpreterMsPerKB*Math.max(0,e.interpreterBytes/1024-i.interpreterFreeKB):0)}const Fh=.25,$h=.5,Gh=.6,Wh=1.5,No=[.2,20],jh=100;class Vc{backend;speed;prior;override;coefficients;specializedFactor=1;observations=[];capKB;graphFreeBytes=Nh;cold=0;constructor(e){this.backend=e,this.speed=this.prior=zo[e],this.coefficients=ko[e]}useBackend(e){e!==this.backend&&(this.backend=e,this.coefficients=ko[e],this.prior=zo[e],this.cold||(this.speed=this.prior),this.specializedFactor=1)}get factor(){return this.override??this.speed}get shape(){return{...this.coefficients,msPerKB:this.coefficients.msPerKB*this.specializedFactor}}referenceMs(e){return ln(this.shape,e)}predictMs(e){return this.factor*this.referenceMs(e)}get graphFreeMs(){return this.factor*this.graphFreeBytes/1024*this.coefficients.graphFreeMsPerKB}observe(e){!e.specializedBytes&&!e.interpreterBytes&&(this.graphFreeBytes=e.totalBytes);const t=Math.max(this.referenceMs(e),1),a=e.ms-$h*e.overlapMs,r=a/(this.speed*t);let n=e.overlapMs>0?"queued":"cold";if(e.overlapMs>Gh*e.ms)n="overlapped";else if(r<Fh)n="cache-hit";else if(e.specializedBytes){if(r>Wh){const o=ln({...this.coefficients,msPerKB:0},e),l=ln({graphFreeMsPerKB:0,msPerKB:this.coefficients.msPerKB,interpreterMsPerKB:0,interpreterFreeKB:0},e),c=(a/this.speed-o)/Math.max(l,.001);this.specializedFactor=Math.min(Math.max(this.specializedFactor,c),jh)}}else{const o=Math.max(1/++this.cold,.3)*(n==="queued"?.5:1),l=Math.log(this.speed)+o*Math.log(Math.max(r,.001));this.speed=Math.min(Math.max(Math.exp(l),No[0]),No[1])}const s={...e,kind:n,referenceMs:t,ratio:r,speed:this.speed,specializedFactor:this.specializedFactor};return this.observations.push(s),this.observations.length>64&&this.observations.shift(),s}}function Hh(i,e,t,a){if(e>=t)return-1;const r=i.findLastIndex(n=>n.role==="edit");return r>=0?r:e<t-a?i.length-1:-1}class Vh{running=new Map;finished=[];next=0;start(e){const t=this.next++;return this.running.set(t,e),t}get inFlight(){return this.running.size}end(e,t){const a=this.running.get(e);if(a===void 0)return{ms:0,overlapMs:0};this.running.delete(e);const n=[...this.finished.filter(([,l])=>l>a),...[...this.running.values()].map(l=>[l,t])].map(([l,c])=>[Math.max(l,a),Math.min(c,t)]).filter(([l,c])=>c>l).sort((l,c)=>l[0]-c[0]);let s=0,o=a;for(const[l,c]of n)c>o&&(s+=c-Math.max(l,o),o=c);return this.finished.push([a,t]),this.finished.length>16&&this.finished.shift(),{ms:t-a,overlapMs:s}}}let ui,Fo;function qh(){return Fo??=Ot(()=>import("./runtime-Cp7uH6tp.js"),__vite__mapDeps([2,1]),import.meta.url).then(i=>ui=i).catch(i=>{throw Fo=void 0,new Error("Failed to load Material Graph compiler/runtime.",{cause:i})})}const X_=()=>ui,mt=i=>i.shaderKey??i.key,Yh=(...i)=>ui?.materialGraphShader(...i)??{},cn=(...i)=>ui?.materialGraphConstants(...i)??{...i[0]},Xh=(...i)=>ui?.materialSurfaceAreas(...i)??new Map,Kh=(...i)=>ui?.materialSlotPlan(...i),$o=()=>({key:"",shaderKey:"",graphs:[],structures:[],specialized:[],programs:new Map,interpreterTerminals:[]});class Zh{capabilities="atlas";emissionSampling=!0;interpreterAvailable=!1;calibration=new Vc(pa());usage;active=$o();requested=$o();revision=0;installedRevision=0;generation=0;compilation;status="idle";diagnostics=[];phase="none";lastGate;materials=[];request(e){this.materials=e}get activeShaderKey(){return""}recordFrame(){}recordGpuSample(){}tick(){}compiled(){}prefetch(){}editingPlan(){}prefetchedEditingPlan(){}compileRole(){return"edit"}observeCompile(e,t,a,r){return this.calibration.observe({totalBytes:t,specializedBytes:0,interpreterBytes:0,ms:a,overlapMs:r})}candidate(){return this.active}installShader(){return!1}get editingInstalled(){return!1}get verifying(){return!1}get upgrading(){return!1}abandonUpgrade(){return!1}install(){return!1}fail(e,t){e===this.revision&&(this.status="failed",this.diagnostics=[{code:"shader-compilation",message:t instanceof Error?t.message:String(t)}])}get diagnosticsState(){return{revision:this.revision,installedRevision:this.installedRevision,status:this.status,diagnostics:this.diagnostics.map(e=>({...e})),topologyCount:0}}renderMaterials(e){return e}slotCapabilities(){return[]}capabilityMaterials(e=[]){return[...this.materials,...e]}textures(){return[]}emissionProposal(){}evaluatedTerminals(){}pack(e){return e}}function qc(i){const e=new Zh;let t=ui?new ui.MaterialGraphState:e,a,r,n=[];const s=()=>a??=qh().then(o=>{const l=new o.MaterialGraphState;l.capabilities=t.capabilities,l.emissionSampling=t.emissionSampling,l.interpreterAvailable=t.interpreterAvailable,l.usage=t.usage,l.calibration=t.calibration,l.revision=e.revision-Number(e.materials.some(c=>!!c.graph)),l.request(e.materials),t=l,i?.()}).catch(o=>{r=t.revision,t.fail(t.revision,o)});return new Proxy(e,{get(o,l){if(l==="request")return u=>{if(t!==e){t.request(u);return}const f=u.some(h=>!!h.graph);(f||n.some(h=>!!h.graph))&&(u.length!==n.length||u.some((h,d)=>h.graph!==n[d]?.graph||h.graph?.revision!==n[d]?.revision))&&e.revision++,n=u.map(h=>({graph:h.graph,revision:h.graph?.revision})),e.request(u),r!==void 0&&r!==e.revision&&(r=void 0,a=void 0,e.diagnostics=[]),e.status=r===e.revision?"failed":f?"compiling":"idle",f||(e.installedRevision=e.revision),f&&s()};l==="editingPlan"&&t===e&&s();const c=Reflect.get(t,l,t);return typeof c=="function"?c.bind(t):c},set(o,l,c){return Reflect.set(t,l,c,t)}})}function Jh(i,e){const t=new i.constructor(e);return t.set(i),t}function Qh(i){const e=Math.round(Math.log2(Math.sqrt(i))),t=2**e,a=Math.ceil(i/t);return{columnsLog:e,columns:t,rows:a,size:a*t}}function ed(i,e,t){const a=Qh(e.length/t);return i.source={data:Jh(e,a.size*t),width:a.columns,height:a.rows},a}const K_={wrapS:ye.CLAMP_TO_EDGE,wrapT:ye.CLAMP_TO_EDGE,type:ye.FLOAT,minFilter:ye.LINEAR,magFilter:ye.LINEAR,flipY:!1,useMipmap:!1},td={wrapS:ye.CLAMP_TO_EDGE,wrapT:ye.CLAMP_TO_EDGE,minFilter:ye.NEAREST,magFilter:ye.NEAREST,type:ye.FLOAT,flipY:!1,useMipmap:!1};function Yc(i,e){return fi(i,e)}function id(i,e,t,a,r){const n=r?new Uint16Array(i*e*4):new Uint8Array(i*e*4),s=t.placements.filter(o=>!qt(a[o.index].image));if(s.length){const l=Yc(i,e).getContext("2d");if(!l)throw new Error("Unable to create a canvas for the texture atlas.");for(const u of s)Xc(l,u,a[u.index]);const c=l.getImageData(0,0,i,e).data;for(let u=0;u<c.length;u++)Gc(n,u,r?bs(c[u]/255):c[u])}for(const o of t.placements){const l=a[o.index],c=l.image;qt(c)&&Wc(n,i,o,{image:c,flipY:l.flipY},r)}return{data:n,width:i,height:e}}function Xc(i,e,t){t.flipY?(i.save(),i.translate(e.x,e.y+e.height),i.scale(1,-1),i.drawImage(t.image,0,0,e.width,e.height),i.restore()):i.drawImage(t.image,e.x,e.y,e.width,e.height)}function ad(i,e,t=!1){const a=performance.now();if(!i.length)return{stats:{estimatedBytes:0,height:1,layers:0,packTimeMs:performance.now()-a,scale:1,sourcePixels:0,textureCount:0,width:1},texture:new Uo({width:1,height:1,sRGB:t,source:[],minFilter:ye.LINEAR,magFilter:ye.LINEAR,wrapS:ye.CLAMP_TO_EDGE,wrapT:ye.CLAMP_TO_EDGE})};const r=i.some(u=>qt(u.image)),n=e.width,s=e.height,o=e.floatStorage,l=e.pages.map(u=>{if(r)return id(n,s,u,i,o);const f=Yc(n,s),h=f.getContext("2d");if(!h)throw new Error("Unable to create a canvas for the texture atlas.");for(const d of u.placements)Xc(h,d,i[d.index]);return f});return e.stats.scale<.999&&console.warn(`Texture atlas downscaled to ${(e.stats.scale*100).toFixed(1)}% to fit the GPU budget.`),{texture:new Uo({width:n,height:s,sRGB:t,type:o?ye.HALF_FLOAT:ye.UNSIGNED_BYTE,source:l,flipY:!1,flipYArray:l.map(()=>!1),minFilter:ye.LINEAR,magFilter:ye.LINEAR,wrapS:ye.CLAMP_TO_EDGE,wrapT:ye.CLAMP_TO_EDGE}),stats:{...e.stats,packTimeMs:performance.now()-a}}}class Go{graphs;texture;textureAtlasStats;defines={};bufferData;_matBufferTex=new jc(td);_materialBufferColumnsLog=0;_graphTextures=[];_materialCount=0;materials=[];slotState;retainedCapabilities;get capabilityMaterials(){return this.slotState.capabilityMaterials(this.retainedCapabilities)}_displacementMaps=[];_lightTexturesIndices=[];constructor(e,t,a={},r){this.graphs=r;const n=performance.now();this._materialCount=e.length,this.slotState=r??qc(),this.slotState.request(e),r||this.slotState.install(this.slotState.requested,this.slotState.revision),this.retainedCapabilities=this.slotState.slotCapabilities(),e=this.materials=this.slotState.renderMaterials(e);const s=new Set(e.flatMap(d=>Ma.flatMap(p=>d[p]?[d[p]]:[]))),o=(r?.textures()??[]).filter(d=>!s.has(d)),l=o.length?[...e,...o.map(d=>new Ca({map:d}))]:e,c=ms(l.flatMap(d=>Ma.flatMap(p=>d[p]?[d[p]]:[]))),u=new kh(l,t.map(d=>d.type==="RectLight"?d.texture:void 0),d=>{const p=d.image;return Number(d.colorSpace?d.colorSpace==="linear":qt(p)&&!(p.data instanceof Uint8Array)&&!(p.data instanceof Uint8ClampedArray))},{...a,textureSource:d=>c(d)},d=>{const p=d.image;return qt(p)&&!(p.data instanceof Uint8Array)&&!(p.data instanceof Uint8ClampedArray)});if(u.textures.some(d=>Ra(d.image)))throw new Error("ProceduralSky is only supported as an environment or background.");const{texture:f,stats:h}=ad(u.textures,u.atlas);this.texture=f,this.textureAtlasStats={...h,packTimeMs:performance.now()-n},this._graphTextures=u.textures,this.bufferData=u.bufferData,this.defines=u.defines;for(const d of ci)d.define&&this.capabilityMaterials.some(p=>p[d.property])&&(this.defines[d.define]=Math.max(1,this.defines[d.define]??0));this._displacementMaps=u.displacementMaps,this._lightTexturesIndices=u.lightTexturesIndices,this._updateBuffer()}repackParams(e){this.slotState.request(e),this.graphs||this.slotState.install(this.slotState.requested,this.slotState.revision),e=this.materials=this.slotState.renderMaterials(e),_s(this.bufferData,e),this._updateBuffer()}getBufferArray(){const e=ys(this.bufferData),t=e.length>this._materialCount*Lt?e.slice(0,this._materialCount*Lt):e;return this.graphs?.pack(t,this._graphTextures)??t}refreshGraphParameters(){this._updateBuffer()}getDisplacementMaps(){return this._displacementMaps}getLightTexturesIndices(){return this._lightTexturesIndices}_updateBuffer(){this._materialBufferColumnsLog=ed(this._matBufferTex,this.getBufferArray(),4).columnsLog}setToPass(e){e.setUniform("map",this.texture||null),e.setUniform("mapInfo",this.bufferData.mapInfo),e.setUniform("mapTransform",this.bufferData.mapTransform),e.setUniform("mapWrap",this.bufferData.mapWrap),e.setUniform("mapUvChannel",this.bufferData.mapUvChannel),e.setUniform("mapColorLinear",this.bufferData.mapColorLinear),e.setUniforms({materialBuffer:this._matBufferTex,materialBufferColumns:this._materialBufferColumnsLog})}dispose(e){this.texture?.dispose(e),this._matBufferTex.dispose(e)}}class Si extends Error{constructor(e){super(e),this.name="BvhWorkerUnavailableError"}}class ma extends Error{constructor(){super("BVH worker pool was disposed."),this.name="BvhWorkerDisposedError"}}function xs(i){if(i!=="auto"){if(!Number.isSafeInteger(i)||i<1)throw new RangeError('bvhWorkerCount must be "auto" or a positive safe integer.');return i}const e=typeof navigator>"u"?2:navigator.hardwareConcurrency;return Number.isFinite(e)?Math.max(1,Math.min(4,Math.floor(e)-1)):1}class rd{worker;nextId=0;pending=new Map;failed=!1;constructor(e){this.worker=e,e.onmessage=({data:t})=>{const a=this.pending.get(t.id);a&&(this.pending.delete(t.id),"error"in t?a.reject(new Error(t.error)):a.resolve(t.bvh))},e.onerror=t=>{t.preventDefault(),this.fail(new Si(t.message||"BVH worker failed."))},e.onmessageerror=()=>this.fail(new Si("Unable to receive BVH worker result."))}fail(e){this.failed||(this.failed=!0,this.worker.onmessage=this.worker.onerror=this.worker.onmessageerror=null,this.worker.terminate(),this.pending.forEach(t=>t.reject(e)),this.pending.clear())}dispose(){this.fail(new ma)}build(e){if(this.failed)return Promise.reject(new Si("BVH worker is unavailable."));const t=this.nextId++;return new Promise((a,r)=>{this.pending.set(t,{resolve:a,reject:r});try{const n={...e.position,array:e.position.array.slice()},s={...e.indices,array:e.indices.array.slice()},o=e.normal&&{...e.normal,array:e.normal.array.slice()},l=e.trianglesDisplacement?.slice(),c=[n.array.buffer,s.array.buffer];o&&c.push(o.array.buffer),l&&c.push(l.buffer),this.worker.postMessage({...e,id:t,position:n,indices:s,normal:o,trianglesDisplacement:l},c)}catch(n){this.fail(new Si(n instanceof Error?n.message:String(n)))}})}}class Ss{size;slots=[];queue=[];stopped;constructor(e){this.size=e,xs(e)}build(e){return this.stopped?Promise.reject(this.stopped):new Promise((t,a)=>{this.queue.push({request:e,resolve:t,reject:a}),this.dispatch()})}stop(e){this.stopped??=e;for(const t of this.queue.splice(0))t.reject(this.stopped)}dispatch(){for(;this.queue.length&&!this.stopped;){let e=this.slots.find(r=>!r.busy);if(!e){if(this.slots.length>=this.size)return;try{e={client:new rd(new Worker(new URL(""+new URL("bvh.worker-DV9symHW.js",import.meta.url).href,import.meta.url),{type:"module"})),busy:!1},this.slots.push(e)}catch(r){this.stop(new Si(r instanceof Error?r.message:String(r)));return}}const t=this.queue.shift(),a=e;a.busy=!0,a.client.build(t.request).then(t.resolve,r=>{r instanceof Si&&this.stop(r),t.reject(r)}).finally(()=>{a.busy=!1,this.dispatch()})}}dispose(){this.stop(new ma);for(const e of this.slots)e.client.dispose();this.slots=[]}}function Wo(){return typeof Worker<"u"}async function nd(i,e=0,t,a="builtin",r="bvh2",n=!1,s){const o=s??new Ss(1);try{return await o.build({position:i.position,normal:t?i.normal:void 0,indices:i.indices,dynamic:i.dynamic,builder:a,layout:r,displacementScale:e,trianglesDisplacement:t,spatialSplits:n})}finally{s||o.dispose()}}const Qi=["webgpu","webgl"],Cr=[{key:"bvhBuilder",default:"builtin",kind:"bvh",backends:Qi,parameter:"builder"},{key:"bvhLayout",default:"bvh2",kind:"bvh",backends:Qi,parameter:"layout"},{key:"bvhSpatialSplits",default:!1,kind:"bvh",backends:Qi,parameter:"spatialSplits"},{key:"bvhWorkerCount",default:"auto",kind:"bvh",backends:Qi,normalize:xs},{key:"textureAtlasBudgetBytes",default:Wi,kind:"resources",backends:Qi}];function sd(i){return Object.fromEntries(Cr.flatMap(e=>"parameter"in e?[[e.parameter,i[e.key]]]:[]))}function od(i,e){return JSON.stringify(Cr.filter(t=>t.kind===e&&!("normalize"in t)).map(t=>i[t.key]))}function ld(i){const e=Cr.find(t=>"normalize"in t);return"normalize"in e?e.normalize(i.bvhWorkerCount):1}function un(i){const e=Cr.find(t=>t.kind==="resources");return i[e.key]}const cd={maxStorageBuffersPerShaderStage:8,maxStorageBufferBindingSize:12288,maxBufferSize:12288,maxSampledTexturesPerShaderStage:8,maxStorageTexturesPerShaderStage:1,maxComputeWorkgroupStorageSize:0,maxComputeWorkgroupSizeX:64,maxComputeWorkgroupSizeY:16,maxComputeInvocationsPerWorkgroup:256,maxBindGroups:4};function jo(i){const e=[];for(const[t,a]of Object.entries(cd)){const r=i.limits[t];(typeof r!="number"||r<a)&&e.push(`${t}: requires ${a}, actual ${r}`)}if(e.length)throw new Error(`GPUDevice does not meet MuTracer requirements:
${e.join(`
`)}`)}function Ho(i){const e=[];for(const r of["timestamp-query","bgra8unorm-storage","shader-f16","subgroups","texture-formats-tier1","texture-formats-tier2","float32-filterable"])i.features.has(r)&&e.push(r);const t=i.limits,a={};for(const r of["maxComputeWorkgroupStorageSize","maxComputeWorkgroupsPerDimension","maxStorageBufferBindingSize","maxStorageBuffersPerShaderStage","maxSampledTexturesPerShaderStage","maxStorageTexturesPerShaderStage","maxBufferSize","maxTextureArrayLayers","maxComputeWorkgroupSizeX","maxComputeInvocationsPerWorkgroup"])a[r]=t[r];return{requiredFeatures:e,requiredLimits:a}}const Kc=65536,or=10;function Zc(i){for(const[e,t]of[["sampling-resource-table","resource_table"],["chromium-experimental-sampling-resource-table","chromium_experimental_resource_table"]])if(i.has(e))return{feature:e,enable:t}}function Ms(i,e=0){if(i.limits.maxStorageBuffersPerShaderStage<9)return"Bindless textures require 9 storage buffers per shader stage.";if(e+or>Kc)return"Scene exceeds resource-table slot capacity.";const t=Math.max(1,e)*48;if(t>i.limits.maxStorageBufferBindingSize||t>i.limits.maxBufferSize)return"Texture metadata exceeds device buffer limits."}function Jc(i,e){return i.createResourceTable({size:e,label:"Material textures"})}function qa(i,e){i.setResourceTable(e)}function fn(i){return{...i,usesResourceTable:!0}}const Vo=new WeakMap;function ud(i,e){let t=Vo.get(i);return t||(t=fd(i,e),Vo.set(i,t)),t}async function fd(i,e){const t=Ms(i);if(t)return t;if(typeof i.createResourceTable!="function")return"Resource-table API is unavailable.";let a;const r=[],n=[];i.pushErrorScope("validation");let s;try{a=Jc(i,3);for(let m=0;m<2;m++){const _=i.createTexture({size:[1,1],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});r.push(_),i.queue.writeTexture({texture:_},new Uint8Array(m?[0,255,0,255]:[255,0,0,255]),{bytesPerRow:4},[1,1]),a.update(m,_.createView())}a.update(2,i.createSampler({minFilter:"linear",magFilter:"linear"}));const l=i.createShaderModule({code:`enable ${e.enable};
@group(0) @binding(0) var<storage, read_write> result: array<vec4f>;
@compute @workgroup_size(2) fn main(@builtin(local_invocation_index) index: u32) {
  let tex = getResource<texture_2d<f32>>(index);
  let samp = getResource<sampler>(2);
  result[index] = textureSampleLevel(tex, samp, vec2f(0.5), 0.0);
}`}),c=await i.createComputePipelineAsync({layout:"auto",compute:{module:l}}),u=i.createBuffer({size:32,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC}),f=i.createBuffer({size:32,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});n.push(u,f);const h=i.createBindGroup({layout:c.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:u}}]}),d=i.createCommandEncoder(),p=d.beginComputePass();p.setPipeline(c),qa(p,a),p.setBindGroup(0,h),p.dispatchWorkgroups(1),p.end(),d.copyBufferToBuffer(u,0,f,0,32),i.queue.submit([d.finish()]),await f.mapAsync(GPUMapMode.READ);const g=new Float32Array(f.getMappedRange());[1,0,0,1,0,1,0,1].some((m,_)=>g[_]!==m)&&(s="Resource-table sampling probe returned incorrect pixels."),f.unmap()}catch(l){s=l instanceof Error?l.message:String(l)}finally{a?.destroy(),r.forEach(l=>l.destroy()),n.forEach(l=>l.destroy())}const o=await i.popErrorScope();return s??o?.message}function Ya(i){const e=i.clone(),t=i.transform;return e.transform=(t instanceof Float32Array,t.slice()),e}const Ia=["depth","position","roughness","diffuseAlbedo","specularAlbedo","id","motion","diffuseColor","specularColor","centerNormal","centerDepth","centerPosition"],Xa=4,hd=24,dd=384,qo=3584;function Qc(i){return i==="id"||i==="motion"||i==="centerNormal"||i==="centerDepth"||i==="centerPosition"}const pd=31|dd,eu=["depth","diffuseColor","specularColor"],ea={accumulatedBytes:64,centerBytes:32,primaryBytes:32};function lr(i){return i==="diffuseColor"?3:i==="specularColor"?4:Ia.indexOf(i)}function vt(i){let e=0;for(const t of i){const a=Ia.indexOf(t);if(a<0)throw new RangeError(`Unknown AOV: ${t}`);e|=1<<a}if(e&8&&e&128)throw new RangeError("diffuseAlbedo and diffuseColor cannot be requested together");if(e&16&&e&256)throw new RangeError("specularAlbedo and specularColor cannot be requested together");return e}class md{captureDeformation;frame;instances=new Map;constructor(e=!1){this.captureDeformation=e}clear(){this.frame=void 0,this.instances.clear()}previous(e){const t=this.frame;return t&&t.width===e.width&&t.height===e.height?t:void 0}match(e,t){const a=this.previous(e)?this.instances.get(`${t.object}:${t.instance}`):void 0;return a&&a.topology===t.topology?a:void 0}positions(e,t){return this.previous(e)?.geometryPositions?.get(t)}accept(e){const t=this.frame?.geometryPositions,a=this.frame?.geometryVersions,r=this.captureDeformation&&e.geometryPositions?new Map([...e.geometryPositions].map(([n,s])=>[n,a?.get(n)===e.geometryVersions?.get(n)?t?.get(n)??s.slice():s.slice()])):void 0;this.frame={...e,cameraEye:e.cameraEye?.slice(),cameraForward:e.cameraForward?.slice(),viewProjection:e.viewProjection.slice(),instances:e.instances.map(n=>({...n,transform:n.transform.slice()})),geometryPositions:r,geometryVersions:this.captureDeformation?new Map(e.geometryVersions):void 0},this.instances.clear();for(const n of this.frame.instances)this.instances.set(`${n.object}:${n.instance}`,n)}}const gd={depthRange:[0,10],positionScale:1,motionScale:16,idComponent:"object"},tu=["object","instance","material","primitive"];function Kt(i){return Ia.find(e=>e===i)}function iu(i){const e=i.depthRange;if(!Array.isArray(e)||e.length!==2||!e.every(Number.isFinite)||e[0]<0||e[1]<=e[0])throw new RangeError("aovDepthRange requires 0 <= near < far");if(!e.map(Math.fround).every(Number.isFinite)||Math.fround(e[1])<=Math.fround(e[0]))throw new RangeError("aovDepthRange must remain finite and increasing in float32");for(const t of[i.positionScale,i.motionScale])if(!Number.isFinite(t)||!Number.isFinite(Math.fround(t))||Math.fround(t)<=0)throw new RangeError("AOV display scales must be finite and positive in float32");if(!tu.includes(i.idComponent))throw new RangeError("Unknown AOV ID component")}function vd(i,e,t,a,r,n){iu(r);const s=new Uint32Array(12),o=new Float32Array(s.buffer);return s.set([i,e,t,lr(a)]),o.set([...r.depthRange,r.positionScale,r.motionScale],4),s[8]=tu.indexOf(r.idComponent),s[9]=+n,s}const tt=["webgpu","webgl"],_d={toneMapping:{key:"toneMapping",default:"agx",kind:"display",backends:tt,group:"toneMapping",parameter:"toneMapping"},toneMappingExposure:{key:"toneMappingExposure",default:1,kind:"display",backends:tt,group:"toneMapping",parameter:"exposure"},contrast:{key:"contrast",default:1,kind:"display",backends:tt,group:"toneMapping",parameter:"contrast"},saturation:{key:"saturation",default:1,kind:"display",backends:tt,group:"toneMapping",parameter:"saturation"},temperature:{key:"temperature",default:0,kind:"display",backends:tt,group:"toneMapping",parameter:"temperature"},tint:{key:"tint",default:0,kind:"display",backends:tt,group:"toneMapping",parameter:"tint"},vignette:{key:"vignette",default:0,kind:"display",backends:tt,group:"toneMapping",parameter:"vignette"},bloomIntensity:{key:"bloomIntensity",default:0,kind:"display",backends:tt,group:"bloom",parameter:"intensity"},bloomThreshold:{key:"bloomThreshold",default:1,kind:"display",backends:tt,group:"bloom",parameter:"threshold"},bloomRadius:{key:"bloomRadius",default:.6,kind:"display",backends:tt,group:"bloom",parameter:"radius"},hdrOutputEnabled:{key:"hdrOutputEnabled",default:!1,kind:"display",backends:["webgpu"],group:"hdr",parameter:"enabled"},aovDepthRange:{key:"aovDepthRange",default:[0,10],kind:"display",backends:tt,group:"aov",parameter:"depthRange"},aovPositionScale:{key:"aovPositionScale",default:1,kind:"display",backends:tt,group:"aov",parameter:"positionScale"},aovMotionScale:{key:"aovMotionScale",default:16,kind:"display",backends:tt,group:"aov",parameter:"motionScale"},aovIdComponent:{key:"aovIdComponent",default:"object",kind:"display",backends:tt,group:"aov",parameter:"idComponent"},channel:{key:"channel",default:"final",kind:"display",backends:tt,group:"channel",parameter:"channel"},shadowCatcherColor:{key:"shadowCatcherColor",default:[0,0,0],kind:"display",backends:tt,group:"catcher",parameter:"color"},shadowCatcherAlpha:{key:"shadowCatcherAlpha",default:1,kind:"display",backends:tt,group:"catcher",parameter:"alpha"}},ws=Object.values(_d);function yd(i){return JSON.stringify(ws.map(e=>i[e.key]))}const bd=ws.filter(i=>i.group!=="channel"&&i.group!=="aov");function xd(i){return JSON.stringify(bd.map(e=>i[e.key]))}function Sd(i,e){const t=new Map;for(const a of ws){let r=t.get(a.group);r||t.set(a.group,r={}),r[a.parameter]=i[a.key]}e.setToneMappingParams(t.get("toneMapping")),e.setBloomParams(t.get("bloom")),e.setHDROutputEnabled?.(t.get("hdr").enabled),e.setOutput(t.get("channel").channel),e.setAovDisplayOptions?.(t.get("aov")),e.setShadowCatcherParams(t.get("catcher").color,t.get("catcher").alpha)}class As{engine;canvas;toneMapping="agx";toneMappingExposure=1;contrast=1;saturation=1;temperature=0;tint=0;vignette=0;bloomIntensity=0;bloomThreshold=1;bloomRadius=.6;hdrOutputEnabled=!1;channel="final";aovDepthRange=[0,10];aovPositionScale=1;aovMotionScale=16;aovIdComponent="object";shadowCatcherColor=[0,0,0];shadowCatcherAlpha=1;constructor(e,t){this.engine=e,this.canvas=t}static _create(e,t){return new As(e,t)}_snapshotSettings(){return{toneMapping:this.toneMapping,toneMappingExposure:this.toneMappingExposure,contrast:this.contrast,saturation:this.saturation,temperature:this.temperature,tint:this.tint,vignette:this.vignette,bloomIntensity:this.bloomIntensity,bloomThreshold:this.bloomThreshold,bloomRadius:this.bloomRadius,hdrOutputEnabled:this.hdrOutputEnabled,channel:this.channel,aovDepthRange:[...this.aovDepthRange],aovPositionScale:this.aovPositionScale,aovMotionScale:this.aovMotionScale,aovIdComponent:this.aovIdComponent,shadowCatcherColor:[...this.shadowCatcherColor],shadowCatcherAlpha:this.shadowCatcherAlpha}}_withSettings(e,t){const a=this._snapshotSettings();Object.assign(this,e);try{return t()}finally{Object.assign(this,a)}}setSize(e,t){if(!Number.isFinite(e)||!Number.isFinite(t)||e<1||t<1)throw new Error("Display dimensions must be positive.");e=Math.round(e),t=Math.round(t),this.canvas.width!==e&&(this.canvas.width=e),this.canvas.height!==t&&(this.canvas.height=t)}_filterSettings=new WeakMap;settings=new WeakMap;_configure(e){if(e._engine!==this.engine)throw new Error("Render belongs to another engine.");const t=e._output;if(!t)return;const a=Kt(this.channel);if(!a&&!["final","normal","albedo","shadow","shadowCatcher"].includes(this.channel))throw new RangeError("Unknown display channel");if(a&&!e.aovs.includes(a))throw new Error(`AOV ${a} is not enabled on the selected render`);iu({depthRange:this.aovDepthRange,positionScale:this.aovPositionScale,motionScale:this.aovMotionScale,idComponent:this.aovIdComponent});const r=yd(this),n=xd(this),s=this.settings.get(e);s!==r&&(this.settings.set(e,r),s!==void 0&&this._filterSettings.get(e)!==n&&e._displayChanged(),this._filterSettings.set(e,n)),t.activate(),Sd(this,t)}_postProcesses=[];_warnedPostProcess=!1;addPostProcess(e,t={}){const a={pass:e,options:{...t}};return this._postProcesses.push(a),this.engine.backend==="webgl"&&this.warnPostProcess(),()=>{const r=this._postProcesses.indexOf(a);r>=0&&this._postProcesses.splice(r,1)}}warnPostProcess(){this._warnedPostProcess||(this._warnedPostProcess=!0,console.warn("Display post-processing requires WebGPU; passes are ignored on WebGL."))}compose(e,t=!1){if(e._engine!==this.engine)throw new Error("Render belongs to another engine.");const a=e._output;if(!a)return;const r=Kt(this.channel);if(!(!r&&!a.presentationComplete)){if(r&&!e.aovs.includes(r))throw new Error(`AOV ${r} is not enabled on the selected render`);if(!(r&&a.aovReady&&!a.aovReady(r))){this._configure(e),a.drawPostProcess(),this._postProcesses.length&&this.engine.backend==="webgl"&&this.warnPostProcess();try{a.applyPostProcesses?.(this._postProcesses.map(n=>n.pass),e,this._postProcesses.map(n=>n.options),t?e._exportCrop:void 0)}catch(n){a.applyPostProcesses?.([],e,[],t?e._exportCrop:void 0),this.engine._notifyError(n)}return a}}}present(e){if("_temporalFrame"in e){if(this.channel!=="final")throw new Error("AOV display channels do not accept temporal frames.");return e._withPresentation(s=>this.present(s))?e:void 0}if(e._engine!==this.engine)throw new Error("Render belongs to another engine.");const t=this.channel==="final"&&e.fallback?e._presentable:e._completeFor(this.channel),a=e.fallback,r=t?e:a&&(this.channel==="final"?a._presentable:a._completeFor(this.channel))?a:void 0;if(!r)return;const n=this.compose(r);if(n)return this.engine._present(n),r}async toBlob(e,t={}){if("_temporalFrame"in e){if(this.channel!=="final")throw new Error("AOV display channels do not accept temporal frames.");return e._withPresentation(c=>this.toBlob(c,t))}const a=this.compose(e,!0);if(!a)throw new Error("Render has no complete image.");const r=await a.readPresentation(),n=this.engine.backend==="webgpu"?r:e._cropOutput(r),s=fi(n.width,n.height,"convertToBlob"in this.canvas),o=s.getContext("2d");if(!o)throw new Error("The image encoding context is not available.");const l=new Uint8ClampedArray(n.data.length);for(let c=0;c<l.length;c++)l[c]=Math.round(Math.min(1,Math.max(0,n.data[c]))*255);return o.putImageData(new ImageData(l,n.width,n.height),0,0),"convertToBlob"in s?s.convertToBlob({type:t.type??"image/png",quality:t.quality}):new Promise((c,u)=>s.toBlob(f=>f?c(f):u(new Error("The image could not be encoded")),t.type??"image/png",t.quality))}}class Es{listeners=new Map;on(e,t){let a=this.listeners.get(e);return a||this.listeners.set(e,a=new Set),a.add(t),()=>{a.delete(t)}}emit(e,t){for(const a of[...this.listeners.get(e)??[]])try{a(t)}catch(r){console.error("Event listener failed.",r)}}clear(){this.listeners.clear()}}function re(i,e){if(!Array.isArray(i)&&!ArrayBuffer.isView(i))return!1;const t=i;if(!Array.isArray(e)||t.length!==e.length)return!1;for(let a=0;a<t.length;a++)if(!Object.is(t[a],e[a]))return!1;return!0}function au(i,e){{const t=i.baseWeight,a=e[0];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.baseColor,a=e[1];if(Array.isArray(t)||ArrayBuffer.isView(t)){const r=t;if(!Array.isArray(a)||r.length!==a.length)return!1;for(let n=0;n<r.length;n++)if(!Object.is(r[n],a[n]))return!1}else if(!Object.is(t,a))return!1}{const t=i.baseDiffuseRoughness,a=e[2];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.baseMetalness,a=e[3];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.specularWeight,a=e[4];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.specularColor,a=e[5];if(Array.isArray(t)||ArrayBuffer.isView(t)){const r=t;if(!Array.isArray(a)||r.length!==a.length)return!1;for(let n=0;n<r.length;n++)if(!Object.is(r[n],a[n]))return!1}else if(!Object.is(t,a))return!1}{const t=i.specularRoughness,a=e[6];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.specularIor,a=e[7];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.specularAnisotropy,a=e[8];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.transmissionWeight,a=e[9];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.transmissionColor,a=e[10];if(Array.isArray(t)||ArrayBuffer.isView(t)){const r=t;if(!Array.isArray(a)||r.length!==a.length)return!1;for(let n=0;n<r.length;n++)if(!Object.is(r[n],a[n]))return!1}else if(!Object.is(t,a))return!1}{const t=i.transmissionDepth,a=e[11];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.transmissionScatter,a=e[12];if(Array.isArray(t)||ArrayBuffer.isView(t)){const r=t;if(!Array.isArray(a)||r.length!==a.length)return!1;for(let n=0;n<r.length;n++)if(!Object.is(r[n],a[n]))return!1}else if(!Object.is(t,a))return!1}{const t=i.transmissionScatterAnisotropy,a=e[13];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.transmissionDispersionScale,a=e[14];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.transmissionDispersionAbbeNumber,a=e[15];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.subsurfaceWeight,a=e[16];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.subsurfaceColor,a=e[17];if(Array.isArray(t)||ArrayBuffer.isView(t)){const r=t;if(!Array.isArray(a)||r.length!==a.length)return!1;for(let n=0;n<r.length;n++)if(!Object.is(r[n],a[n]))return!1}else if(!Object.is(t,a))return!1}{const t=i.subsurfaceRadius,a=e[18];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.subsurfaceRadiusScale,a=e[19];if(Array.isArray(t)||ArrayBuffer.isView(t)){const r=t;if(!Array.isArray(a)||r.length!==a.length)return!1;for(let n=0;n<r.length;n++)if(!Object.is(r[n],a[n]))return!1}else if(!Object.is(t,a))return!1}{const t=i.subsurfaceAnisotropy,a=e[20];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.fuzzWeight,a=e[21];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.fuzzColor,a=e[22];if(Array.isArray(t)||ArrayBuffer.isView(t)){const r=t;if(!Array.isArray(a)||r.length!==a.length)return!1;for(let n=0;n<r.length;n++)if(!Object.is(r[n],a[n]))return!1}else if(!Object.is(t,a))return!1}{const t=i.fuzzRoughness,a=e[23];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.coatWeight,a=e[24];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.coatColor,a=e[25];if(Array.isArray(t)||ArrayBuffer.isView(t)){const r=t;if(!Array.isArray(a)||r.length!==a.length)return!1;for(let n=0;n<r.length;n++)if(!Object.is(r[n],a[n]))return!1}else if(!Object.is(t,a))return!1}{const t=i.coatRoughness,a=e[26];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.coatAnisotropy,a=e[27];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.coatIor,a=e[28];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.coatDarkening,a=e[29];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.thinFilmWeight,a=e[30];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.thinFilmThickness,a=e[31];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.thinFilmIor,a=e[32];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.emissionColor,a=e[33];if(Array.isArray(t)||ArrayBuffer.isView(t)){const r=t;if(!Array.isArray(a)||r.length!==a.length)return!1;for(let n=0;n<r.length;n++)if(!Object.is(r[n],a[n]))return!1}else if(!Object.is(t,a))return!1}{const t=i.emissionLuminance,a=e[34];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.opacity,a=e[35];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.thinWalled,a=e[36];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.doubleSided,a=e[37];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.alphaMode,a=e[38];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.alphaCutoff,a=e[39];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.normalScale,a=e[40];if(Array.isArray(t)||ArrayBuffer.isView(t)){const r=t;if(!Array.isArray(a)||r.length!==a.length)return!1;for(let n=0;n<r.length;n++)if(!Object.is(r[n],a[n]))return!1}else if(!Object.is(t,a))return!1}{const t=i.shadowCatcher,a=e[41];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.unlit,a=e[42];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.bevelSize,a=e[43];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.mapAlphaUsage,a=e[44];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.uvProjection,a=e[45];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.uvProjectionScale,a=e[46];if(Array.isArray(t)||ArrayBuffer.isView(t)){const r=t;if(!Array.isArray(a)||r.length!==a.length)return!1;for(let n=0;n<r.length;n++)if(!Object.is(r[n],a[n]))return!1}else if(!Object.is(t,a))return!1}{const t=i.displacementUvProjection,a=e[47];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.displacementUvProjectionScale,a=e[48];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.displacementScale,a=e[49];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.displacementStepSize,a=e[50];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.thinFilmThicknessMinimum,a=e[51];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.thinFilmMapChannel,a=e[52];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.specularAnisotropyRotation,a=e[53];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.coatAnisotropyRotation,a=e[54];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.specularAnisotropyModel,a=e[55];if(!Object.is(t,a)&&!re(t,a))return!1}{const t=i.coatNormalScale,a=e[56];if(Array.isArray(t)||ArrayBuffer.isView(t)){const r=t;if(!Array.isArray(a)||r.length!==a.length)return!1;for(let n=0;n<r.length;n++)if(!Object.is(r[n],a[n]))return!1}else if(!Object.is(t,a))return!1}{const t=i.displacementBias,a=e[57];if(!Object.is(t,a)&&!re(t,a))return!1}return!0}function Md(i,e){let t=0;{const a=i.map;if(typeof a!="number"){if(a){if(e[t++]!==a||e[t++]!==a.version||e[t++]!==a.image||e[t++]!==a.flipY||e[t++]!==a.uvScale||e[t++]!==a.uvOffset||e[t++]!==a.uvChannel||e[t++]!==a.wrapS||e[t++]!==a.wrapT||e[t++]!==a.colorSpace||e[t++]!==a.normalMapFrame)return!0}else if(e[t++]!==void 0)return!0}}{const a=i.alphaMap;if(typeof a!="number"){if(a){if(e[t++]!==a||e[t++]!==a.version||e[t++]!==a.image||e[t++]!==a.flipY||e[t++]!==a.uvScale||e[t++]!==a.uvOffset||e[t++]!==a.uvChannel||e[t++]!==a.wrapS||e[t++]!==a.wrapT||e[t++]!==a.colorSpace||e[t++]!==a.normalMapFrame)return!0}else if(e[t++]!==void 0)return!0}}{const a=i.emissiveMap;if(typeof a!="number"){if(a){if(e[t++]!==a||e[t++]!==a.version||e[t++]!==a.image||e[t++]!==a.flipY||e[t++]!==a.uvScale||e[t++]!==a.uvOffset||e[t++]!==a.uvChannel||e[t++]!==a.wrapS||e[t++]!==a.wrapT||e[t++]!==a.colorSpace||e[t++]!==a.normalMapFrame)return!0}else if(e[t++]!==void 0)return!0}}{const a=i.normalMap;if(typeof a!="number"){if(a){if(e[t++]!==a||e[t++]!==a.version||e[t++]!==a.image||e[t++]!==a.flipY||e[t++]!==a.uvScale||e[t++]!==a.uvOffset||e[t++]!==a.uvChannel||e[t++]!==a.wrapS||e[t++]!==a.wrapT||e[t++]!==a.colorSpace||e[t++]!==a.normalMapFrame)return!0}else if(e[t++]!==void 0)return!0}}{const a=i.metallicRoughnessMap;if(typeof a!="number"){if(a){if(e[t++]!==a||e[t++]!==a.version||e[t++]!==a.image||e[t++]!==a.flipY||e[t++]!==a.uvScale||e[t++]!==a.uvOffset||e[t++]!==a.uvChannel||e[t++]!==a.wrapS||e[t++]!==a.wrapT||e[t++]!==a.colorSpace||e[t++]!==a.normalMapFrame)return!0}else if(e[t++]!==void 0)return!0}}{const a=i.roughnessMap;if(typeof a!="number"){if(a){if(e[t++]!==a||e[t++]!==a.version||e[t++]!==a.image||e[t++]!==a.flipY||e[t++]!==a.uvScale||e[t++]!==a.uvOffset||e[t++]!==a.uvChannel||e[t++]!==a.wrapS||e[t++]!==a.wrapT||e[t++]!==a.colorSpace||e[t++]!==a.normalMapFrame)return!0}else if(e[t++]!==void 0)return!0}}{const a=i.metalnessMap;if(typeof a!="number"){if(a){if(e[t++]!==a||e[t++]!==a.version||e[t++]!==a.image||e[t++]!==a.flipY||e[t++]!==a.uvScale||e[t++]!==a.uvOffset||e[t++]!==a.uvChannel||e[t++]!==a.wrapS||e[t++]!==a.wrapT||e[t++]!==a.colorSpace||e[t++]!==a.normalMapFrame)return!0}else if(e[t++]!==void 0)return!0}}{const a=i.transmissionMap;if(typeof a!="number"){if(a){if(e[t++]!==a||e[t++]!==a.version||e[t++]!==a.image||e[t++]!==a.flipY||e[t++]!==a.uvScale||e[t++]!==a.uvOffset||e[t++]!==a.uvChannel||e[t++]!==a.wrapS||e[t++]!==a.wrapT||e[t++]!==a.colorSpace||e[t++]!==a.normalMapFrame)return!0}else if(e[t++]!==void 0)return!0}}{const a=i.thinFilmMap;if(typeof a!="number"){if(a){if(e[t++]!==a||e[t++]!==a.version||e[t++]!==a.image||e[t++]!==a.flipY||e[t++]!==a.uvScale||e[t++]!==a.uvOffset||e[t++]!==a.uvChannel||e[t++]!==a.wrapS||e[t++]!==a.wrapT||e[t++]!==a.colorSpace||e[t++]!==a.normalMapFrame)return!0}else if(e[t++]!==void 0)return!0}}{const a=i.displacementMap;if(typeof a!="number"){if(a){if(e[t++]!==a||e[t++]!==a.version||e[t++]!==a.image||e[t++]!==a.flipY||e[t++]!==a.uvScale||e[t++]!==a.uvOffset||e[t++]!==a.uvChannel||e[t++]!==a.wrapS||e[t++]!==a.wrapT||e[t++]!==a.colorSpace||e[t++]!==a.normalMapFrame)return!0}else if(e[t++]!==void 0)return!0}}{const a=i.coatWeightMap;if(typeof a!="number"){if(a){if(e[t++]!==a||e[t++]!==a.version||e[t++]!==a.image||e[t++]!==a.flipY||e[t++]!==a.uvScale||e[t++]!==a.uvOffset||e[t++]!==a.uvChannel||e[t++]!==a.wrapS||e[t++]!==a.wrapT||e[t++]!==a.colorSpace||e[t++]!==a.normalMapFrame)return!0}else if(e[t++]!==void 0)return!0}}{const a=i.coatRoughnessMap;if(typeof a!="number"){if(a){if(e[t++]!==a||e[t++]!==a.version||e[t++]!==a.image||e[t++]!==a.flipY||e[t++]!==a.uvScale||e[t++]!==a.uvOffset||e[t++]!==a.uvChannel||e[t++]!==a.wrapS||e[t++]!==a.wrapT||e[t++]!==a.colorSpace||e[t++]!==a.normalMapFrame)return!0}else if(e[t++]!==void 0)return!0}}{const a=i.fuzzColorMap;if(typeof a!="number"){if(a){if(e[t++]!==a||e[t++]!==a.version||e[t++]!==a.image||e[t++]!==a.flipY||e[t++]!==a.uvScale||e[t++]!==a.uvOffset||e[t++]!==a.uvChannel||e[t++]!==a.wrapS||e[t++]!==a.wrapT||e[t++]!==a.colorSpace||e[t++]!==a.normalMapFrame)return!0}else if(e[t++]!==void 0)return!0}}{const a=i.fuzzRoughnessMap;if(typeof a!="number"){if(a){if(e[t++]!==a||e[t++]!==a.version||e[t++]!==a.image||e[t++]!==a.flipY||e[t++]!==a.uvScale||e[t++]!==a.uvOffset||e[t++]!==a.uvChannel||e[t++]!==a.wrapS||e[t++]!==a.wrapT||e[t++]!==a.colorSpace||e[t++]!==a.normalMapFrame)return!0}else if(e[t++]!==void 0)return!0}}{const a=i.specularWeightMap;if(typeof a!="number"){if(a){if(e[t++]!==a||e[t++]!==a.version||e[t++]!==a.image||e[t++]!==a.flipY||e[t++]!==a.uvScale||e[t++]!==a.uvOffset||e[t++]!==a.uvChannel||e[t++]!==a.wrapS||e[t++]!==a.wrapT||e[t++]!==a.colorSpace||e[t++]!==a.normalMapFrame)return!0}else if(e[t++]!==void 0)return!0}}{const a=i.specularColorMap;if(typeof a!="number"){if(a){if(e[t++]!==a||e[t++]!==a.version||e[t++]!==a.image||e[t++]!==a.flipY||e[t++]!==a.uvScale||e[t++]!==a.uvOffset||e[t++]!==a.uvChannel||e[t++]!==a.wrapS||e[t++]!==a.wrapT||e[t++]!==a.colorSpace||e[t++]!==a.normalMapFrame)return!0}else if(e[t++]!==void 0)return!0}}{const a=i.anisotropyMap;if(typeof a!="number"){if(a){if(e[t++]!==a||e[t++]!==a.version||e[t++]!==a.image||e[t++]!==a.flipY||e[t++]!==a.uvScale||e[t++]!==a.uvOffset||e[t++]!==a.uvChannel||e[t++]!==a.wrapS||e[t++]!==a.wrapT||e[t++]!==a.colorSpace||e[t++]!==a.normalMapFrame)return!0}else if(e[t++]!==void 0)return!0}}{const a=i.coatNormalMap;if(typeof a!="number"){if(a){if(e[t++]!==a||e[t++]!==a.version||e[t++]!==a.image||e[t++]!==a.flipY||e[t++]!==a.uvScale||e[t++]!==a.uvOffset||e[t++]!==a.uvChannel||e[t++]!==a.wrapS||e[t++]!==a.wrapT||e[t++]!==a.colorSpace||e[t++]!==a.normalMapFrame)return!0}else if(e[t++]!==void 0)return!0}}return t!==e.length}function la(i,e){return i===void 0||e===void 0?i===void 0&&e===void 0:i===e}function wd(i,e){return i===void 0||e===void 0?i===void 0&&e===void 0:i===e}function Ad(i,e){return i instanceof Uint16Array?e instanceof Uint16Array&&i===e:e instanceof Uint16Array?!1:i===e}function hn(i){return i instanceof Uint16Array,i.length}function Ed(i,e,t){if(i instanceof Float32Array){for(let a=0;a<16;a++)if(!Object.is(i[a],e[t+a]))return!1}else for(let a=0;a<16;a++)if(!Object.is(i[a],e[t+a]))return!1;return!0}function Pd(i,e,t){i instanceof Float32Array,e.set(i,t)}class Td{position;positionSize;normal;normalSize;indices;indicesLength;indicesSize;tangent=void 0;tangentSize=0;uv=void 0;uvSize=0;uv1=void 0;uv1Size=0;color=void 0;colorSize=0;materialIndex=void 0;materialIndexSize=0;lengths=[0,0,0,0,0,0,0];constructor(e){this.position=e.position.array,this.positionSize=e.position.itemSize,this.normal=e.normal.array,this.normalSize=e.normal.itemSize,this.indices=e.indices.array,this.indicesLength=hn(e.indices.array),this.indicesSize=e.indices.itemSize,this.capture(e)}capture(e){this.position=e.position.array,this.positionSize=e.position.itemSize,this.normal=e.normal.array,this.normalSize=e.normal.itemSize,this.indices=e.indices.array,this.indicesLength=hn(e.indices.array),this.indicesSize=e.indices.itemSize;const t=e.tangent,a=e.uv,r=e.uv1,n=e.color,s=e.materialIndex;this.tangent=t?t.array:void 0,this.tangentSize=t?t.itemSize:0,this.uv=a?a.array:void 0,this.uvSize=a?a.itemSize:0,this.uv1=r?r.array:void 0,this.uv1Size=r?r.itemSize:0,this.color=n?n.array:void 0,this.colorSize=n?n.itemSize:0,this.materialIndex=s?s.array:void 0,this.materialIndexSize=s?s.itemSize:0;const o=this.lengths;o[0]=e.position.array.length,o[1]=e.normal.array.length,o[2]=t?t.array.length:-1,o[3]=a?a.array.length:-1,o[4]=r?r.array.length:-1,o[5]=n?n.array.length:-1,o[6]=s?s.array.length:-1}matches(e){const t=e.tangent,a=e.uv,r=e.uv1,n=e.color,s=e.materialIndex,o=this.lengths;return this.position===e.position.array&&this.positionSize===e.position.itemSize&&o[0]===e.position.array.length&&this.normal===e.normal.array&&this.normalSize===e.normal.itemSize&&o[1]===e.normal.array.length&&Ad(this.indices,e.indices.array)&&this.indicesLength===hn(e.indices.array)&&this.indicesSize===e.indices.itemSize&&la(this.tangent,t?t.array:void 0)&&this.tangentSize===(t?t.itemSize:0)&&o[2]===(t?t.array.length:-1)&&la(this.uv,a?a.array:void 0)&&this.uvSize===(a?a.itemSize:0)&&o[3]===(a?a.array.length:-1)&&la(this.uv1,r?r.array:void 0)&&this.uv1Size===(r?r.itemSize:0)&&o[4]===(r?r.array.length:-1)&&la(this.color,n?n.array:void 0)&&this.colorSize===(n?n.itemSize:0)&&o[5]===(n?n.array.length:-1)&&wd(this.materialIndex,s?s.array:void 0)&&this.materialIndexSize===(s?s.itemSize:0)&&o[6]===(s?s.array.length:-1)}}class Cd{aovId;visible;mesh;geometry;version;dynamic;storage;materials=[];instanced=!1;instanceCount=0;instanceVersion=0;colorVersion=0;instanceTransforms=void 0;instanceColors=void 0;constructor(e){this.aovId=e.aovId,this.visible=e.visible,this.mesh=e,this.geometry=e.geometry,this.version=e.geometry.version,this.dynamic=e.geometry.dynamic,this.storage=new Td(e.geometry)}capture(e){this.aovId=e.aovId,this.visible=e.visible,this.mesh=e,this.geometry=e.geometry,this.version=e.geometry.version,this.dynamic=e.geometry.dynamic,this.storage.capture(e.geometry);const t=e.instanceData;this.instanced=t!==void 0,this.instanceCount=t?t.count:0,this.instanceVersion=t?t.transformsVersion:0,this.colorVersion=t?t.colorsVersion:0,this.instanceTransforms=t?t.transforms:void 0,this.instanceColors=t?t.colors:void 0,this.materials.length=0;for(let a=0;a<e.materials.length;a++)this.materials.push(e.materials[a])}}class Rd{meshList;meshes=[];matrices;materials=new Map;lightList;lights=[];background;constructor(e,t,a){this.meshList=e,this.matrices=new Float64Array(e.length*16),this.lightList=t,this.background=a}}class Id{adapter;snapshot=void 0;pending=void 0;spare=void 0;seen=new Set;constructor(e){this.adapter=e}detect(e){const t=this.adapter,a=this.snapshot,r=e.meshes;let n=a===void 0,s=a!==void 0&&(a.meshList!==r||a.meshes.length!==r.length),o,l=0;const c=[],u=[],f=[],h=[],d=new Set,p=[],g=this.seen;g.clear();for(let b=0;b<r.length;b++){const x=r[b];let P=-1;if(a!==void 0)if(b<a.meshes.length&&a.meshes[b].mesh===x)P=b;else{if(s=!0,o===void 0){o=new Map;for(let C=a.meshes.length-1;C>=0;C--)o.set(a.meshes[C].mesh,C)}const T=o.get(x);T!==void 0&&(P=T)}const M=a!==void 0&&P>=0?a.meshes[P]:void 0;M!==void 0?l++:a!==void 0&&c.push(x),M!==void 0&&M.visible!==x.visible&&u.push(x);let w=!1;const S=x.instanceData;if(S&&(t.validateMesh(x),M!==void 0&&(!M.instanced||M.instanceCount!==S.count)&&(n=!0),M!==void 0&&M.mesh===x&&(M.colorVersion!==S.colorsVersion||!la(M.instanceColors,S.colors))&&h.push(x),M!==void 0&&M.mesh===x&&(M.instanceVersion!==S.transformsVersion||M.instanceTransforms!==S.transforms)&&(f.push(x),w=!0)),M!==void 0){if(M.aovId!==x.aovId||M.geometry!==x.geometry||M.dynamic!==x.geometry.dynamic||!M.storage.matches(x.geometry)||M.materials.length!==x.materials.length)n=!0;else for(let T=0;T<x.materials.length;T++)if(M.materials[T]!==x.materials[T]){n=!0;break}}M!==void 0&&M.geometry===x.geometry&&M.version!==x.geometry.version&&d.add(x.geometry),M!==void 0&&M.mesh===x&&a!==void 0&&!Ed(x.transform,a.matrices,P*16)&&(w||f.push(x));for(let T=0;T<x.materials.length;T++){const C=x.materials[T];if(g.has(C))continue;g.add(C);const B=a!==void 0?a.materials.get(C):void 0;(B===void 0||!t.materialMatches(C,B))&&p.push(C)}}const m=[];for(let b=0;b<e.lights.length;b++)m.push(t.captureLight(e.lights[b]));const _=t.captureBackground(e.background);let v=a===void 0||a.lightList!==e.lights||m.length!==a.lights.length;if(a!==void 0&&!v){for(let b=0;b<m.length;b++)if(!t.lightsEqual(m[b],a.lights[b])){v=!0;break}}a!==void 0&&l<a.meshes.length&&(s=!0);const y={meshes:n||s?"full":f.length>0||h.length>0||p.length>0||d.size>0||u.length>0?"incremental":"none",membershipOnly:s&&!n,added:c,visibility:u,transforms:f,colors:h,materials:p,geometries:[...d],lights:v,background:a===void 0||!t.backgroundsEqual(_,a.background)};if(y.meshes!=="none"||y.lights||y.background){let b=this.spare;(b===void 0||b.meshList!==r||b.meshes.length!==r.length)&&(b=new Rd(r,e.lights,_),this.spare=b);for(let M=0;M<r.length;M++){const w=r[M];let S=M<b.meshes.length?b.meshes[M]:void 0;S===void 0&&(S=new Cd(w),b.meshes.push(S)),S.capture(w),Pd(w.transform,b.matrices,M*16)}const x=b.materials;b.materials=new Map;const P=new Set(p);for(const M of g){const w=a!==void 0?a.materials.get(M):void 0;if(w!==void 0&&!P.has(M))b.materials.set(M,w);else{const S=x.get(M);b.materials.set(M,t.captureMaterial(M,w,S!==w?S:void 0))}}b.lightList=e.lights,b.lights=m,b.background=_,this.pending=b}else this.pending=a;return y}commit(){this.pending!==void 0&&this.pending!==this.snapshot&&(this.spare=this.snapshot,this.snapshot=this.pending),this.pending=void 0}reset(){this.snapshot=void 0,this.pending=void 0,this.spare=void 0,this.seen.clear()}}function Ei(i){const e=[i];for(const t of Object.keys(i)){const a=i[t];e.push(t),a instanceof ht?e.push(...cr(a)):Array.isArray(a)||ArrayBuffer.isView(a)?e.push(...Array.from(a)):e.push(a)}return e}function cr(i){return i?[i,i.version,i.image,i.flipY,i.uvScale,i.uvOffset,i.uvChannel,i.wrapS,i.wrapT,i.colorSpace,i.normalMapFrame]:[void 0]}function dt(i,e){return i.length===e.length&&i.every((t,a)=>Object.is(t,e[a]))}function Bd(i){return i instanceof ht?cr(i):Array.isArray(i)?[i,...i]:i?Ei(i):[void 0]}function Ld(i,e){let t=0;for(const a of Cc){const r=i[a];if(typeof r!="number"){if(!r){e[t++]=void 0;continue}e[t++]=r,e[t++]=r.version,e[t++]=r.image,e[t++]=r.flipY,e[t++]=r.uvScale,e[t++]=r.uvOffset,e[t++]=r.uvChannel,e[t++]=r.wrapS,e[t++]=r.wrapT,e[t++]=r.colorSpace,e[t++]=r.normalMapFrame}}e.length=t}const Od=Tc.filter(i=>i.type!=="texture").map(i=>i.key);function ru(i,e){return Od.map((t,a)=>{const r=i[t];if(Array.isArray(r)||ArrayBuffer.isView(r)){const n=r,s=e?.[a];if(Array.isArray(s)&&s.length===n.length){let o=!0;for(let l=0;l<n.length;l++)if(!Object.is(n[l],s[l])){o=!1;break}if(o)return s}return Array.from(n)}return r})}const Dd={validateMesh:i=>{i instanceof At&&i.validate()},captureMaterial:(i,e,t)=>{const a=t??{aovId:i.aovId,values:[],textures:[]};return a.aovId=i.aovId,a.graph=i.graph,a.graphRevision=a.graph?.revision,a.values=ru(i,e?.values),a.graphTextures=a.graph?.nodes.flatMap(r=>Object.values(r.inputs??{}).flatMap(n=>n.value instanceof ht?cr(n.value):[])),Ld(i,a.textures),a},materialMatches:(i,e)=>i.graph===e.graph&&i.graph?.revision===e.graphRevision&&dt(i.graph?.nodes.flatMap(t=>Object.values(t.inputs??{}).flatMap(a=>a.value instanceof ht?cr(a.value):[]))??[],e.graphTextures??[])&&i.aovId===e.aovId&&au(i,e.values)&&!Md(i,e.textures),captureLight:i=>Ei(i),lightsEqual:dt,captureBackground:Bd,backgroundsEqual:dt};class Ud{_tracker=new Id(Dd);detect(e){return this._tracker.detect(e)}commit(){this._tracker.commit()}reset(){this._tracker.reset()}}const ur=new WeakMap;function zd(i){i.markVerticesUpdated(),ur.set(i,i.version)}function nu(i){return ur.get(i)===i.version}function kd(i,e){nu(i)?ur.set(e,e.version):ur.delete(e)}const Ka=new WeakMap;function Nd(i,e){const t=Ne(i),a=Ka.get(i)??(t?{builder:t.builder??"builtin",layout:t.layout??"bvh2",spatialSplits:!1}:void 0);return!!a&&a.builder===e.builder&&a.layout===e.layout&&a.spatialSplits===e.spatialSplits}const jn=new WeakMap;function Ne(i){return jn.get(i)}function ei(i,e,t){e?(jn.set(i,e),t?Ka.set(i,{...t}):Ka.delete(i)):(jn.delete(i),Ka.delete(i))}function ze(i){return i instanceof Float64Array?i:i instanceof Float32Array?new Float64Array(i):new Float64Array(i)}function Yo(i,e){return i instanceof Float32Array||i instanceof Float64Array,dn(i,e)}function dn(i,e){for(let t=0;t<e.length;t++)Le(i,t,e[t])}const Za=new WeakMap;function Fd(i,e,t,a,r){if(!e||e.length!==t.length||a===void 0){Za.delete(i);return}const n=[];for(let o=0;o<t.length;o+=16){let l=!1;for(let f=o;f<Math.min(o+16,t.length);f++)if(!Object.is(e[f],t[f])){l=!0;break}if(!l)continue;const c=o/16,u=n[n.length-1];u?.end===c?u.end++:n.push({start:c,end:c+1})}const s=Za.get(i)??[];s.length&&s[s.length-1].to!==a&&(s.length=0),s.push({from:a,to:r,ranges:n}),s.length>16&&s.shift(),Za.set(i,s)}const Ps=new WeakMap;function su(i,e){const t=new Map;for(const{mesh:a}of e){const r=a.instanceData;r&&t.set(a,{version:r.transformsVersion,storage:r.transforms,parent:ze(a.transform).slice()})}Ps.set(i,t)}function $d(i){Ps.delete(i)}function Gd(i,e){return!Array.isArray(i)&&i.bindingSlots.length===e.length&&i.bindingSlots.every((t,a)=>t.length===(e[a].mesh.instanceData?.count??1))}function Wd(i,e){const t=e.instanceData,a=Ps.get(i)?.get(e);if(!t||!a||a.storage!==t.transforms||a.version===t.transformsVersion)return;const r=ze(e.transform);for(let l=0;l<16;l++)if(!Object.is(a.parent[l],r[l]))return;const n=Za.get(e);let s=a.version;const o=[];for(const l of n??[])if(l.from===s){for(const c of l.ranges)o.push(c);s=l.to}return s===t.transformsVersion?o:void 0}class jd{copies=new WeakMap;geometryVersions=new WeakMap;instanceVersions=new WeakMap;value;copying=new WeakSet;copy(e,t=!1){if(!e||typeof e!="object")return e;const a=e;if(typeof HTMLImageElement<"u"&&a instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&a instanceof HTMLCanvasElement||typeof OffscreenCanvas<"u"&&a instanceof OffscreenCanvas||typeof ImageBitmap<"u"&&a instanceof ImageBitmap){const n=a;let s=this.copies.get(a);s||(s=fi(n.width,n.height),this.copies.set(a,s)),s.width=n.width,s.height=n.height;const o=s.getContext("2d");if(!o)throw new Error("Texture snapshot context is not available.");return o.drawImage(n,0,0),s}if(typeof Node<"u"&&a instanceof Node)return e;if(e instanceof Qt&&this.geometryVersions.get(e)===e.version)return this.copies.get(e);if(ArrayBuffer.isView(e)){const n=this.copies.get(a);if(n?.constructor===e.constructor&&n.length===e.length)return n.set(e),n;const s=e.slice();return this.copies.set(a,s),s}if(e instanceof ArrayBuffer)return e.slice(0);let r=this.copies.get(a);if(r||(r=Array.isArray(e)?[]:Object.create(Object.getPrototypeOf(e)),this.copies.set(a,r)),(e instanceof bc||e instanceof Bc)&&(r.aovId=e.aovId),e instanceof Ca&&(r.graph=this.copy(e.graph)),this.copying.has(a))return r;this.copying.add(a);try{for(const n of Object.keys(e))if(e instanceof At&&(n==="transforms"||n==="colors")){const s=this.instanceVersions.get(e),o=n==="transforms"?e.transformsVersion:e.colorsVersion,l=n==="transforms"?s?.transformsVersion:s?.colorsVersion,c=e[n];(!s||l!==o||s[n]!==c)&&(n==="transforms"&&c&&Fd(r,r.transforms,c,s?.transformsVersion,e.transformsVersion),c?s?.[n]===c&&r[n]?.length===c.length?r[n].set(c):r[n]=c.slice():r[n]=void 0)}else r[n]=e instanceof ht&&n==="source"?e.source:this.copy(e[n],t)}finally{this.copying.delete(a)}if(Array.isArray(e)&&(r.length=e.length),e instanceof At&&this.instanceVersions.set(e,{transformsVersion:e.transformsVersion,transforms:e.transforms,colorsVersion:e.colorsVersion,colors:e.colors}),e instanceof Qt){this.geometryVersions.set(e,e.version);const n=Ne(e);(n||!t)&&ei(r,n),kd(e,r)}return r}mirror(e){return this.copies.get(e)}capture(e,t){if(this.value&&t.meshes==="full"&&t.membershipOnly){const a=new Set(t.added),r=e.meshes.map(n=>!a.has(n)&&this.copies.has(n)?this.copies.get(n):this.copy(n));this.copies.set(e.meshes,r),this.value.meshes=r,this.applyIncremental(e,t)}else!this.value||t.meshes==="full"?this.value={meshes:this.copy(e.meshes),lights:this.copy(e.lights),background:this.copy(e.background)}:this.applyIncremental(e,t);return this.value}applyIncremental(e,t){const a=this.value;for(const r of t.visibility)this.copies.get(r).visible=r.visible;for(const r of t.transforms)this.copy(r.transform),r instanceof At&&this.copy(r,!0);for(const r of t.colors)this.copy(r,!0);for(const r of t.geometries)this.copy(r,!0);for(const r of t.materials)this.copy(r);t.lights&&(a.lights=this.copy(e.lights)),t.background&&(a.background=this.copy(e.background))}}const Ja=1,ga=2,ji=3,Hd=0,Vd=1,qd=2,Xo=1024,Ts=1,Cs=2,Rs=3,Is=4,Bs=5,Ls=6;function Z_(i,e,t,a,r){Us(i);const n=i.length,s=6,o=new Float32Array(n*s*4);function l(c,u){for(let f=0;f<3;f++)o[f+c*4]=I(u,f)}for(let c=0;c<n;c++){const u=i[c],f=u.color,h=u.intensity,d=c*s;l(d,[I(u.transform,12),I(u.transform,13),I(u.transform,14)]),o[d*4+3]=t(c)??1/Math.max(n,1);const p=u.type==="SpotLight"?Ir(u):u.type==="DiskLight"?qi(h,Hi(u),u.normalize):u.type==="CylinderLight"?qi(h,Vi(u),u.normalize):h;if(l(d+1,[f[0]*p,f[1]*p,f[2]*p]),o[(d+1)*4+3]=a(c)??(c+1)/n,u.type==="RectLight")l(d+2,hr(u,0)),o[(d+2)*4+3]=u.spread,l(d+3,hr(u,1)),o[(d+3)*4+3]=e[c]??-1,l(d+4,[u.spread,Os(u),Rs]);else if(u.type==="SphereLight")l(d+4,[u.radius,Ds(u),Cs]);else if(u.type==="DiskLight"){const g=li(u);l(d+2,g.x.map(m=>m*u.radius)),l(d+3,g.y.map(m=>m*-u.radius)),l(d+4,[u.radius,Hi(u),Bs])}else if(u.type==="CylinderLight"){const g=li(u);l(d+2,g.x.map(m=>m*u.length)),l(d+3,g.y.map(m=>m*u.radius)),l(d+4,[u.radius,Vi(u),Ls])}else u.type==="SpotLight"?(l(d+2,fr(u)),l(d+3,[Math.cos(u.outerAngle*Math.PI/180),Math.cos(Math.min(u.innerAngle,u.outerAngle)*Math.PI/180),0]),o[(d+3)*4+3]=r(c)??-1,l(d+4,[u.radius,Rr(u),Is])):u.type==="DirectionalLight"&&(l(d+2,fr(u)),l(d+4,[0,0,Ts]));l(d+5,li(u).x)}return o}function li(i){const e=ze(i.transform),t=(o,l)=>{const c=Math.hypot(I(o,0),I(o,1),I(o,2));return c>1e-12?[I(o,0)/c,I(o,1)/c,I(o,2)/c]:l},a=t([I(e,8),I(e,9),I(e,10)],[0,0,1]),r=I(e,0)*I(a,0)+I(e,1)*I(a,1)+I(e,2)*I(a,2);let n=[I(e,0)-r*I(a,0),I(e,1)-r*I(a,1),I(e,2)-r*I(a,2)];Math.hypot(...n)<=1e-12&&(n=Math.abs(I(a,1))<.99?[I(a,2),0,-I(a,0)]:[1,0,0]),n=t(n,[1,0,0]);const s=[I(a,1)*I(n,2)-I(a,2)*I(n,1),I(a,2)*I(n,0)-I(a,0)*I(n,2),I(a,0)*I(n,1)-I(a,1)*I(n,0)];return{x:n,y:s,direction:[-I(a,0)||0,-I(a,1)||0,-I(a,2)||0]}}function fr(i){return li(i).direction}function hr(i,e){const t=li(i),a=e?t.y:t.x,n=ze(i.size)[e]*(e?-1:1);return[I(a,0)*n,I(a,1)*n,I(a,2)*n]}function Os(i){const e=ze(i.size);return e[0]*e[1]}function Ds(i){return 4*Math.PI*i.radius**2}function Rr(i){return 4*Math.PI*i.radius**2}function Hi(i){return Math.PI*i.radius**2}function Vi(i){return 2*Math.PI*i.radius*i.length}function qi(i,e,t){return t?i/Math.max(e,1e-8):i}function Ir(i){return i.radius===0?i.intensity:i.intensity/(Math.PI*i.radius**2)}function Ko(i){const e=Math.cos(i.outerAngle*Math.PI/180);return .5*(1-.5*(Math.cos(Math.min(i.innerAngle,i.outerAngle)*Math.PI/180)+e))}const Zo=new WeakSet;function Us(i,e){for(const t of i){if(t.type==="EnvironmentLight")continue;let a=!1;const r=(n,s,o,l)=>{const c=Math.min(o,Math.max(s,Number.isFinite(n)?n:l));return a||=!Object.is(c,n),c};switch(t.type){case"AmbientLight":vi(t,r);break;case"DirectionalLight":vi(t,r);break;case"RectLight":vi(t,r);break;case"SphereLight":vi(t,r);break;case"SpotLight":vi(t,r);break;case"DiskLight":vi(t,r);break;case"CylinderLight":vi(t,r);break}if(t.type!=="AmbientLight"){const n=t.transform;a=(n instanceof Float32Array,Jo(n)||a)}if(t.type==="RectLight"){const n=t.size;n instanceof Float32Array,n[0]=r(n[0],0,Number.MAX_VALUE,1),n[1]=r(n[1],0,Number.MAX_VALUE,1),t.spread=r(t.spread,0,1,1)}if(t.type==="SphereLight"&&(t.radius=r(t.radius,0,Number.MAX_VALUE,1)),t.type==="DiskLight"&&(t.radius=r(t.radius,Number.EPSILON,Number.MAX_VALUE,.5)),t.type==="CylinderLight"&&(t.radius=r(t.radius,Number.EPSILON,Number.MAX_VALUE,.5),t.length=r(t.length,Number.EPSILON,Number.MAX_VALUE,1),t.normalize=!!t.normalize,t.treatAsLine=!!t.treatAsLine),t.type==="DiskLight"&&(t.normalize=!!t.normalize),t.type==="SpotLight"&&(t.radius=r(t.radius,0,Number.MAX_VALUE,.01)),t.type==="SpotLight"&&(t.outerAngle=r(t.outerAngle,Number.EPSILON,180,45),t.innerAngle=r(t.innerAngle,0,t.outerAngle,30)),a&&!Zo.has(t)){Zo.add(t);const n=new Error(`Invalid ${t.type} values were clamped.`);console.warn(n.message),e?.(n)}}}function vi(i,e){i.intensity=e(i.intensity,0,Number.MAX_VALUE,1),i.color[0]=e(i.color[0],0,Number.MAX_VALUE,1),i.color[1]=e(i.color[1],0,Number.MAX_VALUE,1),i.color[2]=e(i.color[2],0,Number.MAX_VALUE,1)}function Jo(i){let e=!1;for(let t=0;t<16;t++)Number.isFinite(I(i,t))||(Le(i,t,t%5===0?1:0),e=!0);return e}function Br(i){return i.specularAnisotropy>0||i.coatAnisotropy>0||i.coatWeight>0&&!!i.coatNormalMap}function Yd(i){return i.some(({geometry:e,materials:t})=>!e.tangent&&!!e.uv&&!!e.position?.array.length&&t.some(Br))}class va{min;max;constructor(){this.min=new Float64Array([1/0,1/0,1/0]),this.max=new Float64Array([-1/0,-1/0,-1/0])}}class Pi{length=0;transforms;colors;bounds;blasIndices;materials;displacement;sourceIndices;bindingSlots=[];bindingIndices;localIndices;view={blasIndex:0,bounds:new va,transform:new Float64Array(16),materialsIndices:[0],color:[1,1,1]};constructor(e){this.bindingIndices=new Uint32Array(e),this.localIndices=new Uint32Array(e),this.colors=new Float32Array(e*3),this.transforms=new Float64Array(e*16),this.bounds=new Float32Array(e*6),this.blasIndices=new Uint32Array(e),this.materials=new Int32Array(e),this.displacement=new Float64Array(e),this.sourceIndices=new Uint32Array(e)}copy(){const e=new Pi(this.transforms.length/16);return e.length=this.length,e.bindingSlots=this.bindingSlots,e.transforms.set(this.transforms),e.bounds.set(this.bounds),e.colors.set(this.colors),e.blasIndices.set(this.blasIndices),e.materials.set(this.materials),e.displacement.set(this.displacement),e.sourceIndices.set(this.sourceIndices),e.bindingIndices.set(this.bindingIndices),e.localIndices.set(this.localIndices),e}read(e){const t=this.view;t.blasIndex=this.blasIndices[e],t.materialsIndices[0]=this.materials[e],t.displacementScale=this.displacement[e];for(let r=0;r<16;r++)Le(t.transform,r,this.transforms[e*16+r]);const a=t.color;a[0]=this.colors[e*3],a[1]=this.colors[e*3+1],a[2]=this.colors[e*3+2];for(let r=0;r<3;r++)Le(t.bounds.min,r,this.bounds[e*6+r]),Le(t.bounds.max,r,this.bounds[e*6+r+3]);return t}}function Ai(i,e){return Array.isArray(i)?i[e]:i.read(e)}function Xd(i,e){if(Xt(i)!==Xt(e))return!1;if(!Array.isArray(i)&&!Array.isArray(e)){for(let t=0;t<i.length;t++)if(i.sourceIndices[t]!==e.sourceIndices[t])return!1}return!0}function Xt(i){return Array.isArray(i),i.length}function Zt(i){return i.instanceData?.count??1}function dr(i,e,t,a=ze(i.transform)){const r=i.instanceData;if(!r)return ls(t,a);const n=r.transforms,s=e*16;for(let o=0;o<4;o++){const l=s+o*4,c=n[l],u=n[l+1],f=n[l+2],h=n[l+3];for(let d=0;d<4;d++)Le(t,o*4+d,I(a,d)*c+I(a,d+4)*u+I(a,d+8)*f+I(a,d+12)*h)}return t}const Qo=new WeakSet;function zs(i,e,t){const a=i.materialIndex;if(!a)return 0;const r=a.array[e];return a.itemSize===1&&Number.isInteger(r)&&r>=0&&r<t?r:(Qo.has(a.array)||(Qo.add(a.array),console.warn("Invalid geometry.materialIndex; expected itemSize 1 and an index within mesh.materials. Falling back to material 0.")),0)}function ou(i,e,t,a=0,r=!1){const n=i.vertexCount;if(t.fill(0,a*4,(a+n)*4),!(!i.materialIndex&&!r))for(let s=0;s<n;s++){const o=zs(i,s,e.length);t[(a+s)*4]=pr(e[o]??0,1)}}function pr(i,e){return Math.round(e*255)+(i<<8)}const pn=[.2126,.7152,.0722];function lt(i){return Math.max(i[0]*pn[0]+i[1]*pn[1]+i[2]*pn[2],0)}function Hn(i){const e=lt(i.color)*i.intensity;if(!(e>0))return 0;if(i.type==="RectLight")return e*Math.PI*Math.max(Os(i),0);if(i.type==="DiskLight")return lt(i.color)*qi(i.intensity,Hi(i),i.normalize)*Math.PI*Hi(i);if(i.type==="CylinderLight")return lt(i.color)*qi(i.intensity,Vi(i),i.normalize)*Math.PI*Vi(i);if(i.type==="SphereLight")return i.radius===0?e*4*Math.PI:e*Math.PI*Math.max(Ds(i),0);if(i.type==="SpotLight"){const t=lt(i.color)*Ir(i);return i.radius===0?e*4*Math.PI*Ko(i):t*Math.PI*Rr(i)*Ko(i)}return e*4*Math.PI}function Kd(i,e=0){const t=new Int32Array(i.length).fill(-1),a=[],r=new Map;i.forEach((s,o)=>{if(s.type!=="SpotLight"||!s.iesProfile)return;let l=r.get(s.iesProfile);l==null&&(l=a.length,r.set(s.iesProfile,l),a.push(s.iesProfile)),t[o]=e+l*(16384/4)});const n=new Float32Array(a.length*128*128);return a.forEach((s,o)=>n.set(s.data,o*128*128)),{data:n,offsets:t,texelCount:n.length/4}}const el=new WeakMap;function tl(i){if(!i?.data||!i.width||!i.height)return 0;const e=el.get(i);if(e!==void 0)return e;const{data:t,width:a,height:r}=i,n=ap(t,a,r);return el.set(i,n),n}class wa{count=0;sourceTypes=new Uint32Array(0);sourceIndices=new Uint32Array(0);weights=new Float64Array(0);reserve(e){this.count=0,this.weights.length<e&&(this.sourceTypes=new Uint32Array(e),this.sourceIndices=new Uint32Array(e),this.weights=new Float64Array(e))}push(e,t,a){if(!(a>0)||!isFinite(a))return;const r=this.count++;this.sourceTypes[r]=e,this.sourceIndices[r]=t,this.weights[r]=a}}function ks(i){let e;if(!Array.isArray(i))e=i;else{e=new wa,e.reserve(i.length);for(const d of i)e.push(d.sourceType,d.sourceIndex,d.weight)}const t=e.count;let a=0;for(let d=0;d<t;d++)a+=e.weights[d];if(!t||!(a>0))return{choices:new Uint32Array(4),pmfs:new Float32Array(0),totalWeight:0};const r=new Float32Array(t),n=new Float64Array(t),s=new Uint32Array(t),o=new Uint32Array(t);let l=0,c=0;for(let d=0;d<t;d++)r[d]=e.weights[d]/a,n[d]=r[d]*t,n[d]<1?s[l++]=d:o[c++]=d;const u=new ArrayBuffer(t*16),f=new Float32Array(u),h=new Int32Array(u);for(;l&&c;){const d=s[--l]+0,p=o[--c]+0;f[d*4]=n[d],h[d*4+1]=p,n[p]=n[p]+n[d]-1,n[p]<1?s[l++]=p:o[c++]=p}for(let d=0;d<l;d++){const p=s[d];f[p*4]=1,h[p*4+1]=p}for(let d=0;d<c;d++){const p=o[d];f[p*4]=1,h[p*4+1]=p}for(let d=0;d<t;d++)h[d*4+2]=e.sourceTypes[d],h[d*4+3]=e.sourceIndices[d];return{choices:new Uint32Array(u),pmfs:r,totalWeight:a}}function Zd(i,e=new wa){let t=0;for(let a=0;a<i.count;a++)i.sourceTypes[a]===ji&&t++;if(t){e.reserve(i.count-t);for(let a=0;a<i.count;a++)i.sourceTypes[a]!==ji&&e.push(i.sourceTypes[a],i.sourceIndices[a],i.weights[a]);return ks(e)}}function Jd(i,e,t,a){return zs(i,e[t],a)}function Qd(i,e,t){const a=[],r=[Me(),Me(),Me()],n=[Me(),Me(),Me()],s=Me(),o=Me(),l=Me();for(const{mesh:c,geometry:u,materialIndices:f}of i){const h=[];for(let g=0;g<Math.max(1,f.length);g++){const m=e[f[g]??f[0]??0];h.push(!m||m.shadowCatcher||m.unlit?0:t?t(m):lt(oi(m)))}const d=new Float64Array(16),p=ze(c.transform);for(let g=0;g<Zt(c);g++){dr(c,g,d,p);const m=u.indexArray,_=u.position.array,v=u.uv?.array,y=u.uv1?.array??v;for(let b=0;b<Vt(m);b+=3){const x=Jd(u,m,b,f.length),P=f[x]??f[0]??0,M=h[x];if(!(M>1e-8))continue;const w=[se(m,b),se(m,b+1),se(m,b+2)];for(let B=0;B<3;B++){const U=w[B];Xe(r[B],_[U*u.position.itemSize],_[U*u.position.itemSize+1],_[U*u.position.itemSize+2]),cs(n[B],r[B],d)}Fn(s,n[1],n[0]),Fn(o,n[2],n[0]),gc(l,s,o);const S=.5*Qf(l);if(!(S>1e-10)||!isFinite(S))continue;const T=w.map(B=>v?[v[B*2],v[B*2+1]]:[0,0]),C=w.map(B=>y?[y[B*2],y[B*2+1]]:[0,0]);a.push({p0:Zr(n[0]),p1:Zr(n[1]),p2:Zr(n[2]),uv0:T[0],uv1:T[1],uv2:T[2],secondaryUv0:C[0],secondaryUv1:C[1],secondaryUv2:C[2],materialIndex:P,instanceIndex:g,area:S,samplingLuminance:M,selectionPmf:0})}}}return a}function mn(i,e,t){if(i.buffer===t.buffer){i.set(t,e);return}i[e]=t[0],i[e+1]=t[1],i[e+2]=t[2]}function ep(i,e,t=!1){const a=e??new Float32Array(Math.max(i.length,1)*(t?28:24));return i.forEach((r,n)=>{const s=n*(t?28:24);mn(a,s,r.p0),a[s+3]=r.selectionPmf,mn(a,s+4,r.p1),a[s+7]=r.area,mn(a,s+8,r.p2),a[s+11]=r.materialIndex,a[s+12]=r.uv0[0],a[s+13]=r.uv0[1],a[s+14]=r.uv1[0],a[s+15]=r.uv1[1],a[s+16]=r.uv2[0],a[s+17]=r.uv2[1],a[s+18]=r.secondaryUv0[0],a[s+19]=r.secondaryUv0[1],a[s+20]=r.secondaryUv1[0],a[s+21]=r.secondaryUv1[1],a[s+22]=r.secondaryUv2[0],a[s+23]=r.secondaryUv2[1],t&&(a[s+24]=r.instanceIndex??-1)}),a}const il=new WeakMap;class al{samplingWeight;constructor(e){this.samplingWeight=e,il.set(this,new WeakMap)}_triangles=[];collect(e,t){const a=il.get(this);this._triangles.length=0;for(const r of e){const{mesh:n,geometry:s,materialIndices:o}=r,l=d=>{const p=t[d];return!!p&&!p.unlit&&!p.shadowCatcher&&(this.samplingWeight?this.samplingWeight(p):lt(oi(p)))>1e-8},c=n.instanceData?.transformsVersion??0,u=Zt(n),f=n.instanceData?.transforms;let h=a.get(n);if(!h||h.geometry!==s||h.version!==s.version||h.instanceVersion!==c||h.instanceCount!==u||h.instanceTransforms!==f||h.indices.length!==o.length||o.some((d,p)=>h.indices[p]!==d||h.activity[p]!==l(d))||ip(n,h.matrix))h={geometry:s,version:s.version,instanceVersion:c,instanceCount:u,instanceTransforms:f,matrix:tp(n),indices:o.slice(),activity:o.map(l),triangles:Qd([r],t,this.samplingWeight),localInstances:[]},h.localInstances=h.triangles.map(d=>d.instanceIndex),a.set(n,h);else for(const d of h.triangles){const p=t[d.materialIndex];d.samplingLuminance=this.samplingWeight?this.samplingWeight(p):lt(oi(p))}for(let d=0;d<h.triangles.length;d++){const p=h.triangles[d],g=h.localInstances[d];p.instanceIndex=r.instanceSlots?r.instanceSlots[g]??-1:g,!(r.instanceSlots&&p.instanceIndex<0)&&this._triangles.push(p)}}return this._triangles}}function tp(i){return ze(i.transform)}function ip(i,e){const t=ze(i.transform);for(let a=0;a<t.length;a++)if(!Object.is(t[a],e[a]))return!0;return!1}function ap(i,e,t){return i instanceof Uint8Array||i instanceof Uint8ClampedArray?Na(i,e,t,1/255):(i instanceof Float32Array,Na(i,e,t,1))}function Na(i,e,t,a){const r=Math.max(Math.floor(Tr(i)/(e*t)),1);let n=0;for(let s=0;s<t;s++){const o=Math.sin(Math.PI*(s+.5)/t);for(let l=0;l<e;l++){const c=(s*e+l)*r;n+=lt([wi(i,c)*a,wi(i,c+Math.min(1,r-1))*a,wi(i,c+Math.min(2,r-1))*a])*o}}return n*(2*Math.PI*Math.PI)/(e*t)}function Ns(i){let e=1/0,t=1/0,a=1/0,r=-1/0,n=-1/0,s=-1/0;const o=i.position.array,l=i.position.itemSize;for(let c=0;c+2<o.length;c+=l){const u=o[c],f=o[c+1],h=o[c+2];!Number.isFinite(u)||!Number.isFinite(f)||!Number.isFinite(h)||(e=Math.min(e,u),t=Math.min(t,f),a=Math.min(a,h),r=Math.max(r,u),n=Math.max(n,f),s=Math.max(s,h))}return[_o(e,t,a),_o(r,n,s)]}function Lr(i){const e=Ne(i),t=new Float32Array(e.buffer);if(e.layout==="bvh4")return[[t[0],t[1],t[2]],[t[0]+t[3],t[1]+t[4],t[2]+t[5]]];if(e.layout==="bvh-gpu")return new Uint32Array(e.buffer)[11]===0?[[Math.min(t[0],t[8]),Math.min(t[1],t[9]),Math.min(t[2],t[10])],[Math.max(t[4],t[12]),Math.max(t[5],t[13]),Math.max(t[6],t[14])]]:Ns(i);if(e.layout==="cwbvh"){const a=new Uint32Array(e.buffer),r=a[3],n=c=>c<<24>>24,s=[2**n(r),2**n(r>>8),2**n(r>>16)],o=[t[0],t[1],t[2]],l=[...o];for(let c=0;c<8;c++){if(!(a[6+(c>>2)]>>(c&3)*8&255))continue;const f=(c&3)*8,h=c>>2;l[0]=Math.max(l[0],o[0]+(a[14+h]>>f&255)*s[0]),l[1]=Math.max(l[1],o[1]+(a[16+h]>>f&255)*s[1]),l[2]=Math.max(l[2],o[2]+(a[18+h]>>f&255)*s[2])}return[o,l]}return[[t[0],t[1],t[2]],[t[4],t[5],t[6]]]}function Qa(i,e,t,a=qn(),r=Me()){const n=ze(e),s=ze(t[0]),o=ze(t[1]),{min:l,max:c}=a;Xe(l,1/0,1/0,1/0),Xe(c,-1/0,-1/0,-1/0);for(let u=0;u<8;u++)Xe(r,u&1?o[0]:s[0],u&2?o[1]:s[1],u&4?o[2]:s[2]),cs(r,r,n),gt(r)&&(_c(l,l,r),vc(c,c,r));return a}function mr(i,e,t){if(e&&!Array.isArray(e)&&t&&e.bindingSlots.length===i.length&&e.bindingSlots.every((n,s)=>n.length===Zt(i[s].mesh))){const n=e.copy(),s=new Float64Array(16),o=qn(),l=Me();let c=!1;const u=new Map;for(const f of t){const h=i[e.bindingIndices[f]],d=e.localIndices[f];if(!h||d>=Zt(h.mesh)){c=!0;break}let p=u.get(h.mesh);p||(p=ze(h.mesh.transform),u.set(h.mesh,p)),dr(h.mesh,d,s,p);const g=Qa(h.geometry,s,h.bvhBounds,o,l);if(!gt(g.min)||!gt(g.max)||!gt(s)){c=!0;break}n.transforms.set(s,f*16),n.bounds.set(g.min,f*6),n.bounds.set(g.max,f*6+3)}if(!c)return n}if(i.some(n=>n.mesh.instanceData!=null)){const n=new Pi(i.reduce((u,f)=>u+Zt(f.mesh),0)),s=new Float64Array(16),o=qn(),l=Me();let c=0;for(let u=0;u<i.length;u++){const f=i[u],h=[];n.bindingSlots.push(h);const{mesh:d,geometry:p,bvhBounds:g,blasIndex:m,materialIndices:_,displacementScale:v}=f,y=ze(d.transform);for(let b=0;b<Zt(d);b++,c++){dr(d,b,s,y);const x=Qa(p,s,g,o,l);if(!gt(x.min)||!gt(x.max)||!gt(s))continue;const P=n.length++;n.sourceIndices[P]=c,n.bindingIndices[P]=u,n.localIndices[P]=b,h.push(P),n.transforms.set(s,P*16),n.bounds.set(x.min,P*6),n.bounds.set(x.max,P*6+3),n.blasIndices[P]=m,n.materials[P]=pr(_[0],1),n.displacement[P]=v;const M=d.instanceData?.colors;for(let w=0;w<3;w++)n.colors[P*3+w]=M?.[b*3+w]??1}}return n}const a=({mesh:n,geometry:s,blasIndex:o,materialIndices:l,displacementScale:c,bvhBounds:u})=>({bounds:Qa(s,n.transform,u),blasIndex:o,transform:ze(n.transform),materialsIndices:l.map(f=>pr(f,1)),displacementScale:c});if(!e||!t||!Array.isArray(e))return i.map(a);const r=e.slice();return t.forEach(n=>{const s=i[n];s&&(r[n]=a(s))}),r}function lu(i){return i.materials.some(e=>!e.unlit&&!e.shadowCatcher&&lt(e.emissionColor)*e.emissionLuminance>1e-8)}function cu(i,e){const t=new Map;for(const l of i.residentBindings)t.set(l.mesh,l);const a=[];let r=!1;for(const l of e){if(!l.visible)continue;l.instanceData!=null&&(r=!0);const c=t.get(l);c&&a.push(c)}let n=a,s;if(r)s=mr(a);else{const l=mr(a),c=[];n=[];for(let u=0;u<l.length;u++){const f=l[u];!gt(f.bounds.min)||!gt(f.bounds.max)||!gt(f.transform)||(c.push(f),n.push(a[u]))}s=c}const o=[];for(const l of n)lu(l.mesh)&&o.push({mesh:l.mesh,geometry:l.geometry,materialIndices:l.materialIndices});return{...i,instances:s,instanceBindings:n,emissiveBindings:o}}function rp(i,e,t=Lr,a=!0,r=!0){const n=new Map,s=new Map,o=new Map,l=[],c=[],u=[],f=[],h=[],d=[],p=i.filter(_=>_.geometry.position?.array.length>0).map(_=>{let{geometry:v,displacementScale:y}=e(_),b=o.get(v);if(!b){const C=t(v);b=[ze(C[0]),ze(C[1])],o.set(v,b)}const x=[b[0].slice(),b[1].slice()],P=Qa(v,_.transform,x);let M=s.get(v);const w=_.materials.map(C=>{const B=C;return n.has(B)||(n.set(B,c.length),c.push(C)),n.get(B)});if(M!=null&&v.materialIndex&&(w.length!==u[M].length||w.some((C,B)=>C!==u[M][B]))){const C=Ne(v);v=new Qt(v),ei(v,C),M=void 0}M==null&&(M=l.length,s.set(v,l.length),l.push(v),u.push(w));const S={bounds:P,blasIndex:M,transform:ze(_.transform),materialsIndices:w.map(C=>pr(C,1)),displacementScale:y};if(_.instanceData==null&&(!gt(P.min)||!gt(P.max)||!gt(_.transform)))return;const T={mesh:_,geometry:v,blasIndex:M,materialIndices:w,displacementScale:y,bvhBounds:x};if(d.push(T),!!_.visible)return lu(_)&&f.push({mesh:_,geometry:v,materialIndices:w}),h.push(T),S}).filter(_=>_!=null),g=new Map,m=r?Vn(l,u,g):np(l);if(!r){let _=0,v=0;l.forEach((y,b)=>{g.set(y,{vertexOffset:_,indexOffset:v,materialIndices:u[b]}),_+=y.vertexCount,v+=y.indexArray.length})}return{geometry:m,mergedAttributes:r,geometries:l,geometryRegions:g,geometryStates:new Map(h.map(_=>{const v=_.mesh.geometry;return[v,{topologyVersion:v.topologyVersion,indices:v.indices.array,indexCount:v.indexArray.length}]})),instances:i.some(_=>_.visible&&_.instanceData!=null)?mr(h):p,materials:c,instanceBindings:h,residentBindings:d,emissiveBindings:f,blases:a?l.map(_=>({bvh:Ne(_),verticesCount:_.vertexCount,trainglesCount:_.indexArray.length/3})):[]}}function np(i){const e=new Float32Array(0);return new Qt({position:new pe(e,3),normal:new pe(e,3),indices:new pe(new Uint32Array(0),1),tangent:i.some(t=>t.tangent)?new pe(e,4):void 0})}function Vn(i,e,t,a=!1){const r=i.reduce((y,b)=>y+b.vertexCount,0),n=i.reduce((y,b)=>y+b.indexArray.length,0),s=new pe(new Float32Array(3*r),3),o=new pe(new Float32Array(3*r),3),l=new pe(new Float32Array(2*r),2),c=new pe(new Float32Array(2*r),2),u=new pe(new Uint32Array(n),1),f=new pe(new Int32Array(4*r),4),h=a?i.find(y=>y.color||y.tangent):void 0,d=a?!!h?.color:i.some(y=>y.color),p=a?!h?.color&&!!h?.tangent:i.some(y=>y.tangent),g=a?3:4,m=new Qt({position:s,normal:o,uv:l,uv1:c,materialIndex:f,color:d?new pe(new Float32Array(3*r).fill(1),3):void 0,tangent:p?new pe(new Float32Array(g*r),g):void 0,indices:u});let _=0,v=0;return i.forEach((y,b)=>{const x=y.vertexCount,P=e[b];if(t.set(y,{vertexOffset:_,indexOffset:v,materialIndices:P}),s.array.set(y.position.array,_*3),o.array.set(y.normal.array,_*3),y.uv&&l.array.set(y.uv.array,_*2),c.array.set((y.uv1??y.uv)?.array??new Float32Array(x*2),_*2),m.color&&y.color&&m.color.array.set(y.color.array,_*3),m.tangent&&y.tangent){const w=y.tangent;if(a)m.tangent.array.set(w.array,_*g);else for(let S=0;S<x;S++)for(let T=0;T<4;T++)m.tangent.array[(_+S)*4+T]=T<w.itemSize?w.array[S*w.itemSize+T]:hs(y)?0:2}ou(y,P,f.array,_,a);const M=y.indexArray;for(let w=0;w<Vt(M);w++)u.array[v+w]=_+se(M,w);_+=x,v+=Vt(M)}),m}const Fs=new WeakMap,rl=i=>Math.max(1,Math.ceil(i+Math.min(i>>1,16*1024*1024)));function uu(i,e,t,a){const r=new Qt({position:new pe(e.position.subarray(0,t*3),3),normal:new pe(e.normal.subarray(0,t*3),3),uv:new pe(e.uv.subarray(0,t*2),2),uv1:new pe(e.uv1.subarray(0,t*2),2),color:e.color?new pe(e.color.subarray(0,t*3),3):void 0,tangent:e.tangent?new pe(e.tangent.subarray(0,t*i.tangent.itemSize),i.tangent.itemSize):void 0,materialIndex:new pe(e.materialIndex.subarray(0,t*i.materialIndex.itemSize),i.materialIndex.itemSize),indices:new pe(e.indices.subarray(0,a),1)});return Fs.set(r,e),r}function nl(i){if(Fs.has(i)||!i.vertexCount)return i;const e=rl(i.vertexCount),t=rl(i.indexArray.length),a=(o,l)=>{const c=new Float32Array(l);return c.set(o),c},r=(o,l)=>{const c=new Int32Array(l);return c.set(o),c},n=(o,l)=>{const c=new Uint32Array(l);return c.set(o),c},s={vertexCapacity:e,indexCapacity:t,position:a(i.position.array,e*3),normal:a(i.normal.array,e*3),uv:a(i.uv.array,e*2),uv1:a(i.uv1.array,e*2),color:i.color?a(i.color.array,e*3):void 0,tangent:i.tangent?a(i.tangent.array,e*i.tangent.itemSize):void 0,materialIndex:r(i.materialIndex.array,e*i.materialIndex.itemSize),indices:n(i.indices.array,t)};return uu(i,s,i.vertexCount,i.indexArray.length)}function J_(i,e,t){const a=e.geometries.slice(t);if(!a.length)return i;if(!i.color&&!i.tangent&&a.some(h=>h.color||h.tangent))return;const r=new Map,n=Vn(a,a.map(h=>e.geometryRegions.get(h).materialIndices),r);let s=nl(i),o=Fs.get(s);const l=i.vertexCount+n.vertexCount,c=i.indexArray.length+n.indexArray.length;if(l>o.vertexCapacity||c>o.indexCapacity)return nl(Vn(e.geometries,e.geometries.map(d=>e.geometryRegions.get(d).materialIndices),new Map));const u=i.vertexCount,f=i.indexArray.length;o.position.set(n.position.array,u*3),o.normal.set(n.normal.array,u*3),o.uv.set(n.uv.array,u*2),o.uv1.set(n.uv1.array,u*2),o.color&&o.color.set(n.color?.array??new Float32Array(n.vertexCount*3).fill(1),u*3),o.tangent&&n.tangent&&o.tangent.set(n.tangent.array,u*i.tangent.itemSize),o.materialIndex.set(n.materialIndex.array,u*i.materialIndex.itemSize);for(let h=0;h<n.indexArray.length;h++)o.indices[f+h]=n.indexArray[h]+u;return uu(i,o,l,c)}function fu(i){i.normal=new pe(Sc(i.position.array,i.indexArray,i.vertexCount),3)}function gt(i){return i instanceof Float32Array||i instanceof Float64Array,gn(i)}function gn(i){const e=i.length;for(let t=0;t<e;t++)if(!Number.isFinite(I(i,t)))return!1;return!0}function qn(){return new va}function sp(i,e){if(e===0)return i;const t=i.position.array.slice(),a=i.normal.array;for(let n=0;n<i.vertexCount;n++){const s=n*i.position.itemSize,o=n*i.normal.itemSize,l=Math.hypot(a[o],a[o+1],a[o+2]);if(l>0)for(let c=0;c<3;c++)t[s+c]+=a[o+c]/l*e}const r=new Qt(i);return r.position=new pe(t,i.position.itemSize),r}function op(i,e,t){const a=[],r=Math.log2(i);let n=i;for(let s=0;s<=r;s++){const o=a[Math.max(0,s-1)],l=new Uint8Array(n*n*2);a.push(l);const c=s===0?e:2;for(let u=0;u<n;u++)for(let f=0;f<n;f++){const h=u*n+f,d=h*c;let p=0,g=0;if(s==0){if(p=t(d),g=p,u<n-1&&f<n-1){const m=t(d+(n+1)*c);p=Math.min(p,m),g=Math.max(g,m)}if(u<n-1){const m=t(d+n*c);p=Math.min(p,m),g=Math.max(g,m)}if(f<n-1){const m=t(d+c);p=Math.min(p,m),g=Math.max(g,m)}}else{const m=f*2,_=u*2,v=n*2,y=(_*v+m)*c,b=y,x=y+c,P=y+v*c,M=y+v*c+c;p=Math.min(o[b],o[x],o[P],o[M]),g=Math.max(o[b+1],o[x+1],o[P+1],o[M+1])}l[h*2]=p,l[h*2+1]=g}n=n/2}return a}function vn(i,e){const t=Math.atan2(I(i,0),I(i,2))/(2*Math.PI)+.5,a=Math.acos(I(i,1))/Math.PI;Ye(e,t,1-a)}function lp(i,e,t,a,r,n){vn(i,a),vn(e,r),vn(t,n);let s=!1;for(let o=0;o<2;o++)if(Math.abs(I(a,o)-I(r,o))>.5||Math.abs(I(a,o)-I(n,o))>.5||Math.abs(I(r,o)-I(n,o))>.5){const l=Math.max(I(a,o),I(r,o),I(n,o));l-I(a,o)>.5&&(Le(a,o,I(a,o)+1),s=!0),l-I(r,o)>.5&&(Le(r,o,I(r,o)+1),s=!0),l-I(n,o)>.5&&(Le(n,o,I(n,o)+1),s=!0)}return s}function _n(i){const e=Math.abs(I(i,0)),t=Math.abs(I(i,1)),a=Math.abs(I(i,2));return e>t&&e>a?0:t>a?1:2}function cp(i,e,t,a,r,n,s,o,l){const c=Math.max(Math.abs(I(a,0)),Math.abs(I(r,0)),Math.abs(I(n,0))),u=Math.max(Math.abs(I(a,1)),Math.abs(I(r,1)),Math.abs(I(n,1))),f=Math.max(Math.abs(I(a,2)),Math.abs(I(r,2)),Math.abs(I(n,2)));c>u&&c>f?(Ye(s,I(i,1),I(i,2)),Ye(o,I(e,1),I(e,2)),Ye(l,I(t,1),I(t,2))):u>c&&u>f?(Ye(s,I(i,0),I(i,2)),Ye(o,I(e,0),I(e,2)),Ye(l,I(t,0),I(t,2))):(Ye(s,I(i,0),I(i,1)),Ye(o,I(e,0),I(e,1)),Ye(l,I(t,0),I(t,1)))}function up(i,e,t,a){let r=Kf(zi(),e,i),n=Math.max(r[0],r[1]),s=t-Math.floor(Math.log2(Math.floor(1/n)))-1;isFinite(s)||(s=t),s=Math.max(s,0);let o=0;for(;;){const l=Math.pow(2,t-s),c=Math.floor(l*I(i,0)),u=Math.floor(l*I(i,1)),f=Math.floor(l*I(e,0)),h=Math.floor(l*I(e,1));if(f-c<2&&h-u<2&&s>=0||s>=t){for(let d=u;d<=h;d++)for(let p=c;p<=f;p++)o<a.length&&(Xe(a[o],Math.floor(p),Math.floor(d),s),o++);break}s++}return o}function hu(i){if(i<1e5)return;const e=new Float32Array(i*2);for(let t=0;t<i;t++)e[t*2+1]=1;return e}function fp(i,e,t,a,r){const n=i.indexArray,s=i.uv?.array,o=r.displacementUvProjection;if(!s&&o==="none")throw new Error("UV displacement requires texture coordinates; use triplanar, spherical, or cylindrical projection for a UV-less mesh.");const l=hu(Vt(n)/3);if(l)return l;const c=Math.log2(t),u=new Float32Array(Vt(n)/3*2),f=i.normal.array,h=i.position.array,d=zi(),p=zi(),g=zi(),m=Me(),_=Me(),v=Me(),y=Me(),b=Me(),x=Me(),P=o==="triplanar",M=o==="spherical",w=o==="cylindrical",S=r.displacementUvProjectionScale,T=zi(),C=zi(),B=[];for(let U=0;U<100;U++)B.push(new Float64Array(3));for(let U=0;U<Vt(n);U+=3){const D=se(n,U),z=se(n,U+1),R=se(n,U+2),k=D*2,A=z*2,L=R*2,F=D*3,G=z*3,Z=R*3;s?(Ye(d,se(s,k),se(s,k+1)),Ye(p,se(s,A),se(s,A+1)),Ye(g,se(s,L),se(s,L+1))):(Ye(d,0,0),Ye(p,0,0),Ye(g,0,0));let q=!1;if(P||M||w)if(Xe(y,se(f,F),se(f,F+1),se(f,F+2)),Xe(b,se(f,G),se(f,G+1),se(f,G+2)),Xe(x,se(f,Z),se(f,Z+1),se(f,Z+2)),bi(y,y),bi(b,b),bi(x,x),(P||M||w)&&(Xe(m,se(h,F),se(h,F+1),se(h,F+2)),Xe(_,se(h,G),se(h,G+1),se(h,G+2)),Xe(v,se(h,Z),se(h,Z+1),se(h,Z+2))),P){const be=_n(y),J=_n(b),Ee=_n(x);be===J&&J===Ee||(q=!0),cp(m,_,v,y,b,x,d,p,g)}else if(M)bi(m,m),bi(_,_),bi(v,v),q=lp(m,_,v,d,p,g);else{const be=Math.atan2(m[2],m[0])/(Math.PI*2)+.5,J=Math.atan2(_[2],_[0])/(Math.PI*2)+.5,Ee=Math.atan2(v[2],v[0])/(Math.PI*2)+.5;Ye(d,be,m[1]),Ye(p,J,_[1]),Ye(g,Ee,v[1]),q=Math.max(be,J,Ee)-Math.min(be,J,Ee)>.5}Kr(d,d,S),Kr(p,p,S),Kr(g,g,S);let X=1/0,me=-1/0;if(q)X=0,me=255;else{po(C,d),po(T,d),go(T,T,p),go(T,T,g),mo(C,C,p),mo(C,C,g);const be=up(T,C,c,B);for(let J=0;J<be;J++){const Ee=I(B[J],2),ce=Math.pow(2,c-Ee),K=e[Ee],We=(I(B[J],0)%ce+ce)%ce;let ke=(I(B[J],1)%ce+ce)%ce;a&&(ke=ce-ke-1);const oe=(ke*ce+We)*2;X=Math.min(X,K[oe]),me=Math.max(me,K[oe+1])}}u[U/3*2]=Math.max((Math.floor(X)-4)/255,0),u[U/3*2+1]=Math.min((Math.ceil(me)+4)/255,1)}return u}const Yi=8,sl=1,hp=1,Be=1e30,dp=new Float64Array(3*Yi*3),pp=new Float64Array(3*Yi*3),mp=new Uint32Array(3*Yi),gp=new Float64Array(Yi-1),vp=new Float64Array(Yi-1);function Fa(i,e,t,a){const r=(i-e)*t|0;return r<0?0:r>a-1?a-1:r}function yn(i,e,t,a,r,n,s,o,l){i[t]=Math.min(i[t],a),i[t+1]=Math.min(i[t+1],r),i[t+2]=Math.min(i[t+2],n),e[t]=Math.max(e[t],s),e[t+1]=Math.max(e[t+1],o),e[t+2]=Math.max(e[t+2],l)}function du(i,e,t=Yi){const a=t,r=t===8?dp:new Float64Array(3*t*3),n=t===8?pp:new Float64Array(3*t*3),s=t===8?mp:new Uint32Array(3*t),o=t===8?gp:new Float64Array(t-1),l=t===8?vp:new Float64Array(t-1),c=Math.max(1,e*2-1),u=new Float32Array(c*6),f=new Uint32Array(c),h=new Uint32Array(c),d=new Uint32Array(e);if(e===0)return{nodeCount:0,bounds:u,leftFirst:f,primCount:h,primIndices:d};const p=new Float32Array(e*3);let g=Be,m=Be,_=Be,v=-Be,y=-Be,b=-Be;for(let C=0;C<e;C++){const B=C*6,U=C*3,D=i[B],z=i[B+1],R=i[B+2],k=i[B+3],A=i[B+4],L=i[B+5];p[U]=(D+k)*.5,p[U+1]=(z+A)*.5,p[U+2]=(R+L)*.5,D<g&&(g=D),z<m&&(m=z),R<_&&(_=R),k>v&&(v=k),A>y&&(y=A),L>b&&(b=L),d[C]=C}u[0]=g,u[1]=m,u[2]=_,u[3]=v,u[4]=y,u[5]=b,f[0]=0,h[0]=e;const x=(v-g)*1e-20,P=(y-m)*1e-20,M=(b-_)*1e-20;let w=1;const S=[];let T=0;for(;;){for(;;){const C=T*6,B=u[C],U=u[C+1],D=u[C+2],z=u[C+3]-B,R=u[C+4]-U,k=u[C+5]-D,A=z*R+R*k+k*z;if(A===0)break;const L=f[T],F=h[T];if(F===1)break;const G=z>x?a/z:0,Z=R>P?a/R:0,q=k>M?a/k:0;for(let W=0;W<3*a*3;W++)r[W]=Be,n[W]=-Be;s.fill(0);for(let W=L,fe=L+F;W<fe;W++){const Pe=d[W],te=Pe*3,je=Pe*6,it=i[je],Oe=i[je+1],xe=i[je+2],he=i[je+3],Q=i[je+4],at=i[je+5],Ke=Fa(p[te],B,G,a),ct=a+Fa(p[te+1],U,Z,a),_t=2*a+Fa(p[te+2],D,q,a);s[Ke]++,s[ct]++,s[_t]++,yn(r,n,Ke*3,it,Oe,xe,he,Q,at),yn(r,n,ct*3,it,Oe,xe,he,Q,at),yn(r,n,_t*3,it,Oe,xe,he,Q,at)}let X=Be,me=0,be=0;for(let W=0;W<3;W++){if(!((W===0?z:W===1?R:k)>(W===0?x:W===1?P:M)))continue;let te=Be,je=Be,it=Be,Oe=-Be,xe=-Be,he=-Be,Q=Be,at=Be,Ke=Be,ct=-Be,_t=-Be,we=-Be,ue=0,He=0;for(let Ae=0;Ae<a-1;Ae++){const Ze=(W*a+Ae)*3,yt=(W*a+a-1-Ae)*3;te=Math.min(te,r[Ze]),je=Math.min(je,r[Ze+1]),it=Math.min(it,r[Ze+2]),Oe=Math.max(Oe,n[Ze]),xe=Math.max(xe,n[Ze+1]),he=Math.max(he,n[Ze+2]),Q=Math.min(Q,r[yt]),at=Math.min(at,r[yt+1]),Ke=Math.min(Ke,r[yt+2]),ct=Math.max(ct,n[yt]),_t=Math.max(_t,n[yt+1]),we=Math.max(we,n[yt+2]),ue+=s[W*a+Ae],He+=s[W*a+a-1-Ae];const Ki=Oe-te,Re=xe-je,ti=he-it,bt=ct-Q,pt=_t-at,hi=we-Ke;o[Ae]=ue===0?Be:(Ki*Re+Re*ti+ti*Ki)*ue,l[a-2-Ae]=He===0?Be:(bt*pt+pt*hi+hi*bt)*He}for(let Ae=0;Ae<a-1;Ae++){const Ze=o[Ae]+l[Ae];Ze<X&&(X=Ze,me=W,be=Ae)}}if(X=hp+sl*X/A,!(X<F*sl))break;const J=me===0?G:me===1?Z:q,Ee=me===0?B:me===1?U:D;let ce=L+F,K=L;for(let W=0;W<F;W++){const fe=d[K];Fa(p[fe*3+me],Ee,J,a)<=be?K++:(d[K+0]=d[--ce],d[ce]=fe)}const We=K-L,ke=F-We;if(We===0||ke===0)break;const oe=w;w+=2;const ge=oe*6,et=ge+6;for(let W=0;W<3;W++)u[ge+W]=u[et+W]=Be,u[ge+3+W]=u[et+3+W]=-Be;for(let W=0;W<a;W++){const fe=(me*a+W)*3,Pe=W<=be?ge:et;for(let te=0;te<3;te++)r[fe+te]<u[Pe+te]&&(u[Pe+te]=r[fe+te]),n[fe+te]>u[Pe+3+te]&&(u[Pe+3+te]=n[fe+te])}f[oe]=L,h[oe]=We,f[oe+1]=ce,h[oe+1]=ke,f[T]=oe,h[T]=0,S.push(oe+1),T=oe}if(!S.length)break;T=S.pop()}return{nodeCount:w,bounds:u,leftFirst:f,primCount:h,primIndices:d}}function pu(i){const{nodeCount:e,leftFirst:t,primCount:a}=i,r=new Uint32Array(e),n=new Uint32Array(e);let s=0,o=0,l=0;if(!e)return{order:r,offsets:n,vec4Count:s,maxDepth:o,maxLeafPrimitives:l};const c=[0,1];let u=0;for(;c.length;){const f=c.pop(),h=c.pop();r[u++]=h,n[h]=s,f>o&&(o=f);const d=a[h];s+=2+d,d?d>l&&(l=d):c.push(t[h]+1,f+1,t[h],f+1)}return{order:r,offsets:n,vec4Count:s,maxDepth:o,maxLeafPrimitives:l}}function _p(i,e){const t=Math.fround(i),a=Math.fround(e),r=Math.max(0,Math.min(255,Math.floor(Math.fround(t*255)))),n=Math.abs(Math.fround(a-t))<Math.fround(1e-6)?r:Math.max(0,Math.min(255,Math.ceil(Math.fround(a*255))));return r<<8|n}const Ce=10,Aa=Ce*4,yp=30,bp=1073741823,xp={bvh2:0,bvh4:1,"bvh-gpu":2,cwbvh:3};function Sp(i,e){if(!Number.isSafeInteger(i)||i<0||i>bp)throw new Error(`BLAS offset ${i} exceeds the packed 30-bit range`);return i|xp[e]<<yp|0}function Mp(i,e,t){return _c(i.min,e.min,t.min),vc(i.max,e.max,t.max),i}const wp=64,gr=64;function bn(i,e){return{tlas:Math.min(gr,Math.max(1,i.maxDepth)),blas:Math.min(gr,e.reduce((t,a)=>Math.max(t,a.bvh.maxDepth),1))}}function Q_(i){const e=i.map(n=>new Float32Array(n.bvh.buffer)),t=e.reduce((n,s)=>n+s.length,0),a=new Float32Array(t);let r=0;for(let n=0;n<i.length;n++)a.set(e[n],r),r+=e[n].length;return a.buffer}function mu(i,e){const t=Math.min(Math.floor(i*255),255),a=Math.abs(e-i)<1e-6?t:Math.min(Math.ceil(e*255),255);return(t<<8)+a}function gu(i,e,t,a,r,n,s,o,l,c,u){let f=1/0,h=1/0,d=1/0,p=-1/0,g=-1/0,m=-1/0;for(let _=0;_<3;_++){const v=_===0?r:_===1?n:s,y=v*e,b=i[y],x=i[y+1],P=i[y+2];if(t){const M=v*a;let w=t[M],S=t[M+1],T=t[M+2];const C=Math.sqrt(w*w+S*S+T*T);C>0&&(w/=C,S/=C,T/=C);for(let B=0;B<2;B++){const U=B===0?o:l,D=b+w*U,z=x+S*U,R=P+T*U;f=Math.min(f,D),h=Math.min(h,z),d=Math.min(d,R),p=Math.max(p,D),g=Math.max(g,z),m=Math.max(m,R)}}else f=Math.min(f,b),h=Math.min(h,x),d=Math.min(d,P),p=Math.max(p,b),g=Math.max(g,x),m=Math.max(m,P)}return c[u]=f,c[u+1]=h,c[u+2]=d,c[u+3]=p,c[u+4]=g,c[u+5]=m,isFinite(f)&&isFinite(h)&&isFinite(d)&&isFinite(p)&&isFinite(g)&&isFinite(m)}function Yn(i){return{builder:"builtin",buildSurfaceArea:i?void 0:0,maxDepth:0,maxLeafPrimitives:0,buffer:new ArrayBuffer(0),layout:"bvh2",instancesBuffer:i?new ArrayBuffer(0):void 0}}function $s(i,e=0,t){const a=i.position,r=i.indices;if(!a||!r||!a.array.length)return Yn(!1);const n=us(r.array),s=a.array,o=a.itemSize,l=t?i.normal:void 0,c=l?.array,u=l?.itemSize??0,f=Math.floor(Vt(n)/3),h=new Float32Array(f*6),d=new Uint32Array(f);let p=0;for(let D=0;D<f;D++){let z=0,R=0;c&&(z=t[D*2]*e,R=t[D*2+1]*e,(isNaN(z)||isNaN(R))&&(z=0,R=e)),gu(s,o,c,u,se(n,D*3),se(n,D*3+1),se(n,D*3+2),z,R,h,p*6)&&(d[p++]=D)}if(!p)return Yn(!1);const g=du(h,p),{order:m,offsets:_,vec4Count:v,maxDepth:y,maxLeafPrimitives:b}=pu(g),{bounds:x,leftFirst:P,primCount:M,primIndices:w}=g,S=new ArrayBuffer(v*16),T=new Float32Array(S),C=new Int32Array(S);let B=0;const U=[];for(let D=0;D<m.length;D++){const z=m[D],R=_[z]*4,k=z*6;T[R]=x[k],T[R+1]=x[k+1],T[R+2]=x[k+2],T[R+4]=x[k+3],T[R+5]=x[k+4],T[R+6]=x[k+5];const A=x[k+3]-x[k],L=x[k+4]-x[k+1],F=x[k+5]-x[k+2];B+=2*(A*F+A*L+F*L);const G=M[z];if(!G){C[R+3]=_[P[z]+1];continue}C[R+3]=-G;for(let Z=0;Z<G;Z++){const q=d[w[P[z]+Z]],X=R+8+Z*4;t&&U.push(X/4,q),C[X]=se(n,q*3),C[X+1]=se(n,q*3+1),C[X+2]=se(n,q*3+2),C[X+3]=t?mu(t[q*2],t[q*2+1]):0}}return{builder:"builtin",triangleIds:t?new Uint32Array(U):void 0,buildSurfaceArea:B,maxDepth:y,maxLeafPrimitives:b,buffer:S,layout:"bvh2"}}function vu(i){let e=0,t=0;const a={blasOffsets:[],vertexOffsets:[],layouts:[]};return i.forEach(r=>{a.blasOffsets.push(e),a.vertexOffsets.push(t),a.layouts.push(r.bvh.layout??"bvh2"),e+=r.bvh.buffer.byteLength/16,t+=r.verticesCount}),a}function er(i,e,t){const{min:a,max:r}=i.bounds;let n=0,s=0,o=0;const l=i.displacementScale;if(l){const c=i.transform;n=Math.max(0,l*Math.hypot(I(c,0),I(c,1),I(c,2))),s=Math.max(0,l*Math.hypot(I(c,4),I(c,5),I(c,6))),o=Math.max(0,l*Math.hypot(I(c,8),I(c,9),I(c,10)))}e[t]=I(a,0)-n,e[t+1]=I(a,1)-s,e[t+2]=I(a,2)-o,e[t+3]=I(r,0)+n,e[t+4]=I(r,1)+s,e[t+5]=I(r,2)+o}function _u(i,e,t){const a=t.color;i[e]=a?a[0]:1,i[e+1]=a?a[1]:1,i[e+2]=a?a[2]:1}function Xn(i,e,t,a,r,n=new Float64Array(16)){const s=t*Aa;i[s]=Sp(r.blasOffsets[a.blasIndex],r.layouts[a.blasIndex]),i[s+1]=r.vertexOffsets[a.blasIndex],i[s+2]=a.materialsIndices[0]||0,e[s+3]=a.displacementScale||0,_u(e,s+36,a),e[s+39]=0;const o=xi(n,a.transform);for(let l=0;l<16;l++)e[s+4+l]=o[l],e[s+20+l]=I(a.transform,l)}function Ap(i,e,t=8,a=!1){if(!Xt(i))return Yn(!0);const r=vu(e),n=new Float32Array(Xt(i)*6);for(let M=0;M<Xt(i);M++)er(Ai(i,M),n,M*6);const s=du(n,Xt(i),t),{order:o,offsets:l,vec4Count:c,maxDepth:u,maxLeafPrimitives:f}=pu(s),{bounds:h,leftFirst:d,primCount:p,primIndices:g}=s,m=new ArrayBuffer((c+(a?Xt(i)*2:0))*16),_=new Float32Array(m),v=new Int32Array(m),y=new ArrayBuffer(Xt(i)*Aa*4),b=new Int32Array(y),x=new Float32Array(y);let P=0;for(let M=0;M<o.length;M++){const w=o[M],S=l[w]*4,T=w*6;_[S]=h[T],_[S+1]=h[T+1],_[S+2]=h[T+2],_[S+4]=h[T+3],_[S+5]=h[T+4],_[S+6]=h[T+5];const C=p[w];if(!C){v[S+3]=l[d[w]+1];continue}v[S+3]=-C;for(let B=0;B<C;B++){const U=g[d[w]+B],D=Ai(i,U),z=S+8+B*4;if(v[z]=P,v[z+1]=r.blasOffsets[D.blasIndex],v[z+2]=U,a){const R=c+P*2;v[z+3]=R,_.set(n.subarray(U*6,U*6+3),R*4),_.set(n.subarray(U*6+3,U*6+6),R*4+4)}Xn(b,x,P,D,r),P++}}return{builder:"builtin",maxDepth:u,maxLeafPrimitives:f,buffer:m,layout:"bvh2",instancesBuffer:y}}function xn(i,e){return Ap(i,e,wp,!0)}const ol=new WeakMap;function Gs(i,e){const t=ol.get(i);if(t)return t;const a={parent:new Map,depth:new Map,leavesBySource:new Map,instancesByLeaf:new Map},r=(n,s,o)=>{a.depth.set(n,o),s!=null&&a.parent.set(n,s);const l=n*4,c=e[l+3];if(c>=0){r(n+2,n,o+1),r(c,n,o+1);return}const u=[];for(let f=0;f<-c;f++){const h=l+8+f*4,d=e[h],p=e[h+2];u.push({source:p,target:d});const g=a.leavesBySource.get(p)??new Set;g.add(n),a.leavesBySource.set(p,g)}a.instancesByLeaf.set(n,u)};return r(0,void 0,0),ol.set(i,a),a}function Ep(i){const e=new Map;if(!i.buffer.byteLength)return e;const t=Gs(i,new Int32Array(i.buffer));for(const a of t.instancesByLeaf.values())for(const{source:r,target:n}of a)e.set(r,n);return e}function Kn(i){const e=i.filter(({size:a})=>a>0).sort((a,r)=>a.offset-r.offset),t=[];for(const a of e){const r=t[t.length-1];r&&a.offset<=r.offset+r.size?r.size=Math.max(r.size,a.offset+a.size-r.offset):t.push({offset:a.offset,size:a.size})}return t}function ll(i,e,t,a,r=!1){if(!i.instancesBuffer||!i.buffer.byteLength)return{tlasRanges:[],instanceRanges:[]};const n=new Float32Array(i.buffer),s=new Int32Array(i.buffer),o=new Float32Array(i.instancesBuffer),l=new Int32Array(i.instancesBuffer),c=vu(t),u=new Float32Array(6),f=new Float64Array(16),h=r&&!!a&&a.size>Math.max(64,Xt(e)/8);function d(S,T){Xn(l,o,S,Ai(e,T),c,f)}function p(S,T){er(T,u,0),Le(S.min,0,Math.min(I(S.min,0),u[0])),Le(S.min,1,Math.min(I(S.min,1),u[1])),Le(S.min,2,Math.min(I(S.min,2),u[2])),Le(S.max,0,Math.max(I(S.max,0),u[3])),Le(S.max,1,Math.max(I(S.max,1),u[4])),Le(S.max,2,Math.max(I(S.max,2),u[5]))}const g=[];function m(S,T){const C=s[S+3];C&&(er(T,u,0),n.set(u.subarray(0,3),C*4),n.set(u.subarray(3,6),C*4+4),a&&!h&&g.push({offset:C*16,size:32}))}function _(S,T){const C=S*4;n[C]=I(T.min,0),n[C+1]=I(T.min,1),n[C+2]=I(T.min,2),n[C+4]=I(T.max,0),n[C+5]=I(T.max,1),n[C+6]=I(T.max,2)}function v(S){const T=S*4,C=new va;return Xe(C.min,n[T],n[T+1],n[T+2]),Xe(C.max,n[T+4],n[T+5],n[T+6]),C}function y(S){const T=S*4,C=s[T+3];if(C>=0){y(S+2),y(C);const A=T+8,L=C*4;for(let F=0;F<3;F++)n[T+F]=Math.min(n[A+F],n[L+F]),n[T+4+F]=Math.max(n[A+4+F],n[L+4+F]);return}let B=1/0,U=1/0,D=1/0,z=-1/0,R=-1/0,k=-1/0;for(let A=0;A<-C;A++){const L=T+8+A*4,F=s[L+2],G=Ai(e,F);G&&(er(G,u,0),B=Math.min(B,u[0]),U=Math.min(U,u[1]),D=Math.min(D,u[2]),z=Math.max(z,u[3]),R=Math.max(R,u[4]),k=Math.max(k,u[5]),(!a||a.has(F))&&(m(L,G),Xn(l,o,s[L],G,c,f)))}n[T]=B,n[T+1]=U,n[T+2]=D,n[T+4]=z,n[T+5]=R,n[T+6]=k}if(!a||h)return y(0),{tlasRanges:[{offset:0,size:i.buffer.byteLength}],instanceRanges:[{offset:0,size:i.instancesBuffer.byteLength}]};const b=Gs(i,s),x=new Set,P=[];for(const S of a){const T=b.leavesBySource.get(S);if(T){T.forEach(C=>x.add(C));for(const C of T)for(const B of b.instancesByLeaf.get(C)??[])B.source===S&&(d(B.target,S),P.push({offset:B.target*Aa*4,size:Aa*4}))}}const M=new Set;for(const S of x){const T=new va,C=b.instancesByLeaf.get(S)??[];for(let U=0;U<C.length;U++){const{source:D}=C[U],z=Ai(e,D);z&&(p(T,z),a.has(D)&&m(S*4+8+U*4,z))}_(S,T),M.add(S);let B=b.parent.get(S);for(;B!=null;)M.add(B),B=b.parent.get(B)}const w=[...M].filter(S=>s[S*4+3]>=0).sort((S,T)=>(b.depth.get(T)??0)-(b.depth.get(S)??0));for(const S of w){const T=s[S*4+3],C=new va;Mp(C,v(S+2),v(T)),_(S,C)}return{tlasRanges:Kn([...g,...[...M].map(S=>({offset:S*16,size:32}))]),instanceRanges:Kn(P)}}const Pp=2,cl=new WeakMap;function Tp(i){const e=cl.get(i);if(e)return e;const t=new Int32Array(i),a=new Int32Array(t.length/4),r=[],n=[],s=[0];for(;s.length;){const l=s.pop();n.push(l);const c=l*4,u=t[c+3];if(u>=0){s.push(u,l+2);continue}a[l]=r.length;const f=r.length;r.push(0);for(let h=0;h<-u;h++)for(let d=0;d<3;d++){const p=t[c+8+h*4+d];let g=!1;for(let m=f+1;m<r.length;m++)if(r[m]===p){g=!0;break}g||r.push(p)}r[f]=r.length-f-1}const o={offsets:a,vertices:new Uint32Array(r),postorder:new Int32Array(n.reverse())};return cl.set(i,o),o}function yu(i,e,t){if((i.layout??"bvh2")!=="bvh2"||!i.buffer.byteLength)return!1;const{offsets:a,vertices:r,postorder:n}=Tp(i.buffer),s=new Float32Array(i.buffer),o=new Int32Array(i.buffer),l=e.position.array,c=e.position.itemSize,u=new Int32Array(t?s.length/4:0).fill(-1),f=new Float32Array(6);if(t){const d=i.triangleIds;if(!(d instanceof Uint32Array))return!1;for(let p=0;p<d.length;p+=2){const g=Number(d[p]);u[g]=d[p+1]}}if(i.buildSurfaceArea==null){let d=0;for(const p of n){const g=p*4,m=s[g+4]-s[g],_=s[g+5]-s[g+1],v=s[g+6]-s[g+2];d+=2*(m*v+m*_+v*_)}i.buildSurfaceArea=d}let h=0;for(let d=0;d<n.length;d++){const p=n[d],g=p*4,m=o[g+3];let _=1/0,v=1/0,y=1/0,b=-1/0,x=-1/0,P=-1/0;if(m>=0){const T=g+8,C=m*4;_=Math.min(s[T],s[C]),v=Math.min(s[T+1],s[C+1]),y=Math.min(s[T+2],s[C+2]),b=Math.max(s[T+4],s[C+4]),x=Math.max(s[T+5],s[C+5]),P=Math.max(s[T+6],s[C+6])}else if(t)for(let T=0;T<-m;T++){const C=g+8+T*4,B=o[C],U=o[C+1],D=o[C+2],z=u[C/4];if(z<0)return!1;const R=t.ranges[z*2],k=t.ranges[z*2+1];if(!gu(l,c,t.normal,3,B,U,D,R*t.scale,k*t.scale,f,0))return!1;o[C+3]=i.builder==="tinybvh"?_p(R,k):mu(R,k),_=Math.min(_,f[0]),v=Math.min(v,f[1]),y=Math.min(y,f[2]),b=Math.max(b,f[3]),x=Math.max(x,f[4]),P=Math.max(P,f[5])}else{const T=a[p],C=T+1+r[T];for(let B=T+1;B<C;B++){const U=r[B]*c,D=l[U],z=l[U+1],R=l[U+2];!isFinite(D)||!isFinite(z)||!isFinite(R)||(_=Math.min(_,D),v=Math.min(v,z),y=Math.min(y,R),b=Math.max(b,D),x=Math.max(x,z),P=Math.max(P,R))}}const M=b-_,w=x-v,S=P-y;h+=2*(M*S+M*w+S*w),s[g]=_,s[g+1]=v,s[g+2]=y,s[g+4]=b,s[g+5]=x,s[g+6]=P}return!e.dynamic||!(h>i.buildSurfaceArea*Pp)}function Cp(i,e,t){if(!i.instancesBuffer||!i.buffer.byteLength||!t.size)return[];const a=Gs(i,new Int32Array(i.buffer)),r=new Float32Array(i.instancesBuffer),n=[];for(const s of t){const o=a.leavesBySource.get(s);if(o)for(const l of o)for(const c of a.instancesByLeaf.get(l)??[]){if(c.source!==s)continue;const u=c.target*Aa+36;_u(r,u,Ai(e,s)),n.push({offset:u*4,size:16})}}return Kn(n)}function vr(i){return i.materials[0]}function Or(i){return vr(i).displacementMap}function Ba(i){return i.materials[0].displacementScale}const Zn=new WeakMap;let Rp=1;const ul=new WeakMap;function fl(i){let e=ul.get(i);return e==null&&(e=Rp++,ul.set(i,e)),e}function Dr(i){const e=i.image;return[fl(i.source??i),fl(e),i.version,e.width,e.height].join("|")}const ta=new Map;function Ur(i){const e=i.geometry,t=vr(i),a=t?.displacementMap;if(!t)return;const r=Ba(i);if(a&&(r!==0||t.displacementBias!==0))return["displacement",e.version,Dr(a),+a.flipY,a.uvScale.join(","),a.uvOffset.join(","),a.uvChannel,a.wrapS,a.wrapT,a.colorSpace,r,t.displacementBias,t.displacementUvProjectionScale,t.displacementUvProjection].join("|")}function Ip(i){const e=Ur(i);if(e==null)return i.geometry;const t=Zn.get(i.geometry)?.get(e);if(!t){const a=new Qt(i.geometry);return a.dynamic=i.geometry.dynamic,a.version=i.geometry.version,Bp(i,a)}return t}function Bp(i,e){const t=Ur(i);if(t==null)return i.geometry;let a=Zn.get(i.geometry);return a||(a=new Map,Zn.set(i.geometry,a)),a.size>=4&&!a.has(t)&&a.clear(),a.set(t,e),e}function Ea(i){return Ip(i)??i.geometry}function Lp(i,e){const t=e.width;let a,r,n;if(qt(e))a=e.data,r=Math.max(1,Math.floor(e.data.length/(e.width*e.height))),n=e.data instanceof Uint8Array||e.data instanceof Uint8ClampedArray?o=>o:o=>Math.round(Math.min(Math.max(o,0),1)*255);else{const s=fi(),o=s.getContext("2d");if(!o)throw new Error("The displacement texture is not CPU-readable.");if(s.width=t,s.height=t,Ra(e))throw new Error("ProceduralSky is only supported as an environment or background.");o.drawImage(e,0,0,t,t),a=o.getImageData(0,0,t,t).data,r=4,n=l=>l}return op(t,r,s=>n(a[s]))}function Op(i,e,t){const a=i.indexArray,r=i.uv?.array,n=t.displacementUvProjection;if(!e)return;if(!r&&n==="none")throw new Error("UV displacement requires texture coordinates; use triplanar, spherical, or cylindrical projection for a UV-less mesh.");const s=e.image,o=e.flipY;if(!s.width||!s.height)return;const l=a.length/3,c=hu(l);if(c)return c;const u=Dr(e);let f=ta.get(u);return f||(f=Lp(i,s),ta.size>=4&&ta.delete(ta.keys().next().value),ta.set(u,f)),fp(i,f,s.width,o,t)}const hl=new WeakSet;function Dp(i){for(const{geometry:e,materials:t}of i)!e.tangent&&!hl.has(e)&&t.some(a=>a.anisotropyMap||a.specularAnisotropyRotation!==0||a.coatAnisotropyRotation!==0||a.specularAnisotropyModel==="gltf"&&a.specularAnisotropy>0)&&(console.warn("MuTracer: anisotropy direction has no vertex tangent; deriving a frame from the selected UV set with a stable fallback for degenerate UVs."),hl.add(e)),e.position?.array.length&&(e.normal||fu(e),!e.tangent&&e.uv&&t.some(Br)&&wc(e))}function bu(i,e=!0){const t=e?Ea(i):i.geometry;return t.normal||fu(t),!t.tangent&&t.uv&&i.materials.some(Br)&&wc(t),t}function xu(i){const e=bu(i),t=Or(i),a=t?Ba(i):0,r=a!==0?Op(e,t,vr(i)):void 0,n=t?vr(i).displacementBias:0;return{geometry:sp(e,n),displacementScale:a,trianglesDisplacement:r}}function Jn(i,e){return!!i.geometry.position?.array.length&&!i.geometry.dynamic&&(!Ne(Ea(i))||!!e&&!Nd(Ea(i),e))}function Up(i,e){const t=Or(i);return{geometry:i.geometry,version:i.geometry.version,cacheKey:Ur(i),bvh:Ne(e),displacementMap:t,displacementScale:Ba(i),displacementTextureKey:t?Dr(t):void 0}}function Sn(i,e,t){return i.geometry===t.geometry&&i.geometry.version===t.version&&Ur(i)===t.cacheKey&&Ne(e)===t.bvh&&Or(i)===t.displacementMap&&Ba(i)===t.displacementScale&&(!t.displacementMap||Dr(t.displacementMap)===t.displacementTextureKey)}function zp(i,e=!0){const t=bu(i,e),a=e&&Or(i)?Ba(i):0;if(t.dynamic&&Ne(t)?.builder!=="builtin"&&ei(t,void 0),!Ne(t)){const r=e?xu(i):{geometry:t,displacementScale:a,trianglesDisplacement:void 0};ei(t,$s(r.geometry,r.displacementScale,r.trianglesDisplacement))}return{geometry:t,displacementScale:a}}function kp(i,e={}){const t=rp(i,a=>zp(a,e.displacement!==!1),Lr,!0,e.mergeAttributes!==!1);return su(t.instances,t.instanceBindings),t}function Np(i,e,t){const a=new Set;for(let r=0;r<i.length;r++){const n=i[r].mesh;if(!e.has(n))continue;if(Array.isArray(t)){a.add(r);continue}const s=t.bindingSlots[r]??[],o=s.length===Zt(n)?Wd(t,n):void 0;if(o)for(const{start:l,end:c}of o)for(let u=l;u<Math.min(c,s.length);u++)a.add(s[u]);else for(const l of s)a.add(l)}return a}function dl(i,e,t){const a=mr(i,e,t);return su(a,i),a}function Fp(i,e,t){const a=new Set;if(Array.isArray(e))return a;let r=0,n=0;for(const{mesh:s}of i){const o=Zt(s),l=r+o;for(;n<e.length&&e.sourceIndices[n]<l;){if(t.has(s)){const c=e.sourceIndices[n]-r,u=s instanceof At?s.colors:void 0;for(let f=0;f<3;f++)e.colors[n*3+f]=u?.[c*3+f]??1;a.add(n)}n++}r=l}return a}async function $p(i,e){const t={geometryCount:0,bvhTimeMs:0,failedMeshes:[],workerUnavailable:!1,tinyBvhUnavailable:!1},a=new Map;for(const f of i){if(!f.geometry.position?.array.length||f.geometry.dynamic)continue;const h=Ea(f);if(!(a.has(h)||!Jn(f,e.config??e)&&!e.rebuild))try{a.set(h,{mesh:f,snapshot:Up(f,h)})}catch{t.failedMeshes.push(f)}}const r=e.useWorker?e.workerPool??new Ss(1):void 0;async function n(f,h,d){const{geometry:p,displacementScale:g,trianglesDisplacement:m}=f;let _;if(d)_=await nd(p,g,m,h,h==="tinybvh"?e.layout:"bvh2",e.spatialSplits,r);else if(h==="tinybvh"){const{buildTinyBvh:v}=await Ot(async()=>{const{buildTinyBvh:y}=await import("./TinyBvhBuilder-Bia0rk2Y.js");return{buildTinyBvh:y}},__vite__mapDeps([3,4,1]),import.meta.url);_=await v(p,g,m,e.layout,e.spatialSplits)}else{const v=performance.now();_={...$s(p,g,m),bvhTimeMs:performance.now()-v}}if(h==="tinybvh"&&(_.builder!=="tinybvh"||!_.buffer.byteLength))throw new Error("TinyBVH did not build every scene geometry.");return t.bvhTimeMs+=_.bvhTimeMs??0,_}async function s(f){let h=e.builder,d=e.useWorker&&!t.workerUnavailable;for(;;){if(e.isCancelled?.())throw new ma;try{return await n(f,h,d)}catch(p){if(p instanceof ma)throw p;if(p instanceof Si&&d)t.workerUnavailable=!0,d=!1;else if(h==="tinybvh")t.tinyBvhUnavailable=!0,h="builtin",d=e.useWorker&&!t.workerUnavailable;else throw p}}}let o=0;const l=[...a].sort(([f],[h])=>(h.indices?.array.length??0)-(f.indices?.array.length??0));let c=0;async function u(){for(;c<l.length&&!e.isCancelled?.();){const[f,{mesh:h,snapshot:d}]=l[c++];try{if(!Sn(h,f,d))continue;const p=xu(h),g=e.config??e,m=e.cache?await e.cache.load(p,g).catch(()=>{}):void 0;if(e.isCancelled?.()||!Sn(h,f,d))continue;const _=m??await s(p);!e.isCancelled?.()&&Sn(h,f,d)&&(ei(f,_,g),t.geometryCount++,m||await e.cache?.store(p,g,_).catch(()=>{}))}catch(p){p instanceof ma||t.failedMeshes.push(h)}finally{if(!e.isCancelled?.())try{e.onProgress?.(++o/a.size)}catch{}}}}try{await Promise.allSettled(Array.from({length:Math.min(r?.size??1,a.size)},u))}finally{e.workerPool||r?.dispose()}return t}const ca=7,Su=ca**2;function Qn(i,e){if(![i.x,i.y,i.size,e].every(Number.isFinite)||i.x<0||i.x>1||i.y<0||i.y>1||i.size<0||e<=0)throw new RangeError("Depth sampling requires a viewport center in 0..1, a non-negative size and a positive aspect.");return new Float32Array([i.x,1-i.y,i.size/e,i.size])}function Gp(i){const e=new Float32Array(Su);for(let t=0;t<e.length;t++)e[t]=i[t*4];return e}const Wp={agx:0,aces:1,cineon:2,reinhard:3,linear:4},Mu=`
fn linearToSrgb(color:vec3f)->vec3f{
let linear=max(color,vec3f(0.0));
let low=linear*12.92;
let high=1.055*pow(linear,vec3f(1.0/2.4))-0.055;
return select(high,low,linear<=vec3f(0.0031308));
}
`,jp=`
fn mc(color:vec3f)->vec3f{
return clamp(color,vec3f(0.0),vec3f(1.0));
}
fn kt(color:vec3f)->vec3f{
return clamp(color/(vec3f(1.0)+color),vec3f(0.0),vec3f(1.0));
}
fn lK(lg:vec3f)->vec3f{
let color=max(vec3f(0.0),lg-0.004);
return pow((color*(6.2*color+0.5))/
(color*(6.2*color+1.7)+0.06),vec3f(2.2));
}
fn sI(value:vec3f)->vec3f{
let kd=value*(value+0.0245786)-0.000090537;
let ag=value*(0.983729*value+0.4329510)+0.238081;
return kd/ag;
}
fn ox(lg:vec3f)->vec3f{
let tO=mat3x3f(
vec3f(0.59719,0.07600,0.02840),
vec3f(0.35458,0.90834,0.13383),
vec3f(0.04823,0.01566,0.83777)
);
let outputMatrix=mat3x3f(
vec3f(1.60475,-0.10208,-0.00327),
vec3f(-0.53108,1.10813,-0.07276),
vec3f(-0.07367,-0.00605,1.07602)
);
let color=tO*(lg/0.6);
return clamp(outputMatrix*sI(color),vec3f(0.0),vec3f(1.0));
}
fn gS(value:vec3f)->vec3f{
let value2=value*value;
let vU=value2*value2;
return 15.5*vU*value2-40.14*vU*value
+31.96*vU-6.868*value2*value
+0.4298*value2+0.1191*value-0.00232;
}
fn pn(lg:vec3f)->vec3f{
let qq=mat3x3f(
vec3f(1.6605,-0.1246,-0.0182),
vec3f(-0.5876,1.1329,-0.1006),
vec3f(-0.0728,-0.0083,1.1187)
);
let qr=mat3x3f(
vec3f(0.6274,0.0691,0.0164),
vec3f(0.3293,0.9195,0.0880),
vec3f(0.0433,0.0113,0.8956)
);
let tQ=mat3x3f(
vec3f(0.856627153315983,0.137318972929847,0.11189821299995),
vec3f(0.0951212405381588,0.761241990602591,0.0767994186031903),
vec3f(0.0482516061458583,0.101439036467562,0.811302368396859)
);
let sB=mat3x3f(
vec3f(1.1271005818144368,-0.1413297634984383,-0.14132976349843826),
vec3f(-0.11060664309660323,1.157823702216272,-0.11060664309660294),
vec3f(-0.016493938717834573,-0.016493938717834257,1.2519364065950405)
);
var color=tQ*(qr*lg);
color=clamp((log2(max(color,vec3f(1e-10)))+12.47393)/16.5,vec3f(0.0),vec3f(1.0));
color=sB*gS(color);
color=pow(max(color,vec3f(0.0)),vec3f(2.2));
return clamp(qq*color,vec3f(0.0),vec3f(1.0));
}
fn bM(color:vec3f)->vec3f{
let toneMappingMode=i32(toneMappingParams.x);
if(toneMappingMode==1){return ox(color);}
if(toneMappingMode==2){return lK(color);}
if(toneMappingMode==3){return kt(color);}
if(toneMappingMode==4){return mc(color);}
return pn(color);
}
${Mu}
fn fS(lg:vec3f)->vec3f{
let contrast=colorGradingParams.x;
let saturation=colorGradingParams.y;
let temperature=colorGradingParams.z;
let tint=colorGradingParams.w;
let Ac=vec3f(
1.0+temperature*0.16+tint*0.04,
1.0-tint*0.12,
1.0-temperature*0.16+tint*0.04
);
var color=max(lg*Ac,vec3f(0.0));
color=max((color-0.18)*contrast+0.18,vec3f(0.0));
let luminance=dot(color,vec3f(0.2126,0.7152,0.0722));
return max(mix(vec3f(luminance),color,saturation),vec3f(0.0));
}
`;function Hp(i="srgb"){return`
var finalColor=load_colorTex(uv,0);
var kY=vec4(0.0);
if(bloomIntensity>0.0){
kY=load_bloomTex(uv,0)*bloomIntensity;
finalColor=vec4f(finalColor.rgb+kY.rgb,finalColor.a);
}

var gradedColor=fS(finalColor.rgb*exposure);
let kh=smoothstep(0.2,0.72,distance(vec2f(uv)/vec2f(colorTexRegion()),vec2f(0.5)));
gradedColor*=1.0-toneMappingParams.y*kh;
let hD=hdrOutputEnabled>0.5;
if(!hD){
gradedColor=bM(gradedColor);
}
let pJ=select(
${i==="srgb"?"linearToSrgb(gradedColor)":"pow(max(gradedColor, vec3f(0.0)), vec3f(1.0 / 2.2))"},
linearToSrgb(gradedColor),
hD
);
var rW=pJ;
if(flatBackgroundColor.a>0.5){
let kT=clamp(
load_flatBackgroundMaskTex(uv,0).a,
0.0,
1.0
);
let tn=linearToSrgb(max(flatBackgroundColor.rgb,vec3f(0.0)));
rW=mix(tn,pJ,kT);
if(bloomIntensity>0.0){
var unbloomedColor=fS(
max(finalColor.rgb-kY.rgb,vec3f(0.0))
*exposure
);
unbloomedColor*=1.0-toneMappingParams.y*kh;
if(!hD){
unbloomedColor=bM(unbloomedColor);
}
let xe=select(
${i==="srgb"?"linearToSrgb(unbloomedColor)":"pow(max(unbloomedColor, vec3f(0.0)), vec3f(1.0 / 2.2))"},
linearToSrgb(unbloomedColor),
hD
);
rW+=max(pJ-xe,vec3f(0.0))
*(1.0-kT);
}
}
finalColor=vec4f(rW,finalColor.a);
if(bloomIntensity>0.0){
finalColor.a=max(finalColor.a,min(dot(kY.rgb,vec3f(0.2125,0.7154,0.0721)),1.0));
}

if(shadowCatcherEnabled>0.5){
let shadowCatcher=load_shadowCatcherTex(uv,0);
let coverage=clamp(shadowCatcher.r,0.0,1.0);
let opacity=max(clamp(shadowCatcher.a/max(coverage,0.000001),0.0,1.0)-(1.0-shadowCatcherAlpha),0.0);
if(coverage>0.0||flatBackgroundColor.a>0.5){
let foreground=load_foregroundTex(uv,0);
let background=load_catcherBackgroundTex(uv,0);

let ni=select(0.0,clamp(background.a-coverage,0.0,1.0-coverage),flatBackgroundColor.a>0.5);
var foregroundColor=fS((foreground.rgb+kY.rgb)*exposure);
var backgroundColor=fS((background.rgb/max(background.a,0.000001)+kY.rgb)*exposure);
foregroundColor*=1.0-toneMappingParams.y*kh;
backgroundColor*=1.0-toneMappingParams.y*kh;
if(!hD){
foregroundColor=bM(foregroundColor);
backgroundColor=bM(backgroundColor);
}
foregroundColor=select(${i==="srgb"?"linearToSrgb(foregroundColor)":"pow(max(foregroundColor, vec3f(0.0)), vec3f(1.0 / 2.2))"},linearToSrgb(foregroundColor),hD);
backgroundColor=select(${i==="srgb"?"linearToSrgb(backgroundColor)":"pow(max(backgroundColor, vec3f(0.0)), vec3f(1.0 / 2.2))"},linearToSrgb(backgroundColor),hD);
if(flatBackgroundColor.a>0.5){
var unbloomedBackground=fS(background.rgb/max(background.a,0.000001)*exposure);
unbloomedBackground*=1.0-toneMappingParams.y*kh;
if(!hD){unbloomedBackground=bM(unbloomedBackground);}
let pK=select(${i==="srgb"?"linearToSrgb(unbloomedBackground)":"pow(max(unbloomedBackground, vec3f(0.0)), vec3f(1.0 / 2.2))"},linearToSrgb(unbloomedBackground),hD);
let BK=select(vec3f(0.0),max(backgroundColor-pK,vec3f(0.0)),bloomIntensity>0.0);
backgroundColor=linearToSrgb(max(flatBackgroundColor.rgb,vec3f(0.0)))+BK;
}

let gM=coverage*opacity;
let pp=clamp(dot(kY.rgb,vec3f(0.2125,0.7154,0.0721)),0.0,1.0);
let iI=max(foreground.a,pp*(1.0-coverage-ni));
let kP=max(background.a,pp*coverage);
let mK=(kP-ni)*(1.0-opacity)+ni;
let alpha=iI+mK+gM;
let premultiplied=foregroundColor*iI
+backgroundColor*mK
+shadowCatcherColor*gM;
finalColor=vec4f(premultiplied/max(alpha,0.000001),alpha);
}
}

output.color=finalColor;

`}const Vp=Hp();function qp(i="output.denoiseColor",e="finalColor",t="srgb"){const a="select(pow((encoded + 0.055) / 1.055, vec3f(2.4)), encoded / 12.92, encoded <= vec3f(0.04045))";return`
let encoded=max(${e}.rgb,vec3f(0.0));
let displayLinear= ${t==="srgb"?a:`select(pow(encoded,vec3f(2.2)), ${a},hD)`};
${i} =vec4f(displayLinear, ${e}.a);

`}function Yp(i="output.denoiseAlbedo"){return`
let rawAlbedo=load_flatBackgroundMaskTex(uv,0);
var sZ=rawAlbedo.rgb;
if(shadowCatcherEnabled>0.5&&flatBackgroundColor.a<0.5){
let coverage=clamp(load_shadowCatcherTex(uv,0).r,0.0,1.0);
let background=load_catcherBackgroundTex(uv,0);
if(coverage>0.0&&background.a>0.0){
var jV=fS(background.rgb/background.a*exposure);
jV*=1.0-toneMappingParams.y*kh;
if(!hD){jV=bM(jV);}

let wU=clamp(background.a,0.0,coverage);
sZ+=wU*(clamp(jV,vec3f(0.0),vec3f(1.0))-vec3f(1.0));
}
}
${i} =vec4f(clamp(sZ,vec3f(0.0),vec3f(1.0)),rawAlbedo.a);
`}const Xp=qp()+Yp();function Kp(i="srgb"){return`
let denoised=load_colorTex(uv,0);

let alpha=select(load_composedTex(uv,0).a,clamp(denoised.a,0.0,1.0),denoisedAlpha>0.5);
let linear=max(denoised.rgb,vec3f(0.0));
let encoded= ${i==="srgb"?"linearToSrgb(linear)":"select(pow(linear, vec3f(1.0 / 2.2)), linearToSrgb(linear), hdrOutputEnabled > 0.5)"};
output.color=vec4f(select(vec3f(0.0),encoded,alpha>0.0),alpha);
`}const Zp=Kp(),wu=`
fn gj(color:f32,count:f32,hit:f32,zL:f32,rgb:bool)->f32{
if(count<=0.0){
return 0.0;
}
let total=max(count,zL);
let divisor=select(total,hit,(rgb&&(hit>0.0)));
return(color/divisor);
}
fn le(color:f32,coverage:f32,flat:bool,rgb:bool)->f32{
if((flat&&rgb)&&(coverage>0.0)){
return(color*coverage);
}
return color;
}
`;function _a(i,e=0,t=8){return Math.max(e,t,2**Math.ceil(Math.log2(Math.max(1,i))))}class Au{device;modules=new Map;moduleIds=new Map;bindGroupLayouts=new Map;layouts=new Map;pipelines=new Map;renderPipelines=new Map;computePipelines=new Map;ids=new WeakMap;nextId=0;constructor(e){this.device=e}id(e){let t=this.ids.get(e);return t===void 0&&(t=++this.nextId,this.ids.set(e,t)),t}remember(e,t,a,r){return e.delete(t),e.set(t,a),e.size>r&&e.delete(e.keys().next().value),a}createShaderModule(e){const t=e.code,a=this.remember(this.modules,t,this.modules.get(t)??this.device.createShaderModule(e),8),r=this.remember(this.moduleIds,t,this.moduleIds.get(t)??this.id(a),128);return this.ids.set(a,r),a}createBindGroupLayout(e){const t=Array.from(e.entries),a=JSON.stringify(t);return this.remember(this.bindGroupLayouts,a,this.bindGroupLayouts.get(a)??this.device.createBindGroupLayout({...e,entries:t}),32)}createPipelineLayout(e){const t=Array.from(e.bindGroupLayouts),{bindGroupLayouts:a,label:r,...n}=e,s=JSON.stringify([n,t.map(o=>o==null?null:this.id(o))]);return this.remember(this.layouts,s,this.layouts.get(s)??this.device.createPipelineLayout({...e,bindGroupLayouts:t}),16)}createComputePipelineAsync(e){const{compute:t,layout:a}=e,r=JSON.stringify([this.id(t.module),a==="auto"?"auto":this.id(a),t.entryPoint,Object.entries(t.constants??{}).sort(([s],[o])=>s.localeCompare(o))]);let n=this.pipelines.get(r);if(!n){n=this.device.createComputePipelineAsync(e);const s=n;s.catch(()=>{this.pipelines.get(r)===s&&this.pipelines.delete(r)})}return this.remember(this.pipelines,r,n,128)}createRenderPipeline(e){const{label:t,vertex:a,fragment:r,...n}=e,s=JSON.stringify([n,{...a,module:this.id(a.module)},r&&{...r,module:this.id(r.module)}]);return this.remember(this.renderPipelines,s,this.renderPipelines.get(s)??this.device.createRenderPipeline(e),128)}createComputePipeline(e){const{label:t,compute:a,...r}=e,n=JSON.stringify([r,{...a,module:this.id(a.module)}]);return this.remember(this.computePipelines,n,this.computePipelines.get(n)??this.device.createComputePipeline(e),128)}clear(){this.modules.clear(),this.moduleIds.clear(),this.bindGroupLayouts.clear(),this.layouts.clear(),this.pipelines.clear(),this.renderPipelines.clear(),this.computePipelines.clear()}}const pl=new WeakMap;function Bt(i){let e=pl.get(i);return e||pl.set(i,e=new Au(i)),e}function Jp(i,e,t=!1){return i.map((a,r)=>`
fn ${a}Region()->vec2u{
return ${t?`imageRegions[${r}].xy`:`textureDimensions(${a})`};
}
fn load_${a}(pixel:vec2i,level:i32)->vec4f{
${t?`if(any(pixel<vec2i(0))||any(pixel>=vec2i(${a}Region()))){return vec4f(0.0);}`:""}
return textureLoad(${a},pixel,level);
}
${e.map(n=>`
fn sample_${a}_${n}(coord:vec2f)->vec4f{
${t?`
let mo=textureDimensions(${a});
if(all(mo== ${a}Region())){return textureSampleLevel(${a}, ${n},coord,0.0);}
let pixel=clamp(coord*vec2f(${a}Region()),vec2f(0.5),vec2f(${a}Region())-vec2f(0.5));
return textureSampleLevel(${a}, ${n},pixel/vec2f(mo),0.0);`:`return textureSample(${a}, ${n},coord);`}
}`).join("")}`).join("")}function ey(i,e=!1){return i.map(t=>`
ivec2 ${t}Region(){
return ${e?`${t}RegionSize`:`textureSize(${t},0)`};
}
vec4 load_${t}(ivec2 pixel,int level){
${e?`if(any(lessThan(pixel,ivec2(0)))||any(greaterThanEqual(pixel, ${t}Region())))return vec4(0.0);`:""}
return texelFetch(${t},pixel,level);
}
vec4 sample_${t}(vec2 coord){
${e?`
ivec2 mo=textureSize(${t},0);
if(all(equal(mo, ${t}Region())))return texture(${t},coord);
vec2 pixel=clamp(coord*vec2(${t}Region()),vec2(0.5),vec2(${t}Region())-vec2(0.5));
return texture(${t},pixel/vec2(mo));`:`return texture(${t},coord);`}
}`).join("")}const Eu=new WeakMap;function Pu(i,e,t){Eu.set(i,{width:e,height:t})}function Qp(i){return Eu.get(i)??{width:i.width,height:i.height}}function Xi(i){if(!i)return 0;const e=i.format==="rgba32float"?16:i.format==="rgba16float"||i.format==="rg32float"?8:(i.format==="r32float",4);return i.width*i.height*i.depthOrArrayLayers*e}const ua=`
@vertex
fn main(
@builtin(vertex_index)vertexIndex:u32
)->@builtin(position)vec4f{
const pos=array(
vec2(-1.0,-1.0),vec2(1.0,-1.0),vec2(-1.0,1.0),
vec2(-1.0,1.0),vec2(1.0,-1.0),vec2(1.0,1.0),
);

return vec4<f32>(pos[vertexIndex],0.0,1.0);
}
`;function em(i,e){return i.format===e.format}function _r(i,e){return i instanceof Float32Array||i instanceof Int32Array||i instanceof Uint32Array?i:(typeof i=="number"&&(i=[i]),e==="i32"||e.endsWith("i")?new Int32Array(i):e==="u32"||e.endsWith("u")?new Uint32Array(i):new Float32Array(i))}class Rt{_label;_device;_outputTextures={};_outputParams={};_pipeline;_bindGroups=[];_needsUpdatePipeline=!0;_needsUpdateOutputTextures=!0;_renderToScreen;_inputs=[];_inputViewDimensions={};_outputs=[];_uniforms=[];_uniformsMap={};_uniformBuffers={};_samplers={};_capacityWidth=0;_capacityHeight=0;_reserveCapacity=!1;_regionNames=[];_width=10;_height=10;_fsCode="";_fsMain;_fsDefine;_textureWillBeRead;constructor(e,t,a){this._label=e,this._device=t,this._fsMain=a.fsMain,this._fsDefine=a.fsDefine,this._inputs=a.inputs,this._inputViewDimensions=a.inputViewDimensions||{},this._outputs=a.outputs,this._uniforms=(a.uniforms||[]).concat({label:"viewportSize",type:"vec2f",data:[0,0]}),this._samplers=a.samplers||{},this._uniformsMap=this._uniforms.reduce((r,n)=>(r[n.label]=n,r),{}),this._textureWillBeRead=a.textureWillBeRead||!1,this._uniforms.forEach(r=>{const n=_r(r.data,r.type);this._uniformBuffers[r.label]=t.createBuffer({label:this._label,size:n.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this._device.queue.writeBuffer(this._uniformBuffers[r.label],0,n)})}reserveCapacity(){if(this._reserveCapacity)return;this._reserveCapacity=!0,this._capacityWidth=this._width,this._capacityHeight=this._height;const e=this._inputs.filter(t=>!this._inputViewDimensions[t]||this._inputViewDimensions[t]==="2d");if(this._regionNames=e,e.length){const t={label:"imageRegions",type:`array<vec4u, ${e.length}>`,data:new Uint32Array(e.length*4)};this._uniforms.push(t),this._uniformsMap[t.label]=t,this._uniformBuffers[t.label]=this._device.createBuffer({label:`${this._label}.${t.label}`,size:e.length*16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})}this._needsUpdatePipeline=!0,this._fsCode=""}setSize(e,t){e=Math.max(1,Math.ceil(e)),t=Math.max(1,Math.ceil(t));const a=e!==this._width||t!==this._height;if(this._width=e,this._height=t,a){const r=Math.max(this._capacityWidth,e),n=Math.max(this._capacityHeight,t);this._needsUpdateOutputTextures||=!this._reserveCapacity||r!==this._capacityWidth||n!==this._capacityHeight,this._capacityWidth=r,this._capacityHeight=n,this._needsUpdatePipeline=!0,this.setUniform("viewportSize",[e,t])}}setOutputParams(e){const t=!!this._renderToScreen;this._renderToScreen=void 0;const a=Object.keys(e).some(r=>!em(e[r],this._outputParams[r]||{}));this._needsUpdateOutputTextures||=a,this._needsUpdatePipeline||=a||t,(a||t)&&(this._fsCode=""),this._outputParams=e}setRenderToScreen(e,t){(!this._renderToScreen||this._renderToScreen.presentationFormat!==t)&&(this._needsUpdatePipeline=!0,this._fsCode=""),this._renderToScreen={screenTexture:e,presentationFormat:t}}setUniform(e,t){const a=this._uniformBuffers[e];this._device.queue.writeBuffer(a,0,_r(t,this._uniformsMap[e].type))}_retainedOutputs=new Set;retainOutput(e){Object.values(this._outputTextures).includes(e)&&this._retainedOutputs.add(e)}releaseOutput(e){this._retainedOutputs.delete(e)&&(Object.values(this._outputTextures).includes(e)||this._device.queue.onSubmittedWorkDone().catch(()=>{}).then(()=>e.destroy()))}getOutput(e){return this._outputTextures[e]}getMemoryBytes(){return Object.values(this._uniformBuffers).reduce((e,t)=>e+t.size,0)+Array.from(new Set([...Object.values(this._outputTextures),...this._retainedOutputs])).reduce((e,t)=>e+Xi(t),0)}dispose(){Object.keys(this._uniformBuffers).forEach(e=>{this._uniformBuffers[e].destroy()}),new Set([...Object.values(this._outputTextures),...this._retainedOutputs]).forEach(e=>e.destroy()),this._retainedOutputs.clear()}_createTexture(e){return this._device.createTexture({label:this._label,size:{width:this._reserveCapacity?this._capacityWidth:this._width,height:this._reserveCapacity?this._capacityHeight:this._height,depthOrArrayLayers:1},format:e.format,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING|(this._textureWillBeRead?GPUTextureUsage.COPY_SRC:0)})}_updateOutputTextures(e){const t=this._outputParams;for(const a in t){if(e?.includes(a))continue;const r=t[a];this._retainedOutputs.has(this._outputTextures[a])||this._outputTextures[a]?.destroy(),this._outputTextures[a]=this._createTexture(r)}}_updatePipeline(){if(!this._needsUpdatePipeline)return;this._needsUpdatePipeline=!1;const e=this._outputParams,t=this._device,a=this._getFullFs();if(a===this._fsCode)return;const{screenTexture:r,presentationFormat:n}=this._renderToScreen||{};this._fsCode=a,this._pipeline=Bt(t).createRenderPipeline({label:this._label,layout:"auto",vertex:{module:Bt(t).createShaderModule({label:this._label,code:ua}),entryPoint:"main"},fragment:{module:Bt(t).createShaderModule({label:this._label,code:a}),entryPoint:"main",targets:r?[{format:n}]:this._outputs.map(s=>({format:e[s].format}))},primitive:{topology:"triangle-list"}}),this._updateBindGroups()}_getFullFs(){const e=this._inputs,t=e.length,a=t>0;return`
${e.sort().map((n,s)=>{const l=this._inputViewDimensions[n]==="3d"?"texture_3d":"texture_2d";return`@group(0)@binding(${s})var ${n}: ${l}<f32>;`}).join(`
`)}

${a?Object.keys(this._samplers).sort().map((n,s)=>`@group(0)@binding(${s+t})var ${n}:sampler;`).join(`
`):""}
${this._uniforms.map((n,s)=>`@group(${a?1:0})@binding(${s})var<uniform> ${n.label}: ${n.type};`).join(`
`)}
struct tw{
${this._outputs.map((n,s)=>`@location(${s}) ${n}:vec4f,`).join(`
`)}
}
${Jp(this._reserveCapacity?this._regionNames:e.filter(n=>!this._inputViewDimensions[n]||this._inputViewDimensions[n]==="2d"),Object.keys(this._samplers),this._reserveCapacity)}
${this._fsDefine??""}
@fragment
fn main(
@builtin(position)coord:vec4f
)->tw{
let uv=vec2i(floor(coord.xy));
let uv2=coord.xy/viewportSize;
var output:tw;
${this._fsMain}
return output;
}
`}_updateBindGroups(){const e=[],t=this._device,a=this._inputs.length>0?1:0;this._uniforms.length>0&&(e[a]=t.createBindGroup({label:this._label,layout:this._pipeline.getBindGroupLayout(a),entries:this._uniforms.map((r,n)=>({binding:n,resource:{buffer:this._uniformBuffers[r.label]}}))})),this._bindGroups=e}createPass(e,t,a){if(this._needsUpdateOutputTextures&&!this._renderToScreen&&(this._updateOutputTextures(Object.keys(a||{})),this._needsUpdateOutputTextures=!1),this._regionNames.length){const o=new Uint32Array(this._regionNames.length*4);for(const[l,c]of this._regionNames.entries()){const u=Qp(t[c]);o.set([u.width,u.height],l*4)}this.setUniform("imageRegions",o)}for(const o of Object.values(this._outputTextures))Pu(o,this._width,this._height);this._updatePipeline();const r=this._inputs.length;r>0&&(this._bindGroups[0]=this._device.createBindGroup({label:this._label,layout:this._pipeline.getBindGroupLayout(0),entries:[...this._inputs.map((o,l)=>({binding:l,resource:t[o].createView(this._inputViewDimensions[o]?{dimension:this._inputViewDimensions[o]}:void 0)})),...Object.keys(this._samplers).map((o,l)=>({binding:l+r,resource:this._samplers[o]}))]}));const n={...this._outputTextures,...a},s=e.beginRenderPass({colorAttachments:this._renderToScreen?[{view:this._renderToScreen.screenTexture.createView(),clearValue:{r:0,g:0,b:0,a:0},storeOp:"store",loadOp:"clear"}]:this._outputs.map(o=>({view:n[o].createView(),clearValue:{r:0,g:0,b:0,a:0},loadOp:"clear",storeOp:"store"}))});s.setViewport(0,0,this._width,this._height,0,1),s.setScissorRect(0,0,this._width,this._height),s.setPipeline(this._pipeline),this._bindGroups.forEach((o,l)=>{s.setBindGroup(l,o)}),s.draw(6,1,0,0),s.end()}}function tm(i,e){return i.channels===e.channels&&i.type===e.type&&i.count===e.count&&i.atomic===e.atomic}const ml=8;class ya{_label;_device;_outputBuffers={};_outputParams={};_pipeline;_bindGroups=[];_needsUpdatePipeline=!0;_inputs=[];_outputs=[];_uniforms=[];_uniformsMap={};_uniformBuffers={};_capacityWidth=0;_capacityHeight=0;_reserveCapacity=!1;_width=10;_height=10;_execWidth;_execHeight;_workGroupSize=[ml,ml];_csCode="";_csMain;_csDefine;_groupOffsets={inputs:0,uniforms:1,outputs:2};constructor(e,t,a){this._label=e,this._device=t,this._csMain=a.csMain,this._csDefine=a.csDefine,this._inputs=a.inputs,this._outputs=a.outputs;const r=a.uniforms||[];this._uniforms=r,this._uniformsMap=this._uniforms.reduce((n,s)=>(n[s.label]=s,n),{}),r.forEach(n=>{const s=_r(n.data,n.type);this._uniformBuffers[n.label]=t.createBuffer({label:this._label+"."+n.label,size:s.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this._device.queue.writeBuffer(this._uniformBuffers[n.label],0,s)})}setCSCode({csDefine:e,csMain:t}){this._csDefine=e,this._csMain=t,this._needsUpdatePipeline=!0}reserveCapacity(){this._reserveCapacity=!0,this._capacityWidth=this._width,this._capacityHeight=this._height}setSize(e,t){e=Math.max(1,Math.ceil(e)),t=Math.max(1,Math.ceil(t));const a=e!==this._width||t!==this._height;if(this._width=e,this._height=t,a){this._needsUpdatePipeline=!0;const r=Math.max(this._capacityWidth,e),n=Math.max(this._capacityHeight,t),s=r!==this._capacityWidth||n!==this._capacityHeight;if(this._capacityWidth=r,this._capacityHeight=n,this._reserveCapacity&&!s)return;for(const o in this._outputBuffers)this._outputBuffers[o].destroy();this._outputBuffers={}}}setExecuteSize(e,t){e=Math.max(1,Math.ceil(e)),t=Math.max(1,Math.ceil(t)),this._execWidth=e,this._execHeight=t}setOutputParams(e){this._invalidateChangedOutputBuffers(e),this._outputParams=e,this._needsUpdatePipeline=!0}setUniform(e,t){const a=this._uniformBuffers[e];this._device.queue.writeBuffer(a,0,_r(t,this._uniformsMap[e].type))}getOutput(e){const t=this._outputBuffers;return t[e]||(t[e]=this._createBuffer(e,this._outputParams[e]||{})),t[e]}getMemoryBytes(){return[...Object.values(this._uniformBuffers),...Object.values(this._outputBuffers)].reduce((e,t)=>e+t.size,0)}dispose(){Object.keys(this._uniformBuffers).forEach(e=>{this._uniformBuffers[e].destroy()}),Object.keys(this._outputBuffers).forEach(e=>{this._outputBuffers[e].destroy()})}setWorkGroupSize(e,t){this._needsUpdatePipeline=e!==this._workGroupSize[0]||t!==this._workGroupSize[1],this._workGroupSize=[e,t]}_getActualWorkgroupSize(){return[Math.min(this._workGroupSize[0],this._execWidth??this._width),Math.min(this._workGroupSize[1],this._execHeight??this._height)]}_createBuffer(e,t){const a=t.channels??4,r=(this._reserveCapacity?this._capacityWidth*this._capacityHeight:this._width*this._height)*a*(t.count??1)*4;return this._device.createBuffer({label:this._label+"."+e,size:Math.max(r,80),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC})}_invalidateChangedOutputBuffers(e){const t=this._outputBuffers,a=this._outputParams;for(const r in t)tm(e[r]||{},a[r]||{})||(t[r].destroy(),delete t[r])}_updateOutputBuffers(e){const t=this._outputBuffers,a=this._outputParams;for(const r in a)!t[r]&&!e?.includes(r)&&(t[r]=this._createBuffer(r,a[r]))}_updatePipeline(e,t){if(!this._needsUpdatePipeline)return;this._needsUpdatePipeline=!1;const a=this._device,r=this._getFullCs(e,t);r!==this._csCode&&(this._csCode=r,this._pipeline=Bt(a).createComputePipeline({label:this._label,layout:"auto",compute:{module:Bt(a).createShaderModule({label:this._label,code:r}),entryPoint:"main"}}),this._updateBindGroups())}_getFullCs(e,t){const a=this._inputs,r=this._uniforms;let n=0;const s=this._groupOffsets={inputs:0,uniforms:0,outputs:0},o=this._getActualWorkgroupSize();a.length>0&&n++,r.length>0&&(s.uniforms=n,n++);function l(u){const{type:f="f32",channels:h}=u;let d=h===1?f:`vec${h}${f[0]}`;return u.atomic&&(d=`atomic<${d}>`),d}return s.outputs=n,`
${a.sort().map((u,f)=>{const h=`@group(${s.inputs})@binding(${f}) `,d=`in_${u}`;return t[u]==="texture"?`${h} var ${d}:texture_2d<f32>;`:`${h} var<storage,read> ${d}:array<${l(e[u])}>;`}).join(`
`)}
${this._uniforms.map((u,f)=>`@group(${s.uniforms})@binding(${f})var<uniform> ${u.label}: ${u.type};`).join(`
`)}

${this._outputs.map((u,f)=>`@group(${s.outputs})@binding(${f})var<storage,read_write>out_${u}:array<${l(this._outputParams[u]||{})}>;`).join(`
`)}
${this._csDefine??""}
@compute@workgroup_size(${o[0]}, ${o[1]},1)
fn main(@builtin(global_invocation_id)globalId:vec3u){
${this._csMain}
}
`}_updateBindGroups(){const e=[],t=this._device,a=this._groupOffsets;this._uniforms.length>0&&(e[a.uniforms]=t.createBindGroup({label:this._label+".uniforms",layout:this._pipeline.getBindGroupLayout(a.uniforms),entries:this._uniforms.map((r,n)=>({binding:n,resource:{buffer:this._uniformBuffers[r.label]}}))})),this._bindGroups=e}createPass(e,t,a){this._updateOutputBuffers(Object.keys(a||{}));const r={...this._outputBuffers,...a},n=this._inputs.reduce((c,u)=>(c[u]=t[u].buffer?"buffer":"texture",c),{});this._updatePipeline(t,n);const s=this._groupOffsets;this._inputs.length>0&&(this._bindGroups[s.inputs]=this._device.createBindGroup({label:this._label+".inputs",layout:this._pipeline.getBindGroupLayout(s.inputs),entries:this._inputs.map((c,u)=>({binding:u,resource:t[c].buffer?{buffer:t[c].buffer}:t[c].texture.createView()}))})),this._bindGroups[s.outputs]=this._device.createBindGroup({label:this._label+".outputs",layout:this._pipeline.getBindGroupLayout(s.outputs),entries:this._outputs.map((c,u)=>({binding:u,resource:{buffer:r[c]}}))});const o=e.beginComputePass();o.setPipeline(this._pipeline),this._bindGroups.forEach((c,u)=>{o.setBindGroup(u,c)});const l=this._getActualWorkgroupSize();o.dispatchWorkgroups(Math.ceil((this._execWidth??this._width)/l[0]),Math.ceil((this._execHeight??this._height)/l[1]),1),o.end()}}const Mn=`
fn xs(value:vec3f)->vec3f{
let linear=clamp(value,vec3f(0.0),vec3f(1.0));
return select(1.055*pow(linear,vec3f(1.0/2.4))-0.055,
12.92*linear,linear<=vec3f(0.0031308));
}
fn xr(value:vec3f)->vec3f{
let encoded=clamp(value,vec3f(0.0),vec3f(1.0));
return select(pow((encoded+0.055)/1.055,vec3f(2.4)),
encoded/12.92,encoded<=vec3f(0.04045));
}
fn vI(value:vec3f)->vec3f{
return clamp(value,vec3f(0.0),vec3f(1.0));
}
`;function fa(i,e,t){return i?`in_${e}[imageIndex(vec2i(${t}))]`:`textureLoad(in_${e}, ${t}, 0)`}const gl=`
fn imageIndex(pixel:vec2i)->u32{return u32(pixel.y*imageSize.x+pixel.x);}
`,im=i=>`
if(globalId.x>=u32(imageSize.x)||globalId.y>=u32(imageSize.y)){return;}
let index=globalId.x+globalId.y*u32(imageSize.x);
let raw= ${fa(i,"albedo","vec2u(globalId.xy)")};
let encoded=xs(raw.rgb);
out_albedo[index]=vec4f(encoded,raw.a);
`,am=i=>`
if(globalId.x>=u32(imageSize.x)||globalId.y>=u32(imageSize.y)){return;}
let index=globalId.x+globalId.y*u32(imageSize.x);
let filtered=in_albedo[index];
let linear=xr(filtered.rgb);
var result=linear;
let kT= ${fa(i,"rawAlbedo","vec2i(globalId.xy)")}.a;
if(preserveSurfaceTexture!=0u){

let pixel=vec2i(globalId.xy);
let center= ${fa(i,"rawNormal","pixel")};
let n=normalize(center.rgb*2.0-1.0+vec3f(1e-8));
var qO=0.0;
for(var y=-1;y<=1;y++){
for(var x=-1;x<=1;x++){
let iN= ${fa(i,"rawNormal","clamp(pixel + vec2i(x, y), vec2i(0), imageSize - 1)")};
let nn=normalize(iN.rgb*2.0-1.0+vec3f(1e-8));
qO=max(qO,
max(1.0-dot(n,nn),abs(center.a-iN.a)));
}
}
let BO=smoothstep(0.02,0.1,qO);
let raw=clamp(${fa(i,"rawAlbedo","pixel")}.rgb,
vec3f(0.0),vec3f(1.0));
result=mix(raw,linear,BO);
}
out_albedo[index]=vec4f(result,kT);
`,rm=`
if(globalId.x>=u32(imageSize.x)||globalId.y>=u32(imageSize.y)){return;}
let index=globalId.x+globalId.y*u32(imageSize.x);
out_normal[index]=vec4f(vI(in_normal[index].rgb),1.0);
`;function Tu(i,e,t=!1){const a=[{label:"imageSize",type:"vec2i",data:new Int32Array([1,1])}],r=i.get(t?"oidnBufferAlbedoEncodePass":"oidnAlbedoEncodePass",()=>{const o=new ya("OIDN albedo sRGB encode",e,{inputs:["albedo"],outputs:["albedo"],uniforms:a,csDefine:Mn+(t?gl:""),csMain:im(t)});return o.setOutputParams({albedo:{channels:4}}),o}),n=i.get(t?"oidnBufferAlbedoDecodePass":"oidnAlbedoDecodePass",()=>{const o=new ya("OIDN albedo sRGB decode",e,{inputs:["albedo","rawAlbedo","rawNormal"],outputs:["albedo"],uniforms:[...a,{label:"preserveSurfaceTexture",type:"u32",data:0}],csDefine:Mn+(t?gl:""),csMain:am(t)});return o.setOutputParams({albedo:{channels:4}}),o}),s=i.get("oidnNormalSanitizePass",()=>{const o=new ya("OIDN normal sanitize",e,{inputs:["normal"],outputs:["normal"],uniforms:a,csDefine:Mn,csMain:rm});return o.setOutputParams({normal:{channels:4}}),o});return{albedoEncode:r,albedoDecode:n,normalSanitize:s}}const Cu=`
override AOV_COMPACT:bool=false;
fn uC(value:vec2u)->vec4f{return vec4f(unpack2x16float(value.x),unpack2x16float(value.y));}
fn Cv(value:vec4f)->vec2u{return vec2u(pack2x16float(value.xy),pack2x16float(value.zw));}
`;function vl(i,e,t){const a=new RegExp(e.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/\s+/g,"\\s*"));return Cu+i.replace(a,`@group(0)@binding(0)var<storage,read>accumulation:array<u32>;
fn CC(source:u32)-> ${t} {
if(AOV_COMPACT){let o=source*6u;return ${t}(vec4f(bitcast<f32>(accumulation[o]),0,0,0),
vec4f(0,0,0,bitcast<f32>(accumulation[o+1u])),uC(vec2u(accumulation[o+2u],accumulation[o+3u])),uC(vec2u(accumulation[o+4u],accumulation[o+5u])));}
let o=source*16u;
return ${t}(bitcast<vec4f>(vec4u(accumulation[o],accumulation[o+1u],accumulation[o+2u],accumulation[o+3u])),
bitcast<vec4f>(vec4u(accumulation[o+4u],accumulation[o+5u],accumulation[o+6u],accumulation[o+7u])),
bitcast<vec4f>(vec4u(accumulation[o+8u],accumulation[o+9u],accumulation[o+10u],accumulation[o+11u])),
bitcast<vec4f>(vec4u(accumulation[o+12u],accumulation[o+13u],accumulation[o+14u],accumulation[o+15u])));
}`).split("let pixel=accumulation[source];").join("let pixel=CC(source);").replace("let pixel=accumulation[index];","let pixel=CC(index);")}function nm(i){return i.includes("struct DisplayAovAccum")?vl(i,"@group(0)@binding(0)var<storage,read>accumulation:array<DisplayAovAccum>;","DisplayAovAccum"):vl(i,"@group(0)@binding(0)var<storage,read>accumulation:array<AovResolvedAccumulation>;","AovResolvedAccumulation")}function Ws(i,e=9,t=!0){return`
struct AovResolvedAccumulation{geometry:vec4f,position:vec4f,diffuse:vec4f,specular:vec4f,}
struct AovResolvedCenter{identity:vec4u,motion:vec4f,}
@group(0)@binding(0)var<storage,read>accumulation:array<AovResolvedAccumulation>;
@group(0)@binding(1)var<storage,read>center:array<AovResolvedCenter>;
@group(0)@binding(3)var<uniform>parameters:vec4u;
fn jU(source:u32,kind:u32)->vec4u{
if(kind==5u){return center[source].identity;}
var value=vec4f(0.0);
if(kind==6u){let motion=center[source].motion;value=${t?"vec4f(motion.xy,motion.w,select(0.0,3.0,motion.w!=0.0))":"vec4f(motion.xy,0.0,select(0.0,3.0,motion.w!=0.0))"};}
${i?`  else if(kind>=${e}u){
let primary=center[source+parameters.x*parameters.y];
let normalDepth=bitcast<vec4f>(primary.identity);
let hit=f32(primary.motion.w>0.0);
if(kind==${e}u){value=vec4f(normalDepth.xyz,hit);}
else if(kind==${e+1}u){value=vec4f(normalDepth.w,0.0,0.0,hit);}
else{value=vec4f(primary.motion.xyz,hit);}
}
`:""}  else{
let pixel=accumulation[source];let hits=pixel.position.w;
let scale=select(0.0,1.0/max(hits,1.0),hits>0.0);let coverage=hits/f32(max(parameters.z,1u));
if(kind==0u){value=vec4f(pixel.geometry.x*scale,0.0,0.0,coverage);}
else if(kind==1u){value=vec4f(pixel.position.xyz*scale,coverage);}
else if(kind==2u){value=vec4f(pixel.geometry.yzw*scale,coverage);}
else{let reflectance=select(pixel.diffuse,pixel.specular,kind==4u);
let inv=select(0.0,1.0/max(reflectance.w,1.0),reflectance.w>0.0);
value=vec4f(reflectance.xyz*inv,reflectance.w/f32(max(parameters.z,1u)));
}
}
return bitcast<vec4u>(value);
}
`}const sm=Ws(!0),om=`
@group(0)@binding(2)var image:texture_storage_2d<rg32float,write>;
@compute@workgroup_size(8,8)fn main(@builtin(global_invocation_id)id:vec3u){
if(any(id.xy>=parameters.xy)){return;}
let source=id.x+(parameters.y-1u-id.y)*parameters.x;
let value=bitcast<vec4f>(jU(source,parameters.w));
textureStore(image,vec2i(id.xy),vec4f(value.x,value.w,0,0));
}`,lm=`
@vertex fn vertex(@builtin(vertex_index)index:u32)->@builtin(position)vec4f{
let p=vec2f(f32((index<<1u)&2u),f32(index&2u));return vec4f(p*2.0-1.0,0,1);
}
@fragment fn fragment(@builtin(position)position:vec4f)->@location(0)vec4f{
let id=vec2u(position.xy);
let source=id.x+(parameters.y-1u-id.y)*parameters.x;
return clamp(bitcast<vec4f>(jU(source,parameters.w)),vec4f(0),vec4f(1));
}`,cm=Ws(!1)+om,um=Ws(!1)+lm;function fm(i,e=!1,t=!0){return`
struct DisplayAovAccum{geometry:vec4f,position:vec4f,diffuse:vec4f,specular:vec4f,}
struct DisplayAovCenter{identity:vec4u,motion:vec4f,}
struct DisplayAovParams{sizeKind:vec4u,mapping:vec4f,flags:vec4u,}
@group(0)@binding(0)var<storage,read>accumulation:array<DisplayAovAccum>;
@group(0)@binding(1)var<storage,read>center:array<DisplayAovCenter>;
@group(0)@binding(2)var image:texture_storage_2d<${i},write>;
@group(0)@binding(3)var<uniform>params:DisplayAovParams;

fn yG(input:u32)->u32{
var v=input;
v=(v^(v>>16u))*0x7feb352du;
v=(v^(v>>15u))*0x846ca68bu;
return v^(v>>16u);
}
fn yH(rgb:vec3f)->vec3f{
return select(1.055*pow(max(rgb,vec3f(0.0)),vec3f(1.0/2.4))-0.055,
12.92*rgb,rgb<=vec3f(0.0031308));
}
fn wZ(rgb:vec3f)->vec3f{
return select(pow((rgb+0.055)/1.055,vec3f(2.4)),rgb/12.92,
rgb<=vec3f(0.04045));
}
@compute@workgroup_size(8,8)
fn main(@builtin(global_invocation_id)id:vec3u){
let size=params.sizeKind.xy;
if(any(id.xy>=size)){return;}
let index=id.x+(size.y-1u-id.y)*size.x;
let kind=params.sizeKind.w;
let pixel=accumulation[index];
let hit=pixel.position.w;
var color=vec3f(0.0);
var linearize=true;
var alpha=hit/f32(max(params.sizeKind.z,1u));
let inv=1.0/max(hit,1.0);
if(kind==0u){
color=vec3f(clamp((pixel.geometry.x*inv-params.mapping.x)/
(params.mapping.y-params.mapping.x),0.0,1.0));
}else if(kind==1u){
color=clamp(pixel.position.xyz*inv/params.mapping.z*0.5+0.5,
vec3f(0.0),vec3f(1.0));
}else if(kind==2u){
color=clamp(pixel.geometry.yzw*inv,vec3f(0.0),vec3f(1.0));
}else if(kind==3u||kind==4u){
let r=select(pixel.diffuse,pixel.specular,kind==4u);
alpha=r.w/f32(max(params.sizeKind.z,1u));
color=yH(clamp(r.xyz/max(r.w,1.0),vec3f(0.0),vec3f(1.0)));
}else if(kind==5u){
let identity=center[index].identity;
alpha=select(1.0,0.0,identity.x==0xffffffffu);
let hash=yG(identity[params.flags.x]);
color=0.2+0.8*vec3f(f32(hash&255u),f32((hash>>8u)&255u),
f32((hash>>16u)&255u))/255.0;
}${e?` else if(kind>=9u){
let primary=center[index+size.x*size.y];
let normalDepth=bitcast<vec4f>(primary.identity);
${t?"":"linearize = false;"}
alpha=f32(primary.motion.w>0.0);
if(kind==9u){color=clamp(normalDepth.xyz*0.5+0.5,vec3f(0.0),vec3f(1.0));}
else if(kind==10u){color=vec3f(clamp((normalDepth.w-params.mapping.x)/(params.mapping.y-params.mapping.x),0.0,1.0));}
else{color=clamp(primary.motion.xyz/params.mapping.z*0.5+0.5,vec3f(0.0),vec3f(1.0));}
}`:""} else{
let m=center[index].motion;
alpha=select(0.0,1.0,m.w!=0.0);
let dK=length(m.xy);
var hue=0.0;
if(dK>0.0){hue=fract(atan2(m.y,m.x)/6.28318530718+1.0);}
let p=abs(fract(vec3f(hue)+vec3f(0.0,2.0/3.0,1.0/3.0))*6.0-3.0);
color=clamp(p-1.0,vec3f(0.0),vec3f(1.0))*clamp(dK/params.mapping.w,0.0,1.0);
}
if(alpha<=0.0){color=vec3f(0.0);}
if(params.flags.y!=0u&&linearize){color=wZ(color);}
textureStore(image,vec2i(id.xy),vec4f(color,clamp(alpha,0.0,1.0)));
}
`}const es=6,Ru=i=>i===0?2:i+3;function hm(i){if(!i.length||i.length>es)throw new RangeError("Invalid AOV snapshot batch size");return sm+i.map((e,t)=>`@group(0)@binding(${Ru(t)})var<storage,read_write>output${t}:array<vec4u>;`).join(`
`)+`
@compute@workgroup_size(8,8)
fn main(@builtin(global_invocation_id)id:vec3u){
let width=parameters.x;let height=parameters.y;
if(id.x>=width||id.y>=height){return;}
let index=id.x+id.y*width;
let source=id.x+(height-1u-id.y)*width;
${i.map((e,t)=>`output${t}[index]=jU(source,${lr(e)}u);`).join(`
  `)}
}
`}const _l=new WeakMap;class dm{device;history=new md;width=0;height=0;samples=0;centerReady=!1;compact=!1;primary=!1;reflections=!1;revision=0;scenePrimitives;scenePrimitiveOffset=0;borrowed=new Map;accumulation;center;previousCenter;scene;frame;displayPipeline;displayTexture;resolvePipelines=new Map;snapshotGeneration=0;snapshotPool=new Map;snapshotLeases=new WeakMap;snapshotBuffers=new Set;constructor(e){this.device=e}resolveCode(e){return this.compact?nm(e):e}reset(){if(this.revision++,!this.compact&&this.centerReady&&this.center&&this.previousCenter){const e=this.device.createCommandEncoder();e.copyBufferToBuffer(this.center,0,this.previousCenter,0,this.previousCenter.size),this.device.queue.submit([e.finish()])}this.samples=0,this.centerReady=!1,this.frame=void 0}resize(e,t,a=!1,r=!1,n=!1){const s=ea.centerBytes+(r?ea.primaryBytes:0)+(n?32:0),o=a?24:ea.accumulatedBytes;if(e*t*Math.max(o,a?0:s)>Math.min(this.device.limits.maxStorageBufferBindingSize,this.device.limits.maxBufferSize))throw new RangeError("AOV accumulation exceeds device buffer limits");if(e===this.width&&t===this.height&&a===this.compact){if(r===this.primary&&n===this.reflections)return;this.reset();const u=this.center;this.center=this.device.createBuffer({label:"AOV center",size:e*t*s,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC});const f=this.device.createCommandEncoder();f.copyBufferToBuffer(u,0,this.center,0,e*t*ea.centerBytes),this.device.queue.submit([f.finish()]),this.device.queue.onSubmittedWorkDone().catch(()=>{}).then(()=>u.destroy()),this.primary=r,this.reflections=n,this.displayPipeline=void 0;return}this.dispose(),this.history.clear(),this.reset(),this.width=e,this.height=t,this.compact=a,this.primary=r,this.reflections=n,this.displayPipeline=void 0;const c=GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC;this.accumulation=this.device.createBuffer({label:"AOV accumulation",size:e*t*o,usage:c}),this.previousCenter=this.device.createBuffer({label:"Previous AOV center",size:a?32:e*t*ea.centerBytes,usage:c}),this.center=this.device.createBuffer({label:"AOV center",size:a?32:e*t*s,usage:c})}setScene(e,t){const a=e[17]*Uint32Array.BYTES_PER_ELEMENT,r=Math.max(e.byteLength,a+(t?.byteLength??0));if(r>this.device.limits.maxStorageBufferBindingSize)throw new RangeError("AOV scene metadata exceeds device storage binding limit");let n=!1;(!this.scene||this.scene.size<r)&&(this.scene?.destroy(),this.scene=this.device.createBuffer({label:"AOV identities/history",size:Math.max(16,r),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),n=!0),this.device.queue.writeBuffer(this.scene,0,e.subarray(0,a/4)),t&&(n||this.scenePrimitives!==t||this.scenePrimitiveOffset!==a)&&this.device.queue.writeBuffer(this.scene,a,t);const s=a+(t?.byteLength??0);e.byteLength>s&&this.device.queue.writeBuffer(this.scene,s,e.subarray(s/4)),this.scenePrimitives=t,this.scenePrimitiveOffset=a}get bytes(){return(this.accumulation?.size??0)+(this.center?.size??0)+(this.previousCenter?.size??0)+(this.scene?.size??0)+(this.displayTexture?this.width*this.height*8:0)+[...this.borrowed.values()].reduce((e,t)=>e+Xi(t.image),0)+[...this.snapshotBuffers].reduce((e,t)=>e+t.size,0)}snapshot(e){if(!this.accumulation||!this.center||!this.samples)throw new Error("AOV output is not ready");const t=this.device;vt(e);const a=Ia.filter(o=>e.includes(o)),r=[];for(let o=0;o<a.length;o+=es){const l=a.slice(o,o+es),c=`${this.compact}:${l.join(",")}`;let u=this.resolvePipelines.get(c);u||(u=t.createComputePipeline({label:"AOV snapshot",layout:"auto",compute:{module:t.createShaderModule({code:this.resolveCode(hm(l))}),entryPoint:"main",...this.compact?{constants:{AOV_COMPACT:1}}:{}}}),this.resolvePipelines.set(c,u)),r.push({kinds:l,pipeline:u})}const n={};if(!r.length)return n;const s=t.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM,mappedAtCreation:!0});new Uint32Array(s.getMappedRange()).set([this.width,this.height,this.samples,0]),s.unmap();try{const o=t.createCommandEncoder({label:"AOV snapshot"}),l=o.beginComputePass();for(const{kinds:c,pipeline:u}of r){const f=[{binding:0,resource:{buffer:this.accumulation}},{binding:1,resource:{buffer:this.center}},{binding:3,resource:{buffer:s}}];c.forEach((h,d)=>{const p=this.snapshotPool.get(h)??t.createBuffer({label:`Custom ${h} input`,size:this.width*this.height*16,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST});this.snapshotPool.delete(h),this.snapshotLeases.set(p,{kind:h,generation:this.snapshotGeneration}),this.snapshotBuffers.add(p),n[h]=p,f.push({binding:Ru(d),resource:{buffer:p}})}),l.setPipeline(u),l.setBindGroup(0,t.createBindGroup({layout:u.getBindGroupLayout(0),entries:f})),l.dispatchWorkgroups(Math.ceil(this.width/8),Math.ceil(this.height/8))}return l.end(),t.queue.submit([o.finish()]),n}catch(o){throw Object.values(n).forEach(l=>{l&&(this.snapshotLeases.delete(l),this.snapshotBuffers.delete(l),l.destroy())}),o}finally{s.destroy()}}releaseSnapshot(e){for(const t of Object.values(e)){if(!t)continue;const a=this.snapshotLeases.get(t);a&&(this.snapshotLeases.delete(t),a.generation===this.snapshotGeneration&&!this.snapshotPool.has(a.kind)?this.snapshotPool.set(a.kind,t):(this.snapshotBuffers.delete(t),t.destroy()))}}visualize(e,t,a){if(!this.accumulation||!this.center||!this.samples)throw new Error("AOV output is not ready");const r=this.device;this.displayPipeline??=r.createComputePipeline({label:"AOV visualization",layout:"auto",compute:{module:r.createShaderModule({code:this.resolveCode(fm("rgba16float",this.primary))}),entryPoint:"main",...this.compact?{constants:{AOV_COMPACT:1}}:{}}}),(!this.displayTexture||this.displayTexture.width!==this.width||this.displayTexture.height!==this.height)&&(this.displayTexture?.destroy(),this.displayTexture=r.createTexture({label:"AOV display image",size:[this.width,this.height],format:"rgba16float",usage:GPUTextureUsage.STORAGE_BINDING|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_SRC}));const n=vd(this.width,this.height,this.samples,e,t,a),s=r.createBuffer({size:48,usage:GPUBufferUsage.UNIFORM,mappedAtCreation:!0});new Uint32Array(s.getMappedRange()).set(n),s.unmap();const o=r.createBindGroup({layout:this.displayPipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.accumulation}},{binding:1,resource:{buffer:this.center}},{binding:2,resource:this.displayTexture.createView()},{binding:3,resource:{buffer:s}}]}),l=r.createCommandEncoder(),c=l.beginComputePass();return c.setPipeline(this.displayPipeline),c.setBindGroup(0,o),c.dispatchWorkgroups(Math.ceil(this.width/8),Math.ceil(this.height/8)),c.end(),r.queue.submit([l.finish()]),s.destroy(),this.displayTexture}texture(e){if(!this.samples||!this.accumulation||!this.center)return;const t=this.device;let a=this.borrowed.get(e);if(!a){const r=e==="depth",n=r?"rg32float":"rgba8unorm-srgb",s=this.compact?{constants:{AOV_COMPACT:1}}:{};let o;if(r)o=t.createComputePipeline({label:`Borrow ${e}`,layout:"auto",compute:{module:t.createShaderModule({code:this.resolveCode(cm)}),entryPoint:"main",...s}});else{const c=t.createShaderModule({code:this.resolveCode(um)});o=t.createRenderPipeline({label:`Borrow ${e}`,layout:"auto",vertex:{module:c,entryPoint:"vertex",...s},fragment:{module:c,entryPoint:"fragment",targets:[{format:n}],...s}})}a={image:t.createTexture({label:`Borrow ${e}`,size:[this.width,this.height],format:n,usage:(r?GPUTextureUsage.STORAGE_BINDING:GPUTextureUsage.RENDER_ATTACHMENT)|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_SRC}),pipeline:o,samples:-1,revision:-1},this.borrowed.set(e,a)}if(a.samples!==this.samples||a.revision!==this.revision){const r=t.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM,mappedAtCreation:!0});new Uint32Array(r.getMappedRange()).set([this.width,this.height,this.samples,lr(e)]),r.unmap();const n=t.createCommandEncoder(),s=[{binding:0,resource:{buffer:this.accumulation}},{binding:1,resource:{buffer:this.center}},{binding:3,resource:{buffer:r}}];if(e==="depth"){const o=a.pipeline,l=t.createBindGroup({layout:o.getBindGroupLayout(0),entries:[...s,{binding:2,resource:a.image.createView()}]}),c=n.beginComputePass({label:`Resolve ${e}`});c.setPipeline(o),c.setBindGroup(0,l),c.dispatchWorkgroups(Math.ceil(this.width/8),Math.ceil(this.height/8)),c.end()}else{const o=a.pipeline,l=t.createBindGroup({layout:o.getBindGroupLayout(0),entries:s}),c=n.beginRenderPass({label:`Resolve ${e}`,colorAttachments:[{view:a.image.createView(),loadOp:"clear",storeOp:"store"}]});c.setPipeline(o),c.setBindGroup(0,l),c.draw(3),c.end()}t.queue.submit([n.finish()]),r.destroy(),a.samples=this.samples,a.revision=this.revision,_l.set(a.image,(_l.get(a.image)??0)+1)}return a.image}async read(e){if(this.compact){const n=this.snapshot([e]),s=n[e],o=this.device.createBuffer({size:s.size,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST});try{const l=this.device.createCommandEncoder();return l.copyBufferToBuffer(s,0,o,0,s.size),this.device.queue.submit([l.finish()]),await o.mapAsync(GPUMapMode.READ),{width:this.width,height:this.height,data:new Float32Array(o.getMappedRange().slice(0))}}finally{o.mapState==="mapped"&&o.unmap(),o.destroy(),this.snapshotLeases.delete(s),this.snapshotBuffers.delete(s),s.destroy()}}const t=Qc(e),a=t?this.center:this.accumulation,r=this.device.createBuffer({size:a.size,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST});try{const n=this.device.createCommandEncoder();n.copyBufferToBuffer(a,0,r,0,a.size),this.device.queue.submit([n.finish()]),await r.mapAsync(GPUMapMode.READ);const s=new Float32Array(r.getMappedRange()),o=new Uint32Array(s.buffer),l=e==="id"?new Uint32Array(this.width*this.height*4):new Float32Array(this.width*this.height*4);for(let c=0;c<this.height;c++)for(let u=0;u<this.width;u++){const f=(c*this.width+u)*4,h=(this.height-1-c)*this.width+u,d=h*(t?8:16);if(e==="id")l.set(o.subarray(d,d+4),f);else if(e==="motion")l.set([s[d+4],s[d+5],s[d+7],s[d+7]!==0?3:0],f);else if(t){const p=d+this.width*this.height*8,g=+(s[p+7]>0);if(e==="centerDepth")l.set([s[p+3],0,0,g],f);else{const m=p+(e==="centerPosition"?4:0);l.set([s[m],s[m+1],s[m+2],g],f)}}else{const p=s[d+7],g=p/Math.max(1,this.samples),m=p>0?1/p:0;if(e==="depth")l.set([s[d]*m,0,0,g],f);else if(e==="position")l.set([s[d+4]*m,s[d+5]*m,s[d+6]*m,g],f);else if(e==="roughness")l.set([s[d+1]*m,s[d+2]*m,s[d+3]*m,g],f);else{const _=lr(e)===3?d+8:d+12,v=s[_+3],y=v>0?1/v:0;l.set([s[_]*y,s[_+1]*y,s[_+2]*y,v/Math.max(1,this.samples)],f)}}}return{width:this.width,height:this.height,data:l}}finally{r.mapState==="mapped"&&r.unmap(),r.destroy()}}dispose(){const e=[...this.borrowed.values()];this.borrowed.clear();const t=this.displayTexture;this.displayTexture=void 0,this.snapshotGeneration++;const a=[...this.snapshotPool.values()];this.snapshotPool.clear(),a.forEach(n=>this.snapshotBuffers.delete(n));const r=[this.accumulation,this.center,this.scene,this.previousCenter,...a];this.accumulation=this.center=this.scene=this.previousCenter=void 0,this.scenePrimitives=void 0,this.scenePrimitiveOffset=0,this.device.queue.onSubmittedWorkDone().catch(()=>{}).then(()=>{e.forEach(n=>n.image.destroy()),t?.destroy(),r.forEach(n=>n?.destroy())})}}class pm{device;textures=new Map;image;constructor(e){this.device=e}get output(){return this.image}reset(){this.image=void 0}getMemoryBytes(){return[...this.textures.values()].flat().reduce((e,t)=>e+Xi(t),0)}retire(e){e.length&&this.device.queue.onSubmittedWorkDone().catch(()=>{}).then(()=>e.forEach(t=>t.destroy()))}dispose(){this.reset(),this.retire([...this.textures.values()].flat()),this.textures.clear()}run(e,t,a,r=e,n=[],s){this.reset();const o=s&&(s.width!==e.width||s.height!==e.height);if(!t.length&&!o)return;const l=m=>{const _=this.device.limits.maxTextureDimension2D;if(!m||!Number.isInteger(m.width)||!Number.isInteger(m.height)||m.width<1||m.height<1||m.width>_||m.height>_)throw new RangeError("Post-process output dimensions must be positive integers within maxTextureDimension2D.");return{width:m.width,height:m.height}};let c=o?l(s):{width:e.width,height:e.height};const u=t.map((m,_)=>c=l(n[_]?.outputSize?n[_].outputSize({...c},{width:r.width,height:r.height}):c)),f=new Set,h=(m,_)=>{const v=`${m.width}:${m.height}:${e.format}`;f.add(v);const y=this.textures.get(v)??[];this.textures.set(v,y);const b=y[0]===_?1:0;return y[b]??=this.device.createTexture({label:`Display post-process ${b}`,size:m,format:e.format,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.STORAGE_BINDING|GPUTextureUsage.COPY_SRC|GPUTextureUsage.COPY_DST}),y[b]},d=a._output?.getMemory()??e,p=this.device.createCommandEncoder();let g=e;try{if(o){const m=h(s,g);p.copyTextureToTexture({texture:e,origin:{x:Math.floor((e.width-s.width)/2),y:Math.floor((e.height-s.height)/2)}},{texture:m},s),g=m}for(let m=0;m<t.length;m++){const _=h(u[m],g);t[m]({device:this.device,encoder:p,input:g,output:_,width:d.width,height:d.height,render:a}),g=_}this.device.queue.submit([p.finish()]),this.image=g}finally{for(const[m,_]of this.textures)f.has(m)||(this.textures.delete(m),this.retire(_))}}}const mm=`
let original=load_originalTex(uv,0).rgb;
let filtered=load_filteredTex(uv,0).rgb;
let foreground=load_foregroundTex(uv,0);
let background=load_backgroundTex(uv,0);

var pO=foreground;
var pN=background;
if(any(filtered!=original)){
let xF=abs(original)>vec3f(0.000001);
let ag=select(vec3f(1.0),original,xF);
let scale=select(vec3f(1.0),filtered/ag,xF);
let iP=select(filtered-original,vec3f(0.0),xF);
pO=vec4f(foreground.rgb*scale+iP,foreground.a);

pN=vec4f(background.rgb*scale+iP*background.a,background.a);
}
output.foreground=pO;
output.background=pN;
`,gm=`
if(globalId.x>=u32(imageSize.x)||globalId.y>=u32(imageSize.y)){return;}
let index=globalId.x+globalId.y*u32(imageSize.x);
out_color[index]=vec4f(in_filtered[index].rgb,in_original[index].a);
`,wn=new WeakMap;class vm{device;standardFormat;context;hdr=!1;compatibleHDR;constructor(e,t,a){this.device=t,this.standardFormat=a,this.context=e.getContext("webgpu"),this.context.configure({device:t,format:a,alphaMode:"premultiplied"}),wn.set(this.context,this)}get format(){return this.hdr?"rgba16float":this.standardFormat}get supportsHDR(){if(this.compatibleHDR!==void 0)return this.compatibleHDR;this.compatibleHDR=!1;let e=null;try{if(e=fi().getContext("webgpu"),!e)return!1;e.configure({device:this.device,format:"rgba16float",alphaMode:"premultiplied",colorSpace:"srgb",toneMapping:{mode:"extended"}});const t=e.getConfiguration?.();this.compatibleHDR=t?.format==="rgba16float"&&t.toneMapping?.mode==="extended"}catch{this.compatibleHDR=!1}finally{e?.unconfigure?.()}return this.compatibleHDR}configure(e){const t=e&&this.supportsHDR;t!==this.hdr&&(this.hdr=t,this.context.configure(t?{device:this.device,format:"rgba16float",alphaMode:"premultiplied",colorSpace:"srgb",toneMapping:{mode:"extended"}}:{device:this.device,format:this.standardFormat,alphaMode:"premultiplied"}))}dispose(){wn.get(this.context)===this&&(wn.delete(this.context),this.context.unconfigure?.())}}class $a{device;buffer;constructor(e){this.device=e}get(e,t=!1){if(!this.buffer||(t?this.buffer.size!==e:this.buffer.size<e)){const a=this.buffer;this.buffer=this.device.createBuffer({label:"Shared inference input",size:e,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC}),a&&this.device.queue.onSubmittedWorkDone().catch(()=>{}).then(()=>a.destroy())}return this.buffer}getMemoryBytes(){return this.buffer?.size??0}dispose(){this.buffer?.destroy()}}class _m{device;texture;constructor(e){this.device=e}get(e,t){if(!this.texture||e>this.texture.width||t>this.texture.height){e=Math.max(e,this.texture?.width??0),t=Math.max(t,this.texture?.height??0);const a=this.texture;this.texture=this.device.createTexture({label:"Shared denoised conversion",size:{width:e,height:t},format:"rgba32float",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.COPY_SRC}),a&&this.device.queue.onSubmittedWorkDone().catch(()=>{}).then(()=>a.destroy())}return this.texture}setRegion(e,t){this.texture&&Pu(this.texture,e,t)}getMemoryBytes(){return Xi(this.texture)}dispose(){this.texture?.destroy()}}class ym{release;constructor(e=t=>t()){this.release=e}resources=new Map;get(e,t){let a=this.resources.get(e);return a||(a=t(),a.reserveCapacity?.(),this.resources.set(e,a)),a}getMemoryBytes(){return Array.from(this.resources.values()).reduce((e,t)=>e+(t.getMemoryBytes?.()??0),0)}dispose(){const e=Array.from(this.resources.values());this.resources.clear(),this.release(()=>{for(const t of e)t.dispose()})}}class bm{queue;pendingMs=0;pending=new Set;constructor(e){this.queue=e}get hasPending(){return this.pending.size>0}available(e){return Math.max(0,e-this.pendingMs)}whenAvailable(){const e=this.pending.values().next().value;return e?e.then(()=>!0):Promise.resolve(!1)}track(e){this.pendingMs+=e;const t=()=>{this.pendingMs=Math.max(0,this.pendingMs-e),this.pending.delete(a),this.pending.size||(this.pendingMs=0)},a=this.queue.onSubmittedWorkDone().then(t,t);this.pending.add(a)}}function xm(i,e,t=!1,a){const r=new Set,n=new Map;let s,o;return{getSharedMemoryBytes:()=>a?.getMemoryBytes()??0,createTarget(l){const c=e(),u={...c,get presentationComplete(){return c.presentationComplete},get presentationDenoised(){return c.presentationDenoised},label:l,configure(f){n.set(u,{...f}),c.configure(f)},activate(){s=u,t&&i.setBounce(Math.max(1,...Array.from(n.values(),f=>f.bounces))),c.activate()}};return u.synchronizeBackground(o),r.add(u),u},releaseTarget(l){r.delete(l)&&(n.delete(l),l.dispose())},setMeshes:(l,c)=>i.setMeshes(l,c),setLights:l=>i.setLights(l),setBackground(l){o=l,i.setBackground(l);for(const c of r)c.synchronizeBackground(l)},setTextureAtlasBudget:l=>i.setTextureAtlasBudget(l),async readDepthSamples(l,c){return i.setCamera(l),i.readDepthSamples(c,l.aspect)},async pickSurface(l,c,u){return i.setCamera(l),i.pickSurface?.(c,u,l.aspect)},getDiagnostics(){return{...i.getDiagnostics(),...s?.getDiagnostics(),targets:Array.from(r,l=>({label:l.label,...l.getMemory()}))}},dispose(){for(const l of r)l.dispose();r.clear(),n.clear(),i.dispose(),a?.dispose()}}}const ot={USE_ENVMAP:1,...vs,HAS_THIN_FILM:2**10,HAS_COAT:2**11,HAS_FUZZ:2**12,HAS_SUBSURFACE:2**13,HAS_SHADOW_CATCHER:2**14};function Iu(i){let e=0;for(const[t,a]of Object.entries(ot))i[t]&&(e|=a);return e}const Pa={transmission:1,metal:2},st={SphereLight:1,RectLight:2,SpotLight:4,DirectionalLight:8,emissive:16,DiskLight:32,CylinderLight:64},js=3,Bu=127;function Sm(i,e){let t=e>0?st.emissive:0;for(const a of i)switch(a){case"SphereLight":t|=st.SphereLight;break;case"RectLight":t|=st.RectLight;break;case"SpotLight":t|=st.SpotLight;break;case"DirectionalLight":t|=st.DirectionalLight;break;case"DiskLight":t|=st.DiskLight;break;case"CylinderLight":t|=st.CylinderLight;break}return t}function Mm(i,e){return(i.SCENE_CAPABILITIES&e.SCENE_CAPABILITIES)===e.SCENE_CAPABILITIES&&(i.MATERIAL_CAPABILITIES&e.MATERIAL_CAPABILITIES)===e.MATERIAL_CAPABILITIES&&(i.LIGHT_CAPABILITIES&e.LIGHT_CAPABILITIES)===e.LIGHT_CAPABILITIES}function yl(i,e){let t=Iu(i)|(e?.SCENE_CAPABILITIES??0);const a=Pa.metal|Number(i.MATERIAL_CAPABILITIES??0)|(e?.MATERIAL_CAPABILITIES??0),r=ot.HAS_COAT|ot.HAS_FUZZ;return(t&r)!==0&&(t|=r),{SCENE_CAPABILITIES:t,MATERIAL_CAPABILITIES:a,LIGHT_CAPABILITIES:Number(i.LIGHT_CAPABILITIES??0)|(e?.LIGHT_CAPABILITIES??0)}}const Lu=256;function wm(i){return{NUM_MAPS:Math.max(Lu,Number(i.NUM_MAPS??0)),TLAS_STACK_SIZE:gr,BLAS_STACK_SIZE:gr,NUM_UNIFORM_LIGHTS:64,POSITION_OFF:0,SAMPLING_PATTERN:i.SAMPLING_PATTERN??0,BEVEL_SAMPLES:i.BEVEL_SAMPLES??8,HAS_ALPHA:!0,HAS_ALPHA_MASK:!0,HAS_ALPHA_BLEND:!0,HAS_MEDIUM:!0,HAS_BEVEL:i.HAS_BEVEL??!1,USE_UV1:!0,USE_ANISOTROPY_DIRECTIONS:!0,USE_COAT_NORMAL_FRAMES:!0,USE_MATERIALX_NORMAL_MAPS:!0,USE_UDIM_MAPS:!0,SPECTRAL:i.SPECTRAL??!1,USE_RR:!0,RR_MAX:12,...Object.fromEntries(Object.keys(ot).map(e=>[e,!0])),SCENE_CAPABILITIES:Object.values(ot).reduce((e,t)=>e|t,0),MATERIAL_CAPABILITIES:js,LIGHT_CAPABILITIES:Bu}}const bl=new WeakMap;let Am=1;function ia(i){let e=bl.get(i);return e===void 0&&(e=Am++,bl.set(i,e)),e}function Ou(i){const e=new Uint32Array(i.buffer),t=new Int32Array(i.buffer),a=new Uint32Array((i.instancesBuffer?.byteLength??0)/160);if(!i.buffer.byteLength){for(let n=0;n<a.length;n++)a[n]=n;return a}function r(n){const s=n*4,o=t[s+3];if(o>=0)r(n+2),r(o);else for(let l=0;l<-o;l++)a[e[s+8+l*4]]=e[s+10+l*4]}return a.length&&r(0),a}function Em(i,e,t,a,r,n,s,o=!0){const l=Ou(e),c=i.instances,u=n.captureDeformation?new Map(i.geometries.map(A=>[ia(A),A.version])):void 0,f=n.captureDeformation?new Map(i.geometries.map(A=>[ia(A),A.position.array])):void 0,h={width:a,height:r,viewProjection:new Float32Array(16),instances:[],geometryPositions:f,geometryVersions:u},d=It();xi(d,t.transform),ar(h.viewProjection,t.getProjectionMatrix(a/r),d);const p=new Float32Array([t.transform[12],t.transform[13],t.transform[14],1]),g=Math.hypot(t.transform[8],t.transform[9],t.transform[10]),m=new Float32Array([-t.transform[8]/g,-t.transform[9]/g,-t.transform[10]/g,0]);h.cameraEye=p,h.cameraForward=m;const _=[];for(let A=0;A<l.length;A++){const L=l[A],G=i.instanceBindings[c instanceof Pi?c.bindingIndices[L]:L].mesh,Z=G.geometry;_.push({object:Ni(G.aovId),instance:c instanceof Pi?c.localIndices[L]:0,topology:ia(Z)+Z.topologyVersion*4294967296,vertices:Z.version,geometry:ia(Z),transform:new Float32Array(Ai(c,L).transform)})}h.instances=_;const v=52+l.length*24,y=v+i.materials.length,b=s?.length??e.buffer.byteLength/16+i.blases.reduce((A,L)=>A+L.bvh.buffer.byteLength/16,0),x=new Set;_.forEach(A=>{const L=n.match(h,A);L&&L.vertices!==A.vertices&&n.positions(h,A.geometry)&&x.add(A.geometry)});const P=o||x.size>0?b:0,M=new Map;let w=0;for(const A of x){M.set(A,y+P+w);const L=i.geometries.find(F=>ia(F)===A);w+=L.position.array.length}const S=new Uint32Array(y+P+w),T=new Float32Array(S.buffer),C=n.previous(h);C&&T.set(C.viewProjection),S[16]=v,S[17]=y;const B=new Float32Array(Array.from(t.getProjectionMatrix(a/r)));let U=2166136261;for(const A of new Uint32Array(B.buffer))U=Math.imul(U^A,16777619)>>>0;S[18]=U,T.set(h.viewProjection,20),T.set(p,36),T.set(m,40),C?.cameraEye&&C.cameraForward&&(T.set(C.cameraEye,44),T.set(C.cameraForward,48));const D=new Set;for(const A of i.instanceBindings){const L=Ni(A.mesh.aovId);if(D.has(L))throw new Error("AOV object IDs must be unique");D.add(L)}_.forEach((A,L)=>{const F=52+L*24;S[F]=A.object,S[F+1]=A.instance;const G=n.match(h,A),Z=It();if(G&&(G.vertices===A.vertices||n.positions(h,A.geometry))&&xi(Z,A.transform)){const q=It();ar(q,G.transform,Z),T.set(Array.from(q),F+4),S[F+2]=1,G.vertices!==A.vertices&&(S[F+3]=M.get(A.geometry),T.set(G.transform,F+4))}});const z=new Set;i.materials.forEach((A,L)=>{const F=Ni(A.aovId);if(z.has(F))throw new Error("AOV material IDs must be unique");z.add(F),S[v+L]=F});const R=()=>{for(const[A,L]of M){const F=n.positions(h,A);T.set(F,L)}};if(!o)return R(),{words:S,frame:h};if(S.fill(4294967295,y),s)return S.set(s,y),R(),{words:S,frame:h};let k=e.buffer.byteLength/16;return i.blases.forEach((A,L)=>{const F=new Uint32Array(A.bvh.buffer),G=i.geometries[L].indexArray,Z=new Map;for(let X=0;X<G.length/3;X++)Z.set(`${G[X*3]},${G[X*3+1]},${G[X*3+2]}`,X);for(let X=0;X<F.length/4;X++){const me=Z.get(`${F[X*4]},${F[X*4+1]},${F[X*4+2]}`);me!==void 0&&(S[y+k+X]=me)}const q=A.bvh.triangleIds;if(q)for(let X=0;X<q.length;X+=2)S[y+k+q[X]]=q[X+1];k+=F.length/4}),R(),{words:S,frame:h}}function Pm(i,e,t){const a=t.subarray(0,4);if(a.length!==4||a.some(u=>!Number.isInteger(u)||u<0||u>65535))return;const r=a[0]+a[1]*65536-1,n=a[2]+a[3]*65536-1;if(r===-1&&n===-1)return null;const s=Ou(e)[r];if(s==null)return;const o=i.instances,l=i.instanceBindings[o instanceof Pi?o.bindingIndices[s]:s],c=i.materials[n];if(!(!l||!c))return{object:l.mesh.aovId,material:c.aovId,instance:o instanceof Pi?o.localIndices[s]:0}}function Tm(i,e=!1){const t=l=>i.some(c=>!!c[l]);let a=!1;for(const l of i)if(l.color){for(const c of l.color.array)if(!(c>=0&&c<=1)){a=!0;break}}let r=e?6:4;const n=[0,3,r,r,r,r,-1];(t("uv")||t("uv1"))&&(r+=2),n[3]=t("uv1")?r:n[2],t("uv1")&&(r+=2),n[4]=r,t("color")&&(r+=a?3:1),n[5]=r,t("tangent")&&r++;const s=["POSITION","NORMAL","UV","UV1","COLOR","TANGENT"],o={ATTR_STRIDE:r,USE_UV:t("uv")||t("uv1"),USE_VERTEX_COLOR:t("color"),COLOR_FLOAT:a,NORMAL_FLOAT:e,HAS_VERTEX_UV:t("uv")||t("uv1"),HAS_VERTEX_TANGENT:t("tangent"),HAS_TRIANGLE_MATERIAL:t("materialIndex"),MATERIALINDEX_OFF:0};return s.forEach((l,c)=>{o[l+"_OFF"]=n[c]}),{stride:r,offsets:n,constants:o}}function Du(i,e,t,a,r){const n=Math.abs(i)+Math.abs(e)+Math.abs(t);if(!n)return 1<<r-1|1<<r*2-1;if(i/=n,e/=n,t<0){const o=i;i=(1-Math.abs(e))*(o<0?-1:1),e=(1-Math.abs(o))*(e<0?-1:1)}const s=(1<<r)-1;return(Math.round(i*a)&s|(Math.round(e*a)&s)<<r)>>>0}function Cm(i,e,t){return Du(i,e,t,32767,16)}function xl(i,e,t,a){const r=a>1.5?3:a<0?2:a>0?1:0;return(Du(i,e,t,16383,15)|r<<30)>>>0}function Sl(i,e,t,a,r,n,s=r,o=!1,l=!1,c=!1){const u=new Float32Array(e.buffer,e.byteOffset,e.length),f=i.position.array,h=i.normal.array,d=i.tangent,p=i.uv,g=i.uv1??p,m=i.color,_=d?.array,v=d?.itemSize??0,y=v===4||hs(i)?0:2,b=p?.array,x=g?.array,P=m?.array,M=a[2],w=a[3],S=a[4],T=a[5];for(let C=r,B=r+n,U=s*t;C<B;C++,U+=t){if(u[U]=f[C*3],u[U+1]=f[C*3+1],u[U+2]=f[C*3+2],c?(u[U+3]=h[C*3],u[U+4]=h[C*3+1],u[U+5]=h[C*3+2]):e[U+3]=Cm(h[C*3],h[C*3+1],h[C*3+2]),T<t){const D=C*v;e[U+T]=_?xl(_[D],_[D+1],_[D+2],v===4?_[D+3]:y):xl(0,0,0,0)}if(!o&&(M<S&&(u[U+M]=b?.[C*2]??0,u[U+M+1]=b?.[C*2+1]??0,u[U+w]=x?.[C*2]??0,u[U+w+1]=x?.[C*2+1]??0),S<T)){const D=P?.[C*3]??1,z=P?.[C*3+1]??1,R=P?.[C*3+2]??1;l?(u[U+S]=D,u[U+S+1]=z,u[U+S+2]=R):e[U+S]=(Math.round(D*255)|Math.round(z*255)<<8|Math.round(R*255)<<16|4278190080)>>>0}}}function Rm(i,e,t,a,r){const n=new Uint32Array(t);for(let s=0;s<n.length/4;s++){const o=n[s*4];a[r+s]=i.materialIndex&&o<i.vertexCount?(e[zs(i,o,e.length)]??0)+1:0}}const Im=Symbol.for("mutracer.internal.causticDiagnostics"),Bm=globalThis,rt=Bm[Im]??={debugGroup:-1};let Uu,Ml;const Ii=()=>Uu;function Lm(){return Ml??=Ot(()=>import("./WGPUCaustics-SYfGfzuO.js"),__vite__mapDeps([5,1]),import.meta.url).then(i=>Uu=i).catch(i=>{throw Ml=void 0,new Error("Failed to load the WebGPU caustics renderer.",{cause:i})})}let Om;function zu(){return Om}function Dm(i,e=1){if(i.type==="DirectionalLight")return lt(i.color)*i.intensity*Math.PI*e*e;if(i.type==="RectLight")return Hn(i)*(i.spread<=.001?1/Math.PI:Math.sin(Math.PI*.5*i.spread)**2);if(i.type!=="SpotLight")return Hn(i);const t=Math.cos(i.outerAngle*Math.PI/180),a=Math.cos(Math.min(i.innerAngle,i.outerAngle)*Math.PI/180),r=128,n=128;let s=0;for(let l=0;l<r;l++)for(let c=0;c<n;c++){const u=1-(1-t)*(l+.5)/r,f=a>t?Math.min(1,Math.max(0,(u-t)/(a-t))):1,h=i.iesProfile?.sampleBaked(Math.acos(u),2*Math.PI*(c+.5)/n-Math.PI)??1;s+=f*f*(3-2*f)*h}return s*=2*Math.PI*(1-t)/(r*n),lt(i.color)*(i.radius===0?i.intensity:Ir(i)*Rr(i)/4)*s}function Um(i,e,t=1,a=0){const r=i.map((c,u)=>({sourceType:2,sourceIndex:u,weight:Dm(c,t)}));e.forEach((c,u)=>r.push({sourceType:3,sourceIndex:u,weight:Math.PI*c.area*c.samplingLuminance})),a>0&&r.push({sourceType:1,sourceIndex:0,weight:a*Math.PI*t*t});const n=ks(r),s=n.pmfs.length,o=new Float32Array(s*8),l=new Uint32Array(o.buffer);for(let c=0;c<s;c++)l.set(n.choices.subarray(c*4,c*4+4),c*8),o[c*8+4]=n.pmfs[c];return{data:o,count:s,totalPower:n.totalWeight}}const ku=i=>i.graph?Object.keys(i.graph.terminal):void 0,zm=["baseDiffuseRoughness","emissionColor","emissionLuminance"];function yr(i,e=ku){return(e(i)??[]).some(t=>!zm.includes(t))}const km=Pr().find(i=>i.name==="_padding2").offset/4;function Nm(i,e,t=ku){return e.forEach((a,r)=>{const n=r*Lt+km;i[n]=Math.floor(i[n])+(yr(a,t)?.5:0)}),i}const Fm=.1;function Nu(i){return i.baseWeight*(1-i.baseMetalness)*(1-i.transmissionWeight)<=1e-6&&i.subsurfaceWeight<=0&&i.fuzzWeight<=0&&i.coatWeight<=0&&i.specularRoughness<=Fm}const Hs=i=>!yr(i)&&Nu(i),wl=new WeakMap;function $m(i){const e=wl.get(i),t=i.position.array;if(e&&e.version===i.version&&e.positions===t)return e.bounds;const a=Ns(i),r=[ze(a[0]),ze(a[1])];return wl.set(i,{version:i.version,positions:t,bounds:r}),r}function ts(i,e=Hs){const t=[],a=It(),r=Me();for(const n of i){if(!n.materials.some(u=>e(u)))continue;const s=$m(n.geometry),o=s[0],l=s[1];if(!Number.isFinite(o[0])||!Number.isFinite(l[0]))continue;let c=0;for(const u of n.materials)e(u)&&(c=Math.max(c,Math.abs(u.displacementBias)+(u.displacementMap?Math.abs(u.displacementScale):0)));for(let u=0;u<Zt(n);u++){const f=[1/0,1/0,1/0],h=[-1/0,-1/0,-1/0];dr(n,u,a);for(let d=0;d<8;d++){for(let p=0;p<3;p++)Le(r,p,d&1<<p?l[p]+c:o[p]-c);cs(r,r,a);for(let p=0;p<3;p++)f[p]=Math.min(f[p],I(r,p)),h[p]=Math.max(h[p],I(r,p))}t.push([(f[0]+h[0])*.5,(f[1]+h[1])*.5,(f[2]+h[2])*.5,Math.hypot(h[0]-f[0],h[1]-f[1],h[2]-f[2])*.501])}}return t}function Gm(i,e=Hs){const t=ts(i,e);if(!t.length)return[0,0,0,0];const a=[1/0,1/0,1/0],r=[-1/0,-1/0,-1/0];for(const o of t){const l=[o[0],o[1],o[2]];for(let c=0;c<3;c++)a[c]=Math.min(a[c],l[c]-o[3]),r[c]=Math.max(r[c],l[c]+o[3])}const n=a.map((o,l)=>(o+r[l])*.5);let s=0;for(const o of t)s=Math.max(s,Math.hypot(o[0]-n[0],o[1]-n[1],o[2]-n[2])+o[3]);return[n[0],n[1],n[2],s]}function Wm(i,e=Hs){return i.some(t=>t.materials.some(a=>e(a)&&ha(a)==="blend"))}class jm{blases=new WeakMap;parts=[];tlasRecords=-1;combined;get(e,t,a=t.buffer.byteLength/16){const r=e.blases.map((s,o)=>{const l=e.geometries[o],c=l.indexArray,u=s.bvh.buffer,f=s.bvh.triangleIds,h=this.blases.get(u);if(h&&h.geometry===l&&h.indices===c&&h.topology===l.topologyVersion&&h.triangleIds===f)return h.ids;const d=new Uint32Array(u),p=new Uint32Array(d.length/4).fill(rr);if(Hm(d,c,p),f)for(let g=0;g<f.length;g+=2)p[f[g]]=f[g+1];return this.blases.set(u,{geometry:l,indices:c,topology:l.topologyVersion,triangleIds:f,ids:p}),p}),n=a;if(!this.combined||this.tlasRecords!==n||r.length!==this.parts.length||r.some((s,o)=>s!==this.parts[o])){const s=new Uint32Array(n+r.reduce((l,c)=>l+c.length,0)).fill(rr);let o=n;for(const l of r)s.set(l,o),o+=l.length;this.combined=s,this.parts=r,this.tlasRecords=n}return this.combined}}function Hm(i,e,t){const a=e.length/3;let r=0;for(let l=0;l<e.length;l+=3)e[l]>=r&&(r=e[l]+1);const n=new Uint32Array(r+1);for(let l=0;l<a;l++)n[e[l*3]+1]++;for(let l=0;l<r;l++)n[l+1]+=n[l];const s=new Uint32Array(a*3),o=n.slice(0,r);for(let l=0;l<a;l++){const c=o[e[l*3]]++*3;s[c]=e[l*3+1],s[c+1]=e[l*3+2],s[c+2]=l}for(let l=0;l<t.length;l++){const c=i[l*4];if(c>=r)continue;const u=i[l*4+1],f=i[l*4+2];for(let h=n[c+1]*3;(h-=3)>=n[c]*3;)if(s[h]===u&&s[h+1]===f){t[l]=s[h+2];break}}}function Al(i){const e=i.ambient[0]*.2126+i.ambient[1]*.7152+i.ambient[2]*.0722;return 4*Math.PI*(i.intensity+Math.max(0,e))}const An=200,El=6;function Vm(i){const e={outputSize:new Float32Array(i,0,2),sampleCount:new Float32Array(i,8,1),scaleOffset:new Float32Array(i,16,4),lightsCount:new Int32Array(i,32,1),transmissiveOutputAlphaMin:new Float32Array(i,36,1),jitter:new Float32Array(i,40,2),backgroundColor:new Float32Array(i,48,4),groundedBackgroundParams:new Float32Array(i,64,4),groundedBackgroundCenter:new Float32Array(i,80,2),blasOffset:new Int32Array(i,88,1),isEmpty:new Int32Array(i,92,1),bevel:new Int32Array(i,96,1),dispersionWavelengths:new Int32Array(i,100,1),envLightPmf:new Float32Array(i,104,1),lightChoiceCount:new Int32Array(i,108,1),lightWeightTotal:new Float32Array(i,112,1),lightSamplingTextureWidth:new Int32Array(i,116,1),lightChoiceTexelOffset:new Int32Array(i,120,1),bounces:new Int32Array(i,124,1),varianceMoments:new Int32Array(i,128,1),adaptiveSampling:new Int32Array(i,132,1),clamping:new Float32Array(i,136,1),directLightCandidates:new Int32Array(i,140,1),backgroundFlags:new Int32Array(i,144,1),loopUnrollGuard:new Uint32Array(i,148,1),sceneFeatureFlags:new Uint32Array(i,152,1),sequenceSeed:new Uint32Array(i,156,1),zSobolLogSPP:new Uint32Array(i,160,1),sampleSequenceOffset:new Uint32Array(i,164,1),shadowCatcherChoiceOffset:new Int32Array(i,168,1),shadowCatcherChoiceCount:new Int32Array(i,172,1),environmentRotation:new Float32Array(i,176,16),backgroundMapTransform:new Float32Array(i,240,4),backgroundMapRotation:new Float32Array(i,256,16)};return e.loopUnrollGuard[0]=4,e.environmentRotation.set([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),e.backgroundMapRotation.set([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),e.backgroundMapTransform.set([1,0,1,0]),e.bevel[0]=1,e.dispersionWavelengths[0]=3,{buffer:i,views:e}}function qm(i=!1){const e=Vm(new ArrayBuffer(i?352:320));return{...e,vertexLayout:i?new Int32Array(e.buffer,320,8):void 0}}function Ym(i,e,t,a){Us(i);const r=i.length,n=new Float32Array(r*El*4);function s(l,c){for(let u=0;u<3;u++)n[u+l*4]=I(c,u)}const o={DirectionalLight:Ts,SphereLight:Cs,RectLight:Rs,SpotLight:Is,DiskLight:Bs,CylinderLight:Ls};for(let l=0;l<r;l++){const c=i[l],u=ze(c.transform),f=c.color,h=c.intensity,d=l*El;s(d,[u[12],u[13],u[14]]),n[d*4+3]=o[c.type];const p=c.type==="SpotLight"?Ir(c):c.type==="DiskLight"?qi(h,Hi(c),c.normalize):c.type==="CylinderLight"?qi(h,Vi(c),c.normalize):h;if(s(d+1,[f[0]*p,f[1]*p,f[2]*p]),c.type==="RectLight")n[(d+1)*4+3]=Os(c),s(d+2,hr(c,0)),n[(d+2)*4+3]=c.spread,s(d+3,hr(c,1));else if(c.type==="SphereLight")n[(d+1)*4+3]=Ds(c),n[(d+2)*4+3]=c.radius;else if(c.type==="DiskLight"){const g=li(c);n[(d+1)*4+3]=Hi(c),s(d+2,g.x.map(m=>m*c.radius)),n[(d+2)*4+3]=c.radius,s(d+3,g.y.map(m=>m*-c.radius))}else if(c.type==="CylinderLight"){const g=li(c);n[(d+1)*4+3]=Vi(c),s(d+2,g.x.map(m=>m*c.length)),n[(d+2)*4+3]=c.radius,s(d+3,g.y.map(m=>m*c.radius))}else c.type==="SpotLight"?(n[(d+1)*4+3]=Rr(c),s(d+2,fr(c)),n[(d+2)*4+3]=c.radius,s(d+3,[Math.cos(c.outerAngle*Math.PI/180),Math.cos(Math.min(c.innerAngle,c.outerAngle)*Math.PI/180),0])):c.type==="DirectionalLight"&&s(d+2,fr(c));n[(d+3)*4+3]=c.type==="SpotLight"?a(l)??-1:e[l]??-1,n[(d+4)*4]=t[l]??0,s(d+5,li(c).x)}return n}const En=50,Vs=20;function Fu(i,e=Vs){return Math.min(e,Math.max(1,Number.isNaN(i)?1:Math.round(i)))}const qs=8,Xm=1,Km=32,Ta=4,Zm=1,Jm=16;function Ys(i){return Number.isFinite(i)?Math.min(Jm,Math.max(Zm,Math.round(i))):Ta}function $u(i){return Number.isFinite(i)?Math.min(Km,Math.max(Xm,Math.round(i))):qs}function Qm(i){const e={sobol:0,zsobol:1,random:2}[i];if(e===void 0)throw new Error(`Unknown sampling pattern: ${i}`);return e}function eg(i){return Number.isFinite(i)?Math.min(16,Math.max(0,Math.ceil(Math.log2(Math.max(1,i))))):16}const tg=[[0,1,2,3],[0,1,3,2],[0,2,1,3],[0,2,3,1],[0,3,2,1],[0,3,1,2],[1,0,2,3],[1,0,3,2],[1,2,0,3],[1,2,3,0],[1,3,2,0],[1,3,0,2],[2,1,0,3],[2,1,3,0],[2,0,1,3],[2,0,3,1],[2,3,0,1],[2,3,1,0],[3,1,2,0],[3,1,0,2],[3,2,1,0],[3,2,0,1],[3,0,2,1],[3,0,1,2]].map(i=>i.reduce((e,t,a)=>e|t<<2*a,0)),ig=Array.from({length:6},(i,e)=>tg.slice(e*4,e*4+4).reduce((t,a,r)=>t|a<<r*8,0)>>>0),ag=[[1,2863311530],[2,3435973836],[4,4042322160],[8,4278255360],[16,4294901760]];function rg(){return{USE_BACKGROUND:!1,USE_BACKGROUND_MAP:!1,USE_GROUNDED_BACKGROUND:!1,SAMPLING_PATTERN:0,BEVEL_SAMPLES:qs}}function ng(i,e,t={}){return{TLAS_STACK_SIZE:_a(i,Number(t.TLAS_STACK_SIZE??0)),BLAS_STACK_SIZE:_a(e,Number(t.BLAS_STACK_SIZE??0),32)}}function sg(i,e,t=Vs){i.bounces[0]=Fu(e.bounces,t),i.bevel[0]=Number(e.bevel),i.dispersionWavelengths[0]=e.dispersionWavelengths,i.directLightCandidates[0]=Ys(e.directLightCandidates)}function og(i,e,t){const a=Qm(i);return{code:a,logSPP:eg(a===1?e-1:e),seed:t>>>0}}function lg(i,e){i.sequenceSeed[0]=e.seed,i.zSobolLogSPP[0]=e.logSPP}function cg(i,e,t,a,r=new wa,n,s,o=!1){r.reserve(1+i.length+e.length),r.push(Ja,0,t);for(let w=0;w<i.length;w++)r.push(ga,w,Hn(i[w]));for(let w=0;w<e.length;w++)r.push(ji,w,e[w].area*e[w].samplingLuminance);const l=ks(r),c=Zd(r,s),u=c?r.count:0,f=c?c.pmfs.length:r.count,h={environment:{count:0,weight:0,pmf:0},infinite:{count:0,weight:0,pmf:0},localAndEmissive:{count:0,weight:0,pmf:0}},d=[h.environment,h.infinite,h.localAndEmissive],p=new Array(i.length).fill(0);let g=0;for(let w=0;w<r.count;w++){const S=r.sourceTypes[w],T=r.sourceIndices[w],C=l.pmfs[w],B=S===Ja?Hd:S===ga&&i[T]?.type==="DirectionalLight"?Vd:qd,U=d[B];U.count++,U.weight+=r.weights[w],U.pmf+=C,S===Ja?g=C:S===ga?p[T]=C:e[T].selectionPmf=C}const m=Math.max(r.count+(c?f:0),1),_=e.length*(o?7:6),v=_+m,y=Kd(i,v),b=Math.max(v+y.texelCount,1),x=Math.min(a,Math.max(16,Math.ceil(Math.sqrt(b)/16)*16)),P=Math.ceil(b/x);if(P>a)throw new Error("Too many emissive triangles for the light sampling texture.");const M=n?.length===x*P*4?n:new Float32Array(x*P*4);return M.fill(0),e.length&&ep(e,M,o),new Uint32Array(M.buffer).set(l.choices,_*4),c&&f&&new Uint32Array(M.buffer).set(c.choices,(_+r.count)*4),M.set(y.data,v*4),{lightData:M,lightWidth:x,lightHeight:P,analyticPmfs:p,profiles:y,environmentPmf:g,choiceCount:r.count,totalWeight:l.totalWeight,emissiveTexels:_,domains:h,shadowCatcherChoiceOffset:u,shadowCatcherChoiceCount:f}}function ug(i,e){let t=0,a;for(let r=0;r<e.count;r++){if(e.sourceTypes[r]===ji)return Ta;e.sourceTypes[r]===ga&&(t++,a=i[e.sourceIndices[r]])}return t===1&&a&&(a.type==="DirectionalLight"||e.count===1&&(a.type==="SphereLight"||a.type==="SpotLight")&&a.radius===0)?1:t>=16&&t===e.count?8:Ta}function fg(i,e){i.envLightPmf[0]=e.environmentPmf,i.lightChoiceCount[0]=e.choiceCount,i.shadowCatcherChoiceOffset[0]=e.shadowCatcherChoiceOffset,i.shadowCatcherChoiceCount[0]=e.shadowCatcherChoiceCount,i.lightWeightTotal[0]=e.totalWeight,i.lightSamplingTextureWidth[0]=e.lightWidth,i.lightChoiceTexelOffset[0]=e.emissiveTexels}function hg(i,e,t,a){return Ym(i,e,t,a)}const Ve={BVH:1,INSTANCES:2,ATTRIBUTES:3,MATERIALS:4,MAP_INFO:5,CAMERA:6,TRACE_UNIFORM:7,LIGHT_UNIFORM:8,COLOR:10,NORMAL:11,ALBEDO:12,SHADOW_CATCHER:13,ATLAS:20,ENVIRONMENT:21,ENVIRONMENT_CDF:22,BACKGROUND:23,LIGHT_SAMPLING:24,ENERGY_LUT:25,DISPLACEMENT:26},dg={MATERIAL:40},wt=(i,e,t,a)=>({name:i,resource:e,kind:"buffer",layout:{binding:t,visibility:4,buffer:{type:a}}}),_i=(i,e,t,a=!1,r=!1)=>({name:i,resource:e,kind:"texture",layout:{binding:t,visibility:4,texture:{viewDimension:a?"2d-array":"2d",sampleType:r?"float":"unfilterable-float"}}}),pg=[{name:"SCENE",label:"Buffers",bindings:[wt("BVH",Ve.BVH,0,"read-only-storage"),wt("INSTANCES",Ve.INSTANCES,1,"read-only-storage"),wt("ATTRIBUTES",Ve.ATTRIBUTES,2,"read-only-storage"),wt("MATERIALS",Ve.MATERIALS,3,"read-only-storage")]},{name:"TEXTURES",label:"Textures",bindings:[{name:"SAMPLER",resource:dg.MATERIAL,kind:"sampler",layout:{binding:0,visibility:4,sampler:{}}},_i("ATLAS",Ve.ATLAS,1,!0,!0),wt("MAP_INFO",Ve.MAP_INFO,3,"uniform"),_i("ENVIRONMENT",Ve.ENVIRONMENT,4),_i("ENVIRONMENT_CDF",Ve.ENVIRONMENT_CDF,5),_i("BACKGROUND",Ve.BACKGROUND,6),_i("LIGHT_SAMPLING",Ve.LIGHT_SAMPLING,8),_i("ENERGY_LUT",Ve.ENERGY_LUT,9),_i("DISPLACEMENT",Ve.DISPLACEMENT,10)]},{name:"FRAME",label:"Uniforms",bindings:[wt("CAMERA",Ve.CAMERA,0,"uniform"),wt("TRACE_UNIFORM",Ve.TRACE_UNIFORM,1,"uniform"),wt("LIGHT_UNIFORM",Ve.LIGHT_UNIFORM,2,"read-only-storage")]},{name:"OUTPUT",label:"Ray Trace Out Buffers",bindings:[wt("COLOR",Ve.COLOR,0,"storage"),wt("NORMAL",Ve.NORMAL,1,"storage"),wt("ALBEDO",Ve.ALBEDO,2,"storage"),wt("SHADOW_CATCHER",Ve.SHADOW_CATCHER,3,"storage")]}];function Gu(){return pg.map(i=>({label:i.label,entries:i.bindings.map(e=>e.layout)}))}class Pl{graphs;bufferData;textures;defines;lightIndices=[];displacementMaps;materialCount;materials;retainedCapabilities;get capabilityMaterials(){return this.graphs?.capabilityMaterials(this.retainedCapabilities)??this.materials}constructor(e,t,a){this.graphs=a,this.materialCount=e.length,a?.request(e),this.retainedCapabilities=a?.slotCapabilities()??[],e=this.materials=a?.renderMaterials(e)??e;const r=new Set(e.flatMap(o=>Ma.flatMap(l=>o[l]?[o[l]]:[]))),n=(a?.textures()??[]).filter(o=>!r.has(o));n.length&&(e=[...e,...n.map(o=>new Ca({map:o}))]);const s=Dc(e,Ma);this.textures=s.textures.slice(),this.displacementMaps=s.indices.displacementMap.map(o=>s.textures[o]).filter(Boolean);for(const o of t){const l=o.type==="RectLight"?o.texture:void 0;this.lightIndices.push(l?this.textures.length:-1),l&&this.textures.push(l)}this.bufferData=Fc(e),this.defines={NUM_MAPS:this.textures.length,NUM_UDIM_MAPS:this.textures.filter(o=>$n(o)).length};for(const o of ci)this.bufferData[o.index]=s.indices[o.property],o.define&&(this.defines[o.define]=s.indices[o.property].filter(l=>l>=0).length);for(const o of ci)o.define&&this.capabilityMaterials.some(l=>l[o.property])&&(this.defines[o.define]=Math.max(1,this.defines[o.define]??0));this.bufferData.normalMapIndex=this.bufferData.normalMapIndex.map((o,l)=>o>=0&&e[l].normalMap?.normalMapFrame==="materialx"?o+.5:o),this.bufferData.mapUvChannel=this.textures.map(o=>o.uvChannel),this.bufferData.mapColorLinear=this.textures.map(o=>$n(o)?2+br(o):br(o)),this.bufferData.mapTransform=this.textures.flatMap(o=>[...o.uvScale,...o.uvOffset]),this.bufferData.mapWrap=this.textures.flatMap(o=>[jt(o.wrapS),jt(o.wrapT)])}repackParams(e){this.graphs?.request(e),e=this.materials=this.graphs?.renderMaterials(e)??e,_s(this.bufferData,e)}getBufferArray(){const e=ys(this.bufferData),t=e.length>this.materialCount*Lt?e.slice(0,this.materialCount*Lt):e;return this.graphs?.pack(t,this.textures)??t}getLightTexturesIndices(){return this.lightIndices}getDisplacementMaps(){return this.displacementMaps}}function Wu(i){const e=i.image;return qt(e)&&!(e.data instanceof Uint8Array)&&!(e.data instanceof Uint8ClampedArray)}function br(i){return Number(i.colorSpace?i.colorSpace==="linear":Wu(i))}function mg(i,e,t){const a=i.some(Wu),r=a?8:4,n=ms(i),s=new Map,o=[];i.forEach((h,d)=>{const p=n(h);let g=s.get(p);g||(g=new Set,s.set(p,g)),g.has(h.flipY)||(g.add(h.flipY),o.push(d))});for(const{image:h}of i)if(!Number.isSafeInteger(h.width)||!Number.isSafeInteger(h.height)||h.width<1||h.height<1)throw new Error("Material textures require positive integer dimensions.");const l=h=>i.map(d=>({width:Math.max(1,Math.floor(d.image.width*h)),height:Math.max(1,Math.floor(d.image.height*h))})),c=h=>o.reduce((d,p)=>d+h[p].width*h[p].height*r,0);if(o.length*r>e)throw new Error("Material textures cannot fit the budget even at 1×1.");let u=i.reduce((h,d)=>Math.min(h,t/Math.max(d.image.width,d.image.height)),1);if(c(l(u))>e){let h=0,d=u;for(let p=0;p<40;p++){const g=(h+d)/2;c(l(g))<=e?h=g:d=g}u=h}const f=l(u);return{sizes:f,scale:u,floatStorage:a,bytesPerPixel:r,estimatedBytes:c(f)}}function gg(i,e,t){const a=t?new Uint16Array(e.width*e.height*4):new Uint8Array(e.width*e.height*4);if(qt(i.image))Wc(a,e.width,{x:0,y:0,...e},{image:i.image,flipY:i.flipY},t);else{const r=fi(e.width,e.height),n=r.getContext("2d");if(!n)throw new Error("Unable to prepare material texture pixels.");if(i.flipY&&(n.translate(0,e.height),n.scale(1,-1)),Ra(i.image))throw new Error("ProceduralSky is only supported as an environment or background.");n.drawImage(i.image,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height).data;for(let o=0;o<s.length;o++)a[o]=t?bs(s[o]/255):s[o]}return a}function vg(i,e,t){const a=new ArrayBuffer(t*48),r=new Float32Array(a),n=new Uint32Array(a);return i.forEach((s,o)=>{const l=o*12;r.set([...s.uvScale,...s.uvOffset],l),n.set([or+o,1+jt(s.wrapS)*3+jt(s.wrapT),s.uvChannel,$n(s)?2+br(s):br(s),e[o].width,e[o].height],l+4)}),a}class _g{device;table;metadata;retirement;entries=new Map;logical=[];samplers;fallback;disposed=!1;generation=0;metadataCapacity=0;retiredBytes=0;destroyRetired;stats={textureCount:0,estimatedBytes:0,scale:1};constructor(e){this.device=e;const t=["repeat","clamp-to-edge","mirror-repeat"];this.samplers=t.flatMap(a=>t.map(r=>e.createSampler({minFilter:"linear",magFilter:"linear",addressModeU:a,addressModeV:r}))),this.fallback=e.createTexture({size:[1,1],format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),e.queue.writeTexture({texture:this.fallback},new Uint8Array([255,255,255,255]),{bytesPerRow:4},[1,1])}get revision(){return this.generation}get diagnostics(){return{...this.stats,metadataBytes:this.metadata?.size??0,resourceTableCapacity:this.table?.size??0,retiredBytes:this.retiredBytes}}update(e,t){if(this.disposed)throw new Error("Bindless textures are disposed.");if(this.retirement)throw new Error("Previous resource-table generation has not retired.");const a=Ms(this.device,e.length);if(a)throw new Error(a);const r=mg(e,t,this.device.limits.maxTextureDimension2D),n=r.floatStorage?"rgba16float":"rgba8unorm",s=new Map,o=[],l=ms(e);let c,u;try{e.forEach((y,b)=>{if(s.has(y))return;const x=r.sizes[b],P=C=>l(C)===l(y)&&C.flipY===y.flipY,M=[...s].find(([C])=>P(C))?.[1];if(M){s.set(y,M);return}const w=this.entries.get(y)??[...this.entries].find(([C])=>P(C))?.[1],S=w&&w.width===x.width&&w.height===x.height&&w.format===n,T=S?w.gpu:this.device.createTexture({label:"Material texture",size:[x.width,x.height],format:n,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});if(S||o.push(T),!S||w.image!==y.image||w.version!==y.version||w.flipY!==y.flipY||w.sourceWidth!==y.image.width||w.sourceHeight!==y.image.height){const C=gg(y,x,r.floatStorage);this.device.queue.writeTexture({texture:T},C,{bytesPerRow:x.width*r.bytesPerPixel},[x.width,x.height])}s.set(y,{gpu:T,image:y.image,version:y.version,sourceWidth:y.image.width,sourceHeight:y.image.height,flipY:y.flipY,format:n,...x})});const f=e.map(y=>s.get(y).gpu);if(!this.table||f.length!==this.logical.length||f.some((y,b)=>y!==this.logical[b])){const y=Math.min(Kc,2**Math.ceil(Math.log2(Math.max(16,e.length+or))));c=Jc(this.device,y),c.update(0,this.fallback.createView()),this.samplers.forEach((b,x)=>c.update(x+1,b)),f.forEach((b,x)=>c.update(or+x,b.createView()))}const d=Math.floor(Math.min(this.device.limits.maxStorageBufferBindingSize,this.device.limits.maxBufferSize)/48),p=Math.min(d,Math.max(this.metadataCapacity,2**Math.ceil(Math.log2(Math.max(1,e.length)))));(!this.metadata||p!==this.metadataCapacity)&&(u=this.device.createBuffer({label:"Material texture metadata",size:p*48,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST})),this.device.queue.writeBuffer(u??this.metadata,0,vg(e,r.sizes,p));const g=c?this.table:void 0,m=u?this.metadata:void 0,_=new Set(f),v=[...new Set([...this.entries.values()].map(y=>y.gpu))].filter(y=>!_.has(y));if(this.entries=s,this.logical=f,c&&(this.table=c),u&&(this.metadata=u),this.metadataCapacity=p,this.generation++,this.stats={textureCount:e.length,estimatedBytes:[...new Set(f)].reduce((y,b)=>y+b.width*b.height*r.bytesPerPixel,0),scale:r.scale},g||m||v.length){this.retiredBytes=(m?.size??0)+v.reduce((b,x)=>b+x.width*x.height*(x.format==="rgba16float"?8:4),0);const y=()=>{g?.destroy(),m?.destroy(),v.forEach(b=>b.destroy()),this.retiredBytes=0};this.destroyRetired=y,this.retirement=this.device.queue.onSubmittedWorkDone().catch(()=>{}).then(()=>{this.destroyRetired===y&&(y(),this.destroyRetired=void 0,this.retirement=void 0)})}}catch(f){throw c?.destroy(),u?.destroy(),o.forEach(h=>h.destroy()),f}}dispose(){this.disposed||(this.disposed=!0,this.generation++,this.destroyRetired?.(),this.destroyRetired=void 0,this.retirement=void 0,this.table?.destroy(),this.metadata?.destroy(),this.fallback.destroy(),new Set([...this.entries.values()].map(e=>e.gpu)).forEach(e=>e.destroy()),this.entries.clear(),this.logical=[])}}function Tl(i,e){const t=i.indexOf("fn decodeMapColor("),a=i.indexOf("fn getMaterialEmission(",t),r=/@group\(1\) @binding\(0\) var mapSampler: sampler;[\s\S]*?@group\(1\) @binding\(3\) var<uniform> mapInfo: array<vec4f, NUM_MAPS \* 3>;/;if(t<0||a<t||!r.test(i))throw new Error("Shared shader material sampling boundary changed.");return`enable ${e};
`+(i.slice(0,t)+xg+i.slice(a)).replace(r,bg).replace(/mapInfo\[([^\]\n]+) \+ NUM_MAPS \* 2\]\.x > 0\.5/g,"materialTextureInfo[$1].resources.z != 0u").replace(/@group\((\d)\) @binding\((\d+)\)/g,(n,s,o)=>{const l=Number(s);return l===0?n:`@group(${l===1?0:l-1}) @binding(${Number(o)+(l===1?4:0)})`})}function yg(){const i=Gu().map((e,t)=>t!==1?e:{...e,entries:Array.from(e.entries).filter(a=>a.binding!==0&&a.binding!==1).map(a=>a.binding===3?{binding:3,visibility:GPUShaderStage.COMPUTE,buffer:{type:"read-only-storage"}}:a)});return[{label:"Bindless scene",entries:[...i[0].entries,...Array.from(i[1].entries).map(e=>({...e,binding:e.binding+4}))]},i[2],i[3]]}const bg=`struct MaterialTextureInfo{
uvTransform:vec4f,
resources:vec4u,
extent:vec4u,
};
@group(1)@binding(3)var<storage,read>materialTextureInfo:array<MaterialTextureInfo>;`,xg=`fn decodeMapColor(idx:i32,c:vec3f)->vec3f{
if(materialTextureInfo[idx].resources.w%2u==1u){return c;}
return pd(c);
}
fn ae(val:i32)->vec2f{
return vec2f(f32(val>>8),f32(val&0xff)/255.0);
}
fn getMapSize(idx:i32)->vec2f{return vec2f(materialTextureInfo[idx].extent.xy);}
fn getMapUvSet(idx:i32,uv:vec2f,uv1:vec2f)->vec2f{
return select(uv,uv1,materialTextureInfo[idx].resources.z!=0u);
}
fn sampleMap(idx:i32,uv:vec2f)->vec4f{
let info=materialTextureInfo[idx];
let tex=getResource<texture_2d<f32>>(info.resources.x);
let samp=getResource<sampler>(info.resources.y);
var value=uv*info.uvTransform.xy+info.uvTransform.zw;
if(USE_UDIM_MAPS&&info.resources.w>1u){
if(value.x<0.0||value.y<0.0||value.x>=10.0||value.y>=10.0){return vec4f(0.0);}
let fM=0.5/vec2f(info.extent.xy);
let cell=floor(value);
value=(cell+clamp(fract(value),fM*10.0,1.0-fM*10.0))/10.0;
}
return textureSampleLevel(tex,samp,value,0.0);
}
`;function Sg(i,e,t,a,r=0){const n=i.some(h=>h.bevelSize>0),s=i.some(h=>h.transmissionDispersionScale>0),o=i.some(kc),l=Math.max(Math.ceil(+e.defines.NUM_MAPS/10)*10,Number(r??0),20),c=i.some(h=>h.normalMap?.normalMapFrame==="materialx"||h.coatWeight>0&&(!!h.normalMap||!!h.coatNormalMap)),u=i.some(h=>h.normalMap?.normalMapFrame==="materialx"),f={MATERIAL_CAPABILITIES:(i.some(h=>h.transmissionWeight!==0||!!h.map&&h.mapAlphaUsage==="transmission")?Pa.transmission:0)|(i.some(h=>h.baseMetalness!==0)?Pa.metal:0),USE_UV1:e.bufferData.mapUvChannel.some(h=>h>.5),USE_TANGENT:t.tangent!=null&&i.some(h=>Br(h)||h.normalMap?.normalMapFrame==="materialx"),USE_COAT_NORMAL_FRAMES:c,USE_ANISOTROPY_DIRECTIONS:c||i.some(h=>h.specularAnisotropy>0&&(h.specularAnisotropyModel==="gltf"||!!h.anisotropyMap||h.specularAnisotropyRotation!==0)||h.coatAnisotropy>0&&h.coatAnisotropyRotation!==0),HAS_MEDIUM:o,HAS_SHADOW_CATCHER:i.some(h=>h.shadowCatcher),HAS_THIN_FILM:i.some(h=>h.thinFilmWeight>0),HAS_COAT:i.some(h=>h.coatWeight>0),HAS_FUZZ:i.some(h=>h.fuzzWeight>0),HAS_SUBSURFACE:i.some(h=>h.subsurfaceWeight>0),HAS_BEVEL:n,HAS_ALPHA_MASK:i.some(h=>ha(h)==="mask"),HAS_ALPHA_BLEND:i.some(h=>ha(h)==="blend"),HAS_ALPHA:i.some(h=>ha(h)!=="opaque"),SPECTRAL:s,BEVEL_SAMPLES:a,USE_RR:!0,RR_MAX:12,NUM_UNIFORM_LIGHTS:64,...e.defines,NUM_MAPS:l,...Ch(e.defines),USE_NORMAL_MAPS:+e.defines.NUM_NORMAL_MAPS>0,USE_UDIM_MAPS:+e.defines.NUM_UDIM_MAPS>0};return u&&(f.USE_MATERIALX_NORMAL_MAPS=!0),f}function si(i,e,t={},a=!1,r=!1){const n=a?",":", ",s=[i,`${e}.materialIndex`,`${e}.uv`,`${e}.uv1`,`${e}.instanceIndex`,`${e}.vertexColor`];let o=t.graph?`${e}.normal= `:"";return t.graph&&s.push(e),o+=`${r&&t.graph?.precomputed!==void 0?"getMaterialPrecomputed":"getMaterial"}(${s.join(n)});`,t.materialXNormals&&(o+=`
${Hu(e)}`),o}function Ga(i,e,t,a,r,n={},s="true"){return n.graph?.precomputed===void 0?`if(${i}){
${e}
${si(t,a,n)}
}`:`let sv= ${i};
if(sv){ ${e} }
mx_vertex(sv, ${t}, ${ju(a)}, ${r}, ${s});${n.materialXNormals?`
if(sv){ ${Hu(a)} }`:""}`}const ju=i=>i==="(*si)"?"si":`&${i}`,Hu=i=>`materialx_normal(${ju(i)});`;function Mg(i=!0,e=!1){return`
struct eX{
ready:bool,
result:vec4f,
aux:RayTraceAuxiliary,
rng:vec4u,
counter:u32,
bounce:u32,
vertex:u32,
}
var<private>eU:array<eX,2>;
var<private>spActive:bool;
var<private>uG:bool;
var<private>spChannel:i32;
var<private>mF:f32;
var<private>sL:i32;
var<private>ge:i32=-1;

fn AI(channel:i32,wavelength:f32,Bt:bool){
uG=SPECTRAL&&rtUniform.dispersionWavelengths!=1${i?"":" && false"};
spChannel=channel;mF=wavelength;
spActive=uG&&!Bt;
sL=0;
}
fn gO(ma:OpenPbrResolvedMaterial)->bool{
return ma.transmissionDispersionScale>0.0&&ma.specularIor!=1.0;
}
fn sM(path:ptr<function,Path>,si:ptr<function,SurfaceInteraction>){
spActive=false;
(*path).li=sampling_spectral_rgb_filter((*path).li,spChannel);
${e?`  cu=sampling_spectral_rgb_filter(cu,spChannel);
dk=sampling_spectral_rgb_filter(dk,spChannel);`:""}
(*si).spectralChannel=spChannel;(*si).wavelength=mF;
}
fn ui(slot:i32,aux:ptr<function,RayTraceAuxiliary>)->vec4f{
let qd=eU[slot];
*aux=qd.aux;
${e?"  (*aux).specularRadiance=sampling_spectral_rgb_filter(qd.aux.specularRadiance,spChannel);":""}
s0=qd.rng;hashedCounter=qd.counter;
samplingBounce=qd.bounce;bounceIndex=qd.vertex;
return vec4f(sampling_spectral_rgb_filter(qd.result.rgb,spChannel),qd.result.a);
}
fn spFinish(slot:i32,result:vec4f,aux:RayTraceAuxiliary)->vec4f{
if(!spActive){return result;}
if(spChannel==1){
eU[slot]=eX(true,result,aux,s0,hashedCounter,samplingBounce,bounceIndex);
}
return vec4f(sampling_spectral_rgb_filter(result.rgb,spChannel),result.a);
}
`}const wg={rng:["vec4u","s0"],counter:["u32","hashedCounter"],bounce:["u32","samplingBounce"],vertex:["u32","bounceIndex"]};function Cl(i,e){return`struct ${i}State{
${Object.entries(e).map(([t,[a]])=>`  ${t}: ${a},`).join(`
`)}
}
var<private> ${i}: ${i}State;
`}function Rl(i,e){return Object.entries(e).map(([t,[,a]])=>`${i}.${t} = ${a};`).join(`
`)}function Il(i,e){return Object.entries(e).map(([t,[,a]])=>`${a} = ${i}.${t};`).join(`
`)}const ty=20,Ag=262144,Pn=2**18;function iy(i,e,t=2/3,a=Pn,r="none"){const n=i*Math.pow(Math.max(1,e),(t-1)/2);if(r==="none"||a===Pn)return n;const s=r==="ppm"?(t-1)/2:-1/2;return n*Math.pow(Math.max(1,a)/Pn,s)}function ay(i,e,t=4){return Math.min(2**18,Math.max(1,Math.round(i*e/t)))}function Eg(i){return Math.min(Ag,2**Math.ceil(Math.log2(Math.max(256,i*2))))}function ry(i,e=!1){const t=Eg(i),a=8,r=a+t*2,n=r+t*2,s=n+i,o=s+i;return{buckets:t,coarseHeaders:a,fineHeaders:r,coarseIndices:n,fineIndices:s,directions:o,texels:o+i*(e?2:1)}}const ny=`
struct Bucket{
count:atomic<u32>,
offset:u32,
cursor:atomic<u32>,
padding:u32,
}
struct Parameters{
radius:f32,
count:u32,
screenPixels:f32,
skipQuery:f32,
buckets:u32,
fineRadius:f32,
experiments:u32,
padding2:u32,
}
@group(0)@binding(0)var photons:texture_2d<u32>;
@group(0)@binding(1)var<storage,read_write>grid:array<Bucket>;
@group(0)@binding(2)var<uniform>parameters:Parameters;
@group(0)@binding(4)var headers:texture_storage_2d<r32uint,write>;
fn DG(cell:vec3i)->u32{
let p=bitcast<vec3u>(cell);
return((p.x*73856093u)^(p.y*19349663u)^(p.z*83492791u))&(parameters.buckets-1u);
}
fn yQ(p:vec3f,layer:u32)->u32{
let radius=select(parameters.radius,parameters.fineRadius,layer==1u);
let nU=select(radius,2.0*radius,layer==1u);
return DG(vec3i(floor(p/nU)));
}
fn rA(layer:u32)->u32{
return layer*(parameters.buckets+parameters.buckets/256u);
}
fn gg(i:u32,value:u32){
let width=textureDimensions(headers).x;
textureStore(headers,vec2i(vec2u(i%width,i/width)),vec4u(value));
}
fn sD(i:u32)->vec4u{
let width=textureDimensions(photons).x;
return textureLoad(photons,vec2i(vec2u(i%width,i/width)),0);
}
fn ub(i:u32)->vec3f{
return bitcast<vec3f>(sD(i).xyz);
}
@compute@workgroup_size(64)
fn count(@builtin(global_invocation_id)id:vec3u){
if(id.x+id.y*4194240u>=parameters.count){
return;
}
let index=id.x+id.y*4194240u;
if(sD(index).w==0u){
return;
}
for(var layer=0u;layer<2u;layer++){
atomicAdd(&grid[rA(layer)+yQ(ub(index),layer)].count,1u);
}
}

var<workgroup>scan:array<u32,256>;
fn kE(local:u32,value:u32)->u32{
scan[local]=value;
workgroupBarrier();
for(var stride=1u;stride<256u;stride*=2u){
var previous=0u;
if(local>=stride){
previous=scan[local-stride];
}
workgroupBarrier();
scan[local]+=previous;
workgroupBarrier();
}
return scan[local];
}
@compute@workgroup_size(256)
fn scanBlocks(@builtin(local_invocation_index)local:u32,@builtin(workgroup_id)group:vec3u){
let index=rA(group.y)+group.x*256u+local;
let count=atomicLoad(&grid[index].count);
let prefix=kE(local,count);
grid[index].offset=prefix-count;
if(local==255u){
atomicStore(&grid[rA(group.y)+parameters.buckets+group.x].count,prefix);
}
}
@compute@workgroup_size(256)
fn scanSums(@builtin(local_invocation_index)local:u32,@builtin(workgroup_id)group:vec3u){
let blocks=parameters.buckets/256u;
let chunk=(blocks+255u)/256u;
let first=local*chunk;
let start=rA(group.y)+parameters.buckets;
var count=0u;
for(var i=first;i<min(first+chunk,blocks);i++){
count+=atomicLoad(&grid[start+i].count);
}
let prefix=kE(local,count);
var offset=prefix-count;
for(var i=first;i<min(first+chunk,blocks);i++){
grid[start+i].offset=offset;
offset+=atomicLoad(&grid[start+i].count);
}
if(local==255u&&group.y==0u){
gg(0u,bitcast<u32>(parameters.radius));
gg(1u,prefix);
gg(2u,bitcast<u32>(parameters.screenPixels));
gg(3u,bitcast<u32>(parameters.skipQuery));
gg(4u,parameters.count);
gg(5u,parameters.buckets);
gg(6u,bitcast<u32>(parameters.fineRadius));
gg(7u,parameters.experiments);
}
}
@compute@workgroup_size(64)
fn scatter(@builtin(global_invocation_id)id:vec3u){
let ff=id.x+id.y*4194240u;
for(var layer=0u;layer<2u;layer++){
let start=rA(layer);
if(ff<parameters.buckets){
let offset=grid[start+ff].offset+grid[start+parameters.buckets+ff/256u].offset;
gg(8u+layer*parameters.buckets*2u+ff*2u,offset);
gg(9u+layer*parameters.buckets*2u+ff*2u,atomicLoad(&grid[start+ff].count));
}
if(ff<parameters.count&&sD(ff).w!=0u){
let rT=yQ(ub(ff),layer);
let index=grid[start+rT].offset+grid[start+parameters.buckets+rT/256u].offset+atomicAdd(&grid[start+rT].cursor,1u);
gg(8u+parameters.buckets*4u+layer*parameters.count+index,ff);
}
}
}
`,Pg=`
fn uZ(v:vec2f)->vec2f{
return select(vec2f(-1.0),vec2f(1.0),v>=vec2f(0.0));
}
fn tf(n:vec3f)->vec2f{
let p=n/(abs(n.x)+abs(n.y)+abs(n.z));
let uv=select(p.xy,(vec2f(1.0)-abs(p.yx))*uZ(p.xy),p.z<0.0);
return uv*.5+.5;
}
fn te(uv:vec2f)->vec3f{
let p=uv*2.0-1.0;
var n=vec3f(p,1.0-abs(p.x)-abs(p.y));
if(n.z<0.0){
n=vec3f((vec2f(1.0)-abs(n.yx))*uZ(n.xy),n.z);
}
return normalize(n);
}

fn xu(value:vec3f)->u32{
let peak=max(max(value.x,value.y),value.z);
if(!(peak>0.0)){
return 0u;
}
let exponent=clamp(i32(floor(log2(peak)))+1,-126,127);
let rgb=vec3u(clamp(round(value*exp2(-f32(exponent))*255.0),vec3f(0.0),vec3f(255.0)));
return rgb.x|(rgb.y<<8u)|(rgb.z<<16u)|(u32(exponent+127)<<24u);
}
fn photonDecodeFlux(value:u32)->vec3f{
if(value==0u){
return vec3f(0.0);
}
return vec3f(f32(value&255u),f32((value>>8u)&255u),f32((value>>16u)&255u))*exp2(f32(i32(value>>24u)-127))/255.0;
}
`,Bl=`${Pg}
@group(1)@binding(11)var photonMapData:texture_2d<u32>;
@group(1)@binding(12)var photonMapGrid:texture_2d<u32>;
fn photonLoad(i:u32)->vec4u{
let width=textureDimensions(photonMapData).x;
return textureLoad(photonMapData,vec2i(vec2u(i%width,i/width)),0);
}
fn photonIndexWord(i:u32)->u32{
let width=textureDimensions(photonMapGrid).x;
return textureLoad(photonMapGrid,vec2i(vec2u(i%width,i/width)),0).x;
}
fn Cg(cell:vec3i)->u32{
let p=bitcast<vec3u>(cell);
return((p.x*73856093u)^(p.y*19349663u)^(p.z*83492791u))&(photonIndexWord(5u)-1u);
}

fn photonPixelFootprint(si:SurfaceInteraction)->f32{
let inverse=cameraUniform.viewProjectionInv;
let a=inverse*vec4f(0.0,0.0,-1.0,1.0);
let b=inverse*vec4f(2.0/rtUniform.outputSize.x,0.0,-1.0,1.0);
let origin=a.xyz/a.w;
let offset=b.xyz/b.w;
let eye=cameraUniform.viewInv[3].xyz;
let forward=normalize(cameraUniform.viewInv[2].xyz);
let depth=abs(dot(si.position-eye,forward));
let Dk=max(abs(dot(origin-eye,forward)),1e-8);
let perspective=abs(inverse[2].w)>1e-8;
let footprint=length(offset-origin)*select(1.0,depth/Dk,perspective);
let cosine=abs(dot(si.faceNormal,normalize(si.position-eye)));
return max(1e-8,footprint/sqrt(max(.0625,cosine)));
}
fn vM(si:SurfaceInteraction,prepared:OpenPbrPreparedBsdf,primary:bool,visible:bool)->vec3f{
if(samplingBounce>CAUSTIC_PHOTON_MAX_DEPTH||isCausticSpecular(prepared.material)||prepared.material.materialType==SHADOW_CATCHER){
return vec3f(0.0);
}
if(CAUSTIC_LIGHT_TRACING&&primary){
return vec3f(0.0);
}
let oY=bitcast<f32>(photonIndexWord(0u));
let screenPixels=bitcast<f32>(photonIndexWord(2u));
if(!(oY>0.0)||bitcast<f32>(photonIndexWord(3u))==1.0||(bitcast<f32>(photonIndexWord(3u))==2.0&&visible)){
return vec3f(0.0);
}
var radius=oY;
let experiments=photonIndexWord(7u);
let BM=f32(experiments>>8u);
let xT=select(BM,screenPixels,visible);
if(xT>0.0){
radius=min(radius,photonPixelFootprint(si)*xT);
}
let layer=select(0u,1u,visible&&screenPixels>0.0);
let nU=select(oY,2.0*bitcast<f32>(photonIndexWord(6u)),layer==1u);
let xk=vec3i(floor((si.position-vec3f(radius))/nU));
let yW=vec3i(floor((si.position+vec3f(radius))/nU));
let buckets=photonIndexWord(5u);
let xM=8u+layer*buckets*2u;
let indexStart=8u+buckets*4u+layer*photonIndexWord(4u);
let emitted=f32(photonIndexWord(4u));
var sum=vec3f(0.0);
for(var z=xk.z;z<=yW.z;z++){
for(var y=xk.y;y<=yW.y;y++){
for(var x=xk.x;x<=yW.x;x++){
let xA=vec3i(x,y,z);

let Ah=vec3f(xA)*nU;
let padding=max(vec3f(nU*1e-5),abs(Ah)*1e-6);
let closest=clamp(si.position,Ah-padding,Ah+vec3f(nU)+padding);
if(distance(closest,si.position)>=radius){continue;}
let rT=Cg(xA);
let offset=photonIndexWord(xM+rT*2u);
let count=photonIndexWord(xM+1u+rT*2u);
for(var i=offset;i<offset+count;i++){
let index=photonIndexWord(indexStart+i);
let record=photonLoad(index);
let position=bitcast<vec3f>(record.xyz);

if(any(vec3i(floor(position/nU))!=xA)||distance(position,si.position)>=radius){
continue;
}
var lX=radius;
if((experiments&1u)!=0u){
let scale=bitcast<f32>(photonIndexWord(8u+buckets*4u+u32(emitted)*3u+index));
lX=min(radius,oY*scale);
if(!(lX>0.0)||distance(position,si.position)>=lX){continue;}
}
let directions=photonIndexWord(8u+buckets*4u+u32(emitted)*2u+index);
let normal=te(vec2f(f32(directions&255u)/255.0,f32((directions>>8u)&127u)/127.0));
if(dot(normal,si.faceNormal)<0.9){
continue;
}
if(CAUSTIC_MNEE&&samplingBounce<=CAUSTIC_MNEE_MAX_DEPTH&&(directions&32768u)!=0u&&prepared.material.baseWeight*(1.0-prepared.material.baseMetalness)*(1.0-prepared.material.transmissionWeight)>0.0&&prepared.material.subsurfaceWeight==0.0){
continue;
}
let jx=te(vec2f(f32((directions>>16u)&255u),f32(directions>>24u))/255.0);
var flux=photonDecodeFlux(record.w)/emitted;
if(SPECTRAL){
flux=sampling_spectral_rgb_filter(flux,si.spectralChannel);
}
var pdf:f32;
let response=pY(prepared,jx,&pdf);
sum+=response*flux*(radius*radius)/(lX*lX);
}
}
}
}
return sum/(PI*radius*radius);
}
`;function Tg(i=!1){return i?Bl.replace("var sum=vec3f(0.0);",`let vQ=ak(aw,rtUniform.sequenceSeed^0x91e10da5u);
let BD=vec2u(cM(vQ^0x68bc21ebu),cM(vQ^0x967a889bu));
let xY=aK+BD;
let BC=(xY.x&1u)|((xY.y&1u)<<1u);
var sum=vec3f(0.0);`).replace("let record=photonLoad(index);",`if(primary&&(ak(index,vQ^0x02e5be93u)&3u)!=BC){continue;}
let record=photonLoad(index);`).replace("var flux=photonDecodeFlux(record.w)/emitted;",`var flux=photonDecodeFlux(record.w)/emitted;
if(primary){flux*=4.0;}`):Bl}function Cg(i=-1,e=!1){const t=Tg(e);if(i<50)return t;if(i>=80){const r=i>=130||i===81,n=i<100,s=i-(r?130:100),o=n?"visible":`!visible&&samplingBounce==${s}u`,l=i===82?"vec3f(photonPixelFootprint(si),radius,1.0)":r?"si.faceNormal":"si.position";return`var<private> photonQueryStats:vec3f;
`+t.replace("return sum/(PI*radius*radius);",`if(${o}){photonQueryStats=${l};}return sum/(PI*radius*radius);`)}const a=i===50||i===73?"visible":i===72?"!visible":`!visible&&samplingBounce==${i-51}u`;return`var<private> photonQueryStats:vec3f;
`+t.replace("var sum=vec3f(0.0);","var sum=vec3f(0.0);var reads=0u;var passed=0u;").replace("let index=photonIndexWord(indexStart+i);","reads++;let index=photonIndexWord(indexStart+i);").replace(i===73?"var flux=photonDecodeFlux":"let directions=photonIndexWord",i===73?"passed++;var flux=photonDecodeFlux":"passed++;let directions=photonIndexWord").replace("return sum/(PI*radius*radius);",`if(${a}){photonQueryStats${i===72?"+":""}=vec3f(f32(reads),f32(passed),1.0);}return sum/(PI*radius*radius);`)}const Rg=`fn dJ(point:vec3f,height:f32,radius:f32)->f32{
let gL=length(point);
if(gL<0.00001){
return-radius;
}

let ke=radius*point.y/gL;
let jS=-1.5*height;
var surfaceRadius:f32;
if(ke>=0.0){
surfaceRadius=radius;
}
else if(ke<jS){
surfaceRadius=-height*gL/point.y;
}
else{
let factor=1.0
-ke*ke/(3.0*jS*jS);
surfaceRadius=radius*factor;
}
return gL-surfaceRadius;
}

fn fC(origin:vec3f,direction:vec3f)->vec3f{
if(!USE_GROUNDED_BACKGROUND){
return direction;
}
let params=rtUniform.groundedBackgroundParams;
let bY=normalize(direction);
let center=vec3f(
rtUniform.groundedBackgroundCenter.x,
params.z+params.x,
rtUniform.groundedBackgroundCenter.y
);
let bD=origin-center;
let fk=dot(bD,bY);
let aV=fk*fk
-dot(bD,bD)+params.y*params.y;
if(
aV<=0.0
||dJ(bD,params.x,params.y)>0.0
){
return direction;
}

var cK=-fk+sqrt(aV);
if(cK<=0.0){
return direction;
}

let rJ=bD+bY*cK;
if(rJ.y>=0.0){
return normalize(rJ);
}

if(bY.y<-0.00001&&params.y>1.5*params.x){
let jw=(-params.x-bD.y)/bY.y;
let rB=bD+bY*jw;
let se=(2.0/3.0)
*sqrt(params.y*params.y-2.25*params.x*params.x);
if(jw>0.0&&length(rB.xz)<=se){
return normalize(rB);
}
}

var cV=0.0;
for(var i=0;i<14;i++){
let fV=(cV+cK)*0.5;
let tX=bD+bY*fV;
if(dJ(tX,params.x,params.y)>0.0){
cK=fV;
}
else{
cV=fV;
}
}
let hit=bD+bY*((cV+cK)*0.5);
return normalize(hit);
}

fn gn(ray:Ray)->vec4f{
var bg=vec4f(0.0);
if(USE_BACKGROUND_MAP){
let d=fC(ray.o,ray.d);
let t=rtUniform.backgroundMapTransform;
let uJ=vec3f(t.x*d.x-t.y*d.z,d.y,t.y*d.x+t.x*d.z);
let rotation=rtUniform.backgroundMapRotation;
let ie=transpose(mat3x3f(rotation[0].xyz,rotation[1].xyz,rotation[2].xyz))*uJ;
let ba=textureLinear(backgroundMap,fo(ie));
bg=vec4f(ba.rgb*t.z,ba.a);
}
else if(USE_BACKGROUND){
bg=rtUniform.backgroundColor;
}
else if(USE_ENVMAP){
bg=textureLinear(envMap,di(ray.d));
}
return bg;
}

`;function Ig(i,e,t=!1,a=20,r=!1,n=20){return`
fn causticDim(slot:u32)->u32{return 1048576u+samplingBounce*4096u+slot;}
fn isCausticSpecular(m:OpenPbrResolvedMaterial)->bool{
return m.baseWeight*(1.0-m.baseMetalness)*(1.0-m.transmissionWeight)<=1e-6&&
m.subsurfaceWeight<=0.0&&m.fuzzWeight<=0.0&&m.coatWeight<=0.0&&m.causticRoughness<=0.1;
}
fn isCausticT(m:OpenPbrResolvedMaterial)->bool{
return isCausticSpecular(m)&&m.transmissionWeight==1.0&&m.causticRoughness==0.0&&!m.thinWalled&&!m.causticNormalMapped&&m.alpha>=1.0;
}
fn isCausticR(m:OpenPbrResolvedMaterial)->bool{
return isCausticSpecular(m)&&m.causticRoughness==0.0&&!m.causticNormalMapped&&m.alpha>=1.0;
}
fn causticHitOwned(path:Path,Dj:bool,AL:bool)->bool{
let r1= ${i} &&Dj&&path.causticMneeReceiver&&path.causticK==1u&&path.causticSingleT;
let r2= ${e} &&AL&&path.causticK>0u&&path.causticReceiverPrimary;
let r3=${t}&&path.causticPhotonReceiver&&path.causticK>0u;
return path.causticHasReceiver&&(r1||r2||r3);
}

var<private>causticHot:array<vec3f,15>;
fn causticHotRecord(path:Path,emission:vec3f,kind:u32){
if(!${r}){return;}
let value=max(max(path.beta.x*emission.x,path.beta.y*emission.y),path.beta.z*emission.z);
if(value<=100.0){return;}
causticHot[9][kind]+=1.0;
causticHot[0]+=vec3f(1.0,f32(samplingBounce),f32(path.causticK));
causticHot[1]+=vec3f(select(0.0,1.0,path.causticHasReceiver),select(0.0,1.0,path.causticSingleT),select(0.0,1.0,path.causticReceiverPrimary));
causticHot[2]+=vec3f(select(0.0,1.0,path.causticMneeReceiver),select(0.0,1.0,path.causticPhotonReceiver),value);
if(samplingBounce>=3u&&samplingBounce<=8u){causticHot[samplingBounce]+=vec3f(1.0,f32(path.causticK),value);}
}
fn causticEstimateRecord(value:vec3f,kind:u32){
if(!${r}){return;}
let peak=max(max(value.x,value.y),value.z);if(peak>100.0){causticHot[10u+kind]+=vec3f(1.0,f32(samplingBounce),peak);}
}
fn causticEmitterRecord(si:SurfaceInteraction,path:Path,weight:f32,emission:vec3f){
if(!${r}){return;}
let value=path.beta*weight*emission;if(max(max(value.x,value.y),value.z)<=100.0){return;}
let material=materialsBuffer[si.materialIndex];
causticHot[12]+=vec3f(1.0+dot(si.faceNormal,-path.ray.d),select(0.0,1.0,path.fromEye),material.doubleSided);
causticHot[13]+=vec3f(weight,material.matType,rtUniform.lightWeightTotal);
causticHot[14]+=vec3f(path.scatteringPdf,dot(material.emission,luminance),max(max(path.beta.x,path.beta.y),path.beta.z));
}
fn causticAdvance(path:ptr<function,Path>,m:OpenPbrResolvedMaterial,transmission:bool,surface:bool){
if(surface&&isCausticSpecular(m)){
(*path).causticK++;
(*path).causticSingleT=(*path).causticK==1u&&((isCausticT(m)&&transmission)||(isCausticR(m)&&!transmission));
}else{
(*path).causticK=0u;
(*path).causticSingleT=false;
(*path).causticPhotonReceiver=surface&&samplingBounce<=${n}u&&m.materialType!=SHADOW_CATCHER;
(*path).causticHasReceiver=m.materialType!=SHADOW_CATCHER;
(*path).causticMneeReceiver=surface&&samplingBounce<=${a}u&&
m.baseWeight*(1.0-m.baseMetalness)*(1.0-m.transmissionWeight)>0.0&&m.subsurfaceWeight==0.0;
(*path).causticReceiverPrimary=(*path).fromEye&&surface;
}
}
`}const Bg=48,Xs=`
struct ShadowCatcherAccumulation{

mask:vec4f,
background:vec4f,

moments:vec4f,
}
`,Lg=`
const ig:array<vec4f,128> =array<vec4f,128>(
vec4f(-0.971247852,-0.202764958,0.999698818,0.0245412290),
vec4f(-0.808660269,0.547487736,0.997290432,0.0735645667),
vec4f(-0.942509234,0.187289074,0.992479563,0.122410677),
vec4f(-0.763038993,-0.558020830,0.985277653,0.170961902),
vec4f(-0.929654300,-0.00785388052,0.975702107,0.219101235),
vec4f(-0.656618595,0.740912974,0.963776052,0.266712785),
vec4f(-0.817265987,0.373183846,0.949528158,0.313681751),
vec4f(-0.793490529,-0.386950523,0.932992816,0.359895051),
vec4f(-0.860713601,-0.105764769,0.914209723,0.405241340),
vec4f(-0.604139447,0.619064212,0.893224299,0.449611336),
vec4f(-0.787263036,0.281084418,0.870086968,0.492898226),
vec4f(-0.673318744,-0.468566477,0.844853580,0.534997642),
vec4f(-0.799623907,0.0901312605,0.817584813,0.575808227),
vec4f(-0.570307195,-0.676738262,0.788346410,0.615231633),
vec4f(-0.627450705,0.452229142,0.757208824,0.653172851),
vec4f(-0.698281944,-0.294418186,0.724247098,0.689540565),
vec4f(-0.726036906,-0.153989345,0.689540505,0.724247098),
vec4f(-0.523753047,0.608020604,0.653172791,0.757208884),
vec4f(-0.671607554,0.233185455,0.615231574,0.788346410),
vec4f(-0.491990626,-0.494420350,0.575808167,0.817584813),
vec4f(-0.678437173,0.0412081257,0.534997642,0.844853580),
vec4f(-0.495611340,-0.807542920,0.492898196,0.870086968),
vec4f(-0.508582473,0.402262419,0.449611306,0.893224299),
vec4f(-0.537693322,-0.333672792,0.405241281,0.914209783),
vec4f(-0.614562631,-0.0568606183,0.359894961,0.932992816),
vec4f(-0.452296555,0.809743226,0.313681662,0.949528217),
vec4f(-0.492342144,0.317682207,0.266712755,0.963776052),
vec4f(-0.403601944,-0.406031638,0.219101220,0.975702107),
vec4f(-0.537260950,0.137945175,0.170961857,0.985277653),
vec4f(-0.404928178,-0.715918541,0.122410625,0.992479563),
vec4f(-0.386338592,0.556550741,0.0735644922,0.997290432),
vec4f(-0.445942074,-0.242918074,0.0245411359,0.999698818),
vec4f(-0.459759980,-0.175696611,-0.0245412234,0.999698818),
vec4f(-0.359771132,0.682195961,-0.0735645741,0.997290432),
vec4f(-0.412575692,0.205535084,-0.122410707,0.992479503),
vec4f(-0.336475104,-0.646421731,-0.170961946,0.985277653),
vec4f(-0.429363400,0.0166855231,-0.219101310,0.975702107),
vec4f(-0.319253087,-0.925218344,-0.266712844,0.963776052),
vec4f(-0.294470191,0.430103362,-0.313681722,0.949528158),
vec4f(-0.281283021,-0.387403429,-0.359895051,0.932992816),
vec4f(-0.358183086,-0.0808178857,-0.405241340,0.914209723),
vec4f(-0.271769434,0.854052365,-0.449611366,0.893224299),
vec4f(-0.244775921,0.311606824,-0.492898166,0.870087028),
vec4f(-0.244355842,-0.552090824,-0.534997702,0.844853520),
vec4f(-0.283291280,0.112162955,-0.575808167,0.817584813),
vec4f(-0.224362880,-0.823741674,-0.615231693,0.788346350),
vec4f(-0.210826442,0.610893846,-0.653172851,0.757208824),
vec4f(-0.191608176,-0.297364026,-0.689540684,0.724246979),
vec4f(-0.207833603,-0.124338157,-0.724247158,0.689540505),
vec4f(-0.176593989,0.814833522,-0.757208824,0.653172851),
vec4f(-0.158949688,0.293469012,-0.788346469,0.615231514),
vec4f(-0.152046368,-0.648668587,-0.817584813,0.575808167),
vec4f(-0.167782038,0.0643178672,-0.844853640,0.534997463),
vec4f(-0.128430068,-0.907204390,-0.870087028,0.492898136),
vec4f(-0.115809105,0.572147131,-0.893224299,0.449611366),
vec4f(-0.103222348,-0.403248310,-0.914209783,0.405241221),
vec4f(-0.112737618,-0.0319865458,-0.932992816,0.359895051),
vec4f(-0.0796749964,0.955433667,-0.949528217,0.313681602),
vec4f(-0.0672519580,0.453793734,-0.963776052,0.266712725),
vec4f(-0.0551275201,-0.538435221,-0.975702167,0.219101071),
vec4f(-0.0426490456,0.204346836,-0.985277653,0.170961812),
vec4f(-0.0306719355,-0.790655255,-0.992479503,0.122410700),
vec4f(-0.0184057076,0.708510995,-0.997290492,0.0735644475),
vec4f(-0.00613544276,-0.291185349,-0.999698818,0.0245412104),
vec4f(0.00613530306,-0.244297966,-0.999698818,-0.0245413855),
vec4f(0.0184059385,0.755400777,-0.997290432,-0.0735646188),
vec4f(0.0306059923,0.253786176,-0.992479503,-0.122410871),
vec4f(0.0429276451,-0.743136168,-0.985277653,-0.170961991),
vec4f(0.0701737553,0.00441496586,-0.975702107,-0.219101235),
vec4f(0.0674433559,-0.992085159,-0.963776052,-0.266712904),
vec4f(0.0794365108,0.499346048,-0.949528158,-0.313681781),
vec4f(0.0915081054,-0.485832185,-0.932992756,-0.359895200),
vec4f(0.101071075,-0.0861614645,-0.914209723,-0.405241400),
vec4f(0.116242222,0.872919321,-0.893224180,-0.449611515),
vec4f(0.126407236,0.359021723,-0.870086908,-0.492898285),
vec4f(0.139908314,-0.603366435,-0.844853580,-0.534997642),
vec4f(0.168981716,0.0979395211,-0.817584693,-0.575808346),
vec4f(0.164669126,-0.853637457,-0.788346410,-0.615231633),
vec4f(0.175589874,0.605686426,-0.757208705,-0.653172970),
vec4f(0.181917489,-0.321471483,-0.724247038,-0.689540625),
vec4f(0.219242185,-0.135647133,-0.689540565,-0.724247098),
vec4f(0.212299466,0.790099680,-0.653172910,-0.757208765),
vec4f(0.208243251,0.240495890,-0.615231574,-0.788346469),
vec4f(0.234419063,-0.640313387,-0.575808048,-0.817584932),
vec4f(0.315854102,0.0532567836,-0.534997344,-0.844853759),
vec4f(0.260333687,-0.894772291,-0.492898196,-0.870086968),
vec4f(0.265374005,0.502337217,-0.449611217,-0.893224359),
vec4f(0.267429054,-0.339113116,-0.405241072,-0.914209843),
vec4f(0.380209267,-0.0445682108,-0.359895110,-0.932992756),
vec4f(0.307221651,0.891683638,-0.313681692,-0.949528217),
vec4f(0.296788067,0.329054117,-0.266712576,-0.963776112),
vec4f(0.317195147,-0.457708418,-0.219100907,-0.975702226),
vec4f(0.419729054,0.148764044,-0.170961887,-0.985277653),
vec4f(0.349995196,-0.727014899,-0.122410536,-0.992479563),
vec4f(0.356363803,0.594497383,-0.0735642835,-0.997290492),
vec4f(0.434345096,-0.231501341,-0.0245412868,-0.999698818),
vec4f(0.480473697,-0.164373189,0.0245413091,-0.999698818),
vec4f(0.392657876,0.681903303,0.0735647827,-0.997290432),
vec4f(0.492657542,0.218807966,0.122411035,-0.992479503),
vec4f(0.409054011,-0.584142148,0.170961916,-0.985277653),
vec4f(0.569577277,0.0289491210,0.219101399,-0.975702107),
vec4f(0.442882210,-0.855257273,0.266713053,-0.963775992),
vec4f(0.459734946,0.387970626,0.313681692,-0.949528217),
vec4f(0.513070345,-0.343044043,0.359895140,-0.932992756),
vec4f(0.629031241,-0.0690753013,0.405241549,-0.914209664),
vec4f(0.483215511,0.773316741,0.449611664,-0.893224120),
vec4f(0.586818159,0.310843110,0.492898226,-0.870086968),
vec4f(0.528679490,-0.427168757,0.534997761,-0.844853461),
vec4f(0.683721542,0.126429096,0.575808465,-0.817584634),
vec4f(0.517971814,-0.658907175,0.615231574,-0.788346410),
vec4f(0.548397303,0.476606160,0.653172910,-0.757208765),
vec4f(0.695181608,-0.259932309,0.689540744,-0.724246919),
vec4f(0.748597383,-0.117820688,0.724247038,-0.689540625),
vec4f(0.556980729,0.641256869,0.757208884,-0.653172791),
vec4f(0.741829991,0.268901259,0.788346529,-0.615231454),
vec4f(0.647817433,-0.477341115,0.817584991,-0.575807929),
vec4f(0.816602290,0.0779312477,0.844853580,-0.534997642),
vec4f(0.599919200,-0.671730816,0.870087087,-0.492898077),
vec4f(0.724726558,0.447135508,0.893224418,-0.449611068),
vec4f(0.810727239,-0.307791352,0.914209723,-0.405241370),
vec4f(0.882583082,-0.0201240778,0.932992816,-0.359894961),
vec4f(0.645550549,0.729843259,0.949528277,-0.313681543),
vec4f(0.839177251,0.362342149,0.963776171,-0.266712397),
vec4f(0.839526892,-0.399391353,0.975702107,-0.219101220),
vec4f(0.928934336,0.175204813,0.985277653,-0.170961723),
vec4f(0.774228692,-0.569184363,0.992479563,-0.122410372),
vec4f(0.815476179,0.537282884,0.997290432,-0.0735645965),
vec4f(0.968665719,-0.214761987,0.999698818,-0.0245411228)
);
`,Og=Lg+`
struct qL{
diffuse:vec3f,
specular:vec3f,
}
fn iM(prepared:OpenPbrPreparedBsdf,uw:bool,mL:bool)->qL{
var result=qL();
let view=prepared.viewLocal;
if(view.z<=1e-6){return result;}
let material=prepared.material;
let alpha=vec2f(material.alphaX,material.alphaY);
let ow=aE(view,alpha);
let kB=prepared.weights[OPENPBR_LOBE_DIFFUSE];
let gI=prepared.weights[OPENPBR_LOBE_METAL];
let specularWeight=prepared.weights[OPENPBR_LOBE_SPECULAR];
var er=1.0;
if(mL&&prepared.dielectricMsProbability>0.0){
er=max(bd(prepared.refractionEtaTOverEtaI,prepared.specularAlpha),1e-12);
}
let cm=normalize(vec3f(alpha,1.0)*view);
let us=min(cm.z,1.0);
let lI=1.0+us;
let count=256u*min(rtUniform.loopUnrollGuard,4u)/4u;
for(var i=0u;i<count;i++){
let pair=i/2u;
let u=vec2f((f32(pair)+0.5)/f32(count/2u),
fract(f32(reverseBits(pair))*2.3283064365386963e-10+0.37));
let proposal=ig[pair];

let iR=prepared.specularAlpha<0.001||count!=256u;
var light=vec3f(proposal.xy,sqrt(max(0.0,1.0-dot(proposal.xy,proposal.xy))));
if(iR){light=aO(u);}
if((i&1u)!=0u){
let mi=(1.0-u.y)*lI;
let dN=sqrt(max(0.0,(mi+(1.0-us))*(u.y*lI)));
var half=normalize(vec3f(alpha,1.0)*vec3f(cm.xy+dN*proposal.zw,mi));
if(iR){half=aC(view,alpha,u);}
light=reflect(-view,half);
}

if(light.z<=0.0){continue;}
let half=normalize(view+light);
let specularPdf=ow*sampling_ggx_ndf(half,alpha)/(4.0*view.z);
let pdf=0.5*(light.z*INVPI+specularPdf);

let aA=openpbr_to_local(prepared.basis,openpbr_to_world(prepared.basis,light));
if(aA.z<=0.0){continue;}
let scale=abs(aA.z)/(pdf*f32(count));
if(uw&&kB>0.0){
let compensation=prepared.diffuseSpecularEnergyCompensation*av(
prepared.specularEtaTOverEtaI,prepared.specularAlpha,abs(aA.z));
var unusedPdf=0.0;
result.diffuse+=kB*bE(material,prepared.diffuseColor,
view,aA,compensation,&unusedPdf)*scale;
}
if(mL){
let evaluatedHalf=normalize(view+aA);
let viewHalf=abs(dot(view,evaluatedHalf));
var fresnel=vec3f(0.0);
if(specularWeight>0.0){
var dielectric=vec3f(af(viewHalf,material.relativeIor));
if(material.thinWalled){dielectric=au(dielectric,material.transmissionWeight);}
fresnel+=specularWeight*material.specularColor*dielectric;
}
if(gI>0.0){
fresnel+=gI*material.specularWeight*openpbr_metal_fresnel(viewHalf,
material.baseWeight*material.baseColor,material.specularColor);
}
let vF=sampling_ggx_ndf(evaluatedHalf,alpha)*ow
*aE(aA,alpha)/(4.0*max(aA.z*view.z,1e-8));
var reflection=fresnel*vF;
if(gI>0.0&&prepared.metalMsFactor>0.0){
let factor=min(prepared.metalMsFactor*aT(prepared.specularAlpha,aA.z),1.0/max(aA.z,1e-8));
reflection+=gI*prepared.metalMsScale*factor*INVPI;
}
if(prepared.dielectricMsProbability>0.0){
let sa=prepared.dielectricMsViewLoss*aZ(
prepared.refractionEtaTOverEtaI,prepared.specularAlpha,abs(aA.z))/er;
let factor=min(sa*prepared.dielectricMsReflectionRatio,1.0/abs(aA.z));
reflection+=prepared.dielectricMsReflectionScale*factor*INVPI;
}
result.specular+=reflection*scale;
}
}
return result;
}
fn Cc(prepared:OpenPbrPreparedBsdf)->qL{
return iM(prepared,true,true);
}
`;function Dg(i){return`
fn yk(point:vec3f,normal:vec3f,endpoint:vec3f)->vec3f{
return endpoint-2.0*dot(endpoint-point,normal)*normal;
}

fn xB(transform:mat4x4f,normal:vec3f)->vec3f{
let a=transform[0].xyz;let b=transform[1].xyz;let c=transform[2].xyz;
return normalize(mat3x3f(cross(b,c),cross(c,a),cross(a,b))*normal/dot(a,cross(b,c)));
}

fn om(rq:vec4f,size:vec2u)->vec2f{
return rq.xy/rq.w*vec2f(size)*vec2f(0.5,-0.5);
}

fn yn(
pixel:vec2u,size:vec2u,ray:Ray,si:SurfaceInteraction,
material:OpenPbrResolvedMaterial,rm:u32
)->AovCenter{
var record=AovCenter(vec4u(0u),vec4f(1e20));
let coat=clamp(material.coatWeight*(1.0-material.coatRoughness),0.0,1.0);
let roughness=clamp(mix(material.specularRoughness,material.coatRoughness,coat),0.0,1.0);
var n=si.normal;
${i?"  if(material.coatNormalEnabled){n=normalize(mix(n,eZ(si.coatNormal,si.faceNormal,-ray.d),coat));}":""}
let face=faceForward(si.faceNormal,ray.d,si.faceNormal);
if(dot(n,-ray.d)<=0.0){n=face;}
let cosine=max(dot(n,-ray.d),0.0);
record.identity.w=pack2x16float(vec2f(roughness,cosine));
if(material.materialType!=STANDARD||material.alpha<0.999||cosine==0.0){
record.identity.w=pack2x16float(vec2f(1.0,0.0));
return record;
}

let direction=reflect(ray.d,n);
if(dot(direction,face)<=0.0){return record;}
var bounce:Ray;
initRay(&bounce,offsetSurfaceRay(si.position,face,direction,ray.o),direction);
var hit:SurfaceInteraction;var wJ:OpenPbrResolvedMaterial;
let zV=jl(bounce,&hit,&wJ);
var endpoint=vec4f(direction,0.0);
var qY=endpoint;
var uV=-1.0;
var qR=true;
if(zV){
let offset=52u+u32(hit.instanceIndex)*24u;
uV=distance(si.position,hit.position);
record.identity=vec4u(aovScene[offset],aovScene[offset+1u],0u,record.identity.w);
endpoint=vec4f(hit.position,1.0);
qR=aovScene[offset+2u]!=0u&&aovScene[offset+3u]==0u;
if(qR){qY=ht(offset+4u)*endpoint;}
}else{
record.identity=vec4u(vec2u(0xffffffffu),0u,record.identity.w);
}
record.identity.z=bitcast<u32>(uV);

if(aovScene[rm+2u]==0u||aovScene[rm+3u]!=0u||!qR){
return record;
}
let transform=ht(rm+4u);
let va=(transform*vec4f(si.position,1.0)).xyz;
let ud=xB(transform,n);
let vp=ht(0u);
let image=select(reflect(qY.xyz,ud),
yk(va,ud,qY.xyz),zV);
let previous=vp*vec4f(image,endpoint.w);
let surface=vp*vec4f(va,1.0);
if(!(previous.w>1e-6&&surface.w>1e-6)){return record;}

let center=(vec2f(pixel)+0.5-0.5*vec2f(size))*vec2f(1.0,-1.0);
let projected=om(previous,size);
let mq=projected-center;
if(!all(abs(mq)<vec2f(size))){return record;}
record.motion=vec4f(mq,om(surface,size)-center);
return record;
}
`}function Ks(i={},e=!1,t=!1){return`
override AOV_REFLECTANCE:bool=true;
override AOV_PRIMARY:bool=false;
struct AovAccumulation{
depthRoughness:vec4f,
position:vec4f,
diffuse:vec4f,
specular:vec4f,
}
struct AovCenter{identity:vec4u,motion:vec4f,}
@group(3)@binding(5)var<storage,read_write>aovAccum:array<AovAccumulation>;
@group(3)@binding(6)var<storage,read_write>aovCenter:array<AovCenter>;
@group(3)@binding(7)var<storage,read>aovScene:array<u32>;
@group(3)@binding(9)var<storage,read>aovPrevious:array<AovCenter>;
@group(3)@binding(8)var<uniform>aovParameters:vec4u;

fn ht(offset:u32)->mat4x4f{
return mat4x4f(bitcast<vec4f>(vec4u(aovScene[offset],aovScene[offset+1u],aovScene[offset+2u],aovScene[offset+3u])),
bitcast<vec4f>(vec4u(aovScene[offset+4u],aovScene[offset+5u],aovScene[offset+6u],aovScene[offset+7u])),
bitcast<vec4f>(vec4u(aovScene[offset+8u],aovScene[offset+9u],aovScene[offset+10u],aovScene[offset+11u])),
bitcast<vec4f>(vec4u(aovScene[offset+12u],aovScene[offset+13u],aovScene[offset+14u],aovScene[offset+15u])));
}
fn fK(offset:u32)->vec3f{return bitcast<vec3f>(vec3u(aovScene[offset],aovScene[offset+1u],aovScene[offset+2u]));}
fn dR(offset:u32,vertex:u32)->vec3f{
let word=offset+vertex*3u;
return bitcast<vec3f>(vec3u(aovScene[word],aovScene[word+1u],aovScene[word+2u]));
}

fn cq(world:vec3f,transform:mat4x4f,size:vec2f)->vec4f{
let fY=transform*vec4f(world,1.0);
let rq=ht(0u)*fY;
let w=1.0/rq.w;
return vec4f((rq.xy*w*0.5+0.5)*size,w,dot(fY.xyz-fK(44u),fK(48u))*w);
}

fn eQ(world:vec3f,normal:vec3f,transform:mat4x4f,size:vec2f,scale:f32,origin:vec4f)->f32{
let helper=select(vec3f(1.0,0.0,0.0),vec3f(0.0,1.0,0.0),abs(normal.x)>0.9);
let t1=normalize(cross(normal,helper));
let t2=cross(normal,t1);
let a=cq(world+t1*scale,transform,size)-origin;
let b=cq(world+t2*scale,transform,size)-origin;
let det=a.x*b.y-a.y*b.x;
if(abs(det)<1e-6){return-1.0;}
let d=floor(origin.xy)+0.5-origin.xy;
let s=(d.x*b.y-d.y*b.x)/det;
let t=(a.x*d.y-a.y*d.x)/det;
let reciprocal=origin.zw+s*a.zw+t*b.zw;
if(reciprocal.x<=0.0){return-1.0;}
return reciprocal.y/reciprocal.x;
}
fn jl(DQ:Ray,si:ptr<function,SurfaceInteraction>,material:ptr<function,OpenPbrResolvedMaterial>)->bool{
var ray=DQ;
(*si).triangleIndex=-1;
for(var layer=0;layer<32;layer++){
intersectScene(ray,si,0,false,false,layer==0);
if(!(*si).hit){return false;}
${si("material","(*si)",i)}
if((*material).materialType!=SHADOW_CATCHER&&(*material).alpha>=0.5){return true;}
ray.o=aq((*si).position,ray.d,ray.o);
}
return false;
}
${e?`
fn aovDielectricGloss(ray:Ray,si:SurfaceInteraction,material:OpenPbrResolvedMaterial)->f32{
if(material.materialType!=STANDARD||material.baseMetalness>0.10||
material.transmissionWeight>0.||material.subsurfaceWeight>0.||
material.alpha<1.){return 1.;}
if(material.specularRoughness>=.2&&(material.coatWeight<=.005||material.coatRoughness>=.2)){return 1.;}
let cosine=clamp(abs(dot(ray.d,si.normal)),0.,1.);
let Cx=pow(1.-cosine,5.);
let base=material.specularWeight*mix(bL(material.specularIor),1.,Cx);
let coat=material.coatWeight*mix(bL(material.coatIor),1.,Cx);
let Eo=coat>.005&&(base<=.005||material.coatRoughness<material.specularRoughness);
let values=vec2u(round(255.*clamp(select(vec2f(material.specularRoughness,base),
vec2f(material.coatRoughness,coat),Eo),vec2f(0.),vec2f(1.))));
return f32(1u+values.x+(values.y<<8u));
}
`:""}@compute@workgroup_size(8,8)
fn aovTrace(@builtin(global_invocation_id)id:vec3u){
let size=aovParameters.xy;
if(any(id.xy>=size)){return;}
let index=id.x+id.y*size.x;
let sample=aovParameters.z;
if(sample==0u){aovAccum[index]=AovAccumulation();}
aK=id.xy;aw=sample+rtUniform.sampleSequenceOffset;
samplingBounce=0u;hashedCounter=0u;
gc(id.xy,i32(aw^cM(rtUniform.sequenceSeed)));
let uv=(vec2f(id.xy)+sample2D(CAMERA_PIXEL))/vec2f(size);
var ray=dj(uv);
if(cameraUniform.apertureRadius>0.0){
let eye=cameraUniform.viewInv[3].xyz;
let forward=-normalize(cameraUniform.viewInv[2].xyz);
let lc=eye+ray.d*(cameraUniform.focusDistance/dot(ray.d,forward));
let lens=cameraUniform.apertureRadius*my(sample2D(CAMERA_LENS));
let origin=(cameraUniform.viewInv*vec4f(lens,0.0,1.0)).xyz;
initRay(&ray,origin,normalize(lc-origin));
}
var si:SurfaceInteraction;var material:OpenPbrResolvedMaterial;
if(!jl(ray,&si,&material)){return;}
let depth=max(dot(si.position-cameraUniform.viewInv[3].xyz,-normalize(cameraUniform.viewInv[2].xyz)),0.0);
let unsupported=(material.materialType!=STANDARD)|(material.alpha<1.0)|
(material.coatWeight>0.0)|(material.fuzzWeight>0.0)|
(material.specularAnisotropy>0.0)|(material.subsurfaceWeight>0.0)|
(dot(material.mediumScattering,material.mediumScattering)>0.0)|
(material.bevel>0.0)|(material.thinFilmWeight>0.0)|
(material.transmissionDispersionScale>0.0);
aovAccum[index].depthRoughness+=vec4f(depth,material.specularRoughness,material.baseMetalness,select(0.0,1.0,unsupported));
if(AOV_REFLECTANCE&&(aovParameters.w&24u)!=0u&&!unsupported){
var normal=si.normal;var face=si.faceNormal;
var cosine=-dot(normal,ray.d);var fR=-dot(face,ray.d);
if(material.thinWalled&&(material.transmissionWeight>0.0||material.subsurfaceWeight>0.0)){
if(cosine<0.0){normal=-normal;cosine=-cosine;}
if(fR<0.0){face=-face;fR=-fR;}
}
if(fR>=0.0&&cosine<0.0){normal=face;cosine=fR;}
normal=select(-normal,normal,cosine>=0.0);
material.inside=(cosine<=0.0)&&!material.thinWalled;
material.relativeIor=select(material.specularIor,1.0/material.specularIor,cosine>0.0);
let prepared=cf(si.tangent,material,-ray.d,normal);
let reflectance=iM(prepared,(aovParameters.w&8u)!=0u,(aovParameters.w&16u)!=0u);
aovAccum[index].diffuse+=vec4f(reflectance.diffuse,1.0);
aovAccum[index].specular+=vec4f(reflectance.specular,1.0);
}
aovAccum[index].position+=vec4f(si.position,1.0);
}
${e?Dg(t):""}@compute@workgroup_size(8,8)
fn aovTraceCenter(@builtin(global_invocation_id)id:vec3u){
let size=aovParameters.xy;
if(any(id.xy>=size)){return;}
let index=id.x+id.y*size.x;
aovCenter[index]=AovCenter(vec4u(0xffffffffu),vec4f(0.0));

let sE=index+size.x*size.y;
if(AOV_PRIMARY){aovCenter[sE]=AovCenter(vec4u(0u),vec4f(0.0));}
${e?`  let th=sE+select(0u,size.x*size.y,AOV_PRIMARY);
aovCenter[th]=AovCenter(vec4u(0u),vec4f(1e20));
`:""}  let uv=(vec2f(id.xy)+0.5)/vec2f(size);
let ray=dj(uv);
var si:SurfaceInteraction;var material:OpenPbrResolvedMaterial;
if(!jl(ray,&si,&material)){return;}
if(AOV_PRIMARY){
let depth=max(dot(si.position-cameraUniform.viewInv[3].xyz,-normalize(cameraUniform.viewInv[2].xyz)),0.0);
aovCenter[sE]=AovCenter(bitcast<vec4u>(vec4f(si.normal,depth)),vec4f(si.position, ${e?"aovDielectricGloss(ray, si, material)":"1.0"}));
}
let offset=52u+u32(si.instanceIndex)*24u;
${e?`  aovCenter[th]=yn(id.xy,size,ray,si,material,offset);
`:""}  let materialOffset=aovScene[16u];
let primitiveOffset=aovScene[17u];
aovCenter[index].identity=vec4u(aovScene[offset],aovScene[offset+1u],
aovScene[materialOffset+u32(si.materialIndex)],aovScene[primitiveOffset+u32(si.triangleIndex)]);

aovCenter[index].motion.z=dot(si.position-fK(36u),fK(40u));
if(aovScene[offset+2u]==0u){return;}
var transform=ht(offset+4u);var df=transform;
var fY=transform*vec4f(si.position,1.0);var fl=si.position;var wy=si.faceNormal;
if(aovScene[offset+3u]!=0u){
let record=bvhBuffer[u32(si.triangleIndex)];
let indices=bitcast<vec3u>(record.xyz);
let p0=dR(aovScene[offset+3u],indices.x);
let p1=dR(aovScene[offset+3u],indices.y);
let p2=dR(aovScene[offset+3u],indices.z);
let bary=vec3f(si.barycentrics,1.0-si.barycentrics.x-si.barycentrics.y);
let zh=(transform*vec4f(p0,1.0)).xyz;let Bm=(transform*vec4f(p1,1.0)).xyz;let Bn=(transform*vec4f(p2,1.0)).xyz;
fY=vec4f(zh*bary.x+Bm*bary.y+Bn*bary.z,1.0);
fl=fY.xyz;
wy=normalize(cross(Bm-zh,Bn-zh));
df=mat4x4f(vec4f(1,0,0,0),vec4f(0,1,0,0),vec4f(0,0,1,0),vec4f(0,0,0,1));
}
let sz=ht(0u)*fY;
if(sz.w<=0.0){return;}
let zg=sz.xyz/sz.w;
let jD=(zg.xy*0.5+0.5)*vec2f(size);
if(any(jD<vec2f(0.0))||any(jD>=vec2f(size))||abs(zg.z)>1.0){return;}
let previous=aovPrevious[u32(jD.x)+u32(jD.y)*size.x];
if(any(previous.identity.xy!=aovCenter[index].identity.xy)){return;}
let origin=cq(fl,df,vec2f(size));
let lk=eQ(fl,wy,df,vec2f(size),
max(aovCenter[index].motion.z,1e-3)*1e-2,origin);
if(lk<=0.0||abs(previous.motion.z-lk)>max(1e-4,lk*1e-3)){return;}
let motion=(jD-(vec2f(id.xy)+0.5))*vec2f(1.0,-1.0);
let previousDepth=dot(fY.xyz-fK(44u),fK(48u));
aovCenter[index].motion=vec4f(motion,aovCenter[index].motion.z,previousDepth);
}
`}Ks();function Vu(i={},e=!1,t=!1){return Cu+`
override AOV_DISPLAY: bool = false;
`+Ks(i,e,t).replace("var<storage,read_write>aovAccum:array<AovAccumulation>;","var<storage,read_write>aovAccum:array<u32>;").replace("fn ht(",`fn Ea(index:u32)->AovAccumulation{
if(AOV_COMPACT){
let o=index*6u;
return AovAccumulation(vec4f(bitcast<f32>(aovAccum[o]),0,0,0),vec4f(0,0,0,bitcast<f32>(aovAccum[o+1u])),
uC(vec2u(aovAccum[o+2u],aovAccum[o+3u])),uC(vec2u(aovAccum[o+4u],aovAccum[o+5u])));
}
let o=index*16u;
return AovAccumulation(bitcast<vec4f>(vec4u(aovAccum[o],aovAccum[o+1u],aovAccum[o+2u],aovAccum[o+3u])),
bitcast<vec4f>(vec4u(aovAccum[o+4u],aovAccum[o+5u],aovAccum[o+6u],aovAccum[o+7u])),
bitcast<vec4f>(vec4u(aovAccum[o+8u],aovAccum[o+9u],aovAccum[o+10u],aovAccum[o+11u])),
bitcast<vec4f>(vec4u(aovAccum[o+12u],aovAccum[o+13u],aovAccum[o+14u],aovAccum[o+15u])));
}
fn AQ(index:u32,pixel:AovAccumulation){
if(AOV_COMPACT){
let o=index*6u;let d=Cv(pixel.diffuse);let s=Cv(pixel.specular);
aovAccum[o]=bitcast<u32>(pixel.depthRoughness.x);aovAccum[o+1u]=bitcast<u32>(pixel.position.w);
aovAccum[o+2u]=d.x;aovAccum[o+3u]=d.y;aovAccum[o+4u]=s.x;aovAccum[o+5u]=s.y;
}else{
let lanes=array<vec4f,4>(pixel.depthRoughness,pixel.position,pixel.diffuse,pixel.specular);
for(var lane=0u;lane<4u;lane++){for(var channel=0u;channel<4u;channel++){aovAccum[index*16u+lane*4u+channel]=bitcast<u32>(lanes[lane][channel]);}}
}
}
fn ht(`).replace("if(sample==0u){aovAccum[index]=AovAccumulation();}","var pixel=AovAccumulation();if(sample>0u){pixel=Ea(index);}").replace("if(!jl(ray,&si,&material)){return;}","if(!jl(ray,&si,&material)){AQ(index,pixel);return;}").split("aovAccum[index].").join("pixel.").replace("pixel.position+=vec4f(si.position,1.0);","pixel.position+=vec4f(si.position,1.0);AQ(index,pixel);").replace("(material.transmissionDispersionScale>0.0);","(material.transmissionDispersionScale>0.0)|(AOV_DISPLAY&&material.transmissionWeight>0.0);").replace("if(AOV_REFLECTANCE&&(aovParameters.w&24u)!=0u&&!unsupported){",`let wY=select((aovParameters.w>>7u)&3u,(aovParameters.w>>3u)&3u,AOV_DISPLAY);
if(wY!=0u){
let blocked=(material.materialType!=STANDARD)|(material.alpha<1.0)|(material.transmissionWeight>0.0)|
(dot(material.mediumScattering,material.mediumScattering)>0.0);
if(!blocked){
let metal=clamp(material.baseMetalness,0.0,1.0);
let base=material.baseWeight*material.baseColor;
let layer=mix(vec3f(1.0),material.coatColor,clamp(material.coatWeight,0.0,1.0));
let f=(material.specularIor-1.0)/(material.specularIor+1.0);
if((wY&1u)!=0u){pixel.diffuse+=vec4f(layer*base*(1.0-metal),1.0);}
if((wY&2u)!=0u){pixel.specular+=vec4f(layer*(metal*base+(1.0-metal)*material.specularWeight*material.specularColor*f*f),1.0);}
}
}
if(!AOV_DISPLAY&&AOV_REFLECTANCE&&(aovParameters.w&24u)!=0u&&!unsupported){`).replace("pixel.diffuse+=vec4f(reflectance.diffuse,1.0);","if((aovParameters.w&8u)!=0u){pixel.diffuse+=vec4f(reflectance.diffuse,1.0);}").replace("pixel.specular+=vec4f(reflectance.specular,1.0);","if((aovParameters.w&16u)!=0u){pixel.specular+=vec4f(reflectance.specular,1.0);}")}Vu();function qu(i={}){return`
@group(3)@binding(4)var<uniform>depthArea:vec4f;

@compute@workgroup_size(${ca}, ${ca})
fn depthQuery(@builtin(global_invocation_id)id:vec3u){
let index=id.x+id.y* ${ca}u;
let picking=depthArea.z<0.0;
if(picking&&index!=0u){return;}
let offset=vec2f(id.xy)/ ${ca-1}.0*2.0-1.0;
let uv=select(depthArea.xy+depthArea.zw*offset*vec2f(1.0,-1.0),depthArea.xy,picking);
outColor[index]=vec4f(0.0);
if(any(uv<vec2f(0.0))||any(uv>vec2f(1.0))){return;}
var ray=dj(uv);
let eye=cameraUniform.viewInv[3].xyz;
let forward=-normalize(cameraUniform.viewInv[2].xyz);
var si:SurfaceInteraction;
si.triangleIndex=-1;

for(var layer=0;layer<32;layer++){
intersectScene(ray,&si,0,false,false,true);
if(!si.hit){return;}
var material:OpenPbrResolvedMaterial;
${si("&material","si",i)}
if(material.materialType!=SHADOW_CATCHER&&material.alpha>0.0){
if(picking){
let instance=u32(si.instanceIndex)+1u;
let materialIndex=u32(si.materialIndex)+1u;
outColor[index]=vec4f(f32(instance&65535u),f32(instance>>16u),
f32(materialIndex&65535u),f32(materialIndex>>16u));
}else{
outColor[index]=vec4f(max(dot(si.position-eye,forward),0.0),0.0,0.0,0.0);
}
return;
}
ray.o=aq(si.position,ray.d,ray.o);
}
}
`}qu();const Ug=`
const PI=3.14159265359;
const TWOPI=6.28318530718;
const INVPI=0.31830988618;
const INVPI2=0.10132118364;
const EPS=0.0005;
const INV4PI=0.07957747154594766;
const INF=1.0e+38;
const ROUGHNESS_MIN=0.001;

fn rayRoundoff(position:vec3f,distance:f32)->f32{
let p=abs(position);
return max(max(p.x,max(p.y,p.z)),abs(distance))*4.7683716e-7;
}

fn surfaceRayRoundoff(position:vec3f,aL:vec3f)->f32{
return rayRoundoff(max(abs(position),abs(aL)),0.0);
}

fn offsetSurfaceRay(position:vec3f,geometricNormal:vec3f,direction:vec3f,aL:vec3f)->vec3f{
let normal=select(-geometricNormal,geometricNormal,dot(geometricNormal,direction)>=0.0);
return position+normal*surfaceRayRoundoff(position,aL);
}

fn aq(position:vec3f,direction:vec3f,aL:vec3f)->vec3f{
let step=surfaceRayRoundoff(position,aL);
let near=distance(aL,position)<=2.0*step;
return position+select(-step,step,near)*direction;
}

`;function zg(i,e){return i?`
fn wx(a:i32,b:i32,maximum:f32)->vec3f{
if(a==-i32(maximum)-1&&b==-i32(maximum)-1){return vec3f(0.0);}
var v=vec3f(f32(a)/maximum,f32(b)/maximum,0.0);
v.z=1.0-abs(v.x)-abs(v.y);
if(v.z<0.0){v=vec3f((vec2f(1.0)-abs(v.yx))*select(vec2f(-1.0),vec2f(1.0),v.xy>=vec2f(0.0)),v.z);}
return normalize(v);
}
fn vertexPosition(i:i32)->vec3f{
let o=i*ATTR_STRIDE+POSITION_OFF;
return bitcast<vec3f>(vec3u(attrBuffers[o],attrBuffers[o+1],attrBuffers[o+2]));
}
fn vertexNormal(i:i32)->vec3f{
let o=i*ATTR_STRIDE+NORMAL_OFF;
if(NORMAL_FLOAT){return bitcast<vec3f>(vec3u(attrBuffers[o],attrBuffers[o+1],attrBuffers[o+2]));}
let w=attrBuffers[o];
return wx(i32(w<<16u)>>16,i32(w)>>16,32767.0);
}
fn vertexUv(i:i32)->vec2f{
if(!HAS_VERTEX_UV){return vec2f(0.0);}
let o=i*ATTR_STRIDE+UV_OFF;
return bitcast<vec2f>(vec2u(attrBuffers[o],attrBuffers[o+1]));
}
fn vertexUv1(i:i32)->vec2f{
if(!HAS_VERTEX_UV){return vec2f(0.0);}
let o=i*ATTR_STRIDE+UV1_OFF;
return bitcast<vec2f>(vec2u(attrBuffers[o],attrBuffers[o+1]));
}
fn vertexColor(i:i32)->vec3f{
if(!USE_VERTEX_COLOR){return vec3f(1.0);}
let o=i*ATTR_STRIDE+COLOR_OFF;
if(COLOR_FLOAT){return bitcast<vec3f>(vec3u(attrBuffers[o],attrBuffers[o+1],attrBuffers[o+2]));}
return unpack4x8unorm(attrBuffers[o]).xyz;
}
fn hk(i:i32)->vec4f{
if(!HAS_VERTEX_TANGENT){return vec4f(0.0);}
let w=attrBuffers[i*ATTR_STRIDE+TANGENT_OFF];
let direction=wx(i32(w<<17u)>>17,i32(w<<2u)>>17,16383.0);
let Fn=array<f32,4>(0.0,1.0,-1.0,2.0);
return vec4f(direction,Fn[w>>30u]);
}
fn rO(fallback:i32,record:i32)->i32{
if(!HAS_TRIANGLE_MATERIAL){return fallback;}
let material=attrBuffers[MATERIALINDEX_OFF+record];
if(material==0u){return fallback;}
return i32(material-1u);
}
`:`
fn vertexPosition(i:i32)->vec3f{return attrBuffers[i*ATTR_STRIDE+POSITION_OFF].xyz;}
fn vertexNormal(i:i32)->vec3f{return attrBuffers[i*ATTR_STRIDE+NORMAL_OFF].xyz;}
fn vertexUv(i:i32)->vec2f{return attrBuffers[i*ATTR_STRIDE+UV_OFF].xy;}
fn vertexUv1(i:i32)->vec2f{return attrBuffers[i*ATTR_STRIDE+UV1_OFF].xy;}
fn vertexColor(i:i32)->vec3f{return attrBuffers[i*ATTR_STRIDE+COLOR_OFF].xyz;}
fn hk(i:i32)->vec4f{return ${e?"attrBuffers[i*ATTR_STRIDE+TANGENT_OFF]":"vec4f(attrBuffers[i*ATTR_STRIDE+TANGENT_OFF],0.0)"};}
`}function kg({materialHooks:i={},independentTextures:e=!1,compactVertices:t=!1,runtimeVertexLayout:a=!1,hasAnisotropyDirections:r=!0,hasCoatNormals:n=!1,hasSceneAlpha:s=!0,cameraProjectionInverse:o=!1,analyticLightStorage:l=!1,caustics:c=!1,radianceOutputs:u=!1,lightCapabilities:f=Bu}){return`
const luminance=vec3f(0.2126,0.7152,0.0722);
const RAY_MAX_DISTANCE=9999.0;

const STANDARD=0;
const UNLIT= ${zc};
const SHADOW_CATCHER= ${Uc};

const RECT_LIGHT= ${Rs};
const SPHERE_LIGHT= ${Cs};
const DIRECTIONAL_LIGHT= ${Ts};
const SPOT_LIGHT= ${Is};
const DISK_LIGHT= ${Bs};
const CYLINDER_LIGHT= ${Ls};
const HAS_SCENE_SPHERE_LIGHT= ${(f&st.SphereLight)!==0};
const HAS_SCENE_RECT_LIGHT= ${(f&st.RectLight)!==0};
const HAS_SCENE_SPOT_LIGHT= ${(f&st.SpotLight)!==0};
const HAS_SCENE_DIRECTIONAL_LIGHT= ${(f&st.DirectionalLight)!==0};
const HAS_SCENE_DISK_LIGHT= ${(f&st.DiskLight)!==0};
const HAS_SCENE_CYLINDER_LIGHT= ${(f&st.CylinderLight)!==0};
const HAS_SCENE_EMISSIVE_LIGHT= ${(f&st.emissive)!==0};

struct Ray{
o:vec3f,
d:vec3f,
};

struct SurfaceInteraction{
position:vec3f,

albedoSampled:bool,

normal:vec3f, 
${n?`
coatNormal:vec3f, 
`:""}
vertexNormal:vec3f, 
shadowOffset:vec3f, 

faceNormal:vec3f, 
hit:bool,

tangent:vec3f,
${r?`
directionTangent:vec3f,
directionBitangent:vec3f,
geometryTangent:vec3f,
geometryBitangent:vec3f,
`:""}
uv:vec2f,
uv1:vec2f,
vertexColor:vec3f,

triangleIndex:i32,
instanceIndex:i32,
materialIndex:i32,
barycentrics:vec2f,

wavelength:f32,

spectralChannel:i32,

mediumType:i32,
mediumExtinction:vec3f,
mediumScattering:vec3f,
mediumAnisotropy:f32,

};

struct OpenPbrResolvedMaterial{
baseColor:vec3f,
transmissionWeight:f32,

emission:vec3f,
specularAnisotropy:f32,

baseMetalness:f32,
specularIor:f32,
specularRoughness:f32,${c?`
causticRoughness:f32,
causticNormalMapped:bool,`:""}

transmissionDispersionScale:f32,
dispersionAbbeNumber:f32,
thinFilmThickness:f32,
thinFilmIor:f32,
thinFilmWeight:f32,

mediumType:i32,
mediumExtinction:vec3f,
mediumScattering:vec3f,
mediumAnisotropy:f32,

baseWeight:f32,
diffuseRoughness:f32,
specularWeight:f32,
specularColor:vec3f,
subsurfaceWeight:f32,
subsurfaceColor:vec3f,
transmissionColor:vec3f,
fuzzWeight:f32,
fuzzColor:vec3f,
fuzzRoughness:f32,
coatWeight:f32,
coatColor:vec3f,
coatRoughness:f32,
coatAnisotropy:f32,
${r?`
anisotropyDirection:vec2f,
anisotropyDirectionEnabled: ${i.graph||i.materialXNormals?"u32":"bool"},
coatAnisotropyRotation:f32,
${r?`
directionTangent:vec3f,
directionBitangent:vec3f,
geometryTangent:vec3f,
geometryBitangent:vec3f,
`:""}
`:""}
${n?`
coatNormal:vec3f,
coatNormalEnabled:bool,
geometricNormal:vec3f, 
`:""}
coatIor:f32,
coatDarkening:f32,

alpha:f32,
${s?"alphaMode: i32,":""}

materialType:i32,

bevel:f32,

relativeIor:f32,
inside:bool,

alphaX:f32,
alphaY:f32,
thinWalled:bool,
};

struct Path{

scatteringMediumEntered:bool,
ray:Ray,
li:vec3f,
alpha:f32,
beta:vec3f,
fromEye:bool,
abort:bool,
scatteringPdf:f32,
scatteringIsDelta:bool,
isNextRefraction:bool,${c?`
causticK:u32,
causticSingleT:bool,
causticReceiverPrimary:bool,
causticHasReceiver:bool,
causticPhotonReceiver:bool,
causticMneeReceiver:bool,`:""}
};
${u?`
var<private>cu:vec3f;
var<private>dk:vec3f;
var<private>hJ:vec3f;

fn resetRadianceSplit(){
cu=vec3f(0.0);
dk=vec3f(0.0);
hJ=vec3f(0.0);
}
`:""}
struct LightSampleRec{
normal:vec3f,
emission:vec3f,
direction:vec3f,
dist:f32,
pdf:f32,

selectionPmf:f32,
isDelta:bool,

sourceType:u32,
sourceIndex:u32,
};

struct Light{
position:vec3f,
litType:f32,

emission:vec3f,
area:f32,

u:vec3f,

radiusOrSpread:f32,

v:vec3f,
textureIndex:f32,

selectionPmf:f32,
_samplingPadding0:f32,
_samplingPadding1:f32,
_samplingPadding2:f32,
iesReference:vec3f,
_iesPadding:f32,
};

struct EmissiveTriangle{
p0:vec3f,
selectionPmf:f32,
p1:vec3f,
area:f32,
p2:vec3f,
materialIndex:f32,
uv0:vec2f,
uv1:vec2f,
uv2:vec2f,
secondaryUv0:vec2f,
secondaryUv1:vec2f,
secondaryUv2:vec2f,
};

struct LightChoice{
probability:f32,
aliasIndex:i32,
sourceType:i32,
sourceIndex:i32,
};

${Ph()}

struct CameraUniform{
viewProjectionInv:mat4x4<f32>,
viewInv:mat4x4<f32>,
apertureRadius:f32,
focusDistance:f32,${o?`
  projectionInv: mat4x4<f32>,`:""}
};

struct RayTraceUniform{
outputSize:vec2f,
sampleCount:f32,
scaleOffset:vec4f,
lightsCount:i32,
transmissiveOutputAlphaMin:f32,
jitter:vec2f,
backgroundColor:vec4f,
groundedBackgroundParams:vec4f,
groundedBackgroundCenter:vec2f,
blasOffset:i32,
isEmpty:i32,
bevel:i32,
dispersionWavelengths:i32,
envLightPmf:f32,
lightChoiceCount:i32,
lightWeightTotal:f32,
lightSamplingTextureWidth:i32,
lightChoiceTexelOffset:i32,
bounces:i32,
varianceMoments:i32,
adaptiveSampling:i32,
clamping:f32,
directLightCandidates:i32,
backgroundFlags:i32,

loopUnrollGuard:u32,
sceneFeatureFlags:u32,
sequenceSeed:u32,
zSobolLogSPP:u32,
sampleSequenceOffset:u32,

shadowCatcherChoiceOffset:i32,
shadowCatcherChoiceCount:i32,
environmentRotation:mat4x4f,
backgroundMapTransform:vec4f,
backgroundMapRotation:mat4x4f,${a?`
  vertexLayout0: vec4i,
  vertexLayout1: vec4i,`:""}
}

@group(0)@binding(0)var<storage,read>bvhBuffer:array<vec4f>;
@group(0)@binding(1)var<storage,read>instancesBuffer:array<vec4f>;
@group(0)@binding(2)var<storage,read>attrBuffers:array<${t?"u32":r?"vec4f":"vec3f"}>;
${zg(t,r)}
@group(0)@binding(3)var<storage,read>materialsBuffer:array<MaterialBuffer>;

@group(1)@binding(0)var mapSampler:sampler;
@group(1)@binding(1)var map: ${e?"binding_array<texture_2d<f32>>":"texture_2d_array<f32>"};

@group(1)@binding(3)var<${e?"storage, read":"uniform"}>mapInfo:array<vec4f,NUM_MAPS*3>;
@group(1)@binding(4)var envMap:texture_2d<f32>;
@group(1)@binding(5)var envMapDistribution:texture_2d<f32>;
@group(1)@binding(6)var backgroundMap:texture_2d<f32>;
@group(1)@binding(8)var lightSamplingData:texture_2d<f32>;
@group(1)@binding(9)var openPbrEnergyLut:texture_2d<f32>;
@group(1)@binding(10)var adaptiveSampleTargets:texture_2d<f32>;

fn cT(ew:i32,oq:i32)->f32{
let jR=ew+oq/4;
let width=rtUniform.lightSamplingTextureWidth;
let packed=textureLoad(lightSamplingData,vec2i(jR%width,jR/width),0);
return packed[oq%4];
}

fn nE(ew:i32,uv:vec2f)->f32{
if(ew<0){return 1.0;}
let pixel=fract(uv)*128.0-vec2f(0.5);
let x0=i32(floor(pixel.x));
let y0=i32(floor(pixel.y));
let fx=fract(pixel.x);
let fy=fract(pixel.y);
let xa=select(x0,127,x0<0);
let xb=select(x0+1,0,x0>=127);
let ya=select(y0,127,y0<0);
let yb=select(y0+1,0,y0>=127);
let a=cT(ew,ya*128+xa);
let b=cT(ew,ya*128+xb);
let c=cT(ew,yb*128+xa);
let d=cT(ew,yb*128+xb);
return mix(mix(a,b,fx),mix(c,d,fx),fy);
}

fn evaluateSpotEmissionMultiplier(light:Light,ec:vec3f)->f32{
let axis=normalize(light.u);
let cI=dot(axis,ec);
var AW=select(0.0,1.0,cI>=light.v.x);
if(light.v.y>light.v.x+1e-6){
AW=smoothstep(light.v.x,light.v.y,cI);
}
if(AW<=0.0||light.textureIndex<0.0){return AW;}
let wS=light.iesReference;
let zI=cross(axis,wS);
let vertical=acos(clamp(cI,-1.0,1.0));
let horizontal=atan2(dot(ec,zI),dot(ec,wS));
return AW*nE(i32(light.textureIndex),vec2f(vertical/PI,horizontal/TWOPI+0.5));
}

@group(2)@binding(0)var<uniform>cameraUniform:CameraUniform;
@group(2)@binding(1)var<uniform>rtUniform:RayTraceUniform;

@group(2)@binding(2)var<${l?"storage, read":"uniform"}>analyticLights:array<Light${l?"":", NUM_UNIFORM_LIGHTS"}>;

fn initRay(ray:ptr<function,Ray>,origin:vec3f,direction:vec3f){
(*ray).o=origin;
(*ray).d=direction;
}
`}function Ng(i,e,t){const a=ci.filter(s=>!["normalMap","coatNormalMap","displacementMap"].includes(s.property)),r={map:`(*ma).baseColor*=decodeMapColor(index,texel.rgb);
if(matData.mapAlphaUsage== ${Gi.transmission}){(*ma).transmissionWeight=1.0-texel.a;}
else if(matData.mapAlphaUsage== ${Gi.alpha}){(*ma).alpha*=texel.a;}`,emissiveMap:"(*ma).emission *= decodeMapColor(index, texel.rgb);",metallicRoughnessMap:"(*ma).baseMetalness *= texel.b; (*ma).specularRoughness *= texel.g;",thinFilmMap:`if(matData.thinFilmThicknessMinimum==0.0&&matData.thinFilmMapChannel==0.0){(*ma).thinFilmThickness*=texel.r;}
else{(*ma).thinFilmThickness=mix(matData.thinFilmThicknessMinimum,matData.thinFilmThickness,texel[i32(matData.thinFilmMapChannel)])*1000.0;}`,anisotropyMap:`(*ma).specularAnisotropy*=texel.b;
let direction=texel.rg*2.0-1.0;
if(dot(direction,direction)>1e-4){(*ma).anisotropyDirection=normalize(direction);}
${e?"(*ma).anisotropyDirectionEnabled |= 1u;":"(*ma).anisotropyDirectionEnabled = true;"}`},n=a.map((s,o)=>{let l=r[s.property];if(s.sampling==="multiply"){const c=s.colorSpace==="srgb"?`decodeMapColor(index,texel.${s.channel})`:`texel.${s.channel}`;l=`(*ma).${s.target} *= ${c};`}if(s.property==="coatWeightMap"&&(l+=`
if(matData.matType==0.0){
let weight=clamp(matData.coatWeight,0.0,1.0)*texel.r;
(*ma).emission*=mix(vec3f(1.0),sqrt(max(matData.coatColor,vec3f(0.0))),weight);
}`),!l)throw new Error(`Missing universal surface texture: ${s.property}`);return`      case ${o}u:{ ${l} }`});return`
(*ma).anisotropyDirection=vec2f(1.0,0.0);
(*ma).anisotropyDirectionEnabled= ${e?`select(0u,1u,matData.specularAnisotropyRotation!=0.0)${t?" | select(0u, 2u, fract(matData.normalMapIndex) > 0.25)":""}`:"matData.specularAnisotropyRotation != 0.0"};
(*ma).coatAnisotropyRotation=matData.coatAnisotropyRotation;
let Ce=array<i32,${a.length}>(${a.map(s=>`i32(matData.${s.packed.wgslField})`).join(",")});
let Cd=array<bool,${a.length}>(${a.map(s=>s.feature).join(",")});
for(var slot=0u;slot< ${a.length}u+rtUniform.loopUnrollGuard-4u;slot++){
let index=Ce[slot];
if(index<0||!Cd[slot]){continue;}
let texel=sampleMap(index,getMapUvSet(index,uv,uv1));
switch slot{
${n.join(`
`)}
default:{}
}
}
${i?"  (*ma).coatNormalEnabled=(*ma).coatWeight>0.0&&(matData.normalMapIndex>=0.0||matData.coatNormalMapIndex>=0.0);":""}
if(matData.specularAnisotropyModel>0.5&&(*ma).specularAnisotropy>0.0){
let tY=ea(clamp((*ma).specularRoughness,0.0,1.0),(*ma).specularAnisotropy);
(*ma).specularRoughness=tY.x;(*ma).specularAnisotropy=tY.y;
}
if(${e?"((*ma).anisotropyDirectionEnabled & 1u) != 0u":"(*ma).anisotropyDirectionEnabled"}){
let theta=matData.specularAnisotropyRotation;let d=(*ma).anisotropyDirection;
(*ma).anisotropyDirection=vec2f(cos(theta)*d.x-sin(theta)*d.y,sin(theta)*d.x+cos(theta)*d.y);
}
`}function Fg(){return`fn materialx_normal(si:ptr<function,SurfaceInteraction>) {
  let m=materialsBuffer[(*si).materialIndex];
  if(fract(m.normalMapIndex)<0.25) { return; }
  let index=i32(m.normalMapIndex);
  let value=sampleMap(index,getMapUvSet(index,(*si).uv,(*si).uv1)).rgb;
  var d=value*2.0-1.0;
  if(dot(value,value)==0.0) { d=vec3f(0.0,0.0,1.0); }
  (*si).normal=normalize(normalize((*si).geometryTangent)*d.x*m.normalMapScale.x + normalize((*si).geometryBitangent)*d.y*m.normalMapScale.y + (*si).vertexNormal*d.z);
}
`}function Yu({materialHooks:i={},independentTextures:e=!1,hasAnisotropyDirections:t=!0,hasCoatNormals:a=!1,hasSceneAlpha:r=!0,hasTransmission:n=!0,caustics:s=!1,hasMetalness:o=!0}={}){const l=i.graph?.textureLoop?"&":"&&",c=i.graph?.textureLoop?"|":"||",u=y=>i.graph?.textureLoop?"("+y+")":y,f=!!i.graph?.textureLoop&&!e,h=(y=!1)=>`fn ${y?"getMapUVFromWrapped":"getMapUV"}(idx:i32, ${y?"inputWrapped":"uv"}:vec2f)->vec2f{
${e?`  let fM=0.5/getMapSize(idx);
var value= ${y?"inputWrapped":"wrappedMapUv(idx, uv)"};
if(iY(idx)){
let cell=floor(value*10.0);
value=(cell+clamp(fract(value*10.0),fM*10.0,1.0-fM*10.0))/10.0;
}
return clamp(value,fM,1.0-fM);`:`  var iu= ${y?"inputWrapped":"wrappedMapUv(idx, uv)"};
let hS=1.0/vec2f(textureDimensions(map).xy);
let eA=getMapOffset(idx);
let iw=getMapSize(idx)+hS;
if(iY(idx)){
let fM=0.5*hS/iw;
let cell=floor(iu*10.0);
iu=(cell+clamp(fract(iu*10.0),fM*10.0,1.0-fM*10.0))/10.0;
}
let sK=eA-0.5*hS;
let oC=eA+iw-hS;
return clamp(
sK+iu*iw,
eA,
oC
);`}
}`,d=f?"getMapUVFromWrapped(idx, preparedWrapped)":"getMapUV(idx, uv)",p=!!(i.graph||i.materialXNormals),g=r?"(*ma).alphaMode = i32(matData.alphaMode);":"",m=r?`
if((*ma).alphaMode== ${Fi.opaque}){
(*ma).alpha=1.0;
}
else if((*ma).alphaMode== ${Fi.mask}){
(*ma).alpha=select(0.0,1.0,(*ma).alpha>=matData.alphaCutoff);
}`:"(*ma).alpha = 1.0;",_=`  if(USE_DIFFUSE_MAPS){
let diffuseMapIndex=i32(matData.diffuseMapIndex);
if(diffuseMapIndex>=0){

let diffuse=sampleMap(
diffuseMapIndex,getMapUvSet(diffuseMapIndex,uv,uv1)
);

(*ma).baseColor*=decodeMapColor(diffuseMapIndex,diffuse.rgb);

if(matData.mapAlphaUsage== ${Gi.transmission}){
(*ma).transmissionWeight=1.0-diffuse.a;
}
else if(matData.mapAlphaUsage== ${Gi.alpha}){
(*ma).alpha*=diffuse.a;
}
}
}

${Ft("alphaMap","wgsl")}

${m}

${Ft("transmissionMap","wgsl")}

if(USE_METALLIC_ROUGHNESS_MAPS){

let mrtMapIndex=i32(matData.mrtMapIndex);
if(mrtMapIndex>=0){
let gJ=sampleMap(
mrtMapIndex,getMapUvSet(mrtMapIndex,uv,uv1)
);
(*ma).baseMetalness*=gJ.b;
(*ma).specularRoughness*=gJ.g;
}
}

${Ft("roughnessMap","wgsl")}

${Ft("metalnessMap","wgsl")}

${Rh("wgsl")}

${Ft("coatWeightMap","wgsl")}

${a?`
(*ma).coatNormalEnabled=(*ma).coatWeight>0.0&&(matData.normalMapIndex>=0.0||matData.coatNormalMapIndex>=0.0);
`:""}

${Ft("coatRoughnessMap","wgsl")}

${Ft("fuzzColorMap","wgsl")}

${Ft("fuzzRoughnessMap","wgsl")}

${Ft("specularWeightMap","wgsl")}

${Ft("specularColorMap","wgsl")}

${t?`
(*ma).anisotropyDirection=vec2f(1.0,0.0);
${p?`(*ma).anisotropyDirectionEnabled=select(0u,1u,matData.specularAnisotropyRotation!=0.0)${i.materialXNormals?" | select(0u, 2u, fract(matData.normalMapIndex) > 0.25)":""};`:"(*ma).anisotropyDirectionEnabled = matData.specularAnisotropyRotation != 0.0;"}
(*ma).coatAnisotropyRotation=matData.coatAnisotropyRotation;
if(USE_ANISOTROPY_MAPS&&matData.anisotropyMapIndex>=0.0){
let index=i32(matData.anisotropyMapIndex);
let texel=sampleMap(index,getMapUvSet(index,uv,uv1));
(*ma).specularAnisotropy*=texel.b;
let direction=texel.rg*2.0-1.0;
if(dot(direction,direction)>1e-4){(*ma).anisotropyDirection=normalize(direction);}
${p?i.materialXNormals?"(*ma).anisotropyDirectionEnabled |= 1u;":"(*ma).anisotropyDirectionEnabled = 1u;":"(*ma).anisotropyDirectionEnabled = true;"}
}
if(matData.specularAnisotropyModel>0.5&&(*ma).specularAnisotropy>0.0){
let tY=ea(clamp((*ma).specularRoughness,0.0,1.0),(*ma).specularAnisotropy);
(*ma).specularRoughness=tY.x;
(*ma).specularAnisotropy=tY.y;
}
if(${p?"((*ma).anisotropyDirectionEnabled & 1u) != 0u":"(*ma).anisotropyDirectionEnabled"}){
let theta=matData.specularAnisotropyRotation;
let d=(*ma).anisotropyDirection;
(*ma).anisotropyDirection=vec2f(cos(theta)*d.x-sin(theta)*d.y,sin(theta)*d.x+cos(theta)*d.y);
}

`:""}

`,v=(y,b)=>`fn ${y}(
ma:ptr<function,OpenPbrResolvedMaterial>,
materialIndex:i32,
uv:vec2f,
uv1:vec2f,
instanceIndex:i32,
vertexColor:vec3f${i.graph?", mx_si: SurfaceInteraction":""}${y==="getMaterialPrecomputed"?", mx_pre: MXResult":""}
)${i.graph?" -> vec3f":""} {${i.graph?`
  var mx_normal = mx_si.normal;`:""}
let matData=materialsBuffer[materialIndex];

(*ma).baseColor=matData.color;
(*ma).materialType=i32(matData.matType);
(*ma).specularRoughness=matData.roughness;
(*ma).baseMetalness=matData.metallic;
(*ma).specularAnisotropy=clamp(matData.anisotropy,0.0,1.0);
(*ma).emission= ${i.graph?.textureLoop&&y==="getMaterialPrecomputed"?"matData.emission":"getMaterialEmission(materialIndex, uv, uv1)"};
(*ma).inside=false;
(*ma).specularIor=matData.ior;
(*ma).transmissionWeight=matData.transmission;
(*ma).thinWalled=matData.thin>0.5;
(*ma).bevel=matData.bevel;
(*ma).transmissionDispersionScale=matData.dispersion;
(*ma).dispersionAbbeNumber=max(matData.dispersionAbbeNumber,1e-6);
(*ma).mediumExtinction=max(matData.mediumExtinction,vec3f(0.0));
(*ma).mediumScattering=max(matData.mediumScattering,vec3f(0.0));
(*ma).mediumAnisotropy=clamp(matData.mediumAnisotropy,-1.0,1.0);
(*ma).mediumType=select(0,1,max(max((*ma).mediumExtinction.x,(*ma).mediumExtinction.y),(*ma).mediumExtinction.z)>0.0);
${i.graph?.opacity?`(*ma).alpha= ${y==="getMaterialPrecomputed"&&i.graph.precomputedOpacity?i.graph.precomputedOpacity:"mx_opacity(materialIndex,uv,uv1,mx_si.position,instanceIndex,matData.alpha)"};`:"(*ma).alpha = matData.alpha;"}
${g}

(*ma).thinFilmThickness=matData.thinFilmThickness*1000.0;
(*ma).thinFilmIor=matData.thinFilmIor;
(*ma).thinFilmWeight=select(0.0,clamp(matData.thinFilmWeight,0.0,1.0),HAS_THIN_FILM);
(*ma).baseWeight=clamp(matData.baseWeight,0.0,1.0);
(*ma).diffuseRoughness=clamp(matData.baseDiffuseRoughness,0.0,1.0);
(*ma).specularWeight=max(matData.specularWeight,0.0);
(*ma).specularColor=max(matData.specularColor,vec3f(0.0));
(*ma).subsurfaceWeight=select(0.0,clamp(matData.subsurfaceWeight,0.0,1.0),HAS_SUBSURFACE);
(*ma).subsurfaceColor=max(matData.subsurfaceColor,vec3f(0.0));
(*ma).transmissionColor=max(matData.transmissionColor,vec3f(0.0));
(*ma).fuzzWeight=select(0.0,clamp(matData.fuzzWeight,0.0,1.0),HAS_FUZZ);
(*ma).fuzzColor=max(matData.fuzzColor,vec3f(0.0));
(*ma).fuzzRoughness=clamp(matData.fuzzRoughness,0.0,1.0);
(*ma).coatWeight=select(0.0,clamp(matData.coatWeight,0.0,1.0),HAS_COAT);
(*ma).coatColor=max(matData.coatColor,vec3f(0.0));
(*ma).coatRoughness=clamp(matData.coatRoughness,ROUGHNESS_MIN,1.0);
(*ma).coatAnisotropy=clamp(matData.coatAnisotropy,0.0,1.0);
(*ma).coatIor=max(matData.coatIor,1.0);
(*ma).coatDarkening=clamp(matData.coatDarkening,0.0,1.0);

${i.graph?.textureLoop&&y==="getMaterialPrecomputed"?Ng(a,p,!!i.materialXNormals)+m:_}  ${b}if((*ma).coatWeight>0.0&&(*ma).coatRoughness>0.0){
let jn=(*ma).specularRoughness*(*ma).specularRoughness;
let jp=(*ma).coatRoughness*(*ma).coatRoughness;
(*ma).specularRoughness=mix((*ma).specularRoughness,
pow(min(1.0,jn*jn+2.0*jp*jp),0.25),(*ma).coatWeight);
}
${n?"":"(*ma).transmissionWeight=0.0;"}
${o?"":"(*ma).baseMetalness=0.0;"}
let color=nk(instanceIndex)*vertexColor;
(*ma).baseColor*=color;
if((*ma).materialType==UNLIT){(*ma).emission*=color;}

${s?`  ${i.causticGraphFlags?`
(*ma).causticRoughness=select((*ma).specularRoughness,1.0,(u32(matData._padding2*2.0)&1u)!=0u);`:"(*ma).causticRoughness = (*ma).specularRoughness;"}
(*ma).causticNormalMapped=matData.normalMapIndex>=0.0;
`:""}  (*ma).specularRoughness=clamp((*ma).specularRoughness,ROUGHNESS_MIN,1.0);
(*ma).baseMetalness=clamp((*ma).baseMetalness,0.0,1.0);
let specularAlpha=aN((*ma).specularRoughness,(*ma).specularAnisotropy);
(*ma).alphaX=specularAlpha.x;
(*ma).alphaY=specularAlpha.y;${i.graph?`
  return mx_normal;`:""}
}
`;return`
${t?`fn ea(roughness:f32,strength:f32)->vec2f{
if(strength==0.0){return vec2f(roughness,0.0);}
let u=roughness*roughness;
let a=u+(1.0-u)*strength*strength;
if(a==0.0){return vec2f(0.0);}
return vec2f(pow((a*a+u*u)*0.5,0.25),clamp(1.0-u/a,0.0,1.0));
}
`:""}

fn pd(c:vec3f)->vec3f{
return mix(pow(c*0.9478672986+0.0521327014,vec3f(2.4)),c*0.0773993808,vec3f(c<vec3f(0.04045)));
}

fn decodeMapColor(idx:i32,c:vec3f)->vec3f{
if(i32(round(mapInfo[idx+NUM_MAPS*2].y))%2==1){return c;}
return pd(c);
}

fn iY(idx:i32)->bool{return USE_UDIM_MAPS&&mapInfo[idx+NUM_MAPS*2].y>1.5;}

fn ae(val:i32)->vec2f{
return vec2f(f32(val>>8),f32(val&0xff)/255.0);
}

fn getMapSize(idx:i32)->vec2f{
return mapInfo[idx].xy;
}

fn getMapLayer(idx:i32)->i32{
return i32(floor(mapInfo[idx].z));
}

fn getMapOffset(idx:i32)->vec2f{
return vec2f(fract(mapInfo[idx].z),mapInfo[idx].w);
}

fn gR(value:f32,mode:f32)->f32{
if(mode<0.5){return fract(value);}
if(mode<1.5){return clamp(value,0.0,1.0);}
return 1.0-abs(1.0-(value-2.0*floor(value*0.5)));
}

fn wrappedMapUv(idx:i32,uv:vec2f)->vec2f{
let transform=mapInfo[idx+NUM_MAPS];
let modes=mapInfo[idx+NUM_MAPS*2].zw;
let value=uv*transform.xy+transform.zw;
if(iY(idx)){return value/10.0;}
return vec2f(gR(value.x,modes.x),gR(value.y,modes.y));
}

${h()}${f?`

`+h(!0):""}

fn getMapUvSet(idx:i32,uv:vec2f,uv1:vec2f)->vec2f{
return select(uv,uv1,mapInfo[idx+NUM_MAPS*2].x>0.5);
}

fn sampleMap(idx:i32,uv:vec2f)->vec4f{
let transformed=uv*mapInfo[idx+NUM_MAPS].xy+mapInfo[idx+NUM_MAPS].zw;
if(iY(idx) ${l} (${u("transformed.x < 0.0")} ${c} ${u("transformed.y < 0.0")} ${c} ${u("transformed.x >= 10.0")} ${c} ${u("transformed.y >= 10.0")})){return vec4f(0.0);}
let size= ${e?"vec2i(getMapSize(idx))":"vec2i(round(getMapSize(idx) * vec2f(textureDimensions(map).xy) + vec2f(1.0)))"};
${f?`  let preparedWrapped=wrappedMapUv(idx,uv);
let texel=preparedWrapped*vec2f(size)-vec2f(0.5);`:"  let texel=wrappedMapUv(idx,uv)*vec2f(size)-vec2f(0.5);"}
let modes=mapInfo[idx+NUM_MAPS*2].zw;

if(!iY(idx) ${l} ((${u("size.x > 1")} ${l} ${u("modes.x < 0.5")} ${l} (${u("texel.x < 0.0")} ${c} ${u("texel.x > f32(size.x - 1)")})) ${c}
(${u("size.y > 1")} ${l} ${u("modes.y < 0.5")} ${l} (${u("texel.y < 0.0")} ${c} ${u("texel.y > f32(size.y - 1)")})))){
let base=vec2i(floor(texel));
let weight=fract(texel);
let origin= ${e?"vec2i(0)":"vec2i(round(getMapOffset(idx) * vec2f(textureDimensions(map).xy) - vec2f(0.5)))"};
return mix(
mix(fD(idx,base,size,origin,modes),fD(idx,base+vec2i(1,0),size,origin,modes),weight.x),
mix(fD(idx,base+vec2i(0,1),size,origin,modes),fD(idx,base+vec2i(1,1),size,origin,modes),weight.x),weight.y);
}
return ${e?`textureSampleLevel(map[getMapLayer(idx)],mapSampler, ${d},0.0)`:`textureSampleLevel(map,mapSampler, ${d},getMapLayer(idx),0.0)`};
}

fn fD(idx:i32,coordinate:vec2i,size:vec2i,origin:vec2i,modes:vec2f)->vec4f{
${i.graph?.textureLoop?`  
let yp=select(select(coordinate,vec2i(0),coordinate>=size),size-vec2i(1),coordinate<vec2i(0));
let p=select(clamp(coordinate,vec2i(0),size-vec2i(1)),yp,modes<vec2f(0.5));`:`  var p=clamp(coordinate,vec2i(0),size-vec2i(1));
if(modes.x<0.5){p.x=((coordinate.x%size.x)+size.x)%size.x;}
if(modes.y<0.5){p.y=((coordinate.y%size.y)+size.y)%size.y;}`}
return ${e?"textureLoad(map[getMapLayer(idx)], p, 0)":"textureLoad(map, origin + p, getMapLayer(idx), 0)"};
}

fn getMaterialEmission(materialIndex:i32,uv:vec2f,uv1:vec2f)->vec3f{
let matData=materialsBuffer[materialIndex];
var emission=matData.emission;
if(USE_EMISSIVE_MAPS){
let emissiveMapIndex=i32(matData.emissiveMapIndex);
if(emissiveMapIndex>=0){
emission*=decodeMapColor(emissiveMapIndex,sampleMap(
emissiveMapIndex,getMapUvSet(emissiveMapIndex,uv,uv1)
).rgb);
}
}
if(USE_COAT_WEIGHT_MAPS&&matData.matType==0.0){
let coatWeightMapIndex=i32(matData.coatWeightMapIndex);
if(coatWeightMapIndex>=0){
let coatWeight=clamp(matData.coatWeight,0.0,1.0)*sampleMap(
coatWeightMapIndex,getMapUvSet(coatWeightMapIndex,uv,uv1)
).r;
emission*=mix(vec3f(1.0),sqrt(max(matData.coatColor,vec3f(0.0))),coatWeight);
}
}
return emission;
}

fn aN(roughness:f32,anisotropy:f32)->vec2f{
let alpha=roughness*roughness;
let tC=ROUGHNESS_MIN*ROUGHNESS_MIN;
if(anisotropy==0.0){return vec2f(max(tC,alpha));}
let dz=1.0-anisotropy;
let ys=alpha*sqrt(2.0/(1.0+dz*dz));
return max(vec2f(tC),vec2f(ys,dz*ys));
}

fn nk(instanceIndex:i32)->vec3f{
if(instanceIndex<0){return vec3f(1.0);}
return instancesBuffer[instanceIndex* ${Ce} +9].xyz;
}

${i.materialXNormals?Fg()+`
`:""}${i.graph?i.graph.declarations+`
`:""}${v("getMaterial",i.graph?.evaluate??"")}${i.graph?.precomputed!==void 0?`
`+v("getMaterialPrecomputed",i.graph.precomputed):""}
fn sd(materialIndex:i32,uv:vec2f,normal:vec3f,dp1:vec3f,dp2:vec3f,rX:vec2f,rY:vec2f)->vec3f{
let matData=materialsBuffer[materialIndex];
let normalMapIndex=i32(matData.normalMapIndex);
if(normalMapIndex>=0${i.materialXNormals?" && fract(matData.normalMapIndex) < 0.25":""}){

let wf=cross(dp2,normal);
let wd=cross(normal,dp1);
var dpdu=wf*rX.x+wd*rY.x;
var yI=wf*rX.y+wd*rY.y;
let eu=max(dot(dpdu,dpdu),dot(yI,yI));
if(eu>1e-12){
let yU=inverseSqrt(eu);
dpdu*=yU;
yI*=yU;
}
else{

let qZ=select(
vec3f(0.0,1.0,0.0),
vec3f(0.0,0.0,1.0),
abs(normal.z)<0.999
);
dpdu=normalize(cross(qZ,normal));
yI=cross(normal,dpdu);
}

var n=2.0*sampleMap(normalMapIndex,uv).rgb-1.0;
n=normalize(vec3(n.xy*matData.normalMapScale,n.z));

let tbn=mat3x3(dpdu,yI,normal);

return normalize(tbn*n);
}else{
return normal;
}
}
`}Yu();const $g=`
struct lD{
barycentric:vec3f,
t:f32,
normal:vec3f,

}

fn DB(
uu:f32,
Bp:vec3f,Bq:vec3f,
eAC:vec3f,eBD:vec3f,
kp:vec3f,
uD:f32,
uF:ptr<function,f32>
)->bool{
if(uu>=0.0&&uu<=1.0){
let pAB=mix(Bp,Bq,uu);
let pCD=mix(eAC,eBD,uu);
var n=cross(kp,pCD);
let DR=1.0/dot(n,n);
n=cross(n,pAB);
let tt=dot(n,pCD)*DR;
let vv=dot(n,kp)*DR;
if(vv>=0.0&&vv<=1.0&&tt>uD&&tt<*uF){
*uF=tt;
return true;
}
}
return false;
}

fn iz(
uf:vec3f,kp:vec3f,uD:f32,Ak:f32,
pA:vec3f,pB:vec3f,pC:vec3f,pD:vec3f,
uF:ptr<function,f32>
)->bool{
let eAB=pB-pA;
let eAC=pC-pA;
let eBD=pD-pB;
let eCD=pD-pC;
let Bp=pA-uf;
let Bq=pB-uf;

var u1:f32;
var u2:f32;
{
let qN=cross(eAB,-eCD);
let a=dot(qN,kp);
var b=dot(cross(Bq,kp),eBD);
let c=dot(cross(Bp,kp),eAC);
b-=a+c;

let det=b*b-4.0*a*c;
if(det<0.0){
return false;
}

if(a==0.0){
u1=-c/b;
u2=-1.0;
}else{
let Em=sqrt(det);
let Fo=-0.5*(b+sign(b)*Em);
u1=Fo/a;
u2=c/Fo;
}
}

*uF=Ak;

var hit=false;

hit=DB(u1,Bp,Bq,eAC,eBD,kp,uD,uF)|| 
DB(u2,Bp,Bq,eAC,eBD,kp,uD,uF);
if(!hit){
return false;
}

return true;
}

fn yS(
uf:vec3f,kp:vec3f,uD:f32,Ak:f32,
pA:vec3f,pB:vec3f,pC:vec3f,
pD:vec3f,pE:vec3f,pF:vec3f,

bU:ptr<function,f32>,
bT:ptr<function,f32>
)->bool{
*bU=INF;
*bT=-INF;

let EP=maxDimension(abs(kp));
let hp=pP(kp,EP);
var tt:f32;

tt=gH(
uf,kp,
fP(pC,pB,pA),EP,hp,INF
).t;
if(tt>0.0){
*bU=min(*bU,tt);
*bT=max(*bT,tt);
}
tt=gH(
uf,kp,
fP(pD,pE,pF),EP,hp,INF
).t;
if(tt>0.0){
*bU=min(*bU,tt);
*bT=max(*bT,tt);
}
if(iz(
uf,kp,-INF,INF,
pA,pB,pD,pE,
&tt)){
*bU=min(*bU,tt);
*bT=max(*bT,tt);
}
if(iz(
uf,kp,-INF,INF,
pB,pC,pE,pF,
&tt)){
*bU=min(*bU,tt);
*bT=max(*bT,tt);
}
if(iz(
uf,kp,-INF,INF,
pC,pA,pF,pD,
&tt)){
*bU=min(*bU,tt);
*bT=max(*bT,tt);
}

*bU=max(*bU,uD);
*bT=min(*bT,Ak);

return*bU<=*bT&&*bT>0.0;
}
`,Gg=`
${$g}

fn oR(p:vec3f,p0:vec3f,p1:vec3f,p2:vec3f)->vec3f{
let v0=p1-p0;
let v1=p2-p0;
let v2=p-p0;

let d00=dot(v0,v0);
let d01=dot(v0,v1);
let d11=dot(v1,v1);
let d20=dot(v2,v0);
let d21=dot(v2,v1);

let Be=1.0/(d00*d11-d01*d01);
let v=clamp((d11*d20-d01*d21)*Be,0.0,1.0);
let w=clamp((d00*d21-d01*d20)*Be,0.0,1.0);
let u=1.0-v-w;

return vec3f(u,v,w);
}

fn tp(
vg:vec3f,vX:vec3f,Fs:f32,
_pA:vec3f,_pB:vec3f,_pC:vec3f,
_nA:vec3f,_nB:vec3f,_nC:vec3f,
DX:vec2f,DY:vec2f,DZ:vec2f,

lU:i32,
DW:vec2f,

Fa:f32,EZ:f32,
hScale:f32,
Cz:f32,
rK:f32,
uvProjection:i32,
uvScale:vec2f,
Ey:bool,
wq:bool
)->lD{

let DT=select(max(abs(hScale)/32.0,1e-12),rK,rK>0.0);
let dt=DT/length(vX);
let dbx=0.001;
let dby=0.001;

var result:lD;
result.t=INF;

var bU=INF;
var bT=-INF;

let wm=sign(hScale);
let Db=abs(hScale);

let zU=wm*normalize(cross(_pB-_pA,_pC-_pA));

let dA=dot(_nA,zU);
let dB=dot(_nB,zU);
let dC=dot(_nC,zU);

var minH=Fa*hScale*min(min(dA,dB),dC);
var maxH=EZ*hScale*max(max(dA,dB),dC);

let Bu=abs(maxH)-abs(minH);

minH=sign(minH)*max(abs(minH)-DT*2.0,0.0);
if(Bu<DT*2.0){
maxH=sign(maxH)*min(abs(maxH)+DT*2.0,abs(hScale));
}

let pA=_pA+_nA*minH/dA;
let pB=_pB+_nB*minH/dB;
let pC=_pC+_nC*minH/dC;

let pD=_pA+_nA*maxH/dA;
let pE=_pB+_nB*maxH/dB;
let pF=_pC+_nC*maxH/dC;

if(!yS(
vg,vX,0.0,INF,
pA,pB,pC,
pD,pE,pF,

&bU,&bT
)){
return result;
}

var Fp=false;

if(bT==bU){
bU=0.0;
}

var t=bU+dt*cA(2u);
var s=vg+vX*t;
var Bc=dot(s-_pA,zU);
var hSurf=select(0.0,INF,wm<0.0);

var c0=_pA+_nA*Bc/dA;
var c1=_pB+_nB*Bc/dB;
var c2=_pC+_nC*Bc/dC;

var AB:vec3f;

Bc=abs(Bc);

var hDiff=Bc-hSurf;
var uE=hDiff;
var step=0;

while(true){

let b=oR(s,c0,c1,c2);

AB=_pA*b.x+_pB*b.y+_pC*b.z;

Bc=distance(AB,s);

var uv:vec2f;
if(uvProjection>0){
let n=normalize(_nA*b.x+_nB*b.y+_nC*b.z);
uv=hK(uvProjection,AB-(_nA*b.x+_nB*b.y+_nC*b.z)*Cz,n)*uvScale;
}
else{
uv=DX*b.x+DY*b.y+DZ*b.z;
}
let h=sampleMap(lU,uv).x;

hSurf=max(Db*h,DT);

let dh=dot(zU,s-c0);
c0=c0+_nA*dh/dA;
c1=c1+_nB*dh/dB;
c2=c2+_nC*dh/dC;

uE=hDiff;
hDiff=Bc-hSurf;

if(!(select(hDiff*wm,hDiff*uE,wq)>0.0
&&t<bT+dt) 

&&step>0){
break;
}

step++;
t=t+dt;
s=s+vX*dt;
}

if(select(hDiff*wm,hDiff*uE,wq)<=0.0){
let dtt=dt*(abs(hDiff)/(abs(uE)+abs(hDiff)+EPS));
t=t-dtt;

let Fr=vg+vX*t;
let b=oR(Fr,c0,c1,c2);

let N=normalize(_nA*b.x+_nB*b.y+_nC*b.z);

let p_a=_pA*b.x+_pB*b.y+_pC*b.z;
let p_b=_pA*(b.x+dbx)+_pB*b.y+_pC*(b.z-dbx);
let p_c=_pA*b.x+_pB*(b.y+dby)+_pC*(b.z-dby);

var EW:vec2f;
var EX:vec2f;
var EY:vec2f;

if(uvProjection>0){
let NA=normalize(_nA*b.x+_nB*b.y+_nC*b.z);
let NB=normalize(_nA*(b.x+dbx)+_nB*b.y+_nC*(b.z-dbx));
let NC=normalize(_nA*b.x+_nB*(b.y+dby)+_nC*(b.z-dby));  
EW=hK(uvProjection,p_a-(_nA*b.x+_nB*b.y+_nC*b.z)*Cz,NA)*uvScale;
EX=hK(uvProjection,p_b-(_nA*(b.x+dbx)+_nB*b.y+_nC*(b.z-dbx))*Cz,NB)*uvScale;
EY=hK(uvProjection,p_c-(_nA*b.x+_nB*(b.y+dby)+_nC*(b.z-dby))*Cz,NC)*uvScale;
}
else{
EW=DX*b.x+DY*b.y+DZ*b.z;
EX=DX*(b.x+dbx)+DY*b.y+DZ*(b.z-dbx);
EY=DX*b.x+DY*(b.y+dby)+DZ*(b.z-dby);
}

let s_a=p_a+wm*N*sampleMap(lU,EW).x*hScale;
let s_b=p_b+wm*N*sampleMap(lU,EX).x*hScale;
let s_c=p_c+wm*N*sampleMap(lU,EY).x*hScale;

let N_s=-wm*normalize(cross(s_c-s_a,s_b-s_a));

result.t=t;
result.barycentric=b;
result.normal=normalize(N_s-zU+wm*N);
}

return result;

}
`;function Xu(i=!0,e=!1,t={}){return`
fn lA(
oe:i32,
index:vec3i,
hitBarycentric:vec3f,
hitPosition:vec3f,
hitNormal:vec3f${e?", record: i32":""}${t.graph?.opacity?", mx_instance: i32":""}
)->bool{
var materialIndex=oe;
${e?"materialIndex=rO(oe,record);":`
let m0=vec3i(attrBuffers[index.x*ATTR_STRIDE+MATERIALINDEX_OFF]${i?".xyz":""});
let m1=vec3i(attrBuffers[index.y*ATTR_STRIDE+MATERIALINDEX_OFF]${i?".xyz":""});
let m2=vec3i(attrBuffers[index.z*ATTR_STRIDE+MATERIALINDEX_OFF]${i?".xyz":""});

if(m0.x>0||m1.x>0||m2.x>0){
materialIndex=gb(m0,m1,m2,hitBarycentric);
}

`}
let ma=materialsBuffer[materialIndex];
${t.graph?.opacity?"  var alpha = mx_shadow_opacity(materialIndex,index,hitBarycentric,hitPosition,mx_instance,ma.alpha);":"var alpha = ma.alpha;"}
if(USE_DIFFUSE_MAPS&&
ma.mapAlphaUsage== ${Gi.alpha}){
let diffuseMapIndex=i32(ma.diffuseMapIndex);
if(diffuseMapIndex>=0){
let uvProjection=i32(ma.uvProjection);
let uv0=vertexUv(index.x);
let uv1=vertexUv(index.y);
let uv2=vertexUv(index.z);
var uv=hitBarycentric.x*uv0+
hitBarycentric.y*uv1+hitBarycentric.z*uv2;
if(uvProjection>0){
uv=hK(uvProjection,hitPosition,hitNormal);
}
uv*=ma.uvScale;
if(uvProjection== ${Jt.triplanar}){
uv=fract(uv);
}
alpha*=sampleMap(diffuseMapIndex,uv).a;
}
}

if(USE_ALPHA_MAPS){
let alphaMapIndex=i32(ma.alphaMapIndex);
if(alphaMapIndex>=0){
let uvProjection=i32(ma.uvProjection);
let uv0=vertexUv(index.x);
let uv1=vertexUv(index.y);
let uv2=vertexUv(index.z);
var uv=hitBarycentric.x*uv0+
hitBarycentric.y*uv1+hitBarycentric.z*uv2;
if(uvProjection>0){
uv=hK(uvProjection,hitPosition,hitNormal);
}
uv*=ma.uvScale;
if(uvProjection== ${Jt.triplanar}){
uv=fract(uv);
}
alpha*=sampleMap(alphaMapIndex,uv).g;
}
}

let alphaMode=i32(ma.alphaMode);
if(alphaMode== ${Fi.opaque}){
alpha=1.0;
}
else if(alphaMode== ${Fi.mask}){
alpha=select(0.0,1.0,alpha>=ma.alphaCutoff);
}
if(alphaMode== ${Fi.blend}){
return cA(1u)<=alpha;
}
return alpha>=1.0;
}
`}Xu();const Wg=Gg,Ku=function(){return`
let hit=gH(o,d,tri,eo,hp,tMax);
if(hit.t>0.0){
let e1=tri.p1-tri.p0;
let e2=tri.p2-tri.p0;

let sW=normalize(cross(e1,e2));
let ji=i32(ae(bitcast<i32>(oZ.z)).x);
let ko=materialsBuffer[ji].doubleSided>0.5;
if(!doubleSided&&!ko&&dot(sW,d)>0.0){
continue;
}

ex=hit.t;
kj=sW;
candidateBarycentric=hit.barycentric;
}
`};function jg(i){return`
let nO=tp(
o,d,tMax,
tri.p0,tri.p1,tri.p2,
n0,n1,n2,
uv0,uv1,uv2,
displacementMapIndex,
getMapSize(displacementMapIndex),
minH,maxH,
hScale,
matData.displacementBias,
matData.displacementStepSize,
i32(matData.displacementUvProjection),
displacementUvProjectionScale,
${typeof i=="string"?i:i?"true":"false"},
iL
);
`}const Hg=function(i,e){return`
let hScale=oZ.w;
let Ar=bitcast<i32>(r3.w);

let materialIndex=i32(ae(bitcast<i32>(oZ.z)).x);
let matData=materialsBuffer[materialIndex];
let n0=normalize(vertexNormal(index.x));
let n1=normalize(vertexNormal(index.y));
let n2=normalize(vertexNormal(index.z));
if(matData.displacementMapIndex>=0.0&&matData.displacementBias!=0.0){
tri.p0+=n0*matData.displacementBias;
tri.p1+=n1*matData.displacementBias;
tri.p2+=n2*matData.displacementBias;
}
if(abs(hScale)>0.0&&Ar>0){
let minH=f32(Ar>>8)/255.0;
let maxH=f32(Ar&0xff)/255.0;
let displacementUvProjectionScale=vec2f(matData.displacementUvProjectionScale);
let displacementMapIndex=i32(matData.displacementMapIndex);

var uv0=vertexUv(index.x);
var uv1=vertexUv(index.y);
var uv2=vertexUv(index.z);

${jg(i)}

if(nO.t<tMax){
ex=nO.t;
kj=nO.normal;
candidateBarycentric=nO.barycentric;
tF=true;
}
}
else{
${Ku()}
}
`},Vg=`
fn bq(value:u32)->vec4f{
return vec4f(
f32(value&0xffu),
f32((value>>8u)&0xffu),
f32((value>>16u)&0xffu),
f32(value>>24u)
);
}

fn mO(value:u32)->u32{
return(bitcast<u32>(f32(value))>>23u)-127u;
}

fn rU(value:u32)->u32{
return(bitcast<u32>(f32(value))>>23u)-127u;
}

fn sk(
node:i32,
Ae:i32,
n0:vec4f,
o:vec3f,
invD:vec3f,
tMax:f32
)->u32{
let i=node+Ae;
let n2=bvhBuffer[i+2];
let n3=bvhBuffer[i+3];
let n4=bvhBuffer[i+4];
let header=bitcast<u32>(n0.w);
let xf=bitcast<i32>((header&0xffu)<<24u)>>24;
let xg=bitcast<i32>(((header>>8u)&0xffu)<<24u)>>24;
let xh=bitcast<i32>(((header>>16u)&0xffu)<<24u)>>24;
let jg=vec3f(
bitcast<f32>(u32(xf+127)<<23u),
bitcast<f32>(u32(xg+127)<<23u),
bitcast<f32>(u32(xh+127)<<23u)
);
let padding=fL(invD,o);
let fj=(n0.xyz-o)*invD;
let dl=jg*invD;

let AM=bitcast<vec4u>(n2);
let AN=bitcast<vec4u>(n3);
let AO=bitcast<vec4u>(n4);
let negative=invD<vec3f(0.0);
let CE=select(AM.xy,AN.zw,negative.x);
let Ee=select(AN.zw,AM.xy,negative.x);
let CF=select(AM.zw,AO.xy,negative.y);
let Ef=select(AO.xy,AM.zw,negative.y);
let CG=select(AN.xy,AO.zw,negative.z);
let Eg=select(AO.zw,AN.xy,negative.z);

let Fk=max(
max(
bq(CE.x)*dl.x+fj.x-vec4f(padding.x),
bq(CF.x)*dl.y+fj.y-vec4f(padding.y)
),
bq(CG.x)*dl.z+fj.z-vec4f(padding.z)
);
let Fd=min(
min(
bq(Ee.x)*dl.x+fj.x+vec4f(padding.x),
bq(Ef.x)*dl.y+fj.y+vec4f(padding.y)
),
bq(Eg.x)*dl.z+fj.z+vec4f(padding.z)
);
let Fl=max(
max(
bq(CE.y)*dl.x+fj.x-vec4f(padding.x),
bq(CF.y)*dl.y+fj.y-vec4f(padding.y)
),
bq(CG.y)*dl.z+fj.z-vec4f(padding.z)
);
let Fe=min(
min(
bq(Ee.y)*dl.x+fj.x+vec4f(padding.x),
bq(Ef.y)*dl.y+fj.y+vec4f(padding.y)
),
bq(Eg.y)*dl.z+fj.z+vec4f(padding.z)
);

let CA=(Fk<=min(Fd,vec4f(tMax)))&(Fd>vec4f(0.0));
let CB=(Fl<=min(Fe,vec4f(tMax)))&(Fe>vec4f(0.0));
return select(0u,1u,CA.x)
|select(0u,2u,CA.y)
|select(0u,4u,CA.z)
|select(0u,8u,CA.w)
|select(0u,16u,CB.x)
|select(0u,32u,CB.y)
|select(0u,64u,CB.z)
|select(0u,128u,CB.w);
}

`;function tr(i,e,t,a,r,n="",s=!1,o=!1,l="resolveCoincident"){const c=t!==!0,u=`
if(eP==0){
if(og&&ex>=nearest){
Cm= ${l};
continue;
}
Cm= ${l} &&og&&nearest<=ex+rayRoundoff(ray.o,ex);
nearest=ex;
tMax=nearest;
if(${l}){tMax=min(fm,nearest+rayRoundoff(ray.o,nearest));}
}else{

if(ex<nearest){
nearest=ex;
tMax=min(fm,nearest+rayRoundoff(ray.o,nearest));
}
if(ex>um){continue;}
let Bx=hashedCounter;
hashedCounter=xj;
let material=jh(
i32(ae(bitcast<i32>(oZ.z)).x),index,candidateBarycentric${o?", triangleIndex":""}
);
hashedCounter=Bx;
let catcher=materialsBuffer[material].matType==f32(SHADOW_CATCHER);
let Dl=!og||kk(catcher,sourceInstance,triangleIndex,gr,dS,fu);
if(!Dl){continue;}
gr=catcher;
dS=sourceInstance;
fu=triangleIndex;
}
ao=insIdx;
`,f=`
let oZ=instancesBuffer[insIdx* ${Ce}];
let vertexOffset=vec3i(bitcast<i32>(oZ.y));
for(var k=0;k<primitiveCount;k++){
let triangleIndex=primitiveOffset+k;
${n}
if(triangleIndex==eS&&insIdx==eR){
continue;
}

let r3=bvhBuffer[triangleIndex];
let index=bitcast<vec3i>(r3.xyz)+vertexOffset;
var tri=fP(
vertexPosition(index.x),
vertexPosition(index.y),
vertexPosition(index.z)
);
var ex=0.0;
var kj:vec3f;
var candidateBarycentric:vec3f;
var tF=false;

${e?Hg(t):Ku()}
if(ex>0.0&&ex<=tMax){
${c?t===!1?u:`if(!(${t})){ ${u} }`:""}
Fg=ex;
hitBarycentric=candidateBarycentric;
hitNormal=kj;
hitPosition=o+ex*d;
bH=tF;
og=true;
${i}
}
}
`;return`
var d=ray.d;
var o=ray.o;
${s?"let worldInvD = traversalInverse(ray.d);":""}
var bH=false;
var og=false;
var hitPosition:vec3f;
var hitNormal:vec3f;
var hitBarycentric:vec3f;
var Fg=0.0;
${c?`
let fm=tMax;
var nearest=fm;
var ao=-1;
var um=fm;
var Cm=false;
let xO=hashedCounter;
var xj=xO;
var dS=-1;
var fu=-1;
var gr=false;
for(var eP=0;eP<2;eP++){
nearest=fm;
tMax=fm;
og=false;
`:""}
o=ray.o;
d=ray.d;
var kU=-1;
${s?"var invD = worldInvD;":"var invD = traversalInverse(d);"}

if(bV(o,bvhBuffer[0].xyz,bvhBuffer[1].xyz,invD,tMax)>0.0){
kU=0;
pm[0]=0;
}
while(kU>=0){
let zE=pm[kU];
kU--;
o=ray.o;
d=ray.d;
invD=traversalInverse(d);

let EV=bvhBuffer[zE];
let fE=bitcast<i32>(EV.w);
if(fE>=0){
let left=zE+2;
let right=fE;
let d0=bV(
o,
bvhBuffer[left].xyz,
bvhBuffer[left+1].xyz,
invD,
tMax
);
let d1=bV(
o,
bvhBuffer[right].xyz,
bvhBuffer[right+1].xyz,
invD,
tMax
);

if(d0>d1){
if(d0>0.0){kU++;pm[kU]=left;}
if(d1>0.0){kU++;pm[kU]=right;}
}
else{
if(d1>0.0){kU++;pm[kU]=right;}
if(d0>0.0){kU++;pm[kU]=left;}
}
}
else{
let vS=-fE;

for(
var pR=vS-1;
pR>=0;
pR--
){
let lV=bvhBuffer[zE+2+pR];
let insIdx=bitcast<i32>(lV.x);

let sourceInstance=bitcast<i32>(lV.z);
${s?`      
let box=bitcast<i32>(lV.w);
if(bV(ray.o,bvhBuffer[box].xyz,bvhBuffer[box+1].xyz,worldInvD,tMax)<=0.0){
continue;
}
`:""}      let Dv=bitcast<i32>(lV.y);
let oZ=instancesBuffer[insIdx* ${Ce}];
let w2l=mat4x4<f32>(
instancesBuffer[insIdx* ${Ce} +1],
instancesBuffer[insIdx* ${Ce} +2],
instancesBuffer[insIdx* ${Ce} +3],
instancesBuffer[insIdx* ${Ce} +4]
);
o=(w2l*vec4f(ray.o,1.0)).xyz;
d=(w2l*vec4f(ray.d,0.0)).xyz;
invD=traversalInverse(d);
eo=maxDimension(abs(d));
hp=pP(d,eo);

let gE=bitcast<u32>(oZ.x);
let hT=gE>>30u;
let blasOffset=i32(gE&0x3fffffffu);
let bufferOff=rtUniform.blasOffset;

${(a&8)!==0?`
if(hT==3u){

var tH=-1;
var xJ=0u;
var nQ=0u;

var eK=0x80000000u;
let Cf=select(0u,4u,d.x<0.0)
|select(0u,2u,d.y<0.0)
|select(0u,1u,d.z<0.0);
let uY=7u-Cf;

while(xJ<4096u){
xJ++;

let internalMask=eK&0xffu;
let uT=
mO(eK>>24u)+24u;
eK&=~(1u<<uT);
if((eK&0xff000000u)!=0u){
tH++;

yE[tH]=vec2u(nQ,eK);
}

let slot=(uT-24u)^uY;
let qX=(1u<<slot)-1u;
let relativeIndex=countOneBits(internalMask&qX);
let yB=nQ+relativeIndex;
let node=blasOffset+i32(yB*5u);
let lw=bvhBuffer[node+bufferOff];
let BA=sk(
node,bufferOff,lw,o,invD,tMax
);

eK=0u;
if(BA!=0u){
let gz=bvhBuffer[node+bufferOff+1];
let xp=bitcast<u32>(lw.w)>>24u;
var Ap=0u;
var mv=BA;
while(mv!=0u){
let wX=mO(mv);
mv&=~(1u<<wX);
let zd=select(
bitcast<u32>(gz.z),
bitcast<u32>(gz.w),
wX>=4u
);
let zS=
(zd>>((wX&3u)*8u))&0xffu;
let lB=zS&0x1fu;
let Du=select(
lB,
lB^uY,
lB>=24u
);
let CQ=(zS>>5u)&0x7u;
Ap|=CQ<<Du;
}

nQ=bitcast<u32>(gz.x);
eK=(Ap&0xff000000u)|xp;
let sQ=bitcast<u32>(gz.y);
var sR=Ap&0x00ffffffu;
while(sR!=0u){
let rN=rU(sR);
sR&=~(1u<<rN);
let primitiveCount=1;
let primitiveOffset=bufferOff+blasOffset
+i32(sQ+rN);
${f}
}
}

if((eK&0xff000000u)!=0u){continue;}
if(tH>=0){
let vb=yE[tH];
nQ=vb.x;
eK=vb.y;
tH--;
}
else{break;}
}
}
`:""}

var eq=-1;
if(hT!=3u){
eq=0;

hw[0]=Dv;
}

while(eq>=0){

let node=hw[eq];
eq--;
var primitiveCount=0;
var primitiveOffset=0;

${(a&4)!==0?`
if(hT==2u){
let i=node+bufferOff;
let DC=bvhBuffer[i];
let DD=bvhBuffer[i+1];
let DE=bvhBuffer[i+2];
let DF=bvhBuffer[i+3];
primitiveCount=i32(bitcast<u32>(DE.w));
if(primitiveCount>0){
primitiveOffset=bufferOff+blasOffset
+i32(bitcast<u32>(DF.w));
}
else{
let left=blasOffset+i32(bitcast<u32>(DC.w)*4u);
let right=blasOffset+i32(bitcast<u32>(DD.w)*4u);
let sm=bV(
o,DC.xyz,DD.xyz,invD,tMax
);
let rc=bV(
o,DE.xyz,DF.xyz,invD,tMax
);
if(sm>rc){
if(sm>0.0){
eq++;hw[eq]=left;
}
if(rc>0.0){
eq++;hw[eq]=right;
}
}
else{
if(rc>0.0){
eq++;hw[eq]=right;
}
if(sm>0.0){
eq++;hw[eq]=left;
}
}
}
}
`:""}
${(a&2)!==0?`
if(hT==1u){
let jC=bitcast<u32>(node);
if((jC&0x80000000u)!=0u){
primitiveCount=i32((jC>>23u)&0xffu);
primitiveOffset=bufferOff+blasOffset
+i32(jC&0x007fffffu);
}
else{
let i=node+bufferOff;
let BJ=bvhBuffer[i];
let wR=bvhBuffer[i+1];
let uA=bvhBuffer[i+2];
let rP=bvhBuffer[i+3];
let nodeMin=BJ.xyz;
let eC=vec3f(BJ.w,wR.x,wR.y);
let pq=array<u32,4>(
bitcast<u32>(wR.z),bitcast<u32>(wR.w),
bitcast<u32>(uA.x),bitcast<u32>(uA.y)
);

let negative=invD<vec3f(0.0);
let CE=unpack4x8unorm(bitcast<u32>(select(uA.z,rP.y,negative.x)));
let Ee=unpack4x8unorm(bitcast<u32>(select(rP.y,uA.z,negative.x)));
let CF=unpack4x8unorm(bitcast<u32>(select(uA.w,rP.z,negative.y)));
let Ef=unpack4x8unorm(bitcast<u32>(select(rP.z,uA.w,negative.y)));
let CG=unpack4x8unorm(bitcast<u32>(select(rP.x,rP.w,negative.z)));
let Eg=unpack4x8unorm(bitcast<u32>(select(rP.w,rP.x,negative.z)));
let padding=fL(invD,o);
let qj=max(
max(
(nodeMin.x+CE*eC.x-o.x)*invD.x-vec4f(padding.x),
(nodeMin.y+CF*eC.y-o.y)*invD.y-vec4f(padding.y)
),
(nodeMin.z+CG*eC.z-o.z)*invD.z-vec4f(padding.z)
);
let xE=min(
min(
(nodeMin.x+Ee*eC.x-o.x)*invD.x+vec4f(padding.x),
(nodeMin.y+Ef*eC.y-o.y)*invD.y+vec4f(padding.y)
),
(nodeMin.z+Eg*eC.z-o.z)*invD.z+vec4f(padding.z)
);
var distance=select(xE,qj,qj>vec4f(0.0));
distance=select(
distance,
vec4f(-1.0),
qj>min(xE,vec4f(tMax))
);
var fQ=array<f32,4>(
distance.x,
distance.y,
distance.z,
distance.w
);

for(var order=0;order<4;order++){
var ey=-1.0;
var eI=-1;
for(var child=0;child<4;child++){
if(
pq[child]!=0u&&
fQ[child]>ey
){
ey=fQ[child];
eI=child;
}
}
if(eI>=0&&ey>0.0){
let rp=pq[eI];
var lJ=bitcast<i32>(rp);
if((rp&0x80000000u)==0u){
lJ+=blasOffset;
}
eq++;
hw[eq]=lJ;
fQ[eI]=-1.0;
}
}
}
}
`:""}
${(a&1)!==0?`
if(hT==0u){
let i=node+bufferOff;
let r1=bvhBuffer[i];
let bl=bitcast<i32>(r1.w);

if(bl>=0){
let left=node+2;
let right=bl+blasOffset;
let d0=bV(
o,
bvhBuffer[left+bufferOff].xyz,
bvhBuffer[left+1+bufferOff].xyz,
invD,
tMax
);
let d1=bV(
o,
bvhBuffer[right+bufferOff].xyz,
bvhBuffer[right+1+bufferOff].xyz,
invD,
tMax
);

if(d0>d1){
if(d0>0.0){
eq++;hw[eq]=left;

}
if(d1>0.0){
eq++;hw[eq]=right;

}
}
else{
if(d1>0.0){
eq++;hw[eq]=right;

}
if(d0>0.0){
eq++;hw[eq]=left;

}
}
}
else{
primitiveCount=-bl;
primitiveOffset=i+2;
}
}
`:""}
if(primitiveCount>0){
${f}
}
}
}
}
}
${c?`
if(eP==1){hashedCounter=xj;break;}
if(!Cm){break;}
um=tMax;
xj=hashedCounter;
hashedCounter=xO;
}
`:""}

`}function qg(i,e,t,a){return`
fn uL(ray:Ray,si:ptr<function,SurfaceInteraction>,bounces:i32,doubleSided:bool,iL:bool,resolveCoincident:bool,mode:i32,maximum:f32,eS:i32,eR:i32)->bool{
if(mode==0){(*si).hit=false;}
if(rtUniform.isEmpty>0){return false;}
let kN=min(max(maximum,0.0),RAY_MAX_DISTANCE);
var tMax=select(RAY_MAX_DISTANCE,kN,mode==1);
var eo:i32;var hp:vec3f;
var fT:vec3i;var lf:fP;
${tr(`
if(mode==1){
if(!HAS_ALPHA||lA(i32(ae(bitcast<i32>(oZ.z)).x),index,hitBarycentric,hitPosition,hitNormal,triangleIndex,insIdx)){return true;}
tMax=kN;
}else{
(*si).triangleIndex=triangleIndex;lf=tri;fT=index;
}
`,i,"mode == 1",1,e,"",t,a)}
if(og&&mode==0){
jq(si,lf,hitBarycentric,fT,bH,ao,hitNormal,hitPosition,-1);
}
return false;
}
`}function Yg({perInstanceBounds:i=!1,compactVertices:e=!1,hasDisplacement:t,hasAnisotropyDirections:a=!0,hasCoatNormals:r=!1,blasLayoutMask:n=1,materialHooks:s={},closestName:o="intersectScene",shadowName:l="intersectSceneShadow",bevelName:c="intersectSceneBevel",closestHitHook:u=""}){return`
fn ${o}(ray:Ray,si:ptr<function,SurfaceInteraction>,bounces:i32,doubleSided:bool,iL:bool,resolveCoincident:bool){

(*si).hit=false;

if(rtUniform.isEmpty>0){
return;
}

var tMax=RAY_MAX_DISTANCE;
var eo:i32;
var hp:vec3f;

var fT:vec3i;
var lf:fP;
var eS:i32=(*si).triangleIndex;
let eR=(*si).instanceIndex;

${tr(`
(*si).triangleIndex=triangleIndex;
lf=tri;
fT=index;
`,t,!1,n,a,"",i,e)}

${u}  if(og){
jq(
si,
lf,
hitBarycentric,
fT,
bH,
ao,
hitNormal,
hitPosition,
-1
);
}
}

fn ${c}(ray:Ray,si:ptr<function,SurfaceInteraction>,instanceIndex:i32,maxDistance:f32){
(*si).hit=false;

if(rtUniform.isEmpty>0){
return;
}

let bounces=0;
let doubleSided=true;
let iL=false;
var tMax=maxDistance;
var eo:i32;
var hp:vec3f;
var fT:vec3i;
var lf:fP;
var eS:i32=-1;
let eR=instanceIndex;

${tr(`
(*si).triangleIndex=triangleIndex;
lf=tri;
fT=index;
`,t,!1,n,a,`
if(insIdx!=instanceIndex){
continue;
}
`,i,e,"false")}

if(og){
(*si).instanceIndex=ao;
(*si).normal=hitNormal;
(*si).position=hitPosition;
(*si).materialIndex=i32(ae(bitcast<i32>(instancesBuffer[ao* ${Ce}].z)).x);
iG(
si,
lf,
hitBarycentric,
fT,
bH,
-1
);

let l2w=mat4x4<f32>(
instancesBuffer[ao* ${Ce} +5],
instancesBuffer[ao* ${Ce} +6],
instancesBuffer[ao* ${Ce} +7],
instancesBuffer[ao* ${Ce} +8]
);
let w2l=mat4x4<f32>(
instancesBuffer[ao* ${Ce} +1],
instancesBuffer[ao* ${Ce} +2],
instancesBuffer[ao* ${Ce} +3],
instancesBuffer[ao* ${Ce} +4]
);
let aI=transpose(mat3x3<f32>(
w2l[0].xyz,
w2l[1].xyz,
w2l[2].xyz
));
(*si).faceNormal=normalize(aI*hitNormal);
(*si).vertexNormal=normalize(aI*(*si).vertexNormal);
(*si).normal=normalize(aI*(*si).normal);
${r?"  (*si).coatNormal=normalize(aI*(*si).coatNormal);":""}
if(USE_TANGENT&&dot((*si).tangent,(*si).tangent)>0.0){
(*si).tangent=normalize((l2w*vec4f((*si).tangent,0.0)).xyz);
}
${a?`
(*si).directionTangent=(l2w*vec4f((*si).directionTangent,0.0)).xyz;
(*si).directionBitangent=(l2w*vec4f((*si).directionBitangent,0.0)).xyz;
(*si).geometryTangent=(l2w*vec4f((*si).geometryTangent,0.0)).xyz;
(*si).geometryBitangent=(l2w*vec4f((*si).geometryBitangent,0.0)).xyz;
`:""}
(*si).shadowOffset=(l2w*vec4f((*si).shadowOffset,0.0)).xyz;
(*si).position=(l2w*vec4((*si).position,1.0)).xyz;
}
}

fn ${l}(ray:Ray,lightDistance:f32,lN:i32,lM:i32)->bool{
if(rtUniform.isEmpty>0){
return false;
}

let doubleSided=true;
let kN=min(max(lightDistance,0.0),RAY_MAX_DISTANCE);
var tMax=kN;
var eo:i32;
var hp:vec3f;

let bounces=1;
var iL=false;
var eS:i32=lN;
let eR=lM;

${tr(`
var lh=true;

if(lh){
if(HAS_ALPHA){
let materialIndex=i32(ae(bitcast<i32>(oZ.z)).x);
if(!lA(
materialIndex,
index,
hitBarycentric,
hitPosition,
hitNormal${e?", triangleIndex":""}${s.graph?.opacity?", insIdx":""}
)){

tMax=kN;
lh=false;
}
}
}
if(lh){
return true;
}
`,t,!0,n,a,"",i,e)}

return false;
}

`}function Xg({perInstanceBounds:i=!1,compactVertices:e=!1,hasDisplacement:t,hasAnisotropyDirections:a=!0,hasCoatNormals:r=!1,blasLayoutMask:n=1,sceneIntersections:s="",materialHooks:o={},queryPoints:l=!1}){return`
var<private>pm:array<i32,TLAS_STACK_SIZE>;
var<private>hw:array<i32,BLAS_STACK_SIZE>;
${(n&8)!==0?"var<private>yE:array<vec2u,BLAS_STACK_SIZE>;":""}

${t?Wg:""}
${(n&8)!==0?Vg:""}

struct fP{
p0:vec3f,
p1:vec3f,
p2:vec3f,
};

fn iJ(rad:f32,pos:vec3f,r:Ray)->f32{
let op:vec3f=pos-r.o;
let eps:f32=0.001;
let b:f32=dot(op,r.d);
var det:f32=b*b-dot(op,op)+rad*rad;
if(det<0.0){
return INF;
}

det=sqrt(det);
let t1:f32=b-det;
if(t1>eps){
return t1;
}

let t2:f32=b+det;
if(t2>eps){
return t2;
}

return INF;
}

fn qS(pos:vec3f,u:vec3f,v:vec3f,n:vec3f,r:Ray)->f32{
let dt:f32=dot(r.d,n);
let t:f32=(dot(n,pos)-dot(n,r.o))/dt;

if(t>EPS){
let p:vec3f=r.o+r.d*t;
let vi:vec3f=p-pos;
let a1:f32=dot(u/dot(u,u),vi);
if(a1>=0.0&&a1<=1.0){
let a2:f32=dot(v/dot(v,v),vi);
if(a2>=0.0&&a2<=1.0){
return t;
}
}
}

return INF;
}

fn sphereSolidAnglePdf(origin:vec3f,center:vec3f,radius:f32)->f32{
let am=distance(origin,center);
if(am<=radius){return INV4PI;}
let sinThetaMaxSquared=min(1.0,radius*radius/(am*am));
let cosThetaMax=sqrt(max(0.0,1.0-sinThetaMaxSquared));

let oneMinusCosThetaMax=sinThetaMaxSquared/(1.0+cosThetaMax);
return 1.0/max(TWOPI*oneMinusCosThetaMax,1e-8);
}

fn jz(r:Ray,light:Light,lightSample:ptr<function,LightSampleRec>)->f32{

var d:f32=INF;
(*lightSample).direction=r.d;
(*lightSample).normal=-r.d;
(*lightSample).dist=INF;
(*lightSample).pdf=0.0;
(*lightSample).emission=vec3f(0.0);
(*lightSample).isDelta=false;
var u=light.u;
var v=light.v;
var bR=i32(light.litType);

if(HAS_SCENE_RECT_LIGHT&&bR==RECT_LIGHT){

var pos=light.position-u*0.5-v*0.5;
var normal=normalize(cross(u,v));
if(dot(normal,r.d)>0.0){ 
return INF;
}

d=qS(pos,u,v,normal,r);
if(d<0.0){
d=INF;
}
else{
var cI:f32=dot(-r.d,normal);
let spread=light.radiusOrSpread;
if(cI>=cos(spread*PI/2.0)){
(*lightSample).direction=r.d;
(*lightSample).normal=normal;
(*lightSample).dist=d;
(*lightSample).pdf=(d*d)/(light.area*cI);
(*lightSample).emission=light.emission;
(*lightSample).isDelta=false;
}
else{
d=INF;
}
}
}

else if(HAS_SCENE_DISK_LIGHT&&bR==DISK_LIGHT){
let normal=normalize(cross(u,v));
if(dot(normal,r.d)>=0.0){return INF;}
d=dot(light.position-r.o,normal)/dot(normal,r.d);
let hit=r.o+r.d*d-light.position;let radius=max(length(u),1e-8);
if(d<=EPS||dot(hit,hit)>radius*radius){return INF;}
let cosine=dot(-r.d,normal);(*lightSample).direction=r.d;(*lightSample).normal=normal;(*lightSample).dist=d;
(*lightSample).pdf=d*d/max(light.area*cosine,1e-8);(*lightSample).emission=light.emission;
}

else if(HAS_SCENE_CYLINDER_LIGHT&&bR==CYLINDER_LIGHT){
let axis=normalize(u);let BU=.5*length(u);let oc=r.o-light.position;
let rd=r.d-axis*dot(r.d,axis);let od=oc-axis*dot(oc,axis);
let a=dot(rd,rd);let b=dot(od,rd);let c=dot(od,od)-light.radiusOrSpread*light.radiusOrSpread;
let aV=b*b-a*c;if(a<=1e-12||aV<0.0){return INF;}
let root=sqrt(aV);let near=(-b-root)/a;let far=(-b+root)/a;d=select(far,near,near>EPS);
let AR=dot(oc+r.d*d,axis);if(d<=EPS||abs(AR)>BU){return INF;}
let hit=r.o+r.d*d;let normal=normalize(hit-light.position-axis*AR);let cosine=dot(-r.d,normal);
if(cosine<=0.0){return INF;}(*lightSample).direction=r.d;(*lightSample).normal=normal;(*lightSample).dist=d;
(*lightSample).pdf=d*d/max(light.area*cosine,1e-8);(*lightSample).emission=light.emission;
}

else if(HAS_SCENE_SPHERE_LIGHT&&bR==SPHERE_LIGHT){
if(light.radiusOrSpread<=0.0){
let mG=light.position-r.o;
let projection=dot(mG,r.d);
let bk=mG-projection*r.d;
if(projection<=EPS||dot(bk,bk)>1e-8){
return INF;
}
d=projection;
(*lightSample).direction=r.d;
(*lightSample).normal=-r.d;
(*lightSample).dist=d;
(*lightSample).pdf=1.0;
(*lightSample).isDelta=true;
}
else{
d=iJ(light.radiusOrSpread,light.position,r);
(*lightSample).isDelta=false;
if(d>0.0&&d!=INF){
(*lightSample).direction=r.d;
(*lightSample).dist=d;
(*lightSample).normal=normalize(
r.o+r.d*d-light.position
);
(*lightSample).pdf=sphereSolidAnglePdf(
r.o,
light.position,
light.radiusOrSpread
);
}
}
if(d<0.0){
d=INF;
}
else{
(*lightSample).direction=r.d;
(*lightSample).dist=d;
(*lightSample).emission=select(
light.emission,
light.emission/max(d*d,1e-8),
light.radiusOrSpread<=0.0
);
}
}

else if(HAS_SCENE_SPOT_LIGHT&&bR==SPOT_LIGHT){
if(light.radiusOrSpread<=0.0){
let mG=light.position-r.o;
let projection=dot(mG,r.d);
let bk=mG-projection*r.d;
if(projection<=EPS||dot(bk,bk)>1e-8){
return INF;
}
d=projection;
(*lightSample).direction=r.d;
(*lightSample).normal=-r.d;
(*lightSample).dist=d;
(*lightSample).pdf=1.0;
(*lightSample).isDelta=true;
}
else{
d=iJ(light.radiusOrSpread,light.position,r);
(*lightSample).isDelta=false;
}
if(d!=INF){
let DI=r.o+d*r.d;
let pV=evaluateSpotEmissionMultiplier(light,normalize(r.o-DI));
if(pV<=0.0){return INF;}
if(light.radiusOrSpread>0.0){
(*lightSample).direction=r.d;
(*lightSample).dist=d;
(*lightSample).normal=normalize(
r.o+r.d*d-light.position
);
(*lightSample).pdf=sphereSolidAnglePdf(r.o,light.position,light.radiusOrSpread);
}
(*lightSample).emission=light.emission*pV*select(
1.0,
1.0/max(d*d,1e-8),
light.radiusOrSpread<=0.0
);
}
}

else if(bR!=RECT_LIGHT&&bR!=SPHERE_LIGHT&&bR!=SPOT_LIGHT){

d=INF;
}

return d;
}

fn gb(m0:vec3i,m1:vec3i,m2:vec3i,bary:vec3f)->i32{
let m00=ae(m0.x);
let m01=ae(m0.y);
let m02=ae(m0.z);
let m10=ae(m1.x);
let m11=ae(m1.y);
let m12=ae(m1.z);
let m20=ae(m2.x);
let m21=ae(m2.y);
let m22=ae(m2.z);
var w00=m00.y*bary.x;
var w01=m01.y*bary.x;
var w02=m02.y*bary.x;
var w10=m10.y*bary.y;
var w11=m11.y*bary.y;
var w12=m12.y*bary.y;
var w20=m20.y*bary.z;
var w21=m21.y*bary.z;
var w22=m22.y*bary.z;

var iA=w00+w01+w02+w10+w11+w12+w20+w21+w22;

w00=w00/iA;
w01=w01/iA+w00;
w02=w02/iA+w01;
w10=w10/iA+w02;
w11=w11/iA+w10;
w12=w12/iA+w11;
w20=w20/iA+w12;
w21=w21/iA+w20;
w22=w22/iA+w21;

let rand=cA(0u);
var qT:f32;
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
return i32(qT);
}

fn kk(catcher:bool,instance:i32,triangle:i32,gr:bool,dS:i32,fu:i32)->bool{
if(catcher!=gr){return!catcher;}
return instance<dS||(instance==dS&&triangle<fu);
}

fn jh(
mP:i32,
index:vec3i,
bary:vec3f${e?", record: i32":""}
)->i32{
${e?"return rO(mP,record);":`
let m0=vec3i(attrBuffers[index.x*ATTR_STRIDE+MATERIALINDEX_OFF]${a?".xyz":""});
let m1=vec3i(attrBuffers[index.y*ATTR_STRIDE+MATERIALINDEX_OFF]${a?".xyz":""});
let m2=vec3i(attrBuffers[index.z*ATTR_STRIDE+MATERIALINDEX_OFF]${a?".xyz":""});
if(m0.x>0||m1.x>0||m2.x>0){
return gb(m0,m1,m2,bary);
}
return mP;
`}
}

${a?`
fn fe(normal:vec3f,dp1:vec3f,dp2:vec3f,rX:vec2f,rY:vec2f,input:vec4f)->mat2x3f{
let determinant=rX.x*rY.y-rX.y*rY.x;
var t=input.xyz;
var b=vec3f(0.0);

var sign=select(input.w,0.0,abs(input.w)>1.5);
if(abs(determinant)>1e-12){
let dt=(dp1*rY.y-dp2*rX.y)/determinant;
let db=(dp2*rX.x-dp1*rY.x)/determinant;
if(dot(t,t)<1e-8){t=dt;}
if(sign==0.0){sign=select(1.0,-1.0,dot(cross(normal,dt),db)<0.0);}
}
t-=normal*dot(normal,t);
if(dot(t,t)<1e-8){
let jP=select(-1.0,1.0,normal.z>=0.0);
let factor=-1.0/(jP+normal.z);
let xy=normal.x*normal.y*factor;
t=vec3f(1.0+jP*normal.x*normal.x*factor,jP*xy,-jP*normal.x);
b=vec3f(xy,jP+normal.y*normal.y*factor,-normal.y);
}
else{t=normalize(t);b=normalize(cross(normal,t));}
return mat2x3f(t,b*select(1.0,-1.0,sign<0.0));
}

`:""}
fn iG(
si:ptr<function,SurfaceInteraction>,
tri:fP,
bary:vec3f,
index:vec3i,
bH:bool,
gm:i32
){
(*si).hit=true;

let material=materialsBuffer[(*si).materialIndex];
let uvProjection=i32(material.uvProjection);

let i0=index.x;
let i1=index.y;
let i2=index.z;
(*si).vertexColor=vec3f(1.0);
if(USE_VERTEX_COLOR){
(*si).vertexColor=bary.x*vertexColor(i0)
+bary.y*vertexColor(i1)
+bary.z*vertexColor(i2);
}
let tc=uvProjection== ${Jt.spherical};

var normal:vec3f=(*si).normal;
var ij:vec3f;
var n0=vec3f(0.0);
var n1=vec3f(0.0);
var n2=vec3f(0.0);

if(!bH||tc){
n0=vertexNormal(i0);
n1=vertexNormal(i1);
n2=vertexNormal(i2);
ij=normalize(bary.x*n0+bary.y*n1+bary.z*n2);
if(!bH){
normal=ij;
}
}

var uv:vec2f;
var uv0:vec2f;
var uv1:vec2f;
var uv2:vec2f;
var cP=vec2f(0.0);
if(USE_UV){
uv0=vertexUv(i0);
uv1=vertexUv(i1);
uv2=vertexUv(i2);
uv=bary.x*uv0+bary.y*uv1+bary.z*uv2;
if(USE_UV1){
let secondaryUv0=vertexUv1(i0);
let secondaryUv1=vertexUv1(i1);
let secondaryUv2=vertexUv1(i2);
cP=bary.x*secondaryUv0
+bary.y*secondaryUv1
+bary.z*secondaryUv2;
}
}

if(USE_TANGENT){
let t0=hk(i0).xyz;
let t1=hk(i1).xyz;
let t2=hk(i2).xyz;
(*si).tangent=normalize(bary.x*t0+bary.y*t1+bary.z*t2);
}

if(gm>=0){
(*si).materialIndex=gm;
}
else{
(*si).materialIndex=jh(
(*si).materialIndex,
index,
bary${e?", (*si).triangleIndex":""}
);
}

if(uvProjection>0){

uv=hK(uvProjection,(*si).position,select(normal,ij,tc));
cP=uv;
}

uv=uv*material.uvScale;
cP=cP*material.uvScale;

if(uvProjection== ${Jt.triplanar}){
uv=fract(uv);
}

${a?`
${r?"  (*si).coatNormal=normal;":""}
let directionMaterial=materialsBuffer[(*si).materialIndex];
if(${o.graph?`directionMaterial._padding1 ${o.graph.interpreter?"!=":">"} 0.0|| `:""}directionMaterial.anisotropyMapIndex>=0.0${o.materialXNormals?" || fract(directionMaterial.normalMapIndex) > 0.25":""} ||directionMaterial.specularAnisotropyRotation!=0.0||directionMaterial.coatAnisotropyRotation!=0.0${r?" || directionMaterial.coatWeight > 0.0":""}){
let dp1=tri.p0-tri.p2;
let dp2=tri.p1-tri.p2;
var aX=vec4f(0.0);
if(USE_TANGENT){
aX=bary.x*hk(i0)
+bary.y*hk(i1)
+bary.z*hk(i2);
}
let fB=fe(normal,dp1,dp2,uv0-uv2,uv1-uv2,aX);
(*si).geometryTangent=fB[0];
(*si).geometryBitangent=fB[1];
var gW=fB;
if(USE_UV1&&directionMaterial.anisotropyMapIndex>=0.0&&mapInfo[i32(directionMaterial.anisotropyMapIndex)+NUM_MAPS*2].x>0.5){
let a=vertexUv1(i0);
let b=vertexUv1(i1);
let c=vertexUv1(i2);
gW=fe(normal,dp1,dp2,a-c,b-c,select(aX,vec4f(0.0),aX.w==0.0));
}
(*si).directionTangent=gW[0];
(*si).directionBitangent=gW[1];
${r?`
if(USE_COAT_NORMAL_MAPS&&directionMaterial.coatNormalMapIndex>=0.0){
let mX=i32(directionMaterial.coatNormalMapIndex);
var ps=fB;
if(USE_UV1&&mapInfo[mX+NUM_MAPS*2].x>0.5){
let a=vertexUv1(i0);
let b=vertexUv1(i1);
let c=vertexUv1(i2);
ps=fe(normal,dp1,dp2,a-c,b-c,
select(aX,vec4f(0.0),aX.w==0.0));
}

let decoded=sampleMap(mX,getMapUvSet(mX,uv,
select(cP,uv,uvProjection>0))).rgb*2.0-1.0;
let mapped=ps[0]*decoded.x*directionMaterial.coatNormalScale.x
+ps[1]*decoded.y*directionMaterial.coatNormalScale.y+normal*decoded.z;
if(dot(mapped,mapped)>1e-12){(*si).coatNormal=normalize(mapped);}
}
`:""}
}

`:""}
(*si).normal=normal;
(*si).vertexNormal=normal;
(*si).shadowOffset=vec3f(0.0);
if(!bH){

let geometricNormal=normalize(cross(tri.p1-tri.p0,tri.p2-tri.p0));
let mE=bary.x*n0+bary.y*n1+bary.z*n2;
let a=dot(n2-n0,tri.p0-tri.p2);
let b=dot(n2-n1,tri.p1-tri.p2);
let c=dot(n1-n0,tri.p1-tri.p0);
var h=a*bary.x*(bary.x-1.0)
+(a+b+c)*bary.x*bary.y
+b*bary.y*(bary.y-1.0);
if(dot(mE,geometricNormal)>0.0){
var h0=max(max(dot(tri.p1-tri.p0,n0),dot(tri.p2-tri.p0,n0)),0.0);
var h1=max(max(dot(tri.p0-tri.p1,n1),dot(tri.p2-tri.p1,n1)),0.0);
var h2=max(max(dot(tri.p0-tri.p2,n2),dot(tri.p1-tri.p2,n2)),0.0);
h0=max(dot(tri.p0-(*si).position,n0)+h0,0.0);
h1=max(dot(tri.p1-(*si).position,n1)+h1,0.0);
h2=max(dot(tri.p2-(*si).position,n2)+h2,0.0);
h=max(min(min(h0,h1),h2),h*0.5);
}
else{
var h0=max(max(dot(tri.p0-tri.p1,n0),dot(tri.p0-tri.p2,n0)),0.0);
var h1=max(max(dot(tri.p1-tri.p0,n1),dot(tri.p1-tri.p2,n1)),0.0);
var h2=max(max(dot(tri.p2-tri.p0,n2),dot(tri.p2-tri.p1,n2)),0.0);
h0=max(dot((*si).position-tri.p0,n0)+h0,0.0);
h1=max(dot((*si).position-tri.p1,n1)+h1,0.0);
h2=max(dot((*si).position-tri.p2,n2)+h2,0.0);
h=min(-min(min(h0,h1),h2),h*0.5);
}
(*si).shadowOffset=mE*h;
}
(*si).uv=uv;
(*si).uv1=cP;
if(USE_NORMAL_MAPS){
let dp1=tri.p0-tri.p2;
let dp2=tri.p1-tri.p2;
let rX=uv0-uv2;
let rY=uv1-uv2;
(*si).normal=sd(
(*si).materialIndex,uv,normal,dp1,dp2,rX,rY
);
}
}

struct eY{
t:f32,
barycentric:vec3f,
};

fn gH(o:vec3f,d:vec3f,tri:fP,eo:i32,hp:vec3f,tMax:f32)->eY{
var ti:eY;

var p0t=tri.p0-o;
var p1t=tri.p1-o;
var p2t=tri.p2-o;

if(eo==0){
p0t=p0t.yzx;
p1t=p1t.yzx;
p2t=p2t.yzx;
}else if(eo==1){
p0t=p0t.zxy;
p1t=p1t.zxy;
p2t=p2t.zxy;
}

p0t=vec3f(p0t.xy+hp.xy*p0t.z,p0t.z);
p1t=vec3f(p1t.xy+hp.xy*p1t.z,p1t.z);
p2t=vec3f(p2t.xy+hp.xy*p2t.z,p2t.z);

var e=vec3f(
p1t.x*p2t.y-p1t.y*p2t.x,
p2t.x*p0t.y-p2t.y*p0t.x,
p0t.x*p1t.y-p0t.y*p1t.x
);

if(DEPTH_QUERY_MODE){

let xc=abs(vec3f(p1t.x*p2t.y,p2t.x*p0t.y,p0t.x*p1t.y))
+abs(vec3f(p1t.y*p2t.x,p2t.y*p0t.x,p0t.y*p1t.x));
e=select(e,vec3f(0.0),abs(e)<=xc*1e-6);
}

if(any(e<vec3f(0))&&any(e>vec3f(0))){
return ti;
}

let det=e.x+e.y+e.z;
if(DEPTH_QUERY_MODE&&det==0.0){return ti;}

p0t.z*=hp.z;
p1t.z*=hp.z;
p2t.z*=hp.z;
let wQ=(e.x*p0t.z+e.y*p1t.z+e.z*p2t.z);

if(abs(wQ)>abs(tMax*det)){
return ti;
}

let yT=1./det;
ti.t=wQ*yT;
ti.barycentric=e*yT;

return ti;
}

override DEPTH_QUERY_MODE:bool=false;

fn traversalInverse(d:vec3f)->vec3f{
if(!DEPTH_QUERY_MODE){return 1.0/d;}
return 1.0/select(d,select(vec3f(1e-20),vec3f(-1e-20),d<vec3f(0.0)),abs(d)<vec3f(1e-20));
}

fn fL(invD:vec3f,o:vec3f)->vec3f{
if(!DEPTH_QUERY_MODE){return vec3f(0.0);}
return abs(invD)*max(vec3f(1.0),abs(o))*1e-6;
}

fn bV(o:vec3f,Ec:vec3f,Eb:vec3f,invD:vec3f,tMax:f32)->f32{
let Dq=(Ec-o)*invD;
let Dr=(Eb-o)*invD;
let padding=fL(invD,o);
let qj=min(Dq,Dr)-padding;
let xE=max(Dq,Dr)+padding;
let t0=max(qj.x,max(qj.y,qj.z));
let t1=min(xE.x,min(xE.y,xE.z));
return select(select(t1,t0,t0>0.0),-1.0,(t0>t1||t0>tMax));
}

fn maxDimension(v:vec3f)->i32{
return select(select(2,1,v.y>v.z),select(2,0,v.x>v.z),v.x>v.y);
}

fn pP(d:vec3f,eo:i32)->vec3f{

if(eo==0){
return vec3f(-d.y,-d.z,1.0)/d.x;
}else if(eo==1){
return vec3f(-d.z,-d.x,1.0)/d.y;
}else{
return vec3f(-d.x,-d.y,1.0)/d.z;
}
}

fn jq(
si:ptr<function,SurfaceInteraction>,
lf:fP,
hitBarycentric:vec3f,
fT:vec3i,
bH:bool,
ao:i32,
hitNormal:vec3f,
hitPosition:vec3f,
gm:i32
){
(*si).instanceIndex=ao;
(*si).barycentrics=hitBarycentric.xy;
(*si).normal=hitNormal;
(*si).position=hitPosition;
(*si).materialIndex=i32(ae(
bitcast<i32>(instancesBuffer[ao* ${Ce}].z)
).x);

iG(
si,
lf,
hitBarycentric,
fT,
bH,
gm
);

let l2w=mat4x4<f32>(
instancesBuffer[ao* ${Ce} +5],
instancesBuffer[ao* ${Ce} +6],
instancesBuffer[ao* ${Ce} +7],
instancesBuffer[ao* ${Ce} +8]
);
let w2l=mat4x4<f32>(
instancesBuffer[ao* ${Ce} +1],
instancesBuffer[ao* ${Ce} +2],
instancesBuffer[ao* ${Ce} +3],
instancesBuffer[ao* ${Ce} +4]
);
let aI=transpose(mat3x3<f32>(
w2l[0].xyz,
w2l[1].xyz,
w2l[2].xyz
));

(*si).faceNormal=normalize(aI*hitNormal);
(*si).vertexNormal=normalize(aI*(*si).vertexNormal);
(*si).normal=normalize(aI*(*si).normal);
${r?"  (*si).coatNormal=normalize(aI*(*si).coatNormal);":""}
if(USE_TANGENT&&dot((*si).tangent,(*si).tangent)>0.0){
(*si).tangent=normalize((l2w*vec4f((*si).tangent,0.0)).xyz);
}
${a?`
(*si).directionTangent=(l2w*vec4f((*si).directionTangent,0.0)).xyz;
(*si).directionBitangent=(l2w*vec4f((*si).directionBitangent,0.0)).xyz;
(*si).geometryTangent=(l2w*vec4f((*si).geometryTangent,0.0)).xyz;
(*si).geometryBitangent=(l2w*vec4f((*si).geometryBitangent,0.0)).xyz;
`:""}
(*si).shadowOffset=(l2w*vec4f((*si).shadowOffset,0.0)).xyz;
(*si).position=(l2w*vec4((*si).position,1.0)).xyz;
}

${Xu(a,e,o)}

${l?qg(t,a,i,e)+`
`:""}${s||Yg({materialHooks:o,perInstanceBounds:i,compactVertices:e,hasDisplacement:t,hasAnisotropyDirections:a,hasCoatNormals:r,blasLayoutMask:n})}`}const Kg=`
const CAMERA_PIXEL=0u;
const CAMERA_LENS=1u;
const CAMERA_WAVELENGTH=2u;
const CAMERA_BEVEL_BASE=3u;
const LIGHT_SELECT=0u;
const LIGHT_POSITION=1u;
const BSDF_LOBE=2u;
const BSDF_DIRECTION=3u;
const MEDIUM_CHANNEL=4u;
const MEDIUM_DISTANCE=5u;
const PHASE_DIRECTION=6u;
const RUSSIAN_ROULETTE=7u;
const BOUNCE_STRIDE=64u;

var<private>aK:vec2u;
var<private>aw:u32;
var<private>samplingBounce:u32=0u;
var<private>hashedCounter:u32=0u;
fn cM(mJ:u32)->u32{
var x=mJ;
x^=x>>16u;x*=0x7feb352du;
x^=x>>15u;x*=0x846ca68bu;
return x^(x>>16u);
}
fn ak(a:u32,b:u32)->u32{
return cM(a^cM(b+0x9e3779b9u));
}
fn kb(mJ:u32,seed:u32)->u32{
var x=mJ+seed;
x^=x*0x6c50b47cu;x^=x*0xb82f1e52u;
x^=x*0xc7afe638u;x^=x*0x8d22f6e6u;
return x;
}
fn zm(x:u32,seed:u32)->u32{
return reverseBits(kb(reverseBits(x),seed));
}

fn wN(mJ:u32)->u32{
var r=reverseBits(mJ);
${ag.map(([i,e])=>`r^=(r<< ${i}u)&0x${e.toString(16)}u;`).join(`
  `)}
return r;
}
fn El(index:u32,seed:u32)->vec2f{
let i=zm(index,ak(seed,0u));
let x=reverseBits(kb(i,ak(seed,1u)));
let y=zm(wN(i),ak(seed,2u));
return vec2f(f32(x>>8u),f32(y>>8u))*(1.0/16777216.0);
}
fn Au(p:vec2u)->u32{
var v=p&vec2u(255u);
v=(v|(v<<vec2u(4u)))&vec2u(0x0f0fu);
v=(v|(v<<vec2u(2u)))&vec2u(0x3333u);
v=(v|(v<<vec2u(1u)))&vec2u(0x5555u);
return v.x|(v.y<<1u);
}
${ig.map((i,e)=>`const Z_PERM_${e} = ${i}u;`).join(`
`)}
fn mM(AA:u32)->u32{
let group=AA>>2u;
var word=Z_PERM_5;
${[0,1,2,3,4].map(i=>`word=select(word,Z_PERM_${i},group== ${i}u);`).join(`
  `)}
return(word>>((AA&3u)*8u))&255u;
}
fn uB(nr:u32,dim:u32,logSPP:u32)->u32{
let odd=logSPP&1u;
let BN=8u+((logSPP+1u)>>1u);
var result=0u;
for(var digit=i32(BN)-1;digit>=i32(odd);digit--){
let shift=2u*u32(digit)-odd;

var yR=0u;
if(shift<30u){yR=nr>>(shift+2u);}
let AA=(cM(yR^(0x55555555u*dim))>>24u)%24u;
let d=(nr>>shift)&3u;
result|=((mM(AA)>>(2u*d))&3u)<<shift;
}
if(odd!=0u){
result|=(nr&1u)^(cM((nr>>1u)^(0x55555555u*dim))&1u);
}
return result;
}

fn bb(slot:u32)->u32{
return CAMERA_BEVEL_BASE+u32(BEVEL_SAMPLES)+samplingBounce*BOUNCE_STRIDE+slot;
}
fn lightDim(candidate:u32,slot:u32)->u32{
if(candidate==0u){
if(slot==2u){return bb(8u);}
return bb(slot);
}
return bb(9u+(candidate-1u)*3u+slot);
}

var<private>iB:vec4u;
var<private>iC:u32;
var<private>gs:bool=false;
var<private>dw:bool=false;
var<private>dT:u32;
var<private>hx:u32;
var<private>fv:vec2f;
fn dM(dim:u32){

let mp=aK.x+aK.y*u32(rtUniform.outputSize.x);
let key=vec4u(dim,aw,mp,rtUniform.sequenceSeed);
if(gs&&all(iB==key)&&iC==rtUniform.zSobolLogSPP){return;}
iB=key;iC=rtUniform.zSobolLogSPP;
gs=true;dw=false;
var seed=ak(ak(mp,dim),rtUniform.sequenceSeed);
var index=aw;
if(SAMPLING_PATTERN==1){
var logSPP=rtUniform.zSobolLogSPP;
if(index==0u){logSPP=0u;}
else{index-=1u;}

var kM=index>>logSPP;
let mask=(1u<<logSPP)-1u;
let nr=(Au(aK)<<logSPP)|(index&mask);
index=uB(nr,dim,logSPP);
let tile=aK>>vec2u(8u);
seed=ak(ak(dim,rtUniform.sequenceSeed),ak(tile.x,tile.y));

if(aw!=0u){kM+=1u;}
seed=ak(seed,kM);
}
dT=zm(index,ak(seed,0u));
hx=seed;
let x=reverseBits(kb(dT,ak(seed,1u)));
fv.x=f32(x>>8u)*(1.0/16777216.0);
}
fn nG(dim:u32)->vec2f{
dM(dim);
if(!dw){
let y=zm(wN(dT),ak(hx,2u));
fv.y=f32(y>>8u)*(1.0/16777216.0);
dw=true;
}
return EPS+(1.0-2.0*EPS)*fv;
}
fn sample1D(dim:u32)->f32{
if(SAMPLING_PATTERN==2){return EPS+(1.0-2.0*EPS)*rand();}
dM(dim);
return EPS+(1.0-2.0*EPS)*fv.x;
}
fn sample2D(dim:u32)->vec2f{
if(SAMPLING_PATTERN==2){
let x=sample1D(dim);let y=sample1D(dim);
return vec2f(x,y);
}
return nG(dim);
}

fn cA(slot:u32)->f32{
let dim=ak(ak(samplingBounce,slot),hashedCounter)|0x80000000u;
hashedCounter+=1u;
if(SAMPLING_PATTERN==2){return EPS+(1.0-2.0*EPS)*rand();}

let mp=aK.x+aK.y*u32(rtUniform.outputSize.x);
let seed=ak(ak(mp,dim),rtUniform.sequenceSeed);
let i=zm(aw,ak(seed,0u));
let x=reverseBits(kb(i,ak(seed,1u)));
return EPS+(1.0-2.0*EPS)*(f32(x>>8u)*(1.0/16777216.0));
}
`,Zg=`
var<private>s0:vec4u;

fn gc(p:vec2u,frame:i32){

s0=vec4u(p,u32(frame),u32(p.x)+u32(p.y));
}

fn DP(){
s0=s0*1664525u+1013904223u;
s0.x+=s0.y*s0.w;s0.y+=s0.z*s0.x;s0.z+=s0.x*s0.y;s0.w+=s0.y*s0.z;
s0=s0^(s0>>vec4(16u));
s0.x+=s0.y*s0.w;s0.y+=s0.z*s0.x;s0.z+=s0.x*s0.y;s0.w+=s0.y*s0.z;
}

fn rand()->f32{
DP();return f32(s0.x)/f32(0xffffffffu);
}

`;function Zu(i,e,t,a,r=!1){const n=r?`${t}[(rtUniform.loopUnrollGuard-4u)&1u]`:t,s=Object.fromEntries(Object.keys(a).map(o=>[o,i?`${n}.${o}`:o]));return{refs:s,declarations:i?`struct ${e} { ${Object.entries(a).map(([o,l])=>`${o}: ${l},`).join(`
`)} };
var<private> ${t}: ${r?`array<${e},2>`:e};
`:"",init(o,l,c,u){return i?`${s[o]} = ${l};`:`${c?"let":"var"} ${s[o]}${u?`: ${a[o]}`:""} = ${l};`}}}function zr(i=!1){return i?"pendingSceneQuery[(rtUniform.loopUnrollGuard - 4u) & 1u]":"pendingSceneQuery"}function Jg(i=!1,e=!1){const t=zr(i);return`
struct PendingSceneQuery{
ray:Ray,
maximum:f32,
triangle:i32,
instance:i32,
kind:i32,
pending:bool,
occluded:bool,
contribution:vec3f,
${e?`  radianceSpecular: vec3f,
`:""}  weight:f32,
};
var<private>pendingSceneQuery: ${i?"array<PendingSceneQuery, 2>":"PendingSceneQuery"};

fn mw(ray:Ray,maximum:f32,triangle:i32,instance:i32,kind:i32){
${t}.ray=ray;
${t}.maximum=maximum;
${t}.triangle=triangle;
${t}.instance=instance;
${t}.kind=kind;
${t}.pending=true;
${e?`  ${t}.radianceSpecular=vec3f(0.0);
`:""}}
`}function Ju(i=!0,e=!1,t=!1,a="",r=!1,n=!1,s=!1,o=!1,l=!1,c=!1){l&&=o;const u=zr(l),f={originalFace:"vec3f",ndv1:"f32",ffnormal:"vec3f",mediumSampled:"bool"};l?(f.scattering="ScatteringWork",f.discrete="bool"):f.prepared="OpenPbrPreparedBsdf";const h=Zu(o,"MaterialQueryState","materialQueryState",f,o),{originalFace:d,ndv1:p,ffnormal:g,mediumSampled:m}=h.refs,_=l?"prepared":h.refs.prepared,v=`!${_}.material.thinWalled&
(abs(${_}.material.relativeIor-1.0)<=1e-6)&
(${_}.probabilities[OPENPBR_LOBE_TRANSMISSION]>=1.0-1e-6)`,y=`rH(si,*ma, ${_},path, ${g},!${m}${o?l?", false":", resume":""})`;return h.declarations+`
struct qM{
ray:Ray,
maxDistance:f32,
triangleIndex:i32,
contribution:vec3f,
${c?`  radianceSpecular:vec3f,
`:""}  

risTarget:f32,
lightSelectionPmf:f32,
valid:bool,
}

fn wj(
si:ptr<function,SurfaceInteraction>,
ma:OpenPbrResolvedMaterial,
path:ptr<function,Path>,
ffnormal:vec3f,
isSurface:bool,
lightSample:LightSampleRec,
f:vec3f,
${c?`  CY:vec3f,
`:""}  scatteringPdf:f32,
dH:ptr<function,qM>
)->bool{
(*dH).valid=false;
(*dH).lightSelectionPmf=0.0;
(*dH).risTarget=0.0;
var Li=lightSample.emission;

let lightDir=lightSample.direction;${t?`
if(isSurface&&isCausticSpecular(ma)){
var connection=*path;
causticAdvance(&connection,ma,dot(ffnormal,lightDir)<0.0,true);
if(causticHitOwned(connection,lightSample.sourceType!=0u,true)){return false;}
}`:""}
let uI=-(*path).ray.d;
let lightPdf=lightSample.pdf;
let lightSelectionPmf=lightSample.selectionPmf;

${e?`var cosThetaL=dot(ffnormal,lightDir);
if(isSurface&&ma.coatNormalEnabled){cosThetaL=dot(ma.geometricNormal,lightDir);}`:"let cosThetaL = dot(ffnormal, lightDir);"}

if((lightPdf<=0.0)|(lightSelectionPmf<=0.0)|
(max(max(Li.x,Li.y),Li.z)<=0.0)){
return false;
}

if((scatteringPdf<=0.0)|(max(max(f.x,f.y),f.z)<=0.0)){
return false;
}

var pS:Ray;
var cB=(*si).position;
if(isSurface&&dot((*si).faceNormal,lightDir)*dot((*si).faceNormal,(*path).ray.d)>0.0){

cB-=lightDir*surfaceRayRoundoff((*si).position,(*path).ray.o);
}else if(isSurface){
cB=offsetSurfaceRay((*si).position,(*si).faceNormal,lightDir,(*path).ray.o);
let shadowTerminatorCutoff=0.1;
var dL=dot((*si).normal,lightDir);
${e?"    if(ma.coatNormalEnabled){dL=dot((*si).faceNormal,lightDir);}":""}
let geometricNormal=select(
(*si).faceNormal,
-(*si).faceNormal,
dL<0.0
);
dL=abs(dL);
let jv=dot(geometricNormal,lightDir);
let sw=select(
clamp(1.0-jv/shadowTerminatorCutoff,0.0,1.0),
clamp(
2.0-(jv+dL)/shadowTerminatorCutoff,
0.0,
1.0
),
dL<shadowTerminatorCutoff
);
cB+=(*si).shadowOffset*sw;
}

var oS=lightDir;
var qn=lightSample.dist-dot(cB-(*si).position,lightDir);
if(lightSample.sourceType==1u){
let zK=
(*si).position+lightSample.direction*lightSample.dist;
let uM=offsetSurfaceRay(zK,lightSample.normal,-lightDir,(*si).position);
let ve=uM-cB;
qn=length(ve);
oS=normalize(ve);
}
initRay(&pS,cB,oS);

if(isSurface&(cosThetaL<0.0)&(lightSample.sourceType==0u)){
let background=gn(pS);
Li=background.rgb*background.a;
}
if(SPECTRAL${n?" && rtUniform.dispersionWavelengths == 1":""}){
Li=sampling_spectral_rgb_filter(Li,(*si).spectralChannel);
}

let misWeight=select(
Ay(lightPdf,scatteringPdf),
1.0,
lightSample.isDelta
);
if(misWeight>0.0){
let mI=Li*f/lightPdf*(*path).beta;
(*dH).risTarget=max(
dot(max(mI*lightSelectionPmf,vec3f(0.0)), ${n?"select(luminance, vec3f(1.0 / 3.0), SPECTRAL && rtUniform.dispersionWavelengths != 1)":"luminance"}),
0.0
);
(*dH).ray=pS;
(*dH).maxDistance=qn;
(*dH).triangleIndex=(*si).triangleIndex;
(*dH).contribution=misWeight*mI;${n?`
if(SPECTRAL&&rtUniform.dispersionWavelengths!=1){
(*dH).contribution=sampling_spectral_rgb_filter((*dH).contribution,(*si).spectralChannel);
}`:""}
${c?`    if(isSurface&&(*path).fromEye){
(*dH).radianceSpecular=misWeight*(Li*CY/lightPdf*(*path).beta);
if(SPECTRAL){
(*dH).radianceSpecular=sampling_spectral_rgb_filter((*dH).radianceSpecular,(*si).spectralChannel);
}
}
`:""}    (*dH).lightSelectionPmf=lightSelectionPmf;
(*dH).valid=true;
return true;
}
return false;
}

struct ScatteringWork{
direction:vec3f,
response:vec3f,
pdf:f32,
transmission:bool,
${c?`  specularFraction:vec3f,
`:""}}

fn rH(
si:ptr<function,SurfaceInteraction>,
ma:OpenPbrResolvedMaterial,
prepared:OpenPbrPreparedBsdf,
path:ptr<function,Path>,
ffnormal:vec3f,
isSurface:bool${o?", resume: bool":""}
)->ScatteringWork{
let candidateCount=neeCandidateCount();
var selected:qM;
selected.valid=false;
var qg=0.0;
var oH=0.0;
var result:ScatteringWork;
// The final iteration samples the continuation after NEE${l?"":" and its shadow ray"}.

// optical graph.${l?` Structured BSDF/phase dimensions are independent of

`:` Keep all random draws and visibility queries in their
`}
for(var event= ${o&&!l?"select(0u, candidateCount, resume)":"0u"};event<=candidateCount;event++){
let continuation=event==candidateCount;
var lightSample:LightSampleRec;
var lightDir:vec3f;
var scatteringPdf=0.0;
var response=vec3f(0.0);
${c?`    var nD=vec3f(0.0);
`:""}    var discrete=false;
if(continuation){
var lH=1.0;
var valid=selected.valid;
if(candidateCount>1u){
valid=valid&(qg>0.0);
if(valid){
lH=selected.lightSelectionPmf*oH/
(f32(candidateCount)*qg);
}
}
${o?`      if(valid&&!resume){
${u}.contribution=selected.contribution;
${u}.weight=lH;
mw(selected.ray,selected.maxDistance,selected.triangleIndex,(*si).instanceIndex,1);
${c?`        ${u}.radianceSpecular=selected.radianceSpecular;
`:""}${l?"":"        return result;"}
}
${l?"":`      if(resume&&!${u}.occluded){(*path).li+= ${u}.contribution* ${u}.weight;${c?`
if((*path).fromEye){cu+= ${u}.radianceSpecular* ${u}.weight;}
`:""} }`}
`:`      if(valid&&!intersectSceneShadow(selected.ray,selected.maxDistance,selected.triangleIndex,(*si).instanceIndex)){
${t?`        var connection=*path;
if(isSurface&&isCausticSpecular(ma)){causticAdvance(&connection,ma,dot(ffnormal,selected.ray.d)<0.0,true);}
connection.beta=vec3f(1.0);causticHotRecord(connection,selected.contribution*lH,0u);
`:""}        (*path).li+=selected.contribution*lH;
${c?`        if((*path).fromEye){cu+=selected.radianceSpecular*lH;}
`:""}      }
`}      if(!isSurface){
result.direction=ei(-(*path).ray.d,
(*si).mediumAnisotropy,sample2D(bb(PHASE_DIRECTION)));
result.pdf=bf(
dot(result.direction,-(*path).ray.d),(*si).mediumAnisotropy);
return result;
}
let BZ=vec3f(sample2D(bb(BSDF_DIRECTION)),sample1D(bb(BSDF_LOBE)));
discrete=!prepared.material.thinWalled&
(abs(prepared.material.relativeIor-1.0)<=1e-6)&
(prepared.probabilities[OPENPBR_LOBE_TRANSMISSION]>=1.0-1e-6);
if(discrete){
lightDir=openpbr_to_world(prepared.basis,-prepared.viewLocal);
response=bh(prepared.material)*cD(prepared,
${e?"select(-prepared.viewLocal.z, dot(prepared.coatBasis.normal, lightDir), prepared.material.coatNormalEnabled)":"-prepared.viewLocal.z"});
scatteringPdf=1.0;
result.transmission=true;
}else{
var roughness=1.0;var specular=false;var diffuse=true;
var lobe=u32(OPENPBR_LOBE_DIFFUSE);

var transmission=false;
if(!kH(prepared,BZ,&lightDir,&transmission,
&roughness,&specular,&diffuse,&lobe)){return result;}
result.transmission=transmission;
}
}else{
let pT= ${s?"mx_nee_random(event)":"vec3f(sample2D(lightDim(event, 1u)), sample1D(lightDim(event, 0u)))"};
qc((*si).position,pT,event,candidateCount,&lightSample);
lightDir=lightSample.direction;
if((lightSample.pdf<=0.0)|(lightSample.selectionPmf<=0.0)|
(max(max(lightSample.emission.x,lightSample.emission.y),lightSample.emission.z)<=0.0)){continue;}
${e?`var cosThetaL=dot(ffnormal,lightDir);
if(isSurface&ma.coatNormalEnabled){cosThetaL=dot(ma.geometricNormal,lightDir);}`:"let cosThetaL=dot(ffnormal,lightDir);"}
if(isSurface&(cosThetaL<=0.0)&(ma.transmissionWeight<=0.0)&(ma.subsurfaceWeight<=0.0)){continue;}
}
if(!discrete){
if(isSurface){
response=openpbr_eval_prepared(prepared,lightDir,&scatteringPdf);
${c?`        if((*path).fromEye){
nD=nA(prepared,lightDir);
}
`:""}      }else{
scatteringPdf=bf(
dot(-(*path).ray.d,lightDir),(*si).mediumAnisotropy);
response=vec3f(scatteringPdf);
}
}
if(continuation){
result.direction=lightDir;result.response=response;result.pdf=scatteringPdf;
${c?`      result.specularFraction=clamp(nD/max(response,vec3f(1e-20)),vec3f(0.0),vec3f(1.0));
`:""}      return result;
}
var candidate:qM;
let yw=wj(si,ma,path,ffnormal,isSurface,
lightSample,response, ${c?"nD, ":""}scatteringPdf,&candidate);
if(!yw){continue;}
if(candidateCount==1u){
selected=candidate;
continue;
}
let mA=candidate.risTarget/max(candidate.lightSelectionPmf,1e-20);
if(!(mA>0.0)|(mA!=mA)){continue;}
oH+=mA;
if(!selected.valid||
tS(event)*oH<=mA){
selected=candidate;
qg=candidate.risTarget;
}
}
return result;
}

fn emissiveHitMisWeight(
si:ptr<function,SurfaceInteraction>,
path:ptr<function,Path>
)->f32{${t?`
if(causticHitOwned(*path,true,true)){return 0.0;}`:""}

let rr=dot((*si).faceNormal,-(*path).ray.d);
if(rr<=0.0&&materialsBuffer[(*si).materialIndex].doubleSided<0.5){return 0.0;}
if((*path).fromEye|(rtUniform.lightWeightTotal<=0.0)|
(i32(materialsBuffer[(*si).materialIndex].matType)==UNLIT)){
return 1.0;
}
let samplingLuminance=dot(
materialsBuffer[(*si).materialIndex].emission,
luminance
);
if((samplingLuminance<=0.0)|(rr<=0.0)){
return 1.0;
}
let xN=distance((*si).position,(*path).ray.o);
let lightPdf=samplingLuminance/rtUniform.lightWeightTotal*
xN*xN/max(rr,1e-8);
return gU((*path).scatteringPdf,lightPdf);
}

${e?`
fn eZ(input:vec3f,face:vec3f,view:vec3f)->vec3f{
let front=dot(face,view)>=0.0;
let BQ=select(-face,face,front);
let wh=select(-input,input,front);
if((dot(input,face)<=0.0)|(dot(wh,view)<=1e-6)){return BQ;}
return wh;
}
`:""}
fn SampleMaterial(
si:ptr<function,SurfaceInteraction>,
ma:ptr<function,OpenPbrResolvedMaterial>,
path:ptr<function,Path>${o?", resume: bool":""}
){
${o?`  var crossedBoundary=false;
if(!resume){
`:""}${e?`
${h.init("originalFace","(*si).faceNormal",!0,!1)}
let pZ=(*si).normal;
`:""}
${h.init("ndv1","-dot((*si).faceNormal, (*path).ray.d)",!1,!0)}
var ze:f32=-dot((*si).normal,(*path).ray.d);
if((((*ma).transmissionWeight>0.0)|((*ma).subsurfaceWeight>0.0))&(*ma).thinWalled){

if(${p} <0.0){
(*si).faceNormal=-(*si).faceNormal;
${p} =-${p};
}
if(ze<0.0){
(*si).normal=-(*si).normal;
ze=-ze;
}
}

var uq:bool=(${p} >=0.0)&(ze<0.0);
var ndv:f32=select(ze, ${p},uq);
var N:vec3f=select((*si).normal,(*si).faceNormal,uq);

(*ma).inside=(ndv<=0.0)&!(*ma).thinWalled;

(*ma).relativeIor=select((*ma).specularIor,(1.0/(*ma).specularIor),ndv>0.0);
${h.init("ffnormal","select(-N, N, ndv >= 0.0)",!1,!1)}
${e?`
if((*ma).coatNormalEnabled){
let view=-(*path).ray.d;
let gX=dot(${d},view);
(*ma).geometricNormal=select(-${d}, ${d},gX>=0.0);
${g} =eZ(pZ, ${d},view);
(*ma).coatNormal=eZ((*si).coatNormal, ${d},view);
(*ma).inside=(gX<=0.0)&!(*ma).thinWalled;
(*ma).relativeIor=select((*ma).specularIor,1.0/(*ma).specularIor,(gX>0.0)|(*ma).thinWalled);
}
`:""}

(*path).scatteringIsDelta=false;
${h.init("mediumSampled","false",!1,!1)}
${o?"":"  var crossedBoundary = false;"}
let mediumType=(*si).mediumType;
${o?"":`
var scatteringPdf:f32;
var cO:vec3f;`}

if(HAS_MEDIUM){
let d=distance((*si).position,(*path).ray.o);
let rh=(*path).ray.o;
let extinction=(*si).mediumExtinction;
let scattering=min((*si).mediumScattering,extinction);
let zc=max(max(extinction.x,extinction.y),extinction.z);
if((mediumType>0)&(zc>0.0)){

let qU=min(i32(sample1D(bb(MEDIUM_CHANNEL))*3.0),2);
let gw=extinction[qU];
let jO=select(
d,
min(-log(max(sample1D(bb(MEDIUM_DISTANCE)),1e-7))/gw,d),
gw>0.0
);
${m} =jO<d;
let transmittance=exp(-extinction*jO);
let density=select(
transmittance,
extinction*transmittance,
${m}
);
let mediumPdf=max((density.x+density.y+density.z)/3.0,1e-8);
if(${m}){
(*path).beta*=transmittance*scattering/mediumPdf;

if(all((*path).beta==vec3f(0.0))){(*path).abort=true;return;}

(*path).ray.o=rh+jO*(*path).ray.d;
(*si).position=(*path).ray.o;

(*si).triangleIndex=-1;
(*si).instanceIndex=-1;
}
else{
(*path).beta*=transmittance/mediumPdf;

if(all((*path).beta==vec3f(0.0))){(*path).abort=true;return;}
}
}
}

if(!${m}){

var surfaceEmission=(*ma).emission;
if(SPECTRAL){
surfaceEmission=sampling_spectral_rgb_filter(surfaceEmission,(*si).spectralChannel);
}
${t?`    let pI=emissiveHitMisWeight(si,path);
causticHotRecord(*path,pI*surfaceEmission,1u);causticEmitterRecord(*si,*path,pI,surfaceEmission);
(*path).li+=pI*surfaceEmission*(*path).beta;`:"    (*path).li += emissiveHitMisWeight(si, path) * surfaceEmission * (*path).beta;"}
}
if((*ma).materialType==UNLIT){
(*path).abort=true;
return;
}

${o&&!l?h.init("prepared","OpenPbrPreparedBsdf()",!1,!1):"var prepared: OpenPbrPreparedBsdf;"}
if(!${m}){
${i?`
(*ma).directionTangent=(*si).directionTangent;
(*ma).directionBitangent=(*si).directionBitangent;
(*ma).geometryTangent=(*si).geometryTangent;
(*ma).geometryBitangent=(*si).geometryBitangent;
`:""}
${_} =cf((*si).tangent,*ma,-(*path).ray.d, ${g});
}
${l?`  ${h.refs.scattering} = ${y};
${h.refs.discrete} = ${v};
`:""}${o?`  }${l?` else{
if(!${u}.occluded){(*path).li+= ${u}.contribution* ${u}.weight;${c?`
if((*path).fromEye){cu+= ${u}.radianceSpecular* ${u}.weight;}
`:""} }
}`:""}
var scatteringPdf:f32;
var cO:vec3f;
`:""}${a}${r?`  if(!${m}){let value=(*path).beta*vM(*si,${_},(*path).fromEye,!(*path).causticHasReceiver);causticEstimateRecord(value,1u);(*path).li+=value;}
`:""}  let lC= ${l?h.refs.scattering:y};
${o?`  if(${u}.pending){return;}
`:""}  cO=lC.direction;
scatteringPdf=lC.pdf;
${c?`  if((*path).fromEye){
hJ=lC.specularFraction;
dk=(*path).li;
}
`:""}  if(!${m}){
let f=lC.response;
let isNextRefraction=lC.transmission;

if(!(scatteringPdf>0.0)|
!all(f==f)|!all(abs(f)<vec3f(3.402823e38))|
(dot(cO,cO)<0.5)){
(*path).scatteringPdf=0.0;
(*path).abort=true;
return;
}

(*path).scatteringIsDelta= ${l?h.refs.discrete:v};
${t?`    causticAdvance(path,*ma,isNextRefraction,true);
`:""}    (*path).beta*=f/scatteringPdf;

if(all((*path).beta==vec3f(0.0))){(*path).abort=true;return;}

crossedBoundary=isNextRefraction&!(*ma).thinWalled;
(*path).isNextRefraction=isNextRefraction;
let aL=(*path).ray.o;
if(isNextRefraction){
(*path).ray.o=aq((*si).position,cO,aL);
}else{
(*path).ray.o=offsetSurfaceRay((*si).position, ${e?d:"(*si).faceNormal"},cO,aL);
}
}
(*path).scatteringPdf=scatteringPdf;
(*path).ray.d=cO;
if(${m}){${t?`
causticAdvance(path,*ma,false,false);`:""}
(*path).isNextRefraction=false;
}

(*path).fromEye=false;

if(HAS_MEDIUM){

if(!${m} &crossedBoundary&((*ma).mediumType>0)){
if(${p} >=0.0){

(*si).mediumType=(*si).materialIndex+1;
(*si).mediumExtinction=(*ma).mediumExtinction;
(*si).mediumScattering=(*ma).mediumScattering;
(*path).scatteringMediumEntered=(*path).scatteringMediumEntered||any((*ma).mediumScattering>vec3f(0.0));
(*si).mediumAnisotropy=(*ma).mediumAnisotropy;
}
else if((*si).mediumType==(*si).materialIndex+1){
(*si).mediumType=0;
(*si).mediumExtinction=vec3f(0.0);
(*si).mediumScattering=vec3f(0.0);
(*si).mediumAnisotropy=0.0;
}
}
}
}
`}Ju();function Qg(i=!1,e=!1,t=!1){return`
fn fq(light:Light,gd:vec3f,kJ:vec2f,lightSample:ptr<function,LightSampleRec>){
let jW=light.position-gd;
let am=length(jW);
if(light.radiusOrSpread<=0.0){

if(am<=1e-6){
(*lightSample).direction=vec3f(0.0,0.0,1.0);
(*lightSample).normal=vec3f(0.0,0.0,-1.0);
(*lightSample).dist=0.0;
(*lightSample).pdf=1.0;
(*lightSample).emission=vec3f(0.0);
(*lightSample).isDelta=true;
return;
}
(*lightSample).direction=jW/am;
(*lightSample).normal=-(*lightSample).direction;
(*lightSample).dist=am;
(*lightSample).pdf=1.0;
(*lightSample).emission=light.emission/
max(am*am,1e-8);
(*lightSample).isDelta=true;
return;
}
let radius=max(light.radiusOrSpread,1e-6);
(*lightSample).isDelta=false;
var hM:vec3f;

if(am<=radius){
let z=1.0-2.0*kJ.x;
let dN=sqrt(max(0.0,1.0-z*z));
let azimuth=TWOPI*kJ.y;
hM=vec3f(
dN*cos(azimuth),
dN*sin(azimuth),
z
);
(*lightSample).pdf=INV4PI;
}
else{
let zA=jW/am;
let sinThetaMaxSquared=min(
1.0,
radius*radius/(am*am)
);
let cosThetaMax=sqrt(max(0.0,1.0-sinThetaMaxSquared));

let oneMinusCosThetaMax=sinThetaMaxSquared/(1.0+cosThetaMax);
let ns=kJ.x*oneMinusCosThetaMax;
let cI=1.0-ns;
let sinTheta=sqrt(max(0.0,ns*(2.0-ns)));
let azimuth=TWOPI*kJ.y;
var tangent:vec3f;
var bitangent:vec3f;
sampling_orthonormal_basis(zA,&tangent,&bitangent);
hM=zA*cI
+tangent*(sinTheta*cos(azimuth))
+bitangent*(sinTheta*sin(azimuth));
(*lightSample).pdf=1.0/max(
TWOPI*oneMinusCosThetaMax,
1e-8
);
}

let jX=dot(hM,jW);
let uK=dot(jW,jW);
let aV=jX*jX
-uK+radius*radius;
let cV=jX-sqrt(max(0.0,aV));
let cK=jX+sqrt(max(0.0,aV));
(*lightSample).dist=select(cK,cV,cV>1e-6);
(*lightSample).direction=hM;
let yi=gd+hM*(*lightSample).dist;
(*lightSample).normal=normalize(yi-light.position);
(*lightSample).emission=light.emission;
}

fn bI(
light:Light,
surfacePoint:vec3f,
lowerLeft:vec3f,
result:ptr<function,LightSampleRec>
){
if(light.textureIndex<0.0){
return;
}
let width=length(light.u);
let height=length(light.v);
let ev=surfacePoint-lowerLeft;
let uv=vec2f(
dot(ev,light.u/width)/width,
dot(ev,light.v/height)/height
);
(*result).emission*=sampleMap(i32(light.textureIndex),uv).rgb;
}

fn lZ(
light:Light,
shadingPoint:vec3f,
samplePoint:vec2f,
result:ptr<function,LightSampleRec>
){
let normal=normalize(cross(light.u,light.v));
let lowerLeft=light.position-0.5*(light.u+light.v);
let spread=clamp(light.radiusOrSpread,0.0,1.0);

if(spread<=0.001){
let hg=dot(normal,shadingPoint-light.position);
let surfacePoint=shadingPoint-normal*hg;
let ev=surfacePoint-lowerLeft;
let width=length(light.u);
let height=length(light.v);
let uv=vec2f(
dot(ev,light.u/width)/width,
dot(ev,light.v/height)/height
);
if(hg<=0.0||any(uv<vec2f(0.0))||any(uv>vec2f(1.0))){
(*result).emission=vec3f(0.0);
(*result).pdf=0.0;
return;
}
(*result).direction=-normal;
(*result).dist=hg;
(*result).normal=normal;
(*result).emission=light.emission;
(*result).pdf=1.0;
(*result).isDelta=true;
bI(light,surfacePoint,lowerLeft,result);
return;
}

let surfacePoint=lowerLeft
+light.u*samplePoint.x
+light.v*samplePoint.y;
let offset=surfacePoint-shadingPoint;
let ap=dot(offset,offset);
(*result).dist=sqrt(ap);
(*result).direction=offset/(*result).dist;
(*result).normal=normal;
let aW=dot(-(*result).direction,normal);
let sN=cos(0.5*PI*spread);
if(aW<=0.0||aW<sN){
(*result).emission=vec3f(0.0);
(*result).pdf=0.0;
return;
}
(*result).emission=light.emission;
(*result).pdf=ap/max(light.area*aW,1e-8);
bI(light,surfacePoint,lowerLeft,result);
}

fn lY(light:Light,shadingPoint:vec3f,samplePoint:vec2f,result:ptr<function,LightSampleRec>){
let r=sqrt(samplePoint.x);
let phi=TWOPI*samplePoint.y;
let surfacePoint=light.position+light.u*(r*cos(phi))+light.v*(r*sin(phi));
let normal=normalize(cross(light.u,light.v));
let offset=surfacePoint-shadingPoint;
let ap=dot(offset,offset);
(*result).dist=sqrt(ap);
(*result).direction=offset/max((*result).dist,1e-8);
(*result).normal=normal;
let aW=dot(-(*result).direction,normal);
if(aW<=0.0){(*result).emission=vec3f(0.0);(*result).pdf=0.0;return;}
(*result).emission=light.emission;
(*result).pdf=ap/max(light.area*aW,1e-8);
}

fn jb(light:Light,shadingPoint:vec3f,samplePoint:vec2f,result:ptr<function,LightSampleRec>){
let axis=normalize(light.u);
let wG=normalize(light.v);
let AE=normalize(cross(axis,wG));
let phi=TWOPI*samplePoint.y;
let normal=wG*cos(phi)+AE*sin(phi);
let surfacePoint=light.position+light.u*(samplePoint.x-0.5)+normal*light.radiusOrSpread;
let offset=surfacePoint-shadingPoint;
let ap=dot(offset,offset);
(*result).dist=sqrt(ap);
(*result).direction=offset/max((*result).dist,1e-8);
(*result).normal=normal;
let aW=dot(-(*result).direction,normal);
if(aW<=0.0){(*result).emission=vec3f(0.0);(*result).pdf=0.0;return;}
(*result).emission=light.emission;
(*result).pdf=ap/max(light.area*aW,1e-8);
}

fn gY(
light:Light,
result:ptr<function,LightSampleRec>
){
(*result).direction=normalize(-light.u);
(*result).normal=-(*result).direction;
(*result).emission=light.emission;
(*result).dist=INF;
(*result).pdf=1.0;
(*result).isDelta=true;
}

fn mb(
light:Light,
shadingPoint:vec3f,
samplePoint:vec2f,
result:ptr<function,LightSampleRec>
){
fq(light,shadingPoint,samplePoint,result);
let surfacePoint=shadingPoint+(*result).direction*(*result).dist;
let ec=normalize(shadingPoint-surfacePoint);
(*result).emission*=evaluateSpotEmissionMultiplier(light,ec);
}

fn sampleAnalyticLight(
light:Light,
shadingPoint:vec3f,
samplePoint:vec2f,
result:ptr<function,LightSampleRec>
){
let bR=i32(light.litType);
if(HAS_SCENE_RECT_LIGHT&&bR==RECT_LIGHT){
lZ(light,shadingPoint,samplePoint,result);
return;
}
if(HAS_SCENE_SPHERE_LIGHT&&bR==SPHERE_LIGHT){
fq(light,shadingPoint,samplePoint,result);
return;
}
if(HAS_SCENE_SPOT_LIGHT&&bR==SPOT_LIGHT){
mb(light,shadingPoint,samplePoint,result);
return;
}
if(HAS_SCENE_DIRECTIONAL_LIGHT&&bR==DIRECTIONAL_LIGHT){
gY(light,result);
return;
}
if(HAS_SCENE_DISK_LIGHT&&bR==DISK_LIGHT){
lY(light,shadingPoint,samplePoint,result);
return;
}
if(HAS_SCENE_CYLINDER_LIGHT&&bR==CYLINDER_LIGHT){
jb(light,shadingPoint,samplePoint,result);
}
}

fn jM(kJ:vec2f,lightSample:ptr<function,LightSampleRec>){
var uv:vec2f;

var pdf:f32;
let direction=sJ(kJ,&uv,&pdf);
(*lightSample).pdf=pdf;
(*lightSample).direction=direction;
(*lightSample).emission=textureLinear(envMap,uv).rgb;
(*lightSample).dist=INF;
}

fn loadLightSamplingTexel(jR:i32)->vec4f{
let width=rtUniform.lightSamplingTextureWidth;
return textureLoad(
lightSamplingData,
vec2i(jR%width,jR/width),
0
);
}

fn getEmissiveTriangle(index:i32)->EmissiveTriangle{
let offset=index* ${i?7:6};
let a=loadLightSamplingTexel(offset);
let b=loadLightSamplingTexel(offset+1);
let c=loadLightSamplingTexel(offset+2);
let d=loadLightSamplingTexel(offset+3);
let e=loadLightSamplingTexel(offset+4);
let f=loadLightSamplingTexel(offset+5);
return EmissiveTriangle(
a.xyz,a.w,
b.xyz,b.w,
c.xyz,c.w,
d.xy,d.zw,e.xy,
e.zw,f.xy,f.zw
);
}

fn yM(index:i32)->LightChoice{
let data=loadLightSamplingTexel(rtUniform.lightChoiceTexelOffset+index);
return LightChoice(
data.x,
bitcast<i32>(data.y),
bitcast<i32>(data.z),
bitcast<i32>(data.w)
);
}

fn fb(qH:i32,index:i32)->LightChoice{
return yM(qH+index);
}

fn ki(
rnd:vec3f,
candidateIndex:u32,
candidateCount:u32
)->vec3f{
var lm=rnd;
let count=max(candidateCount,1u);
lm.z=(rnd.z+f32(min(candidateIndex,count-1u)))/
f32(count);
return lm;
}

fn pe(
triangle:EmissiveTriangle,${i?`
  instanceIndex: i32,`:""}
gd:vec3f,
kJ:vec2f,
lightSample:ptr<function,LightSampleRec>
){
let zC=sqrt(kJ.x);
let barycentric=vec3f(
1.0-zC,
zC*(1.0-kJ.y),
zC*kJ.y
);
let uX=
barycentric.x*triangle.p0+
barycentric.y*triangle.p1+
barycentric.z*triangle.p2;
let uv=
barycentric.x*triangle.uv0+
barycentric.y*triangle.uv1+
barycentric.z*triangle.uv2;
let cP=
barycentric.x*triangle.secondaryUv0+
barycentric.y*triangle.secondaryUv1+
barycentric.z*triangle.secondaryUv2;
let normal=normalize(cross(triangle.p1-triangle.p0,triangle.p2-triangle.p0));
(*lightSample).direction=uX-gd;
(*lightSample).dist=length((*lightSample).direction);
if((*lightSample).dist<=EPS){
(*lightSample).emission=vec3f(0.0);
(*lightSample).pdf=0.0;
return;
}
(*lightSample).direction/=(*lightSample).dist;
(*lightSample).normal=normal;
let rr=dot(normal,-(*lightSample).direction);
if(rr<=0.0){
(*lightSample).emission=vec3f(0.0);
(*lightSample).pdf=0.0;
return;
}
(*lightSample).emission=getMaterialEmission(
i32(triangle.materialIndex),uv,cP
);
${t?`  (*lightSample).emission=mx_nee_lookup(i32(triangle.materialIndex),(*lightSample).emission);
`:e?`  (*lightSample).emission=mx_emission(i32(triangle.materialIndex),uv*materialsBuffer[i32(triangle.materialIndex)].uvScale,cP*materialsBuffer[i32(triangle.materialIndex)].uvScale,uX,${i?"instanceIndex":"-1"},(*lightSample).emission);
`:""}  (*lightSample).selectionPmf=triangle.selectionPmf;
(*lightSample).pdf=triangle.selectionPmf*
((*lightSample).dist*(*lightSample).dist)/
max(triangle.area*rr,1e-8);
}

fn iv(
gd:vec3f,
rnd:vec3f,
qH:i32,
choiceCount:i32,
qG:f32,
lightSample:ptr<function,LightSampleRec>
){
(*lightSample).emission=vec3f(0.0);
(*lightSample).pdf=0.0;
(*lightSample).selectionPmf=0.0;
(*lightSample).dist=INF;
(*lightSample).isDelta=false;
(*lightSample).sourceType=0u;
(*lightSample).sourceIndex=0xffffffffu;
if(choiceCount<=0){
return;
}

let mB=rnd.z*f32(choiceCount);
let column=min(i32(mB),choiceCount-1);
let lL=fb(qH,column);
let kL=select(
lL.aliasIndex,
column,
fract(mB)<lL.probability
);
let choice=fb(qH,kL);
if(USE_ENVMAP&&choice.sourceType== ${Ja}){
(*lightSample).sourceType=0u;
(*lightSample).sourceIndex=u32(choice.sourceIndex);
jM(rnd.xy,lightSample);
(*lightSample).selectionPmf=rtUniform.envLightPmf;
(*lightSample).pdf*=rtUniform.envLightPmf;
}
else if(choice.sourceType== ${ga}){
(*lightSample).sourceType=2u;
(*lightSample).sourceIndex=u32(choice.sourceIndex);
let light=analyticLights[choice.sourceIndex];
sampleAnalyticLight(light,gd,rnd.xy,lightSample);
(*lightSample).selectionPmf=light.selectionPmf;
(*lightSample).pdf*=light.selectionPmf;
}
else if(HAS_SCENE_EMISSIVE_LIGHT&&choice.sourceType== ${ji}){
(*lightSample).sourceType=1u;
(*lightSample).sourceIndex=u32(choice.sourceIndex);
pe(
getEmissiveTriangle(choice.sourceIndex),${i?`
      i32(loadLightSamplingTexel(choice.sourceIndex*7+6).x),`:""}
gd,
rnd.xy,
lightSample
);
}
(*lightSample).selectionPmf*=qG;
(*lightSample).pdf*=qG;
}

fn sampleLight(
gd:vec3f,
rnd:vec3f,
lightSample:ptr<function,LightSampleRec>,
yg:bool
){
iv(
gd,
rnd,
0,
rtUniform.lightChoiceCount,
1.0,
lightSample
);
}

fn qc(
gd:vec3f,
rnd:vec3f,
candidateIndex:u32,
candidateCount:u32,
lightSample:ptr<function,LightSampleRec>
){
${t?`  mx_nee_candidate = candidateIndex;
`:""}  iv(
gd,
ki(rnd,candidateIndex,candidateCount),
0,
rtUniform.lightChoiceCount,
1.0,
lightSample
);
${t?`  mx_nee_candidate = 0xffffffffu;
`:""}}
${t?`
struct NeeGraphPoint{materialIndex:i32,instanceIndex:i32,uv:vec2f,uv1:vec2f,position:vec3f}

fn neeGraphPoint(rnd:vec3f,candidateIndex:u32,candidateCount:u32,point:ptr<function,NeeGraphPoint>)->bool{
let choiceCount=rtUniform.lightChoiceCount;
if(choiceCount<=0){return false;}
let lm=ki(rnd,candidateIndex,candidateCount);
let mB=lm.z*f32(choiceCount);
let column=min(i32(mB),choiceCount-1);
let lL=fb(0,column);
let choice=fb(0,select(lL.aliasIndex,column,fract(mB)<lL.probability));
if(!HAS_SCENE_EMISSIVE_LIGHT||choice.sourceType!= ${ji}){return false;}
let triangle=getEmissiveTriangle(choice.sourceIndex);
let zC=sqrt(lm.x);
let b=vec3f(1.0-zC,zC*(1.0-lm.y),zC*lm.y);
let materialIndex=i32(triangle.materialIndex);
let scale=materialsBuffer[materialIndex].uvScale;
(*point).materialIndex=materialIndex;
(*point).instanceIndex= ${i?"i32(loadLightSamplingTexel(choice.sourceIndex*7+6).x)":"-1"};
(*point).uv=(b.x*triangle.uv0+b.y*triangle.uv1+b.z*triangle.uv2)*scale;
(*point).uv1=(b.x*triangle.secondaryUv0+b.y*triangle.secondaryUv1+b.z*triangle.secondaryUv2)*scale;
(*point).position=b.x*triangle.p0+b.y*triangle.p1+b.z*triangle.p2;
return true;
}
`:""}`}const Ll=[0,1,2,3,4,5,6];function Qu(i=!0,e=!1,t={},a=!1){const r=!!(t.graph||t.materialXNormals);return`
const OPENPBR_LOBE_FUZZ:i32=0;
const OPENPBR_LOBE_COAT:i32=1;
const OPENPBR_LOBE_METAL:i32=2;
const OPENPBR_LOBE_SPECULAR:i32=3;
const OPENPBR_LOBE_TRANSMISSION:i32=4;
const OPENPBR_LOBE_DIFFUSE:i32=5;
const OPENPBR_LOBE_SUBSURFACE:i32=6;
const OPENPBR_LOBE_COUNT:i32= ${Ll.length};

struct OpenPbrBasis{
tangent:vec3f,
bitangent:vec3f,
normal:vec3f,
};

struct OpenPbrPreparedBsdf{
material:OpenPbrResolvedMaterial,
basis:OpenPbrBasis,
${i?`
coatBasis:OpenPbrBasis,
directionFrames:bool,
`:""}
${e?"    coatViewLocal:vec3f,":""}
viewLocal:vec3f,
diffuseColor:vec3f,
specularEtaTOverEtaI:f32,
refractionEtaTOverEtaI:f32,
transmissionReflectionIor:f32,
thinFilmExteriorIor:f32,
thinFilmBaseIor:f32,
specularAlpha:f32,
diffuseSpecularEnergyCompensation:f32,
coatBaseScale:vec3f,
metalMsScale:vec3f,
metalMsFactor:f32,
metalMsProbability:f32,

dielectricMsReflectionScale:vec3f,
dielectricMsTransmissionScale:vec3f,
dielectricMsViewLoss:f32,
dielectricMsReflectionRatio:f32,
dielectricMsProbability:f32,

weights:array<f32,OPENPBR_LOBE_COUNT>,
probabilities:array<f32,OPENPBR_LOBE_COUNT>,
};

fn aD(color:vec3f)->f32{
return dot(color,vec3f(0.212671,0.715160,0.072169));
}

fn bL(bA:f32)->f32{
let value=(bA-1.0)/(bA+1.0);
return value*value;
}

fn bi(
bA:f32,
specularWeight:f32
)->f32{
let zt=min(
bL(bA)*specularWeight,
0.9999
);
let zB=sqrt(zt);
let oa=(1.0+zB)/(1.0-zB);
return select(oa,1.0/oa,bA<1.0);
}

fn af(cI:f32,relativeIor:f32)->f32{
if(abs(relativeIor-1.0)<1e-6){
return 0.0;
}
return sampling_dielectric_fresnel(cI,relativeIor);
}

fn aG(ior:f32)->f32{
if(ior<1.0){
return 15.0-((1.0/ior-1.0)/1.5)*15.0;
}
return 16.0+((ior-1.0)/1.5)*15.0;
}

fn F(yC:i32,row:i32)->f32{
return textureLoad(openPbrEnergyLut,vec2i(yC,row),0).r;
}

fn ha(
dY:f32,
bS:f32,
ju:f32
)->f32{
let bC=clamp(dY,0.0,31.0);
let aM=clamp(bS,0.0,31.0);
let bw=clamp(ju,0.0,31.0);
let em=i32(floor(bC));
let aR=i32(floor(aM));
let cR=i32(floor(bw));
let ja=min(em+1,31);
let cn=min(aR+1,31);
let fA=min(cR+1,31);
let cr=bC-f32(em);
let cG=aM-f32(aR);
let mZ=bw-f32(cR);

let Cn=F(cR,em*32+aR);
let Co=F(fA,em*32+aR);
let Cp=F(cR,em*32+cn);
let Cq=F(fA,em*32+cn);
let Cr=F(cR,ja*32+aR);
let Cs=F(fA,ja*32+aR);
let Ct=F(cR,ja*32+cn);
let Cu=F(fA,ja*32+cn);
let v00=mix(Cn,Cr,cr);
let v01=mix(Co,Cs,cr);
let v10=mix(Cp,Ct,cr);
let v11=mix(Cq,Cu,cr);
return mix(
mix(v00,v10,cG),
mix(v01,v11,cG),
mZ
);
}

fn hH(dY:f32,bS:f32)->f32{
let bC=clamp(dY,0.0,31.0);
let aM=clamp(bS,0.0,31.0);
let em=i32(floor(bC));
let aR=i32(floor(aM));
let ja=min(em+1,31);
let cn=min(aR+1,31);
let cr=bC-f32(em);
let cG=aM-f32(aR);
let v00=F(aR,1024+em);
let v01=F(cn,1024+em);
let v10=F(aR,1024+ja);
let v11=F(cn,1024+ja);
return mix(
mix(v00,v10,cr),
mix(v01,v11,cr),
cG
);
}

fn eE(
dY:f32,
bS:f32,
ju:f32
)->f32{
let bC=clamp(dY,0.0,31.0);
let aM=clamp(bS,0.0,31.0);
let bw=clamp(ju,0.0,31.0);
let em=i32(floor(bC));
let aR=i32(floor(aM));
let cR=i32(floor(bw));
let ja=min(em+1,31);
let cn=min(aR+1,31);
let fA=min(cR+1,31);
let cr=bC-f32(em);
let cG=aM-f32(aR);
let mZ=bw-f32(cR);

let Cn=F(cR, ${ri} +em*32+aR);
let Co=F(fA, ${ri} +em*32+aR);
let Cp=F(cR, ${ri} +em*32+cn);
let Cq=F(fA, ${ri} +em*32+cn);
let Cr=F(cR, ${ri} +ja*32+aR);
let Cs=F(fA, ${ri} +ja*32+aR);
let Ct=F(cR, ${ri} +ja*32+cn);
let Cu=F(fA, ${ri} +ja*32+cn);
let v00=mix(Cn,Cr,cr);
let v01=mix(Co,Cs,cr);
let v10=mix(Cp,Ct,cr);
let v11=mix(Cq,Cu,cr);
return mix(
mix(v00,v10,cG),
mix(v01,v11,cG),
mZ
);
}

fn eD(dY:f32,bS:f32)->f32{
let bC=clamp(dY,0.0,31.0);
let aM=clamp(bS,0.0,31.0);
let em=i32(floor(bC));
let aR=i32(floor(aM));
let ja=min(em+1,31);
let cn=min(aR+1,31);
let cr=bC-f32(em);
let cG=aM-f32(aR);
let v00=F(aR, ${ki} +em);
let v01=F(cn, ${ki} +em);
let v10=F(aR, ${ki} +ja);
let v11=F(cn, ${ki} +ja);
return mix(
mix(v00,v10,cr),
mix(v01,v11,cr),
cG
);
}

fn fi(dY:f32,bS:f32)->f32{
let bC=clamp(dY,0.0,31.0);
let aM=clamp(bS,0.0,31.0);
let em=i32(floor(bC));
let aR=i32(floor(aM));
let ja=min(em+1,31);
let cn=min(aR+1,31);
let cr=bC-f32(em);
let cG=aM-f32(aR);
let v00=F(aR, ${sa} +em);
let v01=F(cn, ${sa} +em);
let v10=F(aR, ${sa} +ja);
let v11=F(cn, ${sa} +ja);
return mix(
mix(v00,v10,cr),
mix(v01,v11,cr),
cG
);
}

fn aZ(ior:f32,alpha:f32,cosine:f32)->f32{
return eE(aG(ior),sqrt(alpha)*31.0,cosine*31.0);
}
fn bd(ior:f32,alpha:f32)->f32{
return eD(aG(ior),sqrt(alpha)*31.0);
}
fn ce(ior:f32,alpha:f32)->f32{
return fi(aG(ior),sqrt(alpha)*31.0);
}

fn aT(alpha:f32,cosine:f32)->f32{
let jL=clamp(sqrt(alpha)*31.0,0.0,31.0);
let bw=clamp(cosine*31.0,0.0,31.0);
let r0=i32(floor(jL));
let c0=i32(floor(bw));
let r1=min(r0+1,31);
let c1=min(c0+1,31);
return mix(
mix(F(c0, ${na} +r0),F(c1, ${na} +r0),fract(bw)),
mix(F(c0, ${na} +r1),F(c1, ${na} +r1),fract(bw)),
fract(jL));
}

fn cC(alpha:f32)->f32{
let index=clamp(sqrt(alpha)*31.0,0.0,31.0);
let i0=i32(floor(index));
return mix(F(i0, ${da}),
F(min(i0+1,31), ${da}),fract(index));
}

fn bc(value:f32,ior:f32)->f32{
if((ior>2.5)|(ior<0.4)){
let Bi=bL(2.5);
let progress=(bL(ior)-Bi)/(1.0-Bi);
return(1.0-progress)*value;
}
return value;
}

fn av(
ior:f32,
alpha:f32,
cosine:f32
)->f32{
let value=ha(
aG(ior),
sqrt(alpha)*31.0,
cosine*31.0
);
return bc(value,ior);
}

fn ct(ior:f32,alpha:f32)->f32{
let value=hH(
aG(ior),
sqrt(alpha)*31.0
);
return bc(value,ior);
}

fn openpbr_to_world(basis:OpenPbrBasis,direction:vec3f)->vec3f{
return direction.x*basis.tangent
+direction.y*basis.bitangent
+direction.z*basis.normal;
}

fn openpbr_to_local(basis:OpenPbrBasis,direction:vec3f)->vec3f{
return vec3f(
dot(direction,basis.tangent),
dot(direction,basis.bitangent),
dot(direction,basis.normal)
);
}

fn fZ(
aX:vec3f,
normal:vec3f,
anisotropy:f32
)->OpenPbrBasis{
var basis:OpenPbrBasis;
basis.normal=normal;
var tangent=aX;
var bitangent=vec3f(0.0);
if((dot(tangent,tangent)<0.001)|(anisotropy<=0.0)){
sampling_orthonormal_basis(normal,&tangent,&bitangent);
}
else{
bitangent=normalize(cross(normal,tangent));
tangent=normalize(cross(bitangent,normal));
}
basis.tangent=tangent;
basis.bitangent=bitangent;
return basis;
}

fn ml(
aB:f32,
ai:f32,
J:f32,
ad:f32
)->f32{
return(aB*J-ai*ad)
/(aB*J+ai*ad);
}

fn mk(
aB:f32,
ai:f32,
J:f32,
ad:f32
)->f32{
return(ai*J-aB*ad)
/(aB*ad+ai*J);
}

fn im(
aB:f32,
ai:f32,
J:f32,
ad:f32
)->f32{
return 2.0*aB*J
/(aB*J+ai*ad);
}

fn il(
aB:f32,
ai:f32,
J:f32,
ad:f32
)->f32{
return 2.0*aB*J
/(aB*ad+ai*J);
}

fn aY(a:vec2f,b:vec2f)->vec2f{
return vec2f(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);
}

fn bj(a:vec2f,b:vec2f)->vec2f{
let ag=max(dot(b,b),1e-9);
return vec2f(
(a.x*b.x+a.y*b.y)/ag,
(a.y*b.x-a.x*b.y)/ag
);
}

fn jE(value:vec2f)->vec2f{
let dK=length(value);
let zs=sqrt(max(0.0,0.5*(dK+value.x)));
let fU=sqrt(max(0.0,0.5*(dK-value.x)));
return vec2f(zs,select(-fU,fU,value.y>=0.0));
}

fn bX(
J:f32,
aB:f32,
ai:vec2f,
vL:bool
)->vec2f{
let sh=sqrt(max(0.0,1.0-J*J));
let yV=bj(vec2f(aB,0.0),ai);
let iT=yV*sh;
var ad=jE(
vec2f(1.0,0.0)-aY(iT,iT)
);
if(aY(ai,ad).y<0.0){
ad=-ad;
}

let gG=vec2f(aB*J,0.0);
let eV=aY(ai,ad);
if(vL){
let ch=ai*J;
let cc=ad*aB;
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

fn eL(
kf:f32,
hO:f32,
sG:f32,
ql:f32,
mt:vec2f,
phase:f32
)->f32{
let qW=vec2f(cos(phase),sin(phase));
let jI=aY(mt,qW);
let kd=jI*(hO*ql);
let ag=vec2f(1.0,0.0)-jI*sG;
let iS=vec2f(kf,0.0)
+bj(kd,ag);
return dot(iS,iS);
}

fn ar(
J:f32,
wavelength:f32,
thickness:f32,
aP:f32,
cj:f32,
eO:vec2f
)->f32{
let dG=clamp(abs(J),1e-5,1.0);
let iH=pow(aP/cj,2.0)
*(1.0-dG*dG);
if(iH>=1.0){
return 1.0;
}
let dc=sqrt(1.0-iH);
let nS=ml(
aP,cj,dG,dc
);
let nR=mk(
aP,cj,dG,dc
);
let kW=im(
aP,cj,dG,dc
);
let kV=il(
aP,cj,dG,dc
);
let hs=cj*dc
/max(aP*dG,1e-9);
let phase=2.0*PI*(2.0*cj*thickness*dc)/wavelength;
var reflectance=0.0;

for(var mr=0u;mr<(rtUniform.loopUnrollGuard>>1u);mr++){
let kf=select(nS,nR,mr==1u);
let hO=select(kW,kV,mr==1u);
let mt=bX(
dc,cj,eO,mr==1u);
reflectance+=eL(kf,hO,
-kf,hO*hs,mt,phase);
}
return clamp(0.5*reflectance,0.0,1.0);
}

fn openpbr_metal_fresnel(cosine:f32,f0:vec3f,tint:vec3f)->vec3f{
let wL=mix(f0,vec3f(1.0),aJ(cosine));
if(all(tint==vec3f(1.0))){return wL;}
let dE=1.0/7.0;
let pG=1.0-dE;
let gC=mix(f0,vec3f(1.0),aJ(dE));
let dz=1.0-cosine;
let correction=cosine*aJ(cosine)*dz
/(dE*pow(pG,6.0));
return clamp(wL-correction*(gC-tint*gC),vec3f(0.0),vec3f(1.0));
}

fn cW(f0:f32,Am:f32)->vec2f{
let eh=clamp(f0,0.0,0.99);
let hN=sqrt(eh);
let vG=(1.0-eh)/(1.0+eh);
let vD=(1.0+hN)/max(1.0-hN,1e-9);
let ior=mix(vD,vG,clamp(Am,0.0,1.0));
let lR=(
(ior+1.0)*(ior+1.0)*eh
-(ior-1.0)*(ior-1.0)
)/max(1.0-eh,1e-9);
return vec2f(ior,sqrt(max(lR,0.0)));
}

fn bP(thickness:f32,weight:f32)->f32{
return clamp(weight,0.0,1.0)*smoothstep(1e-9,30.0,thickness);
}

fn bE(
material:OpenPbrResolvedMaterial,
color:vec3f,
viewLocal:vec3f,
lightLocal:vec3f,
gf:f32,
pdf:ptr<function,f32>
)->vec3f{
*pdf=0.0;
if(lightLocal.z<=0.0){
return vec3f(0.0);
}

let roughness=material.diffuseRoughness;
let hX=0.5-2.0/(3.0*PI);
let sc=2.0/3.0-28.0/(15.0*PI);
let su=lightLocal.z;
let pU=viewLocal.z;
let directional=dot(lightLocal,viewLocal)-su*pU;
let hU=select(
directional,
directional/max(max(su,pU),1e-7),
directional>0.0
);
let jQ=1.0/(1.0+hX*roughness);
let rj=color*INVPI*jQ
*(1.0+roughness*hU);

let dm=1.0-su;
let outputComplement=1.0-pU;
let sj=dm*(
0.0571085289+dm*(
0.491881867+dm*(
-0.332181442+dm*0.0714429953
)
)
);
let outputGOverPi=outputComplement*(
0.0571085289+outputComplement*(
0.491881867+outputComplement*(
-0.332181442+outputComplement*0.0714429953
)
)
);
let tN=(1.0+roughness*sj)
/(1.0+hX*roughness);
let outputAlbedo=(1.0+roughness*outputGOverPi)
/(1.0+hX*roughness);
let gT=jQ*(1.0+sc*roughness);
let jc=color*color*gT
/max(vec3f(1e-7),vec3f(1.0)-color*(1.0-gT));
let oD=jc*INVPI
*max(1e-7,1.0-outputAlbedo)
*max(1e-7,1.0-tN)
/max(1e-7,1.0-gT);
*pdf=lightLocal.z*INVPI;
return(rj+oD)*gf;
}

fn aS(viewCosine:f32,roughness:f32)->f32{
let x=clamp(viewCosine,0.0,1.0);
let y=clamp(roughness,0.01,1.0);
let scale=y*(0.0206607+1.58491*y)
/(0.0379424+y*(1.32227+y));
let mean=y*(-0.193854+y*(-1.14885+y*(1.7932-0.95943*y*y)))
/(0.046391+y);
let offset=y*(0.000654023+(-0.0207818+0.119681*y)*y)
/(1.26264+y*(-1.92021+y));
let gaussian=exp(-0.5*pow((x-mean)/scale,2.0))
/(scale*sqrt(2.0*PI));
return max(gaussian+offset,0.0);
}

fn mj(
material:OpenPbrResolvedMaterial,
viewLocal:vec3f,
lightLocal:vec3f,
pdf:ptr<function,f32>
)->vec3f{
*pdf=0.0;
if((viewLocal.z<=0.0)|(lightLocal.z<=0.0)){
return vec3f(0.0);
}
let albedo=aS(
viewLocal.z,
material.fuzzRoughness
);
*pdf=lightLocal.z*INVPI;
return material.fuzzColor*albedo*INVPI;
}

fn aj(
material:OpenPbrResolvedMaterial,
viewLocal:vec3f,
lightLocal:vec3f,
aa:vec3f,
fresnel:vec3f,
pdf:ptr<function,f32>
)->vec3f{
*pdf=0.0;
if(lightLocal.z<=0.0){
return vec3f(0.0);
}

let alpha=vec2f(material.alphaX,material.alphaY);
let distribution=sampling_ggx_ndf(aa,alpha);
let mf=aE(viewLocal,alpha);
let eB=mf
*aE(lightLocal,alpha);

*pdf=mf*distribution/(4.0*max(viewLocal.z,1e-8));
return fresnel*distribution*eB
/(4.0*max(lightLocal.z*viewLocal.z,1e-8));
}

fn dF(
material:OpenPbrResolvedMaterial,
relativeIor:f32,
tint:vec3f,
viewLocal:vec3f,
lightLocal:vec3f,
aa:vec3f,
fresnel:vec3f,
pdf:ptr<function,f32>
)->vec3f{
*pdf=0.0;
if(lightLocal.z>=0.0){
return vec3f(0.0);
}

let lightHalf=dot(lightLocal,aa);
let viewHalf=dot(viewLocal,aa);

if((viewHalf<=0.0)|(lightHalf>=0.0)){
return vec3f(0.0);
}
let alpha=vec2f(material.alphaX,material.alphaY);
let distribution=sampling_ggx_ndf(aa,alpha);
let mf=aE(viewLocal,alpha);
let eB=mf
*aE(lightLocal,alpha);
var ag=lightHalf+viewHalf*relativeIor;
ag*=ag;
let tR=abs(lightHalf)/max(ag,1e-8);
let ll=relativeIor*relativeIor;

*pdf=mf*max(0.0,viewHalf)*distribution*tR
/max(viewLocal.z,1e-8);
return tint*(vec3f(1.0)-fresnel)*distribution*eB
*abs(viewHalf)*tR*ll
/max(abs(lightLocal.z*viewLocal.z),1e-8);
}

fn bh(material:OpenPbrResolvedMaterial)->vec3f{
if(HAS_MEDIUM&(material.mediumType>0)){
return vec3f(1.0);
}
return material.transmissionColor;
}

fn cY(ah:f32)->f32{
return 2.0*ah/(1.0+ah);
}

fn au(
ah:vec3f,
transmissionWeight:f32
)->vec3f{
let hl=2.0*ah
/(vec3f(1.0)+ah);
return mix(
ah,
hl,
clamp(transmissionWeight,0.0,1.0)
);
}

fn bK(
material:OpenPbrResolvedMaterial,
J:f32,
bA:f32
)->vec3f{
let tint=bh(material);
if(!material.thinWalled){
return tint;
}
let kl=max(0.0,1.0-J*J);
let ej=kl
/max(bA*bA,1e-9);
if(ej>=1.0){
return vec3f(0.0);
}
let ad=sqrt(1.0-ej);
return pow(max(tint,vec3f(0.0)),vec3f(1.0/max(ad,1e-5)));
}

fn eg(
material:OpenPbrResolvedMaterial,
viewLocal:vec3f,
lightLocal:vec3f,
pdf:ptr<function,f32>
)->vec3f{
*pdf=0.0;
if((viewLocal.z<=0.0)|(lightLocal.z>=0.0)){
return vec3f(0.0);
}
let ad=-lightLocal.z;
let rZ=sampling_dielectric_fresnel(
viewLocal.z,
material.relativeIor
);
*pdf=ad*INVPI;
return vec3f(1.0-rZ)*INVPI;
}

fn ep(prepared:ptr<function,OpenPbrPreparedBsdf>){

let xn=min(OPENPBR_LOBE_COUNT,i32(rtUniform.loopUnrollGuard*2u));
var total=(*prepared).probabilities[OPENPBR_LOBE_FUZZ];
for(var lobe=1;lobe<xn;lobe++){
total+=(*prepared).probabilities[lobe];
}
if(total<=1e-8){
for(var lobe=0;lobe<xn;lobe++){
(*prepared).probabilities[lobe]=0.0;
}
return;
}
let sl=1.0/total;
for(var lobe=0;lobe<xn;lobe++){
(*prepared).probabilities[lobe]*=sl;
}
}

fn bN(eta:f32)->f32{
if(abs(eta-1.0)<1e-6){return 0.0;}
if(eta>1.0){return(eta-1.0)/(4.08567+1.00071*eta);}
return 0.997118+0.1014*eta-0.965241*eta*eta-0.130607*eta*eta*eta;
}

fn bQ(f0:vec3f,tint:vec3f)->vec3f{
let dE=1.0/7.0;
let gC=mix(f0,vec3f(1.0),aJ(dE));
let b=gC*(vec3f(1.0)-tint)/(dE*pow(1.0-dE,6.0));
return clamp(f0+(vec3f(1.0)-f0)/21.0-b/126.0,vec3f(0.0),vec3f(1.0));
}

fn cL(material:OpenPbrResolvedMaterial,cosine:f32)->vec3f{
if(cosine<=0.0){return vec3f(1.0);}
let oG=sqrt(max(0.0,1.0-(1.0-cosine*cosine)/(material.coatIor*material.coatIor)));
let Az=pow(max(material.coatColor,vec3f(0.0)),vec3f(0.5/max(oG,1e-5)));
return mix(vec3f(1.0),Az,material.coatWeight);
}

fn hr(material:OpenPbrResolvedMaterial,cosine:f32)->f32{
if(material.coatRoughness<=ROUGHNESS_MIN){
return af(cosine,1.0/material.coatIor);
}

return clamp(1.0-av(material.coatIor,
material.coatRoughness*material.coatRoughness,cosine),0.0,1.0);
}

fn ik(prepared:OpenPbrPreparedBsdf)->vec3f{
let material=prepared.material;
let dielectric=1.0-material.baseMetalness;
let opaque=dielectric*(1.0-material.transmissionWeight)*(1.0-material.subsurfaceWeight);
let sss=dielectric*(1.0-material.transmissionWeight)*material.subsurfaceWeight;
let BG=dielectric*material.transmissionWeight;
let gK=bN(prepared.specularEtaTOverEtaI);
let nI=bN(1.0/prepared.transmissionReflectionIor);
let uj=clamp(opaque*gK+(sss+BG)*nI+material.baseMetalness,0.0,1.0);
let la=mix(1.0,material.specularRoughness,uj);
let ks=bN(material.coatIor);
let kr=1.0-(1.0-ks)/(material.coatIor*material.coatIor);
let k=mix(ks,kr,la);
let eb=material.baseMetalness*material.specularWeight*bQ(material.baseWeight*material.baseColor,material.specularColor)
+opaque*mix(material.baseWeight*material.baseColor,vec3f(1.0),gK)
+sss*material.subsurfaceColor+vec3f(BG);
let delta=vec3f(1.0-k)/max(vec3f(1.0)-eb*k,vec3f(1e-6));
return mix(vec3f(1.0),delta,material.coatWeight*material.coatDarkening);
}

fn cD(prepared:OpenPbrPreparedBsdf,oh:f32)->vec3f{
if(prepared.material.coatWeight<=0.0){return vec3f(1.0);}
if(prepared.material.inside){

return cL(prepared.material,-oh);
}

return prepared.coatBaseScale*cL(prepared.material,oh);
}

${i?`
fn bO(fallback:OpenPbrBasis,tangent:vec3f,bitangent:vec3f,direction:vec2f)->OpenPbrBasis{
var t=tangent-fallback.normal*dot(fallback.normal,tangent);
if(dot(t,t)<1e-8){t=fallback.tangent;}
t=normalize(t);
let b=cross(fallback.normal,t)*select(1.0,-1.0,dot(cross(fallback.normal,t),bitangent)<0.0);
t=t*direction.x+b*direction.y;
if(dot(t,t)<1e-8){return fallback;}
var basis=fallback;
basis.tangent=normalize(t);
basis.bitangent=normalize(cross(basis.normal,basis.tangent));
basis.tangent=normalize(cross(basis.bitangent,basis.normal));
return basis;
}

`:""}
fn cf(
tangent:vec3f,
material:OpenPbrResolvedMaterial,
bJ:vec3f,
normal:vec3f
)->OpenPbrPreparedBsdf{
var prepared:OpenPbrPreparedBsdf;
prepared.material=material;
prepared.basis=fZ(
tangent,
normal,
max(material.specularAnisotropy,material.coatAnisotropy)
);
${i?`
${r?`    if((material.anisotropyDirectionEnabled&2u)!=0u&&max(material.specularAnisotropy,material.coatAnisotropy)>0.0){
prepared.basis=bO(prepared.basis,material.geometryTangent,material.geometryBitangent,vec2f(1.0,0.0));
}
`:""}prepared.coatBasis=prepared.basis;
prepared.directionFrames=false;
${e?`
if(material.coatNormalEnabled){
prepared.coatBasis=fZ(material.geometryTangent,material.coatNormal,material.coatAnisotropy);
prepared.directionFrames=true;
}
`:""}
if((material.specularAnisotropy>0.0)& ${r?"((material.anisotropyDirectionEnabled & 1u) != 0u)":"material.anisotropyDirectionEnabled"}){
prepared.basis=bO(prepared.basis,material.directionTangent,material.directionBitangent,material.anisotropyDirection);
prepared.directionFrames=true;
}
if((material.coatAnisotropy>0.0)&(material.coatAnisotropyRotation!=0.0)){
prepared.coatBasis=bO(prepared.coatBasis,material.geometryTangent,material.geometryBitangent,vec2f(cos(material.coatAnisotropyRotation),sin(material.coatAnisotropyRotation)));
prepared.directionFrames=true;
}
`:""}
prepared.viewLocal=openpbr_to_local(prepared.basis,bJ);
${e?"    prepared.coatViewLocal=openpbr_to_local(prepared.coatBasis,bJ);":""}
prepared.diffuseColor=material.baseColor;

let cJ=1.0-material.baseMetalness;
let ef=cJ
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
var ci=1.0;
if(!material.inside){ci=mix(1.0,material.coatIor,material.coatWeight);}
let br=ci*bi(
material.specularIor/ci,material.specularWeight);
var eM=br/ci;
if((ci>br)&(br>=1.0)){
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
let viewCosine=abs(prepared.viewLocal.z);
let ah=af(
viewCosine,
1.0/prepared.specularEtaTOverEtaI
);
let gp=material.specularColor*select(
ah,
mix(
ah,
cY(ah),
material.transmissionWeight
),
material.thinWalled
);
let jB=material.specularWeight*openpbr_metal_fresnel(
viewCosine,
material.baseWeight*material.baseColor,
material.specularColor
);
let ft=select(
af(viewCosine,prepared.transmissionReflectionIor),
cY(af(viewCosine,prepared.transmissionReflectionIor)),
material.thinWalled
);
let hP=bK(
material,
viewCosine,
prepared.refractionEtaTOverEtaI
);
let jT=av(
prepared.specularEtaTOverEtaI,
prepared.specularAlpha,
viewCosine
);
let hu=ct(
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
prepared.coatBaseScale=vec3f(1.0);
if((material.coatWeight>0.0)&!material.inside){
${e?"let coatViewCosine=select(viewCosine,max(prepared.coatViewLocal.z,0.0),material.coatNormalEnabled);":""}
let mW=hr(material, ${e?"coatViewCosine":"viewCosine"});
prepared.probabilities[OPENPBR_LOBE_COAT]=prepared.weights[OPENPBR_LOBE_COAT]*mW;
prepared.coatBaseScale=cL(material, ${e?"coatViewCosine":"viewCosine"})
*(1.0-prepared.weights[OPENPBR_LOBE_COAT]*mW)*ik(prepared);
}
prepared.probabilities[OPENPBR_LOBE_METAL]=prepared.weights[OPENPBR_LOBE_METAL]
*aD(jB);
prepared.metalMsScale=vec3f(0.0);
prepared.metalMsFactor=0.0;
prepared.metalMsProbability=0.0;

if((material.specularRoughness>=0.04)&(prepared.weights[OPENPBR_LOBE_METAL]>0.0)){
let jm=bQ(material.baseWeight*material.baseColor,material.specularColor);
prepared.metalMsScale=material.specularWeight*jm*jm;
let ur=aT(prepared.specularAlpha,viewCosine);
prepared.metalMsFactor=ur/max(cC(prepared.specularAlpha),1e-12);
let fX=prepared.weights[OPENPBR_LOBE_METAL]*aD(prepared.metalMsScale)*ur;
prepared.probabilities[OPENPBR_LOBE_METAL]+=fX;
prepared.metalMsProbability=fX/max(prepared.probabilities[OPENPBR_LOBE_METAL],1e-12);
}
prepared.probabilities[OPENPBR_LOBE_SPECULAR]=prepared.weights[OPENPBR_LOBE_SPECULAR]
*aD(gp);
prepared.probabilities[OPENPBR_LOBE_TRANSMISSION]=prepared.weights[OPENPBR_LOBE_TRANSMISSION]
*(1.0-ft)
*aD(hP);

prepared.dielectricMsReflectionScale=vec3f(0.0);
prepared.dielectricMsTransmissionScale=vec3f(0.0);
prepared.dielectricMsViewLoss=0.0;
prepared.dielectricMsReflectionRatio=0.0;
prepared.dielectricMsProbability=0.0;
if(!material.thinWalled&(material.transmissionWeight>0.0)&
(prepared.specularAlpha>=0.0016)&(prepared.weights[OPENPBR_LOBE_TRANSMISSION]>0.0)&
(abs(prepared.refractionEtaTOverEtaI-1.0)>1e-6)){
let oE=prepared.weights[OPENPBR_LOBE_TRANSMISSION]+prepared.weights[OPENPBR_LOBE_SUBSURFACE];
prepared.dielectricMsReflectionScale=select(material.specularColor,vec3f(1.0),material.inside)*oE;
prepared.dielectricMsTransmissionScale=hP*prepared.weights[OPENPBR_LOBE_TRANSMISSION]
+vec3f(prepared.weights[OPENPBR_LOBE_SUBSURFACE]);
prepared.dielectricMsReflectionRatio=ce(prepared.refractionEtaTOverEtaI,prepared.specularAlpha);
prepared.dielectricMsViewLoss=aZ(prepared.refractionEtaTOverEtaI,prepared.specularAlpha,viewCosine);
let rQ=mix(prepared.dielectricMsTransmissionScale,prepared.dielectricMsReflectionScale,prepared.dielectricMsReflectionRatio);
let fX=aD(rQ)*prepared.dielectricMsViewLoss;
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

if((material.coatWeight>0.0)&HAS_THIN_FILM&(material.thinFilmWeight>0.0)){
let ob=0.02*bP(material.thinFilmThickness,material.thinFilmWeight);
prepared.probabilities[OPENPBR_LOBE_SPECULAR]=max(prepared.probabilities[OPENPBR_LOBE_SPECULAR],prepared.weights[OPENPBR_LOBE_SPECULAR]*ob);
prepared.probabilities[OPENPBR_LOBE_METAL]=max(prepared.probabilities[OPENPBR_LOBE_METAL],prepared.weights[OPENPBR_LOBE_METAL]*material.specularWeight*ob);
}
if((material.coatWeight>0.0)&!material.inside){
let hv=max(max(prepared.coatBaseScale.x,prepared.coatBaseScale.y),prepared.coatBaseScale.z);
prepared.probabilities[OPENPBR_LOBE_METAL]*=hv;
prepared.probabilities[OPENPBR_LOBE_SPECULAR]*=hv;
prepared.probabilities[OPENPBR_LOBE_TRANSMISSION]*=hv;
prepared.probabilities[OPENPBR_LOBE_DIFFUSE]*=hv;
prepared.probabilities[OPENPBR_LOBE_SUBSURFACE]*=hv;
}
ep(&prepared);
return prepared;
}

fn cX(prepared:OpenPbrPreparedBsdf,cosine:f32,reflection:bool)->f32{
if(prepared.material.coatWeight<=0.0){
return af(cosine,prepared.material.relativeIor);
}
let mH=af(cosine,prepared.transmissionReflectionIor);
if(!reflection){return mH;}
let qV=af(cosine,1.0/prepared.specularEtaTOverEtaI);
let xq=prepared.material.transmissionWeight+(1.0-prepared.material.transmissionWeight)*prepared.material.subsurfaceWeight;
return mix(qV,mH,xq);
}

fn hn(
prepared:OpenPbrPreparedBsdf,
lightDirection:vec3f,
allowedLobe:i32,
includeProjectedCosine:bool,
pdf:ptr<function,f32>
)->vec3f{
let material=prepared.material;
let viewLocal=prepared.viewLocal;
let lightLocal=openpbr_to_local(prepared.basis,lightDirection);
let reflection=lightLocal.z*viewLocal.z>0.0;
${e?`
let independentCoat=material.coatNormalEnabled;
let geometricReflection=dot(material.geometricNormal,lightDirection)>0.0;
let coatLightCosine=dot(prepared.coatBasis.normal,lightDirection);
let coatReflection=geometricReflection&(prepared.coatViewLocal.z>0.0)&(coatLightCosine>0.0);
`:""}

var aa:vec3f;
if(reflection){
aa=normalize(lightLocal+viewLocal);
}
else{
aa=normalize(lightLocal+viewLocal*material.relativeIor);
}
if(aa.z<0.0){
aa=-aa;
}

var response=vec3f(0.0);
*pdf=0.0;
var lobePdf=0.0;
let allowAll= ${a?"allowedLobe == -1":"allowedLobe < 0"};
let CP=allowAll${a?" | (allowedLobe == -2)":""} |(allowedLobe==OPENPBR_LOBE_FUZZ);
let zR=allowAll${a?" | (allowedLobe == -2)":""} |(allowedLobe==OPENPBR_LOBE_COAT);
let yr=allowAll${a?" | (allowedLobe == -2)":""} |(allowedLobe==OPENPBR_LOBE_METAL);
let uR=allowAll${a?" | (allowedLobe == -2)":""} |(allowedLobe==OPENPBR_LOBE_SPECULAR);
let lE=allowAll|(allowedLobe==OPENPBR_LOBE_TRANSMISSION);
let Aa=allowAll|(allowedLobe==OPENPBR_LOBE_DIFFUSE);
let sV=allowAll|(allowedLobe==OPENPBR_LOBE_SUBSURFACE);
let viewHalf=abs(dot(viewLocal,aa));

var thinWallHalf=aa;
var dielectricViewHalf=viewHalf;
if(!reflection&material.thinWalled){
thinWallHalf=normalize(vec3f(lightLocal.xy,-lightLocal.z)+viewLocal);
if(thinWallHalf.z<0.0){thinWallHalf=-thinWallHalf;}
dielectricViewHalf=abs(dot(viewLocal,thinWallHalf));
}
let pL=
(reflection&(prepared.weights[OPENPBR_LOBE_SPECULAR]>0.0)&uR)|
(!reflection&(prepared.weights[OPENPBR_LOBE_TRANSMISSION]>0.0)&lE);
let uW=reflection&(prepared.weights[OPENPBR_LOBE_METAL]>0.0)&yr;
var rv:array<vec3f,2>;
if(pL){
rv[0]=vec3f(cX(prepared,dielectricViewHalf,reflection));
}
if(uW){
rv[1]=openpbr_metal_fresnel(viewHalf,material.baseWeight*material.baseColor,material.specularColor);
}
if(HAS_THIN_FILM&(material.thinFilmWeight>0.0)){
let BI=vec3f(620.0,540.0,450.0);

for(var nH=0u;nH<(rtUniform.loopUnrollGuard>>1u);nH++){
if(!select(pL,uW,nH==1u)){continue;}
var CZ=vec3f(0.0);
let J=select(dielectricViewHalf,viewHalf,nH==1u);
for(var channel=0u;channel+1u<rtUniform.loopUnrollGuard;channel++){
var ior=vec2f(prepared.thinFilmBaseIor,0.0);
if(nH==1u){
ior=cW(material.baseWeight*material.baseColor[channel],material.specularColor[channel]);
}
CZ[channel]=ar(J,
BI[channel],material.thinFilmThickness,prepared.thinFilmExteriorIor,material.thinFilmIor,ior);
}
rv[nH]=mix(rv[nH],CZ,
bP(material.thinFilmThickness,material.thinFilmWeight));
}
}
let eF=rv[0];
let diffuseSpecularEnergyCompensation=
prepared.diffuseSpecularEnergyCompensation
*av(
prepared.specularEtaTOverEtaI,
prepared.specularAlpha,
abs(lightLocal.z)
);

${e?`
if(!independentCoat|((lightLocal.z!=0.0)&(reflection==geometricReflection))){
`:""}
if(reflection){
if((prepared.weights[OPENPBR_LOBE_DIFFUSE]>0.0)&Aa){
response+=prepared.weights[OPENPBR_LOBE_DIFFUSE]*bE(
material,
prepared.diffuseColor,
viewLocal,
lightLocal,
diffuseSpecularEnergyCompensation,
&lobePdf
);
*pdf+=prepared.probabilities[OPENPBR_LOBE_DIFFUSE]*lobePdf;
}

if((prepared.weights[OPENPBR_LOBE_SUBSURFACE]>0.0)&material.thinWalled&sV){
response+=0.5*prepared.weights[OPENPBR_LOBE_SUBSURFACE]*bE(
material,
material.subsurfaceColor,
viewLocal,
lightLocal,
diffuseSpecularEnergyCompensation,
&lobePdf
);
*pdf+=prepared.probabilities[OPENPBR_LOBE_SUBSURFACE]*0.5*lobePdf;
}

if((prepared.weights[OPENPBR_LOBE_SPECULAR]>0.0)&uR){
var cw=eF;
if(material.thinWalled){
cw=au(
cw,
material.transmissionWeight
);
}
let fresnel=material.specularColor*cw;
response+=prepared.weights[OPENPBR_LOBE_SPECULAR]*aj(
material,
viewLocal,
lightLocal,
aa,
fresnel,
&lobePdf
);
*pdf+=prepared.probabilities[OPENPBR_LOBE_SPECULAR]*lobePdf;
}

if((prepared.weights[OPENPBR_LOBE_METAL]>0.0)&yr){
let fresnel=material.specularWeight*rv[1];
response+=prepared.weights[OPENPBR_LOBE_METAL]*aj(
material,
viewLocal,
lightLocal,
aa,
fresnel,
&lobePdf
);
if(prepared.metalMsFactor>0.0){
let factor=min(prepared.metalMsFactor*aT(prepared.specularAlpha,lightLocal.z),1.0/max(lightLocal.z,1e-8));
response+=prepared.weights[OPENPBR_LOBE_METAL]*prepared.metalMsScale*factor*INVPI;
lobePdf=mix(lobePdf,0.5*INVPI,prepared.metalMsProbability);
}
*pdf+=prepared.probabilities[OPENPBR_LOBE_METAL]*lobePdf;
}
}
else{
let fresnel=eF;
if((prepared.weights[OPENPBR_LOBE_TRANSMISSION]>0.0)&lE){
if(material.thinWalled){
let nP=vec3f(lightLocal.xy,-lightLocal.z);
let hl=au(
eF,
1.0
);
let tint=bK(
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
tint*(vec3f(1.0)-hl),
&lobePdf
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
&lobePdf
);
}
if(prepared.dielectricMsProbability>0.0){
lobePdf*=1.0-prepared.dielectricMsProbability;
}
*pdf+=prepared.probabilities[OPENPBR_LOBE_TRANSMISSION]*lobePdf;
}
if((prepared.weights[OPENPBR_LOBE_SUBSURFACE]>0.0)&sV){
if(material.thinWalled){
let sb=vec3f(lightLocal.xy,-lightLocal.z);
response+=0.5*prepared.weights[OPENPBR_LOBE_SUBSURFACE]
*bE(
material,
material.subsurfaceColor,
viewLocal,
sb,
diffuseSpecularEnergyCompensation,
&lobePdf
);
lobePdf*=0.5;
}
else{
response+=prepared.weights[OPENPBR_LOBE_SUBSURFACE]*eg(
material,
viewLocal,
lightLocal,
&lobePdf
);
}
*pdf+=prepared.probabilities[OPENPBR_LOBE_SUBSURFACE]*lobePdf;
}
}

if((prepared.dielectricMsProbability>0.0)&lE){
let cosine=abs(lightLocal.z);
if(cosine>0.0){
let ior=select(1.0/prepared.refractionEtaTOverEtaI,prepared.refractionEtaTOverEtaI,reflection);
let ratio=select(1.0-prepared.dielectricMsReflectionRatio,prepared.dielectricMsReflectionRatio,reflection);
let sa=prepared.dielectricMsViewLoss*aZ(ior,prepared.specularAlpha,cosine)
/max(bd(ior,prepared.specularAlpha),1e-12);
let factor=min(sa*ratio,1.0/cosine);
let scale=select(prepared.dielectricMsTransmissionScale,prepared.dielectricMsReflectionScale,reflection);
response+=scale*factor*INVPI;
*pdf+=prepared.probabilities[OPENPBR_LOBE_TRANSMISSION]*prepared.dielectricMsProbability*ratio*0.5*INVPI;
}
}

${e?"    } ":""}
if(material.coatWeight>0.0){
response*=cD(prepared, ${e?"select(lightLocal.z, coatLightCosine, independentCoat)":"lightLocal.z"});
}
${e?`
if(independentCoat&includeProjectedCosine){response*=abs(lightLocal.z);}
`:""}

${i?`
if(${e?"select(reflection, coatReflection, independentCoat)":"reflection"} &(prepared.weights[OPENPBR_LOBE_COAT]>0.0)){
var dW=viewLocal;
var mY=lightLocal;
var coatHalf=aa;
var coatViewHalf=viewHalf;
if(prepared.directionFrames){
dW= ${e?"select(openpbr_to_local(prepared.coatBasis, openpbr_to_world(prepared.basis, viewLocal)), prepared.coatViewLocal, independentCoat)":"openpbr_to_local(prepared.coatBasis, openpbr_to_world(prepared.basis, viewLocal))"};
mY=openpbr_to_local(prepared.coatBasis,lightDirection);
coatHalf=normalize(mY+dW);
if(coatHalf.z<0.0){coatHalf=-coatHalf;}
coatViewHalf=abs(dot(dW,coatHalf));
}

let nX=vec3f(af(
coatViewHalf,
1.0/material.coatIor
));
var dV=material;
let lu=aN(material.coatRoughness,material.coatAnisotropy);
dV.alphaX=lu.x;
dV.alphaY=lu.y;
if(zR){
response+=prepared.weights[OPENPBR_LOBE_COAT]${e?" * select(1.0, max(coatLightCosine, 0.0), independentCoat & includeProjectedCosine)":""} *aj(
dV,
dW,
mY,
coatHalf,
nX,
&lobePdf
);
*pdf+=prepared.probabilities[OPENPBR_LOBE_COAT]*lobePdf;
}
}
`:`
if(${e?"select(reflection, coatReflection, independentCoat)":"reflection"} &(prepared.weights[OPENPBR_LOBE_COAT]>0.0)){
let nX=vec3f(af(
viewHalf,
1.0/material.coatIor
));
var dV=material;
let lu=aN(material.coatRoughness,material.coatAnisotropy);
dV.alphaX=lu.x;
dV.alphaY=lu.y;
if(zR){
response+=prepared.weights[OPENPBR_LOBE_COAT]${e?" * select(1.0, max(coatLightCosine, 0.0), independentCoat & includeProjectedCosine)":""} *aj(
dV,
viewLocal,
lightLocal,
aa,
nX,
&lobePdf
);
*pdf+=prepared.probabilities[OPENPBR_LOBE_COAT]*lobePdf;
}
}
`}

if(${e?"select(reflection, geometricReflection, independentCoat)":"reflection"} &(prepared.weights[OPENPBR_LOBE_FUZZ]>0.0)){
let vs=aS(
abs(viewLocal.z),
material.fuzzRoughness
);
response*=max(
vec3f(0.0),
vec3f(1.0-prepared.weights[OPENPBR_LOBE_FUZZ]*vs)
);
if(CP){
response+=prepared.weights[OPENPBR_LOBE_FUZZ]${e?" * select(1.0, max(lightLocal.z, 0.0), independentCoat & includeProjectedCosine)":""} *mj(
material,
viewLocal,
lightLocal,
&lobePdf
);
*pdf+=prepared.probabilities[OPENPBR_LOBE_FUZZ]*lobePdf;
}
}

return response* ${e?"select(select(1.0, abs(lightLocal.z), includeProjectedCosine), 1.0, independentCoat & includeProjectedCosine)":"select(1.0, abs(lightLocal.z), includeProjectedCosine)"};
}

fn openpbr_eval_prepared(
prepared:OpenPbrPreparedBsdf,
lightDirection:vec3f,
pdf:ptr<function,f32>
)->vec3f{
return jF(prepared,lightDirection,-1,pdf);
}

fn jF(
prepared:OpenPbrPreparedBsdf,
lightDirection:vec3f,
allowedLobe:i32,
pdf:ptr<function,f32>
)->vec3f{
return hn(prepared,lightDirection,allowedLobe,true,pdf);
}

fn pY(
prepared:OpenPbrPreparedBsdf,
lightDirection:vec3f,
pdf:ptr<function,f32>
)->vec3f{
return hn(prepared,lightDirection,-1,false,pdf);
}

${a?`fn nA(
prepared:OpenPbrPreparedBsdf,
lightDirection:vec3f,
)->vec3f{
var ignoredPdf=0.0;
return jF(prepared,lightDirection,-2,&ignoredPdf);
}

`:""}fn wB(
tangent:vec3f,
material:OpenPbrResolvedMaterial,
bJ:vec3f,
normal:vec3f,
lightDirection:vec3f,
pdf:ptr<function,f32>
)->vec3f{
let prepared=cf(
tangent,
material,
bJ,
normal
);
return openpbr_eval_prepared(prepared,lightDirection,pdf);
}

fn kH(
prepared:OpenPbrPreparedBsdf,ck:vec3f,
lightDirection:ptr<function,vec3f>,isTransmissionEvent:ptr<function,bool>,
aQ:ptr<function,f32>,bo:ptr<function,bool>,
cN:ptr<function,bool>,bm:ptr<function,u32>
)->bool{
let material=prepared.material;
let viewLocal=prepared.viewLocal;
var cF=ck.x;
let gk=ck.y;
let bp=ck.z;
*isTransmissionEvent=false;
*aQ=1.0;
*bo=false;
*cN=false;
*bm=u32(OPENPBR_LOBE_DIFFUSE);
*lightDirection=prepared.basis.normal;

var cdf:array<f32,OPENPBR_LOBE_COUNT>;
cdf[OPENPBR_LOBE_FUZZ]=prepared.probabilities[OPENPBR_LOBE_FUZZ];
${Ll.slice(1).map(n=>`cdf[${n}]=cdf[${n-1}]+prepared.probabilities[${n}];`).join(`
    `)}
if(cdf[OPENPBR_LOBE_SUBSURFACE]<=0.0){
return false;
}

var lightLocal:vec3f;
if((bp<cdf[OPENPBR_LOBE_FUZZ])|(
(bp>=cdf[OPENPBR_LOBE_TRANSMISSION])&(bp<cdf[OPENPBR_LOBE_DIFFUSE])
)){
let ug=bp<cdf[OPENPBR_LOBE_FUZZ];
*aQ=select(
1.0,
material.fuzzRoughness,
ug
);
*cN=!ug;
*bm=select(
u32(OPENPBR_LOBE_DIFFUSE),
u32(OPENPBR_LOBE_FUZZ),
ug
);
lightLocal=aO(vec2f(cF,gk));
}
${i?`
else if(bp<cdf[OPENPBR_LOBE_COAT]){
*aQ=material.coatRoughness;
*bo=true;
*bm=u32(OPENPBR_LOBE_COAT);
var dW=viewLocal;
if(prepared.directionFrames){dW= ${e?"select(openpbr_to_local(prepared.coatBasis, openpbr_to_world(prepared.basis, viewLocal)), prepared.coatViewLocal, material.coatNormalEnabled)":"openpbr_to_local(prepared.coatBasis, openpbr_to_world(prepared.basis, viewLocal))"};}
var aa=aC(
dW,

aN(material.coatRoughness,material.coatAnisotropy),
vec2f(cF,gk)
);
if(aa.z<0.0){
aa=-aa;
}
lightLocal=normalize(reflect(-dW,aa));
${e?`
if(material.coatNormalEnabled){

*lightDirection=openpbr_to_world(prepared.coatBasis,lightLocal);
return(lightLocal.z>0.0)&(dot(material.geometricNormal,*lightDirection)>0.0);
}
`:""}
if(prepared.directionFrames){lightLocal=openpbr_to_local(prepared.basis,openpbr_to_world(prepared.coatBasis,lightLocal));}
}
`:`
else if(bp<cdf[OPENPBR_LOBE_COAT]){
*aQ=material.coatRoughness;
*bo=true;
*bm=u32(OPENPBR_LOBE_COAT);
var aa=aC(
viewLocal,

aN(material.coatRoughness,material.coatAnisotropy),
vec2f(cF,gk)
);
if(aa.z<0.0){
aa=-aa;
}
lightLocal=normalize(reflect(-viewLocal,aa));
}
`}
else if(bp<cdf[OPENPBR_LOBE_SPECULAR]){
*aQ=material.specularRoughness;
*bo=true;
*bm=select(
u32(OPENPBR_LOBE_SPECULAR),
u32(OPENPBR_LOBE_METAL),
bp<cdf[OPENPBR_LOBE_METAL]
);
let wp=bp<cdf[OPENPBR_LOBE_METAL];
let xo=(bp-cdf[OPENPBR_LOBE_COAT])/max(prepared.probabilities[OPENPBR_LOBE_METAL],1e-12);
if(wp&(xo<prepared.metalMsProbability)){
let z=cF;
let dN=sqrt(max(0.0,1.0-z*z));
let azimuth=TWOPI*gk;
lightLocal=vec3f(dN*cos(azimuth),dN*sin(azimuth),z);
}
else{
var aa=aC(
viewLocal,
vec2f(material.alphaX,material.alphaY),
vec2f(cF,gk)
);
if(aa.z<0.0){
aa=-aa;
}
lightLocal=normalize(reflect(-viewLocal,aa));
}
}
else if(bp<cdf[OPENPBR_LOBE_TRANSMISSION]){
*aQ=material.specularRoughness;
*bo=true;
*isTransmissionEvent=true;
*bm=u32(OPENPBR_LOBE_TRANSMISSION);

let Cb=(bp-cdf[OPENPBR_LOBE_SPECULAR])/max(prepared.probabilities[OPENPBR_LOBE_TRANSMISSION],1e-12);
if((prepared.dielectricMsProbability>0.0)&(Cb<prepared.dielectricMsProbability)){
let ratio=prepared.dielectricMsReflectionRatio;
let pl=cF<ratio;
var z:f32;
if(pl){z=min(cF/ratio,0.99999994);}
else{z=-min((cF-ratio)/(1.0-ratio),0.99999994);}
let dN=sqrt(max(0.0,1.0-z*z));
let azimuth=TWOPI*gk;
lightLocal=vec3f(dN*cos(azimuth),dN*sin(azimuth),z);
*isTransmissionEvent=!pl;
*bm=select(u32(OPENPBR_LOBE_TRANSMISSION),u32(OPENPBR_LOBE_SPECULAR),pl);
}
else{
var aa=aC(
viewLocal,
vec2f(material.alphaX,material.alphaY),
vec2f(cF,gk)
);
if(aa.z<0.0){
aa=-aa;
}
if(material.thinWalled){
let jH=normalize(reflect(-viewLocal,aa));
lightLocal=vec3f(jH.xy,-jH.z);
}
else{
lightLocal=refract(
-viewLocal,
aa,
prepared.material.relativeIor
);
if(dot(lightLocal,lightLocal)<=1e-8){
*isTransmissionEvent=false;
return false;
}
lightLocal=normalize(lightLocal);
}
}
}
else{
*aQ=1.0;
*cN=true;
*isTransmissionEvent=true;
*bm=u32(OPENPBR_LOBE_SUBSURFACE);
if(material.thinWalled){
let uo=cF>=0.5;
if(uo){
cF=(cF-0.5)*2.0;
}
else{
cF*=2.0;
}
lightLocal=aO(vec2f(cF,gk));
if(uo){
lightLocal.z=-lightLocal.z;
}
else{
*isTransmissionEvent=false;
}
}
else{
lightLocal=aO(vec2f(cF,gk));
lightLocal.z=-lightLocal.z;
}
}

*lightDirection=openpbr_to_world(prepared.basis,lightLocal);

if((lightLocal.z==0.0)|((lightLocal.z<0.0)!=*isTransmissionEvent)){
return false;
}
${e?`
if(material.coatNormalEnabled&
((dot(material.geometricNormal,*lightDirection)<=0.0)!=*isTransmissionEvent)){return false;}
`:""}
return true;
}

fn openpbr_sample_prepared(
prepared:OpenPbrPreparedBsdf,
ck:vec3f,
lightDirection:ptr<function,vec3f>,
pdf:ptr<function,f32>,
isTransmissionEvent:ptr<function,bool>,
aQ:ptr<function,f32>,
bo:ptr<function,bool>,
cN:ptr<function,bool>,
bm:ptr<function,u32>,
marginalPdf:ptr<function,f32>,
lS:ptr<function,vec3f>
)->vec3f{
*pdf=0.0;
*marginalPdf=0.0;
*lS=vec3f(0.0);

if(!prepared.material.thinWalled&
(abs(prepared.material.relativeIor-1.0)<=1e-6)&
(prepared.probabilities[OPENPBR_LOBE_TRANSMISSION]>=1.0-1e-6)){
*lightDirection=openpbr_to_world(
prepared.basis,
-prepared.viewLocal
);
let rE=bh(prepared.material)
*cD(prepared, ${e?"select(-prepared.viewLocal.z, dot(prepared.coatBasis.normal, *lightDirection), prepared.material.coatNormalEnabled)":"-prepared.viewLocal.z"});
*pdf=1.0;
*marginalPdf=1.0;
*lS=rE;
*isTransmissionEvent=true;
*aQ=0.0;
*bo=true;
*cN=false;
*bm=u32(OPENPBR_LOBE_TRANSMISSION);
return rE;
}
if(!kH(prepared,ck,lightDirection,
isTransmissionEvent,aQ,bo,
cN,bm)){return vec3f(0.0);}
let response=openpbr_eval_prepared(prepared,*lightDirection,pdf);
*marginalPdf=*pdf;
*lS=response;
return response;
}

fn zj(
tangent:vec3f,
material:OpenPbrResolvedMaterial,
ck:vec3f,
bJ:vec3f,
normal:vec3f,
lightDirection:ptr<function,vec3f>,
pdf:ptr<function,f32>,
isTransmissionEvent:ptr<function,bool>,
aQ:ptr<function,f32>,
bo:ptr<function,bool>,
cN:ptr<function,bool>,
bm:ptr<function,u32>,
marginalPdf:ptr<function,f32>
)->vec3f{
let prepared=cf(
tangent,
material,
bJ,
normal
);
var lS=vec3f(0.0);
return openpbr_sample_prepared(
prepared,
ck,
lightDirection,
pdf,
isTransmissionEvent,
aQ,
bo,
cN,
bm,
marginalPdf,
&lS
);
}`}Qu();const e0=`
fn aC(view:vec3f,alpha:vec2f,samplePoint:vec2f)->vec3f{
let sO=vec3f(alpha,1.0);
let cm=normalize(sO*view);
let us=min(cm.z,1.0);
let lI=1.0+us;
let mi=(1.0-samplePoint.y)*lI;
let xt=samplePoint.y*lI;
let zi=mi+(1.0-us);
let dN=sqrt(max(0.0,zi*xt));
let azimuth=TWOPI*samplePoint.x;
let oI=vec3f(
cm.x+dN*cos(azimuth),
cm.y+dN*sin(azimuth),
mi
);
return normalize(sO*oI);
}

fn sampling_ggx_ndf(sf:vec3f,alpha:vec2f)->f32{
let iE=vec3f(
sf.x/alpha.x,
sf.y/alpha.y,
sf.z
);
let ag=dot(iE,iE);
return 1.0/(
PI*alpha.x*alpha.y*ag*ag
);
}

fn aE(direction:vec3f,alpha:vec2f)->f32{
let fh=abs(direction.z);
if(fh<=1e-8){
return 0.0;
}
let jK=alpha*direction.xy;
let oJ=dot(jK,jK)
/(fh*fh);
return 2.0/(1.0+sqrt(1.0+oJ));
}

fn aJ(cosine:f32)->f32{
let dz=clamp(1.0-cosine,0.0,1.0);
return pow(dz,5.0);
}

fn sampling_dielectric_fresnel(J:f32,cS:f32)->f32{
let jY=clamp(abs(J),0.0,1.0);
let mD=cS*cS
*max(0.0,1.0-jY*jY);
if(mD>=1.0){
return 1.0;
}

let oW=sqrt(max(0.0,1.0-mD));
let bk=(jY-cS*oW)
/max(jY+cS*oW,1e-8);
let ua=(cS*jY-oW)
/max(cS*jY+oW,1e-8);
return 0.5*(
bk*bk+ua*ua
);
}

fn hj(samplePoint:vec2f)->vec2f{
let offset=2.0*samplePoint-vec2f(1.0);
if(offset.x==0.0&&offset.y==0.0){
return vec2f(0.0);
}

var radius:f32;
var angle:f32;
if(abs(offset.x)>abs(offset.y)){
radius=offset.x;
angle=0.25*PI*(offset.y/offset.x);
}
else{
radius=offset.y;
angle=0.5*PI-0.25*PI*(offset.x/offset.y);
}
return radius*vec2f(cos(angle),sin(angle));
}

fn aO(samplePoint:vec2f)->vec3f{
let ng=hj(samplePoint);
return vec3f(
ng,
sqrt(max(0.0,1.0-dot(ng,ng)))
);
}

fn aH(firstPdf:f32,secondPdf:f32)->f32{
let scale=max(firstPdf,secondPdf);
if(scale<=0.0){
return 0.0;
}
let normalized=vec2f(firstPdf,secondPdf)/scale;
let squared=normalized*normalized;
return squared.x/(squared.x+squared.y);
}

fn sampling_orthonormal_basis(
normal:vec3f,
tangent:ptr<function,vec3f>,
bitangent:ptr<function,vec3f>
){
let jP=select(-1.0,1.0,normal.z>=0.0);
let factor=-1.0/(jP+normal.z);
let xy=normal.x*normal.y*factor;
*tangent=vec3f(
1.0+jP*normal.x*normal.x*factor,
jP*xy,
-jP*normal.x
);
*bitangent=vec3f(
xy,
jP+normal.y*normal.y*factor,
-normal.y
);
}

fn sampling_spectral_rgb_filter(rgb:vec3f,channel:i32)->vec3f{
if(channel==0){
return rgb;
}
var filtered=vec3f(0.0);
filtered[channel-1]=rgb[channel-1];
return filtered;
}

fn sampling_cauchy_ior(
wavelength:f32,
iq:f32,
iD:f32,
vh:f32
)->f32{
if(wavelength==0.0||iD<=0.0){
return iq;
}

let FRAUNHOFER_C=656.3;
let FRAUNHOFER_D=587.6;
let FRAUNHOFER_F=486.1;
let lW=1.0/(
1.0/(FRAUNHOFER_F*FRAUNHOFER_F)
-1.0/(FRAUNHOFER_C*FRAUNHOFER_C)
);
let qQ=max(vh/iD,1e-6);
let vZ=(iq-1.0)*lW/qQ;
let Ag=iq
-vZ/(FRAUNHOFER_D*FRAUNHOFER_D);
return Ag+vZ/(wavelength*wavelength);
}

fn ei(
hB:vec3f,
anisotropy:f32,
samplePoint:vec2f
)->vec3f{
var cosine:f32;
if(abs(anisotropy)<0.001){
cosine=1.0-2.0*samplePoint.y;
}
else{
let ratio=(1.0-anisotropy*anisotropy)
/(1.0+anisotropy-2.0*anisotropy*samplePoint.y);
cosine=(
ratio*ratio-1.0-anisotropy*anisotropy
)/(2.0*anisotropy);
}

let zP=sqrt(max(0.0,1.0-cosine*cosine));
let azimuth=TWOPI*samplePoint.x;
var tangent:vec3f;
var bitangent:vec3f;
sampling_orthonormal_basis(hB,&tangent,&bitangent);
return tangent*(zP*cos(azimuth))
+bitangent*(zP*sin(azimuth))
+hB*cosine;
}

fn bf(cosine:f32,anisotropy:f32)->f32{
let ag=1.0+anisotropy*anisotropy
+2.0*anisotropy*cosine;
return INV4PI*(1.0-anisotropy*anisotropy)
/(ag*sqrt(ag));
}
`,t0=`
fn halton(Ej:u32,base:u32)->f32{
var index=Ej;
var factor=1.0;
var result=0.0;
while(index>0u){
factor/=f32(base);
result+=factor*f32(index%base);
index/=base;
}
return result;
}
`;function i0(i,e,t=!1){return`  if(${t?"false":"SAMPLING_PATTERN == 0 || SAMPLING_PATTERN == 1"}){
jitter=(sample2D(CAMERA_PIXEL)-0.5)/ ${i};
}${e?` else if(SAMPLING_PATTERN==2){
jitter=(vec2f(halton(aw,2u),halton(aw,3u))-0.5)/ ${i};
}`:""}`}const kr=400,ef=300,tf=[[[1.056,599.8,37.9,31],[.362,442,16,26.7],[-.065,501.1,20.4,26.2]],[[.821,568.8,46.9,40.5],[.286,530.9,16.3,31.1]],[[1.217,437,11.8,36],[.681,459,26,13.8]]],af=[[3.2406,-1.5372,-.4986],[-.9689,1.8758,.0415],[.0557,-.204,1.057]];function rf(i){const e=tf.map(t=>{let a=0;for(const r of t){const n=(i-r[1])/(i<r[1]?r[2]:r[3]);a+=r[0]*Math.exp(-.5*n*n)}return a});return af.map(t=>Math.max(0,t[0]*e[0]+t[1]*e[1]+t[2]*e[2]))}function a0(){const e=[0,0,0];for(let t=0;t<3e3;t++){const a=rf(kr+ef*(t+.5)/3e3);for(let r=0;r<3;r++)e[r]+=a[r]/3e3}return e.map(t=>Number((1/t).toFixed(6)))}const nf=a0();function r0(i){return rf(i).map((e,t)=>e*nf[t])}const Ht=60,xr=ef/Ht,Ol=3;function n0(){const e=[];for(let t=0;t<=Ol;t++){const a=[0];for(let r=0;r<Ht;r++){let n=0;for(let s=0;s<20;s++){const o=r0(kr+(r+(s+.5)/20)*xr);n+=t===Ol?o[0]+o[1]+o[2]:o[t]}a.push(a[r]+n)}for(const r of a)e.push(Number((r/a[Ht]).toFixed(7)))}return e}const s0=n0(),$i=500,Sr=25,sf=s0.map(i=>i.toFixed(7)).join(","),o0=i=>i.map(e=>`${e[0]}f*spectrumLobe(wavelength,${e[1]}f,${e[2]}f,${e[3]}f)`).join("+"),l0=`
fn spectrumLobe(wavelength:f32,mean:f32,below:f32,above:f32)->f32{
let t=(wavelength-mean)/select(above,below,wavelength<mean);
return exp(-0.5*t*t);
}
fn spectrumRgb(wavelength:f32)->vec3f{
let xyz=vec3f(${tf.map(o0).join(",")});
let rgb=mat3x3f(${[0,1,2].map(i=>af.map(e=>`${e[i]}f`).join(",")).join(",")})*xyz;
return max(rgb,vec3f(0.0))*vec3f(${nf.map(i=>`${i}f`).join(",")});
}
fn spectrumIorWavelength(wavelength:f32)->f32{
if(wavelength>=${$i}.0){return wavelength;}
return ${$i}.0-${Sr}.0*(1.0-exp((wavelength-${$i}.0)/${Sr}.0));
}
const SPECTRUM_CDF=array<f32,${(Ht+1)*4}>(${sf});
fn spectrumSample(distribution:u32,u:f32,pdf:ptr<function,f32>)->f32{
let first=distribution*${Ht+1}u;
var low=0u;
var high=${Ht}u;
while(high-low>1u){
let middle=(low+high)/2u;
if(SPECTRUM_CDF[first+middle]<=u){low=middle;}else{high=middle;}
}
let mass=SPECTRUM_CDF[first+low+1u]-SPECTRUM_CDF[first+low];
*pdf=mass/${xr}.0;
return ${kr}.0+${xr}.0*(f32(low)+(u-SPECTRUM_CDF[first+low])/mass);
}

fn cl(channel:u32,u:f32)->f32{
var pdf=0.0;
return spectrumIorWavelength(spectrumSample(channel,u,&pdf));
}
`,sy=`
const float SPECTRUM_CDF[${(Ht+1)*4}]=float[${(Ht+1)*4}](${sf});

float cl(int channel,float u){
int first=channel*${Ht+1};
int low=0;
int high=${Ht};
while(high-low>1){
int middle=(low+high)/2;
if(SPECTRUM_CDF[first+middle]<=u){low=middle;}else{high=middle;}
}
float start=SPECTRUM_CDF[first+low];
float wavelength=${kr}.0+${xr}.0*(float(low)+(u-start)/(SPECTRUM_CDF[first+low+1]-start));
if(wavelength>=${$i}.0){return wavelength;}
return ${$i}.0-${Sr}.0*(1.0-exp((wavelength-${$i}.0)/${Sr}.0));
}
`,of=4;function lf(i=!1,e=!1){const t=zr(e),a=Zu(i,"CatcherQueryState","catcherQueryState",{counts:"vec2f",candidate:"u32"},e),{counts:r,candidate:n}=a.refs;return a.declarations+`
const SHADOW_CATCHER_LIGHT_SAMPLES= ${of}u;

fn sampleShadowCatcher(si:SurfaceInteraction,bounce:i32,path:ptr<function,Path>${i?", resume: bool":""})->vec2f{
let uI=-(*path).ray.d;
${i?`  if (!resume) {
`:""}  ${a.init("counts","vec2f(0.0)",!1,!1)}
${i?`${a.init("candidate","0u",!1,!1)} }var resumed=resume;
`:""}

if(rtUniform.shadowCatcherChoiceCount>0){
for(${i?"":"var candidate = 0u"}; ${n} <SHADOW_CATCHER_LIGHT_SAMPLES; ${n}++){
${i?`      if (!resumed) {
`:""}      var lightSample:LightSampleRec;
let pT=vec3f(sample2D(lightDim(${n},1u)),sample1D(lightDim(${n},0u)));
iv(
si.position,
pT,
rtUniform.shadowCatcherChoiceOffset,
rtUniform.shadowCatcherChoiceCount,
1.0,
&lightSample
);
let lightDir=lightSample.direction;
let cosThetaL=dot(si.normal,lightDir);
let tZ=dot(si.normal,uI)*cosThetaL;
if(lightSample.pdf>0.0&&tZ>=0.0){
if(dot(lightSample.emission,luminance)*abs(cosThetaL)>0.0){
var ray:Ray;
let origin=offsetSurfaceRay(si.position,si.faceNormal,lightDir,(*path).ray.o);
let distance=lightSample.dist-dot(origin-si.position,lightDir);
initRay(&ray,origin,lightDir);
${i?`          mw(ray,distance,si.triangleIndex,si.instanceIndex,2);
return ${r};
}
}
continue;
}
resumed=false;
let occluded= ${t}.occluded;
`:`          let occluded=intersectSceneShadow(ray,distance,si.triangleIndex,si.instanceIndex);
`}          ${r} +=vec2f(select(0.0,1.0,occluded),1.0);
${i?"":`        }
      }`}
}
}
(*path).fromEye=false;
return ${r};
}
`}lf();const c0=`
fn textureLinear(tex:texture_2d<f32>,_uv:vec2f)->vec4f{

let size=vec2f(textureDimensions(tex,0));

let uv2f=_uv*size-vec2f(0.5);
let Eq=floor(uv2f);
let f=fract(uv2f);
let Ep=vec2i(Eq);
let maximum=vec2i(size)-vec2i(1);

let s1=textureLoad(tex,clamp(Ep+vec2i(0,0),vec2i(0),maximum),0);
let s2=textureLoad(tex,clamp(Ep+vec2i(1,0),vec2i(0),maximum),0);
let s3=textureLoad(tex,clamp(Ep+vec2i(0,1),vec2i(0),maximum),0);
let s4=textureLoad(tex,clamp(Ep+vec2i(1,1),vec2i(0),maximum),0);

return mix(mix(s1,s2,f.x),mix(s3,s4,f.x),f.y);

}

fn fo(hh:vec3f)->vec2f{
var phi=atan2(-hh.z,-hh.x);
if(phi<0.0){
phi+=TWOPI;
}
let theta=acos(clamp(hh.y,-1.0,1.0));
return vec2f(phi*0.5*INVPI,theta*INVPI);
}

fn lQ()->mat3x3f{
return mat3x3f(rtUniform.environmentRotation[0].xyz,rtUniform.environmentRotation[1].xyz,rtUniform.environmentRotation[2].xyz);
}

fn di(qp:vec3f)->vec2f{
return fo(transpose(lQ())*qp);
}

fn vu(u:f32,vOffset:ptr<function,i32>,pdf:ptr<function,vec2f>)->f32{
let size=vec2i(textureDimensions(envMap,0));

var left=0;
var right=size.y+1; 
while(left<right){
let mid=(left+right)>>1;
let s=textureLoad(envMapDistribution,vec2i(0,mid),0).x;
if(s<=u){
left=mid+1;
}else{
right=mid;
}
}
*vOffset=left-1;

let s0=textureLoad(envMapDistribution,vec2i(0,*vOffset),0).xy;
let s1=textureLoad(envMapDistribution,vec2i(0,*vOffset+1),0).xy;

(*pdf).y=s0.y;

return(f32(*vOffset)+(u-s0.x)/(s1.x-s0.x))/f32(size.y);
}

fn vt(u:f32,vOffset:i32,pdf:ptr<function,vec2f>)->f32{
let size=vec2i(textureDimensions(envMap,0));

var left=0;
var right=size.x+1; 
while(left<right){
let mid=(left+right)>>1;
let s=textureLoad(envMapDistribution,vec2i(1+mid,vOffset),0).x;
if(s<=u){
left=mid+1;
}else{
right=mid;
}
}
let sS=left-1;

let s0=textureLoad(envMapDistribution,vec2i(1+sS,vOffset),0).xy;
let s1=textureLoad(envMapDistribution,vec2i(1+sS+1,vOffset),0).xy;

(*pdf).x=s0.y;

return(f32(sS)+(u-s0.x)/(s1.x-s0.x))/f32(size.x);
}

fn envMapSolidAnglePdf(partialPdf:vec2f,v:f32)->f32{
if(!(v>0.0&&v<1.0)){return 0.0;}
let sinTheta=sin(min(v,1.0-v)*PI);
return partialPdf.x*partialPdf.y*INVPI2/(2.0*sinTheta);
}

fn sJ(random:vec2f,uv:ptr<function,vec2f>,pdf:ptr<function,f32>)->vec3f{
var partialPdf:vec2f;
var vOffset:i32;

(*uv).y=vu(random.x,&vOffset,&partialPdf);
(*uv).x=vt(random.y,vOffset,&partialPdf);

let phi=(*uv).x*TWOPI;
let theta=(*uv).y*PI;
let cI=cos(theta);
let sinTheta=sin(theta);
let BL=cos(phi);
let Cj=sin(phi);

let dir=vec3f(-sinTheta*BL,cI,-sinTheta*Cj);

*pdf=envMapSolidAnglePdf(partialPdf,(*uv).y);

return lQ()*dir;
}

fn envMapPdf(_uv:vec2f)->f32{
let size=vec2f(textureDimensions(envMap,0));

let EE=clamp(vec2i(_uv*size),vec2i(0),vec2i(size)-vec2i(1));

let zn=textureLoad(envMapDistribution,vec2i(1+EE.x,EE.y),0).y;
let zo=textureLoad(envMapDistribution,vec2i(0,EE.y),0).y;

return envMapSolidAnglePdf(vec2f(zn,zo),_uv.y);
}

`,u0=`
fn sphericalProjection(pos:vec3f)->vec2f{
let n=normalize(pos);
let theta=atan2(n.x,n.z)/(2.0*PI)+0.5;
let phi=acos(n.y)/PI;
return vec2f(theta,1.0-phi);
}
fn ku(pos:vec3f,normal:vec3f)->vec2f{
let dI=abs(normal);
var uv=vec2f(0.0);
if(dI.x>dI.y&&dI.x>dI.z){
uv=pos.yz;
}else if(dI.y>dI.x&&dI.y>dI.z){
uv=pos.xz;
}else{
uv=pos.xy;
}
return uv;
}

fn iZ(pos:vec3f,normal:vec3f)->vec2f{
let theta=atan2(pos.z,pos.x)/(2.0*PI)+0.5;
return vec2f(theta,pos.y);
}

fn hK(ga:i32,pos:vec3f,normal:vec3f)->vec2f{
if(ga== ${Jt.triplanar}){
return ku(pos,normal);
}else if(ga== ${Jt.spherical}){
return sphericalProjection(pos);
}else if(ga== ${Jt.cylindrical}){
return iZ(pos,normal);
}
return vec2f(0.0);
}
`,ba=8;function f0(i,e="",t=!1,a){const r=!!i.sampleIndexedRandomJitter&&!0,n=i.materialHooks??{},s=!!i.radianceOutputs,o=n.graph?.precomputed!==void 0,l=i.maxPathEvents??Vs,c=zu()?.compute(i),u=!1,f=20,h=i.debugGroup??-1;let{compactVertices:d=!1,hasDisplacement:p,workgroupSize:g=ba,lightTracing:m=!1,photonMapping:_=!1,photonMaxDepth:v=20,hasAnisotropyDirections:y=!1,hasCoatNormals:b=!1,hasAlpha:x=!0,hasSceneAlpha:P=!0,blasLayoutMask:M=1,spectral:w,sceneCapabilities:S,dynamicEnvironment:T=!1,radianceOutputs:C=!1,materialCapabilities:B=js,lightCapabilities:U}=i;const D=!!i.unifiedEditingQueries&&w===!1&&!x&&M===1&&d&&o&&!!n.graph?.opacity&&!u&&!m&&!_,z=D&&(i.samplingPattern===0||i.samplingPattern===1),R=zr(z);if(D&&1+Math.max(1,of)>8)throw new Error("Unified editing queries: catcher light samples exceed the query stages");y||=b;const k=x,A=S===void 0||(S&ot.HAS_SHADOW_CATCHER)!==0,L=i.shareSpectralPrefix??!1,F={path:["Path","path"],si:["SurfaceInteraction","*si"],ma:["OpenPbrResolvedMaterial","*ma"],aux:["RayTraceAuxiliary","*outAux"],depth:["i32","depth"],event:["i32","event"],ignored:["bool","sampleIgnored"],opaque:["bool","isNotTransparent"],...wg},G={...F,si:["SurfaceInteraction","si"],ma:["OpenPbrResolvedMaterial","ma"],aux:["RayTraceAuxiliary","wavelengthAux"]},Z=(W="si",fe="var si: SurfaceInteraction;",Pe="var ma: OpenPbrResolvedMaterial;")=>`
${fe}
${Pe}
${W}.albedoSampled=false;
${W}.triangleIndex=-1;
${W}.instanceIndex=-1;
${W}.mediumType=0;
${W}.mediumExtinction=vec3f(0.0);
${W}.mediumScattering=vec3f(0.0);
${W}.mediumAnisotropy=0.0;
${W}.barycentrics=vec2f(0.0);

`,q=Z(),X=W=>"",me=(W="si",fe="ma",Pe="path",te="var path: Path;")=>`${X()}  if(${A?`${W}.hit&& ${fe}.materialType==SHADOW_CATCHER`:"false"}){
(*outAux).isShadowCatcher=true;

(*outAux).albedo=vec3f(1.0);
(*outAux).normal=select(${W}.normal,-${W}.normal,dot(${W}.normal,ray.d)>0.0);
${te}
${Pe}.ray=ray;
${Pe}.fromEye=true;
(*outAux).shadowCounts=sampleShadowCatcher(${W},0,&${Pe}${D?", queryStage != 0u":""});
${D?`    if(${R}.pending){continue;}
`:""}    

return vec4f(1.0);
}
else{
if(HAS_BEVEL&&rtUniform.bevel!=0){
if(${fe}.bevel>0.0){
${W}.normal=lT(${W}, ${fe}.bevel);
}
}

if(${W}.hit&&(${fe}.materialType==STANDARD|| ${fe}.materialType==UNLIT)){
(*outAux).albedo=select(${fe}.baseColor,vec3f(1.0), ${fe}.transmissionWeight>0.5);
(*outAux).normal=select(
${W}.normal,
-${W}.normal,
dot(${W}.normal, ${W}.position-cameraUniform.viewInv[3].xyz)>0.0
);

${W}.albedoSampled= ${fe}.transmissionWeight>0.5;
}

(*outAux).isShadowCatcher=false;

}
`,be=me(),J=D?"querySurfaces[(rtUniform.loopUnrollGuard - 4u) & 1u]":"si",Ee=z&&!0,ce=Ee?"queryMaterials[(rtUniform.loopUnrollGuard - 4u) & 1u]":"ma",K=Ee?"queryPaths[(rtUniform.loopUnrollGuard - 4u) & 1u]":"path",We=Ee?"var queryMaterials: array<OpenPbrResolvedMaterial, 2>;":"var ma: OpenPbrResolvedMaterial;",ke=Ee?"var queryPaths: array<Path, 2>;":"var path: Path;";let ge=`
${Ug}

${kg({materialHooks:n,independentTextures:i.independentTextures,compactVertices:d,runtimeVertexLayout:i.runtimeVertexLayout,cameraProjectionInverse:i.cameraProjectionInverse,analyticLightStorage:i.analyticLightStorage,hasSceneAlpha:P,hasAnisotropyDirections:y,hasCoatNormals:b,lightCapabilities:U,caustics:m||_,radianceOutputs:s})}

${u0}

${Yu({materialHooks:n,independentTextures:i.independentTextures,hasSceneAlpha:P,hasAnisotropyDirections:y,hasCoatNormals:b,caustics:m||_,hasTransmission:(B&Pa.transmission)!==0,hasMetalness:(B&Pa.metal)!==0})}

${Xg({materialHooks:n,compactVertices:d,perInstanceBounds:i.perInstanceBounds,hasDisplacement:p,blasLayoutMask:M,hasAnisotropyDirections:y,hasCoatNormals:b,sceneIntersections:e,queryPoints:D})}
${Zg}
${Kg}
${c0}

${e0}${r?t0:""}
${l0}
${Qu(y,b,n,s)}
${Qg(i.emissiveInstanceIndices,!!n.graph?.emission,n.graph?.precomputed!==void 0)}

var<private>bounceIndex:u32=0u;

fn neeCandidateCount()->u32{
return u32(max(rtUniform.directLightCandidates,1));
}

fn tS(salt:u32)->f32{

if(SAMPLING_PATTERN==2){_=rand();}
let mp=aK.x+aK.y*u32(rtUniform.outputSize.x);
let key=ak(ak(mp,aw),rtUniform.sequenceSeed);
let dimension=ak(samplingBounce,salt)^0xa511e9b3u;
return f32(cM(key^dimension)>>8u)*(1.0/16777216.0);
}

fn Ay(lightPdf:f32,scatteringPdf:f32)->f32{
let candidateCount=neeCandidateCount();
if(candidateCount<=1u){
return aH(lightPdf,scatteringPdf);
}
let weightedLightPdf=f32(candidateCount)*lightPdf;
return weightedLightPdf/
max(weightedLightPdf+scatteringPdf,1e-20);
}

fn gU(scatteringPdf:f32,lightPdf:f32)->f32{
let candidateCount=neeCandidateCount();
if(candidateCount<=1u){
return aH(scatteringPdf,lightPdf);
}
let weightedLightPdf=f32(candidateCount)*lightPdf;
return scatteringPdf/
max(scatteringPdf+weightedLightPdf,1e-20);
}

${m||_?Ig(u,m,_,f,h>=30,v):""}${_?`const CAUSTIC_LIGHT_TRACING=${m};
const CAUSTIC_MNEE=${u};
const CAUSTIC_MNEE_MAX_DEPTH=${f}u;
const CAUSTIC_PHOTON_MAX_DEPTH=${v}u;
`+Cg(h,!m&&(i.photonDirectSubset??!0)):""}${Ju(y,b,m||_,c?.contribution,_,i.channelIndependentRis,n.graph?.precomputed!==void 0,D,z,C)}
${lf(D,z)}
${D?Jg(z,s)+`
`:""}

@group(3)@binding(0)var<storage,read_write>outColor:array<vec4f>;
@group(3)@binding(1)var<storage,read_write>outNormal:array<vec4f>;
@group(3)@binding(2)var<storage,read_write>outAlbedo:array<vec4f>;
${C?`@group(3) @binding(14) var<storage, read_write> outRadiance: array<vec4f>;
`:""}
${Xs}
@group(3)@binding(3)var<storage,read_write>outShadowCatcher:array<ShadowCatcherAccumulation>;

fn jj(
he:u32,
radiance:vec3f,
normal:vec3f
){
if(rtUniform.varianceMoments!=0){
let value=dot(radiance,luminance);
outNormal[he]+=vec4f(value*value,0.0,0.0,1.0);
}
else{
outNormal[he]+=vec4f(normal,1.0);
}
}

fn kz(he:u32,value:f32){
outShadowCatcher[he].moments+=vec4f(value,value*value,0.0,0.0);
}

struct RayTraceAuxiliary{

albedo:vec3f,
isShadowCatcher:bool,
normal:vec3f,
isBlank:bool,

shadowCounts:vec2f,
${s?`  
specularRadiance:vec3f,
`:""}}

${Rg}fn dg(ray:Ray,channel:i32)->vec4f{
let bg=gn(ray);
if(SPECTRAL){
return vec4f(sampling_spectral_rgb_filter(bg.rgb,channel),bg.a);
}
return bg;
}

fn os(uv:vec2f,path:ptr<function,Path>,depth:ptr<function,i32>,si:ptr<function,SurfaceInteraction>,ma:ptr<function,OpenPbrResolvedMaterial>,outAux:ptr<function,RayTraceAuxiliary>,sampleIgnoredOut:ptr<function,bool>${D?", resume: bool":""}){
${D?`  let matType=(*ma).materialType;
var shadeMaterial=false;if(!resume){
`:""}  *sampleIgnoredOut=false;
samplingBounce=u32(max(*depth,0));
${D?"":"  let matType = (*ma).materialType;"}
let isShadowCatcher= ${A?"matType==SHADOW_CATCHER":"false"};
if(isShadowCatcher){
if((*path).fromEye){
(*si).hit=false;
}
else{

if(USE_ENVMAP){
if((*path).isNextRefraction){

let bg=dg(
(*path).ray,
(*si).spectralChannel
);
let da=select(gU((*path).scatteringPdf,
envMapPdf(di((*path).ray.d))*rtUniform.envLightPmf),
1.0,(*path).scatteringIsDelta);
(*path).li+=da*(*path).beta*bg.rgb*bg.a;
(*path).alpha=max((*path).alpha,bg.a);
}
else{
let Ba=di((*path).ray.d);
var emission=textureLinear(envMap,Ba).rgb;
if(SPECTRAL){
emission=sampling_spectral_rgb_filter(emission,(*si).spectralChannel);
}
(*path).li+=(*path).beta*emission*
gU((*path).scatteringPdf,envMapPdf(Ba));
}
}
else{
let bg=dg(
(*path).ray,
(*si).spectralChannel
);
(*path).li+=(*path).beta*bg.rgb*bg.a;
}
(*path).abort=true;
return;
}
}
if(!(*si).hit){

let bg=dg(
(*path).ray,
(*si).spectralChannel
);
if((*path).fromEye){

(*path).li=(*path).beta*bg.rgb*bg.a;
(*path).alpha=bg.a;

(*outAux).isBlank=bg.a<0.001||
(USE_BACKGROUND&&!USE_BACKGROUND_MAP);
}
else{
let cam=dj(uv);
let qk=dot(cam.d,(*path).ray.d)>0.0;
if(rtUniform.transmissiveOutputAlphaMin<1.0){
if(qk){
(*path).alpha=max((*path).alpha,bg.a);
}else{
(*path).alpha=1.0;
}
}
if(!USE_ENVMAP){

if(qk){

(*path).li+=(*path).beta*
gU((*path).scatteringPdf,1.0)*bg.rgb;
}
}
}
(*path).abort=true;
return;
}

if((matType==STANDARD||matType==UNLIT)){
let alpha=clamp((*ma).alpha,0.0,1.0);

if(alpha<1.0){

if(alpha<=0.0||cA(3u)>alpha){
(*sampleIgnoredOut)=true;
}
}
if(!(*sampleIgnoredOut)&&rtUniform.transmissiveOutputAlphaMin<1.0){

let outputAlpha=max(1.0-(*ma).transmissionWeight,1.0-pow(1.0-rtUniform.transmissiveOutputAlphaMin,f32(*depth)));
(*path).alpha=max(outputAlpha,(*path).alpha);
}
if(!(*sampleIgnoredOut)){
bounceIndex=u32(max(*depth,0));
${D?"      shadeMaterial = true;":"      SampleMaterial(si, ma, path);"}
}
else{

(*path).ray.o=aq((*si).position,(*path).ray.d,(*path).ray.o);
}
}

${D?`  }
if(resume||shadeMaterial){
SampleMaterial(si,ma,path,resume);
if(${R}.pending){return;}
}
`:""}  if(!(*si).albedoSampled&&!(*sampleIgnoredOut)){

if((matType==STANDARD||matType==UNLIT)){
if(!((*ma).transmissionWeight>0.5||
((*ma).specularRoughness<=0.02&&(*ma).baseMetalness>0.98))){
(*outAux).albedo=(*ma).baseColor;
(*outAux).normal=select(
(*si).normal,
-(*si).normal,
dot(
(*si).normal,
(*si).position-cameraUniform.viewInv[3].xyz
)>0.0
);
(*si).albedoSampled=true;
}

if(*depth>4){
(*si).albedoSampled=true;
}
}
}

if(USE_RR){
if(*depth>=select(2,RR_MAX,(*path).scatteringMediumEntered)&&!(*sampleIgnoredOut)){
let sH=(*path).beta;

let sr=max(max(sH.x,sH.y),sH.z);
let q:f32=max(0.0,1.0-sr);
if(sample1D(bb(RUSSIAN_ROULETTE))<q){

(*path).alpha=1.0;
(*path).abort=true;
}
else{
(*path).beta/=1.0-q;
}
}
}
if((*path).abort){
return;
}

}

fn hy(path:ptr<function,Path>,depth:ptr<function,i32>,si:ptr<function,SurfaceInteraction>,ma:ptr<function,OpenPbrResolvedMaterial>,sampleIgnored:bool){
if(SPECTRAL){

if((*ma).transmissionWeight>0.001){
(*ma).specularIor=sampling_cauchy_ior(
(*si).wavelength,
(*ma).specularIor,
(*ma).transmissionDispersionScale,
(*ma).dispersionAbbeNumber
);
}
}

if(sampleIgnored){
return;
}

var lightSample:LightSampleRec;
let iK=cA(3u)<(*ma).alpha;
for(var i=0;i<rtUniform.lightsCount;i++){

let light:Light=analyticLights[i];
let d=jz((*path).ray,light,&lightSample);
lightSample.pdf*=light.selectionPmf;
let occluded=(*si).hit&&d>distance((*si).position,(*path).ray.o);
if(d!=INF&&!(occluded&&iK)){
let misWeight=gU((*path).scatteringPdf,lightSample.pdf);
if(SPECTRAL){
lightSample.emission=sampling_spectral_rgb_filter(lightSample.emission,(*si).spectralChannel);
}
${m||_?"if (!causticHitOwned(*path, true, true)) { causticHotRecord(*path,misWeight*lightSample.emission,2u); ":""}(*path).li+=misWeight*(*path).beta*lightSample.emission;${m||_?" }":""}
(*path).alpha=1.0;
(*path).abort=true;
}
}

if(USE_ENVMAP){
if(!((*si).hit&&iK)){${m||_?`
if(causticHitOwned(*path,false,true)){(*path).abort=true;return;}`:""}
if((*path).isNextRefraction){

let bg=dg(
(*path).ray,
(*si).spectralChannel
);
let da=select(gU((*path).scatteringPdf,
envMapPdf(di((*path).ray.d))*rtUniform.envLightPmf),
1.0,(*path).scatteringIsDelta);
(*path).li+=da*(*path).beta*bg.rgb*bg.a;
(*path).alpha=max((*path).alpha,bg.a);
(*path).abort=true;
return;
}
let _uv=di((*path).ray.d);
var emission=textureLinear(envMap,_uv).rgb;
let misWeight=gU(
(*path).scatteringPdf,
envMapPdf(_uv)*rtUniform.envLightPmf
);
if(SPECTRAL){
emission=sampling_spectral_rgb_filter(emission,(*si).spectralChannel);
}

if(!USE_BACKGROUND){
(*path).alpha=1.0;
}
(*path).li+=(*path).beta*emission*misWeight;
(*path).abort=true;
}
}

*depth=*depth+1;
}

${i.cameraProjectionInverse?`
fn dj(coord:vec2f)->Ray{

let origin=cameraUniform.projectionInv*vec4f(coord*2.0-1.0,-1.0,1.0);
let center=cameraUniform.projectionInv*vec4f(coord*2.0-1.0,1.0,1.0);
let direction=center.xyz*origin.w-origin.xyz*center.w;
var cam:Ray;
initRay(&cam,(cameraUniform.viewInv*vec4f(origin.xyz/origin.w,1.0)).xyz,
normalize((cameraUniform.viewInv*vec4f(direction,0.0)).xyz));
return cam;
}
`:`fn dj(coord:vec2f)->Ray{
let origin=cameraUniform.viewProjectionInv*vec4f(coord*2.0-1.0,-1.0,1.0);
let center=cameraUniform.viewProjectionInv*vec4f(coord*2.0-1.0,1.0,1.0);
var cam:Ray;
initRay(&cam,origin.xyz/origin.w,normalize(center.xyz*origin.w-origin.xyz*center.w));

return cam;
}`}

fn mS(radius:f32,xi:f32)->vec2f{
var x=0.25;
for(var iteration=0;iteration<10;iteration++){
let x2=x*x;
let x3=x2*x;
let nt=1.0-x;
let value=10.0*x2-20.0*x3+15.0*x2*x2-
4.0*x2*x3-xi;
let pw=20.0*x*nt*nt*nt;
if(abs(value)<1e-6||pw==0.0){break;}
x=clamp(x-value/pw,0.0,1.0);
}
let kZ=x*radius;
return vec2f(kZ,sqrt(max(radius*radius-kZ*kZ,0.0)));
}

fn bevelCubicPdf(radius:f32,hz:f32)->f32{
if(hz>=radius){return 0.0;}
let falloff=radius-hz;
return falloff*falloff*falloff;
}

fn lT(source:SurfaceInteraction,radius:f32)->vec3f{
var geometricNormal=source.faceNormal;
if(dot(geometricNormal,source.vertexNormal)<0.0){
geometricNormal=-geometricNormal;
}
var tangent:vec3f;
var bitangent:vec3f;
sampling_orthonormal_basis(geometricNormal,&tangent,&bitangent);
var normalSum=vec3f(0.0);

for(var jN=0;jN<BEVEL_SAMPLES;jN++){
let tD=sample2D(CAMERA_BEVEL_BASE+u32(jN));
var cH=tD.x;
let sF=tD.y;
var dD=geometricNormal;
var gA=tangent;
var eG=bitangent;
var hc=0.5;
var jG=0.25;
var hI=0.25;
if(cH<0.5){
cH*=2.0;
}
else if(cH<0.75){
let qi=dD;
dD=gA;
gA=qi;
hc=0.25;
jG=0.5;
cH=(cH-0.5)*4.0;
}
else{
let qi=dD;
dD=eG;
eG=qi;
hc=0.25;
hI=0.5;
cH=(cH-0.75)*4.0;
}

let hV=mS(radius,sF);
let phi=TWOPI*cH;
let vn=hV.x*
(cos(phi)*gA+sin(phi)*eG);
var ray:Ray;
initRay(
&ray,
source.position+dD*hV.y+vn,
-dD
);
var hit:SurfaceInteraction;
intersectSceneBevel(
ray,
&hit,
source.instanceIndex,
max(2.0*hV.y,EPS)
);
if(!hit.hit){continue;}

let nC=hc*abs(dot(dD,hit.faceNormal));
let qa=jG*abs(dot(gA,hit.faceNormal));
let mn=hI*abs(dot(eG,hit.faceNormal));
var weight=nC/max(
nC*nC+qa*qa+
mn*mn,
1e-8
);
weight*=bevelCubicPdf(radius,distance(hit.position,source.position))/
max(bevelCubicPdf(radius,hV.x),1e-8);
normalSum+=weight*hit.vertexNormal;
}

if(dot(normalSum,normalSum)<=1e-12){return source.normal;}
let lG=normalize(normalSum);
let result=source.normal+lG-source.vertexNormal;
if(dot(result,result)>1e-12){return normalize(result);}
return source.normal;
}

${L?Mg(!u,s)+Cl("spSurface",F)+Cl("spFlat",G):""}${s?`fn finalizeRadianceSplit(path:ptr<function,Path>,outAux:ptr<function,RayTraceAuxiliary>){
(*outAux).specularRadiance=cu+
((*path).li-dk)*hJ;
}

`:""}fn cU(uv:vec2f,si:ptr<function,SurfaceInteraction>,ray:Ray,ma:ptr<function,OpenPbrResolvedMaterial>,outAux:ptr<function,RayTraceAuxiliary>,initialQuery:bool)->vec4f{
var path:Path;
path.ray=ray;
path.li=vec3f(0.0);
path.alpha=select(1.0,0.0,rtUniform.transmissiveOutputAlphaMin<1.0);
path.beta=vec3f(1.0);
path.fromEye=true;
path.scatteringPdf=0.0;
path.scatteringIsDelta=false;
path.isNextRefraction=false;
path.abort=false;
${s?`  resetRadianceSplit();
`:""}
let bounceLimit=max(rtUniform.bounces,0);
let eventLimit=min(bounceLimit*3, ${l});
var depth=0;
var sampleIgnored=false;
var isNotTransparent=false;
${L?`  let spSlot=sL;sL++;
if(spActive&&spChannel>1&&eU[spSlot].ready){return ui(spSlot,outAux);}
var spEvent=0;var spResume=false;
if(spActive&&spChannel>1&&ge==spSlot){
var event=0;
${Il("spSurface",F)}
spEvent=event;spResume=true;sM(&path,si);
}else if(uG){(*si).spectralChannel=select(spChannel,0,spActive);(*si).wavelength=mF;}
`:""}  

for(var event= ${L?"spEvent":"0"};event<=eventLimit;event++){
${o?Ga(L?"!spResume && ((event != 0) | initialQuery)":"(event != 0) | initialQuery","intersectScene(path.ray, si, depth, event != 0, path.isNextRefraction, false);","ma","(*si)","select(u32(depth), u32(depth + 1), (event != 0) & !sampleIgnored)",n,"(*si).hit & (event < eventLimit)"):`if(${L?"!spResume && ((event != 0) | initialQuery)":"(event != 0) | initialQuery"}){
intersectScene(path.ray,si,depth,event!=0,path.isNextRefraction,false);
${si("ma","(*si)",n)}
}`}
if(event==0){
if(initialQuery&(*si).hit&((*ma).materialType==STANDARD)){
(*outAux).albedo=select((*ma).baseColor,vec3f(1.0),(*ma).transmissionWeight>0.5);
(*outAux).normal=select((*si).normal,-(*si).normal,
dot((*si).normal,(*si).position-cameraUniform.viewInv[3].xyz)>0.0);
(*si).albedoSampled=(*ma).transmissionWeight>0.5;
}
isNotTransparent=((*ma).transmissionWeight<0.001)&((*ma).subsurfaceWeight<0.001)&((*ma).alpha>0.99);
}else{${L?`
if(spActive&&(*ma).transmissionWeight>0.001&&gO(*ma)){
${Rl("spSurface",F)}
ge=spSlot;sM(&path,si);
}`:""}
hy(&path,&depth,si,ma,sampleIgnored);
}
${L?`    spResume = false;
`:""}    if(isNotTransparent&(event>bounceLimit)){path.abort=true;}
if(path.abort|(event>=eventLimit)){break;}
os(uv,&path,&depth,si,ma,outAux,&sampleIgnored${D?", false":""});
if(path.abort){break;}
}

${s?`  finalizeRadianceSplit(&path, outAux);
`:""}  return ${L?"spFinish(spSlot, vec4f(path.li, path.alpha), *outAux)":"vec4f(path.li, path.alpha)"};
}

fn ka(uv:vec2f,si:ptr<function,SurfaceInteraction>,ray:Ray,ma:ptr<function,OpenPbrResolvedMaterial>,outAux:ptr<function,RayTraceAuxiliary>)->vec4f{
${k?`let coverage=clamp((*ma).alpha,0.0,1.0);

let split=(*si).hit&(((*ma).materialType==STANDARD)|((*ma).materialType==UNLIT))&(coverage<1.0);
var wV=ray;
var yu=*si;
var yt=*ma;
var iW=*outAux;
if(split){
wV.o=aq((*si).position,ray.d,ray.o);
yu.albedoSampled=false;
}
var back:vec4f;
var backAux:RayTraceAuxiliary;

let AS=select(1u,rtUniform.loopUnrollGuard>>1u,split&(coverage>0.0));
for(var Ad=0u;Ad<AS;Ad++){
let result=cU(uv,&yu,wV,&yt,&iW,split&(Ad==0u));
if(!split|(coverage<=0.0)){*outAux=iW;return result;}
if(Ad==0u){
back=result;backAux=iW;
yu=*si;yt=*ma;yt.alpha=1.0;
wV=ray;iW=*outAux;
}else{
(*outAux).albedo=mix(backAux.albedo,iW.albedo,coverage);
let aU=mix(backAux.normal,iW.normal,coverage);
(*outAux).normal=select(vec3f(0.0),normalize(aU),dot(aU,aU)>1e-12);
(*outAux).isBlank=backAux.isBlank&iW.isBlank;
(*outAux).isShadowCatcher=backAux.isShadowCatcher&iW.isShadowCatcher;
(*outAux).shadowCounts=mix(backAux.shadowCounts,iW.shadowCounts,coverage);
${s?`      (*outAux).specularRadiance=mix(backAux.specularRadiance,iW.specularRadiance,coverage);
`:""}      return mix(back,result,coverage);
}
}
return vec4f(0.0);`:"return cU(uv,si,ray,ma,outAux,false);"}
}

${w===!1&&k?`fn integrator(uv:vec2f,ray:Ray,outAux:ptr<function,RayTraceAuxiliary>)->vec4f{
${q}
var primarySi:SurfaceInteraction;
var primaryMa:OpenPbrResolvedMaterial;
var zq:RayTraceAuxiliary;
var primaryReady=false;
var query=true;
var split=false;
var coverage=1.0;
var front=false;
var back:vec4f;
var backAux:RayTraceAuxiliary;
var path:Path;path.ray=ray;
path.alpha=select(1.0,0.0,rtUniform.transmissiveOutputAlphaMin<1.0);
path.beta=vec3f(1.0);path.fromEye=true;
${s?`  resetRadianceSplit();
`:""}  let bounceLimit=max(rtUniform.bounces,0);
let eventLimit=min(bounceLimit*3, ${l});
var event=0;var depth=0;var sampleIgnored=false;
var isNotTransparent=false;

for(var step=0;step<(${l} +1)*2+2;step++){
${o?Ga("query","intersectScene(path.ray, &si, depth, event != 0, path.isNextRefraction, !primaryReady);","&ma","si","select(u32(depth), u32(depth + 1), (event != 0) & !sampleIgnored)",n,"si.hit & (event < eventLimit)"):`if(query){
intersectScene(path.ray,&si,depth,event!=0,path.isNextRefraction,!primaryReady);
${si("&ma","si",n)}
}`}
query=true;
if(!primaryReady){
${be}
primarySi=si;primaryMa=ma;zq=*outAux;
primaryReady=true;
coverage=clamp(ma.alpha,0.0,1.0);
split=si.hit&((ma.materialType==STANDARD)|(ma.materialType==UNLIT))&(coverage<1.0);
if(split){
path.ray.o=aq(si.position,ray.d,ray.o);
si.albedoSampled=false;
continue;
}
}else if((event==0)&!front&split){
if(si.hit&(ma.materialType==STANDARD)){
(*outAux).albedo=select(ma.baseColor,vec3f(1.0),ma.transmissionWeight>0.5);
(*outAux).normal=select(si.normal,-si.normal,
dot(si.normal,si.position-cameraUniform.viewInv[3].xyz)>0.0);
si.albedoSampled=ma.transmissionWeight>0.5;
}
}
if(event==0){
isNotTransparent=(ma.transmissionWeight<0.001)&(ma.subsurfaceWeight<0.001)&(ma.alpha>0.99);
}else{
hy(&path,&depth,&si,&ma,sampleIgnored);
}
if(isNotTransparent&(event>bounceLimit)){path.abort=true;}
if(!path.abort&(event<eventLimit)){
os(uv,&path,&depth,&si,&ma,outAux,&sampleIgnored${D?", false":""});
}
if(path.abort|(event>=eventLimit)){
let result=vec4f(path.li,path.alpha);
${s?`      finalizeRadianceSplit(&path, outAux);
`:""}      if(!split|(coverage<=0.0)){return result;}
if(front){
(*outAux).albedo=mix(backAux.albedo,(*outAux).albedo,coverage);
let aU=mix(backAux.normal,(*outAux).normal,coverage);
(*outAux).normal=select(vec3f(0.0),normalize(aU),dot(aU,aU)>1e-12);
(*outAux).isBlank=backAux.isBlank&(*outAux).isBlank;
(*outAux).isShadowCatcher=backAux.isShadowCatcher&(*outAux).isShadowCatcher;
(*outAux).shadowCounts=mix(backAux.shadowCounts,(*outAux).shadowCounts,coverage);
${s?`        (*outAux).specularRadiance=mix(backAux.specularRadiance,(*outAux).specularRadiance,coverage);
`:""}        return mix(back,result,coverage);
}
back=result;backAux=*outAux;
front=true;query=false;event=0;depth=0;sampleIgnored=false;
si=primarySi;ma=primaryMa;ma.alpha=1.0;*outAux=zq;
path=Path();path.ray=ray;path.beta=vec3f(1.0);path.fromEye=true;
${s?`      resetRadianceSplit();
`:""}      path.alpha=select(1.0,0.0,rtUniform.transmissiveOutputAlphaMin<1.0);
}else{event++;}
}
return vec4f(0.0);
}
`:w===!1&&!k?`fn integrator(uv:vec2f,ray:Ray,outAux:ptr<function,RayTraceAuxiliary>)->vec4f{
${D?Z(J,"var querySurfaces: array<SurfaceInteraction, 2>;",We):q}
${ke}
${K}.ray=ray;
${K}.alpha=select(1.0,0.0,rtUniform.transmissiveOutputAlphaMin<1.0);
${K}.beta=vec3f(1.0);
${K}.fromEye=true;
${s?`  resetRadianceSplit();
`:""}  let bounceLimit=max(rtUniform.bounces,0);
let eventLimit=min(bounceLimit*3, ${l});
var isNotTransparent=false;
var depth=0;
var sampleIgnored=false;

for(var event=0;event<=eventLimit;event++){
${D?`
${R}.ray= ${K}.ray;
${R}.maximum=RAY_MAX_DISTANCE;
${R}.triangle= ${J}.triangleIndex;
${R}.instance= ${J}.instanceIndex;
${R}.kind=0;

for(var queryStage=0u;queryStage<rtUniform.loopUnrollGuard*2u;queryStage++){
let shadow=queryStage!=0u;
${R}.occluded=uL(${R}.ray,&${J},
select(depth,1,shadow),(event!=0)||shadow,!shadow&& ${K}.isNextRefraction,
!shadow&&event==0,select(0,1,shadow), ${R}.maximum,
${R}.triangle, ${R}.instance);
if(!shadow){
mx_vertex(true,&${ce},&${J},select(u32(depth),u32(depth+1),(event!=0)&!sampleIgnored), ${J}.hit&(event<eventLimit));
}
${R}.pending=false;
${n.materialXNormals?`      if(!shadow){materialx_normal(&${J});}`:""}
if(${R}.kind!=1){
`:`    ${o?Ga("true",`intersectScene(${K}.ray,&${J},depth,event!=0, ${K}.isNextRefraction,event==0);`,`&${ce}`,"si","select(u32(depth), u32(depth + 1), (event != 0) & !sampleIgnored)",n,`${J}.hit&(event<eventLimit)`):`intersectScene(${K}.ray,&${J},depth,event!=0, ${K}.isNextRefraction,event==0);
${si(`&${ce}`,"si",n)}`}
`}
if(event==0){
${me(J,ce,K,ke)}
isNotTransparent= ${ce}.transmissionWeight<0.001&& ${ce}.subsurfaceWeight<0.001&& ${ce}.alpha>0.99;
}else{
hy(&${K},&depth,&${J},&${ce},sampleIgnored);
}
if(isNotTransparent&&event>bounceLimit){ ${K}.abort=true;}
if(${K}.abort||event>=eventLimit){ ${D?`${s?`finalizeRadianceSplit(&${K},outAux);`:""} return vec4f(${K}.li, ${K}.alpha);`:"break;"} }
${D?"      }":""}
os(uv,&${K},&depth,&${J},&${ce},outAux,&sampleIgnored${D?", queryStage != 0u":""});
${D?`      if(${R}.pending){continue;}`:""}
if(${K}.abort){ ${D?`${s?`finalizeRadianceSplit(&${K},outAux);`:""} return vec4f(${K}.li, ${K}.alpha);`:"break;"} }
${D?`      break;
}`:""}
}
${s?`  finalizeRadianceSplit(&${K},outAux);
`:""}  return vec4f(${K}.li, ${K}.alpha);
}
`:w===!0&&!k?`
fn integrator(uv:vec2f,ray:Ray,outAux:ptr<function,RayTraceAuxiliary>)->vec4f{
${q}
var primarySi:SurfaceInteraction;
var primaryMa:OpenPbrResolvedMaterial;
var primaryReady=false;
var path:Path;path.ray=ray;
let bounceLimit=max(rtUniform.bounces,0);
let eventLimit=min(bounceLimit*3, ${l});
var depth=0;var event=0;var sampleIgnored=false;
var isNotTransparent=false;
var kX=0;
let bn=rtUniform.dispersionWavelengths==1;
var fa=false;
var fp=0;
var aF=0.0;
var wavelengthRngState:vec4u;
var fd=0u;
var wavelengthAux:RayTraceAuxiliary;
var color=vec3f(0.0);var alpha=0.0;
var dP=vec3f(0.0);
var dQ=vec3f(0.0);
${s?`  var cv=vec3f(0.0);
`:""}  var jk=true;

let Dp=min((${l} +1)*3,i32(rtUniform.loopUnrollGuard* ${Math.ceil((l+1)*3/4)}u));
for(var step=0;step<Dp;step++){
${o?Ga("!primaryReady | ((event != 0) & !path.abort)","intersectScene(path.ray, &si, depth, event != 0, path.isNextRefraction, !primaryReady);","&ma","si","select(0u, select(u32(depth), u32(depth + 1), !sampleIgnored), event != 0)",n,"si.hit & (event < eventLimit)"):`if(!primaryReady|((event!=0)&!path.abort)){
intersectScene(path.ray,&si,depth,event!=0,path.isNextRefraction,!primaryReady);
${si("&ma","si",n)}
}`}
if(event==0){
if(!primaryReady){
${be}
primarySi=si;primaryMa=ma;primaryReady=true;
fa=si.hit&(ma.transmissionWeight>0.001)&(ma.transmissionDispersionScale>0.001);
aF=sample1D(CAMERA_WAVELENGTH);
if(bn){
fp=min(i32(floor(aF*3.0)),2);
aF=fract(aF*3.0);
}
wavelengthRngState=s0;fd=hashedCounter;
}
si=primarySi;ma=primaryMa;wavelengthAux=*outAux;
${s?`      wavelengthAux.specularRadiance=vec3f(0.0);
resetRadianceSplit();
`:""}      if(!bn){
s0=wavelengthRngState;hashedCounter=fd;samplingBounce=0u;
wavelengthAux.isBlank=false;wavelengthAux.isShadowCatcher=false;
}
si.wavelength=0.0;si.spectralChannel=0;
if(!bn|fa){
let channel=select(kX,fp,bn);
si.spectralChannel=channel+1;
si.wavelength=cl(u32(channel),aF);
${L?`        AI(channel+1,si.wavelength,gO(ma));
if(spActive){si.spectralChannel=0;}
`:""}        ma.specularIor=sampling_cauchy_ior(si.wavelength,ma.specularIor,
ma.transmissionDispersionScale,ma.dispersionAbbeNumber);
}
path=Path();path.ray=ray;path.beta=vec3f(1.0);path.fromEye=true;
path.alpha=select(1.0,0.0,rtUniform.transmissiveOutputAlphaMin<1.0);
depth=0;sampleIgnored=false;
isNotTransparent=(ma.transmissionWeight<0.001)&(ma.subsurfaceWeight<0.001)&(ma.alpha>0.99);
${L?`      if(spActive&&kX>0&&ge==0){
${Il("spFlat",G)}
sM(&path,&si);
}
}
if(event>0&&!path.abort){
if(spActive&&ma.transmissionWeight>0.001&&gO(ma)){
${Rl("spFlat",G)}
ge=0;sM(&path,&si);
}
hy(&path,&depth,&si,&ma,sampleIgnored);
}`:`    }else if(!path.abort){
hy(&path,&depth,&si,&ma,sampleIgnored);
}`}
if(isNotTransparent&(event>bounceLimit)){path.abort=true;}
if(!path.abort&(event<eventLimit)){
os(uv,&path,&depth,&si,&ma,&wavelengthAux,&sampleIgnored${D?", false":""});
}
if(path.abort|(event>=eventLimit)){
${s?`      finalizeRadianceSplit(&path, &wavelengthAux);
`:""}      let result=vec4f(path.li,path.alpha);
if(bn){
*outAux=wavelengthAux;
let scale=select(1.0,3.0,fa);
${s?`        (*outAux).specularRadiance*=scale;
`:""}        return vec4f(result.rgb*scale,result.a);
}
${L?`      if(spActive){
(*outAux).isBlank=wavelengthAux.isBlank;

(*outAux).albedo=(wavelengthAux.albedo+wavelengthAux.albedo+wavelengthAux.albedo)/3.0;
(*outAux).normal=(wavelengthAux.normal+wavelengthAux.normal+wavelengthAux.normal)/3.0;
${s?`        (*outAux).specularRadiance=wavelengthAux.specularRadiance;
`:""}        return result;
}
`:""}${s?`      cv+=wavelengthAux.specularRadiance;
`:""}      color+=result.rgb;alpha=max(alpha,result.a);
dP+=wavelengthAux.albedo;
dQ+=wavelengthAux.normal;
jk=jk&wavelengthAux.isBlank;
kX++;
if(kX>=3){
(*outAux).albedo=dP/3.0;
(*outAux).normal=dQ/3.0;
(*outAux).isBlank=jk;
${s?`        (*outAux).specularRadiance=cv;
`:""}        return vec4f(color,alpha);
}
event=0;
}else{event++;}
}
return vec4f(0.0);
}
`:`fn integrator(uv:vec2f,ray:Ray,outAux:ptr<function,RayTraceAuxiliary>)->vec4f{
${q}
intersectScene(ray,&si,0,false,false,true);
${si("&ma","si",n)}
${be}
if(SPECTRAL){

var AV=vec3f(0.0);
var alpha=0.0;
var dP=vec3f(0.0);
var dQ=vec3f(0.0);
${s?`      var cv=vec3f(0.0);
`:""}      var jk=true;
var si2=si;
var ma2=ma;
var aF=sample1D(CAMERA_WAVELENGTH);
let wavelengthRngState=s0;
let fd=hashedCounter;
let bn=rtUniform.dispersionWavelengths==1;
let fa=si.hit&&
ma.transmissionWeight>0.001&&
ma.transmissionDispersionScale>0.001;
let yo=select(3,1,bn);
var fp=0;
if(bn){

fp=min(i32(floor(aF*3.0)),2);
aF=fract(aF*3.0);
}
for(var i=0;i<yo;i++){

if(!bn){
s0=wavelengthRngState;
hashedCounter=fd;
samplingBounce=0u;
}
si.wavelength=0.0;
si.spectralChannel=0;
if(!bn||fa){
let channel=select(i,fp,bn);
si.spectralChannel=channel+1;
si.wavelength=cl(u32(channel),aF);
${L?`          AI(channel+1,si.wavelength,gO(ma));
if(spActive){si.spectralChannel=0;}
`:""}          ma.specularIor=sampling_cauchy_ior(
si.wavelength,
ma.specularIor,
ma.transmissionDispersionScale,
ma.dispersionAbbeNumber
);
}
var wavelengthAux:RayTraceAuxiliary;
if(bn){
wavelengthAux=*outAux;
}else{
wavelengthAux.albedo=(*outAux).albedo;
wavelengthAux.normal=(*outAux).normal;
wavelengthAux.isBlank=false;
wavelengthAux.isShadowCatcher=false;
${s?`          wavelengthAux.specularRadiance=vec3f(0.0);
`:""}        }
let res=ka(uv,&si,ray,&ma,&wavelengthAux);
if(bn){
*outAux=wavelengthAux;
let scale=select(1.0,3.0,fa);
${s?`          (*outAux).specularRadiance*=scale;
`:""}          return vec4f(res.rgb*scale,res.a);
}
${s?`        cv+=wavelengthAux.specularRadiance;
`:""}        AV+=res.rgb;
alpha=max(alpha,res.a);
dP+=wavelengthAux.albedo;
dQ+=wavelengthAux.normal;
jk=jk&&wavelengthAux.isBlank;
si=si2;
ma=ma2;
}
(*outAux).albedo=dP/3.0;
(*outAux).normal=dQ/3.0;
(*outAux).isBlank=jk;
${s?`      (*outAux).specularRadiance=cv;
`:""}      return vec4f(AV,alpha);
}
else{
return ka(uv,&si,ray,&ma,outAux);
}
}
`}

fn my(ip:vec2f)->vec2f{
let p=2.0*ip-1.0;
let greater=abs(p.x)>abs(p.y);
let r=select(p.y,p.x,greater);
let theta=select(PI*(0.5-0.25*p.x/p.y),0.25*PI*p.y/p.x,greater);
return r*vec2f(cos(theta),sin(theta));
}

@compute@workgroup_size(${g}, ${g},1)
fn main(@builtin(global_invocation_id)globalId:vec3u){
let outputSize=rtUniform.outputSize;
let scaleOffset=rtUniform.scaleOffset;
var jitter=rtUniform.jitter;

${t?`  if(globalId.y>=mtPathParameters.y){return;}
let pathId=vec2u(globalId.x,globalId.y+mtPathParameters.x);
`:""}  let coord= ${t?"pathId":"globalId.xy"} *vec2u(scaleOffset.xy)+vec2u(scaleOffset.zw);
if(coord.x>=u32(outputSize.x)||coord.y>=u32(outputSize.y)){
return;
}
let idx=coord.x+coord.y*u32(outputSize.x);

if(
rtUniform.adaptiveSampling!=0&&
outNormal[idx].a>=textureLoad(
adaptiveSampleTargets,
vec2i(coord),
0
).r
){
return;
}

let uv=(vec2<f32>(f32(coord.x),f32(coord.y))+vec2f(0.5))/outputSize;

aK=coord;
aw=u32(outNormal[idx].a)+rtUniform.sampleSequenceOffset;
samplingBounce=0u;hashedCounter=0u;
${i0("outputSize",r,!1)}
gc(coord,i32(aw^cM(rtUniform.sequenceSeed)));
var cam=dj(uv+jitter);

if(cameraUniform.apertureRadius>0.0){

let eye=cameraUniform.viewInv[3].xyz;
let forward=-normalize(cameraUniform.viewInv[2].xyz);
let lc=eye+cam.d*(cameraUniform.focusDistance/dot(cam.d,forward));
let xm=cameraUniform.apertureRadius*my(sample2D(CAMERA_LENS));
let origin=(cameraUniform.viewInv*vec4f(xm,0.0,1.0)).xyz;
let dir=normalize(lc-origin);
initRay(&cam,origin,dir);
}

var outAux:RayTraceAuxiliary;
outAux.albedo=vec3f(0.0);
outAux.normal=vec3f(0.0);
outAux.isBlank=false;
outAux.isShadowCatcher=false;
${s?`  outAux.specularRadiance=vec3f(0.0);
`:""}${t?`  mtPathBegin(coord);
`:""}  var liAndAlpha=integrator(uv+jitter,cam,&outAux);

${(m||_)&&h>=0?`  liAndAlpha=${h>=50?"vec4f(photonQueryStats,1.0)":h>=30?`vec4f(causticHot[${h-30}],1.0)`:"liAndAlpha"};
`:""}  

${C?`  let unclampedColor = liAndAlpha.rgb;
`:""}  if(rtUniform.clamping>0.0){
let clamping=rtUniform.clamping;
liAndAlpha=vec4(clamp(liAndAlpha.rgb,-vec3f(clamping),vec3f(clamping)),liAndAlpha.a);
}
if(!(liAndAlpha.x<INF&&liAndAlpha.x>-EPS)){
liAndAlpha=vec4f(0.0,0.0,0.0,1.0);
}

if(outAux.isShadowCatcher){

let ba=gn(cam);
let uS=select(0.0,1.0,ba.a>=0.01);
let lq=vec4f(ba.rgb*ba.a,ba.a);

outShadowCatcher[idx].mask+=vec4f(1.0,ba.a,uS,0.0);
outShadowCatcher[idx].moments+=vec4f(0.0,0.0,outAux.shadowCounts);
outShadowCatcher[idx].background+=lq;
outColor[idx]+=lq;
outAlbedo[idx]+=vec4f(outAux.albedo,uS);
jj(idx,ba.rgb,outAux.normal);

let counts=outAux.shadowCounts;
let visibility=1.0-select(0.0,counts.x/counts.y,counts.y>0.0);
kz(idx,visibility*select(
1.0,dot(ba.rgb,luminance),ba.a>=0.01
));
}
else{
if(HAS_SHADOW_CATCHER&&outAux.isBlank&&USE_BACKGROUND&&!USE_BACKGROUND_MAP&&rtUniform.backgroundColor.a>=0.99999){

outShadowCatcher[idx].background+=liAndAlpha;
outShadowCatcher[idx].mask.g+=liAndAlpha.a;
}
outColor[idx]+=liAndAlpha;
outAlbedo[idx]+=vec4f(outAux.albedo,select(1.0,0.0,outAux.isBlank));
jj(idx,liAndAlpha.rgb,outAux.normal);
kz(idx,dot(liAndAlpha.rgb,luminance));
}
${C?`  if(!outAux.isShadowCatcher){

let ag=select(vec3f(1.0),unclampedColor,abs(unclampedColor)>vec3f(1e-20));
let reflected=outAux.specularRadiance*(liAndAlpha.rgb/ag);
outRadiance[idx]+=vec4f(select(vec3f(0.0),reflected,all(abs(reflected)<vec3f(INF))),0.0);
}
`:""}${t?`  mtPathEnd(outAux.normal, outAux.albedo);
`:""}}
`+qu(n)+Og+(i.displayAovStorage?Vu(n,C,b):Ks(n,C,b));const et={USE_BACKGROUND:1,USE_BACKGROUND_MAP:2,USE_GROUNDED_BACKGROUND:4};return ge=ge.replace(/\b(?:USE_BACKGROUND|USE_BACKGROUND_MAP|USE_GROUNDED_BACKGROUND)\b/g,W=>`((rtUniform.backgroundFlags& ${et[W]})!=0)`),ge=ge.replace(new RegExp(`\\b(?:${Object.keys(ot).join("|")})\\b`,"g"),W=>S===void 0||T&&W==="USE_ENVMAP"&&(S&ot[W])!==0?`((rtUniform.sceneFeatureFlags& ${ot[W]}u)!=0u)`:(S&ot[W])!==0?"true":"false"),ge}const Zs=["ATTR_STRIDE","NORMAL_OFF","UV_OFF","UV1_OFF","COLOR_OFF","TANGENT_OFF","MATERIALINDEX_OFF"],Js=["HAS_VERTEX_UV","HAS_VERTEX_TANGENT","HAS_TRIANGLE_MATERIAL","COLOR_FLOAT","NORMAL_FLOAT","USE_VERTEX_COLOR"],cf=[...Zs,...Js,"USE_UV","USE_TANGENT"];function h0(i,e){Zs.forEach((t,a)=>{e[a]=Number(i[t]??0)}),e[7]=Js.reduce((t,a,r)=>t|(i[a]?1<<r:0),0)}function d0(i){const e={};return Zs.forEach((t,a)=>{e[t]=`rtUniform.${a<4?"vertexLayout0":"vertexLayout1"}.${"xyzw"[a%4]}`}),Js.forEach((t,a)=>{e[t]=`((rtUniform.vertexLayout1.w& ${1<<a})!=0)`}),e.USE_UV=e.HAS_VERTEX_UV,e.USE_TANGENT=e.HAS_VERTEX_TANGENT,i.replace(new RegExp(`\\b(?:${cf.join("|")})\\b`,"g"),t=>e[t])}const Qs=["NUM_MAPS","TLAS_STACK_SIZE","BLAS_STACK_SIZE","NUM_UNIFORM_LIGHTS"],p0=[...Object.keys(ot),"USE_BACKGROUND","USE_BACKGROUND_MAP","USE_GROUNDED_BACKGROUND",...Oc,"USE_ANISOTROPY_DIRECTIONS","USE_COAT_NORMAL_FRAMES","HAS_ALPHA_BLEND","HAS_ALPHA_MASK"];function uf(i,e=!1){return Object.keys(i).sort().filter(t=>!Qs.includes(t)&&!p0.includes(t)&&!(e&&cf.includes(t)))}function m0(i,e=!1,t=!1){const a=Qs.map(s=>`const ${s} = ${i[s]};`).join(`
`),n=uf(i,t).map(s=>{const o=i[s];return`${e?"const":"override"} ${s} = ${typeof o=="boolean"?o?"true":"false":o.toString()};`}).join(`
`);return`
${a}
${n}
`}function g0(i,e,t=!1,a="",r=!1,n){i=i;const s=f0({...e,spectral:t?!!i.SPECTRAL:void 0,samplingPattern:t?Number(i.SAMPLING_PATTERN):void 0,sceneCapabilities:t&&i.SCENE_CAPABILITIES!==void 0?Number(i.SCENE_CAPABILITIES):void 0,materialCapabilities:t&&i.MATERIAL_CAPABILITIES!==void 0?Number(i.MATERIAL_CAPABILITIES):void 0,lightCapabilities:t&&i.LIGHT_CAPABILITIES!==void 0?Number(i.LIGHT_CAPABILITIES):void 0},a,r);return(e.independentTextures?`enable wgpu_binding_array;
`:"")+m0(i,t,e.runtimeVertexLayout)+(e.runtimeVertexLayout?d0(s):s)}function v0(i){return i.projection!=="perspective"?0:.5*i.sensorHeight*Math.max(i.zoom,Number.EPSILON)/Math.tan(i.fov*Math.PI/360)}function is(i){if(!(i.fStop>0)||!(i.metersPerUnit>0))return 0;const e=v0(i)/(2*i.fStop)/1e3/i.metersPerUnit;return Number.isFinite(e)&&e>0?e:0}function Dl(i,e,t,a,r){const n=new Float32Array(r?52:36);for(let s=0;s<16;s++)n[s]=i[s],n[16+s]=e[s];return n[32]=t,n[33]=a,r&&n.set(r,36),n}const _0=["position","normal","tangent","color","uv","uv1","indices","materialIndex"];function Ul(i){return[i.version,i.dynamic,Ne(i),..._0.flatMap(e=>{const t=i[e];return[t?.array,t?.array.length,t?.itemSize]})]}class y0{_states=new Map;capture(e){this._states.clear();for(const t of e.residentBindings)t.mesh.geometry===t.geometry&&this._states.set(t.geometry,Ul(t.geometry))}update(e,t){const a=new Map(e.geometries.map((c,u)=>[c,u])),r=new Set;for(const c of t){const u=this._states.get(c.geometry);if(!u||c.materials.length!==1||c.geometry.materialIndex||c.materials[0].displacementMap)return;if(!r.has(c.geometry)){if(Ul(c.geometry).some((h,d)=>h!==u[d]))return;r.add(c.geometry)}}const n=[],s=new Map,o=new Map(e.residentBindings.map(c=>[c.geometry,c])),l=t.filter(c=>c.geometry.position.array.length>0).map(c=>{const u=c.materials[0];let f=s.get(u);f==null&&(f=n.length,n.push(u),s.set(u,f));const h=o.get(c.geometry);return{mesh:c,geometry:c.geometry,blasIndex:a.get(c.geometry),materialIndices:[f],displacementScale:0,bvhBounds:h?.bvhBounds??Lr(c.geometry)}});return cu({...e,materials:n,residentBindings:l},t)}}function b0(i,e){const t=new Map(e.map(a=>[a,Ar(a)]));for(const a of i)for(let r=0;r<a.materials.length;r++){const n=t.get(a.materials[r]);n!==void 0&&(a.materialKeys[r]=n)}}function x0(i){const e=new Map,t=a=>{let r=e.get(a);return r===void 0&&(r=Ar(a),e.set(a,r)),r};return i.map(a=>({mesh:a,instanceCount:a instanceof At?a.count:1,instanceVersion:a instanceof At?a.transformsVersion:0,instanceTransforms:a instanceof At?a.transforms:void 0,instanceColors:a instanceof At?a.colors:void 0,colorVersion:a instanceof At?a.colorsVersion:0,geometry:a.geometry,bvh:Ne(a.geometry),materials:a.materials.slice(),materialKeys:a.materials.map(t),visible:a.visible,geometryVersion:a.geometry.version,positionArray:a.geometry.position.array,positionItemSize:a.geometry.position.itemSize,indexArray:a.geometry.indices.array,indexItemSize:a.geometry.indices.itemSize,materialIndexArray:a.geometry.materialIndex?.array,materialIndexItemSize:a.geometry.materialIndex?.itemSize,matrix:Array.from(a.transform)}))}function Wa(i){const e=new WeakMap;return i.forEach(t=>e.set(t.mesh,t)),e}function S0(i,e){return i.length!==e.length||i.some((t,a)=>t.mesh!==e[a]?.mesh||t.instanceCount!==e[a]?.instanceCount||t.visible!==e[a]?.visible||t.materials.some((r,n)=>r!==e[a]?.materials[n]))}function M0(i,e,t){const a=new Map(i.flatMap(r=>r.materials.map((n,s)=>[n,r.materialKeys[s]])));return e.length!==t.length||e.some((r,n)=>r!==t[n]||a.has(r)&&Ar(r)!==a.get(r))}function w0(i,e,t){return{level:i?.level==="textures"?"textures":e.level,emission:!!i?.emission||e.emission,emissiveMap:!!i?.emissiveMap||e.emissiveMap,materials:new Set([...i?.materials??[],...t])}}const A0=["position","normal","uv","uv1","color","tangent","materialIndex"],zl=new WeakMap;function as(i){let e=zl.get(i);if(!e){e={source:new Map,prepared:new Map};for(const t of i.instanceBindings)for(const[a,r]of[[e.source,t.mesh.geometry],[e.prepared,t.geometry]]){let n=a.get(r);n||a.set(r,n=[]),n.push(t)}zl.set(i,e)}return e}function E0(i,e){return e.every(t=>{const a=as(i).source.get(t)??[];return a.length>0&&a.every(r=>!r.mesh.materials.some(n=>n.displacementMap)&&r.geometry.position.array===t.position.array)})}function P0(i,e,t,a,r){const{vertexOffset:n,indexOffset:s,materialIndices:o}=t,l=i.vertexCount;for(const u of A0){if(u==="materialIndex"||r&&u!=="position"&&u!=="normal"&&u!=="tangent")continue;const f=e[u];if(!f)continue;const h=u==="uv1"?i.uv1??i.uv:i[u],d=n*f.itemSize;if(h&&h.itemSize!==f.itemSize)for(let p=0;p<l;p++)for(let g=0;g<f.itemSize;g++)f.array[d+p*f.itemSize+g]=g<h.itemSize?h.array[p*h.itemSize+g]:u==="tangent"&&!hs(i)?2:0;else h?f.array.set(h.array,d):f.array.fill(u==="color"?1:0,d,d+l*f.itemSize)}if(!a)return;ou(i,o,e.materialIndex.array,n);const c=i.indexArray;for(let u=0;u<c.length;u++)C0(e,s+u,c[u]+n)}function ff(i,e){const t=i?.geometryStates.get(e);return!!t&&(t.topologyVersion!==e.topologyVersion||t.indices!==e.indices.array||t.indexCount!==e.indexArray.length)}function T0(i,e,t={}){const a=[],r=[],n=new Set;let s=!1,o=!1,l=0;const c=new Map;i.geometries.forEach((u,f)=>{const h=as(i).prepared.get(u)?.[0].mesh.geometry??u,d=f<i.blases.length?i.blases[f].bvh:void 0;if(e.has(h)){const p=i.geometryRegions.get(u),g=ff(i,h),m=!g&&nu(h);if(t.softwareBvhs!==!1){const y=t.displacement?.get(u),b=y?u:h;let x=c.get(b);if(!x){x=y?Ne(u)??Ne(h):Ne(h);const P=y?{normal:h.normal.array,scale:y.scale,ranges:y.ranges}:void 0;(g||!x||h.dynamic&&x.builder!=="builtin"||!yu(x,h,P))&&(x=$s(h,y?.scale,y?.ranges)),ei(h,x),c.set(b,x)}ei(u,x),i.blases[f].bvh=x,s||=d?.buffer.byteLength!==x.buffer.byteLength,o||=d?.buffer.byteLength!==x.buffer.byteLength||d?.layout!==x.layout,r.push({blas:x,offset:l})}u.version=h.version,i.mergedAttributes!==!1&&P0(h,i.geometry,p,g,m);const _=h.vertexCount,v=a[a.length-1];i.mergedAttributes!==!1&&v&&v.first+v.count===p.vertexOffset&&v.topologyChanged===g&&v.deformationOnly===m?v.count+=_:a.push({first:p.vertexOffset,count:_,topologyChanged:g,deformationOnly:m});for(const y of as(i).prepared.get(u)??[]){const b=t.softwareBvhs===!1?Ns(u):Lr(u);Yo(y.bvhBounds[0],ze(b[0])),Yo(y.bvhBounds[1],ze(b[1])),n.add(y.mesh)}}f<i.blases.length&&(l+=i.blases[f].bvh.buffer.byteLength)});for(const u of e)i.geometryStates.set(u,{topologyVersion:u.topologyVersion,indices:u.indices.array,indexCount:u.indexArray.length});return{vertices:a,blases:r,meshes:n,resized:s,relocated:o}}function C0(i,e,t){const a=i.indexArray;a[e]=t}function hf(i){const e=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);if(i)for(let t=0;t<3;t++){const a=t*4,r=Math.hypot(i[a],i[a+1],i[a+2]);if(r>0)for(let n=0;n<3;n++)e[a+n]=i[a+n]/r}return e}function R0(i){const e=i.find(t=>t.type==="EnvironmentLight");return hf(e?.type==="EnvironmentLight"?e.transform:void 0)}function I0(i){return hf(i&&!Array.isArray(i)&&"type"in i&&i.type==="Equirect"?i.transform:void 0)}function B0(i){const e=i&&!Array.isArray(i)&&"type"in i?i:void 0,t=e?.type==="GroundedSkybox"?e.rotation??0:0;return new Float32Array([Math.cos(t),Math.sin(t),Math.max(0,e?.intensity??1),0])}const kl=new WeakMap,Nl={width:8,height:4};function L0(i){let e;if(Array.isArray(i))e=df(1,1,i);else{const t="map"in i?i.map:i,a=kl.get(t);if(a?.image===t.image&&a.version===t.version)return a.result;if(Ra(t.image))e=pf(t.image,1);else if(qt(t.image))e={width:t.image.width,height:t.image.height,data:t.image.data};else return;kl.set(t,{image:t.image,version:t.version,result:e})}return e}function O0(i,e){let t=D0(e);if("sky"in t){for(const a of i)for(let r=0;r<3;r++)t.ambient[r]+=a.color[r]*a.intensity;return t}return i.length>0&&e.length>0&&(t={width:t.width,height:t.height,data:t.data.slice()}),i.forEach(a=>{z0(a,t)}),t}const Fl=new WeakMap;function D0(i){let e;if(i.length>0){const t=i[0];if(Ra(t.map.image)){const r=Number.isFinite(t.intensity)?Math.max(0,t.intensity):1;return pf(t.map.image,r)}e={width:t.map.image.width,height:t.map.image.height,data:t.map.image.data,distributionCacheKey:t.map.source??t.map.image.data,distributionCacheVersion:t.map.version};const a=Number.isFinite(t.intensity)?Math.max(0,t.intensity):1;if(a!==1||!(e.data instanceof Float32Array)){const r=Fl.get(t);if(r&&r.data===e.data&&r.width===e.width&&r.height===e.height&&r.version===t.map.version&&r.intensity===a)return r.image;const n=e.data instanceof Uint8Array||e.data instanceof Uint8ClampedArray?1/255:1,s=Float32Array.from(e.data,(l,c)=>l*n*(c%4===3?1:a)),o={width:e.width,height:e.height,data:s};Fl.set(t,{data:e.data,width:e.width,height:e.height,version:t.map.version,intensity:a,image:o}),e=o}}else e=df(Nl.width,Nl.height,[0,0,0,1]);return e}function df(i,e,t,a){const r=i*e,n=new Float32Array(r*4);return t&&Array.isArray(t)&&U0(n,t,a),{width:i,height:e,data:n}}function U0(i,e,t=1){for(let a=0;a<i.length;)i[a++]=e[0]*t,i[a++]=e[1]*t,i[a++]=e[2]*t,i[a++]=e[3];return i}function z0(i,e){const t=i.color,a=i.intensity,r=e.data;for(let n=0;n<r.length;)r[n++]+=t[0]*a,r[n++]+=t[1]*a,r[n++]+=t[2]*a,n++}function pf(i,e){return{sky:i,width:i.width,height:i.height,intensity:e,ambient:[0,0,0]}}class k0{_snapshot=[];_image;update(e){const t=e.filter(n=>n.type==="AmbientLight"),a=e.filter(n=>n.type==="EnvironmentLight"),r=[...t.map(Ei),...a.map(n=>[n,n.map,n.map.image,n.map.version,n.map.source,n.intensity])];return(r.length!==this._snapshot.length||r.some((n,s)=>!dt(n,this._snapshot[s])))&&(this._image=r.length?O0(t,a):void 0,this._snapshot=r),this._image}}class N0{_snapshot=[];_hadTexture=!1;update(e){const t=e.map(s=>s.type==="RectLight"?s.texture:void 0),a=t.flatMap(s=>s?[s,s.version,s.image,s.flipY,...s.uvScale,...s.uvOffset,s.uvChannel,s.wrapS,s.wrapT,s.colorSpace]:[void 0]),r=t.some(s=>!!s),n=(this._hadTexture||r)&&!dt(a,this._snapshot);return this._snapshot=a,this._hadTexture=r,n}}const Bi=new WeakMap;let $l=1;function aa(i){return i?(Bi.has(i)||Bi.set(i,$l++),Bi.has(i.image)||Bi.set(i.image,$l++),[Bi.get(i),Bi.get(i.image),i.version,i.uvScale.join(","),i.uvOffset.join(","),i.uvChannel,i.flipY,i.wrapS,i.wrapT,i.colorSpace,i.normalMapFrame].join(":")):"-"}function Tn(i,e){return JSON.stringify(e.map(t=>i[t]))}function Gl(i){const e=i.graph&&Object.keys(i.graph.terminal).some(t=>t==="emissionColor"||t==="emissionLuminance"||i.emissionLuminance>0&&(t==="coatWeight"||t==="coatColor"))?i.graph:void 0;return{graph:e,graphRevision:e?.revision,slots:i.graph?JSON.stringify(Kh(i)?.plan.maps):void 0,paramKey:Tn(i,oh),textureKey:(i.graph?.nodes.flatMap(t=>Object.values(t.inputs??{}).map(a=>a.value instanceof ht?aa(a.value):"")).join("|")??"")+"|"+Cc.map(t=>{const a=i[t];return typeof a=="number"?String(a):aa(a)}).join("|"),geometryKey:Tn(i,sh)+"|"+aa(i.displacementMap),emissive:Tn(i,["emissionColor","emissionLuminance","coatWeight","coatColor","unlit","shadowCatcher"])+"|"+aa(i.coatWeightMap),emissiveMap:aa(i.emissiveMap)}}function oy(i){return!i.unlit&&!i.shadowCatcher&&lt(oi(i))>1e-8}class F0{_snapshots=new WeakMap;capture(e){for(const t of e)this._snapshots.set(t,Gl(t))}classify(e){let t="params",a=!1,r=!1;const n={params:0,emission:1,textures:2,geometry:3};for(const s of e){const o=this._snapshots.get(s),l=Gl(s),c=!o||o.emissive!==l.emissive||o.graph!==l.graph||o.graphRevision!==l.graphRevision;a||=c,r||=!o||o.emissiveMap!==l.emissiveMap;const u=!o||l.geometryKey!==o.geometryKey?"geometry":l.textureKey!==o.textureKey||l.slots!==o.slots?"textures":c?"emission":"params";n[u]>n[t]&&(t=u)}return{level:t,emission:a,emissiveMap:r}}}const $0=`
@group(0)@binding(0)var radiance:texture_2d<f32>;

@group(0)@binding(1)var<storage,read_write>pixels:array<vec2f>;
@group(0)@binding(2)var<storage,read_write>rows:array<vec2f>;
@group(0)@binding(3)var output:texture_storage_2d<rg32float,write>;
var<workgroup>scan:array<f32,256>;
var<workgroup>yA:f32;

fn kE(lane:u32){
workgroupBarrier();
for(var offset=1u;offset<256u;offset*=2u){
var previous=0.0;
if(lane>=offset){previous=scan[lane-offset];}
workgroupBarrier();
scan[lane]+=previous;
workgroupBarrier();
}
}

@compute@workgroup_size(256)
fn scanRows(@builtin(workgroup_id)group:vec3u,@builtin(local_invocation_index)lane:u32){
let size=textureDimensions(radiance);
let y=group.x;
if(lane==0u){yA=0.0;}
workgroupBarrier();
for(var start=0u;start<size.x;start+=256u){
let x=start+lane;
var weight=0.0;
if(x<size.x){

var maximum=0.0;
for(var dy=-1;dy<=1;dy++){
for(var dx=-1;dx<=1;dx++){
let p=clamp(vec2i(i32(x)+dx,i32(y)+dy),vec2i(0),vec2i(size)-1);
maximum=max(maximum,dot(textureLoad(radiance,p,0).rgb,vec3f(0.2126,0.7152,0.0722)));
}
}
weight=max(maximum,1e-12)*sin(3.141592653589793*(f32(y)+0.5)/f32(size.y));
}
scan[lane]=weight/f32(size.x);
kE(lane);
if(x<size.x){pixels[y*size.x+x]=vec2f(yA+scan[lane],weight);}
workgroupBarrier();
if(lane==0u){yA+=scan[255];}
workgroupBarrier();
}
if(lane==0u){rows[y]=vec2f(0.0,yA);}
}

@compute@workgroup_size(256)
fn scanMarginal(@builtin(local_invocation_index)lane:u32){
let height=textureDimensions(radiance).y;
if(lane==0u){yA=0.0;}
workgroupBarrier();
for(var start=0u;start<height;start+=256u){
let y=start+lane;
var integral=0.0;
if(y<height){integral=rows[y].y;}
scan[lane]=integral/f32(height);
kE(lane);
if(y<height){rows[y].x=yA+scan[lane];}
workgroupBarrier();
if(lane==0u){yA+=scan[255];}
workgroupBarrier();
}
}

@compute@workgroup_size(16,16)
fn normalize(@builtin(global_invocation_id)id:vec3u){
let size=textureDimensions(radiance);
let x=id.x;
let y=id.y;
if(x>=size.x+2u||y>=size.y+1u){return;}
var value=vec2f(0.0);
if(x==0u){
let total=rows[size.y-1u].x;
if(y>0u){value.x=rows[y-1u].x/total;}
if(y<size.y){value.y=rows[y].y/total;}
}else if(y<size.y){
let integral=rows[y].y;
if(x>1u){value.x=pixels[y*size.x+x-2u].x/integral;}
if(x<=size.x){value.y=pixels[y*size.x+x-1u].y/integral;}
}
textureStore(output,vec2i(id.xy),vec4f(value,0.0,0.0));
}
`;class Cn{device;layout;pipelines;pixels;rows;static supported(e,t,a){return t*a*8<=Math.min(e.limits.maxStorageBufferBindingSize,e.limits.maxBufferSize)}constructor(e){this.device=e,this.layout=e.createBindGroupLayout({label:"Environment distribution",entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,texture:{sampleType:"unfilterable-float"}},{binding:1,visibility:GPUShaderStage.COMPUTE,buffer:{type:"storage"}},{binding:2,visibility:GPUShaderStage.COMPUTE,buffer:{type:"storage"}},{binding:3,visibility:GPUShaderStage.COMPUTE,storageTexture:{access:"write-only",format:"rg32float"}}]});const t=e.createShaderModule({label:"Environment distribution",code:$0}),a=e.createPipelineLayout({bindGroupLayouts:[this.layout]});this.pipelines=["scanRows","scanMarginal","normalize"].map(r=>e.createComputePipeline({label:`Environment distribution ${r}`,layout:a,compute:{module:t,entryPoint:r}}))}build(e,t){const{width:a,height:r}=e;(this.pixels?.size!==a*r*8||this.rows?.size!==r*8)&&(this.dispose(),this.pixels=this.device.createBuffer({label:"Environment row scans",size:a*r*8,usage:GPUBufferUsage.STORAGE}),this.rows=this.device.createBuffer({label:"Environment marginal scan",size:r*8,usage:GPUBufferUsage.STORAGE}));const n=this.device.createBindGroup({layout:this.layout,entries:[{binding:0,resource:e.createView()},{binding:1,resource:{buffer:this.pixels}},{binding:2,resource:{buffer:this.rows}},{binding:3,resource:t.createView()}]}),s=this.device.createCommandEncoder({label:"Environment distribution"}),o=[[r,1],[1,1],[Math.ceil((a+2)/16),Math.ceil((r+1)/16)]];this.pipelines.forEach((l,c)=>{const u=s.beginComputePass();u.setPipeline(l),u.setBindGroup(0,n),u.dispatchWorkgroups(...o[c]),u.end()}),this.device.queue.submit([s.finish()])}dispose(){this.pixels?.destroy(),this.rows?.destroy(),this.pixels=void 0,this.rows=void 0}}function Wl(i){return`${i.SCENE_CAPABILITIES},${i.MATERIAL_CAPABILITIES},${i.LIGHT_CAPABILITIES}`}function G0(i){let e=0;for(let t of[i.SCENE_CAPABILITIES,i.MATERIAL_CAPABILITIES,i.LIGHT_CAPABILITIES])for(;t;)t&=t-1,e++;return e}class W0{capacity;variants=new Map;constructor(e=128){this.capacity=e}find(e,t){let r=e+":"+Wl(t),n=this.variants.get(r);if(!n){let s=1/0;for(const[o,l]of this.variants){if(l.structure!==e||!Mm(l.capabilities,t))continue;const c=G0(l.capabilities);c<=s&&(r=o,n=l,s=c)}}if(n)return this.variants.delete(r),this.variants.set(r,n),n.capabilities}remember(e,t){const a=e+":"+Wl(t);this.variants.delete(a),this.variants.set(a,{structure:e,capabilities:t}),this.variants.size>this.capacity&&this.variants.delete(this.variants.keys().next().value)}clear(){this.variants.clear()}}function eo(i,e,t){return Math.min(Math.max(i,e),t)}function j0(i,e,t=1e-4){for(let a=0;a<i.length;a++)if(Math.abs(i[a]-e[a])>t)return!1;return!0}const H0=typeof navigator<"u"&&navigator.userAgent.match("Macintosh");let ra;function ly(){if(ra!==void 0)return ra;if(ra=!1,H0)try{const i=fi().getContext("webgl"),e=i&&i.getExtension("WEBGL_debug_renderer_info"),t=e&&i.getParameter(e.UNMASKED_RENDERER_WEBGL)||"";t.match(/Apple M/)||t.match(/Apple GPU/)||(ra=!0)}catch{}return ra}const V0=.125;function q0(i,e,t,a,r=i,n=V0){const s=i*Math.sqrt(t/Math.max(e,.1)),o=s<.25?128:16,l=eo(Math.round(s*o)/o,n,Math.max(n,a));return Math.abs(Math.log(l/r))>=Math.log(1.15)?l:r}const jl=new WeakMap;function rs(i){return"sky"in i?i:i.distributionCacheKey??i.data}function Y0(i,e){return i===e?!0:!i||!e?!1:rs(i)===rs(e)&&i.width===e.width&&i.height===e.height&&("sky"in i?0:i.distributionCacheVersion??0)===("sky"in e?0:e.distributionCacheVersion??0)}function X0(i){const e=rs(i),t=i.distributionCacheVersion??0,a=jl.get(e);if(a&&a.width===i.width&&a.height===i.height&&a.version===t)return a.distribution;const r=i.data,n=i.width+2,s=i.height+1,o=K0(n,s,2),l={width:n,height:s,data:o.array},c=Z0(r,i.width,i.height),u=new Float32Array(i.width*i.height);for(let h=0;h<i.height;h++){const d=h*i.width;for(let p=0;p<i.width;p++)u[d+p]=Math.max(0,c[d+Math.max(0,p-1)],c[d+p],c[d+Math.min(i.width-1,p+1)])}for(let h=0;h<i.height;h++){const d=Math.sin(Math.PI*(h+.5)/i.height),p=Math.max(0,h-1)*i.width,g=h*i.width,m=Math.min(i.height-1,h+1)*i.width;for(let v=0;v<i.width;v++){const y=Math.max(u[p+v],u[g+v],u[m+v],1e-12)*d;o.set(v+2,h,0,o.get(v+1,h,0)+y/i.width),o.set(v+1,h,1,y)}const _=o.get(l.width-1,h,0);for(let v=1;v<o.width;v++)o.set(v,h,0,o.get(v,h,0)/_),o.set(v,h,1,o.get(v,h,1)/_);o.set(0,h+1,0,o.get(0,h,0)+_/i.height),o.set(0,h,1,_)}const f=o.get(0,o.height-1,0);for(let h=0;h<o.height;h++)o.set(0,h,0,o.get(0,h,0)/f),o.set(0,h,1,o.get(0,h,1)/f);return l.data=o.array,jl.set(e,{width:i.width,height:i.height,version:t,distribution:l}),l}function K0(i,e,t){const a=new Float32Array(t*i*e);return{set(r,n,s,o){a[t*(n*i+r)+s]=o},get(r,n,s){return a[t*(n*i+r)+s]},width:i,height:e,channels:t,array:a}}function Z0(i,e,t){return i instanceof Uint8Array||i instanceof Uint8ClampedArray?ja(i,e,t,1/255):(i instanceof Float32Array,ja(i,e,t,1))}function ja(i,e,t,a){const r=Math.max(Math.floor(Tr(i)/(e*t)),1),n=new Float32Array(e*t);for(let s=0;s<t;s++)for(let o=0;o<e;o++){const l=r*(s*e+o);n[s*e+o]=a*(.2126*wi(i,l)+.7152*wi(i,l+Math.min(1,r-1))+.0722*wi(i,l+Math.min(2,r-1)))}return n}function J0(i,e,t,a){const{tileSize:r,targets:n}=i,s=Math.ceil(e/r),o=Math.ceil(t/r);if(i.width!==e||i.height!==t||!Number.isSafeInteger(r)||r<1||n.length!==s*o)throw new Error("Offline sample tiles must match the render extent.");const l=new Float32Array(e*t);let c=1,u=0;for(let f=0;f<o;f++){const h=f*r,d=Math.min(h+r,t);for(let p=0;p<s;p++){const g=p*r,m=Math.min(g+r,e),_=n[f*s+p];if(_<1||_>a)throw new Error("Offline sample tile is outside the sample budget.");c=Math.max(c,_),u+=_*(m-g)*(d-h);for(let v=h;v<d;v++){const y=(t-1-v)*e;l.fill(_,y+g,y+m)}}}return{width:e,height:t,data:l,maximum:c,average:u/(e*t)}}function Rn(i,e){return Number.isFinite(i)?Math.max(1,Math.round(i)):e}function Q0(i,e,t,a,r,n){return!!i&&i.width===e&&i.height===t&&i.tileSize===a&&i.columns===r&&i.rows===n&&i.variance.length===r*n}function ev(i,e,t){const a=Rn(i.maxSamples,1),r=Math.min(a,Rn(i.minSamples,Math.min(a,16))),n=Rn(i.tileSize,16),s=Math.ceil(e/n),o=Math.ceil(t/n);return{maxSamples:a,minSamples:r,tileSize:n,columns:s,rows:o,absoluteError:Math.max(i.absoluteError??.002,1e-8),relativeError:Math.max(i.relativeError??.03,0),confidence:Math.max(i.confidence??1.96,.01),previous:Q0(i.previous,e,t,n,s,o)?i.previous:void 0}}const Hl=Float32Array,Vl=6;function to(i){if(i instanceof Error)return i.message;if(typeof i=="string")return i;if(i&&typeof i=="object"&&"message"in i){const e=i.message;if(typeof e=="string"&&e.length>0)return e}return String(i)}function tv(...i){return[...new Set(i.filter(e=>e!=null).map(to).filter(Boolean))].join(`
`)}const iv=32,av=2,ql={HAS_MEDIUM:!0,USE_UV1:!0,USE_ANISOTROPY_DIRECTIONS:!0,USE_COAT_NORMAL_FRAMES:!0},rv=(i,e)=>i?{...ql,HAS_ALPHA:!0,HAS_ALPHA_MASK:!0,HAS_ALPHA_BLEND:!0,USE_TANGENT:e?.tangent!=null}:ql,nv=ot.HAS_COAT|ot.HAS_FUZZ|ot.HAS_THIN_FILM|ot.HAS_SUBSURFACE,sv=Object.values(vs).reduce((i,e)=>i|e,0),ov=(i,e)=>({SCENE_CAPABILITIES:i.SCENE_CAPABILITIES|nv|(e?sv:0),MATERIAL_CAPABILITIES:i.MATERIAL_CAPABILITIES|js,LIGHT_CAPABILITIES:i.LIGHT_CAPABILITIES|(e?st.emissive:0)}),lv=2e3,cv=1,uv=4,Yl=new WeakMap;function Xl(i){let e=Yl.get(i);return e||Yl.set(i,e={calibration:new Vc(pa()),clock:new Vh}),e}function ni(){return typeof performance>"u"?Date.now():performance.now()}function fv(i){let e=1;for(let t=i.indexOf(`
`);t>=0;t=i.indexOf(`
`,t+1))e++;return e}function hv(i){let e=2166136261;for(let t=0;t<i.length;t++)e=Math.imul(e^i.charCodeAt(t),16777619);return(e>>>0).toString(16).padStart(8,"0")}function Kl(...i){return i.some(e=>/(?:compute )?library failed creation/i.test(to(e)))}function dv(i,e,t,a=[]){return hg(i,e,t,r=>a[r])}class io{_textureSelection;_acceptedEditingFamily;_aovPrimitiveCache=new jm;_device;_rayTracePipeline;_targetAspect=1;_width=0;_height=0;_meshes=[];_causticKey="";_photonMapping=!1;_photonMap;_causticLoading;_causticError;_causticLight;_causticSettings;_causticPerspective=!0;_causticCameraScale=1;_causticBounds=[0,0,0,0];_transport;_lightTracing=!1;_causticGraphFlags=!1;_sceneEnvironment=new k0;_rectLightTextures=new N0;_analyticLights=[];_iesProfileTexelOffsets=new Int32Array(0);_graphs;shaderPrefetch="off";_editingRequest;_editingFallbackRequest;_hasUniversalVariant=!1;_leanRequest;_failedPrefetch=new Set;get graphs(){return this._graphs||(this._graphs=qc(()=>{this._disposed||(this._needsUpdateMeshData=!0,this.startEditingPrefetch())}),this._graphs.interpreterAvailable=!0,this._graphs.usage=()=>Xh(this._meshes),this._device&&(this._graphs.calibration=Xl(this._device).calibration)),this._graphs}_canTraceOldGraph=!1;_materialChanges=new F0;_pendingMaterialUpdate;_materialData;_bindless;_retiredBindless=new Set;_disposed=!1;_maxTextureArrayBytes=Wi;_pendingGeometryUpdates=new Set;_needsUpdateMeshData=!0;_appendOnly=!1;_needsUpdateMeshMembership=!1;_needsRefitTLAS=!1;_preparedMeshData;_membershipCache=new y0;_pendingMembershipData;_residentPreparedMeshData;_tlas;_meshSnapshot=[];_snapshotByMesh=new WeakMap;_residentSnapshotByMesh=new WeakMap;_dirtyTransformMeshes=new Set;_dirtyColorMeshes=new Set;_geometriesNeedRefit=new Set;_needsUpdateAnalyticLightsBuffer=!0;_activeTarget={};_targetOutputs=new Map;releaseTarget(e){const t=this._targetOutputs.get(e);if(t){this._targetOutputs.delete(e),this._causticLight?.release(e),this._photonMap?.release(e);for(const a of t.buffers)a.destroy();this._activeTarget===e&&(this._rayTraceBindGroups=void 0,this._needsUpdateBindGroups=!0)}}getTargetMemoryBytes(e){return(this._targetOutputs.get(e)?.buffers.reduce((t,a)=>t+a.size,0)??0)+(this._causticLight?.bytes(e)??0)+(this._photonMap?.bytes(e)??0)}useTarget(e,t=!1){this._captureReflections=t,this._photonMapping&&this._activeTarget!==e&&(this._needsPhotonTargetBindGroups=!0),this._activeTarget=e;const a=this._targetOutputs.get(e);[this._outColorBuffer,this._outNormalBuffer,this._outAlbedoBuffer,this._outShadowCatcherBuffer,this._outReflectedRadianceBuffer]=a?.buffers??[],a?.bindGroup&&a.pipeline===this._rayTracePipeline&&this._rayTraceBindGroups?(this._rayTraceBindGroups[this._bindless?2:3]=a.bindGroup,this._needsUpdateOutputBindGroup=!1):this._needsUpdateOutputBindGroup=!0}_outColorBuffer;_outNormalBuffer;_outAlbedoBuffer;_outShadowCatcherBuffer;_outReflectedRadianceBuffer;_captureReflections=!1;_uniforms;_rtUniform=qm(["d3d12","metal"].includes(pa()));_lobeVariantFirst=pa()==="d3d12";_mapInfoUniform;_attributeData;_attributeStride=0;_attributeOffsets=[];_attrBuffers;_materialsBuffer;_lightSamplingTexture;_lightSamplingTextureSize=[0,0];_lightDomainDiagnostics={environment:{count:0,weight:0,pmf:0},infinite:{count:0,weight:0,pmf:0},localAndEmissive:{count:0,weight:0,pmf:0}};_openPbrEnergyLut;_bvhBuffer;_instancesBuffer;_emissiveCache=new al(e=>lt(this.graphs.emissionProposal(e)??oi(e)));_lightChoices=new wa;_shadowCatcherLightChoices=new wa;_lightSamplingData;_lightSamplingScratch;_lightSamplingTriangleCount=-1;_emissiveTriangles=[];_analyticLightSelectionPmfs=[];_needsUpdateLightSamplingData=!0;_adaptiveSamplingTexture;_adaptiveSamplingTextureSize=[1,1];_offlineAdaptivePipeline;_offlineAdaptiveHistory;_mapsSampler;_maps;_envImageSource;_envTex;_envDistributionTex;_envDistribution;_skyBaker;_skyLoading;_skyError;_skyTasks=new Map;_bakeSky(e,t,a){if(this._skyBaker){this._skyBaker.bake(t,a);return}this._skyTasks.set(e,{source:t,output:a}),this._skyLoading??=Ot(async()=>{const{WGPUSkyBaker:r}=await import("./WGPUSkyBaker-iVuN6wEp.js");return{WGPUSkyBaker:r}},__vite__mapDeps([6,7,1]),import.meta.url).then(({WGPUSkyBaker:r})=>{if(!this._disposed){this._skyBaker=new r(this._device);for(const[n,{source:s,output:o}]of this._skyTasks)(n==="env"?s!==this._envImageSource||o!==this._envTex:s!==this._backgroundImageSource||o!==this._backgroundTex)||(this._skyBaker.bake(s,o),n==="env"&&(this._envDistribution??=new Cn(this._device),this._envDistribution.build(o,this._envDistributionTex)));this._skyTasks.clear()}}).catch(r=>{this._disposed||(this._skyError=new Error("Failed to load or prepare the WebGPU procedural sky.",{cause:r}))})}_backgroundImageSource;_backgroundTex;_rayTraceBindGroups;_photonEmissionGroups;_blasLayoutMask=1;_alphaBlendStrategy="stochastic";_constants=rg();_retainedShaderCapabilities;_retainedShaderStructure;_shaderCapabilities=new W0;_targetTransport=new WeakMap;_traceVariants=new Map;_queuedCompiles=[];_activeCompiles=0;_traceModules=new Map;_requestedVariant;_activeVariant;_activeInputs;_awaitingRetirement;_resourceError;_aovPipelinesFailed=!1;_hasTransmission=!1;_hasShadowCatcher=!1;_hasDisplacement=!1;_bounces=-1;_bevelSamples=qs;_directLightCandidates=Ta;_autoDirectLightCandidates=Ta;_clamping;_transmissiveAlphaMin=1;_viewProjInv=It();_projectionInv=It();_cameraWorld=It();_apertureRadius=0;_focusDistance=10;_needsUpdateBindGroups=!0;_needsPhotonTargetBindGroups=!1;_needsUpdateOutputBindGroup=!1;_aovPipelines=new WeakMap;_depthCompute;_depthTracePipeline;_depthPipeline;_shaderCache;_bvhCPU;_bvhDataBytes=0;_blasBase=0;_uploadedBlases=[];_blasCapacity=0;_bakePipelineConstants=!0;constructor(e,t={requested:"atlas"}){this._textureSelection=t,this._device=e,this._shaderCache=new Au(e),t.support&&(this._bindless=new _g(e)),this._uniforms={cameraUniform:this._uniformBuffer(208),rtUniform:this._uniformBuffer(this._rtUniform.buffer.byteLength),analyticLights:this._storageBuffer(Vl*4*4)},this._mapInfoUniform=this._uniformBuffer(16),this._openPbrEnergyLut=e.createTexture({format:"r32float",label:"OpenPBR opaque dielectric energy compensation",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST,size:{width:Wt,height:nr}}),e.queue.writeTexture({texture:this._openPbrEnergyLut},Ah(),{bytesPerRow:Wt*Float32Array.BYTES_PER_ELEMENT},{width:Wt,height:nr}),this._mapsSampler=e.createSampler({minFilter:"linear",magFilter:"linear",addressModeU:"clamp-to-edge",addressModeV:"clamp-to-edge"}),this._setBackgroundMap(void 0),this._adaptiveSamplingTexture=e.createTexture({format:"r32float",label:"Adaptive sample targets placeholder",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.STORAGE_BINDING,size:[1,1]}),e.queue.writeTexture({texture:this._adaptiveSamplingTexture},new Float32Array([Number.MAX_SAFE_INTEGER]),{bytesPerRow:4},[1,1])}getOutputBuffer(){const e=this._targetTransport.get(this._activeTarget)??0;return{color:this._outColorBuffer,...e&2||(this._transport?.debugGroup??-1)>=0||rt.debugGroup>=0?{wideHdr:!0}:{},...e&1&&this._causticLight?.get(this._activeTarget)?{caustic:this._causticLight.get(this._activeTarget)}:{},normal:this._outNormalBuffer,albedo:this._outAlbedoBuffer,shadowCatcher:this._outShadowCatcherBuffer,...this._outReflectedRadianceBuffer?{reflectedRadiance:this._outReflectedRadianceBuffer}:{}}}_ensureAdaptiveSamplingTexture(e,t){this._adaptiveSamplingTextureSize[0]===e&&this._adaptiveSamplingTextureSize[1]===t||(this._adaptiveSamplingTexture.destroy(),this._adaptiveSamplingTexture=this._device.createTexture({format:"r32float",label:"Adaptive sample targets",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.STORAGE_BINDING,size:[e,t]}),this._adaptiveSamplingTextureSize=[e,t],this._needsUpdateBindGroups=!0)}async prepareOfflineAdaptiveSampling(e){const t=this._width,a=this._height;if(!t||!a||!this._outColorBuffer||!this._outNormalBuffer)return;const{offlineAdaptiveCompute:r}=await Ot(async()=>{const{offlineAdaptiveCompute:D}=await import("./offlineAdaptive.compute-D97Gm1Jp.js");return{offlineAdaptiveCompute:D}},[],import.meta.url).catch(D=>{throw new Error("Failed to load offline adaptive sampling.",{cause:D})});if(this._disposed)return;const n=ev(e,t,a),{maxSamples:s,minSamples:o,tileSize:l,columns:c,rows:u,absoluteError:f,relativeError:h,confidence:d,previous:p}=n,g=c*u,m=g*Float32Array.BYTES_PER_ELEMENT,_=this._offlineAdaptiveHistory;let v=!1,y;p&&_?.history===p?y=_.varianceBuffer:(y=this._device.createBuffer({label:p?"Offline previous tile variance upload":"Offline empty tile variance",size:p?m:Float32Array.BYTES_PER_ELEMENT,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),this._device.queue.writeBuffer(y,0,p?.variance??new Float32Array(1)),v=!0);const b=this._device.createBuffer({label:"Offline adaptive sampling parameters",size:48,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),x=new ArrayBuffer(48);new Uint32Array(x,0,8).set([t,a,l,c,u,s,o,p?1:0]),new Float32Array(x,32,4).set([f,h,d,0]),this._device.queue.writeBuffer(b,0,x);const P=this._device.createBuffer({label:"Offline tile mean luminance",size:m,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC}),M=this._device.createBuffer({label:"Offline current tile variance",size:m,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC}),w=this._device.createBuffer({label:"Offline tile sample targets",size:m,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC}),S=this._device.createBuffer({label:"Offline compact tile history readback",size:m*3,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});this._ensureAdaptiveSamplingTexture(t,a),this._offlineAdaptivePipeline??=await this._device.createComputePipelineAsync({label:"Offline adaptive sampling planner",layout:"auto",compute:{module:this._device.createShaderModule({label:"Offline adaptive sampling planner",code:r}),entryPoint:"main"}});const T=this._device.createBindGroup({label:"Offline adaptive sampling planner",layout:this._offlineAdaptivePipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:b}},{binding:1,resource:{buffer:this._outColorBuffer}},{binding:2,resource:{buffer:this._outNormalBuffer}},{binding:3,resource:{buffer:y}},{binding:4,resource:{buffer:P}},{binding:5,resource:{buffer:M}},{binding:6,resource:{buffer:w}},{binding:7,resource:this._adaptiveSamplingTexture.createView()}]}),C=this._device.createCommandEncoder({label:"Offline adaptive sampling planner"}),B=C.beginComputePass({label:"Offline adaptive sampling planner"});B.setPipeline(this._offlineAdaptivePipeline),B.setBindGroup(0,T),B.dispatchWorkgroups(Math.ceil(g/64)),B.end(),C.copyBufferToBuffer(P,0,S,0,m),C.copyBufferToBuffer(M,0,S,m,m),C.copyBufferToBuffer(w,0,S,m*2,m),this._device.queue.submit([C.finish()]);let U=!1;try{await S.mapAsync(GPUMapMode.READ);const D=S.getMappedRange(),z=new Float32Array(D,0,g).slice(),R=new Float32Array(D,m,g).slice(),k=new Uint32Array(D,m*2,g).slice(),A={width:t,height:a,tileSize:l,columns:c,rows:u,meanLuminance:z,variance:R,sampleTargets:k};let L=o,F=0;for(let G=0;G<g;G++){const Z=k[G];L=Math.max(L,Z);const q=G%c,X=Math.floor(G/c),me=Math.min(l,t-q*l),be=Math.min(l,a-X*l);F+=Z*me*be}return this._offlineAdaptiveHistory={history:A,varianceBuffer:M},this._rtUniform.views.adaptiveSampling[0]=1,U=!0,_?.varianceBuffer!==M&&_?.varianceBuffer.destroy(),{maximumTarget:L,averageTarget:F/(t*a),history:A}}finally{S.mapState==="mapped"&&S.unmap(),S.destroy(),P.destroy(),w.destroy(),b.destroy(),v&&y.destroy(),U||M.destroy()}}_createPipelineLayout(e,t,a){const r={label:"Ray Trace Pipeline Layout",bindGroupLayouts:(e?yg():Gu()).map((n,s)=>(s===(e?1:2)&&(n={...n,entries:Array.from(n.entries,o=>o.binding===2?{...o,buffer:{type:"read-only-storage"}}:o)}),t&&s===(e?0:1)&&(n={...n,entries:[...n.entries,...[11,12].map(o=>({binding:o+(e?4:0),visibility:GPUShaderStage.COMPUTE,texture:{sampleType:"uint"}}))]}),a&&s===(e?2:3)&&(n={...n,entries:[...n.entries,{binding:14,visibility:GPUShaderStage.COMPUTE,buffer:{type:"storage"}}]}),this._shaderCache.createBindGroupLayout(n)))};return this._shaderCache.createPipelineLayout(e?fn(r):r)}_updateGPUBuffer(e,t,a,r=An){const n=this._device,s=Math.max(a.byteLength,r),o=Math.min(n.limits?.maxBufferSize??1/0,n.limits?.maxStorageBufferBindingSize??1/0);if(s>o)throw new RangeError(`${e} buffer requires ${s} bytes; device storage buffer limit is ${o} bytes.`);if((t==null||t.size<s)&&(this._needsUpdateBindGroups=!0,t&&t.destroy(),t=n.createBuffer({label:e,size:s,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC,mappedAtCreation:s<2147483648}),s<2147483648))return new Uint8Array(t.getMappedRange()).set(new Uint8Array(a.buffer,a.byteOffset,a.byteLength)),t.unmap(),t;const l=64*1024*1024;for(let c=0;c<a.byteLength;c+=l)this._device.queue.writeBuffer(t,c,a.buffer,a.byteOffset+c,Math.min(l,a.byteLength-c));return t}_uniformBuffer(e){return this._needsUpdateBindGroups=!0,this._device.createBuffer({size:e,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})}_storageBuffer(e){return this._needsUpdateBindGroups=!0,this._device.createBuffer({size:Math.max(16,e),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST})}_preparePhotonTarget(){if(!this._photonMapping)return;const{WGPUPhotonMap:e,defaultPhotonMapPhotons:t}=Ii();this._photonMap??=new e(this._device);const a=this._photonMap.get(this._activeTarget)?.data,r=this._causticSettings?.photonMapping,n=typeof r=="object"?r.photonsPerSample:void 0,s=this._photonMap.ensure(this._activeTarget,Number.isFinite(n)&&n>0?n:t(this._width,this._height,rt.photonCountDivisor));a!==s.data&&(this._needsUpdateBindGroups=!0)}updatePipeline(){if(!(this._disposed||this._skyError||(this._lightTracing||this._photonMapping)&&this._causticError)){if((this._lightTracing||this._photonMapping)&&!Ii())return this._causticLoading??=Lm().then(()=>{},e=>{this._causticError=e instanceof Error?e:new Error(String(e))});if(!this._skyBaker&&this._skyLoading)return this._skyLoading;if(this._needsUpdateMeshData||this._needsUpdateMeshMembership||this._pendingGeometryUpdates.size||this._needsRefitTLAS||this._dirtyColorMeshes.size||this._pendingMaterialUpdate||this._needsUpdateLightSamplingData){this._resourceError=void 0;for(const[e,t]of this._traceVariants)t.status==="failed"&&this._traceVariants.delete(e);this._aovPipelinesFailed&&(this._aovPipelines=new WeakMap,this._aovPipelinesFailed=!1)}if(this._awaitingRetirement=this._bindless?.retirement,this._awaitingRetirement)return this._awaitingRetirement;if(!this._resourceError)try{this._needsUpdateMeshData?this._updateMeshData():this._needsUpdateMeshMembership&&this._updateMeshMembership(),this._pendingGeometryUpdates.size&&this._updateGeometryData(),this._needsRefitTLAS&&this._refitMeshInstances(),this._dirtyColorMeshes.size&&this._updateMeshColors(),this._pendingMaterialUpdate&&this._updateMaterialData(),this._setCaustics(this._causticSettings),this._needsUpdateLightSamplingData&&this._updateLightSamplingData(),this._setCaustics(this._causticSettings),(this._lightTracing||this._photonMapping)&&(this._causticBounds=Gm(this._visibleMeshes(),this._isCausticCaster)),this._targetTransport.set(this._activeTarget,+this._lightTracing|+this._photonMapping<<1),this._preparePhotonTarget(),this.graphs.tick(this._activeCompiles+this._queuedCompiles.length);const e=this._preparedMeshData?.geometry;this._rtUniform.vertexLayout&&h0(this._constants,this._rtUniform.vertexLayout);const t=JSON.stringify([this._constants,this._hasDisplacement,this._alphaBlendStrategy,this._blasLayoutMask,this._causticKey,!!this._bindless,...this._captureReflections?["reflections"]:[]]),a=(w,S)=>this._traceRequest(w,S,t);let r;const n=()=>{if(!r){const w=this.shaderPrefetch==="editing"?this.graphs.editingPlan(this._hasUniversalVariant?S=>{const T=a(!0,S),C=U=>{const D=this._traceVariants.get(U.signature)?.status;return D==="pending"||D==="ready"},B=this._editingRequest;return C(T)?(this._acceptedEditingFamily=T.editingFamily,!0):(B?.editingFamily&&C(B)&&(this._acceptedEditingFamily=B.editingFamily),!!T.editingFamily&&T.editingFamily===this._acceptedEditingFamily)}:void 0):void 0;r={plan:w,request:w&&a(!0,w)}}return r.request},s=()=>this._traceVariants.get(n()?.signature??"")?.status==="ready",o=this.graphs.candidate(!!this._rayTracePipeline,s),l=cn(this._constants,o,e),c=JSON.stringify([o.key,mt(o),l,!!this._constants.SPECTRAL&&this._shareSpectralPrefix,this._hasDisplacement,this._alphaBlendStrategy,this._blasLayoutMask,this._bakePipelineConstants,this._causticKey,!!this._bindless,...this._captureReflections?["reflections"]:[]]);if(c===this._activeInputs&&this._rayTracePipeline&&this._rayTraceBindGroups&&!this._needsUpdateBindGroups){(this._needsPhotonTargetBindGroups||this._needsUpdateOutputBindGroup)&&(this._needsPhotonTargetBindGroups=!1,this._needsUpdateOutputBindGroup=!1,this._updateBindGroups()),this._requestedVariant=this._activeVariant,this._maintainShaderPrefetch();return}this._rtUniform.views.sceneFeatureFlags[0]=Iu(l);const u=a(!1,o);let f=u;if(this.shaderPrefetch==="editing"){const w=n()??a(!0,this.graphs.prefetchedEditingPlan()??o);this._editingRequest=w.signature===u.signature?void 0:w;const S=r?.plan&&this._lobeVariantFirst&&!o.key?a(!0,o):void 0;this._editingFallbackRequest=S?.signature!==w.signature?S:void 0,this._leanRequest=void 0;const T=D=>this._traceVariants.get(D.signature)?.status==="ready",C=this.graphs.upgrading&&!!this._activeVariant&&this._activeVariant!==this._traceVariants.get(w.signature)&&this._activeVariant.baseSignature===t,B=!!r?.plan||mt(w.graphPlan)===mt(o),U=T(w)&&B?w:S&&T(S)&&mt(S.graphPlan)===mt(o)?S:void 0;this._editingRequest&&!T(u)&&U&&!C&&(f=U,this._leanRequest={...u,since:performance.now()})}const{constants:h,hasAlpha:d,hasSceneAlpha:p,defineCode:g,pipelineConstantsKeys:m,structureKey:_,capabilities:v,baseSignature:y,signature:b}=f,x=this._traceVariants.get(b);x?.status==="failed"&&x.graphKey&&x.graphRevision<this.graphs.revision&&this._traceVariants.delete(b);const P=this._traceVariants.get(b)??this._startTraceVariant(b,h,{hasAlpha:d,hasSceneAlpha:p,defineCode:g,pipelineConstantsKeys:m,structureKey:_,capabilities:v,graphPlan:f.graphPlan,baseSignature:t,blasLayoutMask:f.blasLayoutMask,editingFamily:f.editingFamily,captureReflections:f.captureReflections},this.graphs.compileRole(f.graphPlan));if(this._requestedVariant=P,this._canTraceOldGraph=!!this._activeVariant&&this._activeVariant.baseSignature===t&&this._activeVariant.graphKey!==P.graphKey,P.status==="pending"){if(this._requestQueuedCompile(P,this.graphs.compileRole(f.graphPlan)),this._canTraceOldGraph){this._needsUpdateBindGroups&&(this._updateBindGroups(),this._needsUpdateBindGroups=!1);return}return P.settled}if(P.status==="failed"){if(this.graphs.abandonUpgrade(P.graphKey)){console.warn("Specialized material graph variant failed; keeping the installed variant.",P.error);return}o.key&&this.graphs.fail(this.graphs.revision,P.error);return}this._installTraceVariant(P,c);const M=this.shaderPrefetch==="editing"&&n()?void 0:this.graphs.prefetch(this._activeCompiles+this._queuedCompiles.length);if(M&&JSON.stringify(cn(this._constants,M,e))===JSON.stringify(l))if(this.shaderPrefetch==="editing")this._editingRequest=a(!0,M);else{const w=y+`
`+mt(M);this._traceVariants.has(w)||this._startTraceVariant(w,h,{hasAlpha:d,hasSceneAlpha:p,defineCode:g,pipelineConstantsKeys:m,capabilities:v,graphPlan:M,baseSignature:t,captureReflections:f.captureReflections,structureKey:JSON.stringify({...JSON.parse(_),graph:mt(M)})},"prefetch")}this._maintainShaderPrefetch()}catch(e){this._resourceError=e,this._needsUpdateBindGroups=!0,console.error("Failed to update WebGPU ray tracing resources.",e)}}}_traceRequest(e,t,a){const r=this._preparedMeshData?.geometry,n=cn(this._constants,t,r),s=!!t.shape?.universal,o=s&&!!this._rtUniform.vertexLayout,l=e&&s&&o&&!this._causticKey&&!this._transport,c=l?wm(n):e?{...n,...rv(s,r)}:n,u=yl(c),f={...c,...u},h=!!f.HAS_ALPHA_BLEND&&this._alphaBlendStrategy==="deterministic-source-over",d=!!f.HAS_ALPHA,p=uf(f,o),g=Qs.map(M=>`const ${M} = ${f[M]};`).join(`
`),m={shareSpectralPrefix:!!f.SPECTRAL&&this._shareSpectralPrefix,hasDisplacement:o||this._hasDisplacement,...o?{runtimeVertexLayout:!0}:{},caustics:this._causticKey,bindless:!!this._bindless,hasAlpha:h,hasSceneAlpha:d,hasAnisotropyDirections:!!f.USE_ANISOTROPY_DIRECTIONS,hasCoatNormals:!!f.USE_COAT_NORMAL_FRAMES,blasLayoutMask:l?this._blasLayoutMask|1:this._blasLayoutMask,bakePipelineConstants:this._bakePipelineConstants,...this._captureReflections?{captureReflections:!0}:{}},_=JSON.stringify({graph:mt(t),...m,defineCode:g,constants:p.filter(M=>!(M in u)).map(M=>[M,f[M]])}),v=l?u:e?ov(u,s):this._shaderCapabilities.find(_,u)??yl(n,_===this._retainedShaderStructure?this._retainedShaderCapabilities:void 0);Object.assign(f,v);const y=p.map(M=>[M,f[M]]),b=JSON.stringify({...m,defineCode:g,constants:y}),x=l?JSON.stringify({...m,defineCode:g,constants:y.filter(([M])=>M!=="HAS_BEVEL"),graph:mt(t)}):void 0,P=mt(t)?b+`
`+mt(t):b;return{constants:f,hasAlpha:h,hasSceneAlpha:d,defineCode:g,pipelineConstantsKeys:p,structureKey:_,capabilities:v,baseSignature:b,signature:P,editingFamily:x,graphPlan:t,fallbackSignature:a,blasLayoutMask:m.blasLayoutMask,captureReflections:this._captureReflections}}startEditingPrefetch(){if(this.shaderPrefetch!=="editing"||!this._rtUniform.vertexLayout)return;const e=this.graphs.editingPlan();if(!e)return;const t=this._traceRequest(!0,e,"");this._editingRequest=t,this._traceVariants.has(t.signature)||this._startTraceVariant(t.signature,t.constants,{...t,baseSignature:""},"prefetch")}_maintainShaderPrefetch(){if(this.shaderPrefetch!=="editing"||!this._activeVariant)return;const e=this._activeCompiles+this._queuedCompiles.length===0,t=s=>this._startTraceVariant(s.signature,s.constants,{...s,baseSignature:s.fallbackSignature},"prefetch"),a=this._leanRequest;if(a){const s=this._traceVariants.get(a.signature);s?.status==="ready"?(this._leanRequest=void 0,this._activeInputs=void 0):s?.status==="failed"||this._failedPrefetch.has(a.signature)?this._leanRequest=void 0:!s&&e&&performance.now()-a.since>=lv&&t(a);return}const r=this._editingRequest,n=this._editingFallbackRequest;if(n&&e&&!this._traceVariants.has(n.signature)&&!this._failedPrefetch.has(n.signature)&&this._traceVariants.get(r?.signature??"")?.status!=="ready"){t(n);return}r&&e&&!this._traceVariants.has(r.signature)&&!this._failedPrefetch.has(r.signature)&&t(r)}_installTraceVariant(e,t){this.graphs.installShader(e.graphKey)&&(this.graphs.compilation={sourceBytes:e.diagnostics.sourceBytes,sourceGenerationTimeMs:e.diagnostics.sourceGenerationTimeMs,moduleCreationTimeMs:e.diagnostics.moduleCreationTimeMs,totalTimeMs:e.diagnostics.totalTimeMs},this._emissiveTriangles=this._collectEmissiveTriangles(),this._updateLightSamplingData(),this._materialsBuffer=this._updateGPUBuffer("Materials",this._materialsBuffer,this._materialBufferArray(),Lt*4),this._needsUpdateBindGroups=!0),this._canTraceOldGraph=!1,this._activeVariant!==e&&(this._activeVariant=e,this._rayTracePipeline=e.pipeline,this._depthCompute=e.depthCompute,this._needsUpdateBindGroups=!0);const a=()=>Um(this._analyticLights,this._emissiveTriangles,this._causticBounds[3],this._envImageSource&&"sky"in this._envImageSource?Al(this._envImageSource):tl(this._envImageSource)),r=()=>rt.aggregateCasters?[this._causticBounds]:ts(this._visibleMeshes(),this._isCausticCaster);this._lightTracing&&this._causticLight&&(this._causticLight.setDistribution(r(),a()),this._causticLight.use(e.lightEmitter)),this._photonMapping&&this._photonMap&&(this._photonMap.emission.setDistribution(r(),a()),this._photonMap.emission.use(e.photonEmitter)),(this._needsUpdateBindGroups||this._needsPhotonTargetBindGroups||this._needsUpdateOutputBindGroup)&&(this._needsUpdateBindGroups=!1,this._needsPhotonTargetBindGroups=!1,this._needsUpdateOutputBindGroup=!1,this._updateBindGroups()),this._retainedShaderCapabilities=e.capabilities,this._retainedShaderStructure=e.structureKey,this._shaderCapabilities.remember(e.structureKey,e.capabilities),this._activeInputs=t}_startTraceVariant(e,t,a,r="edit"){this._hasUniversalVariant||=!!a.graphPlan.shape?.universal,a.editingFamily&&(this._acceptedEditingFamily=a.editingFamily);const n=!!t.SPECTRAL&&this._shareSpectralPrefix,s=this._bakePipelineConstants,o=this._bindless,l=!!a.graphPlan.shape?.universal&&!!this._rtUniform.vertexLayout,c=l||this._hasDisplacement,u=a.blasLayoutMask??this._blasLayoutMask,f=this._lightTracing,h=this._photonMapping,d=l&&s&&pa()==="d3d12"&&!t.SPECTRAL&&!a.hasAlpha&&u===1&&!this._transport&&!this._causticKey&&!f&&!h,p=this._causticKey,g=this._transport,{hasAlpha:m,hasSceneAlpha:_,defineCode:v,pipelineConstantsKeys:y,captureReflections:b}=a,x=this._causticGraphFlags,P=f?this._causticLight??=new(Ii()).WGPUCausticLightPass(this._device):void 0,M=h?this._photonMap?.emission:void 0,w={label:"Ray Trace",entryPoint:"main",firstFrameRequired:!0,status:"compiling",startedAtMs:0,concurrentCompilationCount:1},S={graphKey:mt(a.graphPlan),graphRevision:this.graphs.revision,baseSignature:a.baseSignature,status:"pending",capabilities:a.capabilities,structureKey:a.structureKey,settled:void 0,diagnostics:{status:"compiling",sourceBytes:0,sourceLines:0,pipelineCount:1,completedPipelineCount:0,sourceGenerationTimeMs:0,moduleCreationTimeMs:0,modules:[],pipelines:[{...w}],maximumConcurrentPipelineCount:1,peakConcurrentPipelineCount:1}},T=this._device,C=o?[0,1]:[0,1,2];let B=0;const U=async()=>{B=ni();const R={...Yh(a.graphPlan,!!t.USE_ANISOTROPY_DIRECTIONS||!!t.USE_COAT_NORMAL_FRAMES,!f&&!h),materialXNormals:!!t.USE_MATERIALX_NORMAL_MAPS,causticGraphFlags:x},k=oe=>{let ge=Ii().causticLightCompute(t,u,c,oe,"",rt.fullEmissionRandom!==!1,!0,!0,!1,!0,R,!0);return o?Tl(ge,this._textureSelection.support.enable):ge},A=JSON.stringify([mt(a.graphPlan),p,!!o,n,!!t.SPECTRAL,m,_,c,d,t.USE_ANISOTROPY_DIRECTIONS,t.USE_COAT_NORMAL_FRAMES,u,v,y,s&&y.map(oe=>t[oe]),...b?["reflections"]:[]]);let L=this._traceModules.get(A);if(!L){let oe=g0(t,{materialHooks:R,maxPathEvents:En,emissiveInstanceIndices:!0,hasDisplacement:c,channelIndependentRis:!!t.SPECTRAL,shareSpectralPrefix:n,hasAlpha:m,hasSceneAlpha:_,...g?.features,lightTracing:f,photonMapping:h,photonMaxDepth:rt.photonMaxDepth??20,photonDirectSubset:rt.photonDirectSubset,debugGroup:rt.debugGroup,workgroupSize:g?.workgroupSize??ba,hasAnisotropyDirections:!!t.USE_ANISOTROPY_DIRECTIONS,hasCoatNormals:!!t.USE_COAT_NORMAL_FRAMES,blasLayoutMask:u,cameraProjectionInverse:!0,perInstanceBounds:!0,compactVertices:!0,runtimeVertexLayout:l,unifiedEditingQueries:d,dynamicEnvironment:!0,displayAovStorage:!0,analyticLightStorage:!0,...b?{radianceOutputs:!0}:{}},s);o&&(oe=Tl(oe,this._textureSelection.support.enable)),S.diagnostics.sourceGenerationTimeMs=ni()-B;const ge=ni();L={module:this._shaderCache.createShaderModule({label:"Ray Trace",code:oe}),bytes:oe.length,lines:fv(oe),fingerprint:hv(oe)},S.diagnostics.moduleCreationTimeMs=ni()-ge,this._traceModules.set(A,L),this._traceModules.size>8&&this._traceModules.delete(this._traceModules.keys().next().value)}Object.assign(S.diagnostics,{sourceBytes:L.bytes,sourceLines:L.lines,modules:[{label:"Ray Trace",sourceBytes:L.bytes,sourceLines:L.lines,sourceFingerprint:L.fingerprint}]});const{module:F}=L;if(b&&T.limits.maxStorageBuffersPerShaderStage<(o?11:10))throw new RangeError("Reflection motion exceeds the device storage-buffer binding limit.");const G=this._createPipelineLayout(!!o,h,b),Z=s?void 0:y.reduce((oe,ge)=>(oe[ge]=+t[ge],oe),{}),q=P&&k("lightTracing"),X=M&&k("photonMapping");T.pushErrorScope("validation");const{clock:me}=Xl(T),be=me.start(ni()),J=this._shaderCache.createComputePipelineAsync({label:"Ray Trace",layout:G,compute:{module:F,entryPoint:"main",constants:Z}}),Ee=T.popErrorScope().catch(()=>null);let ce;try{ce=await J;const{ms:oe,overlapMs:ge}=me.end(be,ni());this.graphs.observeCompile(a.graphPlan,L.bytes,oe,ge);const et=await Ee;if(et)throw et}catch(oe){me.end(be,ni());const ge=await Ee,W=((await F.getCompilationInfo().catch(()=>{}))?.messages??[]).filter(fe=>fe.type==="error");throw W.length?new Error(W.map(fe=>`Ray Trace WGSL ${fe.lineNum}:${fe.linePos} ${fe.message}`).join(`
`)):Kl(oe,ge)?oe:new Error(tv(oe,ge))}const K=P||M?C.map(oe=>ce.getBindGroupLayout(oe)):[],[We,ke]=await Promise.all([P?.prepare(q,K,!!o),M?.prepare(X,K,!!o)]);Object.assign(S,{pipeline:ce,lightEmitter:We,photonEmitter:ke,depthCompute:{module:F,constants:Z}})},D=(R,k)=>{const A=ni()-B;Object.assign(S.diagnostics,{status:R,completedPipelineCount:R==="ready"?1:0,error:k,pipelines:[{...w,status:R,error:k,endedAtMs:A,durationMs:A}],pipelineCompilationTimeMs:A,totalTimeMs:A})},z=()=>U().then(()=>{S.status="ready",this.graphs.compiled(S.graphKey),D("ready")},R=>{if(D("failed",to(R)),!this._disposed){if(r==="prefetch"&&this._failedPrefetch.add(e),!s&&Kl(R)){this._bakePipelineConstants=!0,this._traceVariants.delete(e),console.warn("WebGPU pipeline specialization failed; retrying with constants baked into WGSL.");return}if(this._requestedVariant!==S){this._traceVariants.delete(e),S.status="failed";return}S.status="failed",S.error=R,console.error("Failed to update WebGPU ray tracing pipeline.",R)}});if(S.settled=new Promise(R=>{this._queuedCompiles.push({variant:S,signature:e,role:r,run:z,release:R})}),this._traceVariants.set(e,S),this._queuedCompiles.length>uv){const R=this._queuedCompiles.findIndex(A=>A.role!=="edit"),k=this._queuedCompiles.splice(R>=0?R:0,1)[0];this._traceVariants.get(k.signature)===k.variant&&this._traceVariants.delete(k.signature),k.release()}for(const[R,k]of this._traceVariants){if(this._traceVariants.size<=iv)break;k.status!=="pending"&&k!==this._activeVariant&&R!==this._editingRequest?.signature&&this._traceVariants.delete(R)}return this._pumpCompiles(),S}_pumpCompiles(){for(let e;(e=Hh(this._queuedCompiles,this._activeCompiles,av,cv))>=0;){const t=this._queuedCompiles.splice(e,1)[0];this._activeCompiles++,t.run().finally(()=>{this._activeCompiles--,t.release(),this._disposed||this._pumpCompiles()})}}_requestQueuedCompile(e,t){const a=this._queuedCompiles.findIndex(n=>n.variant===e);if(a<0)return;const[r]=this._queuedCompiles.splice(a,1);t==="edit"&&(r.role="edit"),this._queuedCompiles.push(r),this._pumpCompiles()}_prepareAovPipelines(e,t=!1){const a=this._rayTracePipeline;if(!a||!this._depthCompute)return;const r=(vt(e)&hd)!==0;let n=this._aovPipelines.get(a);n||(n=new Map,this._aovPipelines.set(a,n));const s=(vt(e)&qo)!==0,o=Number(r)+Number(t)*2+Number(s)*4;let l=n.get(o);if(!l){l={},n.set(o,l);const c=l,u=this._bindless,f=u?2:3,h=this._device.createBindGroupLayout({entries:[{binding:5,visibility:GPUShaderStage.COMPUTE,buffer:{type:"storage"}},{binding:6,visibility:GPUShaderStage.COMPUTE,buffer:{type:"storage"}},{binding:7,visibility:GPUShaderStage.COMPUTE,buffer:{type:"read-only-storage"}},{binding:8,visibility:GPUShaderStage.COMPUTE,buffer:{type:"uniform"}},{binding:9,visibility:GPUShaderStage.COMPUTE,buffer:{type:"read-only-storage"}}]}),d={bindGroupLayouts:Array.from({length:f},(m,_)=>a.getBindGroupLayout(_)).concat(h)},p=this._device.createPipelineLayout(u?fn(d):d),g={...this._depthCompute,constants:{...this._depthCompute.constants,DEPTH_QUERY_MODE:1,AOV_REFLECTANCE:r?1:0,AOV_COMPACT:t?1:0,AOV_PRIMARY:s?1:0}};Promise.all([this._shaderCache.createComputePipelineAsync({label:"AOV accumulation",layout:p,compute:{...g,entryPoint:"aovTrace"}}),this._shaderCache.createComputePipelineAsync({label:"AOV center",layout:p,compute:{...g,entryPoint:"aovTraceCenter"}})]).then(([m,_])=>{c.accumulation=m,c.center=_},m=>{c.error=m,this._aovPipelinesFailed=!0})}if(l.error)throw l.error;return l}prepareAovs(e,t=!1){const a=this._prepareAovPipelines(e,t);return!!a?.accumulation&&!!a.center}renderAovs(e,t,a,r,n,s){const o=this._rayTraceBindGroups;if(!o||!this._tlas||!this._preparedMeshData||!n.length)return!1;e.history.captureDeformation=n.includes("motion");const l=!!s&&n.every(g=>eu.includes(g)),c=this._prepareAovPipelines(n,l);if(!c?.accumulation||!c.center)return!1;e.resize(s?.width??this._width,s?.height??this._height,l,(vt(n)&qo)!==0,this._captureReflections);const u=this._bindless,f=u?2:3,h=Math.min(a,r);if(e.centerReady&&e.samples>=h)return!0;if(!e.frame){const g=l?void 0:this._aovPrimitiveCache.get(this._preparedMeshData,this._tlas,this._blasBase/16),m=Em(this._preparedMeshData,this._tlas,t,e.width,e.height,e.history,g,!1);e.frame=m.frame,e.setScene(m.words,g)}this._device.queue.writeBuffer(this._uniforms.rtUniform,0,this._rtUniform.buffer),this._device.queue.writeBuffer(this._uniforms.cameraUniform,0,Dl(this._viewProjInv,this._cameraWorld,this._apertureRadius,this._focusDistance,this._projectionInv));const d=this._device,p=(g,m)=>{const _=d.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM,mappedAtCreation:!0});new Uint32Array(_.getMappedRange()).set([e.width,e.height,m,vt(n)]),_.unmap();const v=d.createBindGroup({layout:g.getBindGroupLayout(f),entries:[{binding:5,resource:{buffer:e.accumulation}},{binding:6,resource:{buffer:e.center}},{binding:7,resource:{buffer:e.scene}},{binding:8,resource:{buffer:_}},{binding:9,resource:{buffer:e.previousCenter}}]}),y=d.createCommandEncoder({label:"AOV"}),b=y.beginComputePass();u?.table&&qa(b,u.table),b.setPipeline(g);for(let x=0;x<f;x++)b.setBindGroup(x,o[x]);b.setBindGroup(f,v),b.dispatchWorkgroups(Math.ceil(e.width/8),Math.ceil(e.height/8)),b.end(),d.queue.submit([y.finish()]),_.destroy()};for(e.centerReady||(l||p(c.center,0),e.centerReady=!0,e.history.accept(e.frame)),(vt(n)&pd)===0&&(e.samples=h);e.samples<h;)p(c.accumulation,e.samples),e.samples++;return!0}async pickSurface(e,t,a){const r=this._preparedMeshData,n=this._tlas;if(!r||!n)return;const s=await this._readDepthSamples({x:e,y:t,size:0},a,!0);if(!(!s||r!==this._preparedMeshData||n!==this._tlas))return Pm(r,n,s)}readDepthSamples(e,t){return this._readDepthSamples(e,t)}async _readDepthSamples(e,t,a=!1){const r=this._rayTracePipeline,n=this._rayTraceBindGroups,s=this._bindless,o=s?.revision;if(!r||!n||!this._depthCompute||this.isCompilingShader())return;const l=Qn(e,t??this._width/this._height);if(a&&l.set([-1,-1],2),this._depthTracePipeline!==r||!this._depthPipeline){const g=this._shaderCache.createBindGroupLayout({label:"Depth query output",entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,buffer:{type:"storage"}},{binding:4,visibility:GPUShaderStage.COMPUTE,buffer:{type:"uniform"}}]}),m={label:"Depth query layout",bindGroupLayouts:(s?[0,1]:[0,1,2]).map(v=>r.getBindGroupLayout(v)).concat(g)},_=this._shaderCache.createPipelineLayout(s?fn(m):m);this._depthTracePipeline=r,this._depthPipeline=this._shaderCache.createComputePipelineAsync({label:"Depth query",layout:_,compute:{...this._depthCompute,entryPoint:"depthQuery",constants:{...this._depthCompute.constants,DEPTH_QUERY_MODE:1}}})}const c=await this._depthPipeline;if(r!==this._rayTracePipeline||n!==this._rayTraceBindGroups||s!==this._bindless||o!==s?.revision)return;const u=this._device,f=Su*16,h=u.createBuffer({label:"Depth samples",size:f,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC}),d=u.createBuffer({label:"Depth readback",size:f,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),p=u.createBuffer({label:"Depth area",size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});try{u.queue.writeBuffer(p,0,l);const g=u.createBindGroup({layout:c.getBindGroupLayout(s?2:3),entries:[{binding:0,resource:{buffer:h}},{binding:4,resource:{buffer:p}}]}),m=u.createCommandEncoder({label:"Depth query"}),_=m.beginComputePass();s?.table&&qa(_,s.table),_.setPipeline(c);for(let y=0;y<(s?2:3);y++)_.setBindGroup(y,n[y]);_.setBindGroup(s?2:3,g),_.dispatchWorkgroups(1),_.end(),m.copyBufferToBuffer(h,0,d,0,f),u.queue.submit([m.finish()]),await d.mapAsync(GPUMapMode.READ);const v=new Float32Array(d.getMappedRange());return a?v.slice(0,4):Gp(v)}finally{d.mapState==="mapped"&&d.unmap(),d.destroy(),h.destroy(),p.destroy()}}isCompilingShader(){return(this._lightTracing||this._photonMapping)&&!!this._causticLoading&&!Ii()&&!this._causticError||!!this._skyLoading&&!this._skyBaker&&!this._skyError||!!this._awaitingRetirement||!this._canTraceOldGraph&&this._requestedVariant?.status==="pending"}isPipelineReady(){return!!this._rayTracePipeline&&!!this._rayTraceBindGroups}getPipelineError(){return(this._lightTracing||this._photonMapping?this._causticError:void 0)??this._skyError??this._resourceError??(this._canTraceOldGraph?void 0:this._requestedVariant?.error)}_updateBindGroups(){const{_device:e}=this,t=this._rayTracePipeline;if(!t)throw new Error("WebGPU ray tracing bind-group pipeline is not ready.");if(!this._bvhBuffer||!this._instancesBuffer)throw new Error("WebGPU BVH buffers are not ready.");const a=[this._bvhBuffer,this._instancesBuffer,this._attrBuffers,this._materialsBuffer].map((u,f)=>({binding:f,resource:{buffer:u}})),r=[...this._bindless?[]:[{binding:0,resource:this._mapsSampler},{binding:1,resource:this._maps.createView()}],{binding:3,resource:{buffer:this._bindless?.metadata??this._mapInfoUniform}},{binding:4,resource:this._envTex.createView()},{binding:5,resource:this._envDistributionTex.createView()},{binding:6,resource:this._backgroundTex.createView()},...this._photonMapping?[{binding:11,resource:this._photonMap.get(this._activeTarget).data.createView()},{binding:12,resource:this._photonMap.get(this._activeTarget).headers.createView()}]:[],{binding:8,resource:this._lightSamplingTexture.createView()},{binding:9,resource:this._openPbrEnergyLut.createView()},{binding:10,resource:this._adaptiveSamplingTexture.createView()}],n=e.createBindGroup({layout:t.getBindGroupLayout(0),entries:this._bindless?a.concat(r.map(u=>({...u,binding:u.binding+4}))):a}),s=this._bindless?void 0:e.createBindGroup({layout:t.getBindGroupLayout(1),entries:r}),o=e.createBindGroup({layout:t.getBindGroupLayout(this._bindless?1:2),entries:Object.keys(this._uniforms).map((u,f)=>({binding:f,resource:{buffer:this._uniforms[u]}}))});if(this._photonMapping){const u=r.map(h=>h.binding===11||h.binding===12?{...h,resource:this._photonMap.placeholder.createView()}:h),f=e.createBindGroup({layout:t.getBindGroupLayout(this._bindless?0:1),entries:this._bindless?a.concat(u.map(h=>({...h,binding:h.binding+4}))):u});this._photonEmissionGroups=this._bindless?[f,o]:[n,f,o]}const l=this._targetOutputs.get(this._activeTarget),c=l.pipeline===t&&l.bindGroup||e.createBindGroup({layout:t.getBindGroupLayout(this._bindless?2:3),entries:l.buffers.map((u,f)=>({binding:f===4?14:f,resource:{buffer:u}}))});l.bindGroup=c,l.pipeline=t,this._rayTraceBindGroups=[n,...s?[s]:[],o,c]}createPass(e,t,a,r){if(this._needsUpdateAnalyticLightsBuffer){const d=dv(this._analyticLights,this._materialData.getLightTexturesIndices(),this._analyticLightSelectionPmfs,this._iesProfileTexelOffsets);this._device.queue.writeBuffer(this._uniforms.analyticLights,0,d.buffer,0,d.buffer.byteLength),this._needsUpdateAnalyticLightsBuffer=!1}const n=Math.ceil(this._width/a[0]),s=Math.ceil(this._height/a[1]);this._device.queue.writeBuffer(this._uniforms.rtUniform,0,this._rtUniform.buffer),t&&(e.clearBuffer(this._outColorBuffer),e.clearBuffer(this._outNormalBuffer),e.clearBuffer(this._outAlbedoBuffer),e.clearBuffer(this._outShadowCatcherBuffer),this._outReflectedRadianceBuffer&&e.clearBuffer(this._outReflectedRadianceBuffer));const o=this._rtUniform.views.scaleOffset,l=this._lightTracing&&o[2]===a[0]-1&&o[3]===a[1]-1,c=this._photonMapping&&o[2]===0&&o[3]===0;if(c&&this._photonMap){const d=this._causticSettings?.photonMapping,p=typeof d=="object"?d.initialRadius:void 0,g=Number.isFinite(p)&&p>0?p:Math.max((rt.photonPerCasterRadius?ts(this._visibleMeshes(),this._isCausticCaster).reduce((v,y)=>Math.max(v,y[3]),0):this._causticBounds[3])*.03,1e-4),m=Math.max(1,this._rtUniform.views.sampleCount[0]-this._rtUniform.views.sampleSequenceOffset[0]+1),_=It();xi(_,this._viewProjInv),this._photonMap.encode(e,this._photonEmissionGroups,this._activeTarget,Ii().photonRadius(g,rt.photonDebugBatch??m,rt.photonAlpha??2/3,this._photonMap.get(this._activeTarget).count,rt.photonRadiusScaling),{querySet:r?.querySet,resourceTable:this._bindless?.table,orthographic:!this._causticPerspective,progressiveBatch:m,width:this._width,height:this._height,clear:t,run:!0,photons:1,batch:Math.floor(this._rtUniform.views.sampleCount[0]),...this._transport?.uniform,viewProjection:_,casterSphere:this._causticBounds,cameraScale:this._causticCameraScale})}const u={},f=r?.querySet;f&&(u.timestampWrites={querySet:f,beginningOfPassWriteIndex:0,endOfPassWriteIndex:1});const h=e.beginComputePass(u);if(this._bindless?.table&&qa(h,this._bindless.table),!this._rayTracePipeline||!this._rayTraceBindGroups)throw new Error("WebGPU ray tracing pass was submitted before it was ready.");if(h.setPipeline(this._rayTracePipeline),this._rayTraceBindGroups.forEach((d,p)=>{h.setBindGroup(p,d)}),h.dispatchWorkgroups(Math.ceil(n/(this._transport?.workgroupSize??ba)),Math.ceil(s/(this._transport?.workgroupSize??ba)),1),h.end(),this._lightTracing&&this._causticLight){const d=It();xi(d,this._viewProjInv);const p=this._causticSettings?.lightTracing,g=typeof p=="object"?p.photonsPerSample:void 0,m=Math.min(this._device.limits.maxComputeWorkgroupsPerDimension*64,Math.max(1,Math.round(Number.isFinite(g)?g:this._width*this._height/4)));this._causticLight.encode(e,this._rayTraceBindGroups.slice(0,this._bindless?2:3),this._activeTarget,{querySet:l?f:void 0,width:this._width,height:this._height,clear:t,run:!!l,photons:m,batch:Math.floor(this._rtUniform.views.sampleCount[0]),...this._transport?.uniform,resourceTable:this._bindless?.table,orthographic:!this._causticPerspective,viewProjection:d,casterSphere:this._causticBounds,cameraScale:this._causticCameraScale})}return(l?1:0)|(c?2:0)}async getDebugBVHData(){if(!this._bvhCPU)throw new Error("software-bvh exposes no CPU-readable BVH debug buffer");const e=new ArrayBuffer(this._bvhDataBytes);return this._writeBVH(e,this._bvhCPU.tlas,this._bvhCPU.blases),{buffer:e}}getDiagnostics(){const e=this._materialData instanceof Go?this._materialData.textureAtlasStats:void 0,t=this.graphs.diagnosticsState;if(this._lightTracing||this._photonMapping){const a=this.graphs.requested;a.graphs.forEach((r,n)=>{const s=a.materials?.[n];if(!r||!s||s.unlit||s.shadowCatcher)return;const o=["emissionColor","emissionLuminance",...s.emissionLuminance>0?["coatColor","coatWeight"]:[]];for(const l of o)l in r.terminal&&(t.status!=="compiling"&&(t.status="failed"),t.diagnostics.push({code:"unsupported-transport",materialId:s.aovId,port:l,message:`Material ${s.aovId}: ${l} uses constant emission with light tracing or photon mapping because graph emission is not evaluated at light emission points.`}))})}return{textureAtlas:e,materialTextures:{requested:this._textureSelection.requested,active:this._bindless?"bindless":"atlas",fallbackReason:this._textureSelection.fallbackReason,...this._bindless?.diagnostics??{textureCount:e?.textureCount??0,estimatedBytes:e?.estimatedBytes??0,scale:e?.scale??1,metadataBytes:0,resourceTableCapacity:0,retiredBytes:0}},shaderCompilation:this._requestedVariant?.diagnostics,materialGraphs:t,lightSampling:{emissiveTriangles:this._emissiveTriangles.length,activeChoices:this._rtUniform.views.lightChoiceCount[0],totalWeight:this._rtUniform.views.lightWeightTotal[0],domains:this._lightDomainDiagnostics},bvh:{tlasTraversalStackSize:this._constants.TLAS_STACK_SIZE,blasTraversalStackSize:this._constants.BLAS_STACK_SIZE}}}setAlphaBlendStrategy(e){const t=e==="deterministic-source-over"?e:"stochastic";return t===this._alphaBlendStrategy?!1:(this._alphaBlendStrategy=t,!0)}hasDepthOfField(){return this._apertureRadius>0}setBounce(e){const t=Fu(e,En),a=this._bounces!==t;return this._bounces=t,this._rtUniform.views.bounces[0]=t,a}setDirectLightCandidates(e){const t=e==="auto"?e:Ys(e),a=this._directLightCandidates!==t;return this._directLightCandidates=t,this._rtUniform.views.directLightCandidates[0]=t==="auto"?this._autoDirectLightCandidates:t,a}setClamping(e){const t=this._clamping!==e;return this._rtUniform.views.clamping[0]=e??0,this._clamping=e,t}setBevelSamples(e){const t=$u(e),a=this._bevelSamples!==t;return a&&(this._bevelSamples=t,this._constants.BEVEL_SAMPLES=t),a}setSamplingPattern(e,t,a=0){const r=og(e,t,a),{code:n,logSPP:s}=r,o=this._rtUniform.views,l=this._constants.SAMPLING_PATTERN!==n||o.sequenceSeed[0]!==a>>>0||n===1&&o.zSobolLogSPP[0]!==s;return this._constants.SAMPLING_PATTERN=n,lg(o,r),l}setSampleSequenceOffset(e){this._rtUniform.views.sampleSequenceOffset[0]=e}setVarianceMoments(e){this._rtUniform.views.varianceMoments[0]=e?1:0}setAdaptiveSamplingTargets(e){if(this._rtUniform.views.adaptiveSampling[0]=e?1:0,!e)return;const{width:t,height:a,data:r}=e;if(t<=0||a<=0||r.length!==t*a)throw new Error("Adaptive sample targets do not match their dimensions.");this._ensureAdaptiveSamplingTexture(t,a),this._device.queue.writeTexture({texture:this._adaptiveSamplingTexture},r,{bytesPerRow:t*Float32Array.BYTES_PER_ELEMENT},[t,a])}_shareSpectralPrefix=!0;setQuality(e){this._shareSpectralPrefix=e.dispersionWavelengths!==1,io.prototype._setCaustics.call(this,e.caustics),this._directLightCandidates=e.directLightCandidates;const t=e.directLightCandidates==="auto"?this._autoDirectLightCandidates:e.directLightCandidates;sg(this._rtUniform.views,{...e,directLightCandidates:t},En)}_setCaustics(e){this._causticSettings=e;const t=zu()?.configure(this,"webgpu");this._transport?.enabled&&(this._needsUpdateLightSamplingData=!0),this._transport=t,this._causticGraphFlags=!!(e?.lightTracing||e?.photonMapping)&&this._visibleMeshes().some(o=>o.materials.some(l=>yr(l,this._graphTerminals)));const a=!!(e?.lightTracing||e?.photonMapping)&&this._visibleMeshes().some(o=>o.materials.some(this._isCausticCaster)),r=!(e?.lightTracing||e?.photonMapping)||!a||!Wm(this._visibleMeshes(),this._isCausticCaster);this._lightTracing=!!e?.lightTracing&&a&&r;const n=!!e?.photonMapping&&a&&r;this._photonMapping=n;const s=!this._lightTracing&&!this._photonMapping;this.graphs.emissionSampling!==s&&(this.graphs.emissionSampling=s,this._preparedMeshData&&this._materialData&&(this._materialsBuffer=this._updateGPUBuffer("Materials",this._materialsBuffer,this._materialBufferArray(),Lt*4),this._emissiveTriangles=this._collectEmissiveTriangles(),this._needsUpdateLightSamplingData=!0,this._needsUpdateBindGroups=!0)),this._causticKey=this._transport?.enabled||this._lightTracing||this._photonMapping?`${this._lightTracing}/${this._photonMapping}/${rt.fullEmissionRandom!==!1}/${rt.photonMaxDepth??20}/${rt.debugGroup}/${rt.photonDirectSubset!==!1}/${this._transport?.key??""}${this._causticGraphFlags?"/graph-casters":""}`:""}_setEnvMap(e){const t=this._device;if(!Y0(e,this._envImageSource)||!this._envTex){this._envImageSource=e;const a=e&&"sky"in e?e:void 0;if(a&&(a.width+2>t.limits.maxTextureDimension2D||a.height+1>t.limits.maxTextureDimension2D))throw new RangeError("ProceduralSky resolution exceeds the device texture size limit.");const r=e&&(a||e.width*e.height>=65536)&&Cn.supported(t,e.width,e.height);if(a&&!r)throw new RangeError("ProceduralSky resolution exceeds the GPU sampling storage limit; reduce resolution.");const n=e&&!("sky"in e)&&!r?X0(e):void 0,s=e?e.width+2:1,o=e?e.height+1:1,l=e?.width??1,c=e?.height??1,u=!this._envTex||this._envTex.width!==l||this._envTex.height!==c||!this._envDistributionTex||this._envDistributionTex.width!==s||this._envDistributionTex.height!==o;if(u){this._envTex?.destroy(),this._envDistributionTex?.destroy();const f=GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT;this._envTex=t.createTexture({format:"rgba32float",usage:f|GPUTextureUsage.STORAGE_BINDING,label:"Env",size:{width:l,height:c,depthOrArrayLayers:1}}),this._envDistributionTex=t.createTexture({format:"rg32float",usage:f|GPUTextureUsage.STORAGE_BINDING,label:"Env Distribution",size:{width:s,height:o,depthOrArrayLayers:1}})}e?("sky"in e?this._bakeSky("env",e,this._envTex):t.queue.writeTexture({texture:this._envTex},e.data.buffer,{bytesPerRow:e.width*4*4},{width:e.width,height:e.height,depthOrArrayLayers:1}),r&&(!("sky"in e)||this._skyBaker)?(this._envDistribution??=new Cn(t),this._envDistribution.build(this._envTex,this._envDistributionTex)):n&&(this._envDistribution?.dispose(),t.queue.writeTexture({texture:this._envDistributionTex},n.data.buffer,{bytesPerRow:n.width*4*2},{width:n.width,height:n.height,depthOrArrayLayers:1}))):this._envDistribution?.dispose(),this._needsUpdateBindGroups||=u}this._constants.USE_ENVMAP=!!e}_visibleMeshes(){return this._meshes.filter(e=>e.visible)}setMeshes(e,t){this._appendOnly=!!t?.added?.length;for(const p of t?.colors??[])this._dirtyColorMeshes.add(p);if(Yd(e)&&(this._needsUpdateMeshData=!0),t&&this._preparedMeshData&&this._materialData&&!this._needsUpdateMeshData&&!this._needsUpdateMeshMembership&&e===this._meshes){const p=this._materialChanges.classify(t.materials??[]);if(p.level!=="geometry"&&E0(this._preparedMeshData,t.geometries??[])){t.materials?.length&&(this._pendingMaterialUpdate=w0(this._pendingMaterialUpdate,p,t.materials),b0(this._meshSnapshot,t.materials));for(const g of t.geometries??[])this._pendingGeometryUpdates.add(g);for(const g of this._meshSnapshot)this._pendingGeometryUpdates.has(g.geometry)&&(g.geometryVersion=g.geometry.version);for(const g of t.transforms??[]){const m=this._snapshotByMesh.get(g);m&&(m.matrix=Array.from(g.transform),this._dirtyTransformMeshes.add(g),this._needsRefitTLAS=!0)}for(const g of t.visibility??[]){const m=this._snapshotByMesh.get(g);m&&(m.visible=g.visible),this._needsUpdateMeshMembership=!0}return!!t.materials?.length||!!t.transforms?.length||!!t.colors?.length||!!t.geometries?.length||!!t.visibility?.length}}const a=t?.materials?.length||t?.colors?.length?void 0:t?.transforms,r=!!t?.materials?.length;if(a&&!a.some(p=>p instanceof At)&&e===this._meshes&&this._meshSnapshot.length===e.length&&this._meshSnapshot.every(p=>p.geometryVersion===p.geometry.version&&p.bvh===Ne(p.geometry))){let p=!1;for(const g of a){const m=this._snapshotByMesh.get(g);if(!m)continue;const _=g.transform;m.matrix.length===_.length&&m.matrix.every((v,y)=>v===_[y])||(m.matrix=Array.from(_),this._dirtyTransformMeshes.add(g),p=!0)}return p&&(this._needsRefitTLAS=!0),p}const n=this._meshSnapshot,s=x0(e),o=S0(s,n),l=!this._needsUpdateMeshData&&o&&this._preparedMeshData?this._membershipCache.update(this._preparedMeshData,e):void 0;if(l){const p=M0(n,l.materials,this._preparedMeshData.materials);return this._pendingMembershipData=l,this._meshes=e,this._meshSnapshot=s,this._snapshotByMesh=Wa(s),this._needsUpdateMeshMembership=!0,this._needsRefitTLAS=!1,this._dirtyTransformMeshes.clear(),p&&(this._pendingMaterialUpdate={level:"textures",emission:!0,emissiveMap:!0,materials:new Set(l.materials)}),!0}if(!!this._residentPreparedMeshData&&(s.length!==n.length||s.some((p,g)=>p.mesh!==n[g]?.mesh||p.visible!==n[g]?.visible))&&s.every(p=>{const g=this._residentSnapshotByMesh.get(p.mesh);return!!g&&p.colorVersion===g.colorVersion&&p.instanceColors===g.instanceColors&&p.geometry===g.geometry&&p.bvh===g.bvh&&p.materials.length===g.materials.length&&p.materials.every((m,_)=>m===g.materials[_])&&p.materialKeys.every((m,_)=>m===g.materialKeys[_])&&p.geometryVersion===g.geometryVersion&&this._materialChanges.classify(p.materials).level==="params"&&p.positionArray===g.positionArray&&p.indexArray===g.indexArray&&p.materialIndexArray===g.materialIndexArray&&p.matrix.every((m,_)=>m===g.matrix[_])}))return this._meshes=e,this._meshSnapshot=s,this._snapshotByMesh=Wa(s),this._needsUpdateMeshMembership=!0,this._needsRefitTLAS=!1,this._dirtyTransformMeshes.clear(),!0;const u=s.length!==n.length||s.some((p,g)=>{const m=n[g];return!m||p.mesh!==m.mesh||p.instanceCount!==m.instanceCount||p.geometry!==m.geometry||p.bvh!==m.bvh||p.colorVersion!==m.colorVersion||p.instanceColors!==m.instanceColors||p.materials.length!==m.materials.length||p.materials.some((_,v)=>_!==m.materials[v])||p.materialKeys.some((_,v)=>_!==m.materialKeys[v])||p.positionArray!==m.positionArray||p.positionArray.length!==m.positionArray.length||p.positionItemSize!==m.positionItemSize||p.indexArray!==m.indexArray||p.indexArray.length!==m.indexArray.length||p.indexItemSize!==m.indexItemSize||p.materialIndexArray!==m.materialIndexArray||p.materialIndexArray?.length!==m.materialIndexArray?.length||p.materialIndexItemSize!==m.materialIndexItemSize}),f=!u&&s.some((p,g)=>p.geometryVersion!==n[g].geometryVersion),h=u||f,d=!u&&s.some((p,g)=>p.instanceVersion!==n[g].instanceVersion||p.instanceTransforms!==n[g].instanceTransforms||p.matrix.some((m,_)=>m!==n[g].matrix[_]));return this._meshes=e,s.forEach((p,g)=>{const m=n[g];m?.geometry===p.geometry&&(m.positionArray!==p.positionArray||m.indexArray!==p.indexArray)&&(ei(p.geometry,void 0),this._geometriesNeedRefit.add(p.geometry)),p.geometryVersion>0&&(!m||p.geometry!==m.geometry||p.geometryVersion!==m.geometryVersion)&&this._geometriesNeedRefit.add(p.geometry)}),this._meshSnapshot=s,this._snapshotByMesh=Wa(s),h?(this._needsUpdateMeshData=!0,this._needsUpdateMeshMembership=!1,this._needsRefitTLAS=!1,this._dirtyTransformMeshes.clear()):d&&(this._needsRefitTLAS=!0,s.forEach((p,g)=>{(p.instanceVersion!==n[g].instanceVersion||p.instanceTransforms!==n[g].instanceTransforms||p.matrix.some((m,_)=>m!==n[g]?.matrix[_]))&&this._dirtyTransformMeshes.add(p.mesh)})),(r||!t&&!h&&!d)&&(this._needsUpdateMeshData=!0),h||d||r||!t}setTextureAtlasBudget(e){const t=Number.isFinite(e)?Math.max(4,Math.floor(e)):Wi;return t===this._maxTextureArrayBytes?!1:(this._maxTextureArrayBytes=t,this._needsUpdateMeshData=!0,!0)}setBackground(e){this._rtUniform.views.backgroundMapTransform.set(B0(e)),this._rtUniform.views.backgroundMapRotation.set(I0(e)),this._constants.USE_BACKGROUND=!!e;const t=e&&!Array.isArray(e)?L0(e):void 0;this._constants.USE_BACKGROUND_MAP=!!t,Array.isArray(e)&&this._rtUniform.views.backgroundColor.set(new Hl(e));const a=e&&!Array.isArray(e)&&"type"in e&&e.type==="GroundedSkybox"?e:void 0;this._rtUniform.views.groundedBackgroundParams.set(a?[Math.max(a.height,1e-4),Math.max(a.radius,1e-4),a.groundHeight??0,1]:[0,0,0,0]),this._rtUniform.views.groundedBackgroundCenter.set(a?.center??[0,0]),this._constants.USE_GROUNDED_BACKGROUND=!!a,this._rtUniform.views.backgroundFlags[0]=(e?1:0)|(t?2:0)|(a?4:0)|this._rtUniform.views.backgroundFlags[0]&2147483648,this._setBackgroundMap(t)}_setBackgroundMap(e){if(e===this._backgroundImageSource&&this._backgroundTex)return;this._backgroundImageSource=e;const t=e?.width??1,a=e?.height??1;if(e&&"sky"in e&&(t>this._device.limits.maxTextureDimension2D||a>this._device.limits.maxTextureDimension2D))throw new RangeError("ProceduralSky resolution exceeds the device texture size limit.");const r=!this._backgroundTex||this._backgroundTex.width!==t||this._backgroundTex.height!==a;if(r&&(this._backgroundTex?.destroy(),this._backgroundTex=this._device.createTexture({format:"rgba32float",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.STORAGE_BINDING,label:"Background",size:{width:t,height:a,depthOrArrayLayers:1}})),e&&"sky"in e)this._bakeSky("background",e,this._backgroundTex);else if(e){const n=e.data,s=n instanceof Float32Array?n:n instanceof Uint8Array||n instanceof Uint8ClampedArray?Float32Array.from(n,o=>o/255):Float32Array.from(n);this._device.queue.writeTexture({texture:this._backgroundTex},s.buffer,{bytesPerRow:t*4*4},{width:t,height:a,depthOrArrayLayers:1})}this._needsUpdateBindGroups||=r}_collectEmissiveTriangles(){const e=this._preparedMeshData,t=Ep(this._tlas),a=e.instanceBindings.map((r,n)=>{const s=new Array(r.mesh.instanceData?.count??1).fill(-1);if(Array.isArray(e.instances))s[0]=t.get(n)??-1;else for(const o of e.instances.bindingSlots[n]??[])s[e.instances.localIndices[o]]=t.get(o)??-1;return{...r,instanceSlots:s}});return e.emissiveBindings=a.filter(r=>r.materialIndices.some(n=>{const s=e.materials[n];return!s.unlit&&!s.shadowCatcher&&lt(this.graphs.emissionProposal(s)??oi(s))>1e-8})),this._emissiveCache.collect(e.emissiveBindings,e.materials)}_updateLightSamplingData(){this._constants.LIGHT_CAPABILITIES=Sm(this._analyticLights.map(f=>f.type),this._emissiveTriangles.length);const e=cg(this._analyticLights,this._emissiveTriangles,this._envImageSource&&"sky"in this._envImageSource?Al(this._envImageSource):tl(this._envImageSource),this._device.limits.maxTextureDimension2D,this._lightChoices,this._lightSamplingScratch,this._shadowCatcherLightChoices,!0);this._autoDirectLightCandidates=ug(this._analyticLights,this._lightChoices),this._directLightCandidates==="auto"&&(this._rtUniform.views.directLightCandidates[0]=this._autoDirectLightCandidates),this._analyticLightSelectionPmfs=e.analyticPmfs,this._iesProfileTexelOffsets=e.profiles.offsets,this._lightDomainDiagnostics=e.domains;const{lightWidth:t,lightHeight:a,lightData:r}=e;fg(this._rtUniform.views,e);const n=!this._lightSamplingTexture||t!==this._lightSamplingTextureSize[0]||a!==this._lightSamplingTextureSize[1];(!this._lightSamplingTexture||t!==this._lightSamplingTextureSize[0]||a!==this._lightSamplingTextureSize[1])&&(this._lightSamplingTexture?.destroy(),this._lightSamplingTexture=this._device.createTexture({label:"Light sampling data",size:[t,a],format:"rgba32float",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),this._lightSamplingTextureSize=[t,a],this._needsUpdateBindGroups=!0);const s=this._lightSamplingData,o=n||!s||this._lightSamplingTriangleCount!==this._emissiveTriangles.length,l=new Uint32Array(r.buffer),c=s&&new Uint32Array(s.buffer);let u=-1;for(let f=0;f<=a;f++){let h=f<a&&o;if(f<a&&!o){for(let d=f*t*4;d<(f+1)*t*4;d++)if(l[d]!==c[d]){h=!0;break}}h&&u<0&&(u=f),!h&&u>=0&&(this._device.queue.writeTexture({texture:this._lightSamplingTexture,origin:[0,u]},r.subarray(u*t*4,f*t*4),{bytesPerRow:t*16},{width:t,height:f-u}),u=-1)}this._lightSamplingScratch=s,this._lightSamplingData=r,this._lightSamplingTriangleCount=this._emissiveTriangles.length,this._needsUpdateAnalyticLightsBuffer=!0,this._needsUpdateLightSamplingData=!1}_uploadBVH(e,t){const a=bn(e,t);this._constants.TLAS_STACK_SIZE=_a(a.tlas,Number(this._constants.TLAS_STACK_SIZE??0)),this._constants.BLAS_STACK_SIZE=_a(a.blas,Number(this._constants.BLAS_STACK_SIZE??0),32);const r=t.reduce((g,m)=>g+m.bvh.buffer.byteLength,0),n=Math.min(this._device.limits?.maxBufferSize??1/0,this._device.limits?.maxStorageBufferBindingSize??1/0),s=this._uploadedBlases;if(this._bvhBuffer&&this._bvhCPU&&e.buffer.byteLength<=this._blasBase&&s.length===t.length&&t.every((g,m)=>g.bvh.buffer===s[m])){this._device.queue.writeBuffer(this._bvhBuffer,0,e.buffer),this._bvhCPU={tlas:e,blases:t};const g=this._updateGPUBuffer("Instances",this._instancesBuffer,new Float32Array(e.instancesBuffer));return g!==this._instancesBuffer&&(this._needsUpdateBindGroups=!0),this._instancesBuffer=g,!1}if(this._bvhBuffer&&this._bvhCPU&&e.buffer.byteLength<=this._blasBase&&s.length<t.length&&s.every((g,m)=>g===t[m].bvh.buffer)&&r<=this._blasCapacity){this._device.queue.writeBuffer(this._bvhBuffer,0,e.buffer);let g=this._blasBase+s.reduce((_,v)=>_+v.byteLength,0);for(let _=s.length;_<t.length;_++){const v=t[_].bvh.buffer;this._device.queue.writeBuffer(this._bvhBuffer,g,v),g+=v.byteLength}this._uploadedBlases=t.map(_=>_.bvh.buffer),this._bvhCPU={tlas:e,blases:t},this._bvhDataBytes=this._blasBase+r;const m=this._updateGPUBuffer("Instances",this._instancesBuffer,new Float32Array(e.instancesBuffer));return m!==this._instancesBuffer&&(this._needsUpdateBindGroups=!0),this._instancesBuffer=m,!1}const l=e.buffer.byteLength;let c=Math.ceil((l+Math.min(l>>2,1<<20)+256)/256)*256;c+r>n&&(c=Math.ceil(l/16)*16);const u=c+r;if(u>n)throw new RangeError(`BVH buffer requires ${u} bytes; device storage buffer limit is ${n} bytes.`);const f=Math.min(n-c,Math.ceil((r+Math.min(r>>1,64*1024*1024)+256)/256)*256);this._blasCapacity=f,this._blasBase=c,this._uploadedBlases=t.map(g=>g.bvh.buffer);let h=this._bvhBuffer;if(!h||h.size<Math.max(c+f,An)){h?.destroy();const g=Math.max(c+f,An);h=this._device.createBuffer({label:"BVH",size:g,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC,mappedAtCreation:g<2147483648}),g<2147483648?(this._writeBVH(h.getMappedRange(),e,t),h.unmap()):this._uploadBVHBlocks(h,e,t)}else this._uploadBVHBlocks(h,e,t);this._bvhCPU={tlas:e,blases:t},this._bvhDataBytes=u;const d=c/16,p=this._updateGPUBuffer("Instances",this._instancesBuffer,new Float32Array(e.instancesBuffer));return(h!==this._bvhBuffer||p!==this._instancesBuffer)&&(this._needsUpdateBindGroups=!0),this._bvhBuffer=h,this._instancesBuffer=p,this._rtUniform.views.blasOffset.set([d]),!0}_uploadBVHBlocks(e,t,a){this._device.queue.writeBuffer(e,0,t.buffer);let r=this._blasBase;for(const n of a){for(let o=0;o<n.bvh.buffer.byteLength;o+=67108864)this._device.queue.writeBuffer(e,r+o,n.bvh.buffer,o,Math.min(67108864,n.bvh.buffer.byteLength-o));r+=n.bvh.buffer.byteLength}}_writeBVH(e,t,a){const r=new Uint8Array(e);r.set(new Uint8Array(t.buffer));let n=this._blasBase;for(const s of a)r.set(new Uint8Array(s.bvh.buffer),n),n+=s.bvh.buffer.byteLength}_updateMeshData(){const e=this._preparedMeshData,t=this._materialData,a=this._attributeData,r=this._attributeStride,n=this._attributeOffsets;this._pendingGeometryUpdates.clear(),this._emissiveCache=new al(M=>lt(this.graphs.emissionProposal(M)??oi(M)));const s=this._meshes;for(const M of this._geometriesNeedRefit)(s.some(S=>S.geometry===M&&!!S.materials[0]?.displacementMap&&(S.materials[0].displacementScale!==0||S.materials[0].displacementBias!==0))||ff(this._preparedMeshData,M)||!Ne(M)||!yu(Ne(M),M))&&ei(M,void 0);this._geometriesNeedRefit.clear();const o=kp(s,{mergeAttributes:!1});this._preparedMeshData=o,this._membershipCache.capture(o),this._pendingMembershipData=void 0,this._needsUpdateMeshMembership=!1;const l=o.geometry,c=o.materials,u=s.length===0||o.instances.length===0,f=xn(o.instances,o.blases);this._tlas=f,this._uploadBVH(f,o.blases);const h=this._appendOnly&&e&&t&&c.length===e.materials.length&&c.every((M,w)=>M===e.materials[w]),d=h?t:this._materialData=this._createMaterialData(c,this._analyticLights,{maxTextureArrayBytes:this._maxTextureArrayBytes,maxTextureArrayLayers:this._device.limits.maxTextureArrayLayers,maxTextureDimension2D:this._device.limits.maxTextureDimension2D});this._emissiveTriangles=this._collectEmissiveTriangles(),this._needsUpdateLightSamplingData=!0;const p=Tm(o.geometries,c.some(M=>!!M.displacementMap)),{stride:g,offsets:m}=p,_=o.geometries.reduce((M,w)=>M+w.vertexCount,0)*g,v=p.constants.HAS_TRIANGLE_MATERIAL?this._bvhDataBytes/16:0,y=e&&a&&!p.constants.HAS_TRIANGLE_MATERIAL&&e.geometries.length<o.geometries.length&&e.geometries.every((M,w)=>M===o.geometries[w])&&r===g&&n.length===m.length&&n.every((M,w)=>M===m[w])?e.geometries.reduce((M,w)=>M+w.vertexCount,0):0,b=new Uint32Array(_+v);y&&b.set(a.subarray(0,y*g)),p.constants.MATERIALINDEX_OFF=_;for(let M=0;M<o.geometries.length;M++){const w=o.geometries[M];if(y&&M<e.geometries.length)continue;const S=o.geometryRegions.get(w);Sl(w,b,g,m,0,w.vertexCount,S.vertexOffset,!1,!!p.constants.COLOR_FLOAT,!!p.constants.NORMAL_FLOAT)}if(this._attributeData=b,this._attributeStride=g,this._attributeOffsets=m,Object.assign(this._constants,p.constants),this._packTriangleMaterials(o,f),y&&this._attrBuffers&&this._attrBuffers.size>=b.byteLength){const M=y*g*4;this._device.queue.writeBuffer(this._attrBuffers,M,b.buffer,M,b.byteLength-M)}else this._attrBuffers=this._updateGPUBuffer("Attributes",this._attrBuffers,b,Math.ceil((b.byteLength+Math.min(b.byteLength>>1,64*1024*1024)+255)/256)*256);h||(this._materialsBuffer=this._updateGPUBuffer("Materials",this._materialsBuffer,this._materialBufferArray(),Lt*4));const x=bn(f,o.blases),P={bvh2:1,bvh4:2,"bvh-gpu":4,cwbvh:8};this._blasLayoutMask=o.blases.reduce((M,w)=>M|P[w.bvh.layout??"bvh2"],0),Object.assign(this._constants,ng(x.tlas,x.blas,this._constants),p.constants),h||(this._updateMaterialConstants(c,d,l),this._updateTextures(d)),this._needsUpdateBindGroups=!0,this._rtUniform.views.isEmpty[0]=+u,this._meshSnapshot.forEach(M=>{M.bvh=Ne(M.geometry)}),this._residentPreparedMeshData=o,this._residentSnapshotByMesh=Wa(this._meshSnapshot),this._materialChanges.capture(c),this._pendingMaterialUpdate=void 0,this._needsUpdateMeshData=!1,this._needsUpdateMeshMembership=!1,this._needsRefitTLAS=!1,this._appendOnly=!1}_updateMaterialConstants(e,t,a){e=t.capabilityMaterials??e;const r=e.some(s=>s.transmissionWeight>0);r!==this._hasTransmission&&(this._hasTransmission=r),this._hasShadowCatcher=e.some(s=>s.shadowCatcher);const n=t.getDisplacementMaps().length>0;this._hasDisplacement=n,delete this._constants.USE_MATERIALX_NORMAL_MAPS,Object.assign(this._constants,Sg(e,t,a,this._bevelSamples,Number(this._constants.NUM_MAPS??0))),this._bindless?this._constants.NUM_MAPS=20:this.shaderPrefetch==="editing"&&this._rtUniform.vertexLayout&&(this._constants.NUM_MAPS=Math.max(Lu,Number(this._constants.NUM_MAPS)))}_packTriangleMaterials(e,t){if(!this._constants.HAS_TRIANGLE_MATERIAL)return;let a=Number(this._constants.MATERIALINDEX_OFF)+this._blasBase/16;e.geometries.forEach((r,n)=>{Rm(r,e.geometryRegions.get(r).materialIndices,e.blases[n].bvh.buffer,this._attributeData,a),a+=e.blases[n].bvh.buffer.byteLength/16})}_refreshTriangleMaterials(e,t){if(!this._constants.HAS_TRIANGLE_MATERIAL)return;const a=Number(this._constants.MATERIALINDEX_OFF),r=a+this._bvhDataBytes/16;if(this._attributeData.length!==r){const n=new Uint32Array(r);n.set(this._attributeData.subarray(0,a)),this._attributeData=n}if(this._packTriangleMaterials(e,t),this._attrBuffers.size<this._attributeData.byteLength)this._attrBuffers=this._updateGPUBuffer("Attributes",this._attrBuffers,this._attributeData);else{const n=a*4,s=this._attributeData.byteLength,o=64*1024*1024;for(let l=n;l<s;l+=o)this._device.queue.writeBuffer(this._attrBuffers,l,this._attributeData.buffer,l,Math.min(o,s-l))}}_updateGeometryData(){const e=this._preparedMeshData,t=this._tlas;if(!this._constants.COLOR_FLOAT&&[...this._pendingGeometryUpdates].some(s=>s.color?.array.some(o=>!(o>=0&&o<=1)))){this._updateMeshData();return}$d(e.instances);const a=T0(e,this._pendingGeometryUpdates);for(const{first:s,count:o,deformationOnly:l}of a.vertices){const c=e.geometries.find(h=>e.geometryRegions.get(h).vertexOffset===s);Sl(c,this._attributeData,this._attributeStride,this._attributeOffsets,0,o,s,l,!!this._constants.COLOR_FLOAT,!!this._constants.NORMAL_FLOAT);const u=s*this._attributeStride*4,f=o*this._attributeStride*4;this._device.queue.writeBuffer(this._attrBuffers,u,this._attributeData.buffer,u,f)}for(const s of a.meshes)this._dirtyTransformMeshes.add(s);if(a.relocated)for(const s of e.instanceBindings)this._dirtyTransformMeshes.add(s.mesh);if(a.resized)e.instances=dl(e.instanceBindings),ll(t,e.instances,e.blases),this._uploadBVH(t,e.blases);else for(const{blas:s,offset:o}of a.blases)this._device.queue.writeBuffer(this._bvhBuffer,this._blasBase+o,s.buffer);this._constants.HAS_TRIANGLE_MATERIAL&&(a.relocated||a.vertices.some(s=>s.topologyChanged))&&this._refreshTriangleMaterials(e,t);const r={bvh2:1,bvh4:2,"bvh-gpu":4,cwbvh:8};this._blasLayoutMask=e.blases.reduce((s,o)=>s|r[o.bvh.layout??"bvh2"],0);const n=bn(t,e.blases);this._constants.BLAS_STACK_SIZE=_a(n.blas,Number(this._constants.BLAS_STACK_SIZE??0),32),this._meshSnapshot.forEach(s=>{s.bvh=Ne(s.geometry)}),this._needsRefitTLAS=!0,this._pendingGeometryUpdates.clear()}get _graphTerminals(){const e=this.graphs;return t=>e.evaluatedTerminals(t)}get _isCausticCaster(){const e=this.graphs,t=this._graphTerminals;return a=>{const r=a;return!yr(r,t)&&Nu(e.renderMaterials([r])[0])}}_materialBufferArray(){return Nm(this._materialData.getBufferArray(),this._preparedMeshData.materials,this._graphTerminals)}_updateMaterialData(){const e=this._pendingMaterialUpdate,t=this._preparedMeshData;let a=this._materialData;e.level==="textures"?(a=this._materialData=this._createMaterialData(t.materials,this._analyticLights,{maxTextureArrayBytes:this._maxTextureArrayBytes,maxTextureArrayLayers:this._device.limits.maxTextureArrayLayers,maxTextureDimension2D:this._device.limits.maxTextureDimension2D}),this._updateTextures(a)):a.repackParams(t.materials),this._materialsBuffer=this._updateGPUBuffer("Materials",this._materialsBuffer,this._materialBufferArray(),Lt*4),this._updateMaterialConstants(t.materials,a,t.geometry),(e.emission||e.emissiveMap)&&(this._emissiveTriangles=this._collectEmissiveTriangles(),this._needsUpdateLightSamplingData=!0),this._needsUpdateBindGroups=!0,this._materialChanges.capture([...e.materials]),this._pendingMaterialUpdate=void 0}_updateMeshMembership(){const e=this._pendingMembershipData??this._residentPreparedMeshData,t=this._pendingMembershipData;if(!e){this._needsUpdateMeshData=!0,this._needsUpdateMeshMembership=!1;return}const a=cu(e,this._meshes),{instances:r}=a;this._preparedMeshData=a,t&&(this._residentPreparedMeshData=a),this._pendingMembershipData=void 0;const n=xn(r,a.blases);this._tlas=n,this._uploadBVH(n,a.blases)&&this._refreshTriangleMaterials(a,n),this._emissiveTriangles=this._collectEmissiveTriangles(),this._needsUpdateLightSamplingData=!0,this._rtUniform.views.isEmpty[0]=+(r.length===0),this._meshSnapshot.forEach(s=>{s.bvh=Ne(s.geometry)}),this._needsUpdateMeshMembership=!1}_updateMeshColors(){const e=this._preparedMeshData,t=this._tlas;if(e&&t){const a=Fp(e.instanceBindings,e.instances,this._dirtyColorMeshes),r=Cp(t,e.instances,a);if(this._instancesBuffer)for(const{offset:n,size:s}of r)this._device.queue.writeBuffer(this._instancesBuffer,n,t.instancesBuffer,n,s)}this._dirtyColorMeshes.clear()}_refitMeshInstances(){const e=this._preparedMeshData,t=this._tlas;if(!e||!t||!this._bvhBuffer||!this._instancesBuffer){this._needsUpdateMeshData=!0,this._needsRefitTLAS=!1;return}const a=Np(e.instanceBindings,this._dirtyTransformMeshes,e.instances);if(!a.size&&this._dirtyTransformMeshes.size&&Gd(e.instances,e.instanceBindings)){this._dirtyTransformMeshes.clear(),this._needsRefitTLAS=!1;return}const r=a.size>0,n=e.instances;if(e.instances=dl(e.instanceBindings,r?e.instances:void 0,r?a:void 0),!Xd(n,e.instances)){this._tlas=xn(e.instances,e.blases),this._uploadBVH(this._tlas,e.blases)&&this._refreshTriangleMaterials(e,this._tlas),this._emissiveTriangles=this._collectEmissiveTriangles(),this._needsUpdateLightSamplingData=!0,this._rtUniform.views.isEmpty[0]=+(e.instances.length===0),this._dirtyTransformMeshes.clear(),this._needsRefitTLAS=!1;return}const s=ll(t,e.instances,e.blases,r?a:void 0,!0);for(const{offset:o,size:l}of s.tlasRanges)this._device.queue.writeBuffer(this._bvhBuffer,o,t.buffer,o,l);for(const{offset:o,size:l}of s.instanceRanges)this._device.queue.writeBuffer(this._instancesBuffer,o,t.instancesBuffer,o,l);(!r||e.emissiveBindings.some(({mesh:o})=>this._dirtyTransformMeshes.has(o)))&&(this._emissiveTriangles=this._collectEmissiveTriangles(),this._needsUpdateLightSamplingData=!0),this._dirtyTransformMeshes.clear(),this._needsRefitTLAS=!1}_createMaterialData(...e){if(this.graphs.capabilities=this._bindless?"bindless":"atlas",this._bindless){const t=new Pl(e[0],e[1],this.graphs),a=Ms(this._device,t.textures.length);if(!a)return t;this._textureSelection.fallbackReason=a;const r=this._bindless;this._retiredBindless.add(r),this._device.queue.onSubmittedWorkDone().catch(()=>{}).then(()=>{r.dispose(),this._retiredBindless.delete(r)}),this._bindless=void 0}return new Go(e[0],e[1],e[2],this.graphs)}_updateTextures(e){if(e instanceof Pl){this._bindless.update(e.textures,this._maxTextureArrayBytes),this._needsUpdateBindGroups=!0;return}const t=e.bufferData.mapInfo??[0,0,0,0],a=e.bufferData.mapTransform??[1,1,0,0],r=e.bufferData.mapUvChannel??[0],n=e.bufferData.mapColorLinear,s=+this._constants.NUM_MAPS,o=new Hl(s*12);for(let _=0;_<t.length;_++)o[_]=t[_];for(let _=0;_<a.length;_++)o[s*4+_]=a[_];for(let _=0;_<r.length;_++)o[s*8+_*4]=r[_],o[s*8+_*4+1]=n[_],o[s*8+_*4+2]=e.bufferData.mapWrap[_*2],o[s*8+_*4+3]=e.bufferData.mapWrap[_*2+1];let l=this._mapInfoUniform;(!l||l.size!==o.byteLength)&&(l?.destroy(),l=this._uniformBuffer(o.byteLength),this._mapInfoUniform=l),this._device.queue.writeBuffer(l,0,o);const c=e.texture,u=this._maps,f=c?.storageType===ye.HALF_FLOAT?"rgba16float":"rgba8unorm",h=f==="rgba16float"?8:4,d=Math.max(c?.width??1,1),p=Math.max(c?.height??1,1),g=Math.max(c?.source.length??1,2),m=this._device.limits.maxTextureArrayLayers;if(g>m)throw new Error(`The scene needs ${g} texture-array layers, but this GPU device supports ${m}.`);(!u||f!==u.format||d!==u.width||p!==u.height||g!==u.depthOrArrayLayers)&&(u&&u.destroy(),this._maps=this._device.createTexture({format:f,label:"Maps",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT,size:{width:d,height:p,depthOrArrayLayers:g}}),this._needsUpdateBindGroups=!0),c?.source.forEach((_,v)=>{if(qt(_)){if(!(_.data instanceof Uint8Array)&&!(_.data instanceof Uint16Array))throw new Error("Material texture atlas GPU upload requires RGBA8 or RGBA16F data.");this._device.queue.writeTexture({texture:this._maps,origin:[0,0,v]},_.data,{bytesPerRow:_.width*h,rowsPerImage:_.height},{width:_.width,height:_.height,depthOrArrayLayers:1});return}this._device.queue.copyExternalImageToTexture({source:_,flipY:c.flipYArray[v]},{texture:this._maps,origin:[0,0,v]},[_.width,_.height])})}setLights(e){const t=e.filter(o=>o.type==="DirectionalLight"||o.type==="SphereLight"||o.type==="SpotLight"||o.type==="RectLight"||o.type==="DiskLight"||o.type==="CylinderLight");if(t.length>Xo)throw new RangeError(`At most ${Xo} analytic lights are supported.`);const a=Math.max(16,t.length*Vl*16);this._uniforms.analyticLights.size<a&&(this._uniforms.analyticLights.destroy(),this._uniforms.analyticLights=this._storageBuffer(a));const r=t.length,n=this._sceneEnvironment.update(e);this._rtUniform.views.environmentRotation.set(R0(e)),this._rtUniform.views.lightsCount[0]=r,this._setEnvMap(n);const s=this._rectLightTextures.update(t);this._analyticLights=t,s&&(this._needsUpdateMeshData=!0),this._needsUpdateAnalyticLightsBuffer=!0,this._needsUpdateLightSamplingData=!0}_updateViewProjInv(e,t){xi(t,e.getProjectionMatrix(this._targetAspect)),ar(t,e.transform,t)}setCamera(e){this._causticPerspective=e.projection==="perspective";const t=e.getProjectionMatrix(this._targetAspect);this._causticCameraScale=Math.abs(t[0]*t[5])/4,this._setCaustics(this._causticSettings);const a=this._viewProjInv;this._apertureRadius=is(e),this._focusDistance=e.focusDistance,xi(this._projectionInv,t),ar(a,e.transform,this._projectionInv),ls(this._cameraWorld,e.transform)}cameraChanged(e){const t=It();return this._updateViewProjInv(e,t),!j0(this._viewProjInv,t)||is(e)!==this._apertureRadius||e.focusDistance!==this._focusDistance}setSize(e,t,a=e/t){this._targetAspect=a,this._width=e,this._height=t;const r=this._rtUniform.views.outputSize;r[0]=e,r[1]=t;const n=this._outColorBuffer,s=e*t*4*4;if(n&&n.size===s&&this._captureReflections===!!this._outReflectedRadianceBuffer)return;this._needsUpdateBindGroups=!0;const o=[];for(let c of["Color","Normal","Albedo","ShadowCatcher"]){const u=this[`_out${c}Buffer`];u&&o.push(u),this[`_out${c}Buffer`]=this._device.createBuffer({label:"Ray Trace "+c,size:c==="ShadowCatcher"?e*t*Bg:s,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC})}const l=[this._outColorBuffer,this._outNormalBuffer,this._outAlbedoBuffer,this._outShadowCatcherBuffer];this._outReflectedRadianceBuffer&&o.push(this._outReflectedRadianceBuffer),this._outReflectedRadianceBuffer=this._captureReflections?this._device.createBuffer({label:"Reflected radiance accumulation",size:s,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC}):void 0,this._outReflectedRadianceBuffer&&l.push(this._outReflectedRadianceBuffer),this._targetOutputs.set(this._activeTarget,{buffers:l}),this._device.queue.onSubmittedWorkDone().catch(()=>{}).then(()=>o.forEach(c=>c.destroy()))}setJitter(e,t){const a=this._rtUniform.views.jitter;a[0]=e,a[1]=t,this._device.queue.writeBuffer(this._uniforms.cameraUniform,0,Dl(this._viewProjInv,this._cameraWorld,this._apertureRadius,this._focusDistance,this._projectionInv))}setSampleTiles(e,t,a,r){const n=this._rtUniform.views.scaleOffset;n[0]=e,n[1]=t,n[2]=a,n[3]=r}setSampleCount(e){this._rtUniform.views.sampleCount[0]=e}setTransmissiveOutputAlphaMin(e){this._rtUniform.views.transmissiveOutputAlphaMin[0]=e;const t=this._transmissiveAlphaMin!==e;return this._transmissiveAlphaMin=e,t}needsDenoiseAlpha(){return this._hasShadowCatcher||this._transmissiveAlphaMin<1&&this._hasTransmission}hasShadowCatcher(){return this._hasShadowCatcher}dispose(){this._disposed=!0,this._envDistribution?.dispose(),this._skyBaker?.dispose(),this._skyTasks.clear(),this._bindless?.dispose(),this._retiredBindless.forEach(a=>a.dispose()),this._retiredBindless.clear(),this._causticLight?.dispose(),this._photonMap?.dispose(),this._shaderCache.clear(),this._shaderCapabilities.clear(),new Set([...Array.from(this._targetOutputs.values()).flatMap(a=>a.buffers),this._mapInfoUniform,this._attrBuffers,this._materialsBuffer,this._bvhBuffer,this._instancesBuffer,this._offlineAdaptiveHistory?.varianceBuffer,...Object.values(this._uniforms)]).forEach(a=>a?.destroy()),new Set([this._maps,this._lightSamplingTexture,this._openPbrEnergyLut,this._envTex,this._envDistributionTex,this._backgroundTex,this._adaptiveSamplingTexture]).forEach(a=>a?.destroy());for(const a of this._queuedCompiles.splice(0))a.release();this._traceVariants.clear(),this._rayTracePipeline=void 0,this._rayTraceBindGroups=void 0}}function Zl(i,e){for(var t=0,a=1/e,r=i;r>0;)t=t+a*(r%e),r=Math.floor(r/e),a=a/e;return t}function pv(i){let e=21,t=1/0,a=-1,r=1,n=1,s,o,l,c,u=0,f=0,h=0,d=0,p=i?Sv(i):6e5;function g(){a=-1,h=0,d=0}function m(b,x){u=b,f=x,g(),_()}function _(){const x=u/f;s=Math.ceil(3e3/Math.max(Math.round(3e3/Math.sqrt(p*x)),1)),o=Math.ceil(s/x),s>u&&o>f?(l=1,c=1,r=1,n=Math.round(s/u)*Math.round(o/f)):(n=1,l=Math.ceil(u/s),c=Math.ceil(f/o),r=l*c),r>t&&(r=t,l=Math.ceil(Math.sqrt(r)),c=Math.ceil(r/l),r=l*c,s=Math.ceil(u/l),o=Math.ceil(f/c))}function v(){const b=h/d,x=e-b;p+=5e3*Math.sign(x)*Math.sqrt(Math.abs(x)),p=Math.max(p,8192)}function y(b){a>=0&&b!=null&&Number.isFinite(b)&&b>0&&(h+=b,d++),a++,a%r===0&&(d&&(v(),_()),h=0,d=0,a=0);const x=a===r-1,P=a%l,M=Math.floor(a/l)%c;return{xIndex:P,yIndex:M,columns:l,rows:c,x:P*s,y:M*o,tileWidth:s,tileHeight:o,isFirstTile:a===0,isLastTile:x,samplesPerFrame:n}}return{nextTile:y,reset:g,setSize:m,setMaxTiles(b){t=b},setDesiredMsPerTile(b){e=b},getDesiredMsPerTile(){return e}}}function mv(i,e,t,a,r,n,s,o){const l=[i,e],c=t>0?a/t:1,u=eo(c,.25,4),f=Math.sqrt(u),h=u/f;let d=Math.ceil(f*r[0]),p=Math.ceil(h*r[1]),g=1;d>l[0]*2&&(g*=Math.floor(d/l[0])),d=Math.min(d,l[0]),p>l[1]*2&&(g*=Math.floor(p/l[1])),p=Math.min(p,l[1]),d=Math.max(d,Math.min(i,Math.max(s,o[0]))),p=Math.max(p,Math.min(e,Math.max(s,o[1])));let m=Math.round(i/d),_=Math.round(e/p);d=Math.ceil(i/m),p=Math.ceil(e/_);let v=_*m;return v>n&&(v=n,m=Math.ceil(Math.sqrt(v)),_=Math.ceil(v/m),v=m*_,d=Math.ceil(i/m),p=Math.ceil(e/_)),{tileWidth:d,tileHeight:p,columns:m,rows:_,numTiles:v,samplesPerFrame:g}}const Jl=262144;function gv(i,e){const t=i>0&&e>0?i/e:1;return[Math.min(i,Math.max(1,Math.round(Math.sqrt(Jl*t)))),Math.min(e,Math.max(1,Math.round(Math.sqrt(Jl/t))))]}const vv=.2,In=350,_v=1.1,yv=.2;function bv(i,e,t,a,r,n,s){const o=a*i*e,l=Math.max(1,Math.floor(i/r)),c=Math.max(1,Math.floor(e/r)),u=t<In?Math.ceil(o/(In-t)):1,f=eo(u,1,l*c);let h,d;const p=(v,y)=>!y||v.count<y.count||v.count===y.count&&Math.abs(v.columns-v.rows)<Math.abs(y.columns-y.rows);for(let v=1;v<=Math.min(l,f);v++){const y=Math.ceil(f/v);if(y>c)continue;const b=v*y,x={columns:v,rows:y,count:b};p(x,h)&&(h=x);const P=t+o/b,M=b*t/(b*t+o);P<=In&&M<=vv&&p(x,d)&&(d=x)}let{columns:g,rows:m,count:_}=d??h;return _>n&&(_=n,g=Math.ceil(Math.sqrt(_)),m=Math.ceil(_/g),_=g*m),{columns:g,rows:m,numTiles:_,tileWidth:Math.ceil(i/g),tileHeight:Math.ceil(e/m),samplesPerFrame:s}}function xv(i=1){let e=1,t=-1,a=-1,r=0,n=-1,s=0,o=0,l=[64,64],c=0,u=0,f=0,h=0,d=0,p=1,g=0,m=0,_=1/0,v,y=[0,0],b,x;function P(){v=void 0,y=[0,0],b=void 0,x=void 0}function M(){t++;const w=o>0?s/o:a;if(t%e===0&&(t=0),t===0&&r!==n){n=r;const B=o>0;let U;if(B&&v){const z=v.grid.numTiles/e;w>f*1.1&&w>v.time*(1-(1-z)*.5)&&(U=v,y=[U.grid.tileWidth,U.grid.tileHeight]),v=void 0}let D=U?.grid??mv(c,u,w,f,a>=0?l:gv(c,u),_,i,y);if(B&&g>0&&m>0&&!x){const z={area:c*u/e,time:w};if(b&&Math.abs(z.area-b.area)>=yv*Math.max(z.area,b.area)){const R=(z.time-b.time)/(z.area-b.area),k=z.time-R*z.area;Number.isFinite(R)&&R>0&&Number.isFinite(k)&&k>=f*_v&&(x=bv(c,u,k,R,i,_,D.samplesPerFrame))}b=z}x&&(D={...x,samplesPerFrame:D.samplesPerFrame},v=void 0),!x&&!U&&B&&D.numTiles>e&&(v={grid:{tileWidth:h,tileHeight:d,columns:g,rows:m,numTiles:e,samplesPerFrame:p},time:w}),s=0,o=0,h=D.tileWidth,d=D.tileHeight,g=D.columns,m=D.rows,e=D.numTiles,p=D.samplesPerFrame}const S=t%g,T=Math.floor(t/g)%m,C=t===e-1;return l=[h,d],{xIndex:S,yIndex:T,columns:g,rows:m,x:S*h,y:T*d,tileWidth:h,tileHeight:d,isFirstTile:t===0,isLastTile:C,samplesPerFrame:p}}return{nextTile:M,reset(){t=-1},setSize(w,S){(c!==w||u!==S)&&(r++,P(),a=-1,s=0,o=0),c=w,u=S},setMaxTiles(w){_!==w&&(r++,P()),_=w},setDesiredMsPerTile(w){f!==w&&(r++,P()),f=w},needsUpdatePredicting(){P(),r++,a=-1,s=0,o=0},setLastTraceTime(w,S=g,T=m){S!==g||T!==m||!Number.isFinite(w)||w<=0||(r++,a=w,o++,s+=w)},getLastTraceTime(){return a},getDesiredMsPerTile(){return f}}}function Sv(i){return i.getParameter(i.MAX_RENDERBUFFER_SIZE)<=8192?2e5:1e6}function Ql(i=!1,e=!0,t=!1){return`
${wu}
@group(0)@binding(0)var<storage,read>colorBuffer:array<vec4f>;
@group(0)@binding(1)var<storage,read>normalBuffer:array<vec4f>;
@group(0)@binding(2)var<storage,read>albedoBuffer:array<vec4f>;
${Xs}
@group(0)@binding(3)var<storage,read>shadowCatcherBuffer:array<ShadowCatcherAccumulation>;

${t?`@group(0)@binding(4)var<storage,read>causticBuffer:array<vec4f>;
`:""}@group(1)@binding(0)var<uniform>sampleCount:f32;
@group(1)@binding(1)var<uniform>sampleTileGrid:vec2u;

override outputWidth:f32;
override outputHeight:f32;

struct tw{
${i?`@location(0)foreground:vec4f,
@location(1)catcherBackground:vec4f`:`@location(0)color:vec4f,
@location(1)normal:vec4f,
@location(2)albedo:vec4f${e?`,
  @location(3) shadowCatcher: vec4f`:""}`}
}
@fragment
fn main(@builtin(position)coord:vec4f)->tw{
let size=vec2u(u32(outputWidth),u32(outputHeight));
let pixel=vec2u(u32(coord.x),size.y-u32(coord.y)-1u);
var idx=pixel.x+pixel.y*size.x;

if(sampleCount<1.0&&normalBuffer[idx].a<=0.0){
let grid=max(sampleTileGrid,vec2u(1u));
let nearest=min(
((pixel+grid/2u)/grid)*grid,
((size-vec2u(1u))/grid)*grid
);
let zf=nearest.x+nearest.y*size.x;
if(normalBuffer[zf].a>0.0){
idx=zf;
}
}
var output:tw;
if(normalBuffer[idx].a<=0.0){
${i?`output.foreground=vec4f(0.0);
output.catcherBackground=vec4f(0.0);`:`output.color=vec4f(0.0);
output.normal=vec4f(0.0);
output.albedo=vec4f(0.0);
${e?"output.shadowCatcher = vec4f(0.0);":""}`}
return output;
}
let color=colorBuffer[idx];
let normal=normalBuffer[idx];
let albedo=albedoBuffer[idx];
let hit=albedo.a;

let total=max(normal.a,1.0);
${i?`
let shadow=shadowCatcherBuffer[idx];
let kD=max(hit-shadow.mask.b,0.0);

output.foreground=vec4f(
(color.rgb-shadow.background.rgb)
/select(total,kD,kD>0.0),
clamp((color.a-shadow.mask.g)/total,0.0,1.0)
);
output.catcherBackground=shadow.background/total;
`:`output.color=vec4f(

vec3f(gj(color.r,normal.a,hit,1.0,true),
gj(color.g,normal.a,hit,1.0,true),
gj(color.b,normal.a,hit,1.0,true)),
gj(color.a,normal.a,hit,1.0,false)
);

output.normal=vec4f(0.0);

if(dot(normal.rgb,normal.rgb)>0.1){
output.normal=vec4f(normal.rgb/total*0.5+0.5,1.0);
}
output.albedo=vec4f(albedo.rgb/total,clamp(hit/total,0.0,1.0));
${e?`let shadow=shadowCatcherBuffer[idx];

output.shadowCatcher=vec4f(shadow.mask.rgb/total,
shadow.mask.r/total*select(0.0,shadow.moments.z/shadow.moments.w,shadow.moments.w>0.0));`:""}
`}
${t?`  let causticColor=causticBuffer[idx].rgb/max(causticBuffer[idx].a,1.0);
${i?"output.foreground = vec4f(output.foreground.rgb+causticColor,output.foreground.a);":"output.color = vec4f(output.color.rgb+causticColor,output.color.a);"}
`:""}  return output;
}
`}class Mv{zeroTexture;_device;_pipeline;_layersPipeline;_foregroundTexture;_catcherBackgroundTexture;_colorTexture;_normalTexture;_albedoTexture;_shadowCatcherTexture;_uniformBindGroup;_uniformsBuffers;_width=1;_height=1;_hasCatcher=!1;_hasCaustics=!1;_hasWideHdr=!1;_maskPipeline;_wideColor;_wideForeground;_causticPipeline;_needsUpdatePipeline=!0;constructor(e,t){this.zeroTexture=t,this._device=e,this._uniformsBuffers={sampleCount:e.createBuffer({size:4,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),sampleTileGrid:e.createBuffer({size:8,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})}}_retainedOutputs=new Set;retainOutput(e){["color","normal","albedo","shadowCatcher","foreground","catcherBackground"].some(a=>this.getOutput(a)===e)&&this._retainedOutputs.add(e)}releaseOutput(e){if(!this._retainedOutputs.delete(e))return;["color","normal","albedo","shadowCatcher","foreground","catcherBackground"].some(a=>this.getOutput(a)===e)||this._device.queue.onSubmittedWorkDone().catch(()=>{}).then(()=>e.destroy())}getOutput(e){return this._hasCaustics&&e==="color"&&this._wideColor?this._wideColor:this._hasCaustics&&e==="foreground"&&this._wideForeground?this._wideForeground:this[`_${e}Texture`]??this.zeroTexture}_createTextures(){const{_device:e,_width:t,_height:a}=this,r={size:{width:t,height:a,depthOrArrayLayers:1},format:"rgba8unorm",usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_SRC};this._destroyTextures(),this._colorTexture=e.createTexture({...r,label:"Ray Trace Color",format:this._hasWideHdr?"rgba32float":"rgba16float",usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_SRC}),this._normalTexture=e.createTexture({...r,label:"Ray Trace Normal",usage:r.usage|GPUTextureUsage.COPY_SRC}),this._albedoTexture=e.createTexture({...r,label:"Ray Trace Albedo",format:"rgba16float"}),this._wideColor=this._wideForeground=void 0,this._hasCaustics&&(this._wideColor=e.createTexture({...r,label:"Caustic HDR color",format:"rgba32float"}),this._hasCatcher&&(this._wideForeground=e.createTexture({...r,label:"Caustic HDR foreground",format:"rgba32float"}))),this._hasCatcher?(this._foregroundTexture=e.createTexture({...r,label:"Ray Trace Foreground",format:this._hasWideHdr?"rgba32float":"rgba16float"}),this._catcherBackgroundTexture=e.createTexture({...r,label:"Ray Trace Catcher Background",format:"rgba16float"}),this._shadowCatcherTexture=e.createTexture({...r,label:"Ray Trace Shadow Catcher",format:"rgba16float"})):this._foregroundTexture=this._catcherBackgroundTexture=this._shadowCatcherTexture=void 0}_updateBindGroups(){const e=this._device;this._uniformBindGroup=e.createBindGroup({layout:this._pipeline.getBindGroupLayout(1),entries:[{binding:0,resource:{buffer:this._uniformsBuffers.sampleCount}},{binding:1,resource:{buffer:this._uniformsBuffers.sampleTileGrid}}]})}_updatePipeline(){if(!this._needsUpdatePipeline)return;this._needsUpdatePipeline=!1;const e=this._device;this._pipeline=Bt(e).createRenderPipeline({label:"rayTraceOutput",layout:"auto",vertex:{module:Bt(e).createShaderModule({code:ua}),entryPoint:"main"},fragment:{module:Bt(e).createShaderModule({code:Ql(!1,this._hasCatcher&&!this._hasWideHdr,!1)}),entryPoint:"main",targets:[{format:this._hasWideHdr?"rgba32float":"rgba16float"},{format:"rgba8unorm"},{format:"rgba16float"},...this._hasCatcher&&!this._hasWideHdr?[{format:"rgba16float"}]:[]],constants:{outputWidth:this._width,outputHeight:this._height}}}),this._hasCatcher&&(this._layersPipeline=Bt(e).createRenderPipeline({label:"rayTraceLayers",layout:"auto",vertex:{module:Bt(e).createShaderModule({code:ua}),entryPoint:"main"},fragment:{module:Bt(e).createShaderModule({code:Ql(!0,!0,!1)}),entryPoint:"main",targets:[{format:this._hasWideHdr?"rgba32float":"rgba16float"},{format:"rgba16float"}],constants:{outputWidth:this._width,outputHeight:this._height}}})),this._updateBindGroups()}setSize(e,t){(this._width!==e||this._height!==t||!this._colorTexture)&&(this._width=e,this._height=t,this._maskPipeline=void 0,this._createTextures(),this._needsUpdatePipeline=!0)}setSampleCount(e){this._device.queue.writeBuffer(this._uniformsBuffers.sampleCount,0,new Float32Array([e]))}setSampleTileGrid(e,t){this._device.queue.writeBuffer(this._uniformsBuffers.sampleTileGrid,0,new Uint32Array([e,t]))}createPass(e,t,a=!1){this._hasWideHdr!==!!t.wideHdr&&(this._hasWideHdr=!!t.wideHdr,this._createTextures(),this._needsUpdatePipeline=!0),this._hasCaustics!==!!t.caustic&&(this._hasCaustics=!!t.caustic,this._createTextures(),this._needsUpdatePipeline=!0),this._hasCatcher!==a&&(this._hasCatcher=a,this._createTextures(),this._needsUpdatePipeline=!0),this._updatePipeline(),this._createOutputPass(e,t,!1),a&&this._createOutputPass(e,t,!0),this._hasWideHdr&&a&&this._resolveMask(e,t),t.caustic&&(this._addCaustics(e,this._colorTexture,this._wideColor,t.caustic),a&&this._addCaustics(e,this._foregroundTexture,this._wideForeground,t.caustic))}_createOutputPass(e,t,a){const r=a?this._layersPipeline:this._pipeline,n=a?[this._foregroundTexture,this._catcherBackgroundTexture]:[this._colorTexture,this._normalTexture,this._albedoTexture,...this._hasCatcher&&!this._hasWideHdr?[this._shadowCatcherTexture]:[]],s=e.beginRenderPass({colorAttachments:n.map(o=>({view:o.createView(),loadValue:{r:0,g:0,b:0,a:0},storeOp:"store",loadOp:"clear"}))});s.setPipeline(r),s.setBindGroup(0,this._device.createBindGroup({label:"rayTraceOutput",layout:r.getBindGroupLayout(0),entries:[t.color,t.normal,t.albedo,t.shadowCatcher].map((o,l)=>({binding:l,resource:{buffer:o,...l===3?{offset:t.shadowCatcherOffset??0}:{}}})).filter(o=>o.binding<3||this._hasCatcher&&!this._hasWideHdr||a).concat([])})),s.setBindGroup(1,a?this._device.createBindGroup({layout:r.getBindGroupLayout(1),entries:Object.values(this._uniformsBuffers).map((o,l)=>({binding:l,resource:{buffer:o}}))}):this._uniformBindGroup),s.draw(6,1,0,0),s.end()}_resolveMask(e,t){const a=this._device;this._maskPipeline??=a.createRenderPipeline({label:"Wide HDR catcher mask",layout:"auto",vertex:{module:a.createShaderModule({code:ua}),entryPoint:"main"},fragment:{module:a.createShaderModule({code:Av}),entryPoint:"main",constants:{IMAGE_WIDTH:this._width,IMAGE_HEIGHT:this._height},targets:[{format:"rgba16float"}]}});const r=e.beginRenderPass({label:"Wide HDR catcher mask",colorAttachments:[{view:this._shadowCatcherTexture.createView(),loadOp:"clear",storeOp:"store"}]});r.setPipeline(this._maskPipeline),r.setBindGroup(0,a.createBindGroup({layout:this._maskPipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:t.normal}},{binding:1,resource:{buffer:t.shadowCatcher}},{binding:2,resource:{buffer:this._uniformsBuffers.sampleTileGrid}},{binding:3,resource:{buffer:this._uniformsBuffers.sampleCount}}]})),r.draw(6),r.end()}_addCaustics(e,t,a,r){const n=this._device;this._causticPipeline??=n.createRenderPipeline({label:"Caustic HDR resolve",layout:"auto",vertex:{module:n.createShaderModule({code:ua}),entryPoint:"main"},fragment:{module:n.createShaderModule({code:wv}),entryPoint:"main",targets:[{format:"rgba32float"}]}});const s=e.beginRenderPass({label:"Caustic HDR resolve",colorAttachments:[{view:a.createView(),loadOp:"clear",storeOp:"store"}]});s.setPipeline(this._causticPipeline),s.setBindGroup(0,n.createBindGroup({layout:this._causticPipeline.getBindGroupLayout(0),entries:[{binding:0,resource:t.createView()},{binding:1,resource:{buffer:r}}]})),s.draw(6),s.end()}_destroyTextures(){if(!this._colorTexture)return;const e=[this._wideColor,this._wideForeground,this._colorTexture,this._normalTexture,this._albedoTexture,this._shadowCatcherTexture,this._foregroundTexture,this._catcherBackgroundTexture].filter(t=>!!t&&!this._retainedOutputs.has(t));this._device.queue.onSubmittedWorkDone().catch(()=>{}).then(()=>e.forEach(t=>t.destroy()))}getMemoryBytes(){const e=["color","normal","albedo","shadowCatcher","foreground","catcherBackground"];return Object.values(this._uniformsBuffers).reduce((t,a)=>t+a.size,0)+Array.from(new Set([...e.map(t=>this[`_${t}Texture`]),...this._retainedOutputs])).reduce((t,a)=>t+Xi(a),0)}dispose(){const e=Array.from(this._retainedOutputs);this._device.queue.onSubmittedWorkDone().catch(()=>{}).then(()=>e.forEach(t=>t.destroy())),this._destroyTextures(),this._retainedOutputs.clear(),Object.keys(this._uniformsBuffers).forEach(t=>{this._uniformsBuffers[t].destroy()})}}const wv=`
@group(0)@binding(0)var base:texture_2d<f32>;
@group(0)@binding(1)var<storage,read>caustics:array<vec4f>;
@fragment fn main(@builtin(position)position:vec4f)->@location(0)vec4f{
let pixel=vec2u(position.xy);let size=textureDimensions(base);
let c=textureLoad(base,vec2i(pixel),0);let photon=caustics[pixel.x+(size.y-pixel.y-1u)*size.x];
return vec4f(c.rgb+photon.rgb/max(photon.a,1.0),c.a);
}
`,Av=`
${Xs}
override IMAGE_WIDTH:u32;override IMAGE_HEIGHT:u32;
@group(0)@binding(0)var<storage,read>normal:array<vec4f>;
@group(0)@binding(1)var<storage,read>shadow:array<ShadowCatcherAccumulation>;
@group(0)@binding(2)var<uniform>grid:vec2u;
@group(0)@binding(3)var<uniform>samples:f32;
@fragment fn main(@builtin(position)position:vec4f)->@location(0)vec4f{

let size=vec2u(IMAGE_WIDTH,IMAGE_HEIGHT);
let pixel=vec2u(u32(position.x),size.y-u32(position.y)-1u);var index=pixel.x+pixel.y*size.x;
if(samples<1.0&&normal[index].a<=0.0){
let tile=max(grid,vec2u(1u));let nearest=min(((pixel+tile/2u)/tile)*tile,((size-vec2u(1u))/tile)*tile);
let candidate=nearest.x+nearest.y*size.x;if(normal[candidate].a>0.0){index=candidate;}
}
if(normal[index].a<=0.0){return vec4f(0.0);}
let s=shadow[index];let total=max(normal[index].a,1.0);
return vec4f(s.mask.rgb/total,s.mask.r/total*select(0.0,s.moments.z/s.moments.w,s.moments.w>0.0));
}
`,Ev=`
fn median(a:vec4f,b:vec4f,c:vec4f)->vec4f{
return a+b+c-min(min(a,b),c)-max(max(a,b),c);
}
`,Pv=`
let d=vec3i(1,1,0);

var texel=load_colorTex(uv,0);
let s1=load_colorTex(uv-d.xz,0);
let s2=load_colorTex(uv+d.xz,0);
let s3=load_colorTex(uv-d.zy,0);
let s4=load_colorTex(uv+d.zy,0);
texel=median(median(texel,s1,s2),s3,s4);

let lum=dot(texel.rgb,vec3f(0.2125,0.7154,0.0721));
var color:vec4f;
if(lum>threshold&&texel.a>0.0){
color=vec4f(texel.rgb*scale,texel.a);
}else{

color=vec4f(vec3(0.0),texel.a);
}
output.color=color;
`,Tv=`
fn EF(c:vec3f)->f32{
return max(max(c.r,c.g),c.b);
}
`,Cv=`
let size=vec2f(colorTexRegion());
let d=vec4f(-1.0,-1.0,1.0,1.0)/size.xyxy;

output.color=sample_colorTex_linearSampler(uv2+d.xy)*0.25
+sample_colorTex_linearSampler(uv2+d.zy)*0.25
+sample_colorTex_linearSampler(uv2+d.xw)*0.25
+sample_colorTex_linearSampler(uv2+d.zw)*0.25;
`,Rv=`
const EN=array<f32,9>(0.07,0.09,0.12,0.14,0.16,0.14,0.12,0.09,0.07);
`,Iv=`
let En=vec2f(colorTexRegion());
let off=direction/En*size;

var sum=vec4f(0.0);
var zZ=0.0;
for(var i=0;i<9;i++){
let w=EN[i];
sum+=sample_colorTex_linearSampler(uv2+off*f32(i-4))*w;
zZ+=w;
}
output.color=sum/max(zZ,0.01);
`,Bv=`
let EG=sample_colorTex1_linearSampler(uv2);
let EH=sample_colorTex2_linearSampler(uv2);
output.color=mix(EG,EH,weight);
`,mf=6;function Lv(i){return Math.max(Math.min(i*2,1),.2)}function Ov(i){return 1-Math.max(Math.min(i**.3*.8,.8),0)}function Dv(i){const t=1+i,a=t+i,r=a+i,n=r+i-1,s=[[0,n,n,0,0,0]];for(let o=0;o<i;o++){const l=o===0?0:1+o-1;s.push([1,l,l,1+o,0,0])}for(let o=i-1;o>=0;o--)s.push([2,1+o,1+o,t+o,1,0]),s.push([2,t+o,t+o,a+o,0,1]);for(let o=i-2;o>=0;o--)s.push([3,o===i-2?a+i-1:r+o+1,a+o,r+o,0,0]);return s}const Uv=Dv(mf),ec=mf-1,ao={magFilter:"linear",minFilter:"linear"};function zv(i){return new Rt("bright",i,{inputs:["colorTex"],outputs:["color"],uniforms:[{label:"threshold",type:"f32",data:1},{label:"scale",type:"f32",data:1}],fsDefine:Ev,fsMain:Pv})}function kv(i){return new Rt("downsample",i,{inputs:["colorTex"],outputs:["color"],uniforms:[],samplers:{linearSampler:i.createSampler(ao)},fsDefine:Tv,fsMain:Cv})}function tc(i){return new Rt("gaussian",i,{inputs:["colorTex"],outputs:["color"],uniforms:[{label:"direction",type:"vec2f",data:[1,0]},{label:"size",type:"f32",data:1}],samplers:{linearSampler:i.createSampler(ao)},fsDefine:Rv,fsMain:Iv})}function Nv(i){return new Rt("blend",i,{inputs:["colorTex1","colorTex2"],outputs:["color"],uniforms:[{label:"weight",type:"f32",data:.3}],samplers:{linearSampler:i.createSampler(ao)},fsMain:Bv})}class Fv{_brightPass;_downsamplePasses=[];_blurHPasses=[];_blurVPasses=[];_blendPasses=[];constructor(e){this._brightPass=zv(e);const t={color:{format:"rgba16float"}};this._brightPass.setOutputParams(t);for(let a=0;a<=ec;a++){const r=kv(e),n=tc(e),s=tc(e);if(r.setOutputParams(t),n.setOutputParams(t),s.setOutputParams(t),n.setUniform("direction",[1,0]),s.setUniform("direction",[0,1]),this._downsamplePasses.push(r),this._blurHPasses.push(n),this._blurVPasses.push(s),a>0){const o=Nv(e);o.setOutputParams(t),this._blendPasses.push(o)}}}reserveCapacity(){[this._brightPass,...this._downsamplePasses,...this._blurHPasses,...this._blurVPasses,...this._blendPasses].forEach(e=>e.reserveCapacity())}setSize(e,t){this._brightPass.setSize(e,t);for(let a=0;a<=ec;a++)this._downsamplePasses[a].setSize(e>>a+1,t>>a+1),this._blurHPasses[a].setSize(e>>a+1,t>>a+1),this._blurVPasses[a].setSize(e>>a,t>>a),a>0&&this._blendPasses[a-1].setSize(e>>a-1,t>>a-1)}setBrightThreshold(e){this._brightPass.setUniform("threshold",e)}setRadius(e){this._blendPasses.forEach(t=>{t.setUniform("weight",Ov(e))}),[...this._blurHPasses,...this._blurVPasses].forEach(t=>{t.setUniform("size",Lv(e))})}createPass(e,t){const a=[this._brightPass,...this._downsamplePasses,...this._blurHPasses,...this._blurVPasses,...this._blendPasses],r=n=>n===a.length?t:a[n].getOutput("color");for(const[,n,s,o]of Uv)a[o].createPass(e,{colorTex:r(n),colorTex1:r(n),colorTex2:r(s)});return this._blendPasses[0].getOutput("color")}getMemoryBytes(){return[this._brightPass,...this._downsamplePasses,...this._blurHPasses,...this._blurVPasses,...this._blendPasses].reduce((e,t)=>e+t.getMemoryBytes(),0)}dispose(){this._brightPass.dispose(),[...this._downsamplePasses,...this._blurHPasses,...this._blurVPasses,...this._blendPasses].forEach(e=>e.dispose())}getOutput(){return this._blendPasses[0].getOutput("color")}}const $v=`
@group(0)@binding(0)var inputTexture:texture_2d<f32>;
@group(0)@binding(1)var<storage,read_write>peakBits:atomic<u32>;

@compute@workgroup_size(16,16)
fn main(@builtin(global_invocation_id)id:vec3u){
let size=textureDimensions(inputTexture);
if(id.x>=size.x||id.y>=size.y){return;}
let color=max(textureLoad(inputTexture,vec2i(id.xy),0).rgb,vec3f(0.0));
let peak=max(color.r,max(color.g,color.b));
if(peak<65504.0){
atomicMax(&peakBits,bitcast<u32>(peak));
}
}
`;class Gv{device;peakBuffer;readbackBuffer;pipeline;pending=!1;disposed=!1;lastSubmissionTime=-1/0;peakDisplayValue=0;constructor(e){this.device=e,this.peakBuffer=e.createBuffer({label:"HDR display peak",size:Uint32Array.BYTES_PER_ELEMENT,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST}),this.readbackBuffer=e.createBuffer({label:"HDR display peak readback",size:Uint32Array.BYTES_PER_ELEMENT,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}),this.pipeline=e.createComputePipeline({label:"HDR display peak",layout:"auto",compute:{module:e.createShaderModule({label:"HDR display peak",code:$v}),entryPoint:"main"}})}encode(e,t,a,r,n=performance.now()){if(this.pending||n-this.lastSubmissionTime<500)return!1;this.pending=!0,this.lastSubmissionTime=n,e.clearBuffer(this.peakBuffer);const s=this.device.createBindGroup({label:"HDR display peak",layout:this.pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:t.createView()},{binding:1,resource:{buffer:this.peakBuffer}}]}),o=e.beginComputePass({label:"HDR display peak"});return o.setPipeline(this.pipeline),o.setBindGroup(0,s),o.dispatchWorkgroups(Math.ceil(a/16),Math.ceil(r/16)),o.end(),e.copyBufferToBuffer(this.peakBuffer,0,this.readbackBuffer,0,Uint32Array.BYTES_PER_ELEMENT),!0}async resolve(){if(!(!this.pending||this.disposed))try{await this.readbackBuffer.mapAsync(GPUMapMode.READ);const e=this.readbackBuffer.getMappedRange(),t=new Uint32Array(e)[0],a=new ArrayBuffer(Float32Array.BYTES_PER_ELEMENT);new Uint32Array(a)[0]=t,this.peakDisplayValue=new Float32Array(a)[0],this.readbackBuffer.unmap()}catch{this.readbackBuffer.mapState==="mapped"&&this.readbackBuffer.unmap()}finally{this.pending=!1}}getPeakDisplayValue(){return this.peakDisplayValue}reset(){this.peakDisplayValue=0,this.lastSubmissionTime=-1/0}getMemoryBytes(){return this.peakBuffer.size+this.readbackBuffer.size}dispose(){this.disposed=!0,this.device.queue.onSubmittedWorkDone().catch(()=>{}).then(()=>{this.peakBuffer.destroy(),this.readbackBuffer.destroy()})}}function Wv(i){try{const e=i.createQuerySet({type:"timestamp",count:16}),t=i.createBuffer({size:e.count*8,usage:GPUBufferUsage.QUERY_RESOLVE|GPUBufferUsage.COPY_SRC}),a=i.createBuffer({size:t.size,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});return{querySet:e,resolveBuffer:t,resultBuffer:a}}catch(e){console.error(e);return}}function jv(i,e,t,a,r,n,s){let o=()=>{},l=!1,c=1/0,u=!1,f=!1,h,d=0,p=!1,g=0;const m=new dm(e);let _,v=0,y=32,b,x=0,P=0,M=0,w,S,T=Promise.resolve(),C=!0,B=0,U=!1,D=!0,z=!1,R=0,k=0,A=0,L=0;const F={};let G,Z=!1,q=0,X=!1,me=[0,0,0,0],be=[0,0,0,0],J,Ee=!1;const ce=new pm(e);let K=!1,We=21,ke=0,oe=0,ge=1,et=.6,W=1,fe=0,Pe=1,te=1,je=0,it=0,Oe=0,xe=!1,he=!1,Q="final",at=gd,Ke=Me(),ct=1,_t=performance.now(),we=0,ue,He,Ae=!1,Ze=!1,yt,Ki,Re=0,ti=!1,bt;function pt(){yt?.abort(),yt=void 0,Re++;const E=bt;if(bt=void 0,E)try{E.abort()}finally{E.finish()}}function hi(E,O){return E!==Re?Promise.resolve():new Promise((N,$)=>{let H=!1,j;const Y=()=>{H||(H=!0,bt===j&&(bt=void 0),N())},ne=ie=>{H||(H=!0,bt===j&&(bt=void 0),$(ie))};try{const ie=O(Y,ne);if(j={abort:ie,finish:Y},H)return;if(E!==Re){ie(),Y();return}bt=j}catch(ie){bt===j&&(bt=void 0),H=!0,$(ie)}})}const xf=a.context,La=e.features.has("timestamp-query")?r.get("trace timing",()=>{const E=Wv(e);return{query:E,getMemoryBytes:()=>E?E.resolveBuffer.size+E.resultBuffer.size:0,dispose(){E?.querySet.destroy(),E?.resolveBuffer.destroy(),E?.resultBuffer.destroy()}}}).query:void 0,ro=La?r.get("graph verification timing",()=>{const E=[],O=[];return{acquire(){if(!E.length&&O.length<8){const N=e.createBuffer({size:16,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});O.push(N),E.push(N)}return E.pop()},release(N){E.push(N)},getMemoryBytes:()=>O.length*16,dispose(){for(const N of O)N.destroy()}}}):void 0,xt=pv(),ut=La?xv(ba):void 0;xt.setDesiredMsPerTile(We),ut?.setDesiredMsPerTile(We);function Zi(){x++,ut?.needsUpdatePredicting(),w=void 0,P=0,M=0,D=d===0,z=!1}const Sf=r.get("empty texture",()=>{const E=e.createTexture({label:"Shared empty image",size:{width:1,height:1},format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING});return{texture:E,getMemoryBytes:()=>4,dispose:()=>E.destroy()}}).texture,Dt=new Mv(e,Sf),Te=E=>Dt.getOutput(E);let Ut;const Oa=r.get("rawOutputPass",()=>new Rt("raw output",e,{textureWillBeRead:!0,inputs:["colorTex","coverageTex"],outputs:["color"],uniforms:[{label:"flatBackgroundColor",type:"vec4f",data:[0,0,0,0]}],fsDefine:wu,fsMain:`
var color=load_colorTex(uv,0);
let coverage=clamp(load_coverageTex(uv,0).a,0.0,1.0);
color=vec4f(
le(color.r,coverage,flatBackgroundColor.a>0.5,true),
le(color.g,coverage,flatBackgroundColor.a>0.5,true),
le(color.b,coverage,flatBackgroundColor.a>0.5,true),color.a);
output.color=color;
`})),zt=r.get("readbackPass",()=>new Rt("output readback",e,{textureWillBeRead:!0,inputs:["inputTex"],outputs:["color"],fsMain:"output.color = load_inputTex(uv, 0);"}));zt.setOutputParams({color:{format:"rgba32float"}});let Fr;const de=r.get("composePass",()=>new Rt("compose",e,{textureWillBeRead:!0,fsMain:Vp+Xp,fsDefine:jp,uniforms:[{label:"exposure",type:"f32",data:W},{label:"toneMappingParams",type:"vec2f",data:[fe,Oe]},{label:"hdrOutputEnabled",type:"f32",data:0},{label:"colorGradingParams",type:"vec4f",data:[Pe,te,je,it]},{label:"flatBackgroundColor",type:"vec4f",data:[0,0,0,0]},{label:"shadowCatcherColor",type:"vec3f",data:Ke},{label:"shadowCatcherAlpha",type:"f32",data:ct},{label:"shadowCatcherEnabled",type:"f32",data:0},{label:"bloomIntensity",type:"f32",data:.25}],outputs:["color","denoiseColor","denoiseAlbedo"],inputs:["colorTex","foregroundTex","catcherBackgroundTex","flatBackgroundMaskTex","shadowCatcherTex","bloomTex"]}));let di="rgba8unorm";de.setOutputParams({color:{format:di},denoiseColor:{format:"rgba32float"},denoiseAlbedo:{format:"rgba8unorm"}});const Et=r.get("compositeDenoiseDisplayPass",()=>new Rt("OIDN composed display",e,{textureWillBeRead:!0,fsMain:Zp,fsDefine:Mu,uniforms:[{label:"denoisedAlpha",type:"f32",data:0}],outputs:["color"],inputs:["colorTex","composedTex"]}));Et.setOutputParams({color:{format:"rgba8unorm"}});const no=[{label:"imageSize",type:"vec2i",data:new Int32Array([1,1])}],{albedoEncode:$r,albedoDecode:Da,normalSanitize:Gr}=Tu(r,e),Ji=r.get("outputPass",()=>new Rt("output",e,{fsMain:`
let Ed=min(
vec2i(uv2*vec2f(colorTexRegion())),
vec2i(colorTexRegion())-vec2i(1)
);
var color=load_colorTex(Ed,0);
color=vec4(color.rgb*color.a,color.a);
output.color=color;
`,outputs:["color"],inputs:["colorTex"]}));Ji.setOutputParams({color:{format:"rgba8unorm"}});function Mf(E,O){Ji.setRenderToScreen(xf.getCurrentTexture(),a.format),Ji.createPass(E,{colorTex:O})}function wf(E,O){const N=v+g,$=Zl(N,2)-.5,H=Zl(N,3)-.5;t.setJitter($/E,H/O)}function so(E,O){const N=e.createCommandEncoder();t.setSampleCount(v+g),t.setSampleSequenceOffset(g),wf(R,k);const $=La,H=$?.resultBuffer.mapState==="unmapped",j=t.graphs?.verifying?t.graphs.activeShaderKey:"",Y=j&&$?ro?.acquire():void 0,ne=t.createPass(N,E,O,$?{querySet:$.querySet}:void 0);if(h=t.getOutputBuffer(),$&&(N.resolveQuerySet($.querySet,0,$.querySet.count,$.resolveBuffer,0),H&&N.copyBufferToBuffer($.resolveBuffer,0,$.resultBuffer,0,$.resultBuffer.size),Y&&N.copyBufferToBuffer($.resolveBuffer,0,Y,0,16)),e.queue.submit([N.finish()]),Y){const Fe=x,De=O[0]*O[1];Y.mapAsync(GPUMapMode.READ).then(()=>{const ve=new BigInt64Array(Y.getMappedRange(),0,2),le=Number(ve[1]-ve[0])/1e6;Y.unmap(),!U&&le>0&&t.graphs?.recordGpuSample(j,Fe,le*De)}).catch(()=>{Y.mapState==="mapped"&&Y.unmap()}).finally(()=>ro.release(Y))}const ie=ut,_e=x;if($&&H&&ie){const Fe=O[0]*O[1];T=$.resultBuffer.mapAsync(GPUMapMode.READ).then(()=>{const De=$.resultBuffer.getMappedRange(),ve=new BigInt64Array(De,0,16),le=ne&1?Math.max(Number(ve[3]-ve[2]+ve[5]-ve[4])/1e6,0):0,$e=ne&2?Math.max(Number(ve[7]-ve[6]+ve[9]-ve[8]+ve[11]-ve[10]+ve[13]-ve[12]+ve[15]-ve[14])/1e6,0):0,Ie=Math.max(Number(ve[1]-ve[0])/1e6,0);if(!U&&_e===x&&!C){ne&1&&(P=le),ne&2&&(M=$e);const Je=Math.max(Ie+(P+M)/Fe,.1);w={causticTimeMs:P,photonMappingTimeMs:M,photonStagesMs:ne&2?[6,8,10,12,14].map(Mt=>Math.max(Number(ve[Mt+1]-ve[Mt])/1e6,0)):void 0,pathTracingTimeMs:Ie,tileTimeMs:Je,tileTimePerSampleMs:Je,estimatedFullFrameTimeMs:Je*Fe,tileCount:Fe},ie.setLastTraceTime(Je,O[0],O[1])}$.resultBuffer.unmap()}).catch(()=>{$.resultBuffer.mapState==="mapped"&&$.resultBuffer.unmap()})}}function Wr(){K=!1}function jr(){Ae&&(pt(),K=!1)}function Af(E,O,N){if(!O)return;const $=r.get("denoised conversion",()=>new _m(e));return N=$.get(R,k),$.setRegion(R,k),E.copyBufferToTexture({buffer:O,bytesPerRow:16*R},{texture:N},{width:R,height:k,depthOrArrayLayers:1}),N}function pi(E,O,N){const $=O.width*O.height*16;return(!N||N.size!==$)&&(N?.destroy(),N=e.createBuffer({label:"Persistent denoised output",size:$,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC})),E.copyBufferToBuffer(O.data,0,N,0,$),N}function Ef(){de.setSize(R,k),de.setOutputParams({color:{format:di},denoiseColor:{format:"rgba32float"},denoiseAlbedo:{format:"rgba8unorm"}}),de.setUniform("exposure",W),de.setUniform("toneMappingParams",[fe,Oe]),de.setUniform("colorGradingParams",[Pe,te,je,it]),de.setUniform("hdrOutputEnabled",+he),de.setUniform("shadowCatcherColor",Ke),de.setUniform("shadowCatcherAlpha",ct),Et.setSize(R,k),Et.setOutputParams({color:{format:di}}),Et.setUniform("denoisedAlpha",K&&Ae?+t.needsDenoiseAlpha():0)}function Ua(E,O,N,$=!1){const H=r.get(O,()=>new $a(e)).get(R*k*16,$);return E.copyTextureToBuffer({texture:N},{buffer:H,bytesPerRow:R*16},{width:R,height:k}),H}function ft(E,O,N=!1){const $=r.get(E,()=>new ya(`${E} copy`,e,{inputs:["guide"],outputs:["color"],uniforms:no,csMain:"if (globalId.x >= u32(imageSize.x) || globalId.y >= u32(imageSize.y)) {return;} out_color[globalId.x + globalId.y * u32(imageSize.x)] = textureLoad(in_guide, vec2i(globalId.xy), 0);"}));$.setOutputParams({color:{channels:4}}),$.setSize(R,k),$.setUniform("imageSize",[R,k]);const H=N?r.get(`${E} buffer`,()=>new $a(e)).get(R*k*16,!0):void 0,j=e.createCommandEncoder();return $.createPass(j,{guide:{texture:O,channels:4}},H?{color:H}:void 0),e.queue.submit([j.finish()]),H??$.getOutput("color")}function St(E,O,N=!1){ce.reset(),N&&(q=v,X=t.hasShadowCatcher(),be=me.slice()),de.setUniform("flatBackgroundColor",be),Oa.setUniform("flatBackgroundColor",be);const $=Kt(Q);if($&&v===0){if(!G?.aovs?.includes($))throw new Error(`AOV ${$} is not enabled`);if(!m.samples)return;oo(E,m.visualize($,at,he));return}if(q<1)return;Ef(),K&&(He=Af(E,ue,He)),N&&(Dt.setSampleCount(v),Dt.createPass(E,h??t.getOutputBuffer(),X)),de.setUniform("shadowCatcherEnabled",+X);let H=Te(X?"foreground":"color");const j=K&&Ze&&He?He:Te("color");let Y=Te("catcherBackground");if(K&&Ze&&He&&X){const le=r.get("custom HDR layers",()=>new Rt("Custom HDR layers",e,{textureWillBeRead:!0,inputs:["originalTex","filteredTex","foregroundTex","backgroundTex"],outputs:["foreground","background"],fsMain:mm}));le.setOutputParams({foreground:{format:"rgba32float"},background:{format:"rgba32float"}}),le.setSize(R,k),S?.push("CorrectLayers:SceneLinear"),le.createPass(E,{originalTex:Te("color"),filteredTex:He,foregroundTex:H,backgroundTex:Y}),H=le.getOutput("foreground"),Y=le.getOutput("background")}const ne=ke>0,ie=r.get("bloom state",()=>({owner:void 0,settings:"",dispose(){}})),_e=`${ge}/${et}/${+(K&&Ze)}`,Fe=ne&&v>=10&&(v-oe>=10||ie.owner!==F||ie.settings!==_e);let De=ke;Fe?(Ut||(Ut=r.get("bloom",()=>new Fv(e)),Ut.setSize(R,k)),Ut.setSize(R,k),ie.owner=F,ie.settings=_e,oe=v,Ut.setBrightThreshold(ge),Ut.setRadius(et),S?.push("Bloom:SceneLinear"),Ut.createPass(E,j)):ne&&v<10&&(De=0),de.setUniform("bloomIntensity",De),S?.push("Compose:DisplayLinear+DisplayEncoded"),de.createPass(E,{colorTex:j,foregroundTex:H,catcherBackgroundTex:Y,flatBackgroundMaskTex:Te("albedo"),shadowCatcherTex:Te("shadowCatcher"),bloomTex:ne&&Ut?Ut.getOutput():j}),K&&!Ze&&Ae&&He&&(S?.push("Encode:DisplayEncoded"),Et.createPass(E,{colorTex:He,composedTex:de.getOutput("denoiseColor")}));let ve=(K&&ue?Ze?de.getOutput("color"):Ae?Et.getOutput("color"):He:void 0)||de.getOutput("color");if($){if(!G?.aovs?.includes($))throw new Error(`AOV ${$} is not enabled`);ve=m.visualize($,at,he)}oo(E,ve)}function oo(E,O){const N=Kt(Q)?O.width:R,$=Kt(Q)?O.height:k,H=he?Fr??=r.get("hdrPeak",()=>new Gv(e)):void 0,j=H?.encode(E,O,N,$)??!1;if(Q==="normal"||Q==="albedo"?(S?.push("AOV:Raw"),O=Te(Q)):Q==="shadowCatcher"&&(S?.push("AOV:Raw"),O=Te("shadowCatcher")),(O.width<N||O.height<$)&&(zt.setSize(N,$),zt.createPass(E,{inputTex:O}),O=zt.getOutput("color")),!(ti&&Q==="final"&&!K&&Ee)){const ne=N,ie=$;if(!J||J.width!==ne||J.height!==ie||J.format!==O.format){const _e=J;J=e.createTexture({label:"Render complete image",size:{width:ne,height:ie},format:O.format,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.COPY_SRC}),_e&&e.queue.onSubmittedWorkDone().catch(()=>{}).then(()=>_e.destroy())}E.copyTextureToTexture({texture:O},{texture:J},{width:ne,height:ie}),Ee=Q==="final"&&K}const Y=E.finish();e.queue.submit([Y]),j&&H?.resolve()}function za(){f&&(f=!1,St(e.createCommandEncoder(),!1,!0))}const Ci=()=>G?.aovResolution==="display"?{width:i.width,height:i.height}:void 0,Pf=()=>!!Ci()&&!!G?.aovs?.every(E=>eu.includes(E));function Tf(E,O){qr(),pt(),t.setCamera(E),_=E,t.updatePipeline(),B!==(t.graphs?.generation??0)&&(B=t.graphs?.generation??0,C=!0);const N=t.getPipelineError();if(N)throw N;if(d>0){const le=t.graphs;if(le.status==="compiling")return!0;if(le.status==="failed"){const $e=le.diagnostics.find(Ie=>Ie.code==="shader-compilation");if($e)throw new Error(`Material graph preparation failed: ${$e.message}`)}}if(t.isCompilingShader()||!t.isPipelineReady()||G?.aovs?.length&&!t.prepareAovs(G.aovs,Pf()))return!0;const $=C;$&&m.reset(),$&&(f=!1,oe=0,K=!1,x++,b=void 0,(ut||xt).reset(),C=!1,v=0),(!ti||C)&&Wr(),z&&((ut||xt).reset(),z=!1),d===0&&$&&ut&&D&&La?.resultBuffer.mapState==="unmapped"&&((ut||xt).reset(),z=!0,ut.needsUpdatePredicting(),D=!1);const H=v,j=w?.estimatedFullFrameTimeMs,Y=d===0&&l,ne=Math.min(We,c);if(Y&&!$&&!z&&j!==void 0&&s.available(ne)<Math.min(j,ne))return!1;const ie=Y&&v>0&&!$&&!z&&w?.tileCount===1&&j!==void 0&&j<=ne/2,_e=ie?Math.min(64,Math.floor(s.available(ne)/j)):1;if(ie&&_e===0)return!1;const Fe=performance.now();Lf(!$);const De=O,ve=Math.min(De,v+(d>0?d:_e));do{let{xIndex:le,yIndex:$e,columns:Ie,rows:Ge,isFirstTile:Je,isLastTile:Mt,samplesPerFrame:kt}=(ut||xt).nextTile(b);if(Dt.setSampleTileGrid(Ie,Ge),(d>0||ie)&&Ie*Ge===1?kt=ve-v:l||(kt=1),Ie*Ge===1){t.setSampleTiles(1,1,0,0);let Nt=0;for(;Nt<kt&&v<De&&v<ve&&(so(v===0,[1,1]),v++,Nt++,Y&&!z&&j!==void 0&&s.track(j),!(ie&&performance.now()-Fe>=4)););}else t.setSampleTiles(Ie,Ge,le,$e),so(v===0&&Je,[Ie,Ge]),Y&&!z&&j!==void 0&&s.track(j/(Ie*Ge)),Mt&&v++}while(d>0&&v<ve&&v<De);if(z)return v=0,!1;if(t.graphs?.recordFrame(v-H,v,De,x),v!==H&&G?.aovs?.length){const le=Ci(),$e=le&&v<O?Math.min(v-1,m.samples+1):v;$e>0&&t.renderAovs(m,E,$e,Math.min(G.aovSamples??16,le?Xa:1/0),G.aovs,le)}if(v!==H&&Y&&u&&v<De)f=!0;else if(v!==H&&(!p||v>=De)){f=!1;const le=e.createCommandEncoder();St(le,v>=De,!0)}return v!==H&&o(v,H===0,y),!1}function lo(E,O){return Math.ceil(E/O)*O}function Cf(){if(!A||!L)return;t.useTarget(F,Z);const E=1,O=lo(Math.max(1,Math.round(A*E)),16),N=lo(Math.max(1,Math.round(L*E)),16);if(O===R&&N===k){t.setSize(O,N,A/L);return}pt(),Wr(),x++,h=void 0,R=O,k=N,(ut||xt).setSize(R,k),t.setSize(R,k,A/L),Dt.setSize(R,k),de.setSize(R,k),Et.setSize(R,k),Ut?.setSize(R,k),q=0,v=0,q=0,C=!0}function co(E,O){E===A&&O===L||(A=E,L=O,Zi(),Cf(),Ji.setSize(A,L),C=!0)}function Rf(E){const O=Array.isArray(E)&&E[3]>=.99999?E:void 0;me=O?[O[0],O[1],O[2],1]:[0,0,0,0]}function If(E){const O=E.exposure??1,N=Wp[E.toneMapping??"agx"]??0,$=E.contrast??1,H=E.saturation??1,j=E.temperature??0,Y=E.tint??0,ne=E.vignette??0;return O===W&&N===fe&&$===Pe&&H===te&&j===je&&Y===it&&ne===Oe?!1:(jr(),W=O,fe=N,Pe=$,te=H,je=j,it=Y,Oe=ne,de.setUniform("exposure",W),de.setUniform("toneMappingParams",[fe,Oe]),de.setUniform("colorGradingParams",[Pe,te,je,it]),!0)}function Bf(E){if(E===xe)return!1;jr(),xe=E;const O=he;he=E&&a.supportsHDR;const N=he?"rgba16float":"rgba8unorm";return N!==di&&(di=N,de.setOutputParams({color:{format:di},denoiseColor:{format:"rgba32float"},denoiseAlbedo:{format:"rgba8unorm"}})),O!==he&&Fr?.reset(),Et.setOutputParams({color:{format:di}}),de.setUniform("hdrOutputEnabled",he?1:0),O!==he}function Lf(E){const O=performance.now(),N=x,$=xt;(typeof requestAnimationFrame=="function"?requestAnimationFrame:j=>setTimeout(()=>j(performance.now()),0))(()=>{y=Math.max(performance.now()-O-we,we>0?16:8),we=0,N===x&&$===xt&&!C&&(b=E?y:void 0)})}function uo(){typeof document<"u"&&document.hidden?_t=performance.now():we=performance.now()-_t}async function Of(E){const O=Re,{WGPUJNLMDenoisePass:N}=await Ot(async()=>{const{WGPUJNLMDenoisePass:Y}=await import("./WGPUJNLMDenoiser-SF7rLVQx.js");return{WGPUJNLMDenoisePass:Y}},__vite__mapDeps([8,1]),import.meta.url).catch(Y=>{throw new Error("Failed to load the WebGPU JNLM denoiser.",{cause:Y})});if(U||O!==Re)return!1;Ki??=r.get("jnlm",()=>new N(e));const $=t.getOutputBuffer(),H=e.createCommandEncoder({label:"JNLM denoise"});S?.push("Denoise:DisplayLinear");const j=Ki.encode(H,{width:R,height:k,accumulation:$.shadowCatcher,normalAccumulation:$.normal,color:de.getOutput("denoiseColor"),albedo:Te("albedo"),normal:Te("normal"),shadowCatcher:Te("shadowCatcher"),strength:E.strength,shape:E.shape});return ue=pi(H,{data:j,width:R,height:k},ue),Ae=!0,K=!0,Et.setUniform("denoisedAlpha",+t.needsDenoiseAlpha()),St(H),e.queue.onSubmittedWorkDone().then(()=>O===Re)}function Df(E,O,N,$=[]){const H=Re,j=yt=new AbortController,Y=()=>j.abort();N?.addEventListener("abort",Y,{once:!0}),N?.aborted&&Y();const ne=(async()=>{if(j.signal.aborted)return!1;const ie=ft("Custom HDR input",Te("color"),!0),_e=R,Fe=k,De=ft("Custom albedo",Te("albedo"),!0),ve=ft("Custom normal",Te("normal"),!0),le=r.get("Custom output",()=>new $a(e)).get(_e*Fe*16,!0),$e=$.length?m.snapshot($):void 0;S?.push("Denoise:SceneLinear");try{await E.denoise({device:e,width:_e,height:Fe,color:ie,albedo:De,normal:ve,output:le,aovs:$e},{signal:j.signal,schedule:O})}finally{$e&&e.queue.onSubmittedWorkDone().catch(()=>{}).then(()=>m.releaseSnapshot($e))}if(j.signal.aborted||U||H!==Re)return!1;const Ie=r.get("custom coverage",()=>new ya("Custom coverage",e,{inputs:["filtered","original"],outputs:["color"],uniforms:no,csMain:gm}));Ie.setOutputParams({color:{channels:4}}),Ie.setSize(_e,Fe),Ie.setUniform("imageSize",[_e,Fe]);const Ge=e.createCommandEncoder({label:"Custom HDR result"});return Ie.createPass(Ge,{filtered:{buffer:le,channels:4},original:{buffer:ie,channels:4}}),ue=pi(Ge,{data:Ie.getOutput("color"),width:_e,height:Fe},ue),Ze=!0,Ae=!1,K=!0,St(Ge),await e.queue.onSubmittedWorkDone(),!j.signal.aborted&&!U&&H===Re})();return n.add(ne),ne.finally(()=>{n.delete(ne),N?.removeEventListener("abort",Y),yt===j&&(yt=void 0)}).catch(()=>{}),ne}async function Uf(E,O){if(U||!J)throw new Error("Temporal capture requires a complete render.");if(E.length&&(m.width!==R||m.height!==k))throw new Error("Temporal capture requires AOVs at the render resolution.");const N=ft("Temporal HDR input",Te("color"),!0),$=ft("Temporal albedo input",Te("albedo"),!0),H=ft("Temporal normal input",Te("normal"),!0),j=r.get("Temporal capture output",()=>new $a(e)).get(R*k*16,!0),Y=E.length?m.snapshot(E):void 0;try{const ne=t.getOutputBuffer();if(Z&&(!ne.reflectedRadiance||!m.center||!m.reflections))throw new Error("Temporal capture requires converged reflected radiance and center-ray records.");const ie=Z?{radiance:ne.reflectedRadiance,albedo:ne.albedo,records:m.center,samples:v}:void 0;await O({device:e,width:R,height:k,color:N,albedo:$,normal:H,output:j,aovs:Y,centerRecords:ie&&m.primary?m.center:void 0,reflection:ie})}finally{Y&&e.queue.onSubmittedWorkDone().catch(()=>{}).then(()=>m.releaseSnapshot(Y))}}function zf(E){if(U)throw new Error("Render target is disposed.");const O=Yr(E.width,E.height),N=e.createCommandEncoder({label:"External HDR composition input"}),$=E.width*E.height*16;for(const Y of["color","albedo","normal"])N.copyBufferToBuffer(E[Y],0,O[Y],0,$);N.clearBuffer(O.shadowCatcher),Xr(N,O,E.samples,!1),St(e.createCommandEncoder(),!1,!0);const H=e.createCommandEncoder({label:"External HDR denoise input"}),j=Ua(H,"Temporal composed color",de.getOutput("denoiseColor"),!0);return e.queue.submit([H.finish()]),{color:j,albedo:ft("Temporal composed albedo",de.getOutput("denoiseAlbedo"),!0),normal:ft("Temporal composed normal",Te("normal"),!0)}}let Hr,Vr,mi;function kf(E,O,N,$){if(U)throw new Error("Render target is disposed.");let H;O&&$&&(S?.push("CapturedCompose:DisplayLinear"),K=!1,St(e.createCommandEncoder()),H=ft("Temporal current presentation baseline",de.getOutput("denoiseColor"),!0));const j=e.createCommandEncoder({label:"Temporal denoiser-slot output"});let Y=ue;if(H&&((!mi||mi.size!==R*k*16)&&(mi?.destroy(),mi=e.createBuffer({label:"Temporal filtered presentation input",size:R*k*16,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST})),Y=mi),!N)Y=pi(j,{data:E,width:R,height:k},Y),H||(ue=Y);else{(!Y||Y.size!==R*k*16)&&(Y?.destroy(),Y=e.createBuffer({label:"Persistent temporal output",size:R*k*16,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST}),H?mi=Y:ue=Y),Hr??=e.createComputePipeline({layout:"auto",compute:{module:e.createShaderModule({label:"Temporal display-code decode",code:`
        @group(0) @binding(0) var<storage,read> source:array<vec4f>;
        @group(0) @binding(1) var<storage,read_write> destination:array<vec4f>;
        @compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u) {
          if (id.x >= ${R*k}u) { return; }
          let encoded=clamp(source[id.x].rgb/255.0,vec3f(0),vec3f(1));
          let linear=select(pow((encoded+0.055)/1.055,vec3f(2.4)),encoded/12.92,encoded<=vec3f(0.04045));
          destination[id.x]=vec4f(linear,1);
        }`}),entryPoint:"main"}});const ne=e.createBindGroup({layout:Hr.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:E}},{binding:1,resource:{buffer:Y}}]}),ie=j.beginComputePass();ie.setPipeline(Hr),ie.setBindGroup(0,ne),ie.dispatchWorkgroups(Math.ceil(R*k/64)),ie.end()}if(H&&$){(!ue||ue.size!==R*k*16)&&(ue?.destroy(),ue=e.createBuffer({label:"Temporal adjusted display-linear output",size:R*k*16,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST})),Vr??=e.createComputePipeline({layout:"auto",compute:{module:e.createShaderModule({label:"Temporal presentation effects",code:`
        @group(0) @binding(0) var<storage,read> filtered:array<vec4f>;
        @group(0) @binding(1) var<storage,read> captured:array<vec4f>;
        @group(0) @binding(2) var<storage,read> current:array<vec4f>;
        @group(0) @binding(3) var<storage,read_write> output:array<vec4f>;
        @compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u) {
          if(id.x>=${R*k}u){return;}
          output[id.x]=vec4f(max(filtered[id.x].rgb+current[id.x].rgb-captured[id.x].rgb,vec3f(0)),filtered[id.x].a);
        }`}),entryPoint:"main"}});const ne=e.createBindGroup({layout:Vr.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:Y}},{binding:1,resource:{buffer:$}},{binding:2,resource:{buffer:H}},{binding:3,resource:{buffer:ue}}]}),ie=j.beginComputePass();ie.setPipeline(Vr),ie.setBindGroup(0,ne),ie.dispatchWorkgroups(Math.ceil(R*k/64)),ie.end()}Ae=O,Ze=!O,K=!0,S?.push(O?"TemporalDenoise:DisplayLinear":"TemporalDenoise:SceneLinear"),St(j)}function Nf(E,O,N="converged",$){if(pt(),C||v<1)return Promise.resolve(!1);if(Q!=="final"&&Q!=="shadow")return Promise.resolve(!0);if(za(),E.kind==="custom")return Df(E.denoiser,N,$,E.aovs);if(Ze=!1,E.kind==="jnlm")return Of(E.denoiser);const H=E.denoiser;Et.setUniform("denoisedAlpha",0);const j=Re,Y={width:R,height:k},ne=e.createCommandEncoder(),ie=Ua(ne,"OIDN color input",de.getOutput("denoiseColor"));e.queue.submit([ne.finish()]);for(const le of[$r,Da,Gr])le.setSize(R,k),le.setUniform("imageSize",[R,k]);const _e={...N!=="converged"?{tileOverlap:80,wholeImage:N==="every-sample"}:{},scheduling:N==="every-sample"?"event-loop":"animation-frame"};async function Fe(){const le=H.auxiliaryDenoisers;if(!le)return{albedo:{data:ft("OIDN raw albedo",de.getOutput("denoiseAlbedo")),...Y},normal:{data:ft("OIDN raw normal",Te("normal")),...Y}};if(j!==Re)return;const $e=e.createCommandEncoder();$r.createPass($e,{albedo:{texture:de.getOutput("denoiseAlbedo"),channels:4}}),e.queue.submit([$e.finish()]);let Ie;if(await hi(j,(kt,Nt)=>le.albedo.tileExecute({..._e,color:{data:$r.getOutput("albedo"),...Y},done(ii){Ie=ii,kt()},error:Nt})),j!==Re||!Ie)return;const Ge=e.createCommandEncoder();Da.setUniform("preserveSurfaceTexture",0),Da.createPass(Ge,{albedo:{buffer:Ie.data,channels:4},rawAlbedo:{texture:de.getOutput("denoiseAlbedo"),channels:4},rawNormal:{texture:Te("normal"),channels:4}}),e.queue.submit([Ge.finish()]);let Je;if(await hi(j,(kt,Nt)=>le.normal.tileExecute({..._e,color:{data:ft("OIDN raw normal",Te("normal")),...Y},done(ii){Je=ii,kt()},error:Nt})),j!==Re||!Je)return;const Mt=e.createCommandEncoder();return Gr.createPass(Mt,{normal:{buffer:Je.data,channels:4}}),e.queue.submit([Mt.finish()]),{albedo:{data:Da.getOutput("albedo"),...Y},normal:{data:Gr.getOutput("normal"),...Y}}}function De(le){return j!==Re?Promise.resolve():(S?.push("Denoise:DisplayLinear"),hi(j,($e,Ie)=>H.tileExecute({..._e,color:{data:ie,...Y},albedo:le.albedo,normal:le.normal,progress(Ge,Je,Mt,kt,Nt){if(j!==Re||N!=="converged"&&kt+1<Nt)return;const ii=e.createCommandEncoder();ue=pi(ii,Ge,ue),Ae=!0,K=!0,St(ii,!1)},done(Ge){if(j===Re){const Je=e.createCommandEncoder();ue=pi(Je,Ge,ue),Ae=!0,K=!0,St(Je,!1)}$e()},error:Ie})))}function ve(){if(!O||j!==Re)return Promise.resolve();const le=e.createCommandEncoder();zt.setSize(R,k),zt.createPass(le,{inputTex:Ae?Et.getOutput("color"):de.getOutput("color")});const $e=Ua(le,"OIDN alpha input",zt.getOutput("color"));return e.queue.submit([le.finish()]),hi(j,(Ie,Ge)=>O.tileExecute({..._e,color:{data:$e,...Y},denoiseAlpha:!0,progress(Je,Mt,kt,Nt,ii){if(j!==Re||N!=="converged"&&Nt+1<ii)return;const ho=e.createCommandEncoder();ue=pi(ho,Je,ue),Ae=!1,K=!0,St(ho,!1)},done(Je){if(j===Re){const Mt=e.createCommandEncoder();ue=pi(Mt,Je,ue),Ae=!1,K=!0,St(Mt,!1)}Ie()},error:Ge}))}return Fe().then(async le=>{le&&j===Re&&await De(le)}).then(()=>{if(j===Re&&t.needsDenoiseAlpha())return ve()}).then(()=>j===Re)}typeof document<"u"&&document.addEventListener("visibilitychange",uo);function Ff(){U||(typeof document<"u"&&document.removeEventListener("visibilitychange",uo),U=!0,x++,pt(),Promise.all([e.queue.onSubmittedWorkDone().catch(()=>{}),T]).then(()=>{t.releaseTarget(F),m.dispose(),ue?.destroy(),mi?.destroy(),J?.destroy(),ce.dispose(),Dt.dispose()}))}function qr(){G&&(t.setQuality(G),t.setBevelSamples(G.bevelSamples),t.setAlphaBlendStrategy(G.alphaBlendStrategy),t.setSamplingPattern(G.samplingPattern,G.maxSamples))}function fo(){t.useTarget(F,Z),R&&k&&t.setSize(R,k,A/L),G&&(t.setClamping(G.clamping),t.setTransmissiveOutputAlphaMin(G.transmissiveOutputAlphaMin))}function Yr(E,O){return pt(),Wr(),co(E,O),t.useTarget(F,Z),t.setSize(R,k,A/L),h=t.getOutputBuffer()}function Xr(E,O,N,$){v=q=N,X=$,C=!1,f=!1,oe=0,Dt.setSampleCount(v),Dt.setSampleTileGrid(1,1),Dt.createPass(E,O,X),e.queue.submit([E.finish()])}return{setTemporalReflections(E){Z!==E&&(m.reset(),Zi()),Z=E},captureTemporalInput:Uf,composeExternalDenoiseInput:zf,setExternalDenoisedOutput:kf,invalidateTiming:Zi,invalidateDenoisedOutput(){pt(),K=!1,ti=!1},configure(E){if((!G||["bounces","bevel","bevelSamples","directLightCandidates","dispersionWavelengths","alphaBlendStrategy","samplingPattern","clamping","transmissiveOutputAlphaMin","caustics"].some(j=>G[j]!==E[j]))&&Zi(),E.aovs?.length&&(!Number.isInteger(E.aovSamples??16)||(E.aovSamples??16)<1))throw new RangeError("aovSamples must be a positive integer");const N=vt(G?.aovs??[]),$=vt(E.aovs??[]);(N!==$||G?.aovSamples!==E.aovSamples||G?.aovResolution!==E.aovResolution)&&m.reset(),G={...E,aovs:[...E.aovs??[]]};const H=Kt(Q);H&&!E.aovs?.includes(H)&&(Q="final"),N&&!$&&(m.dispose(),m.history.clear(),m.width=m.height=0,m.reset()),We=Math.max(1,E.timeBudgetMs),l=E.batchSamples,xt.setDesiredMsPerTile(We),xt.setMaxTiles(E.maxTiles),ut?.setDesiredMsPerTile(We),ut?.setMaxTiles(E.maxTiles)},synchronizeBackground:Rf,activate:fo,canCompleteSampleWithin(E){return(w?.estimatedFullFrameTimeMs??y)<=E},setRealtimeBatchBudget(E){c=E},setRealtimeDeferPostProcess(E){u=E},getRealtimeSampleTime(){return w?.estimatedFullFrameTimeMs},getRealtimeTileTime(){return w?.tileTimePerSampleMs},whenTraceAvailable(){return s.whenAvailable()},get presentationComplete(){return!!J},get presentationDenoised(){return Ee},present(){if(!J)return;a.configure(he);const E=e.createCommandEncoder();Ji.setSize(i.width,i.height),Mf(E,ce.output??J),e.queue.submit([E.finish()])},getMemory(){return{width:R,height:k,bytes:m.bytes+t.getTargetMemoryBytes(F)+Dt.getMemoryBytes()+Xi(J)+ce.getMemoryBytes()+(ue?.size??0)}},isFirstFrame(){return C},restartSamples(){m.reset(),x++,pt(),ti=!1,K=!1,Ee=!1,q=0,f=!1,oe=0,(ut||xt).reset(),z=!1,C=!0,v=0},getAovTexture(E){return G?.aovs?.includes(E)?m.texture(E):void 0},getOutputTexture(E){return za(),E==="hdr"?q>0?Te("color"):void 0:ce.output??J},applyPostProcesses(E,O,N,$){J&&ce.run(J,E,O,i,N,$)},trace:Tf,drawPostProcess(){const E=f;f=!1,St(e.createCommandEncoder(),!0,E)},performDenoise:Nf,cancelDenoise:pt,setSize:co,setHDROutputEnabled:Bf,setToneMappingParams:If,async readPresentation(){if(!J)throw new Error("Render has no complete image.");const E=ce.output??J,O=E.width,N=E.height,$=Math.ceil(O*16/256)*256,H=e.createBuffer({size:$*N,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}),j=e.createCommandEncoder(),Y=he&&Kt(Q)?r.get("AOV encoded readback",()=>new Rt("AOV encoded readback",e,{textureWillBeRead:!0,inputs:["inputTex"],outputs:["color"],fsMain:"let c=load_inputTex(uv,0);let rgb=select(1.055*pow(max(c.rgb,vec3f(0.0)),vec3f(1.0/2.4))-0.055,12.92*c.rgb,c.rgb<=vec3f(0.0031308));output.color=vec4f(rgb,c.a);"})):zt;Y.setOutputParams({color:{format:"rgba32float"}}),Y.setSize(O,N),Y.createPass(j,{inputTex:E}),j.copyTextureToBuffer({texture:Y.getOutput("color")},{buffer:H,bytesPerRow:$},{width:O,height:N}),e.queue.submit([j.finish()]);try{await H.mapAsync(GPUMapMode.READ);const ne=new Float32Array(H.getMappedRange()),ie=new Float32Array(O*N*4);for(let _e=0;_e<N;_e++)ie.set(ne.subarray(_e*$/4,_e*$/4+O*4),_e*O*4);return{width:O,height:N,data:ie}}finally{H.unmap(),H.destroy()}},aovReady(E){return!!G?.aovs?.includes(E)&&m.samples>0},getAovSamples(){return m.samples},restartAovs(){m.reset()},refineAovs(E,O=v){if(qr(),t.setCamera(E),t.updatePipeline(),B!==(t.graphs?.generation??0))return B=t.graphs?.generation??0,C=!0,v=0,m.reset(),pt(),!1;const N=t.getPipelineError();if(N)throw N;return t.graphs?.status==="compiling"||t.isCompilingShader()||!t.isPipelineReady()?!1:O<1||!G?.aovs?.length?!0:(_=E,t.renderAovs(m,E,O,Math.min(G.aovSamples??16,Ci()?Xa:1/0),G.aovs,Ci()))},async readOfflineGeometry(){if(!m.centerReady||!m.primary||!m.center)throw new Error("Offline geometry requires a pixel-center surface capture.");const E=e.createBuffer({label:"Offline geometry readback",size:m.center.size,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});try{const O=e.createCommandEncoder();return O.copyBufferToBuffer(m.center,0,E,0,E.size),e.queue.submit([O.finish()]),await E.mapAsync(GPUMapMode.READ),E.getMappedRange().slice(0)}finally{E.destroy()}},async readAov(E){if(!G?.aovs?.includes(E)||!_||v<1&&m.samples<1)throw new Error("AOV output is not ready");for(;;){if(U)throw new Error("AOV compilation was interrupted");fo(),qr(),t.setCamera(_),t.updatePipeline();const O=t.getPipelineError();if(O)throw O;if(!t.isCompilingShader()&&t.isPipelineReady()&&t.renderAovs(m,_,Math.max(v,m.samples),Math.min(G.aovSamples??16,Ci()?Xa:1/0),G.aovs,Ci()))break;await new Promise(N=>setTimeout(N,16))}return m.read(E)},async readOutput(E){za(),Oa.setUniform("flatBackgroundColor",be);const O=R,N=k,$=Math.ceil(O*16/256)*256,H=e.createBuffer({size:$*N,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}),j=e.createCommandEncoder(),Y=E==="denoised"&&K?ue:void 0;E==="denoised"&&!Y&&(E="hdr");const ne=E==="hdr"?Oa:zt;ne.setOutputParams({color:{format:"rgba32float"}}),ne.setSize(O,N),Y?j.copyBufferToBuffer(Y,0,H,0,O*N*16):E==="hdr"?Oa.createPass(j,{colorTex:Te("color"),coverageTex:Te("albedo")}):zt.createPass(j,{inputTex:Te(E)}),Y||j.copyTextureToBuffer({texture:ne.getOutput("color")},{buffer:H,bytesPerRow:$},{width:O,height:N,depthOrArrayLayers:1}),e.queue.submit([j.finish()]);try{await H.mapAsync(GPUMapMode.READ);const ie=new Float32Array(H.getMappedRange()),_e=new Float32Array(O*N*4),Fe=Y?O*4:$/4;for(let De=0;De<N;De++)_e.set(ie.subarray(De*Fe,De*Fe+O*4),De*O*4);return{data:_e,width:O,height:N}}finally{H.unmap(),H.destroy()}},setPreserveDenoisedOutput(E){ti=E},setOfflineRenderOptions(E){const O=d>0;d=Math.max(0,Math.round(E.samplesPerBatch)),p=E.deferPostProcess,g=Math.max(0,Math.round(E.sampleSequenceOffset)),d>0&&z&&((ut||xt).reset(),z=!1),d>0?D=!1:O&&Zi()},setVarianceMoments(E){t.setVarianceMoments(E)},setAdaptiveSamplingTargets(E){t.setAdaptiveSamplingTargets(E)},prepareOfflineAdaptiveSampling(E){return t.prepareOfflineAdaptiveSampling(E)},getTotalSamplesRendered(){return v},_displayParity(){return{record(E){S=E},load(E){const O=Yr(E.width,E.height),N=new Float32Array(E.width*E.height*12);for(let $=0;$<E.width*E.height;$++)N.set(E.shadow.subarray($*8,$*8+8),$*12),N.set(E.moments.subarray($*4,$*4+4),$*12+8);for(const[$,H]of[[O.color,E.color],[O.albedo,E.albedo],[O.normal,E.normal],[O.shadowCatcher,N]])e.queue.writeBuffer($,0,H);Xr(e.createCommandEncoder(),O,E.samples,E.catcher)},loadGPU(E){const O=Yr(E.width,E.height),N=e.createCommandEncoder(),$=E.width*E.height*16;for(const H of["color","albedo","normal"])N.copyBufferToBuffer(E[H],0,O[H],0,$);N.clearBuffer(O.shadowCatcher),Xr(N,O,E.samples,!1)},oidnInputs(){za();const E=e.createCommandEncoder(),O=Ua(E,"Parity OIDN color",de.getOutput("denoiseColor"),!0);return e.queue.submit([E.finish()]),{color:O,albedo:ft("Parity OIDN albedo",de.getOutput("denoiseAlbedo"),!0),normal:ft("Parity OIDN normal",Te("normal"),!0)}}}},getDiagnostics(){return{...t.getDiagnostics(),hdrPresentation:{requested:xe,active:a.hdr,peakDisplayValue:a.hdr?Fr?.getPeakDisplayValue():void 0},gpuTraceTiming:w}},async flushDiagnostics(){await e.queue.onSubmittedWorkDone(),await T},setBloomParams({intensity:E,threshold:O,radius:N}){const $=O!==ge||E!==ke||N!==et;return $&&jr(),ge=O,ke=E,et=N,$},setShadowCatcherParams(E,O){const N=E[0]!==Ke[0]||E[1]!==Ke[1]||E[2]!==Ke[2]||O!==ct;return N&&(Jf(Ke,E),ct=O,de.setUniform("shadowCatcherColor",E),de.setUniform("shadowCatcherAlpha",O)),N},setOnSampleRendered(E){o=E},setAovDisplayOptions(E){at={...E,depthRange:[...E.depthRange]}},setOutput(E){return Q===E?!1:(Q=E,!0)},dispose:Ff}}function Hv(i,e,t={}){const a=new io(e,t.materialTextures);a.shaderPrefetch=t.shaderPrefetch??"off",a.startEditingPrefetch();const r=new bm(e.queue),n=new Set,s=new ym(c=>{Promise.resolve().then(()=>Promise.allSettled([...n])).then(()=>e.queue.onSubmittedWorkDone()).catch(()=>{}).then(c)}),o=s.get("canvas",()=>new vm(i,e,t.presentationFormat??navigator.gpu.getPreferredCanvasFormat()));return{...xm(a,()=>jv(i,e,a,o,s,n,r),!1,s),getOIDNBufferGuides:()=>Tu(s,e,!0)}}const Vv=1e4,Li=new Map;async function qv(i,e){let t=Li.get(e);if(!t){t=(async()=>{let r=await i.requestAdapter({powerPreference:"high-performance"})??await i.requestAdapter();if(!r)throw new Error("No WebGPU adapter is available");const n=Ho(r),s=e==="auto"?Zc(r.features):void 0;let o,l;try{o=await r.requestDevice(s?{...n,requiredFeatures:[...n.requiredFeatures??[],s.feature]}:n)}catch(u){if(!s)throw u;l=u instanceof Error?u.message:String(u);const f=await i.requestAdapter({powerPreference:"high-performance"})??await i.requestAdapter();if(!f)throw new Error("No WebGPU adapter is available for atlas fallback");o=await f.requestDevice(Ho(f)),r=f}const c=t;return o.lost.then(()=>{Li.get(e)===c&&Li.delete(e)}),{device:o,adapterInfo:r.info,fallbackReason:l}})(),Li.set(e,t);const a=t;t.catch(()=>{Li.get(e)===a&&Li.delete(e)})}return t}class Yv{scene;camera;display;bvhBuilder="builtin";bvhLayout="bvh2";bvhSpatialSplits=!1;textureAtlasBudgetBytes=Wi;get bvhWorkerCount(){return this._bvhWorkerCount}set bvhWorkerCount(e){xs(e),this._bvhWorkerCount=e}_bvhWorkerCount="auto";_bvhWorkerPool;_bvhPreparationRevision=0;_bvhPreparation;_bvhPreparationController;_bvhFailedRevision=-1;_bvhPreparationTail=Promise.resolve();_tinyBvhUnavailable=!1;_bvhWorkerUnavailable=!1;_bvhPreparedGeometry=new WeakMap;_lastBvhBuild;_lastBvhSettings="";_lastBudget=-1;_materialGraphWaiters=new Set;_shaderProgress="";_events=new Es;_bvhCache;_pipeline;_webglRenderer;_gpuDevice;_suppliedDevice;_ownsDeviceSelection;_deviceRevision=0;_lossController;_deviceLossError;_webglListening=!1;_webglLost=!1;_recoverWebGL=!1;_contextRestore;_gpuAdapterInfo;_webglAdapterName;_backendChoice;_textureBinding;_shaderPrefetch;_initPromise;_info;_pipelineInitError;_webgpuFallbackReason;_reportedErrors=new WeakSet;_loggedErrorMessages=new Set;_sceneChangeDetector;_snapshot=new jd;_sourceScene;_committedScene;_sourceCamera;_committedCamera;_cameraFields=[];_sceneRevision=0;_temporalGlobalRevision=0;_temporalLightRevision=0;_temporalMaterialRevisionVersion=0;_temporalMaterialRevisions=new Map;_temporalMembershipScene;_temporalMeshOrder=[];_cameraRevision=0;_uploadedRevision=-1;_pendingMeshes="full";_pendingTransforms=new Set;_pendingVisibility=new Set;_pendingAdded=new Set;_pendingColors=new Set;_pendingGeometries=new Set;_pendingMaterials=new Set;_pendingLights=!0;_pendingBackground=!0;_disposed=!1;_readingDepth=!1;_surfaceQuery;_renders=new Set;_targetCounter=0;_presented;_denoisers=new Set;_denoiserCache=new Map;_denoiserEntries=new WeakMap;_weights=new Map;_customPrepared=new WeakMap;_denoiseTail=Promise.resolve();_customDenoiseLeases=new WeakMap;_activeCustomDenoises=0;_lastError;get lastError(){return this._lastError}_setRenderError(e){this._lastError=e??this._pipelineInitError}constructor(e={}){if(e.device&&e.backend==="webgl")throw new Error("A supplied GPUDevice cannot use the webgl backend.");this._suppliedDevice=e.device,this._textureBinding=e.textureBinding??"atlas",this._shaderPrefetch=e.shaderPrefetch??"off",this._ownsDeviceSelection=!e.device,this._backendChoice=e.device?"webgpu":e.backend??"auto",this._sceneChangeDetector=new Ud,this.display=As._create(this,e.canvas??fi())}init(){return this._initPromise??=(async()=>{if(this._disposed)throw new Error("Engine is disposed.");if(this._pipelineInitError&&!this._ownsDeviceSelection)throw this._pipelineInitError;const e=this._deviceRevision;if(this._contextRestore&&await this._contextRestore.promise,this._disposed)throw new Error("Engine is disposed.");if(await this._initPipeline(this._backendChoice!=="webgl"&&!this._recoverWebGL),e!==this._deviceRevision)throw this._deviceLossError;if(this._pipelineInitError)throw this._pipelineInitError;if(this._disposed)throw this._pipeline?.dispose(),new Error("Engine is disposed.");const t=this._webglRenderer?.gl,a=this._gpuDevice?.limits;return this._info={backend:this._gpuDevice?"webgpu":"webgl",adapterName:this._adapterName(),webgpuFallbackReason:this._webgpuFallbackReason,limits:{maxTextureArrayLayers:a?.maxTextureArrayLayers??t?.getParameter(t.MAX_ARRAY_TEXTURE_LAYERS),maxTextureDimension2D:a?.maxTextureDimension2D??t?.getParameter(t.MAX_TEXTURE_SIZE)}},this._upload(),this._info})()}get info(){return this._info}get backend(){return this._info?.backend}get device(){return this._gpuDevice}on(e,t){return this._events.on(e,t)}update(){if(this._disposed)throw new Error("Engine is disposed.");this._lastError=this._pipelineInitError;let e=!1,t=!1;const a=this.camera?Ei(this.camera):[];(this.camera!==this._sourceCamera||!dt(a,this._cameraFields))&&(this._sourceCamera=this.camera,this._cameraFields=a,this._committedCamera=this.camera?Ya(this.camera):void 0,this._cameraRevision++,e=!0);const r=od(this,"bvh"),n=r!==this._lastBvhSettings||un(this)!==this._lastBudget;if((this.scene!==this._sourceScene||n)&&this._sceneChangeDetector.reset(),this.scene){Us(this.scene.lights,c=>this._notifyError(c)),Dp(this.scene.meshes);const s=this._sceneChangeDetector.detect(this.scene),o=this._temporalMembershipScene!==this.scene||this._temporalMeshOrder.length!==this.scene.meshes.length||this._temporalMeshOrder.some((c,u)=>c!==this.scene.meshes[u]);if(s.lights&&this._temporalLightRevision++,(s.background||s.visibility.length||o)&&this._temporalGlobalRevision++,s.materials.length){this._temporalMaterialRevisionVersion++;for(const c of s.materials){const u=this._temporalMaterialRevisions.get(c.aovId);this._temporalMaterialRevisions.set(c.aovId,u===void 0?0:u+1)}}const l=s.membershipOnly&&s.added.length>0&&s.geometries.length===0&&s.materials.length===0&&s.added.every(c=>c.materials.length===1&&!c.geometry.materialIndex&&!c.materials[0].displacementMap);if(t=s.meshes==="full"||this.scene!==this._sourceScene||n,s.meshes!=="none"||s.lights||s.background||this.scene!==this._sourceScene||n){this._committedScene=this._snapshot.capture(this.scene,s),s.meshes==="full"&&!l||n||this.scene!==this._sourceScene?(this._pendingMeshes="full",this._bvhPreparationController?.abort()):l&&this._pendingMeshes!=="full"?this._pendingMeshes="incremental":s.meshes==="incremental"&&this._pendingMeshes!=="full"&&(this._pendingMeshes="incremental");for(const c of s.transforms)this._pendingTransforms.add(this._snapshot.mirror(c));for(const c of s.visibility)this._pendingVisibility.add(this._snapshot.mirror(c));for(const c of s.added)this._pendingAdded.add(this._snapshot.mirror(c));for(const c of s.colors)this._pendingColors.add(this._snapshot.mirror(c));for(const c of s.geometries)this._pendingGeometries.add(this._snapshot.mirror(c));for(const c of s.materials)this._pendingMaterials.add(this._snapshot.mirror(c));this._pendingLights||=s.lights,this._pendingBackground||=s.background,this._sceneRevision++,e=!0}this._sceneChangeDetector.commit(),this._temporalMembershipScene=this.scene,this._temporalMeshOrder=this.scene.meshes.slice()}else this._sourceScene&&(this._committedScene=void 0,this._pendingMeshes="full",this._pendingLights=!0,this._pendingBackground=!0,this._sceneRevision++,this._temporalGlobalRevision++,this._temporalMembershipScene=void 0,this._temporalMeshOrder=[],e=!0);if(this._sourceScene=this.scene,this._lastBvhSettings=r,this._lastBudget=un(this),this._pipeline||this.init().catch(()=>{}),e)for(const s of this._renders)s._inputsChanged(t);return this._upload(),this._checkMaterialGraphWaiters(),e}_upload(){const e=this._pipeline;if(!e||this._disposed||this._bvhPreparation||this._uploadedRevision===this._sceneRevision)return;const t=this._committedScene??{meshes:[],lights:[]};if(this._needsBVHPreparation(t.meshes)){const r=this._bvhPreparationController=new AbortController,n=this.prepare(t,{signal:r.signal,onProgress:o=>{this._bvhPreparationController===r&&this._events.emit("progress",{stage:"bvh",progress:o})}});this._bvhPreparation=n;const s=()=>{this._bvhPreparation===n&&(this._bvhPreparation=void 0)};n.then(()=>{s(),this._upload()},o=>{s(),r.signal.aborted||(this._bvhFailedRevision=this._sceneRevision,this._notifyError(o)),this._upload()});return}const a=e.setTextureAtlasBudget(this._lastBudget>=0?this._lastBudget:un(this));(this._pendingMeshes!=="none"||a)&&e.setMeshes(t.meshes,this._pendingMeshes==="full"||a?void 0:{transforms:[...this._pendingTransforms],colors:[...this._pendingColors],geometries:[...this._pendingGeometries],materials:[...this._pendingMaterials],visibility:[...this._pendingVisibility],added:[...this._pendingAdded]}),this._pendingLights&&e.setLights(t.lights),this._pendingBackground&&e.setBackground(t.background),this._pendingMeshes="none",this._pendingLights=!1,this._pendingBackground=!1,this._pendingTransforms.clear(),this._pendingVisibility.clear(),this._pendingAdded.clear(),this._pendingColors.clear(),this._pendingGeometries.clear(),this._pendingMaterials.clear(),this._uploadedRevision=this._sceneRevision,this._checkMaterialGraphWaiters()}waitForMaterialGraphs(e={}){const t=this._sceneRevision,a=this._deviceRevision,r=this._committedScene?.meshes.some(n=>n.materials.some(s=>!!s.graph))??!1;return new Promise(n=>{let s=!1,o={revision:0,installedRevision:0,status:"idle",diagnostics:[],topologyCount:0};const l=f=>{s||(s=!0,this._materialGraphWaiters.delete(u),e.signal?.removeEventListener("abort",u),n({outcome:f,state:o}))},c=f=>{o={...o,status:"failed",diagnostics:[{code:"engine-unavailable",message:f instanceof Error?f.message:String(f)}]},l("unavailable")},u=()=>{if(!s){if(o=this._pipeline?.getDiagnostics().materialGraphs??o,e.signal?.aborted)return l("aborted");if(this._disposed)return c("Engine is disposed.");if(a!==this._deviceRevision)return c(this._deviceLossError??"Device changed.");if(this._pipelineInitError)return c(this._pipelineInitError);if(t!==this._sceneRevision)return l("superseded");(this._uploadedRevision===t||!r&&o.revision===0&&o.status==="idle")&&o.status!=="compiling"&&l("settled")}};this._materialGraphWaiters.add(u),e.signal?.addEventListener("abort",u,{once:!0}),u(),!s&&!this._pipeline&&this.init().then(u,f=>{s||c(f)})})}_checkMaterialGraphWaiters(){for(const e of this._materialGraphWaiters)e()}_bvhConfig(){return sd(this)}prepare(e,t={}){const a=this._bvhPreparationRevision,r=this._bvhPreparationTail.then(async()=>{const s=()=>a!==this._bvhPreparationRevision||t.signal?.aborted===!0;if(s())return;const o=e.meshes,l=Wo()&&!this._bvhWorkerUnavailable;if(l){const f=ld(this);this._bvhWorkerPool?.size!==f&&(this._bvhWorkerPool?.dispose(),this._bvhWorkerPool=new Ss(f))}const c=this._bvhConfig(),u=await $p(o,{config:c,...c,builder:this.bvhBuilder==="tinybvh"&&!this._tinyBvhUnavailable?"tinybvh":"builtin",useWorker:l,workerPool:this._bvhWorkerPool,isCancelled:s,cache:this._bvhCache,rebuild:!1,onProgress:t.onProgress});s()||(u.workerUnavailable&&!this._bvhWorkerUnavailable&&(this._bvhWorkerUnavailable=!0,this._bvhWorkerPool?.dispose(),this._bvhWorkerPool=void 0,console.warn("BVH preparation failed; falling back to the calling-thread BVH builder.")),u.tinyBvhUnavailable&&!this._tinyBvhUnavailable&&(this._tinyBvhUnavailable=!0,console.warn("BVH preparation failed; falling back to the built-in BVH builder.")),u.failedMeshes.forEach(f=>{this._bvhPreparedGeometry.set(f,[f.geometry,f.geometry.version])}),this._lastBvhBuild={geometryCount:u.geometryCount,bvhTimeMs:u.bvhTimeMs})});this._bvhPreparationTail=r.catch(()=>{});const n=t.signal;return n?new Promise((s,o)=>{const l=()=>o(n.reason??new DOMException("BVH preparation aborted","AbortError"));if(n.aborted){l();return}n.addEventListener("abort",l,{once:!0}),r.then(s,o).finally(()=>n.removeEventListener("abort",l))}):r}_needsBVHPreparation(e){return this._bvhPreparation?!0:this._bvhFailedRevision===this._sceneRevision?!1:(this.bvhBuilder!=="tinybvh"||this._tinyBvhUnavailable)&&(!Wo()||this._bvhWorkerUnavailable)?e.some(t=>!!Ne(Ea(t))&&Jn(t,this._bvhConfig())):e.some(t=>{const a=this._bvhPreparedGeometry.get(t);return!(a?.[0]===t.geometry&&a[1]===t.geometry.version)&&Jn(t,this._bvhConfig())})}async _initPipeline(e){let t=!1;try{this._events.emit("progress",{stage:"device",progress:0}),this._pipelineInitError=void 0;let a=!1;const r=wh().catch(n=>{throw a=!0,n});if(r.catch(()=>{}),e&&(this._suppliedDevice||typeof navigator<"u"&&navigator.gpu))try{const n=typeof navigator<"u"?navigator.gpu:void 0,s=this._suppliedDevice?void 0:await qv(n,this._textureBinding),o=this._suppliedDevice??s.device,l=this._suppliedDevice?o.adapterInfo:s?.adapterInfo,c={requested:this._textureBinding};if(this._textureBinding==="auto"){const u=Zc(o.features);c.fallbackReason=s?.fallbackReason??(u?await ud(o,u):"Resource-table feature is not enabled on this device."),c.fallbackReason||(c.support=u)}if(await r,this._disposed)return;jo(o),this._gpuAdapterInfo=l??void 0,this._gpuDevice=o,this._pipeline=Hv(this.display.canvas,o,{presentationFormat:n?.getPreferredCanvasFormat()??"bgra8unorm",materialTextures:c,shaderPrefetch:this._shaderPrefetch}),this._watchDevice(o),t=!0}catch(n){if(this._backendChoice==="webgpu"||a)throw n;this._webgpuFallbackReason=n instanceof Error?n.message:String(n),this._gpuDevice=void 0,this._gpuAdapterInfo=void 0}if(!t){if(this._backendChoice==="webgpu")throw new Error("WebGPU is not available in this environment");e&&!this._webgpuFallbackReason&&(this._webgpuFallbackReason="WebGPU is not available in this environment");const[{WebGLDevice:n},{makeWebGLRenderTargets:s}]=await Promise.all([Ot(()=>import("./webgl-BCv28nod.js"),__vite__mapDeps([9,1]),import.meta.url),Ot(()=>import("./WebGLRenderingPipeline-CGTR804h.js"),__vite__mapDeps([10,9,1,7]),import.meta.url),r]);if(this._disposed)return;this._webglRenderer=new n({canvas:this.display.canvas,alpha:!0,depth:!0,stencil:!1,antialias:!1,pixelRatio:1,preserveDrawingBuffer:!0,premultipliedAlpha:!1,parallelShaderCompile:!0,powerPreference:"high-performance"}),this._webglAdapterName=void 0,this._adapterName(),this._pipeline=s(this._webglRenderer),this._webglListening||(this._webglListening=!0,this.display.canvas.addEventListener("webglcontextlost",this._onContextLost),this.display.canvas.addEventListener("webglcontextrestored",this._onContextRestored)),this._recoverWebGL=!1}}catch(a){this._pipelineInitError=a instanceof Error?a:new Error(String(a)),this._lastError=this._pipelineInitError,this._notifyError(this._pipelineInitError)}finally{this._events.emit("progress",{stage:"device",progress:1})}}_onContextLost=e=>{if(e.preventDefault(),this._disposed||this._webglLost)return;this._webglLost=!0,this._recoverWebGL=!0;let t,a;const r=new Promise((s,o)=>{t=s,a=o});r.catch(()=>{}),this._contextRestore={promise:r,resolve:t,reject:a};const n=new Error(`WebGL context lost: ${e.statusMessage||"context is unavailable"}`);this._invalidateDevice(n,!0),this._events.emit("devicelost",{reason:"webglcontextlost",recovering:!0})};_onContextRestored=()=>{if(this._disposed||!this._webglLost)return;this._webglLost=!1;const e=this._contextRestore;this._contextRestore=void 0,e?.resolve()};_watchDevice(e){e.lost.then(t=>{if(this._disposed||this._gpuDevice!==e)return;const a=this._ownsDeviceSelection,r=new Error(`WebGPU device lost (${t.reason}): ${t.message||"device is unavailable"}`);this._invalidateDevice(r,a),this._events.emit("devicelost",{reason:t.reason,recovering:a}),a||this._notifyError(r)})}_invalidateDevice(e,t){this._deviceLossError=e,this._deviceRevision++,this._lossController?.abort(e),this._lossController=void 0;for(const a of this._renders)a._deviceLost(t);this._pipeline?.dispose(),this._pipeline=void 0,this._webglRenderer?.dispose(),this._webglRenderer=void 0,this._gpuDevice=void 0,this._gpuAdapterInfo=void 0,this._info=void 0,this._initPromise=void 0,this._pipelineInitError=t?void 0:e,this._lastError=e,this._presented=void 0,this._shaderProgress="",this._uploadedRevision=-1,this._pendingMeshes="full",this._pendingLights=!0,this._pendingBackground=!0,this._sceneRevision++,this._customPrepared=new WeakMap;for(const a of[...this._denoisers]){const r=this._denoiserEntries.get(a);r&&(r.references=1),this._releaseDenoiser(a)}this._denoiserCache.clear(),this._checkMaterialGraphWaiters()}async setDevice(e){if(this._disposed)throw new Error("Engine is disposed.");if(this._ownsDeviceSelection)throw new Error("setDevice requires an engine constructed with device.");try{jo(e)}catch(t){throw this._lastError=this._notifyError(t),t}this._gpuDevice===e&&!this._pipelineInitError||(this._invalidateDevice(new Error("WebGPU device replaced during converge."),!0),this._suppliedDevice=e)}_awaitDevice(e){const t=(this._lossController??=new AbortController).signal;return new Promise((a,r)=>{const n=()=>r(t.reason);t.addEventListener("abort",n,{once:!0}),e.then(a,r).finally(()=>t.removeEventListener("abort",n))})}get _deviceGeneration(){return this._deviceRevision}get _lostError(){return this._deviceLossError}_adapterName(){if(this._gpuAdapterInfo)return this._gpuAdapterInfo.description||this._gpuAdapterInfo.vendor||"WebGPU";if(this._webglAdapterName!==void 0)return this._webglAdapterName;const e=this._webglRenderer?.gl,t=e?.getExtension("WEBGL_debug_renderer_info");return e?this._webglAdapterName=t?String(e.getParameter(t.UNMASKED_RENDERER_WEBGL)):"WebGL 2":this._gpuDevice?"WebGPU":""}_reportShaderProgress(){this._checkMaterialGraphWaiters();const e=this._pipeline?.getDiagnostics().shaderCompilation;if(!e)return;const t=`${e.status}/${e.completedPipelineCount}/${e.pipelineCount}`;t!==this._shaderProgress&&(this._shaderProgress=t,this._events.emit("progress",{stage:"shaders",progress:e.pipelineCount?e.completedPipelineCount/e.pipelineCount:1}))}getDiagnostics(){if(!this._pipeline&&!this._lastBvhBuild)return;const e=this._pipeline?.getDiagnostics(),t=e?.materialTextures??(this._pipeline?{requested:this._textureBinding,active:"atlas",fallbackReason:this._textureBinding==="auto"?"Bindless textures require a supported WebGPU device.":void 0,textureCount:e?.textureAtlas?.textureCount??0,estimatedBytes:e?.textureAtlas?.estimatedBytes??0,scale:e?.textureAtlas?.scale??1,metadataBytes:0,resourceTableCapacity:0,retiredBytes:0}:void 0);return{...e,materialTextures:t,bvh:{...e?.bvh,lastBuild:this._lastBvhBuild},backend:this.backend,adapterName:this._adapterName(),width:this.display.canvas.width,height:this.display.canvas.height,lastError:this.lastError?.message,webgpuFallbackReason:this._webgpuFallbackReason,presentedTarget:this._presented?.label,presentedComplete:this._presented?.presentationComplete??!1}}async readDepthSamples(e){if(Qn(e,1),!(!this._ready||!this._committedCamera||this._readingDepth)){this._readingDepth=!0;try{const t=Ya(this._committedCamera);t.aspect??=this.display.canvas.width/this.display.canvas.height;const a=this._pipeline.readDepthSamples(t,e);this._surfaceQuery=a;const r=await a;return this._disposed?void 0:r}finally{this._readingDepth=!1,this._surfaceQuery=void 0}}}async _pick(e,t){for(Qn({x:e,y:t,size:0},1);this._surfaceQuery;)await this._surfaceQuery.catch(()=>{});if(!this._ready||!this._committedCamera)return;const a=this._sceneRevision,r=this._cameraRevision,n=Ya(this._committedCamera);n.aspect??=this.display.canvas.width/this.display.canvas.height,this._readingDepth=!0;try{const s=this._pipeline.pickSurface?.(n,e,t);this._surfaceQuery=s;const o=await s;return this._ready&&a===this._sceneRevision&&r===this._cameraRevision?o:void 0}finally{this._readingDepth=!1,this._surfaceQuery=void 0}}dispose(){if(!this._disposed){this._disposed=!0,this._checkMaterialGraphWaiters(),this._bvhPreparationRevision++,this._bvhPreparationController?.abort(),this._lossController?.abort(new Error("Engine is disposed.")),this._lossController=void 0,this._contextRestore?.reject(new Error("Engine is disposed.")),this._contextRestore=void 0,this._webglListening&&(this.display.canvas.removeEventListener("webglcontextlost",this._onContextLost),this.display.canvas.removeEventListener("webglcontextrestored",this._onContextRestored));for(const e of[...this._renders])e.dispose();this._pipeline?.dispose(),this._pipeline=void 0,this._webglRenderer?.dispose(),this._bvhWorkerPool?.dispose();for(const e of[...this._denoisers]){const t=this._denoiserEntries.get(e);t&&(t.references=1),this._releaseDenoiser(e)}this._denoiserCache.clear(),this._weights.clear(),this._events.clear()}}get _initializationError(){return this._pipelineInitError}get _ready(){return!!this._pipeline&&this._uploadedRevision===this._sceneRevision&&!!this._committedScene&&!!this._committedCamera&&!this._disposed}get _temporalRevision(){return this._temporalGlobalRevision}get _temporalLightingRevision(){return this._temporalLightRevision}get _temporalMaterialRevisionVersionValue(){return this._temporalMaterialRevisionVersion}get _temporalMaterialRevisionEntries(){const e=new Map;for(const t of this._committedScene?.meshes??[])for(const a of t.materials)e.set(a.aovId,this._temporalMaterialRevisions.get(a.aovId)??0);return[...e].sort((t,a)=>t[0]-a[0])}get _inputs(){return{scene:this._sceneRevision,camera:this._cameraRevision,value:this._committedCamera}}_register(e){if(this._disposed)throw new Error("Engine is disposed.");this._renders.add(e)}_unregister(e){this._renders.delete(e)}_createTarget(){return this._pipeline?.createTarget(`render-${++this._targetCounter}`)}_releaseTarget(e){this._presented===e&&(this._presented=void 0),this._pipeline?.releaseTarget(e)}_isPresented(e){return!!e&&this._presented===e}_present(e){e.activate(),e.present(),this._presented=e}_notifyError(e){const t=e instanceof Error?e:new Error(String(e));return this._loggedErrorMessages.has(t.message)||(this._loggedErrorMessages.add(t.message),console.error(`Path tracing failed: ${t.message}`,t)),this._reportedErrors.has(t)||(this._reportedErrors.add(t),this._events.emit("error",t)),t}_getWeights(e,t){let a=this._weights.get(e);return a||(a=t(),this._weights.set(e,a),a.catch(()=>{this._weights.get(e)===a&&this._weights.delete(e)})),a}_retainDenoiser(e,t){let a=this._denoiserCache.get(e);if(!a?.value){const r=this._ownDenoiser(t()),n={key:e,references:0,value:r};this._denoiserCache.set(e,n),this._denoiserEntries.set(r,n),a=n}return a.references++,a.value}async _acquireDenoiser(e,t){let a=this._denoiserCache.get(e);if(!a){const r={key:e,references:0},n=this._deviceRevision;r.pending=t().then(s=>{if(n!==this._deviceRevision)throw this._disposeDenoiser(s),this._deviceLossError;return r.value=this._ownDenoiser(s),this._denoiserEntries.set(s,r),s}),this._denoiserCache.set(e,r),a=r}a.references++;try{return a.value??await a.pending}catch(r){throw a.references--,this._denoiserCache.get(e)===a&&this._denoiserCache.delete(e),r}}_ownDenoiser(e){if(this._disposed)throw this._disposeDenoiser(e),new Error("Engine is disposed.");return this._denoisers.add(e),e}_releaseDenoiser(e){const t=this._denoiserEntries.get(e);t&&--t.references>0||(t&&this._denoiserCache.get(t.key)===t&&this._denoiserCache.delete(t.key),this._denoiserEntries.delete(e),this._denoisers.delete(e)&&this._disposeDenoiser(e))}_disposeDenoiser(e){e.kind==="oidn"&&(e.denoiser.auxiliaryDenoisers?.albedo.dispose(),e.denoiser.auxiliaryDenoisers?.normal.dispose()),e.denoiser.dispose()}async _prepareCustomDenoiser(e,t,a){const r=this.device;if(!r)throw new Error("Custom denoising requires WebGPU.");const n=this._customPrepared.get(e);n?.device===r&&n.width===t&&n.height===a||(await e.prepare?.({device:r,width:t,height:a}),this._customPrepared.set(e,{device:r,width:t,height:a}))}async _withCustomDenoiseLease(e,t){const a={tail:Promise.resolve()};this._customDenoiseLeases.set(e,a),this._activeCustomDenoises++;try{return await t()}finally{this._customDenoiseLeases.delete(e);try{await a.tail}finally{this._activeCustomDenoises--}}}get _customDenoiseActive(){return this._activeCustomDenoises>0}_hasCustomDenoiseLease(e){return!!e&&this._customDenoiseLeases.has(e)}get _denoiseDeviceSignal(){return this._disposed?AbortSignal.abort(new Error("Engine is disposed.")):(this._lossController??=new AbortController).signal}_oidnBufferGuides(){const e=this._pipeline?.getOIDNBufferGuides?.();if(!e)throw new Error("OIDN requires a WebGPU engine.");return e}_enqueueDenoise(e,t,a){const r=a&&this._customDenoiseLeases.get(a);if(r){const s=r.tail.then(e);return r.tail=s.catch(()=>{}),s}const n=this._denoiseTail.then(async()=>{const s=this._gpuDevice,o=this._deviceRevision;let l;try{if(!t)return await e();const c=new Promise(u=>{const f=()=>setTimeout(()=>{console.warn("A cancelled denoiser did not settle; continuing without it."),u(void 0)},Vv),h=e().finally(()=>{clearTimeout(d),t.removeEventListener("abort",p)});let d;const p=()=>{d=f()};t.aborted?p():t.addEventListener("abort",p,{once:!0}),l=h});return await Promise.race([l,c])}finally{s&&s===this._gpuDevice&&o===this._deviceRevision&&!this._disposed&&await this._awaitDevice(s.queue.onSubmittedWorkDone()).catch(()=>{})}});return this._denoiseTail=n.catch(()=>{}),n}}const qe=["webgpu","webgl"],Nr={aovs:{key:"aovs",default:[],kind:"execution",backends:qe},aovResolution:{key:"aovResolution",default:"render",kind:"execution",backends:qe},aovSamples:{key:"aovSamples",default:16,kind:"execution",backends:qe},bounces:{key:"bounces",default:3,kind:"image",backends:qe},clamping:{key:"clamping",default:0,kind:"image",backends:qe},bevel:{key:"bevel",default:!0,kind:"image",backends:qe},bevelSamples:{key:"bevelSamples",default:8,kind:"image",backends:qe,submit:i=>$u(i.bevelSamples)},dispersionWavelengths:{key:"dispersionWavelengths",default:3,kind:"image",backends:qe},caustics:{key:"caustics",default:void 0,kind:"image",backends:qe},directLightCandidates:{key:"directLightCandidates",default:4,kind:"image",backends:["webgpu"],submit:i=>i.directLightCandidates==="auto"?"auto":Ys(i.directLightCandidates)},alphaBlendStrategy:{key:"alphaBlendStrategy",default:"stochastic",kind:"image",backends:["webgpu"]},transmissiveOutputAlphaMin:{key:"transmissiveOutputAlphaMin",default:1,kind:"image",backends:qe},samplingPattern:{key:"samplingPattern",default:"sobol",kind:"image",backends:qe},maxSamples:{key:"maxSamples",default:2048,kind:"sample-cap",backends:qe},timeBudgetMs:{key:"timeBudgetMs",default:21,kind:"execution",backends:qe},maxTiles:{key:"maxTiles",default:1/0,kind:"execution",backends:qe},batchSamples:{key:"batchSamples",default:!1,kind:"execution",backends:qe}};[...Object.values(Nr)];function Xv(i,e){return Object.fromEntries(Object.values(Nr).map(t=>[t.key,t.key==="maxSamples"?e:"submit"in t?t.submit(i):i[t.key]]))}function Kv(i,e){const t=Object.values(Nr).filter(a=>a.kind==="image");return JSON.stringify({...Object.fromEntries(t.map(a=>[a.key,i[a.key]])),samples:i.samplingPattern==="zsobol"?i.maxSamples:void 0,...e})}const Zv=["model","weightsBaseUrl","weightsUrl","aux","hdr","hdrTransfer","auxiliaryModelUrls","engine","precision","dynamicTile","maxTileSize","signal"];function Bn(i){return typeof i=="string"&&i.length>0||i instanceof URL}function Jv(i){if(i.weightsUrl!==void 0){if(i.model!==void 0||i.weightsBaseUrl!==void 0)throw new Error("weightsUrl is mutually exclusive with model and weightsBaseUrl.")}else if(i.aux!==void 0||i.hdr!==void 0||i.hdrTransfer!==void 0)throw new Error("aux, hdr and hdrTransfer require weightsUrl.");for(const e of["weightsUrl","weightsBaseUrl"])if(i[e]!==void 0&&!Bn(i[e]))throw new Error(`${e} must be a nonempty string or URL.`);if(i.auxiliaryModelUrls!==void 0){const e=i.auxiliaryModelUrls;if(!e||!Bn(e.albedo)||!Bn(e.normal)||Object.keys(e).some(t=>!["albedo","normal"].includes(t)))throw new Error("auxiliaryModelUrls requires only albedo and normal URLs.")}for(const[e,t]of[["engine",["auto","wgsl","webnn"]],["precision",["auto","fp32","fp16"]],["hdrTransfer",["pu","log"]]])if(i[e]!==void 0&&!t.includes(i[e]))throw new Error(`Unknown OIDN ${e}.`);for(const e of["aux","hdr"])if(i[e]!==void 0&&typeof i[e]!="boolean")throw new Error(`${e} must be boolean.`);if(i.dynamicTile!==void 0&&typeof i.dynamicTile!="boolean"){if(!i.dynamicTile||typeof i.dynamicTile!="object")throw new Error("dynamicTile must be boolean or tile settings.");for(const[e,t]of Object.entries(i.dynamicTile))if(!["minTileSize","initialTileSize","targetTileTimeMs","adjustmentStep"].includes(e)||t!==void 0&&(typeof t!="number"||!Number.isFinite(t)||t<=0))throw new Error(`Invalid dynamicTile ${e}.`)}if(i.model!==void 0&&!["standard","small","cleanAuxLarge"].includes(i.model))throw new Error("Unknown OIDN model.");if(i.maxTileSize!==void 0&&(!Number.isInteger(i.maxTileSize)||i.maxTileSize<1))throw new Error("maxTileSize must be a positive integer.")}function Qv(i){const e={...i};return i.weightsBaseUrl!==void 0&&(e.weightsBaseUrl=String(i.weightsBaseUrl)),i.weightsUrl!==void 0&&(e.weightsUrl=String(i.weightsUrl)),i.auxiliaryModelUrls!==void 0&&(e.auxiliaryModelUrls=Object.freeze({albedo:String(i.auxiliaryModelUrls.albedo),normal:String(i.auxiliaryModelUrls.normal)})),typeof i.dynamicTile=="object"&&(e.dynamicTile=Object.freeze({...i.dynamicTile})),Object.freeze(e)}function e_(i){const e=i.dynamicTile;return JSON.stringify({type:"oidn",...i.weightsUrl===void 0?{model:i.model??"standard",weightsBaseUrl:i.weightsBaseUrl?.toString()}:{weightsUrl:String(i.weightsUrl),aux:i.aux??!0,hdr:i.hdr??!0,hdrTransfer:i.hdrTransfer??"pu"},auxiliaryModelUrls:i.auxiliaryModelUrls&&{albedo:String(i.auxiliaryModelUrls.albedo),normal:String(i.auxiliaryModelUrls.normal)},maxTileSize:i.maxTileSize,engine:i.engine??"auto",precision:i.precision??"auto",dynamicTile:e===!1?!1:{minTileSize:typeof e=="object"?e.minTileSize??256:256,initialTileSize:typeof e=="object"?e.initialTileSize??432:432,targetTileTimeMs:typeof e=="object"?e.targetTileTimeMs??16:16,adjustmentStep:typeof e=="object"?e.adjustmentStep??16:16}})}function ns(i){if(typeof requestAnimationFrame=="function"){const t=requestAnimationFrame(i);return()=>cancelAnimationFrame(t)}const e=setTimeout(()=>i(performance.now()),16);return()=>clearTimeout(e)}let t_;const i_=()=>t_??=Ot(()=>import("./oidnNetwork-CthO7Jw9.js"),__vite__mapDeps([11,12,13,1,4]),import.meta.url);function ic(i){if(!i||typeof i!="object"||i.type!=="jnlm"&&i.type!=="oidn"&&i.type!=="custom")throw new Error("Denoiser type must be jnlm, oidn or custom.");const e=i.type==="jnlm"?["type","schedule",...Object.keys(os)]:i.type==="custom"?["type","schedule","denoiser","aovs"]:["type","schedule",...Zv];for(const t of Object.keys(i))if(!e.includes(t))throw new Error(`Denoiser field ${t} does not belong to ${i.type}.`);if(i.schedule!==void 0&&!["converged","progressive","every-sample"].includes(i.schedule))throw new Error("Unknown denoise schedule.");if(i.type==="jnlm")mc(i);else if(i.type==="custom"){if(vt(i.aovs??[]),!i.denoiser||typeof i.denoiser!="object"||typeof i.denoiser.denoise!="function"||i.denoiser.prepare!==void 0&&typeof i.denoiser.prepare!="function")throw new Error("Custom denoiser must implement denoise and optional prepare.")}else Jv(i)}function a_(i){return i.type==="custom"?Object.freeze({...i,aovs:Object.freeze([...i.aovs??[]])}):i.type!=="oidn"?Object.freeze({...i}):Qv(i)}function Ln(i){return i.type==="custom"?i.denoiser:i.type==="jnlm"?JSON.stringify({type:"jnlm",...Object.fromEntries(Object.entries(os).map(([e,t])=>[e,i[e]??t]))}):e_(i)}class ir{aovs=[];aovResolution="render";_warnedAovResolution=!1;aovSamples=16;maxSamples=2048;bounces=3;clamping=0;samplingPattern="sobol";caustics;directLightCandidates=4;bevel=!0;bevelSamples=8;dispersionWavelengths=3;alphaBlendStrategy="stochastic";transmissiveOutputAlphaMin=1;timeBudgetMs=21;maxTiles=1/0;batchSamples=!1;get allowMultipleSamplesPerFrame(){return this.batchSamples}set allowMultipleSamplesPerFrame(e){this.batchSamples=e}adaptiveResolution=!1;_resolutionScale=1;get resolutionScale(){return this._resolutionScale}set resolutionScale(e){if(this._fixed)throw new Error("Fixed-size renders cannot use resolutionScale.");if(!Number.isFinite(e)||e<=0)throw new Error("resolutionScale must be positive.");e!==this._resolutionScale&&this._cancelAdaptiveFrames(),this._resolutionScale=e}_fallback=null;get fallback(){return this._fallback}set fallback(e){if(e&&(e._engine!==this._engine||e===this||e.fallback))throw new Error("Fallback must be a render on the same engine with no fallback.");if(e&&this._dependents.size)throw new Error("Fallback renders cannot have their own fallback.");this._fallback?._dependents.delete(this),this._fallback=e,e?._dependents.add(this)}_dependents=new Set;_denoiserOptions=null;get denoiser(){return this._denoiserOptions}setDenoiser(e){e!==null&&ic(e);const t=e?a_(e):null,a=this._denoiserOptions;return a===null&&t===null?this._denoiserReady:t&&a&&Ln(t)===Ln(a)&&(t.type!=="custom"||a.type==="custom"&&vt(t.aovs??[])===vt(a.aovs??[]))&&t.schedule===a.schedule&&(t.type!=="oidn"||a.type==="oidn"&&t.signal===a.signal)?this._denoiserReady:(this._denoiserOptions=t,this._refreshDenoiser()??this._denoiserReady)}_denoiserReady=Promise.resolve();_fixed;_target;_status="preparing";_disposed=!1;_busy=!1;_refineOptions;_refillController;_offlineCamera=!1;_input={scene:-1,camera:-1,settings:""};_adaptiveScale=1;_lastScale=1;_frameTime=0;_sampleStart;_frameStart;_sampleScale=1;_frameScale=1;_adaptiveFrames=new Set;_adaptiveFastFrames=0;_events=new Es;get engine(){return this._engine}get denoising(){return!!this._denoisePending}on(e,t){return this._events.on(e,t)}_filter;_filterKey="";_warnedWebGPUFilter=!1;_denoiseController;_filterRevision=0;_filterPending;_temporalAovs;_temporalReflections=!1;_lastConvergeCamera;_lastSequenceOffset;_lastSampleTiles;_temporalFrameSequence=0;_denoiseRevision=0;_denoisePending;_denoisedSamples=0;_lastDenoiseTime=0;_warnedDenoisedReadback=!1;_engine;constructor(e,t={}){if(this._engine=e,t.denoiser!=null&&ic(t.denoiser),"width"in t||"height"in t){if("resolutionScale"in t||!Number.isInteger(t.width)||!Number.isInteger(t.height)||t.width<1||t.height<1)throw new Error("Provide positive integer width and height, or resolutionScale, exclusively.");this._fixed={width:t.width,height:t.height}}const{width:a,height:r,resolutionScale:n,fallback:s,denoiser:o,allowMultipleSamplesPerFrame:l,...c}=t;Object.assign(this,c),c.batchSamples===void 0&&l!==void 0&&(this.batchSamples=l),n!==void 0&&(this.resolutionScale=n),this._adaptiveScale=this._resolutionScale,this._lastScale=this._resolutionScale,this._validate(),this.fallback=s??null,e._register(this),o&&this.setDenoiser(o).catch(u=>this._engine._notifyError(u))}get width(){return this._fixed?.width??(this._target?.getMemory().width||this._size().width)}get height(){return this._fixed?.height??(this._target?.getMemory().height||this._size().height)}get samples(){return this._current?this._target?.getTotalSamplesRendered()??0:0}get converged(){return this.samples>=this.maxSamples}get status(){return!this._current&&this._status!=="error"?this._engine._ready?"converging":"preparing":this._status}get _current(){const e=this._engine._inputs;return e.scene===this._input.scene&&e.camera===this._input.camera&&!this._disposed}get _complete(){return this._current&&!!this._target?.presentationComplete&&!this._target.isFirstFrame()&&this.samples>0}get _presentable(){return this._complete&&(!this._denoisePending||this._denoisedSamples>0||this._schedule()==="converged"&&this.maxSamples>1)}get _exportCrop(){return this._fixed}get _output(){if(this._disposed)throw new Error("Render is disposed.");return this._target}async _readOfflineGeometry(){const e=this._target,t=this._engine._inputs.value;if(!e?.readOfflineGeometry||!t||!this._current||!this._fixed)throw new Error("Offline geometry requires a current fixed-size WebGPU render.");const{width:a,height:r}=e.getMemory(),{width:n,height:s}=this._fixed,o=t.getProjectionMatrix(t.aspect??n/s),l=t.position,c=t.projection==="orthographic"?[-t.transform[8],-t.transform[9],-t.transform[10]]:void 0,u=await e.readOfflineGeometry();return{words:new Uint32Array(u),values:new Float32Array(u),stride:a,rows:r,left:a-n>>1,top:r-s>>1,eye:l,direction:c,focalLength:s*o[5]*.5,apertureRadius:is(t)}}async _captureTemporal(e,t=this._temporalFrameSequence){if(this._disposed)throw new Error("Render is disposed.");if(this._busy||!this._lastConvergeCamera||t!==this._temporalFrameSequence)throw new Error("Temporal push requires a completed converge call for the current accumulation.");if(!this.converged||!this._target?.captureTemporalInput)throw new Error("Temporal push requires a converged WebGPU render.");this._target.activate(),this._engine.display._configure(this),this._target.drawPostProcess(),await this._target.captureTemporalInput(this._temporalAovs??[],e)}_composeExternalDenoiseInput(e){if(!this._target?.composeExternalDenoiseInput)throw new Error("External HDR composition requires WebGPU.");return this._target.activate(),this._engine.display._configure(this),this._target.composeExternalDenoiseInput(e)}_setExternalDenoisedOutput(e,t,a,r){if(!this._target?.setExternalDenoisedOutput)throw new Error("External denoised output requires WebGPU.");this._target.setExternalDenoisedOutput(e,t,a,r)}_attachTemporal(e,t=!1){if(this._temporalAovs)throw new Error("This render is already attached to a temporal denoiser.");const a=this._temporalAovs=Object.freeze([...e]);return this._temporalReflections=t,this.restart(),()=>{this._temporalAovs===a&&(this._temporalAovs=void 0,this._temporalReflections=!1,this.restart())}}get _temporalMetadata(){const e=this._target?.getMemory(),t=this._current&&!this._busy?this._lastConvergeCamera:void 0;return{camera:t,targetCamera:t&&this._targetCamera(t),captureWidth:e?.width,captureHeight:e?.height,sampleSequenceOffset:this._lastSequenceOffset,samples:this.samples,sampleTiles:this._lastSampleTiles,frameSequence:this._temporalFrameSequence,scene:this._engine.scene,cameraSource:this._engine.camera,sceneRevision:this._engine._temporalRevision,lightingRevision:this._engine._temporalLightingRevision}}get gpuSampleTimeMs(){return this._gpuSampleTimeMs}get _gpuSampleTimeMs(){return!this._busy&&this._current?this._target?.getRealtimeSampleTime?.():void 0}get gpuTileTimeMs(){return!this._busy&&this._current?this._target?.getRealtimeTileTime?.():void 0}whenReadyToRefine(){return this._whenReadyToRefine()}_whenReadyToRefine(){if(this._disposed)throw new Error("Render is disposed.");return this._busy?Promise.resolve(!1):this._target?.whenTraceAvailable?.()??Promise.resolve(!1)}get aovSamplesRendered(){return this._current?this._target?.getAovSamples?.()??0:0}_completeFor(e){const t=Kt(e);return t&&this.aovs.includes(t)&&this._target?.aovReady?this._current&&this._target.aovReady(t):this._complete}_restartAovs(){this._target?.activate(),this._target?.restartAovs?.(),this._status="converging"}_refineAov(e){if(this._engine._initializationError)throw this._engine._initializationError;if(!this.aovs.includes(e))throw new Error(`AOV ${e} is not enabled`);if(!this._engine._ready){const s=this._engine._deviceGeneration;return this._engine.init().catch(o=>{this._disposed||s!==this._engine._deviceGeneration||(this._status="error",this._engine._notifyError(o))}),this._status="preparing"}const t=performance.now(),a=this._synchronize();if(!a)return this._status="preparing";const r=a.getAovSamples?.()??0,n=Qc(e)?1:Math.min(this.maxSamples,this.aovSamples,this.aovResolution==="display"&&this._engine.backend==="webgpu"?Xa:1/0);return a.refineAovs?.(this._targetCamera(this._engine._inputs.value),Math.min(n,(a.getAovSamples?.()??0)+1))?((a.getAovSamples?.()??0)>r&&(this._frameTime=Math.max(.001,performance.now()-t),this._frameStart=t,this._frameScale=this._adaptiveScale,this._adaptResolution(!0)),this._status=(a.getAovSamples?.()??0)>=n?"finished":"converging"):this._status="compiling"}_validate(){if(vt(this.aovs),this.aovResolution!=="render"&&this.aovResolution!=="display")throw new Error("Unknown aovResolution.");if(this.aovResolution==="display"&&this._fixed)throw new Error("aovResolution display requires a scale-based render.");if(this.aovResolution==="display"&&this._denoiserOptions?.type==="custom"&&this._denoiserOptions.aovs?.length)throw new Error("Custom denoiser AOV inputs require aovResolution render.");if(!Number.isInteger(this.aovSamples)||this.aovSamples<1)throw new Error("aovSamples must be a positive integer.");if(!Number.isFinite(this.maxSamples)||this.maxSamples<1)throw new Error("maxSamples must be positive.");if(this.dispersionWavelengths!==1&&this.dispersionWavelengths!==3)throw new Error("dispersionWavelengths must be 1 or 3.");const e=this.adaptiveResolution;if(e&&(this._fixed||!Number.isFinite(e.targetFrameMs)||e.targetFrameMs<=0||!Number.isFinite(e.minScale)||e.minScale<=0||e.minScale>this._resolutionScale))throw new Error("adaptiveResolution requires a scale-based render with positive targetFrameMs and minScale <= resolutionScale.")}_size(){if(this._fixed)return this._fixed;const e=this.adaptiveResolution?Math.min(this._adaptiveScale,this._resolutionScale):this._resolutionScale;return{width:Math.max(1,Math.round(this._engine.display.canvas.width*e)),height:Math.max(1,Math.round(this._engine.display.canvas.height*e))}}_targetCamera(e){const t=this._target?.getMemory(),a=this._fixed;if(!t||!a||t.width===a.width&&t.height===a.height)return e;const r=t.width/a.width,n=t.height/a.height,s=e.clone();if(s.transform=e.transform,e.projection==="perspective")s.fov=Math.atan(Math.tan(e.fov*Math.PI/360)*n)*360/Math.PI,s.aspect=(e.aspect??a.width/a.height)*r/n,s.sensorHeight=e.sensorHeight*n;else{const o=(e.left+e.right)/2,l=(e.bottom+e.top)/2;s.left=o+(e.left-o)*r,s.right=o+(e.right-o)*r,s.bottom=l+(e.bottom-l)*n,s.top=l+(e.top-l)*n}return s}_cropOutput(e){const t=this._fixed;if(!t||!e.width||e.width===t.width&&e.height===t.height)return e;const{width:a,height:r}=t,n=new e.data.constructor(a*r*4),s=e.width-a>>1,o=e.height-r>>1;for(let l=0;l<r;l++){const c=((l+o)*e.width+s)*4;n.set(e.data.subarray(c,c+a*4),l*a*4)}return{width:a,height:r,data:n}}_settings(e=this.maxSamples){const t=Xv(this,e);return this.aovResolution==="display"&&this._engine.backend==="webgl"&&(t.aovResolution="render",this._warnedAovResolution||(this._warnedAovResolution=!0,console.warn("Display-resolution AOVs require WebGPU; using render resolution."))),t.batchSamples=this._refineOptions?.batchSamples??t.batchSamples,t.aovs=[...new Set([...this.aovs,...this._denoiserOptions?.type==="custom"?this._denoiserOptions.aovs??[]:[],...this._temporalAovs??[]])],t}_synchronize(e=this.maxSamples,t=!1){this._validate(),this._lastScale!==this._resolutionScale&&(this._adaptiveScale=this._resolutionScale,this._lastScale=this._resolutionScale);const a=this._target??=this._engine._createTarget();if(!a)return;const r=this._settings(e),n=this._size(),s=Kv(r,n),o=this._engine._inputs;return a.setTemporalReflections?.(this._temporalReflections),a.configure(r),a.activate(),a.setRealtimeBatchBudget?.(this._refineOptions?.targetBatchTimeMs??1/0),a.setRealtimeDeferPostProcess?.(!!this._refineOptions?.deferResolve),(!t&&this._offlineCamera||o.scene!==this._input.scene||o.camera!==this._input.camera||s!==this._input.settings)&&(t||(this._offlineCamera=!1),this._lastConvergeCamera=void 0,this._cancelDenoise(),a.restartSamples(),this._sampleStart=this._frameStart=void 0,this._frameTime=0,a.setSize(n.width,n.height),this._input={scene:o.scene,camera:o.camera,settings:s}),a.setOnSampleRendered((l,c,u)=>{this._frameTime=Math.max(u,this._sampleStart===void 0?0:performance.now()-this._sampleStart),this._frameStart=this._sampleStart,this._frameScale=this._sampleScale,this._sampleStart=void 0,this._events.emit("sample",{samples:l,isFirstFrame:c,frameTimeMs:u})}),a}_trace(e,t){this._lastConvergeCamera=void 0,this._sampleStart===void 0&&(this._sampleStart=performance.now(),this._sampleScale=this._adaptiveScale);const a=e.trace(this._targetCamera(this._engine._inputs.value),t);return a&&(this._sampleStart=void 0),a}_adaptResolution(e=!1){if(!this._busy&&this.adaptiveResolution&&this._frameTime>0&&(e?this.aovSamplesRendered>0:this.samples>0)){const{targetFrameMs:t,minScale:a}=this.adaptiveResolution,r=this._frameStart,n=this._frameTime,s=this._frameScale,o=this._resolutionScale,{width:l,height:c}=this._engine.display.canvas;this._frameTime=0;const u=ns(()=>{this._adaptiveFrames.delete(u);const f=this.adaptiveResolution,h=this._engine.display.canvas;if(this._disposed||this._busy||!f||f.targetFrameMs!==t||f.minScale!==a||this._resolutionScale!==o||h.width!==l||h.height!==c)return;const d=Math.max(n,r===void 0?0:performance.now()-r),p=q0(s,d,t,o,this._adaptiveScale,a);if(p>this._adaptiveScale){if(++this._adaptiveFastFrames<4)return;this._adaptiveScale=Math.min(p,this._adaptiveScale*1.25)}else this._adaptiveScale=p;this._adaptiveFastFrames=0});this._adaptiveFrames.add(u)}}_cancelAdaptiveFrames(){for(const e of this._adaptiveFrames)e();this._adaptiveFrames.clear(),this._adaptiveFastFrames=0}refine(e,t){if(this._busy)throw new Error("Cannot refine a render while converge is running.");if(this._disposed)throw new Error("Render is disposed.");this._engine._setRenderError();const a=this._refineOptions;this._refineOptions=t;try{if(t?.targetBatchTimeMs!==void 0&&(!Number.isFinite(t.targetBatchTimeMs)||t.targetBatchTimeMs<=0))throw new RangeError("targetBatchTimeMs must be positive and finite.");return e===void 0?this._refine():this._refineAov(e)}catch(r){return this._engine._setRenderError(this._engine._notifyError(r)),this._status="error"}finally{this._refineOptions=a,this._engine._reportShaderProgress()}}refineUntil(e,t){return this._refineToDeadline(e,t?.signal)}_refineToDeadline(e,t,a,r){this._refillController?.abort();const n=this._refillController=new AbortController;try{this.refine(void 0,a)}catch(l){throw n.abort(),this._refillController===n&&(this._refillController=void 0),l}const s=this._engine.device,o=(l=!1)=>!n.signal.aborted&&!t?.aborted&&!this._disposed&&!this._busy&&s!==void 0&&s===this._engine.device&&(typeof document>"u"||!document.hidden)&&performance.now()<e&&this.batchSamples&&this.status==="converging"&&!this.denoising&&this.samples>0&&this.gpuTileTimeMs!==void 0&&this.gpuTileTimeMs<=this.timeBudgetMs&&this._engine.display.channel==="final"&&(!l||this._engine._isPresented(this._target));return o()?(async()=>{let l;const c=()=>n.abort(),u=()=>{document.hidden&&c()};let f;const h=new Promise(d=>{f=()=>d(!1)});n.signal.addEventListener("abort",f,{once:!0}),t?.addEventListener("abort",c,{once:!0}),typeof document<"u"&&document.addEventListener("visibilitychange",u),Number.isFinite(e)&&(l=setTimeout(c,Math.min(2147483647,Math.max(0,e-performance.now()))));try{for(;o()&&!(!await Promise.race([this._whenReadyToRefine(),h])||(r?.(),!o(!0)));)this.refine(void 0,{targetBatchTimeMs:4,deferResolve:!0})}catch(d){!n.signal.aborted&&!this._disposed&&(this._engine._setRenderError(this._engine._notifyError(d)),this._status="error")}finally{l!==void 0&&clearTimeout(l),t?.removeEventListener("abort",c),n.signal.removeEventListener("abort",f),typeof document<"u"&&document.removeEventListener("visibilitychange",u),this._refillController===n&&(this._refillController=void 0)}})():(this._refillController===n&&(this._refillController=void 0),Promise.resolve())}get _refilling(){return!!this._refillController&&!this._refillController.signal.aborted}_refineUntil(e,t,a,r){return this._refineToDeadline(e,t,a,r)}_refine(){if(this._engine._initializationError)throw this._engine._initializationError;if(this._reloadDenoiser(),!this._engine._ready){const r=this._engine._deviceGeneration;return this._engine.init().catch(n=>{this._disposed||r!==this._engine._deviceGeneration||(this._status="error",this._engine._notifyError(n))}),this._status="preparing"}const e=this._synchronize();if(!e)return this._status="preparing";if(this._fallback&&this.samples===0&&!e.canCompleteSampleWithin(this.timeBudgetMs)&&!this._fallback._complete&&this._fallback._refineOne(),e.activate(),this._denoisePending)return this._status=this.converged?"denoising":"converging";e.setPreserveDenoisedOutput?.(!!this._filter&&this._schedule()!=="converged");const t=this._nextSampleTarget(),a=this.samples<t;return a&&this._trace(e,t)?this._status="compiling":(!a||this.converged)&&e.refineAovs&&!e.refineAovs(this._targetCamera(this._engine._inputs.value))?this._status="compiling":(this._maybeDenoise(!1,t),this._denoisePending?this._status=this.converged?"denoising":"converging":this._filterPending&&this.converged?this._status="preparing":(this._adaptResolution(),this._status=this.converged?"finished":"converging"))}_refineOne(){if(this._busy||this._disposed||!this._engine._ready)return;this._reloadDenoiser();const e=this._synchronize();e&&(e.activate(),this.samples<1&&(this._status=this._trace(e,1)?"compiling":"converging"),this._maybeDenoise(),this._denoisePending||this._adaptResolution())}_schedule(){return this._denoiserOptions?.schedule??"converged"}_nextSampleTarget(){if(!this._filter)return this.maxSamples;if(this._schedule()==="every-sample")return Math.min(this.maxSamples,this.samples+1);if(this._schedule()==="converged")return this.maxSamples;if(this._denoisedSamples===0)return 1;const e=performance.now()-this._lastDenoiseTime;return e>=1e4?Math.min(this.maxSamples,this.samples+1):e<500?this.maxSamples:Math.min(this.maxSamples,Math.max(4,this._denoisedSamples*2))}_reloadDenoiser(){this._refreshDenoiser()?.catch(e=>this._engine._notifyError(e))}_refreshDenoiser(){if(this._disposed)return;const e=this._denoiserOptions,t=e?Ln(e):"";if(t===this._filterKey)return;this._filterKey=t;const a=++this._filterRevision;if(this._cancelDenoise(),this._filter&&this._filter.kind!=="custom"&&this._engine._releaseDenoiser(this._filter),this._target?.invalidateDenoisedOutput(),this._filter=void 0,this._filterPending=void 0,!e)return this._denoiserReady=Promise.resolve();if(e.type==="jnlm")return this._filter=this._engine._retainDenoiser(`jnlm:${t}`,()=>({kind:"jnlm",denoiser:mc(e)})),this._denoiserReady=Promise.resolve();const r=(async()=>{if(await this._engine.init(),this._engine.backend!=="webgpu"){a===this._filterRevision&&!this._warnedWebGPUFilter&&(this._warnedWebGPUFilter=!0,console.warn("This denoiser requires WebGPU; denoising is disabled for this render."));return}if(a!==this._filterRevision||this._disposed)return;if(e.type==="custom"){this._filter={kind:"custom",denoiser:e.denoiser,aovs:e.aovs};return}const{loadOIDNNetwork:n}=await i_(),s=await this._engine._acquireDenoiser(t,async()=>({kind:"oidn",denoiser:await n(this._engine,e)}));if(a!==this._filterRevision||this._disposed){this._engine._releaseDenoiser(s);return}this._filter=s,this._warmDenoiser()})();return this._filterPending=r,this._denoiserReady=r.catch(n=>{if(a===this._filterRevision&&!this._disposed)throw n}).finally(()=>{this._filterPending===r&&(this._filterPending=void 0)})}_warmDenoiser(){const e=this._filter,t=this._filterRevision;if(!e||e.kind!=="oidn")return;const a=e.denoiser,r=[a,a.auxiliaryDenoisers?.albedo,a.auxiliaryDenoisers?.normal],n=this.width,s=this.height;this._engine._enqueueDenoise(async()=>{t!==this._filterRevision||e!==this._filter||this._disposed||await Promise.all(r.map(l=>l?.prepareForImage?.(n,s,{tileOverlap:this._schedule()==="converged"?void 0:80})))}).catch(l=>{t===this._filterRevision&&e===this._filter&&!this._disposed&&this._engine._notifyError(l)})}_cancelDenoise(){this._denoiseController?.abort(),this._denoiseController=void 0,this._denoiseRevision++,this._target?.cancelDenoise?.(),this._denoisePending=void 0,this._denoisedSamples=0}_inputsChanged(e=!1){this._refillController?.abort(),this._cancelDenoise(),e&&this._target?.invalidateTiming?.()}_deviceLost(e){this._refillController?.abort(),this._cancelAdaptiveFrames(),this._cancelDenoise(),this._filterRevision++,this._filter=void 0,this._filterPending=void 0,this._filterKey="",this._target=void 0,this._input={scene:-1,camera:-1,settings:""},this._status=e?"preparing":"error"}_displayChanged(){this._refillController?.abort(),this._cancelDenoise(),this._target?.invalidateDenoisedOutput()}_maybeDenoise(e=!1,t=this._nextSampleTarget()){const a=this._target,r=this._filter;if(!a||!r||this._denoisePending||this.samples<1||this._denoisedSamples===this.samples||!e&&this._schedule()==="converged"&&!this.converged||!e&&this._schedule()==="progressive"&&this.samples<t)return;this._engine.display._configure(this),a.activate(),a.drawPostProcess();const n=++this._denoiseRevision,s=this.samples,o=this._frameStart,l=this._denoiseController=new AbortController,c=this._engine,u=r.kind==="custom"?{...r,denoiser:{denoise:(h,d)=>c._withCustomDenoiseLease(d.signal,()=>r.denoiser.denoise(h,d))}}:r,f=c._enqueueDenoise(async()=>{if(n!==this._denoiseRevision||this._disposed||(a.activate(),this._engine.display._configure(this),n!==this._denoiseRevision||this._disposed)||(a.drawPostProcess(),r.kind==="custom"&&(await this._engine._prepareCustomDenoiser(r.denoiser,this.width,this.height),l.signal.aborted||n!==this._denoiseRevision||this._disposed)))return;const h=await a.performDenoise?.(u,void 0,this._schedule(),l.signal);n!==this._denoiseRevision||this._disposed||h&&(a.activate(),a.drawPostProcess(),this._denoisedSamples=s,this._lastDenoiseTime=performance.now(),o!==void 0&&(this._frameTime=Math.max(this._frameTime,this._lastDenoiseTime-o)))},l.signal);this._denoisePending=f,f.catch(h=>{n===this._denoiseRevision&&!this._disposed&&this._engine._notifyError(h)}).finally(()=>{this._denoisePending===f&&(this._denoiseController=void 0,this._denoisePending=void 0,this._status=this.converged?"finished":"converging",this._adaptResolution())})}async readPixels(e="hdr"){if(this._disposed)throw new Error("Render is disposed.");const t=this._target;if(Ia.includes(e)){const a=e;if(vt(this.aovs),!this.aovs.includes(a))throw new Error(`AOV ${a} is not enabled`);if(!t?.readAov)throw new Error("AOV output is not ready");return t.activate(),this._cropOutput(await t.readAov(a))}return!t||this.samples===0?{width:0,height:0,data:new Float32Array(0)}:(e==="denoised"&&this._denoisedSamples===0&&(this._warnedDenoisedReadback||(this._warnedDenoisedReadback=!0,console.warn("Denoised output is not ready; reading HDR samples instead.")),e="hdr"),t.activate(),this._cropOutput(await t.readOutput(e)))}getAovTexture(e){if(!(this._engine.backend!=="webgpu"||!this._current||!this.aovs.includes(e)||!this.aovSamplesRendered))return this._target?.getAovTexture?.(e)}getOutputTexture(e){if(!(this._engine.backend!=="webgpu"||(e==="hdr"?!this._complete:!this._current||!this._target?.presentationComplete||!this._complete&&!this._target.getAovSamples?.())))return this._target?.getOutputTexture?.(e)}restart(){if(this._disposed)throw new Error("Render is disposed.");this._lastConvergeCamera=void 0,this._lastSampleTiles=void 0,this._refillController?.abort(),this._cancelDenoise(),this._cancelAdaptiveFrames(),this._sampleStart=this._frameStart=void 0,this._frameTime=0,this._target?.restartSamples(),this._status="converging"}dispose(){if(!this._disposed){this._refillController?.abort(),this._disposed=!0,this._events.clear(),this._filterRevision++,this._cancelDenoise(),this._cancelAdaptiveFrames(),this._target&&this._engine._releaseTarget(this._target),this._filter&&this._filter.kind!=="custom"&&this._engine._releaseDenoiser(this._filter),this._target=void 0,this._filter=void 0,this._engine._unregister(this),this._fallback?._dependents.delete(this);for(const e of this._dependents)e._fallback=null;this._dependents.clear()}}async converge(e){return this._converge(e)}async _convergeWithSampleTiles(e,t){return this._converge(e,{...t,targets:t.targets.slice()})}async _converge(e,t){if(this._busy)throw new Error("Converge is already running on this render.");if(this._disposed)throw new Error("Render is disposed.");const a=this._engine._inputs,r=this._engine._deviceGeneration;if(!a.value)throw new Error("Commit engine.scene and engine.camera with engine.update() before converge.");const n=Ya(e.camera??a.value),s=Math.max(1,Math.round(e.samples));if(!Number.isFinite(s))throw new Error("samples must be finite and positive.");const o=Math.max(1,Math.round(e.samplesPerBatch??8)),l=Math.max(0,Math.round(e.sampleSequenceOffset??0)),c=Math.max(1,e.timeoutMs??6e5),u=()=>{if(this._disposed)throw new Error("Render is disposed.");if(this._engine._deviceGeneration!==r)throw this._engine._lostError;if(e.signal?.aborted)throw e.signal.reason??new DOMException("Convergence aborted","AbortError");const p=this._engine._inputs;if(p.scene!==a.scene||p.camera!==a.camera)throw new Error("Engine inputs changed during converge.")};this._refillController?.abort(),this._busy=!0,this._lastConvergeCamera=void 0,this._lastSampleTiles=void 0;const f=()=>this._cancelDenoise();e.signal?.addEventListener("abort",f,{once:!0});let h;const d=performance.now();try{for(await this._engine._awaitDevice(this._engine.init()),u();!this._engine._ready;){if(u(),performance.now()-d>c)throw new Error("Timed out preparing convergence.");await new Promise(m=>setTimeout(m,0))}if(h=this._synchronize(s,!0),this._offlineCamera=!!e.camera,!h)throw new Error("The render target is not ready.");this._cancelDenoise(),h.restartSamples(),this._reloadDenoiser(),await this._engine._awaitDevice(Promise.resolve(this._filterPending)),u();const p=async(m,_,v)=>{u(),this._cancelDenoise(),h.activate(),h.restartSamples(),h.configure({...this._settings(m),batchSamples:!0});let y=e.targetBatchTimeMs&&this._engine.device?1:Math.min(o,m),b=-1,x=performance.now();const P=performance.now();for(;;){if(u(),performance.now()-P>c)throw new Error(`Timed out rendering the offline ${_} pass.`);h.activate(),h.setOfflineRenderOptions({samplesPerBatch:y,deferPostProcess:!0,sampleSequenceOffset:v});const M=h.getTotalSamplesRendered(),w=performance.now();this._status=h.trace(this._targetCamera(n),m)?"compiling":"converging";const S=h.getTotalSamplesRendered();if(S!==b&&(b=S,e.onProgress?.({stage:_,samples:Math.min(S,m),targetSamples:m}),_==="final"&&e.previewIntervalMs!==void 0&&S>0&&S<m&&performance.now()-x>=e.previewIntervalMs&&(h.drawPostProcess(),x=performance.now())),S>=m)break;if(S>M&&this._engine.device?await this._engine._awaitDevice(this._engine.device.queue.onSubmittedWorkDone()):await new Promise(T=>setTimeout(T,0)),e.targetBatchTimeMs&&this._engine.device&&S>M){const T=Math.max(1,Math.min(o,Math.round(e.targetBatchTimeMs*(S-M)/Math.max(1,performance.now()-w))));y=T>y?Math.min(T,y*2):T}}await this._engine._awaitDevice(Promise.resolve(this._engine.device?.queue.onSubmittedWorkDone())),u()};let g={samples:s,averageSamplesPerPixel:s,pilotSamples:0,adaptiveSampling:!1};if(t){if(!this._engine.device||e.adaptiveSampling)throw new Error("Offline sample tiles require a WebGPU final pass.");const{width:m,height:_}=h.getMemory(),v=J0(t,m,_,s);h.activate(),h.setVarianceMoments(!1),h.setAdaptiveSamplingTargets(v),await p(v.maximum,"final",l),g={samples:v.maximum,averageSamplesPerPixel:v.average,pilotSamples:0,adaptiveSampling:!0}}else if(e.adaptiveSampling&&this._engine.device){const m=Math.min(s,Math.max(2,Math.round(e.adaptiveSampling.pilotSamples??8)));h.activate(),h.setVarianceMoments(!0),h.setAdaptiveSamplingTargets(void 0),await p(m,"pilot",l),h.activate();const _=await this._engine._awaitDevice(h.prepareOfflineAdaptiveSampling({...e.adaptiveSampling,maxSamples:s}));_?(h.activate(),h.setVarianceMoments(!1),await p(_.maximumTarget,"final",l+m),g={samples:_.maximumTarget,averageSamplesPerPixel:_.averageTarget,pilotSamples:m,varianceHistory:_.history,adaptiveSampling:!0}):(h.setVarianceMoments(!1),h.setAdaptiveSamplingTargets(void 0),await p(s,"final",l))}else h.activate(),h.setVarianceMoments(!1),h.setAdaptiveSamplingTargets(void 0),await p(s,"final",l);return this._filter&&(e.onProgress?.({stage:"denoising",samples:g.samples,targetSamples:g.samples}),this._status="denoising",this._maybeDenoise(!0),await this._engine._awaitDevice(Promise.resolve(this._denoisePending)),u()),this._lastConvergeCamera=n,this._lastSequenceOffset=l,this._lastSampleTiles=t,this._temporalFrameSequence++,this._status="finished",g}catch(p){throw this._engine._deviceGeneration===r&&(this._status="error"),p}finally{h&&!this._disposed&&this._engine._deviceGeneration===r&&(h.activate(),h.setVarianceMoments(!1),h.setAdaptiveSamplingTargets(void 0),h.setOfflineRenderOptions({samplesPerBatch:0,deferPostProcess:!1,sampleSequenceOffset:0})),e.signal?.removeEventListener("abort",f),this._busy=!1}}}class r_{engine;_active=!1;_activeUntil=-1/0;constructor(e){this.engine=e}get active(){return this._active||performance.now()<this._activeUntil}setActive(e){this._active=e}activateFor(e){this._activeUntil=Math.max(this._activeUntil,performance.now()+Math.max(0,e))}dispose(){this._active=!1,this._activeUntil=-1/0}}const n_=Object.values(Nr).filter(i=>i.kind==="image").map(i=>i.key);function s_(i,e,t,a,r){const n=t?-1/0:e&&i.previousChanged?a:i.lastContinuousChange;return{previousChanged:e&&!t,lastContinuousChange:n,changing:t||a-n<Math.max(0,r)}}function ac(i,e){return JSON.stringify([i.samples,i.width,i.height,i.maxSamples,n_.map(t=>i[t]),i.resolutionScale,i.adaptiveResolution,i.denoiser,i.denoising,i.aovs,i.aovSamples,i.aovResolution,e.canvas.width,e.canvas.height,e.toneMapping,e.toneMappingExposure,e.contrast,e.saturation,e.temperature,e.tint,e.vignette,e.bloomIntensity,e.bloomThreshold,e.bloomRadius,e.hdrOutputEnabled,e.channel,e.shadowCatcherColor,e.shadowCatcherAlpha,e.aovDepthRange,e.aovPositionScale,e.aovMotionScale,e.aovIdComponent])}const o_=5e3;class l_{engine;preview;final;display;select=({changing:e})=>e?"preview":"final";idleMs;coalesceSceneUpdates;_changing=!1;_status="preparing";_events=new Es;_syncs=new Set;_owned=new Set;_policy={previousChanged:!1,lastContinuousChange:-1/0,changing:!1};_running=!1;_busy=!1;_disposed=!1;_cancelScheduled;_refillController;_cancelRefillFrame;_warnedTick=!1;_previewFrameOwner;_presented;_inferenceHoldStart;_lastError;_finishedImage;_motion;_unsubscribe;constructor(e,t={}){this.engine=e;const a=t.sync?Array.isArray(t.sync)?t.sync:[t.sync]:[];for(const r of a)this._checkEngine(r.engine);for(const r of[t.preview,t.final])r instanceof ir&&this._checkEngine(r.engine);this.display=t.display??e.display,this.idleMs=t.idleMs??150,this.coalesceSceneUpdates=t.coalesceSceneUpdates??!1;try{t.preview!==!1&&(this.preview=this._render(t.preview,{resolutionScale:.5,timeBudgetMs:80,adaptiveResolution:{targetFrameMs:80,minScale:.125},bounces:2,bevel:!1,dispersionWavelengths:1,directLightCandidates:2})),this.final=this._render(t.final,{fallback:this.preview??null})}catch(r){for(const n of this._owned)n.dispose();throw r}for(const r of a)this.addSync(r);if(this._unsubscribe=this.final.on("sample",r=>this._events.emit("sample",{...r,preview:!1})),typeof document<"u"){document.addEventListener("visibilitychange",this._visibility);for(const r of this._inputEvents)document.addEventListener(r,this._input,{capture:!0,passive:!0})}}_render(e,t){if(e instanceof ir)return e;const a={...t,...e};e&&"width"in e&&("resolutionScale"in e||delete a.resolutionScale,"adaptiveResolution"in e||delete a.adaptiveResolution);const r=new ir(this.engine,a);return this._owned.add(r),r}_checkEngine(e){if(e!==this.engine)throw new Error("RenderLoop renders and syncs must belong to the same engine.")}_assertAlive(){if(this._disposed)throw new Error("RenderLoop is disposed.")}get changing(){return this._changing}get samples(){return this.status==="previewing"?0:this.final.samples}get status(){return this._status}get lastError(){return this._lastError}on(e,t){return this._events.on(e,t)}addSync(e){this._assertAlive(),this._checkEngine(e.engine),this._syncs.add(e)}removeSync(e){this._syncs.delete(e)}_setStatus(e){if(e!==this._status){const t=this._status;this._status=e,this._events.emit("status",{status:e,previous:t})}return e}_present(e){const t=this.display.present(e);return t&&(this._presented=t),t}tick(){return this._assertAlive(),this._running?(this._warnedTick||(this._warnedTick=!0,console.warn("RenderLoop.tick() is ignored while start() is active.")),this.status):this._tick()}_tick(){try{const e=this._runTick();return this._lastError=void 0,e}catch(e){const t=e instanceof Error?e:new Error(String(e));return t.message!==this._lastError?.message&&console.error(`RenderLoop tick failed: ${t.message}`,t),this._lastError=t,this._cancelRefill(),this._previewFrameOwner=void 0,this._setStatus("error")}}_runTick(){this._cancelRefill();const e=this._refillController=new AbortController;if(this._busy||typeof document<"u"&&document.hidden)return this.status;for(const P of this._syncs)P.update();const t=Kt(this.display.channel),a=P=>P.refine(t,{batchSamples:P.batchSamples&&!this.changing&&P!==this.preview,targetBatchTimeMs:4}),r=P=>t?P.aovSamplesRendered:P.samples,n=this._previewFrameOwner,s=!!n&&(n===this.preview||!n._completeFor(this.display.channel)),o=s&&this.preview?.status==="converging"&&r(this.preview)===0,l=!t&&this.coalesceSceneUpdates&&s&&!!this.preview?.denoising;l?this._inferenceHoldStart??=performance.now():this._inferenceHoldStart=void 0;const c=o||l&&performance.now()-this._inferenceHoldStart<o_;s&&!c&&this.preview&&this._present(this.preview),c||(this._previewFrameOwner=void 0);const u=c?!1:this.engine.update(),f=[...this._syncs].some(P=>P.active);this._policy=s_(this._policy,u,f,performance.now(),this.idleMs),this._changing=this._policy.changing;const h=this.select({changing:this.changing});if(c&&this.preview){if(o){if(a(this.preview)==="error")return this._previewFrameOwner=void 0,this._setStatus("error");(!this.coalesceSceneUpdates||!this.preview.denoising)&&this._present(this.preview)&&(this._previewFrameOwner=void 0)}return this._setStatus("previewing")}const d=h==="preview"&&this.preview?this.preview:this.final,p=!u&&!this.changing;t!=="motion"?this._motion=void 0:this._motion?.render!==d?this._motion={render:d,phase:this._motion?"priming":"moving"}:(!p&&this._motion.phase!=="priming"||!d._completeFor("motion")&&this._motion.phase==="settled")&&(this._motion.phase="moving");const g=this._motion,m=ac(this.final,this.display);if(p&&d===this.final&&this.status==="finished"&&this.final.status==="finished"&&m===this._finishedImage&&(!g||g.phase==="settled"))return this.status;this.status==="finished"&&m!==this._finishedImage&&this.final.samples>0&&this._present(this.final),g?.phase==="moving"&&p&&d._completeFor("motion")&&(d._restartAovs(),g.phase="settling");const _=!t&&p&&d===this.final;let v;_?(d._refineUntil(performance.now()+1e3/60,e.signal,{batchSamples:d.batchSamples,targetBatchTimeMs:4},()=>{([...this._syncs].some(P=>P.active)||this.select({changing:!1})!=="final")&&e.abort()}).then(()=>{!e.signal.aborted&&d.status==="error"&&this._setStatus("error")}),v=d.status):v=a(d),g?.phase==="priming"&&v==="finished"&&(d._restartAovs(),g.phase="settling",v=a(d)),g?.phase==="settling"&&v==="finished"&&(g.phase="settled");const y=!!this.preview&&(d===this.preview&&v==="converging"&&r(d)===0||!t&&this.coalesceSceneUpdates&&this.preview.denoising)&&(d===this.preview||!d._completeFor(this.display.channel)&&d.fallback===this.preview);y?this._previewFrameOwner=d:this._present(d);const b=y||!t&&d===this.preview&&d.denoising||!!this.preview&&this._presented===this.preview,x=v==="error"?"error":b?"previewing":v;return this._finishedImage=x==="finished"?ac(this.final,this.display):void 0,_&&!b&&!e.signal.aborted&&d._refilling?this._cancelRefillFrame=ns(()=>this._cancelRefill()):e.abort(),this._setStatus(x)}_cancelRefill(){this._refillController?.abort(),this._refillController=void 0,this._cancelRefillFrame?.(),this._cancelRefillFrame=void 0}_schedule(){!this._running||this._busy||this._cancelScheduled!==void 0||typeof document<"u"&&document.hidden||(this._cancelScheduled=ns(()=>{this._cancelScheduled=void 0;try{this._tick()}finally{this._schedule()}}))}_inputEvents=["pointerdown","pointermove","pointerup","wheel","keydown","input","change"];_input=()=>{this._cancelRefill()};_visibility=()=>{document.hidden?(this._cancelFrame(),this._cancelRefill()):this._schedule()};_cancelFrame(){this._cancelScheduled?.(),this._cancelScheduled=void 0}start(){this._assertAlive(),this._running=!0,this._schedule()}stop(){this._running=!1,this._cancelFrame(),this._cancelRefill()}async converge(e){if(this._assertAlive(),this._busy)throw new Error("RenderLoop convergence is already running.");this._busy=!0,this._previewFrameOwner=void 0,this._cancelFrame(),this._cancelRefill();try{for(const a of this._syncs)a.update();this.engine.update(),this._setStatus("preparing");const t=await this.final.converge({...e,onProgress:a=>{this._setStatus(a.stage==="denoising"?"denoising":this.final.status),e.onProgress?.(a)}});return this._present(this.final),this._setStatus("finished"),t}catch(t){throw this._setStatus("error"),t}finally{this._busy=!1,this._schedule()}}dispose(){if(!this._disposed){if(this.stop(),this._disposed=!0,this._unsubscribe(),this._events.clear(),this._syncs.clear(),typeof document<"u"){document.removeEventListener("visibilitychange",this._visibility);for(const e of this._inputEvents)document.removeEventListener(e,this._input,!0)}for(const e of this._owned)e.dispose();this._owned.clear()}}}const c_=["position","normal","tangent","skinIndex","skinWeight"];function yi(i){const e=i,t=e.isInterleavedBufferAttribute?e.data.array:i.array,a=e.isInterleavedBufferAttribute?e.data.stride:i.itemSize,r=e.isInterleavedBufferAttribute?e.offset:0;if(!i.normalized&&!i.isFloat16BufferAttribute)return{array:t,stride:a,offset:r};const n=new Float64Array(i.count*i.itemSize);let s=1,o=!1;i.normalized&&(t instanceof Uint8Array||t instanceof Uint8ClampedArray?s=255:t instanceof Uint16Array?s=65535:t instanceof Uint32Array?s=4294967295:t instanceof Int8Array?(s=127,o=!0):t instanceof Int16Array?(s=32767,o=!0):t instanceof Int32Array&&(s=2147483647,o=!0));const l=i.isFloat16BufferAttribute;for(let c=0;c<i.count;c++)for(let u=0;u<i.itemSize;u++){let f=t[c*a+r+u];if(l){const h=f>>10&31,d=f&1023;f=(f&32768?-1:1)*(h===31?d?NaN:1/0:h===0?d*2**-24:(1+d/1024)*2**(h-15))}f/=s,n[c*i.itemSize+u]=o?Math.max(-1,f):f}return{array:n,stride:i.itemSize,offset:0}}function Oi(i,e,t){return i.array[e*i.stride+i.offset+t]}function u_(i){return!!i.isSkinnedMesh||!!i.morphTargetInfluences&&(!!i.geometry.morphAttributes.position?.length||!!i.geometry.morphAttributes.normal?.length)}class f_{geometry;position;normal;tangent;_accepted=[];_next=[];_bones=new Float32Array(0);_boundBones=new Float64Array(0);_temporary=new Float64Array(16);_skin=new Float64Array(16);_vector=new Float64Array(3);_initialized=!1;constructor(e){this.geometry=e;const t=e.attributes.position.count;this.position=new Float32Array(t*3),e.attributes.normal&&(this.normal=new Float32Array(t*3)),e.attributes.tangent&&(this.tangent=new Float32Array(t*Math.min(4,e.attributes.tangent.itemSize)))}matches(e){return this.geometry===e&&this.position.length===e.attributes.position.count*3&&!!this.normal==!!e.attributes.normal&&!!this.tangent==!!e.attributes.tangent&&(!this.tangent||this.tangent.length===e.attributes.position.count*Math.min(4,e.attributes.tangent.itemSize))}update(e){const t=e.geometry,a=e;a.isSkinnedMesh&&a.skeleton.update();const r=this._next;r.length=0,r.push(t,t.morphTargetsRelative);const n=v=>{if(!v){r.push(void 0);return}const y=v,b=y.isInterleavedBufferAttribute?y.data:v;r.push(v,b.array,b.version,v.count,v.itemSize,v.normalized,y.offset,y.data?.stride)};for(const v of c_)n(t.getAttribute(v));for(const v of["position","normal"]){const y=t.morphAttributes[v];if(r.push(y?.length),y)for(const b of y)n(b)}const s=e.morphTargetInfluences;if(r.push(s?.length),s)for(const v of s)r.push(v);if(a.isSkinnedMesh){r.push(a.skeleton,a.skeleton.boneMatrices.length);for(const v of a.bindMatrix.elements)r.push(v);for(const v of a.bindMatrixInverse.elements)r.push(v)}const o=a.isSkinnedMesh?a.skeleton.boneMatrices:void 0;let l=!!o&&o.length!==this._bones.length;if(o&&!l){for(let v=0;v<o.length;v++)if(!Object.is(o[v],this._bones[v])){l=!0;break}}if(this._initialized&&!l&&r.length===this._accepted.length&&r.every((v,y)=>Object.is(v,this._accepted[y])))return!1;const c=yi(t.getAttribute("position")),u=this.normal&&yi(t.getAttribute("normal")),f=this.tangent&&yi(t.getAttribute("tangent")),h=o&&yi(t.getAttribute("skinIndex")),d=o&&yi(t.getAttribute("skinWeight")),p=t.morphAttributes.position?.map(yi),g=t.morphAttributes.normal?.map(yi);if(o){this._bones.length!==o.length&&(this._bones=new Float32Array(o.length),this._boundBones=new Float64Array(o.length)),this._bones.set(o);for(let v=0;v<o.length;v+=16)Nn(this._temporary,o.subarray(v,v+16),a.bindMatrix.elements),Nn(this._boundBones.subarray(v,v+16),a.bindMatrixInverse.elements,this._temporary)}const m=(v,y,b)=>{for(let x=0;x<3;x++){const P=Oi(v,b,x);let M=P;if(s&&y)for(let w=0;w<y.length;w++){const S=s[w]??0;S&&(M+=S*(Oi(y[w],b,x)-(t.morphTargetsRelative?0:P)))}this._vector[x]=M}},_=(v,y,b,x=3)=>{let P=this._vector[0],M=this._vector[1],w=this._vector[2];if(a.isSkinnedMesh){const S=this._skin,T=S[0]*P+S[4]*M+S[8]*w+(b?S[12]:0),C=S[1]*P+S[5]*M+S[9]*w+(b?S[13]:0),B=S[2]*P+S[6]*M+S[10]*w+(b?S[14]:0);if(P=T,M=C,w=B,!b){const U=Math.hypot(P,M,w);U&&(P/=U,M/=U,w/=U)}}v[y*x]=P,v[y*x+1]=M,v[y*x+2]=w};for(let v=0;v<this.position.length/3;v++){if(a.isSkinnedMesh){this._skin.fill(0);for(let y=0;y<4;y++){const b=Oi(h,v,y),x=Oi(d,v,y);if(!x)continue;const P=b*16;for(let M=0;M<16;M++)this._skin[M]+=x*this._boundBones[P+M]}}if(m(c,p,v),_(this.position,v,!0),this.normal&&(m(u,g,v),_(this.normal,v,!1)),this.tangent){for(let b=0;b<3;b++)this._vector[b]=Oi(f,v,b);const y=this.tangent.length/(this.position.length/3);_(this.tangent,v,!1,y),y===4&&(this.tangent[v*4+3]=Oi(f,v,3))}}return this._next=this._accepted,this._accepted=r,this._initialized=!0,!0}}function Ue(i,e){if(!i)return;const t=[i.version,i.image,i.flipY,i.repeat.x,i.repeat.y,i.offset.x,i.offset.y,i.channel,i.wrapS,i.wrapT,i.colorSpace],a=e.get(i);if(a&&dt(a.state,t))return a.texture;const r=d_(i),n=a?.texture??new ht(r);n.image=r,n.source=i,n.flipY=i.flipY,n.uvScale=[i.repeat.x,i.repeat.y],n.uvOffset=[i.offset.x,i.offset.y],n.uvChannel=i.channel===1?1:0;const s=o=>o===1001?"clamp-to-edge":o===1002?"mirrored-repeat":"repeat";return n.wrapS=s(i.wrapS),n.wrapT=s(i.wrapT),n.colorSpace=i.colorSpace==="srgb"?"srgb":i.colorSpace==="srgb-linear"||i.colorSpace===""?"linear":void 0,a?n.markUpdated():n.version=i.version,e.set(i,{texture:n,state:t}),n}function h_(i){const e=i&32768?-1:1,t=i>>10&31,a=i&1023;return t===0?e*Math.pow(2,-14)*(a/1024):t===31?a?NaN:e*(1/0):e*Math.pow(2,t-15)*(1+a/1024)}function d_(i){const e=i.image;if(!e?.data)return e;const t=i.format===1028?1:i.format===1030?2:i.format===1022?3:i.format===1023?4:0;if(!t)throw new Error(`Unsupported Three.js data texture format: ${i.format}`);const a=e.data;if(a.length!==e.width*e.height*t)throw new Error("Three.js data texture length does not match its format and dimensions.");const r=i.type===1016;if(t===4&&!r&&(a instanceof Float32Array||a instanceof Uint8Array||a instanceof Uint8ClampedArray||a instanceof Int32Array))return e;const n=a instanceof Uint8Array||a instanceof Uint8ClampedArray,s=n?new Uint8Array(e.width*e.height*4):new Float32Array(e.width*e.height*4),o=l=>{const c=a[l];return r?h_(c):a instanceof Uint16Array?c/65535:a instanceof Uint32Array?c/4294967295:a instanceof Int8Array?Math.max(-1,c/127):a instanceof Int16Array?Math.max(-1,c/32767):c};for(let l=0;l<e.width*e.height;l++)s[l*4]=o(l*t),s[l*4+1]=t>1?o(l*t+1):0,s[l*4+2]=t>2?o(l*t+2):0,s[l*4+3]=t===4?o(l*t+3):n?255:1;return{width:e.width,height:e.height,data:s}}function On(i,e){if(!i?.image?.data||!i.image.width||!i.image.height)return;const t=e.get(i),a=Ue(i,e);if(t?.state===e.get(i)?.state)return a;const r=a.image.data,{width:n,height:s}=i.image;return a.image={data:i.flipY?r:p_(r,n,s),width:n,height:s},a.flipY=!1,a}function p_(i,e,t){if(t<=1)return i;const a=i.length/t,r=new i.constructor(i.length);for(let n=0;n<t;n++)r.set(i.subarray((t-1-n)*a,(t-n)*a),n*a);return r}function m_(i,e){const t=new Ca;if(i.userData.mutracerShadowCatcher===!0)return t.shadowCatcher=!0,t;if(i.isMeshBasicMaterial){const P=i;return t.unlit=!0,t.baseWeight=0,t.specularWeight=0,t.baseColor=P.color.toArray(),t.emissionColor=t.baseColor,t.emissionLuminance=1,t.map=Ue(P.map,e),t.emissiveMap=t.map,t.alphaMap=Ue(P.alphaMap,e),t.geometryOpacity=P.opacity,t.alphaCutoff=Math.max(0,P.alphaTest),t.alphaMode=P.alphaTest>0?"mask":P.transparent||P.opacity<1||P.alphaMap?"blend":"opaque",t.mapAlphaUsage=t.alphaMode==="opaque"?"opaque":"alpha",t.doubleSided=P.side===2,t}const a=i;t.baseColor=a.color.toArray(),t.emissionColor=a.emissive&&a.emissive.toArray(),t.specularRoughness=a.roughness,t.baseMetalness=a.metalness,t.emissionLuminance=a.emissiveIntensity,t.normalScale=a.normalScale&&a.normalScale.toArray();const r=a.userData.mutracerUvProjection;(r==="triplanar"||r==="spherical"||r==="cylindrical"||r==="none")&&(t.uvProjection=r);const n=a.userData.mutracerUvProjectionScale;if(Array.isArray(n)&&n.length>=2){const P=Math.max(Number(a.userData.mutracerUvReferenceLength)||1,1e-6),M=Math.max(Number(n[0])||1e-6,1e-6),w=Math.max(Number(n[1])||1e-6,1e-6);t.uvProjectionScale=t.uvProjection==="triplanar"?[M/P,w/P]:t.uvProjection==="cylindrical"?[M,w/P]:[M,w]}t.map=Ue(a.map,e),t.alphaMap=Ue(a.alphaMap,e),t.alphaCutoff=Math.max(0,Number.isFinite(a.alphaTest)?a.alphaTest:0),t.emissiveMap=Ue(a.emissiveMap,e),t.normalMap=Ue(a.normalMap,e),t.displacementMap=Ue(a.displacementMap,e);const s=Number(a.displacementBias);Number.isFinite(s)&&(t.displacementBias=s);const o=Number(a.displacementScale);t.displacementScale=Number.isFinite(o)&&(a.displacementMap!=null||o!==1)?o:t.displacementScale;const l=Number(a.userData.mutracerDisplacementStepSize);Number.isFinite(l)&&(t.displacementStepSize=Math.max(0,l));const c=a.userData.mutracerDisplacementUvProjection;(c==="triplanar"||c==="spherical"||c==="cylindrical"||c==="none")&&(t.displacementUvProjection=c);const u=Number(a.userData.mutracerDisplacementUvProjectionScale);Number.isFinite(u)&&(t.displacementUvProjectionScale=Math.max(u,1e-6)),a.roughnessMap&&a.roughnessMap===a.metalnessMap?t.metallicRoughnessMap=Ue(a.roughnessMap,e):(t.roughnessMap=Ue(a.roughnessMap,e),t.metalnessMap=Ue(a.metalnessMap,e));const f=a;if(f.type==="MeshPhysicalMaterial"){t.transmissionWeight=f.transmission,t.transmissionMap=Ue(f.transmissionMap,e),t.specularIor=f.ior;const P=f.metalness===1&&!f.metalnessMap;t.specularWeight=P?1:f.specularIntensity,f.specularColor&&!P&&(t.specularColor=f.specularColor.toArray()),t.coatWeightMap=Ue(f.clearcoatMap,e),t.coatRoughnessMap=Ue(f.clearcoatRoughnessMap,e),t.coatNormalMap=Ue(f.clearcoatNormalMap,e),t.coatNormalScale=f.clearcoatNormalScale.toArray(),t.fuzzColorMap=Ue(f.sheenColorMap,e),t.fuzzRoughnessMap=Ue(f.sheenRoughnessMap,e),P||(t.specularWeightMap=Ue(f.specularIntensityMap,e),t.specularColorMap=Ue(f.specularColorMap,e)),t.coatWeight=f.clearcoat,t.coatRoughness=f.clearcoatRoughness,t.coatIor=1.5,t.coatDarkening=0,t.fuzzWeight=f.sheen,t.fuzzRoughness=f.sheenRoughness,f.sheenColor&&(t.fuzzColor=f.sheenColor.toArray()),f.attenuationColor&&(t.transmissionColor=f.attenuationColor.toArray()),Number.isFinite(f.attenuationDistance)&&(t.transmissionDepth=Math.max(0,f.attenuationDistance))}const h=Number(f.dispersion);t.transmissionDispersionScale=Number.isFinite(h)?Math.max(0,h):0;const d=f;t.thinFilmThickness=Math.min(20,Math.max(0,(d.iridescenceThicknessRange?.[1]??500)/1e3)),t.thinFilmWeight=Math.min(1,Math.max(0,d.iridescence??0)),t.thinFilmIor=Math.min(2.5,Math.max(1,d.iridescenceIOR??1.4));const p=a.userData.mutracerThinFilmMap,g=a.userData.mutracerThinFilmMap??d.iridescenceThicknessMap??void 0;g&&(t.thinFilmMap=Ue(g,e),p||(t.thinFilmThicknessMinimum=Math.min(20,Math.max(0,(d.iridescenceThicknessRange?.[0]??0)/1e3)),t.thinFilmMapChannel="g"));const m=Number(f.anisotropy);if(t.specularRoughnessAnisotropy=Number.isFinite(m)?Math.min(1,Math.max(0,m)):0,f.isMeshPhysicalMaterial){t.specularAnisotropyModel="gltf",t.anisotropyMap=Ue(f.anisotropyMap,e);const P=Number(f.anisotropyRotation);t.specularAnisotropyRotation=Number.isFinite(P)?P:0}const _=a.userData.mutracerOpenPBR,v=_?Pc(_):void 0,y=(P,M,w=0,S=1)=>{const T=Number(P);return Number.isFinite(T)?Math.min(S,Math.max(w,T)):M},b=(P,M)=>{const w=P;return w&&w.length>=3?[y(w[0],M[0]),y(w[1],M[1]),y(w[2],M[2])]:M};if(v){for(const M of["displacementScale","displacementBias","displacementStepSize"]){const w=v[M];typeof w=="number"&&Number.isFinite(w)&&(t[M]=M==="displacementStepSize"?Math.max(0,w):w)}v.specularAnisotropyModel!==void 0&&(ds(v.specularAnisotropyModel),t.specularAnisotropyModel=v.specularAnisotropyModel),v.specularAnisotropy!==void 0&&v.specularAnisotropyModel!=="gltf"&&(t.specularAnisotropyModel="openpbr",t.anisotropyMap=void 0,t.specularAnisotropyRotation=0);for(const M of["coatWeightMap","coatRoughnessMap","fuzzColorMap","fuzzRoughnessMap","specularWeightMap","specularColorMap","anisotropyMap","coatNormalMap"]){const w=v[M];w===null?t[M]=void 0:w instanceof ht?t[M]=w:w&&w.isTexture&&typeof w.clone=="function"&&(t[M]=Ue(w,e))}t.specularAnisotropyRotation=y(v.specularAnisotropyRotation,t.specularAnisotropyRotation,-1/0,1/0),t.coatAnisotropyRotation=y(v.coatAnisotropyRotation,t.coatAnisotropyRotation,-1/0,1/0);const P=v.coatNormalScale;P&&P.length>=2&&(t.coatNormalScale=[y(P[0],t.coatNormalScale[0],-1/0,1/0),y(P[1],t.coatNormalScale[1],-1/0,1/0)]),t.baseWeight=y(v.baseWeight,t.baseWeight),t.baseDiffuseRoughness=y(v.baseDiffuseRoughness,t.baseDiffuseRoughness),t.specularWeight=y(v.specularWeight,t.specularWeight),t.specularColor=b(v.specularColor,t.specularColor),t.transmissionScatter=b(v.transmissionScatter,t.transmissionScatter),t.transmissionScatterAnisotropy=y(v.transmissionScatterAnisotropy,t.transmissionScatterAnisotropy,-.95,.95),t.transmissionDispersionScale=y(v.transmissionDispersionScale,t.transmissionDispersionScale,0,1/0),t.transmissionDispersionAbbeNumber=y(v.transmissionDispersionAbbeNumber,t.transmissionDispersionAbbeNumber,1,100),t.subsurfaceWeight=y(v.subsurfaceWeight,t.subsurfaceWeight),t.subsurfaceColor=b(v.subsurfaceColor,t.subsurfaceColor),t.subsurfaceRadius=y(v.subsurfaceRadius,t.subsurfaceRadius,0,1/0),t.subsurfaceRadiusScale=b(v.subsurfaceRadiusScale,t.subsurfaceRadiusScale),t.subsurfaceScatterAnisotropy=y(v.subsurfaceAnisotropy,t.subsurfaceAnisotropy,-.95,.95),t.coatWeight=y(v.coatWeight,t.coatWeight),t.coatColor=b(v.coatColor,t.coatColor),t.coatRoughness=y(v.coatRoughness,t.coatRoughness),t.coatRoughnessAnisotropy=y(v.coatAnisotropy,t.coatAnisotropy),t.coatIor=y(v.coatIor,t.coatIor,1,2.5),t.coatDarkening=y(v.coatDarkening,t.coatDarkening),t.fuzzWeight=y(v.fuzzWeight,t.fuzzWeight),t.fuzzColor=b(v.fuzzColor,t.fuzzColor),t.fuzzRoughness=y(v.fuzzRoughness,t.fuzzRoughness),"thinWalled"in v&&(t.geometryThinWalled=v.thinWalled===!0),t.thinFilmWeight=y(v.thinFilmWeight,t.thinFilmWeight),t.thinFilmThickness=y(v.thinFilmThickness,t.thinFilmThickness,0,20),t.thinFilmThicknessMinimum=y(v.thinFilmThicknessMinimum,t.thinFilmThicknessMinimum,0,20),v.thinFilmMapChannel!==void 0&&(t.thinFilmMapChannel=["r","g","b","a"][ps(v.thinFilmMapChannel)]),v.thinFilmMap instanceof ht?t.thinFilmMap=v.thinFilmMap:v.thinFilmMap&&v.thinFilmMap.isTexture&&(t.thinFilmMap=Ue(v.thinFilmMap,e)),t.thinFilmIor=y(v.thinFilmIor,t.thinFilmIor,1,2.5)}t.geometryOpacity=a.opacity,t.doubleSided=a.side===2,v&&(t.specularRoughnessAnisotropy=y(v.specularAnisotropy,t.specularRoughnessAnisotropy),t.geometryOpacity=y(v.opacity,t.geometryOpacity));const x=Number(a.userData.mutracerBevelSize);return t.bevelSize=Number.isFinite(x)?Math.max(0,x):0,t.mapAlphaUsage=a.transparent||a.alphaMap||a.alphaTest>0?"alpha":"opaque",t.alphaMode=a.alphaTest>0?"mask":a.transparent||t.geometryOpacity<1||a.alphaMap?"blend":"opaque",a.side===1&&(t.displacementScale=-t.displacementScale,t.displacementBias=-t.displacementBias),t}function Di(i,e=i.itemSize,t=!1){if(t&&i.array instanceof Float32Array&&!i.normalized&&!i.isInterleavedBufferAttribute&&i.itemSize===e&&i.array.length===i.count*e)return i.array;const a=new Float32Array(i.count*e);if(i.array instanceof Float32Array&&!i.normalized){const n=i;if(!n.isInterleavedBufferAttribute&&e===i.itemSize)a.set(i.array.subarray(0,a.length));else{const s=n.isInterleavedBufferAttribute?n.data.stride:i.itemSize,o=n.isInterleavedBufferAttribute?n.offset:0;for(let l=0;l<i.count;l++){const c=l*s+o,u=l*e;for(let f=0;f<e;f++)a[u+f]=i.array[c+f]}}return a}const r=[i.getX,i.getY,i.getZ,i.getW];for(let n=0;n<i.count;n++)for(let s=0;s<e;s++)a[n*e+s]=r[s].call(i,n);return a}function g_(i,e,t,a,r=!1){const n=i.getAttribute("position"),s=i.getAttribute("normal"),o=i.getAttribute("tangent"),l=i.getAttribute("uv"),c=i.getAttribute("uv1"),u=t&&i.getAttribute("color"),f=i.getIndex(),h=f?f.array.length:n.count,d=b=>{const x=Math.trunc(b)||0;return x<0?Math.max(h+x,0):Math.min(x,h)},p=e?d(e.start):0,g=e?d(e.start+e.count):h;let m=Math.max(g-p,0);if(m-=m%3,m===0)return null;const _=r&&!a&&p===0&&m===f?.array.length&&f.array instanceof Uint32Array,v=_?f.array:new Uint32Array(m);if(f&&!_)v.set(f.array.subarray(p,p+m));else if(!f)for(let b=0;b<m;b++)v[b]=p+b;if(a)for(let b=0;b<v.length;b+=3){const x=v[b+1];v[b+1]=v[b+2],v[b+2]=x}const y=new Qt({position:new pe(Di(n,n.itemSize,r),n.itemSize),normal:s&&new pe(Di(s,s.itemSize,r&&!a),s.itemSize),tangent:o&&new pe(Di(o,Math.min(4,o.itemSize),r&&!a),Math.min(4,o.itemSize)),uv:l&&new pe(Di(l,l.itemSize,r),l.itemSize),uv1:c&&new pe(Di(c,c.itemSize,r),c.itemSize),color:u?new pe(Di(u,3,r),3):void 0,indices:new pe(v,1)});return a&&(s&&gf(y),vf(y)),Ec(y),y}function gf(i){const e=i.normal.array;for(let t=0;t<e.length;t++)e[t]=-e[t]}function vf(i){const e=i.tangent;if(e?.itemSize===4)for(let t=3;t<e.array.length;t+=4)e.array[t]*=-1}function rc(){return{updateId:0,textures:new WeakMap,equirectTextures:new WeakMap,materials:new WeakMap,geometries:new WeakMap,materialHooks:new WeakMap,lightHooks:new WeakMap,poseChanged:!1,meshes:new WeakMap,lights:new WeakMap,deformedGeometries:new WeakMap,deformations:new WeakMap,instanceMeshes:new WeakMap,projectionVariants:new Map,warned:new WeakSet}}const Mr=["position","normal","tangent","uv","uv1","color","index"];function v_(i,e){const t=[];for(let a=0;a<Mr.length;a++){const r=Mr[a],n=r==="index"?i.index:i.getAttribute(r);if(!n){t.push(void 0);continue}const s=n,o=s.isInterleavedBufferAttribute?s.data:n;t.push(n,o,e&&a<3?void 0:o.version,o.array,n.count,n.itemSize,n.normalized,s.offset,s.data?.stride)}return t}function __(i,e,t){let a=0;for(let r=0;r<Mr.length;r++){const n=Mr[r],s=n==="index"?i.index:i.getAttribute(n);if(!s){if(e[a++]!==void 0)return!1;continue}const o=s,l=o.isInterleavedBufferAttribute?o.data:s;if(e[a++]!==s||e[a++]!==l||!Object.is(e[a++],t&&r<3?void 0:l.version)||e[a++]!==l.array||!Object.is(e[a++],s.count)||!Object.is(e[a++],s.itemSize)||!Object.is(e[a++],s.normalized)||!Object.is(e[a++],o.offset)||!Object.is(e[a++],o.data?.stride))return!1}return a===e.length}function Ui(i,e,t){const a=i.lights.get(e);if(!a||a.type!==t.type)return i.lights.set(e,t),t;for(const r of Object.keys(t)){const n=a[r],s=t[r];Array.isArray(n)&&Array.isArray(s)&&dt(n,s)||(a[r]=s)}return a}function y_(i,e,t,a=!1){const r=++t.updateId,n=[],s=[],o=t.textures,l=new Set,c=new Map;function u(A,L){let F=c.get(L);if(F===void 0&&(F=Po(L),c.set(L,F)),!(A.base===L&&A.hash===F&&au(L,A.parameters))){for(const G of Ao)A.material[G]=L[G];A.autoUvProjection&&(A.material.uvProjection="triplanar"),A.autoDisplacementUvProjection&&(A.material.displacementUvProjection="triplanar"),A.parameters=ru(L),A.hash=F,A.base=L}}function f(A,L,F,G){if(!F&&!G)return L;let Z=t.projectionVariants.get(A);Z||(Z=new Map,t.projectionVariants.set(A,Z));const q=`${+F}:${+G}`;let X=Z.get(q);return X||(X={material:new Ca,parameters:[],autoUvProjection:F,autoDisplacementUvProjection:G},Z.set(q,X)),u(X,L),X.material}function h(A){if(!e.convertMaterial)return;let L=t.materialHooks.get(A);return(!L||L.version!==A.version)&&(L={version:A.version,value:e.convertMaterial(A)},t.materialHooks.set(A,L)),L.value}function d(A){if(!e.convertLight)return;const L=A.userData.mutracerVersion,F=typeof L=="number"?L:void 0;let G=t.lightHooks.get(A);return(!G||G.version!==F)&&(G={version:F,value:e.convertLight(A)},t.lightHooks.set(A,G)),G.value}function p(A){const L=h(A);if(L!==void 0)return L;const F=t.materials.get(A);if(l.has(A))return F.material;const G=m_(A,o),Z=Po(G);let q=G;if(F){if(F.hash!==Z){for(const X of Ao)F.material[X]=G[X];F.hash=Z}q=F.material}else t.materials.set(A,{material:q,hash:Z});return l.add(A),q}function g(A){return A.isMesh}function m(A){return A.isDirectionalLight}function _(A){return A.isAmbientLight}function v(A){return A.isRectAreaLight}function y(A){return A.type==="PointLight"}function b(A){return A.type==="SpotLight"}i.updateMatrixWorld(!0),i.traverseVisible(A=>{if(A.isLight){const L=d(A);if(L!==void 0){L!==null&&s.push(L);return}}if(g(A)){if(A.userData.viewerEnvironment||A.userData.viewerRealtimeDisplacement)return;const L=Array.isArray(A.material)?A.material:[A.material];if(L.some(F=>h(F)===null))return;if(!A.geometry)console.warn(A,"must have a geometry property");else if(L.some(F=>h(F)===void 0&&!F.isMeshStandardMaterial&&!F.isMeshBasicMaterial&&F.userData.mutracerShadowCatcher!==!0))console.warn(A,"must use MeshStandardMaterial or MeshBasicMaterial in order to be rendered.");else{const F=A,G=A.isBatchedMesh||F.isInstancedMesh&&(!!F.morphTexture||A.isSkinnedMesh);G&&!t.warned.has(A)&&(console.warn("MuTracer: BatchedMesh, instanced morph targets and skinned instancing are not supported; converting as an ordinary mesh.",A),t.warned.add(A));const Z=F.isInstancedMesh&&!G;let q,X=!1;!G&&u_(A)&&(q=t.deformations.get(A),q?.matches(A.geometry)||(q=new f_(A.geometry),t.deformations.set(A,q),t.deformedGeometries.delete(A)),X=q.update(A),t.poseChanged||=X);const me=L,be=me.length>1&&A.geometry.groups.length?A.geometry.groups:[{start:0,count:1/0,materialIndex:0}];let J=q?t.deformedGeometries.get(A):t.geometries.get(A.geometry);(!J||J.checkedAt!==r)&&((!J||!__(A.geometry,J.state,!!q))&&(J={state:v_(A.geometry,!!q),groups:new Map,checkedAt:r},q?t.deformedGeometries.set(A,J):t.geometries.set(A.geometry,J)),J.checkedAt=r);const Ee=J;be.forEach((ce,K)=>{const We=Number.isFinite(ce.count)?ce.count:A.geometry.getIndex()?.count??A.geometry.getAttribute("position").count,ke=me[ce.materialIndex??0],oe=ke.vertexColors===!0,ge=ke.side===1,et=`${ce.start}:${We}:${oe}:${ge}`;let W=Ee.groups.get(et);const fe=!W;if(!W){const xe=g_(A.geometry,{start:ce.start,count:We},oe,ge,a&&!q);if(!xe)return;W=xe,Ee.groups.set(et,W)}if(q&&(X||fe||t.meshes.get(A)?.get(K)?.geometry!==W)){if(W.dynamic=!0,W.position.array.set(q.position),q.normal)W.normal.array.set(q.normal),ge&&gf(W);else{const xe=W.normal;Mc(W),xe.array.set(W.normal.array),W.normal=xe}q.tangent&&W.tangent&&(W.tangent.array.set(q.tangent),ge&&vf(W)),A.geometry.getAttribute("tangent")||ih(W),Ec(W),fe||zd(W)}let Pe=p(ke);const te=Pe,je=!W.uv&&te.uvProjection==="none"&&!!(te.map||te.normalMap||te.emissiveMap||te.metallicRoughnessMap||te.roughnessMap||te.metalnessMap||te.thinFilmMap||te.coatWeightMap||te.coatRoughnessMap||te.fuzzColorMap||te.fuzzRoughnessMap||te.specularWeightMap||te.specularColorMap||te.anisotropyMap||te.coatNormalMap),it=!W.uv&&!!te.displacementMap&&te.displacementUvProjection==="none",Oe=Z?F.count:1;if(Z){let xe=t.instanceMeshes.get(A);xe||(xe=new Map,t.instanceMeshes.set(A,xe));const he=f(ke,te,je,it);let Q=xe.get(K);Q||(Q=new At(W,he,{count:Oe}),Q.transform=A.matrixWorld.elements.slice(),xe.set(K,Q)),Q.geometry=W,Q.materials[0]!==he&&(Q.materials=[he]);let at=Q.count!==Oe;Q.transforms.length<Oe*16&&(Q.transforms=new Float32Array(Oe*16),at=!0);const Ke=F.instanceColor;let ct=!1;if(Ke){(!Q.colors||Q.colors.length<Oe*3)&&(Q.colors=new Float32Array(Oe*3));for(let we=0;we<Oe;we++)for(let ue=0;ue<3;ue++){const He=Math.fround(ue===0?Ke.getX(we):ue===1?Ke.getY(we):Ke.getZ(we));Object.is(Q.colors[we*3+ue],He)||(Q.colors[we*3+ue]=He,ct=!0)}}else Q.colors=void 0;Q.count=Oe;const _t=F.instanceMatrix;for(let we=0;we<Oe;we++)for(let ue=0;ue<16;ue++){const He=Math.fround(_t.array[we*_t.itemSize+ue]);Object.is(Q.transforms[we*16+ue],He)||(Q.transforms[we*16+ue]=He,at=!0)}for(let we=0;we<16;we++)Q.transform[we]=A.matrixWorld.elements[we];at&&Q.markTransformsUpdated(),ct&&Q.markColorsUpdated(),Q.name=A.name||`Mesh ${n.length+1}${be.length>1?`.${K+1}`:""}`,Oe>0&&(n.push(Q),e.onMeshConverted?.(Q,A,ce,K))}else{Pe=f(ke,te,je,it);let xe=t.meshes.get(A);xe||(xe=new Map,t.meshes.set(A,xe));let he=xe.get(K);he||(he=new xc(W,Pe),he.transform=A.matrixWorld.elements.slice(),xe.set(K,he)),he.geometry=W,he.materials[0]!==Pe&&(he.materials=[Pe]),he.name=A.name||`Mesh ${n.length+1}${be.length>1?`.${K+1}`:""}`;for(let Q=0;Q<16;Q++)he.transform[Q]=A.matrixWorld.elements[Q];n.push(he),e.onMeshConverted?.(he,A,ce,K)}})}}else if(m(A)){const L=new gh({color:A.color.toArray(),intensity:A.intensity});L.transform=Array.from(L.transform),L.position=A.getWorldPosition(A.position.clone()).toArray(),L.lookAt(A.target.getWorldPosition(A.target.position.clone()).toArray()),s.push(Ui(t,A,L))}else if(v(A)){const L=A.matrixWorld.clone(),F=A.getWorldQuaternion(A.quaternion.clone()).normalize(),G=A.getWorldPosition(A.position.clone()),Z=L.elements,q=Math.hypot(Z[0],Z[1],Z[2]),X=Math.hypot(Z[4],Z[5],Z[6]),me=new _h({size:[A.width*q,A.height*X],color:A.color.toArray(),intensity:A.intensity});L.compose(G,F,A.scale.clone().set(1,1,1)),me.transform=L.elements.slice(),s.push(Ui(t,A,me))}else if(b(A)){const L=A.getWorldPosition(A.position.clone()),F=A.target.getWorldPosition(A.target.position.clone()),G=A.angle*180/Math.PI,Z=A.userData.mutracerIesProfile;if(Z!=null&&!(Z instanceof Mh))throw new Error(`THREE.SpotLight "${A.name||"<unnamed>"}" has an invalid mutracerIesProfile`);const q=new bh({color:A.color.toArray(),intensity:A.intensity,radius:A.userData.mutracerRadius??.01,innerAngle:G*(1-A.penumbra),outerAngle:G,iesProfile:Z});q.transform=Array.from(q.transform),q.position=L.toArray(),q.lookAt(F.toArray());const X=-(A.userData.mutracerIesRotation??0)*Math.PI/180;X&&Xf(q.transform,q.transform,X),s.push(Ui(t,A,q))}else if(y(A)){const L=A.matrixWorld.elements,F=[L[12],L[13],L[14]];s.push(Ui(t,A,Object.assign(new yh({color:A.color.toArray(),intensity:A.intensity,radius:A.userData.mutracerRadius??.25}),{transform:[1,0,0,0,0,1,0,0,0,0,1,0,...F,1]})))}else _(A)&&s.push(Ui(t,A,new mh({color:A.color.toArray(),intensity:A.intensity})))});const x=i.environment,P=e.environment??On(x,t.equirectTextures),M=e.environment??x,w=M&&P?Ui(t,M,new Sh({map:P,intensity:i.environmentIntensity})):void 0;w&&(w.transform=i.matrix.clone().makeRotationFromEuler(i.environmentRotation).elements.slice(),s.push(w));const S=i.userData.mutracerGroundedSkybox,T=S&&(S.texture instanceof ht?S.texture:On(S.texture,t.equirectTextures));let B=i.userData.mutracerHiddenBackground===!0?[0,0,0,0]:S&&T?{type:"GroundedSkybox",map:T,height:S.height,radius:S.radius,groundHeight:S.groundHeight,center:S.center,rotation:S.rotation,intensity:S.intensity}:i.background?i.background.isColor?[...i.background.toArray(),1]:i.background===i.environment&&w?w.map:On(i.background,t.equirectTextures):void 0;const U=i.backgroundRotation,D=!!U&&(U.x!==0||U.y!==0||U.z!==0),z=i.backgroundIntensity??1;B instanceof ht&&(D||z!==1)&&(B={type:"Equirect",map:B,transform:D?i.matrix.clone().makeRotationFromEuler(U).elements.slice():void 0,intensity:z!==1?z:void 0});const R=t.background;Array.isArray(B)&&Array.isArray(R)&&dt(B,R)?B=R:B&&R&&!Array.isArray(B)&&!Array.isArray(R)&&!(B instanceof ht)&&!(R instanceof ht)&&B.type===R.type&&(dt(Ei(B).slice(1),Ei(R).slice(1))||Object.assign(R,B),B=R),t.background=B;const k=new Set(n.flatMap(A=>A.materials));for(const[A,L]of t.projectionVariants){for(const[F,G]of L)k.has(G.material)||L.delete(F);L.size||t.projectionVariants.delete(A)}return{background:B,meshes:n,lights:s}}function Dn(i,e){if(!i||!e.getPolarAngle||!e.getAzimuthalAngle)return;i.parent?.updateWorldMatrix(!0,!1);const t=[i,e.update,i.parent,...i.position.toArray(),...i.quaternion.toArray(),...i.scale.toArray(),...i.up.toArray(),i.zoom,...i.parent?.matrixWorld.elements??[]];for(const[a,r]of Object.entries(e)){if(a.startsWith("_")||a==="state")continue;const n=r;n?.isVector3?t.push(a,...n.toArray()):(typeof r=="number"||typeof r=="boolean"||typeof r=="string")&&t.push(a,r)}return t}class b_ extends r_{_options;_shareStaticGeometry=!1;scene;_camera;_store=rc();_disposed=!1;_started=!1;_gestureChanged=!1;_cameraState=[];_lastUpdate;_idleControlsState;_start=()=>{this._started=!0,this._gestureChanged=!1};_end=()=>{this._started=!1};constructor(e,t={}){super(e),this._options=t,t.scene&&(this.scene={meshes:[],lights:[]}),t.controls?.addEventListener("start",this._start),t.controls?.addEventListener("end",this._end)}update(){if(this._disposed)throw new Error("THREESync has been disposed");const e=performance.now(),t=this._options.controls,a=this._options.camera,r=this._lastUpdate===void 0?0:Math.max(0,(e-this._lastUpdate)/1e3),n=Math.min(.1,r);this._lastUpdate=e;let s=!1,o=!1;if(t&&this._options.updateControls!==!1){const c=Dn(a,t);if(!((!this._started||!this._gestureChanged)&&!t.autoRotate&&c&&this._idleControlsState&&dt(c,this._idleControlsState))){this._idleControlsState=void 0;const f=a?.position.clone(),h=a?.quaternion.clone(),d=a?.zoom,p=t.target?.clone(),g=t.dampingFactor,m=t.enableDamping&&g!==void 0&&g>=0&&g<=1?1-Math.pow(1-g,r*60):void 0;m!==void 0&&(t.dampingFactor=m);try{s=!!t.update(n)}finally{m!==void 0&&(t.dampingFactor=g)}if(!this._started&&!t.autoRotate&&t.enableDamping&&f&&a&&t.target){const _=m?g/m:1,v=f.distanceTo(a.position)*_,y=Math.abs(Math.log(a.zoom/d))*_,b=v>0||a.zoom!==d||!!(c&&(!h.equals(a.quaternion)||!p.equals(t.target)));if((s||b)&&v<5e-4*a.position.distanceTo(t.target)&&y<5e-4){t.enableDamping=!1;try{t.update(0)}finally{t.enableDamping=!0}s=!1,o=!0}c&&(o||!s&&!b)&&(this._idleControlsState=Dn(a,t))}else c&&!this._started&&!t.autoRotate&&!s&&(this._idleControlsState=Dn(a,t))}}if(this._store.poseChanged=!1,this._options.scene&&this.scene){const c=y_(this._options.scene,this._options,this._store,this._shareStaticGeometry);dt(this.scene.meshes,c.meshes)||(this.scene.meshes=c.meshes),dt(this.scene.lights,c.lights)||(this.scene.lights=c.lights),this.scene.background=c.background,this.engine.scene=this.scene}let l=!1;if(a){a.updateWorldMatrix(!0,!1);const c=_f(a),u=Ei(c).slice(1);l=this._cameraState.length>0&&!dt(u,this._cameraState),this._cameraState=u,this._camera?this._camera.copy(c):this._camera=c,this.engine.camera=this._camera}this._started&&(s||l)&&(this._gestureChanged=!0),this.setActive(this._started&&this._gestureChanged||s||this._store.poseChanged||l&&!o)}dispose(){this._disposed||(this._options.controls?.removeEventListener("start",this._start),this._options.controls?.removeEventListener("end",this._end),this._store=rc(),this._idleControlsState=void 0,this._disposed=!0,super.dispose())}}function _f(i,e={}){const t=i.fov?new Sa({projection:"perspective",fov:i.fov,aspect:i.aspect,near:i.near,far:i.far}):new Sa({projection:"orthographic",left:i.left,right:i.right,bottom:i.bottom,top:i.top,near:i.near,far:i.far});i.updateWorldMatrix(!0,!1),t.zoom=i.zoom,t.transform=i.matrixWorld.elements.slice();const a=i;if(a.isPerspectiveCamera){a.focus>0&&(t.focusDistance=a.focus);const r=a.getFilmHeight();r>0&&(t.sensorHeight=r)}return e.fStop!==void 0&&(t.fStop=e.fStop),e.focusDistance!==void 0&&(t.focusDistance=e.focusDistance),e.metersPerUnit!==void 0&&(t.metersPerUnit=e.metersPerUnit),t}const nc=64,Un="./oidn/";let Se=null,Tt=!1,xa=()=>{};const x_=8;function S_(i,e){const t=document.createElement("canvas");return t.className="mt-canvas",t.style.opacity="0",t.style.transition="opacity .3s ease-out",e.after(t),{canvas:t,ctx:t.getContext("2d"),has:!1,on:!1}}const M_=[.01,.05,.1,.25,.5,.75,.9,.95,.99],wr=33;let ss=[0,1,2].map(()=>Array.from({length:wr},(i,e)=>Math.min(1,e/(wr-1)*1.4))),Ha=null;const Mi=document.createElement("canvas");Mi.width=64;Mi.height=36;const sc=Mi.getContext("2d",{willReadFrequently:!0});function oc(i){sc.drawImage(i,0,0,Mi.width,Mi.height);const e=sc.getImageData(0,0,Mi.width,Mi.height).data,t=e.length/4;return[0,1,2].map(a=>{const r=new Float32Array(t);for(let n=0;n<t;n++)r[n]=e[n*4+a]/255;return r.sort(),M_.map(n=>r[Math.min(t-1,Math.floor(n*t))])})}function w_(i,e){const t=[0,...i,1],a=[0,...e,1];for(let r=1;r<t.length;r++)t[r]<=t[r-1]&&(t[r]=t[r-1]+1e-4),a[r]=Math.max(a[r],a[r-1]);return Array.from({length:wr},(r,n)=>{const s=n/(wr-1);let o=1;for(;o<t.length-1&&t[o]<s;)o++;const l=cc((s-t[o-1])/(t[o]-t[o-1]),0,1),c=a[o-1]+l*(a[o]-a[o-1]);return cc(c,s*.8,Math.min(1,s*2.4))})}const lc="mt-preview-tone";let zn=[];function kn(){if(!zn.length){const i="http://www.w3.org/2000/svg",e=document.createElementNS(i,"svg");e.setAttribute("width","0"),e.setAttribute("height","0"),e.style.position="absolute";const t=document.createElementNS(i,"filter");t.id=lc,t.setAttribute("color-interpolation-filters","sRGB");const a=document.createElementNS(i,"feComponentTransfer");zn=["feFuncR","feFuncG","feFuncB"].map(r=>{const n=document.createElementNS(i,r);return n.setAttribute("type","table"),a.append(n),n}),t.append(a),e.append(t),document.body.append(e)}return zn.forEach((i,e)=>i.setAttribute("tableValues",ss[e].map(t=>t.toFixed(4)).join(" "))),`url(#${lc})`}function A_(i,e){const t=i.hold,a=i.canvas,r=e===i.loop.preview,n=e===i.loop.final;if(a.style.filter=r?kn():"",r)Ha=oc(a);else if(n&&i.loop.final.converged&&Ha){const l=oc(a),c=Ha;ss=ss.map((u,f)=>{const h=w_(c[f],l[f]);return u.map((d,p)=>d*.5+h[p]*.5)}),Ha=null,kn()}const s=i.loop.final,o=s._denoisedSamples??s.samples;if(n&&!s.converged&&o<x_){t.has&&!t.on&&(t.on=!0,t.canvas.style.transition="none",t.canvas.style.opacity="1");return}t.on&&(t.on=!1,t.canvas.style.transition=n?"opacity .3s ease-out":"none",t.canvas.style.opacity="0"),(t.canvas.width!==a.width||t.canvas.height!==a.height)&&(t.canvas.width=a.width,t.canvas.height=a.height),t.ctx.filter=r?kn():"none",t.ctx.drawImage(a,0,0),t.ctx.filter="none",t.has=!0}const cc=(i,e,t)=>Math.min(t,Math.max(e,i));function yf(i,e,t,a,r){const n=document.createElement("canvas");n.className="mt-canvas",n.style.visibility="hidden",i.prepend(n);const s=new Yv({canvas:n}),o=t.clone(),l=()=>{t.updateMatrixWorld();const T=t.matrixWorld.elements,C=o.matrix.elements;(T.some((U,D)=>Math.abs(U-C[D])>1e-7)||o.fov!==t.fov||o.aspect!==t.aspect||o.near!==t.near||o.far!==t.far||o.zoom!==t.zoom||o.focus!==t.focus||o.filmGauge!==t.filmGauge)&&(o.copy(t,!1),o.matrix.copy(t.matrixWorld),o.matrixAutoUpdate=!1,o.updateMatrixWorld(!0))};o.matrixAutoUpdate=!1,o.matrix.copy(t.matrixWorld),o.updateMatrixWorld(!0);const c=new b_(s,{scene:e,camera:o,controls:a,updateControls:!1,convertMaterial:T=>T.isMeshStandardMaterial?void 0:null}),u=c.update.bind(c);c.update=r?()=>{if(l(),Tt)return u();const T=r();try{u()}finally{T()}}:()=>{l(),u()};const f=Math.min(devicePixelRatio,2),h=new l_(s,{sync:c,coalesceSceneUpdates:!0,preview:{resolutionScale:f>=2?.75:1,timeBudgetMs:80,adaptiveResolution:{targetFrameMs:80,minScale:.5},maxSamples:1,bounces:6,bevel:!1,dispersionWavelengths:1,directLightCandidates:2,denoiser:{type:"jnlm",schedule:"every-sample"}},final:{maxSamples:nc,bounces:6,resolutionScale:f>=2?.75:1,batchSamples:!0,denoiser:{type:"jnlm",schedule:"progressive"}}}),d={engine:s,loop:h,sync:c,canvas:n,ready:!1,hold:S_(i,n),ro:new ResizeObserver(()=>g()),tDispose:()=>{},tWarm:()=>{}},p=s.display.present.bind(s.display);s.display.present=(T=>{const C=p(T);return C&&Tt&&A_(d,C),C});function g(){s.display.setSize(Math.max(1,Math.round(i.clientWidth*f)),Math.max(1,Math.round(i.clientHeight*f)))}d.ro.observe(i),g();const m=()=>{!d.ready&&h.samples>0&&(d.ready=!0,Tt||h.stop()),Tt&&xa(`MuTracer(${s.backend??"…"}) ${L_(h.status)} · ${h.samples}/${nc} 샘플`)};h.on("status",m),h.on("sample",m),s.display.toneMapping="agx",s.display.toneMappingExposure=bf*1.5,s.init().then(()=>{s.backend==="webgpu"&&(h.final.setDenoiser({type:"oidn",model:"standard",schedule:"every-sample",weightsBaseUrl:Un}).catch(T=>console.warn("[MuTracer] OIDN",T)),h.preview?.setDenoiser({type:"oidn",model:"small",schedule:"every-sample",weightsBaseUrl:Un}).catch(T=>console.warn("[MuTracer] OIDN",T)))}).catch(T=>xa(`MuTracer 시작 실패: ${T?.message??T}`));let _=null,v=!1,y=null,b=null;const x=()=>{if(b){try{b.td.dispose()}catch{}try{b.render.dispose()}catch{}b=null}};let P=!1;async function M(T=!1){const{TemporalDenoiser:C}=await Ot(async()=>{const{TemporalDenoiser:R}=await import("./temporal-HFl1DMc9.js");return{TemporalDenoiser:R}},__vite__mapDeps([14,13,1,4]),import.meta.url);h.stop(),x(),_=null;let B=0,U="";const D=performance.now();let z=0;$t.times=[];try{for(;;){const R=Math.max(1,Math.round(n.width*nt.scale)),k=Math.max(1,Math.round(n.height*nt.scale));if(!b||b.w!==R||b.h!==k){x();const q=new ir(s,{width:R,height:k,maxSamples:nt.samples,bounces:6,bevel:!1,dispersionWavelengths:1,directLightCandidates:2}),X=new C(s,{mode:"interactive",historyRadius:nt.history,denoiser:{type:"oidn",model:nt.model,weightsBaseUrl:Un}});X.attach(q),b={render:q,td:X,w:R,h:k,i:0}}const A=performance.now();l();const L=_f(o);_?_.copy(L):_=L,await b.render.converge({samples:nt.samples,sampleSequenceOffset:b.i*nt.samples,camera:_}),b.i++;const F=performance.now();await b.td.push(b.render);const G=performance.now();for await(const q of b.td.drain()){if(T)continue;const X=s.display.present(q);$t.shown+=X?1:0,$t.drained++}if(z++,T){P=!0;break}z%10===0&&xa(`MuTracer(webgpu) 움직이는 중 · 시간축 노이즈 제거 · 초당 ${(z/((performance.now()-D)/1e3)).toFixed(0)}장`),$t.times.push([Math.round(F-A),Math.round(G-F),Math.round(performance.now()-G)]),$t.times.length>120&&$t.times.shift();const Z=o.matrix.elements.join();if(B=Z===U?B+1:0,U=Z,!v&&B>=2||!Tt||!nt.on)break}}catch(R){console.warn("[MuTracer] 시간축 노이즈 제거 — 끄고 미리보기로",R),nt.on=!1,x()}finally{T?x():($t.frames=z,$t.ms=performance.now()-D,$t.plan=b?.td.plan??null),Tt&&h.start()}}const w=()=>{v=!0,nt.on&&Tt&&d.ready&&s.backend==="webgpu"&&!y&&(y=M().finally(()=>{y=null}))},S=()=>{v=!1};return d.tWarm=()=>{nt.on&&!P&&Tt&&d.ready&&s.backend==="webgpu"&&!y&&h.status==="finished"&&(y=M(!0).finally(()=>{y=null}))},h.on("status",()=>d.tWarm()),a.addEventListener("start",w),a.addEventListener("end",S),d.tDispose=()=>{a.removeEventListener("start",w),a.removeEventListener("end",S),x()},h.start(),window.__mutracer={engine:s,sync:c,loop:h,temporal:()=>({cfg:nt,stats:$t,running:!!y}),temporalCfg:nt},d}const nt={on:(()=>{try{return localStorage.getItem("planfit.mtTemporal")==="1"}catch{return!1}})(),samples:1,scale:1,history:8,model:"small"},$t={frames:0,ms:0,plan:null,times:[],shown:0,drained:0};function E_(i,e={}){Object.assign(nt,e,{on:i});try{localStorage.setItem("planfit.mtTemporal",i?"1":"0")}catch{}Se?.tWarm()}const P_=()=>nt.on;let bf=1;function T_(i){bf=i,Se&&(Se.engine.display.toneMappingExposure=i*1.5)}function C_(i,e,t,a,r){Se||(Se=yf(i,e,t,a,r))}function R_(i,e,t,a,r,n){xa=r,Tt=!0,Se||(Se=yf(i,e,t,a)),Se.canvas.style.visibility="",Se.hold.canvas.style.visibility="";const s=Se.hold;n&&n.width>0&&(s.canvas.width=Se.canvas.width,s.canvas.height=Se.canvas.height,s.ctx.drawImage(n,0,0,s.canvas.width,s.canvas.height),s.has=!0,s.on=!0,s.canvas.style.transition="none",s.canvas.style.opacity="1"),Se.loop.start(),Se.loop.final.converged&&Se.engine.display.present(Se.loop.final),xa(Se.ready?"MuTracer 렌더 중…":"MuTracer 셰이더 준비 중… (처음 한 번 10초 남짓)")}function I_(){Tt=!1,Se&&(Se.canvas.style.visibility="hidden",Se.hold.canvas.style.visibility="hidden",Se.hold.on=!1,Se.hold.has=!1,Se.hold.canvas.style.opacity="0",Se.canvas.style.filter="",Se.ready&&Se.loop.stop())}function B_(){if(!Se||Tt)return;const i=Se;Se=null,i.ro.disconnect(),i.tDispose();for(const e of[()=>i.loop.dispose(),()=>i.sync.dispose(),()=>i.engine.dispose()])try{e()}catch(t){console.warn("[MuTracer] 정리",t)}i.canvas.remove(),i.hold.canvas.remove(),window.__mutracer?.engine===i.engine&&delete window.__mutracer}function L_(i){return{preparing:"장면 준비",compiling:"셰이더 준비",converging:"수렴 중",denoising:"노이즈 제거",finished:"완료",error:"오류",previewing:"미리보기"}[i]??i}const cy=Object.freeze(Object.defineProperty({__proto__:null,disposeMutracer:B_,hideMutracer:I_,mutracerTemporalOn:P_,prewarmMutracer:C_,setMutracerExposure:T_,setMutracerTemporal:E_,showMutracer:R_},Symbol.toStringTag,{value:"Module"}));export{td as $,md as A,sy as B,Is as C,ca as D,zu as E,ze as F,Zt as G,dr as H,Ce as I,fu as J,W_ as K,Po as L,Vs as M,Vn as N,ri as O,Qt as P,pe as Q,ir as R,Uc as S,jc as T,zc as U,j_ as V,bi as W,cs as X,G_ as Y,jm as Z,al as _,is as a,Qm as a$,k0 as a0,N0 as a1,Wi as a2,y0 as a3,F0 as a4,nr as a5,Wt as a6,Ah as a7,K_ as a8,B0 as a9,Qh as aA,kc as aB,ha as aC,Ts as aD,Cs as aE,Rs as aF,Br as aG,cu as aH,$d as aI,T0 as aJ,Kn as aK,Fp as aL,Cp as aM,Np as aN,Gd as aO,dl as aP,Xd as aQ,ll as aR,oy as aS,Xo as aT,R0 as aU,tl as aV,Hn as aW,Kd as aX,j0 as aY,Fu as aZ,qh as a_,qs as aa,ye as ab,Y0 as ac,X0 as ad,I0 as ae,L0 as af,Yd as ag,E0 as ah,w0 as ai,b0 as aj,x0 as ak,S0 as al,M0 as am,Wa as an,ff as ao,Ne as ap,yu as aq,ei as ar,$s as as,kp as at,J_ as au,nl as av,xn as aw,ed as ax,Go as ay,Q_ as az,Pu as b,ef as b$,vt as b0,qo as b1,hd as b2,Em as b3,pd as b4,Pm as b5,Qn as b6,Gp as b7,$u as b8,eg as b9,qt as bA,Eh as bB,fi as bC,st as bD,Vc as bE,pa as bF,ln as bG,ko as bH,Hc as bI,ci as bJ,Fc as bK,ys as bL,Lt as bM,Pr as bN,Nn as bO,$_ as bP,m0 as bQ,Ug as bR,u0 as bS,Zg as bT,Kg as bU,c0 as bV,e0 as bW,l0 as bX,Pg as bY,Ag as bZ,Ol as b_,X_ as ba,D_ as bb,$f as bc,F_ as bd,N_ as be,z_ as bf,k_ as bg,U_ as bh,xm as bi,ym as bj,pv as bk,Jf as bl,Me as bm,gd as bn,Kt as bo,ns as bp,Zl as bq,Uo as br,q_ as bs,V_ as bt,Va as bu,gr as bv,Xs as bw,Bt as bx,ht as by,Ra as bz,It as c,ot as c0,kg as c1,Yu as c2,Xg as c3,Qu as c4,Qg as c5,Rg as c6,Ig as c7,si as c8,fn as c9,rt as ca,qa as cb,ny as cc,ty as cd,ry as ce,ay as cf,iy as cg,Zv as ch,Jv as ci,Qv as cj,e_ as ck,cy as cl,tu as d,lr as e,cg as f,ki as g,sa as h,xi as i,na as j,da as k,Fi as l,ar as m,Y_ as n,Gi as o,Z_ as p,Ft as q,Rh as r,ey as s,Qp as t,Jt as u,iu as v,ag as w,H_ as x,ly as y,ig as z};
