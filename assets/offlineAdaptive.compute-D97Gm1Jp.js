const e=`
struct OfflineAdaptiveParams{
width:u32,
height:u32,
tileSize:u32,
columns:u32,
rows:u32,
maxSamples:u32,
minSamples:u32,
hasPrevious:u32,
absoluteError:f32,
relativeError:f32,
confidence:f32,
_padding:f32,
}

@group(0)@binding(0)var<uniform>params:OfflineAdaptiveParams;
@group(0)@binding(1)var<storage,read>pilotColor:array<f32>;
@group(0)@binding(2)var<storage,read>pilotMoments:array<f32>;
@group(0)@binding(3)var<storage,read>previousVariance:array<f32>;
@group(0)@binding(4)var<storage,read_write>tileMeans:array<f32>;
@group(0)@binding(5)var<storage,read_write>tileVariances:array<f32>;
@group(0)@binding(6)var<storage,read_write>tileTargets:array<u32>;
@group(0)@binding(7)var targetTexture:texture_storage_2d<r32float,write>;

const LUMINANCE=vec3f(0.2126,0.7152,0.0722);

@compute@workgroup_size(64)
fn main(@builtin(global_invocation_id)ff:vec3u){
let tile=ff.x;
let tileCount=params.columns*params.rows;
if(tile>=tileCount){
return;
}

let tileX=tile%params.columns;
let tileY=tile/params.columns;
let Ck=tileX*params.tileSize;
let Cl=tileY*params.tileSize;
let Fb=min(Ck+params.tileSize,params.width);
let Fc=min(Cl+params.tileSize,params.height);
var qE=0.0;
var kR=0.0;
var count=0u;

for(var y=Cl;y<Fc;y++){
for(var x=Ck;x<Fb;x++){
let pixel=y*params.width+x;
let offset=pixel*4u;
let samples=pilotMoments[offset+3u];
if(samples<=0.0){
continue;
}
let mean=dot(
vec3f(
pilotColor[offset],
pilotColor[offset+1u],
pilotColor[offset+2u]
),
LUMINANCE
)/samples;
let pf=pilotMoments[offset]/samples;
let tE=max(pf-mean*mean,0.0);
var variance=tE;
if(samples>1.0){
variance=tE*samples/(samples-1.0);
}
qE+=mean;
kR=max(kR,variance);
count+=1u;
}
}

let mean=qE/f32(max(count,1u));
var tb=0.0;
if(params.hasPrevious!=0u){
tb=previousVariance[tile];
}
let yv=max(kR,tb);
let tolerance=params.absoluteError+params.relativeError*abs(mean);
let required=ceil(
params.confidence*params.confidence*yv/
max(tolerance*tolerance,1e-16)
);
let targetSamples=u32(min(
f32(params.maxSamples),
max(f32(params.minSamples),required)
));

tileMeans[tile]=mean;

tileVariances[tile]=kR;
tileTargets[tile]=targetSamples;

for(var y=Cl;y<Fc;y++){
for(var x=Ck;x<Fb;x++){
textureStore(
targetTexture,
vec2i(i32(x),i32(y)),
vec4f(f32(targetSamples),0.0,0.0,0.0)
);
}
}
}
`;export{e as offlineAdaptiveCompute};
