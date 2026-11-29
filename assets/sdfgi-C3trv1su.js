import{v as ei,N as ti,V as Qt,B as ii,n as Nt,a as ri,e9 as Xt,k as ai}from"./three.module-veCyPdq3.js";const si=`
struct BakeU {
  sdfMin: vec4<f32>,   // xyz=min, w=clip
  sdfSpan: vec4<f32>,  // xyz=span, w=0
  rootMin: vec4<f32>,  // xyz=bvhRootMin, w=0
  rootSpan: vec4<f32>, // xyz=bvhRootSpan, w=0
  dims: vec4<u32>,     // x=nx, y=ny, z=nz, w=nodeCount
  stride: vec4<u32>,   // x=rowU32Stride (padded to 256B / 4), y=0, z=0, w=0
};

@group(0) @binding(0) var<uniform> u: BakeU;
@group(0) @binding(1) var<storage, read> bvhNodes: array<vec4<u32>>;
@group(0) @binding(2) var<storage, read> bvhTris: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> outHalfPairs: array<u32>;

// Exact squared distance from point p to triangle (a, a+e1, a+e2) (Ericson 5.1.5)
fn triDist2(p: vec3<f32>, a: vec3<f32>, ab: vec3<f32>, ac: vec3<f32>) -> f32 {
  let b = a + ab;
  let c = a + ac;
  let ap = p - a;
  let d1 = dot(ab, ap);
  let d2 = dot(ac, ap);
  if (d1 <= 0.0 && d2 <= 0.0) { return dot(ap, ap); }
  let bp = p - b;
  let d3 = dot(ab, bp);
  let d4 = dot(ac, bp);
  if (d3 >= 0.0 && d4 <= d3) { return dot(bp, bp); }
  let vc = d1 * d4 - d3 * d2;
  if (vc <= 0.0 && d1 >= 0.0 && d3 <= 0.0) {
    let v = d1 / (d1 - d3);
    let q = p - (a + ab * v);
    return dot(q, q);
  }
  let cp = p - c;
  let d5 = dot(ab, cp);
  let d6 = dot(ac, cp);
  if (d6 >= 0.0 && d5 <= d6) { return dot(cp, cp); }
  let vb = d5 * d2 - d1 * d6;
  if (vb <= 0.0 && d2 >= 0.0 && d6 <= 0.0) {
    let w = d2 / (d2 - d6);
    let q = p - (a + ac * w);
    return dot(q, q);
  }
  let va = d3 * d6 - d5 * d4;
  if (va <= 0.0 && (d4 - d3) >= 0.0 && (d5 - d6) >= 0.0) {
    let w = (d4 - d3) / ((d4 - d3) + (d5 - d6));
    let q = p - (b + (c - b) * w);
    return dot(q, q);
  }
  let denom = 1.0 / (va + vb + vc);
  let v = vb * denom;
  let w = vc * denom;
  let q = p - (a + ab * v + ac * w);
  return dot(q, q);
}

fn boxDist2(p: vec3<f32>, nd: vec4<u32>, qMin: vec3<f32>, qScale: vec3<f32>) -> f32 {
  let lo = qMin + vec3<f32>(f32(nd.x & 0xFFFFu), f32(nd.x >> 16u), f32(nd.y & 0xFFFFu)) * qScale;
  let hi = qMin + vec3<f32>(f32(nd.y >> 16u), f32(nd.z & 0xFFFFu), f32(nd.z >> 16u)) * qScale;
  let d = max(max(lo - p, p - hi), vec3<f32>(0.0));
  return dot(d, d);
}

fn boxHitZ(p: vec3<f32>, nd: vec4<u32>, qMin: vec3<f32>, qScale: vec3<f32>) -> bool {
  let lo = qMin + vec3<f32>(f32(nd.x & 0xFFFFu), f32(nd.x >> 16u), f32(nd.y & 0xFFFFu)) * qScale;
  let hi = qMin + vec3<f32>(f32(nd.y >> 16u), f32(nd.z & 0xFFFFu), f32(nd.z >> 16u)) * qScale;
  return p.x >= lo.x && p.x <= hi.x && p.y >= lo.y && p.y <= hi.y && hi.z >= p.z;
}

fn evalLeafDist(leafMeta: u32, p: vec3<f32>, bestD2: ptr<function, f32>) {
  let first = (leafMeta & 0x7FFFFFFFu) >> 3u;
  let count = leafMeta & 7u;
  for (var j = 0u; j < 7u; j++) {
    if (j >= count) { break; }
    let tri = (first + j) * 3u;
    let d2 = triDist2(p, bvhTris[tri].xyz, bvhTris[tri + 1u].xyz, bvhTris[tri + 2u].xyz);
    if (d2 < *bestD2) { *bestD2 = d2; }
  }
}

fn evalLeafSign(leafMeta: u32, p: vec3<f32>) -> i32 {
  let first = (leafMeta & 0x7FFFFFFFu) >> 3u;
  let count = leafMeta & 7u;
  var winding = 0;
  // Slightly jittered ray xy prevents exact vertex/edge ties on axis-aligned boxes
  let px = p.x + 1.37e-5;
  let py = p.y + 2.91e-5;
  for (var j = 0u; j < 7u; j++) {
    if (j >= count) { break; }
    let tri = (first + j) * 3u;
    let v0 = bvhTris[tri].xyz;
    let e1 = bvhTris[tri + 1u].xyz;
    let e2 = bvhTris[tri + 2u].xyz;
    let det = e1.x * e2.y - e1.y * e2.x;
    if (abs(det) < 1e-12) { continue; }
    let invD = 1.0 / det;
    let sx = px - v0.x;
    let sy = py - v0.y;
    let uu = (sx * e2.y - sy * e2.x) * invD;
    if (uu < 0.0 || uu > 1.0) { continue; }
    let vv = (e1.x * sy - e1.y * sx) * invD;
    if (vv < 0.0 || uu + vv > 1.0) { continue; }
    let tz = v0.z + uu * e1.z + vv * e2.z;
    if (tz > p.z) {
      winding += select(-1, 1, det > 0.0);
    }
  }
  return winding;
}

fn evalSignedDistance(p: vec3<f32>) -> f32 {
  let clip = u.sdfMin.w;
  let cnt = u.dims.w;
  if (cnt == 0u) { return clip; }
  let qMin = u.rootMin.xyz;
  let qScale = u.rootSpan.xyz * (1.0 / 65535.0);

  // 1) Closest point-to-triangle distance via BVH2
  var bestD2 = clip * clip;
  if (cnt == 1u) {
    let nd = bvhNodes[0u];
    if (boxDist2(p, nd, qMin, qScale) < bestD2) { evalLeafDist(nd.w, p, &bestD2); }
  } else {
    var stack: array<u32, 32>;
    var stackD: array<f32, 32>;
    var sp = 0u;
    var pair = 0u;
    for (var visit = 0u; visit < 2048u; visit++) {
      let ndL = bvhNodes[pair];
      let ndR = bvhNodes[pair + 1u];
      let dL = boxDist2(p, ndL, qMin, qScale);
      let dR = boxDist2(p, ndR, qMin, qScale);
      var goL = dL < bestD2;
      var goR = dR < bestD2;
      if (goL && (ndL.w & 0x80000000u) != 0u) {
        evalLeafDist(ndL.w, p, &bestD2);
        goL = false;
      }
      if (goR && (ndR.w & 0x80000000u) != 0u) {
        evalLeafDist(ndR.w, p, &bestD2);
        goR = false;
      }
      if (goL && dL >= bestD2) { goL = false; }
      if (goR && dR >= bestD2) { goR = false; }
      if (goL && goR) {
        if (dL <= dR) {
          if (sp < 32u) { stack[sp] = ndR.w; stackD[sp] = dR; sp += 1u; }
          pair = ndL.w;
        } else {
          if (sp < 32u) { stack[sp] = ndL.w; stackD[sp] = dL; sp += 1u; }
          pair = ndR.w;
        }
        continue;
      }
      if (goL) { pair = ndL.w; continue; }
      if (goR) { pair = ndR.w; continue; }
      var popped = false;
      while (sp > 0u) {
        sp -= 1u;
        if (stackD[sp] < bestD2) {
          pair = stack[sp];
          popped = true;
          break;
        }
      }
      if (!popped) { break; }
    }
  }

  let dist = sqrt(bestD2);
  // Outside the mesh AABB is always positive (exterior)
  if (any(p < qMin) || any(p > qMin + u.rootSpan.xyz)) {
    return dist;
  }

  // 2) Winding-number sign via +Z ray through BVH2
  var winding = 0;
  if (cnt == 1u) {
    let nd = bvhNodes[0u];
    if (boxHitZ(p, nd, qMin, qScale)) { winding += evalLeafSign(nd.w, p); }
  } else {
    var stack: array<u32, 32>;
    var sp = 0u;
    var pair = 0u;
    for (var visit = 0u; visit < 2048u; visit++) {
      let ndL = bvhNodes[pair];
      let ndR = bvhNodes[pair + 1u];
      var goL = boxHitZ(p, ndL, qMin, qScale);
      var goR = boxHitZ(p, ndR, qMin, qScale);
      if (goL && (ndL.w & 0x80000000u) != 0u) { winding += evalLeafSign(ndL.w, p); goL = false; }
      if (goR && (ndR.w & 0x80000000u) != 0u) { winding += evalLeafSign(ndR.w, p); goR = false; }
      if (goL && goR) {
        if (sp < 32u) { stack[sp] = ndR.w; sp += 1u; }
        pair = ndL.w;
        continue;
      }
      if (goL) { pair = ndL.w; continue; }
      if (goR) { pair = ndR.w; continue; }
      if (sp == 0u) { break; }
      sp -= 1u;
      pair = stack[sp];
    }
  }
  return select(dist, -dist, winding != 0);
}

// Each thread evaluates 2 adjacent X voxels and packs them into 1 u32 via pack2x16float
// so the output buffer copies directly via copyBufferToTexture into an r16float 3D texture.
@compute @workgroup_size(4, 4, 4)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let nx = u.dims.x;
  let ny = u.dims.y;
  let nz = u.dims.z;
  let xPair = gid.x;
  let y = gid.y;
  let z = gid.z;
  if (xPair * 2u >= nx || y >= ny || z >= nz) { return; }

  let step = u.sdfSpan.xyz / vec3<f32>(f32(nx), f32(ny), f32(nz));
  let py = u.sdfMin.y + (f32(y) + 0.5) * step.y;
  let pz = u.sdfMin.z + (f32(z) + 0.5) * step.z;
  let px0 = u.sdfMin.x + (f32(xPair * 2u) + 0.5) * step.x;
  let px1 = u.sdfMin.x + (f32(xPair * 2u + 1u) + 0.5) * step.x;

  let d0 = evalSignedDistance(vec3<f32>(px0, py, pz));
  let d1 = select(u.sdfMin.w, evalSignedDistance(vec3<f32>(px1, py, pz)), xPair * 2u + 1u < nx);

  let outIdx = (z * ny + y) * u.stride.x + xPair;
  outHalfPairs[outIdx] = pack2x16float(vec2<f32>(d0, d1));
}
`,Zt=new WeakMap;async function oi(n,e,{sdfMin:a,sdfSpan:t,sdfDims:m,clip:c=1.5}){const i=performance.now();let u=Zt.get(n);if(!u){const ie=n.createShaderModule({code:si});u=n.createComputePipeline({layout:"auto",compute:{module:ie,entryPoint:"main"}}),Zt.set(n,u)}const[p,r,o]=m,b=Math.ceil(p*2/256)*256,P=b/4,k=b*r*o,z=e.uniforms.contactNodes.value.image.data,$=e.uniforms.contactTriangles.value.image.data,G=ie=>{const g=n.createBuffer({size:Math.max(16,Math.ceil(ie.byteLength/16)*16),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});return n.queue.writeBuffer(g,0,ie),g},Me=G(z),ve=G($),de=n.createBuffer({size:k,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC}),ce=e.uniforms.contactRootMin.value,he=e.uniforms.contactRootSpan.value,H=new ArrayBuffer(96),ee=new Float32Array(H),A=new Uint32Array(H);ee.set([a[0],a[1],a[2],c],0),ee.set([t[0],t[1],t[2],0],4),ee.set([ce.x,ce.y,ce.z,0],8),ee.set([he.x,he.y,he.z,0],12),A.set([p,r,o,e.nodes],16),A.set([P,0,0,0],20);const qe=n.createBuffer({size:96,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});n.queue.writeBuffer(qe,0,H);const pe=n.createBindGroup({layout:u.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:qe}},{binding:1,resource:{buffer:Me}},{binding:2,resource:{buffer:ve}},{binding:3,resource:{buffer:de}}]}),Te=n.createTexture({size:[p,r,o],dimension:"3d",format:"r16float",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),C=n.createCommandEncoder(),Q=C.beginComputePass();return Q.setPipeline(u),Q.setBindGroup(0,pe),Q.dispatchWorkgroups(Math.ceil(Math.ceil(p/2)/4),Math.ceil(r/4),Math.ceil(o/4)),Q.end(),C.copyBufferToTexture({buffer:de,bytesPerRow:b,rowsPerImage:r},{texture:Te},[p,r,o]),n.queue.submit([C.finish()]),await n.queue.onSubmittedWorkDone(),Me.destroy(),ve.destroy(),de.destroy(),qe.destroy(),{sdfTex:Te,bakeMs:performance.now()-i}}const ni=`
struct ReflU {
  curViewProj: mat4x4<f32>,
  sdfMin: vec4<f32>,
  sdfInvSpan: vec4<f32>,
  gridMinSize: vec4<f32>,   // xyz=gridMin, w=gridSize
  gridDimsRange: vec4<f32>, // xyz=gridDims, w=contactRange
  eyeFrame: vec4<f32>,      // xyz=eye, w=frame
  sunDir: vec4<f32>,        // xyz=sunDir, w=0
  emissivePos: vec4<f32>,   // xyz=pos, w=radius
  emissiveCol: vec4<f32>,   // rgb=col, w=radScale
  params: vec4<f32>,        // x=W, y=H, z=reflRoughCut, w=maxDist
  rootMin: vec4<f32>,
  rootSpan: vec4<f32>,
  extra: vec4<u32>,         // x=nodeCount, y=enabled(0/1), z=flags(bit0=checker,bit1=useBvh), w=maxSteps
  dynPosRad: array<vec4<f32>, 4>,
  dynColRough: array<vec4<f32>, 4>,
};

@group(0) @binding(0) var<uniform> u: ReflU;
@group(0) @binding(1) var gPosDepth: texture_2d<f32>;
@group(0) @binding(2) var gNormal: texture_2d<f32>;
@group(0) @binding(3) var gAlbedoRough: texture_2d<f32>;
@group(0) @binding(4) var sdfTex: texture_3d<f32>;
@group(0) @binding(5) var radVol: texture_3d<f32>;
@group(0) @binding(6) var linSamp: sampler;
@group(0) @binding(7) var<storage, read> bvhNodes: array<vec4<u32>>;
@group(0) @binding(8) var<storage, read> bvhTris: array<vec4<f32>>;
@group(0) @binding(9) var<storage, read> bvhGrid: array<vec2<u32>>;
@group(0) @binding(10) var histAOGI: texture_2d<f32>;
@group(0) @binding(11) var metaTex: texture_2d<f32>;
@group(0) @binding(12) var outRefl: texture_storage_2d<rgba16float, write>;

fn ign(q: vec2<f32>) -> f32 {
  return fract(52.9829189 * fract(dot(q, vec2<f32>(0.06711056, 0.00583715))));
}

fn vdc2(bits_in: u32) -> f32 {
  var b = bits_in;
  b = (b << 16u) | (b >> 16u);
  b = ((b & 0x55555555u) << 1u) | ((b & 0xAAAAAAAAu) >> 1u);
  b = ((b & 0x33333333u) << 2u) | ((b & 0xCCCCCCCCu) >> 2u);
  b = ((b & 0x0F0F0F0Fu) << 4u) | ((b & 0xF0F0F0F0u) >> 4u);
  b = ((b & 0x00FF00FFu) << 8u) | ((b & 0xFF00FF00u) >> 8u);
  return f32(b) * 2.3283064365386963e-10;
}

fn vdc3(n_in: u32) -> f32 {
  var n = n_in;
  var f = 1.0;
  var r = 0.0;
  for (var j = 0u; j < 6u; j++) {
    f /= 3.0;
    r += f * f32(n % 3u);
    n /= 3u;
  }
  return r;
}

fn sampleSDF(p: vec3<f32>) -> f32 {
  let uv = (p - u.sdfMin.xyz) * u.sdfInvSpan.xyz;
  var d = 1e4;
  if (all(uv >= vec3<f32>(0.0)) && all(uv <= vec3<f32>(1.0))) {
    d = textureSampleLevel(sdfTex, linSamp, uv, 0.0).r;
  }
  if ((u.extra.z & 4u) != 0u) {
    for (var i = 0u; i < 4u; i++) {
      let pr = u.dynPosRad[i];
      if (pr.w > 0.0) {
        d = min(d, length(p - pr.xyz) - pr.w);
      }
    }
  }
  return d;
}

fn sampleRad(p: vec3<f32>) -> vec3<f32> {
  let uv = (p - u.sdfMin.xyz) * u.sdfInvSpan.xyz;
  if (any(uv < vec3<f32>(0.0)) || any(uv > vec3<f32>(1.0))) { return vec3<f32>(0.0); }
  return textureSampleLevel(radVol, linSamp, uv, 0.0).rgb * u.emissiveCol.w;
}

// Project exact 3D hit point into the current G-buffer: if visible on screen and facing the ray,
// shade with crisp pixel-resolution albedo + direct sun/orb + GI (eliminating 12.5 cm radVol blockiness);
// otherwise seamlessly fall back to 360-degree 2-bounce radVol!
fn evalHitRadiance(hitP: vec3<f32>, rayDir: vec3<f32>) -> vec3<f32> {
  if ((u.extra.z & 4u) != 0u) {
    for (var i = 0u; i < 4u; i++) {
      let pr = u.dynPosRad[i];
      if (pr.w > 0.0 && abs(length(hitP - pr.xyz) - pr.w) < 0.06) {
        let hn = normalize(hitP - pr.xyz);
        let sDir = normalize(u.sunDir.xyz);
        let sun = max(0.0, dot(hn, sDir));
        let skyT = clamp(hn.z * 0.5 + 0.5, 0.0, 1.0);
        return u.dynColRough[i].rgb * (vec3<f32>(2.25, 2.10, 1.85) * sun + mix(vec3<f32>(0.25, 0.23, 0.21), vec3<f32>(0.68, 0.79, 0.96), skyT) * 0.45);
      }
    }
  }
  let clip = u.curViewProj * vec4<f32>(hitP, 1.0);
  if (clip.w > 0.1) {
    let ndc = clip.xy / clip.w;
    if (abs(ndc.x) < 0.995 && abs(ndc.y) < 0.995) {
      let uv = vec2<f32>(ndc.x * 0.5 + 0.5, 0.5 - ndc.y * 0.5);
      let iq = clamp(vec2<i32>(uv * u.params.xy), vec2<i32>(0), vec2<i32>(u.params.xy) - 1);
      let gpd = textureLoad(gPosDepth, iq, 0);
      let gnr = textureLoad(gNormal, iq, 0);
      if (gpd.w > 0.0 && gnr.w > 0.5 && length(gpd.xyz - hitP) < 0.14) {
        let hn = normalize(gnr.xyz);
        if (dot(hn, -rayDir) > 0.02) {
          let halb = textureLoad(gAlbedoRough, iq, 0).rgb;
          let ag = textureLoad(histAOGI, iq, 0);
          let mt = textureLoad(metaTex, iq, 0);
          let sDir = normalize(u.sunDir.xyz);
          let sun = max(0.0, dot(hn, sDir)) * clamp(mt.x, 0.0, 1.0);
          var col = halb * (vec3<f32>(2.25, 2.10, 1.85) * sun + max(ag.rgb, vec3<f32>(0.0)) + vec3<f32>(0.08, 0.09, 0.11) * clamp(ag.a, 0.0, 1.0));
          if (dot(u.emissiveCol.rgb, u.emissiveCol.rgb) > 1e-4) {
            let toO = u.emissivePos.xyz - hitP;
            let d2 = dot(toO, toO);
            let dist = sqrt(d2);
            let ndlO = max(0.0, dot(hn, toO / max(dist, 1e-4)));
            if (ndlO > 0.001 && dist < 7.5) {
              col += halb * u.emissiveCol.rgb * (2.6 * ndlO * clamp(mt.y, 0.0, 1.0) / (0.28 + d2));
            }
          }
          return max(col, vec3<f32>(0.0));
        }
      }
    }
  }
  return sampleRad(hitP);
}

fn boxHit(nd: vec4<u32>, qInv: vec3<f32>, qOff: vec3<f32>, tMax: f32) -> f32 {
  let lo = vec3<f32>(f32(nd.x & 0xFFFFu), f32(nd.x >> 16u), f32(nd.y & 0xFFFFu));
  let hi = vec3<f32>(f32(nd.y >> 16u), f32(nd.z & 0xFFFFu), f32(nd.z >> 16u));
  let a = lo * qInv + qOff;
  let b = hi * qInv + qOff;
  let nearT = min(a, b);
  let farT = max(a, b);
  let t0 = max(0.0, max(nearT.x, max(nearT.y, nearT.z)));
  let t1 = min(tMax, min(farT.x, min(farT.y, farT.z)));
  return select(-1.0, t0, t1 >= t0);
}

fn testLeafHit(leafMeta: u32, origin: vec3<f32>, w: vec3<f32>, bestT: ptr<function, f32>) -> bool {
  let first = (leafMeta & 0x7FFFFFFFu) >> 3u;
  let count = leafMeta & 7u;
  var hit = false;
  for (var j = 0u; j < 7u; j++) {
    if (j >= count) { break; }
    let tri = (first + j) * 3u;
    let v0 = bvhTris[tri].xyz;
    let e1 = bvhTris[tri + 1u].xyz;
    let e2 = bvhTris[tri + 2u].xyz;
    let h = cross(w, e2);
    let det = dot(e1, h);
    if (abs(det) < 1e-10) { continue; }
    let invDet = 1.0 / det;
    let s = origin - v0;
    let uu = dot(s, h) * invDet;
    if (uu < 0.0 || uu > 1.0) { continue; }
    let q = cross(s, e1);
    let vv = dot(w, q) * invDet;
    if (vv < 0.0 || uu + vv > 1.0) { continue; }
    let dist = dot(e2, q) * invDet;
    if (dist > 0.0 && dist < *bestT) {
      *bestT = dist;
      hit = true;
    }
  }
  return hit;
}

fn bvhContactHit(origin: vec3<f32>, w: vec3<f32>, root: u32, cnt: u32, qMin: vec3<f32>, qScale: vec3<f32>, bestT: ptr<function, f32>) -> bool {
  *bestT = u.gridDimsRange.w;
  if (cnt == 0u) { return false; }
  let inv = vec3<f32>(1.0) / vec3<f32>(
    select(w.x, 1e-12, abs(w.x) < 1e-12),
    select(w.y, 1e-12, abs(w.y) < 1e-12),
    select(w.z, 1e-12, abs(w.z) < 1e-12)
  );
  let qInv = qScale * inv;
  let qOff = (qMin - origin) * inv;
  if (cnt == 1u) {
    let nd = bvhNodes[root];
    if (boxHit(nd, qInv, qOff, *bestT) < 0.0) { return false; }
    return testLeafHit(nd.w, origin, w, bestT);
  }
  var anyHit = false;
  var stack: array<u32, 16>;
  var sp = 0u;
  var pair = root;
  for (var visit = 0u; visit < 256u; visit++) {
    let ndL = bvhNodes[pair];
    let ndR = bvhNodes[pair + 1u];
    let tL = boxHit(ndL, qInv, qOff, *bestT);
    let tR = boxHit(ndR, qInv, qOff, *bestT);
    var hitL = tL >= 0.0 && tL < *bestT;
    var hitR = tR >= 0.0 && tR < *bestT;
    if (hitL && (ndL.w & 0x80000000u) != 0u) {
      if (testLeafHit(ndL.w, origin, w, bestT)) { anyHit = true; }
      hitL = false;
    }
    if (hitR && (ndR.w & 0x80000000u) != 0u) {
      if (testLeafHit(ndR.w, origin, w, bestT)) { anyHit = true; }
      hitR = false;
    }
    if (hitL && hitR) {
      if (tL <= tR) {
        if (sp < 16u) { stack[sp] = ndR.w; sp += 1u; }
        pair = ndL.w;
      } else {
        if (sp < 16u) { stack[sp] = ndL.w; sp += 1u; }
        pair = ndR.w;
      }
      continue;
    }
    if (hitL) { pair = ndL.w; continue; }
    if (hitR) { pair = ndR.w; continue; }
    if (sp == 0u) { break; }
    sp -= 1u;
    pair = stack[sp];
  }
  return anyHit;
}

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let W = u32(u.params.x);
  let H = u32(u.params.y);
  if (gid.x >= W || gid.y >= H) { return; }
  let q = vec2<i32>(gid.xy);

  if (u.extra.y == 0u) {
    textureStore(outRefl, q, vec4<f32>(0.0));
    return;
  }

  let pd = textureLoad(gPosDepth, q, 0);
  let gn = textureLoad(gNormal, q, 0);
  let ar = textureLoad(gAlbedoRough, q, 0);
  let isMetal = gn.w > 1.5;
  let rough = clamp(ar.a, 0.03, 1.0);
  let roughCut = u.params.z;
  if (pd.w <= 0.0 || gn.w < 0.5 || (!isMetal && rough > roughCut)) {
    textureStore(outRefl, q, vec4<f32>(0.0, 0.0, 0.0, 1.0));
    return;
  }

  let frame = u32(u.eyeFrame.w);
  // Checkerboard skip for rough surfaces (rough > 0.12): 50% fewer reflection rays with identical denoised look,
  // while mirror chrome (rough <= 0.12) always traces every pixel at full rate!
  let useChecker = (u.extra.z & 1u) != 0u;
  if (useChecker && rough > 0.12 && (((gid.x ^ gid.y) & 1u) != (frame & 1u))) {
    // Negative .w signals REFL_FILTER_WGSL to reuse temporal/spatial neighbors directly
    textureStore(outRefl, q, vec4<f32>(0.0, 0.0, 0.0, -1.0));
    return;
  }

  let p = pd.xyz;
  let n = normalize(gn.xyz);
  let V = normalize(u.eyeFrame.xyz - p);
  let px = vec2<f32>(f32(gid.x) + 0.5, f32(gid.y) + 0.5);

  // GGX importance-sampled half vector (exact mirror ray when rough <= 0.05 for razor-sharp chrome)
  var R = reflect(-V, n);
  if (rough > 0.05) {
    let a = rough * rough;
    let u1 = clamp(fract(ign(px) + vdc2(frame)), 1e-4, 0.92);
    let u2 = fract(ign(px + vec2<f32>(29.0, 53.0)) + vdc3(frame));
    let phi = 6.2831853 * u2;
    let cosTh = sqrt((1.0 - u1) / max(1.0 + (a * a - 1.0) * u1, 1e-5));
    let sinTh = sqrt(max(0.0, 1.0 - cosTh * cosTh));

    let ax = select(vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(1.0, 0.0, 0.0), abs(n.x) < 0.9);
    let tVec = normalize(cross(n, ax));
    let bVec = cross(n, tVec);
    let Hvec = normalize(tVec * (sinTh * cos(phi)) + bVec * (sinTh * sin(phi)) + n * cosTh);
    R = reflect(-V, Hvec);
    if (dot(R, n) < 0.03) {
      R = normalize(reflect(-V, n) + n * 0.05);
    }
  }

  let origin = p + n * 0.008;
  let cRange = u.gridDimsRange.w;
  var hitDist = u.params.w;
  var rad = vec3<f32>(0.0);
  var hitAny = false;

  // Check direct emissive orb sphere intersection first!
  var orbT = 1e9;
  if (dot(u.emissiveCol.rgb, u.emissiveCol.rgb) > 1e-4) {
    let oc = origin - u.emissivePos.xyz;
    let b = dot(oc, R);
    let c = dot(oc, oc) - u.emissivePos.w * u.emissivePos.w;
    let disc = b * b - c;
    if (disc >= 0.0) {
      let t0 = -b - sqrt(disc);
      if (t0 > 0.01 && t0 < hitDist) { orbT = t0; }
    }
  }

  // 1) Fast 1-Lipschitz midpoint empty-ball skip before BVH2 (disabled on Low/Very Low tiers)
  var hitBvh = false;
  var tBvh = cRange;
  let useBvh = (u.extra.z & 2u) != 0u;
  if (useBvh) {
    let dMid = sampleSDF(origin + R * (0.5 * cRange));
    if (dMid < 0.5 * cRange + 0.09) {
      var cellRoot = 0u;
      var cellCnt = 0u;
      var cellQMin = u.rootMin.xyz;
      var cellQScale = u.rootSpan.xyz * (1.0 / 65535.0);
      let gSize = u.gridMinSize.w;
      if (gSize > 0.0) {
        let gDims = vec3<i32>(u.gridDimsRange.xyz);
        let cell = vec3<i32>(floor((p - u.gridMinSize.xyz) / gSize));
        if (all(cell >= vec3<i32>(0)) && all(cell < gDims)) {
          let cid = u32((cell.z * gDims.y + cell.y) * gDims.x + cell.x);
          let bnd = bvhGrid[cid];
          cellRoot = bnd.x;
          cellCnt = bnd.y;
          cellQMin = u.gridMinSize.xyz + vec3<f32>(cell) * gSize - vec3<f32>(cRange + 0.002);
          cellQScale = vec3<f32>((gSize + 2.0 * (cRange + 0.002)) * (1.0 / 65535.0));
        }
      } else {
        cellCnt = u.extra.x;
      }
      hitBvh = bvhContactHit(origin, R, cellRoot, cellCnt, cellQMin, cellQScale, &tBvh);
    }
  }

  if (hitBvh && tBvh < orbT) {
    hitAny = true;
    hitDist = tBvh;
    rad = evalHitRadiance(origin + R * tBvh, R);
  } else {
    // 2) Relaxed far SDF sphere trace + 1-step hit refinement (tier-controlled step budget)
    var s = select(0.06, cRange, useBvh);
    let maxSteps = max(u.extra.w, 12u);
    for (var k = 0u; k < maxSteps; k++) {
      if (s >= orbT) { break; }
      let d = sampleSDF(origin + R * s);
      if (d > 100.0) { break; }
      if (d < 0.025) {
        // Refine hit point onto exact surface
        let sRef = max(cRange, s + d * 0.5);
        hitAny = true;
        hitDist = sRef;
        rad = evalHitRadiance(origin + R * sRef, R);
        break;
      }
      s += select(max(d * 0.85, 0.035), d * 1.15, d > 0.28);
      if (s > u.params.w) { break; }
    }
  }

  if (orbT < hitDist) {
    hitAny = true;
    hitDist = orbT;
    rad = u.emissiveCol.rgb * 1.8;
  }
  if (!hitAny) {
    // Clean studio sky gradient + 3-point softbox/sun specular lobes on open ceiling / exterior miss
    let skyT = clamp(R.z * 0.5 + 0.5, 0.0, 1.0);
    let sDir = normalize(u.sunDir.xyz);
    let sunDisc = pow(max(dot(R, sDir), 0.0), mix(36.0, 5.0, rough)) * vec3<f32>(2.8, 2.5, 2.1);
    let keyBox = pow(max(dot(R, normalize(vec3<f32>(0.55, -0.62, 0.56))), 0.0), mix(10.0, 3.0, rough)) * vec3<f32>(1.15, 1.08, 0.98);
    let rimBox = pow(max(dot(R, normalize(vec3<f32>(-0.72, -0.35, 0.58))), 0.0), mix(8.0, 3.0, rough)) * vec3<f32>(0.65, 0.82, 1.05);
    let softBox = smoothstep(0.35, 0.92, R.z) * vec3<f32>(0.48, 0.54, 0.64);
    rad = mix(vec3<f32>(0.22, 0.24, 0.28), vec3<f32>(0.62, 0.72, 0.88), skyT) + sunDisc + keyBox + rimBox + softBox;
  }

  let normDist = clamp(hitDist / 6.0, 0.05, 1.0);
  textureStore(outRefl, q, vec4<f32>(rad, normDist));
}
`,li=`
struct ReflFiltU {
  prevViewProj: mat4x4<f32>,
  params: vec4<f32>, // x=W, y=H, z=alpha, w=validPrev(0/1)
  eyePos: vec4<f32>, // xyz=eye
};

@group(0) @binding(0) var<uniform> u: ReflFiltU;
@group(0) @binding(1) var curRefl: texture_2d<f32>;
@group(0) @binding(2) var curPosDepth: texture_2d<f32>;
@group(0) @binding(3) var curNormal: texture_2d<f32>;
@group(0) @binding(4) var gAlbedoRough: texture_2d<f32>;
@group(0) @binding(5) var prevRefl: texture_2d<f32>;
@group(0) @binding(6) var prevPosDepth: texture_2d<f32>;
@group(0) @binding(7) var prevNormal: texture_2d<f32>;
@group(0) @binding(8) var outRefl: texture_storage_2d<rgba16float, write>;

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let W = i32(u.params.x);
  let H = i32(u.params.y);
  let q = vec2<i32>(gid.xy);
  if (q.x >= W || q.y >= H) { return; }

  let pd = textureLoad(curPosDepth, q, 0);
  let gn = textureLoad(curNormal, q, 0);
  let ar = textureLoad(gAlbedoRough, q, 0);
  let isMetal = gn.w > 1.5;
  let rough = clamp(ar.a, 0.03, 1.0);
  let c0 = textureLoad(curRefl, q, 0);
  if (pd.w <= 0.0 || gn.w < 0.5 || (!isMetal && rough > 0.45)) {
    textureStore(outRefl, q, c0);
    return;
  }

  let p = pd.xyz;
  let n = normalize(gn.xyz);
  let planeTol = 0.0025 * pd.w + 0.012;

  // REBLUR Specular-lite: hit-distance-guided & roughness-guided spatial filter + local moments
  // Close contact reflections (small c0.w) stay razor sharp; distant rough reflections filter smoothly!
  let isSkipped = c0.w < -0.5;
  var spSum = select(c0, vec4<f32>(0.0), isSkipped);
  var spW = select(1.0, 0.0, isSkipped);
  var m1 = select(c0.rgb, vec3<f32>(0.0), isSkipped);
  var m2 = select(c0.rgb * c0.rgb, vec3<f32>(0.0), isSkipped);
  var mCnt = select(1.0, 0.0, isSkipped);
  let normHit = select(clamp(c0.w, 0.05, 1.0), 0.35, isSkipped);
  let spGain = smoothstep(0.06, 0.30, rough) * clamp(sqrt(normHit) * 1.35, 0.45, 1.0);
  if (spGain > 0.02 || isSkipped) {
    let stepS = select(1, 2, rough > 0.24 && normHit > 0.18 && !isSkipped);
    for (var dy = -1; dy <= 1; dy++) {
      for (var dx = -1; dx <= 1; dx++) {
        if (dx == 0 && dy == 0) { continue; }
        let nq = q + vec2<i32>(dx, dy) * stepS;
        if (nq.x < 0 || nq.y < 0 || nq.x >= W || nq.y >= H) { continue; }
        let npd = textureLoad(curPosDepth, nq, 0);
        let ngn = textureLoad(curNormal, nq, 0);
        if (npd.w <= 0.0 || ngn.w < 0.5) { continue; }
        if (dot(normalize(ngn.xyz), n) < 0.85) { continue; }
        if (abs(dot(n, npd.xyz - p)) > planeTol * f32(stepS) * 1.5) { continue; }
        let nar = textureLoad(gAlbedoRough, nq, 0);
        if (abs(nar.a - rough) > 0.12) { continue; }
        let nr = textureLoad(curRefl, nq, 0);
        if (nr.w < -0.5) { continue; }
        let w = select(0.45, 0.75, dx == 0 || dy == 0) * max(spGain, select(0.0, 1.0, isSkipped));
        spSum += nr * w;
        spW += w;
        m1 += nr.rgb;
        m2 += nr.rgb * nr.rgb;
        mCnt += 1.0;
      }
    }
  }
  let filtered = select(c0, spSum / spW, spW > 1e-4);
  let rMu = select(filtered.rgb, m1 / mCnt, mCnt > 0.5);
  let rSigma = select(vec3<f32>(0.15), sqrt(max(m2 / max(mCnt, 1.0) - rMu * rMu, vec3<f32>(0.0))), mCnt > 1.5);

  // Mirror chrome uses faster temporal alpha (0.35); rough chrome uses tighter EMA (0.07);
  // checkerboard-skipped pixels keep 95% temporal history for rock-solid zero-flicker stability!
  let effAlpha = select(mix(max(u.params.z, 0.35), min(u.params.z, 0.07), spGain), 0.05, isSkipped);

  if (u.params.w < 0.5) {
    textureStore(outRefl, q, filtered);
    return;
  }

  // REBLUR Virtual-Motion (Parallax) Reprojection for glossy reflections:
  // Reproject virtual reflected point p_virt = p - V * hitDist on smooth/glossy planar surfaces,
  // falling back to surface reprojection p when virtual reprojection misses geometry!
  let V = normalize(u.eyePos.xyz - p);
  let hitDist = clamp(filtered.w, 0.05, 1.0) * 6.0;
  let virtWeight = (1.0 - smoothstep(0.08, 0.34, rough)) * smoothstep(0.25, 1.2, hitDist);
  let reprojP = mix(p, p - V * hitDist, virtWeight * 0.65);

  let clip = u.prevViewProj * vec4<f32>(reprojP, 1.0);
  if (clip.w <= 0.0) {
    textureStore(outRefl, q, filtered);
    return;
  }
  let ndc = clip.xy / clip.w;
  let uv = vec2<f32>(ndc.x * 0.5 + 0.5, 0.5 - ndc.y * 0.5);
  var f = uv * vec2<f32>(u.params.xy) - 0.5;
  f = select(f, round(f), abs(f - round(f)) < vec2<f32>(0.02));
  let i0 = vec2<i32>(floor(f));
  let fw = f - floor(f);

  var acc = vec4<f32>(0.0);
  var wSum = 0.0;
  for (var k = 0; k < 4; k++) {
    let o = vec2<i32>(k & 1, k >> 1);
    let pq = i0 + o;
    let bw = select(1.0 - fw.x, fw.x, o.x == 1) * select(1.0 - fw.y, fw.y, o.y == 1);
    if (bw < 1e-4 || pq.x < 0 || pq.y < 0 || pq.x >= W || pq.y >= H) { continue; }
    let ppd = textureLoad(prevPosDepth, pq, 0);
    let pgn = textureLoad(prevNormal, pq, 0);
    if (ppd.w <= 0.0 || pgn.w < 0.5) { continue; }
    if (dot(normalize(pgn.xyz), n) < 0.90) { continue; }
    if (abs(dot(n, ppd.xyz - p)) > planeTol * (1.0 + virtWeight * 4.0)) { continue; }
    let par = textureLoad(gAlbedoRough, pq, 0);
    if (abs(par.a - rough) > 0.14) { continue; }
    acc += textureLoad(prevRefl, pq, 0) * bw;
    wSum += bw;
  }
  // Fallback to surface-motion reprojection if virtual point fell outside matching plane
  if (wSum <= 0.01 && virtWeight > 0.05) {
    let clipS = u.prevViewProj * vec4<f32>(p, 1.0);
    if (clipS.w > 0.0) {
      let ndcS = clipS.xy / clipS.w;
      let uvS = vec2<f32>(ndcS.x * 0.5 + 0.5, 0.5 - ndcS.y * 0.5);
      var fS = uvS * vec2<f32>(u.params.xy) - 0.5;
      fS = select(fS, round(fS), abs(fS - round(fS)) < vec2<f32>(0.02));
      let iS = vec2<i32>(floor(fS));
      let fwS = fS - floor(fS);
      for (var k = 0; k < 4; k++) {
        let o = vec2<i32>(k & 1, k >> 1);
        let pq = iS + o;
        let bw = select(1.0 - fwS.x, fwS.x, o.x == 1) * select(1.0 - fwS.y, fwS.y, o.y == 1);
        if (bw < 1e-4 || pq.x < 0 || pq.y < 0 || pq.x >= W || pq.y >= H) { continue; }
        let ppd = textureLoad(prevPosDepth, pq, 0);
        let pgn = textureLoad(prevNormal, pq, 0);
        if (ppd.w <= 0.0 || pgn.w < 0.5) { continue; }
        if (dot(normalize(pgn.xyz), n) < 0.90) { continue; }
        if (abs(dot(n, ppd.xyz - p)) > planeTol) { continue; }
        let par = textureLoad(gAlbedoRough, pq, 0);
        if (abs(par.a - rough) > 0.14) { continue; }
        acc += textureLoad(prevRefl, pq, 0) * bw;
        wSum += bw;
      }
    }
  }
  if (wSum > 0.01) {
    var prevR = acc / wSum;
    // REBLUR variance-clamped reflection anti-lag (prevents moving orb / orbit ghosting)
    let rMin = rMu - rSigma * 2.2 - vec3<f32>(0.04);
    let rMax = rMu + rSigma * 2.2 + vec3<f32>(0.04);
    prevR = vec4<f32>(mix(prevR.rgb, clamp(prevR.rgb, rMin, rMax), select(0.55, 0.25, isSkipped)), prevR.w);
    textureStore(outRefl, q, mix(prevR, filtered, effAlpha));
  } else {
    textureStore(outRefl, q, filtered);
  }
}
`,It={very_low:{label:"Very Low (Mobile)",rays:1,maxSamples:32,denoisePasses:1,giSteps:8,giMaxDist:6,shadowSteps:24,multiBounce:!1,reflEnabled:!1,reflChecker:!0,reflUseBvh:!1,reflSteps:12,reflRoughCut:.24},low:{label:"Low (Performance)",rays:1,maxSamples:48,denoisePasses:1,giSteps:10,giMaxDist:6.8,shadowSteps:28,multiBounce:!1,reflEnabled:!0,reflChecker:!0,reflUseBvh:!1,reflSteps:14,reflRoughCut:.28},medium:{label:"Medium (Balanced)",rays:1,maxSamples:64,denoisePasses:2,giSteps:12,giMaxDist:7.5,shadowSteps:36,multiBounce:!0,reflEnabled:!0,reflChecker:!0,reflUseBvh:!0,reflSteps:18,reflRoughCut:.38},high:{label:"High (Default)",rays:2,maxSamples:128,denoisePasses:3,giSteps:14,giMaxDist:8.5,shadowSteps:44,multiBounce:!0,reflEnabled:!0,reflChecker:!0,reflUseBvh:!0,reflSteps:22,reflRoughCut:.45},very_high:{label:"Very High",rays:3,maxSamples:160,denoisePasses:3,giSteps:16,giMaxDist:9.2,shadowSteps:52,multiBounce:!0,reflEnabled:!0,reflChecker:!1,reflUseBvh:!0,reflSteps:26,reflRoughCut:.55},ultra:{label:"Ultra (Reference)",rays:4,maxSamples:224,denoisePasses:3,giSteps:20,giMaxDist:10,shadowSteps:64,multiBounce:!0,reflEnabled:!0,reflChecker:!1,reflUseBvh:!0,reflSteps:32,reflRoughCut:.65}},Pt=262144,ci=Pt-1,Ge=[64,64,40],Ut=3.5,ui=`
struct CamU {
  viewProj: mat4x4<f32>,
  view: mat4x4<f32>,
  dynPosRad: array<vec4<f32>, 4>,
  dynColRough: array<vec4<f32>, 4>,
};
@group(0) @binding(0) var<uniform> cam: CamU;

struct VIn {
  @location(0) pos: vec3<f32>,
  @location(1) nor: vec3<f32>,
  @location(2) colRough: vec4<f32>,
};
struct DynVIn {
  @location(0) pos: vec3<f32>,
};
struct VOut {
  @builtin(position) clip: vec4<f32>,
  @location(0) wPos: vec3<f32>,
  @location(1) wNor: vec3<f32>,
  @location(2) colRough: vec4<f32>,
  @location(3) viewZ: f32,
};
@vertex fn vs(v: VIn) -> VOut {
  var o: VOut;
  let wp = vec4<f32>(v.pos, 1.0);
  o.clip = cam.viewProj * wp;
  o.wPos = v.pos;
  o.wNor = v.nor;
  o.colRough = v.colRough;
  o.viewZ = -(cam.view * wp).z;
  return o;
}
@vertex fn vsDyn(v: DynVIn, @builtin(instance_index) inst: u32) -> VOut {
  var o: VOut;
  let pr = cam.dynPosRad[inst];
  let cr = cam.dynColRough[inst];
  let wpos = pr.xyz + v.pos * pr.w;
  let wp = vec4<f32>(wpos, 1.0);
  o.clip = cam.viewProj * wp;
  o.wPos = wpos;
  o.wNor = normalize(v.pos);
  o.colRough = cr;
  o.viewZ = -(cam.view * wp).z;
  return o;
}
struct GOut {
  @location(0) posDepth: vec4<f32>,
  @location(1) normal: vec4<f32>,
  @location(2) albedo: vec4<f32>,
};
@fragment fn fs(i: VOut) -> GOut {
  var o: GOut;
  o.posDepth = vec4<f32>(i.wPos, i.viewZ);
  let isMetal = select(0.0, 1.0, i.colRough.a < 0.0);
  o.normal = vec4<f32>(normalize(i.wNor), 1.0 + isMetal);
  o.albedo = vec4<f32>(i.colRough.rgb, abs(i.colRough.a));
  return o;
}
`,fi=`
struct RelightU {
  sdfMin: vec4<f32>,
  sdfInvSpan: vec4<f32>,
  sunDir: vec4<f32>,      // xyz=dir, w=radScale
  emissivePos: vec4<f32>, // xyz=pos, w=radius
  emissiveCol: vec4<f32>, // rgb=color, w=bounceWeight
  dims: vec4<u32>,        // xyz=radDims, w=pass(0=direct,1=bounce)
};
@group(0) @binding(0) var<uniform> u: RelightU;
@group(0) @binding(1) var sdfTex: texture_3d<f32>;
@group(0) @binding(2) var linSamp: sampler;
@group(0) @binding(3) var albedoVol: texture_3d<f32>;
@group(0) @binding(4) var normalVol: texture_3d<f32>;
@group(0) @binding(5) var prevRadVol: texture_3d<f32>;
@group(0) @binding(6) var outRadVol: texture_storage_3d<rgba8unorm, write>;

fn sampleSDF(p: vec3<f32>) -> f32 {
  let uv = (p - u.sdfMin.xyz) * u.sdfInvSpan.xyz;
  if (any(uv < vec3<f32>(0.0)) || any(uv > vec3<f32>(1.0))) { return 1e4; }
  return textureSampleLevel(sdfTex, linSamp, uv, 0.0).r;
}

fn voxelCenter(c: vec3<i32>) -> vec3<f32> {
  let uv = (vec3<f32>(c) + 0.5) / vec3<f32>(u.dims.xyz);
  return u.sdfMin.xyz + uv / u.sdfInvSpan.xyz;
}

fn decodeDilOffset(codeF: f32) -> vec3<i32> {
  let code = i32(round(codeF * 255.0));
  if (code <= 0 || code > 27) { return vec3<i32>(0); }
  let c = code - 1;
  return vec3<i32>((c % 3) - 1, ((c / 3) % 3) - 1, (c / 9) - 1);
}

fn sdfSunSh(p: vec3<f32>, n: vec3<f32>, sDir: vec3<f32>) -> f32 {
  let ro = p + n * 0.06 + sDir * 0.04;
  var t = 0.04;
  var res = 1.0;
  for (var s = 0u; s < 20u; s++) {
    let d = sampleSDF(ro + sDir * t);
    if (d > 100.0) { break; }
    if (d < 0.012) { return 0.0; }
    res = min(res, 8.0 * d / t);
    t += max(d * 0.85, 0.06);
    if (t > 9.0) { break; }
  }
  return clamp(res, 0.0, 1.0);
}

fn sdfPtSh(p: vec3<f32>, n: vec3<f32>, lp: vec3<f32>, rLim: f32) -> f32 {
  let toL = lp - p;
  let dist = length(toL);
  if (dist < rLim + 0.04) { return 1.0; }
  let lDir = toL / dist;
  let ro = p + n * 0.05 + lDir * 0.03;
  var t = 0.03;
  let tMax = dist - rLim - 0.03;
  var res = 1.0;
  for (var s = 0u; s < 16u; s++) {
    let d = sampleSDF(ro + lDir * t);
    if (d < 0.01) { return 0.0; }
    res = min(res, 6.0 * d / t);
    t += max(d * 0.85, 0.05);
    if (t > tMax) { break; }
  }
  return clamp(res, 0.0, 1.0);
}

@compute @workgroup_size(4, 4, 4)
fn relightDirect(@builtin(global_invocation_id) gid: vec3<u32>) {
  if (any(gid >= u.dims.xyz)) { return; }
  let coord = vec3<i32>(gid);
  let alb = textureLoad(albedoVol, coord, 0);
  let norEnc = textureLoad(normalVol, coord, 0);
  let p = voxelCenter(coord);

  // Inject floating emissive orb directly into open-air voxels overlapping orb sphere
  let eCol = u.emissiveCol.rgb;
  let hasOrb = dot(eCol, eCol) > 1e-4;
  if (hasOrb) {
    let distOrb = length(p - u.emissivePos.xyz);
    if (distOrb < u.emissivePos.w + 0.14) {
      let fall = smoothstep(u.emissivePos.w + 0.14, u.emissivePos.w * 0.5, distOrb);
      let enc = clamp((eCol * 2.2 * fall) / u.sunDir.w, vec3<f32>(0.0), vec3<f32>(1.0));
      textureStore(outRadVol, coord, vec4<f32>(enc, 1.0));
      return;
    }
  }

  var srcCoord = coord;
  var occupied = alb.a > 0.5;
  if (!occupied) {
    let off = decodeDilOffset(norEnc.a);
    if (any(off != vec3<i32>(0))) {
      srcCoord = clamp(coord + off, vec3<i32>(0), vec3<i32>(u.dims.xyz) - 1);
      occupied = true;
    }
  }
  if (!occupied) {
    textureStore(outRadVol, coord, vec4<f32>(0.0));
    return;
  }

  let sAlb = textureLoad(albedoVol, srcCoord, 0).rgb;
  let sNor = normalize(textureLoad(normalVol, srcCoord, 0).xyz * 2.0 - 1.0);
  let sp = voxelCenter(srcCoord);
  let sDir = normalize(u.sunDir.xyz);
  let ndl = max(0.0, dot(sNor, sDir));
  var sunSh = 0.0;
  if (ndl > 0.001) { sunSh = sdfSunSh(sp, sNor, sDir); }
  let skyF = 0.42 + 0.32 * max(0.0, sNor.z);
  var rad = sAlb * (vec3<f32>(3.10, 2.90, 2.55) * ndl * sunSh + vec3<f32>(0.56, 0.64, 0.76) * skyF);

  if (hasOrb) {
    let toO = u.emissivePos.xyz - sp;
    let d2 = dot(toO, toO);
    let dist = sqrt(d2);
    let lDir = toO / max(dist, 1e-4);
    let ndlO = max(0.0, dot(sNor, lDir));
    if (ndlO > 0.001 && dist < 7.0) {
      let att = 1.0 / (0.32 + d2);
      let oSh = sdfPtSh(sp, sNor, u.emissivePos.xyz, u.emissivePos.w);
      rad += sAlb * eCol * (2.8 * att * ndlO * oSh);
    }
  }

  let enc = clamp(rad / u.sunDir.w, vec3<f32>(0.0), vec3<f32>(1.0));
  textureStore(outRadVol, coord, vec4<f32>(enc, 1.0));
}

@compute @workgroup_size(4, 4, 4)
fn relightBounce(@builtin(global_invocation_id) gid: vec3<u32>) {
  if (any(gid >= u.dims.xyz)) { return; }
  let coord = vec3<i32>(gid);
  let base = textureLoad(prevRadVol, coord, 0);
  if (base.a < 0.5) {
    textureStore(outRadVol, coord, vec4<f32>(0.0));
    return;
  }
  let alb0 = textureLoad(albedoVol, coord, 0);
  let nor0 = textureLoad(normalVol, coord, 0);
  var srcCoord = coord;
  if (alb0.a < 0.5) {
    let off = decodeDilOffset(nor0.a);
    srcCoord = clamp(coord + off, vec3<i32>(0), vec3<i32>(u.dims.xyz) - 1);
  }
  let sAlb = textureLoad(albedoVol, srcCoord, 0).rgb;
  let n = normalize(textureLoad(normalVol, srcCoord, 0).xyz * 2.0 - 1.0);
  let sp = voxelCenter(srcCoord);

  let ax = select(vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(1.0, 0.0, 0.0), abs(n.x) < 0.9);
  let tVec = normalize(cross(n, ax));
  let bVec = cross(n, tVec);
  let dirs = array<vec3<f32>, 6>(
    n,
    normalize(n * 0.55 + tVec * 0.835),
    normalize(n * 0.55 - tVec * 0.835),
    normalize(n * 0.55 + bVec * 0.835),
    normalize(n * 0.55 - bVec * 0.835),
    normalize(n * 0.8 + (tVec + bVec) * 0.42)
  );
  var ind = vec3<f32>(0.0);
  for (var i = 0u; i < 6u; i++) {
    let w = dirs[i];
    var dist = 0.25;
    for (var k = 0u; k < 6u; k++) {
      let q = sp + w * dist;
      let d = sampleSDF(q);
      if (d > 100.0) { break; }
      if (d < 0.08) {
        let uv = (q - u.sdfMin.xyz) * u.sdfInvSpan.xyz;
        if (all(uv >= vec3<f32>(0.0)) && all(uv <= vec3<f32>(1.0))) {
          ind += textureSampleLevel(prevRadVol, linSamp, uv, 0.0).rgb * u.sunDir.w;
        }
        break;
      }
      dist += max(d * 0.9, 0.22);
      if (dist > 5.0) { break; }
    }
  }
  let direct = base.rgb * u.sunDir.w;
  let total = direct + sAlb * (ind * (u.emissiveCol.w / 6.0));
  let enc = clamp(total / u.sunDir.w, vec3<f32>(0.0), vec3<f32>(1.0));
  textureStore(outRadVol, coord, vec4<f32>(enc, 1.0));
}
`,di=`
struct HashEntry {
  key: atomic<u32>,
  aoSum: atomic<u32>,
  giR: atomic<u32>,
  giG: atomic<u32>,
  giB: atomic<u32>,
  count: atomic<u32>,
  lastFrame: atomic<u32>,
};
struct DecayU {
  params: vec4<u32>, // x=slots, y=frame, z=decayShift(0=none,1=soft), w=clearAll
};
@group(0) @binding(0) var<uniform> u: DecayU;
@group(0) @binding(1) var<storage, read_write> hashTable: array<HashEntry>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (idx >= u.params.x) { return; }
  if (u.params.w != 0u) {
    atomicStore(&hashTable[idx].key, 0u);
    atomicStore(&hashTable[idx].aoSum, 0u);
    atomicStore(&hashTable[idx].giR, 0u);
    atomicStore(&hashTable[idx].giG, 0u);
    atomicStore(&hashTable[idx].giB, 0u);
    atomicStore(&hashTable[idx].count, 0u);
    atomicStore(&hashTable[idx].lastFrame, 0u);
    return;
  }
  let k = atomicLoad(&hashTable[idx].key);
  if (k == 0u) { return; }
  let cnt = atomicLoad(&hashTable[idx].count);
  let age = atomicLoad(&hashTable[idx].lastFrame);
  if (u.params.y > age + 240u) {
    atomicStore(&hashTable[idx].key, 0u);
    atomicStore(&hashTable[idx].count, 0u);
    return;
  }
  // Soft lighting-change decay: keep ~75% weight capped at 6 samples so moving sun/orb
  // updates smoothly with zero black flash and zero flicker.
  if (u.params.z != 0u && cnt > 6u) {
    let targetCnt = 6u;
    let aoOld = atomicLoad(&hashTable[idx].aoSum);
    let rOld = atomicLoad(&hashTable[idx].giR);
    let gOld = atomicLoad(&hashTable[idx].giG);
    let bOld = atomicLoad(&hashTable[idx].giB);
    atomicStore(&hashTable[idx].aoSum, (aoOld * targetCnt) / cnt);
    atomicStore(&hashTable[idx].giR, (rOld * targetCnt) / cnt);
    atomicStore(&hashTable[idx].giG, (gOld * targetCnt) / cnt);
    atomicStore(&hashTable[idx].giB, (bOld * targetCnt) / cnt);
    atomicStore(&hashTable[idx].count, targetCnt);
  }
}
`,hi=`
struct TraceU {
  viewProj: mat4x4<f32>,
  sdfMin: vec4<f32>,
  sdfInvSpan: vec4<f32>,
  gridMinSize: vec4<f32>,   // xyz=gridMin, w=gridSize
  gridDimsRange: vec4<f32>, // xyz=gridDims, w=contactRange
  sunDirScale: vec4<f32>,   // xyz=sunDir, w=radScale
  emissivePos: vec4<f32>,   // xyz=pos, w=radius
  emissiveCol: vec4<f32>,   // rgb=col, w=giMaxDist
  params: vec4<f32>,        // x=W, y=H, z=frame, w=contactBias
  flags: vec4<u32>,         // x=rays, y=maxSamples, z=useGI(0/1), w=useHash(0/1)
  extra: vec4<u32>,         // x=shadowSteps, y=tableMask, z=flags(bit0=reuse,bit1=traceSh,bit2=multiBounce,bits8..15=giSteps), w=bvhNodeCount
  rootMin: vec4<f32>,
  rootSpan: vec4<f32>,
  dynPosRad: array<vec4<f32>, 4>,
  dynColRough: array<vec4<f32>, 4>,
};

struct HashEntry {
  key: atomic<u32>,
  aoSum: atomic<u32>,
  giR: atomic<u32>,
  giG: atomic<u32>,
  giB: atomic<u32>,
  count: atomic<u32>,
  lastFrame: atomic<u32>,
};

struct HitRec {
  posDist: vec4<f32>, // xyz=hitPos, w=hitDist (-1 if miss)
  norValid: vec4<f32>,// xyz=hitNormal, w=1 if valid hit
  radVis: vec4<f32>,  // rgb=hitRad, w=rayVis
};

@group(0) @binding(0) var<uniform> u: TraceU;
@group(0) @binding(1) var gPosDepth: texture_2d<f32>;
@group(0) @binding(2) var gNormal: texture_2d<f32>;
@group(0) @binding(3) var sdfTex: texture_3d<f32>;
@group(0) @binding(4) var radVol: texture_3d<f32>;
@group(0) @binding(5) var linSamp: sampler;
@group(0) @binding(6) var<storage, read> bvhNodes: array<vec4<u32>>;
@group(0) @binding(7) var<storage, read> bvhTris: array<vec4<f32>>;
@group(0) @binding(8) var<storage, read> bvhGrid: array<vec2<u32>>;
@group(0) @binding(9) var<storage, read_write> hashTable: array<HashEntry>;
@group(0) @binding(10) var outAOGI: texture_storage_2d<rgba16float, write>;
@group(0) @binding(11) var outMeta: texture_storage_2d<rgba16float, write>;
@group(0) @binding(12) var<storage, read_write> stats: array<atomic<u32>>;
@group(0) @binding(13) var gAlbedoRough: texture_2d<f32>;
@group(0) @binding(14) var prevHistMeta: texture_2d<f32>;

var<workgroup> sharedHits: array<HitRec, 64>;

fn ign(q: vec2<f32>) -> f32 {
  return fract(52.9829189 * fract(dot(q, vec2<f32>(0.06711056, 0.00583715))));
}

fn vdc2(bits_in: u32) -> f32 {
  var b = bits_in;
  b = (b << 16u) | (b >> 16u);
  b = ((b & 0x55555555u) << 1u) | ((b & 0xAAAAAAAAu) >> 1u);
  b = ((b & 0x33333333u) << 2u) | ((b & 0xCCCCCCCCu) >> 2u);
  b = ((b & 0x0F0F0F0Fu) << 4u) | ((b & 0xF0F0F0F0u) >> 4u);
  b = ((b & 0x00FF00FFu) << 8u) | ((b & 0xFF00FF00u) >> 8u);
  return f32(b) * 2.3283064365386963e-10;
}

fn vdc3(n_in: u32) -> f32 {
  var n = n_in;
  var f = 1.0;
  var r = 0.0;
  for (var j = 0u; j < 6u; j++) {
    f /= 3.0;
    r += f * f32(n % 3u);
    n /= 3u;
  }
  return r;
}

fn pcg(v_in: u32) -> u32 {
  var state = v_in * 747796405u + 2891336453u;
  let word = ((state >> ((state >> 28u) + 4u)) ^ state) * 277803737u;
  return (word >> 22u) ^ word;
}

fn hashCell(cx: i32, cy: i32, cz: i32, nCode: u32, lod: u32) -> vec2<u32> {
  let ux = bitcast<u32>(cx);
  let uy = bitcast<u32>(cy);
  let uz = bitcast<u32>(cz);
  let h1 = pcg(ux ^ pcg(uy ^ pcg(uz ^ pcg((nCode << 5u) | lod))));
  var h2 = pcg(uz ^ pcg(ux ^ pcg(uy ^ pcg(((lod << 12u) | nCode) ^ 0x9e3779b9u))));
  if (h2 == 0u) { h2 = 1u; }
  return vec2<u32>(h1, h2);
}

fn sampleSDF(p: vec3<f32>) -> f32 {
  let uv = (p - u.sdfMin.xyz) * u.sdfInvSpan.xyz;
  var d = 1e4;
  if (all(uv >= vec3<f32>(0.0)) && all(uv <= vec3<f32>(1.0))) {
    d = textureSampleLevel(sdfTex, linSamp, uv, 0.0).r;
  }
  if ((u.extra.z & 8u) != 0u) {
    for (var i = 0u; i < 4u; i++) {
      let pr = u.dynPosRad[i];
      if (pr.w > 0.0) {
        d = min(d, length(p - pr.xyz) - pr.w);
      }
    }
  }
  return d;
}

fn evalDynSphereRad(p: vec3<f32>) -> vec4<f32> {
  if ((u.extra.z & 8u) == 0u) { return vec4<f32>(0.0); }
  for (var i = 0u; i < 4u; i++) {
    let pr = u.dynPosRad[i];
    if (pr.w > 0.0) {
      let rel = p - pr.xyz;
      let dist = length(rel);
      if (abs(dist - pr.w) < 0.07) {
        let hn = rel / max(dist, 1e-4);
        let alb = u.dynColRough[i].rgb;
        let sDir = normalize(u.sunDirScale.xyz);
        let ndl = max(0.0, dot(hn, sDir));
        let skyF = 0.42 + 0.32 * max(0.0, hn.z);
        var rad = alb * (vec3<f32>(3.10, 2.90, 2.55) * ndl + vec3<f32>(0.56, 0.64, 0.76) * skyF);
        return vec4<f32>(rad, 1.0);
      }
    }
  }
  return vec4<f32>(0.0);
}

fn sampleRad(p: vec3<f32>) -> vec3<f32> {
  let uv = (p - u.sdfMin.xyz) * u.sdfInvSpan.xyz;
  if (any(uv < vec3<f32>(0.0)) || any(uv > vec3<f32>(1.0))) { return vec3<f32>(0.0); }
  return textureSampleLevel(radVol, linSamp, uv, 0.0).rgb * u.sunDirScale.w;
}

// Hybrid Screen-Space + World radVol Diffuse GI Hit Evaluation:
// Projects bounce hitP into the half-res G-buffer for sub-centimeter triangle-sharp albedo, normal,
// sun shadow & emissive orb radiance (zero 11cm voxel light leak!), falling back seamlessly to
// 360-deg world-space radVol for off-screen, back-facing, or occluded hits!
fn evalGIHitRadiance(hitP: vec3<f32>, rayDir: vec3<f32>) -> vec3<f32> {
  let dynR = evalDynSphereRad(hitP);
  if (dynR.a > 0.5) { return dynR.rgb; }
  let clip = u.viewProj * vec4<f32>(hitP, 1.0);
  if (clip.w > 0.1 && u.params.z > 0.5) {
    let ndc = clip.xy / clip.w;
    if (abs(ndc.x) < 0.99 && abs(ndc.y) < 0.99) {
      let uv = vec2<f32>(ndc.x * 0.5 + 0.5, 0.5 - ndc.y * 0.5);
      let iq = clamp(vec2<i32>(uv * u.params.xy), vec2<i32>(0), vec2<i32>(u.params.xy) - 1);
      let gpd = textureLoad(gPosDepth, iq, 0);
      let gnr = textureLoad(gNormal, iq, 0);
      if (gpd.w > 0.0 && gnr.w > 0.5 && length(gpd.xyz - hitP) < 0.12) {
        let hn = normalize(gnr.xyz);
        if (dot(hn, -rayDir) > 0.02) {
          let halb = textureLoad(gAlbedoRough, iq, 0).rgb;
          let mt = textureLoad(prevHistMeta, iq, 0);
          let sDir = normalize(u.sunDirScale.xyz);
          let ndl = max(0.0, dot(hn, sDir));
          let sunSh = clamp(mt.x, 0.0, 1.0);
          let skyF = 0.42 + 0.32 * max(0.0, hn.z);
          var rad = halb * (vec3<f32>(3.10, 2.90, 2.55) * ndl * sunSh + vec3<f32>(0.56, 0.64, 0.76) * skyF);
          if (dot(u.emissiveCol.rgb, u.emissiveCol.rgb) > 1e-4) {
            let toO = u.emissivePos.xyz - hitP;
            let d2 = dot(toO, toO);
            let dist = sqrt(d2);
            let ndlO = max(0.0, dot(hn, toO / max(dist, 1e-4)));
            if (ndlO > 0.001 && dist < 7.0) {
              rad += halb * u.emissiveCol.rgb * (2.8 * ndlO * clamp(mt.y, 0.0, 1.0) / (0.32 + d2));
            }
          }
          // When multi-bounce is enabled, blend in 2nd-bounce energy from radVolB
          if ((u.extra.z & 4u) != 0u) {
            rad = max(rad, sampleRad(hitP));
          }
          return max(rad, vec3<f32>(0.0));
        }
      }
    }
  }
  return sampleRad(hitP);
}

fn boxHit(nd: vec4<u32>, qInv: vec3<f32>, qOff: vec3<f32>, tMax: f32) -> f32 {
  let lo = vec3<f32>(f32(nd.x & 0xFFFFu), f32(nd.x >> 16u), f32(nd.y & 0xFFFFu));
  let hi = vec3<f32>(f32(nd.y >> 16u), f32(nd.z & 0xFFFFu), f32(nd.z >> 16u));
  let a = lo * qInv + qOff;
  let b = hi * qInv + qOff;
  let nearT = min(a, b);
  let farT = max(a, b);
  let t0 = max(0.0, max(nearT.x, max(nearT.y, nearT.z)));
  let t1 = min(tMax, min(farT.x, min(farT.y, farT.z)));
  return select(-1.0, t0, t1 >= t0);
}

fn testLeafHit(leafMeta: u32, origin: vec3<f32>, w: vec3<f32>, bestT: ptr<function, f32>, bestN: ptr<function, vec3<f32>>) -> bool {
  let first = (leafMeta & 0x7FFFFFFFu) >> 3u;
  let count = leafMeta & 7u;
  var hit = false;
  for (var j = 0u; j < 7u; j++) {
    if (j >= count) { break; }
    let tri = (first + j) * 3u;
    let v0 = bvhTris[tri].xyz;
    let e1 = bvhTris[tri + 1u].xyz;
    let e2 = bvhTris[tri + 2u].xyz;
    let h = cross(w, e2);
    let det = dot(e1, h);
    if (abs(det) < 1e-10) { continue; }
    let invDet = 1.0 / det;
    let s = origin - v0;
    let uu = dot(s, h) * invDet;
    if (uu < 0.0 || uu > 1.0) { continue; }
    let q = cross(s, e1);
    let vv = dot(w, q) * invDet;
    if (vv < 0.0 || uu + vv > 1.0) { continue; }
    let dist = dot(e2, q) * invDet;
    if (dist > 0.0 && dist < *bestT) {
      *bestT = dist;
      *bestN = cross(e1, e2);
      hit = true;
    }
  }
  return hit;
}

fn bvhContactHit(origin: vec3<f32>, w: vec3<f32>, root: u32, cnt: u32, qMin: vec3<f32>, qScale: vec3<f32>, bestT: ptr<function, f32>, bestN: ptr<function, vec3<f32>>) -> bool {
  *bestT = u.gridDimsRange.w;
  if (cnt == 0u) { return false; }
  let inv = vec3<f32>(1.0) / vec3<f32>(
    select(w.x, 1e-12, abs(w.x) < 1e-12),
    select(w.y, 1e-12, abs(w.y) < 1e-12),
    select(w.z, 1e-12, abs(w.z) < 1e-12)
  );
  let qInv = qScale * inv;
  let qOff = (qMin - origin) * inv;
  if (cnt == 1u) {
    let nd = bvhNodes[root];
    if (boxHit(nd, qInv, qOff, *bestT) < 0.0) { return false; }
    return testLeafHit(nd.w, origin, w, bestT, bestN);
  }
  var anyHit = false;
  var stack: array<u32, 16>;
  var sp = 0u;
  var pair = root;
  for (var visit = 0u; visit < 512u; visit++) {
    let ndL = bvhNodes[pair];
    let ndR = bvhNodes[pair + 1u];
    let tL = boxHit(ndL, qInv, qOff, *bestT);
    let tR = boxHit(ndR, qInv, qOff, *bestT);
    var hitL = tL >= 0.0 && tL < *bestT;
    var hitR = tR >= 0.0 && tR < *bestT;
    if (hitL && (ndL.w & 0x80000000u) != 0u) {
      if (testLeafHit(ndL.w, origin, w, bestT, bestN)) { anyHit = true; }
      hitL = false;
    }
    if (hitR && (ndR.w & 0x80000000u) != 0u) {
      if (testLeafHit(ndR.w, origin, w, bestT, bestN)) { anyHit = true; }
      hitR = false;
    }
    if (hitL && hitR) {
      if (tL <= tR) {
        if (sp < 16u) { stack[sp] = ndR.w; sp += 1u; }
        pair = ndL.w;
      } else {
        if (sp < 16u) { stack[sp] = ndL.w; sp += 1u; }
        pair = ndR.w;
      }
      continue;
    }
    if (hitL) { pair = ndL.w; continue; }
    if (hitR) { pair = ndR.w; continue; }
    if (sp == 0u) { break; }
    sp -= 1u;
    pair = stack[sp];
  }
  return anyHit;
}

fn sdfSunShadow(pos: vec3<f32>, nor: vec3<f32>, sDir: vec3<f32>, px: vec2<f32>, frame: u32) -> f32 {
  let ndl = dot(nor, sDir);
  if (ndl <= 0.001) { return 0.0; }
  // Stochastic 1.6-deg solar disk jitter + initial step phase jitter:
  // eliminates 100% of deterministic SDF step/voxel contour bands when temporally accumulated!
  let ax = select(vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(1.0, 0.0, 0.0), abs(sDir.x) < 0.9);
  let st = normalize(cross(sDir, ax));
  let sb = cross(sDir, st);
  let u1 = fract(ign(px + vec2<f32>(19.0, 73.0)) + vdc2(frame));
  let u2 = fract(ign(px + vec2<f32>(53.0, 11.0)) + vdc3(frame));
  let rad = 0.028 * sqrt(u1);
  let ang = 6.2831853 * u2;
  let dir = normalize(sDir + st * (rad * cos(ang)) + sb * (rad * sin(ang)));
  let ro = pos + nor * 0.028 + dir * 0.015;
  var t = 0.012 + 0.055 * fract(ign(px + vec2<f32>(7.0, 41.0)) + vdc2(frame + 17u));
  var res = 1.0;
  let steps = max(u.extra.x, 28u);
  for (var s = 0u; s < steps; s++) {
    let d = sampleSDF(ro + dir * t);
    if (d > 100.0) { break; }
    let tol = min(0.010, 0.20 * t * max(ndl, 0.15));
    let dc = d - tol;
    if (dc <= 0.0) { return 0.0; }
    res = min(res, 10.0 * dc / t);
    if (res < 0.01) { return 0.0; }
    t += max(d * 0.72, 0.018);
    if (t > 10.5) { break; }
  }
  res = clamp(res, 0.0, 1.0);
  return res * res * (3.0 - 2.0 * res);
}

fn sdfPointShadow(pos: vec3<f32>, nor: vec3<f32>, lp: vec3<f32>, rLim: f32, px: vec2<f32>, frame: u32) -> f32 {
  // Stochastic spherical area-light jitter across the orb's disk + initial step phase jitter:
  // produces true band-free soft spherical area shadows even when the orb is right next to a wall.
  let u1 = fract(ign(px + vec2<f32>(31.0, 67.0)) + vdc2(frame + 5u));
  let u2 = fract(ign(px + vec2<f32>(71.0, 29.0)) + vdc3(frame + 5u));
  let zJ = 1.0 - 2.0 * u1;
  let rJ = sqrt(max(0.0, 1.0 - zJ * zJ));
  let phiJ = 6.2831853 * u2;
  let jitteredLP = lp + vec3<f32>(rJ * cos(phiJ), rJ * sin(phiJ), zJ) * (rLim * 0.72);
  let toL = jitteredLP - pos;
  let dist = length(toL);
  if (dist < rLim + 0.03 || dist > 7.5) { return 1.0; }
  let lDir = toL / dist;
  if (dot(nor, lDir) <= 0.001) { return 0.0; }
  let ro = pos + nor * 0.025 + lDir * 0.012;
  var t = 0.012 + 0.045 * fract(ign(px + vec2<f32>(13.0, 47.0)) + vdc2(frame + 23u));
  let tMax = dist - rLim * 0.35 - 0.02;
  var res = 1.0;
  for (var s = 0u; s < 36u; s++) {
    let d = sampleSDF(ro + lDir * t);
    if (d < 0.008) { return 0.0; }
    res = min(res, 7.0 * d / t);
    if (res < 0.01) { return 0.0; }
    t += max(d * 0.72, 0.016);
    if (t > tMax) { break; }
  }
  res = clamp(res, 0.0, 1.0);
  return res * res * (3.0 - 2.0 * res);
}

@compute @workgroup_size(8, 8)
fn main(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
  @builtin(local_invocation_index) lidx: u32
) {
  let W = u32(u.params.x);
  let H = u32(u.params.y);
  let validPx = gid.x < W && gid.y < H;

  // Initialize workgroup shared slot
  sharedHits[lidx] = HitRec(vec4<f32>(0.0, 0.0, 0.0, -1.0), vec4<f32>(0.0), vec4<f32>(0.0, 0.0, 0.0, 1.0));

  var p = vec3<f32>(0.0);
  var n = vec3<f32>(0.0, 0.0, 1.0);
  var viewDepth = 0.0;
  var isSurf = false;

  if (validPx) {
    let pd = textureLoad(gPosDepth, vec2<i32>(gid.xy), 0);
    let gn = textureLoad(gNormal, vec2<i32>(gid.xy), 0);
    viewDepth = pd.w;
    if (viewDepth > 0.0 && gn.w > 0.5) {
      p = pd.xyz;
      n = normalize(gn.xyz);
      isSurf = true;
    }
  }

  let frame = u32(u.params.z);
  let px = vec2<f32>(f32(gid.x) + 0.5, f32(gid.y) + 0.5);
  let useGI = u.flags.z != 0u;
  let useHash = u.flags.w != 0u;
  let maxSamples = u.flags.y;
  let tableMask = u.extra.y;

  // 1) SHaRC World-Space Spatial Hash lookup (distance-LOD + tangent-plane jitter)
  var slotFound = 0xFFFFFFFFu;
  var cacheHit = false;
  var cachedAO = 1.0;
  var cachedGI = vec3<f32>(0.0);
  var cachedCount = 0u;

  if (isSurf && useHash) {
    let lod = u32(clamp(floor(log2(max(viewDepth * 0.25, 0.5))), 0.0, 4.0));
    let cellSize = 0.028 * exp2(f32(lod));
    let ax = select(vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(1.0, 0.0, 0.0), abs(n.x) < 0.9);
    let tang = normalize(cross(n, ax));
    let bitang = cross(n, tang);
    let jx = (fract(ign(px + vec2<f32>(11.0, 23.0)) + vdc2(frame)) - 0.5) * cellSize;
    let jy = (fract(ign(px + vec2<f32>(41.0, 7.0)) + vdc3(frame)) - 0.5) * cellSize;
    let pj = p + tang * jx + bitang * jy;
    let cx = i32(floor(pj.x / cellSize));
    let cy = i32(floor(pj.y / cellSize));
    let cz = i32(floor(pj.z / cellSize));
    let nxQ = u32(clamp(floor((n.x * 0.5 + 0.5) * 3.99), 0.0, 3.0));
    let nyQ = u32(clamp(floor((n.y * 0.5 + 0.5) * 3.99), 0.0, 3.0));
    let nzQ = u32(clamp(floor((n.z * 0.5 + 0.5) * 3.99), 0.0, 3.0));
    let nCode = nxQ | (nyQ << 2u) | (nzQ << 4u);
    let h = hashCell(cx, cy, cz, nCode, lod);
    let baseSlot = h.x & tableMask;
    let key = h.y;

    for (var probe = 0u; probe < 12u; probe++) {
      let sIdx = (baseSlot + probe) & tableMask;
      let existing = atomicLoad(&hashTable[sIdx].key);
      if (existing == key) {
        slotFound = sIdx;
        cachedCount = atomicLoad(&hashTable[sIdx].count);
        atomicStore(&hashTable[sIdx].lastFrame, frame);
        if (cachedCount > 0u) {
          let invC = 1.0 / (f32(cachedCount) * 65535.0);
          cachedAO = clamp(f32(atomicLoad(&hashTable[sIdx].aoSum)) * invC, 0.0, 1.0);
          cachedGI = vec3<f32>(
            f32(atomicLoad(&hashTable[sIdx].giR)),
            f32(atomicLoad(&hashTable[sIdx].giG)),
            f32(atomicLoad(&hashTable[sIdx].giB))
          ) * (u.sunDirScale.w * invC);
          if (cachedCount >= maxSamples) { cacheHit = true; }
        }
        break;
      }
      if (existing == 0u) {
        let res = atomicCompareExchangeWeak(&hashTable[sIdx].key, 0u, key);
        if (res.exchanged || res.old_value == key) {
          slotFound = sIdx;
          if (res.exchanged) {
            atomicStore(&hashTable[sIdx].aoSum, 0u);
            atomicStore(&hashTable[sIdx].giR, 0u);
            atomicStore(&hashTable[sIdx].giG, 0u);
            atomicStore(&hashTable[sIdx].giB, 0u);
            atomicStore(&hashTable[sIdx].count, 0u);
            atomicStore(&hashTable[sIdx].lastFrame, frame);
          }
          break;
        }
      }
    }
  }

  // 2) Trace AO + 1-Bounce/Multi-Bounce GI if not converged in SHaRC cache
  var tracedAO = cachedAO;
  var tracedGI = cachedGI;
  var avgHitDist = 1.12;
  let needTrace = isSurf && !cacheHit;

  if (needTrace) {
    let nd = u.flags.x;
    let ax = select(vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(1.0, 0.0, 0.0), abs(n.x) < 0.9);
    let tVec = normalize(cross(n, ax));
    let bVec = cross(n, tVec);
    let su = ign(px);
    let sp = ign(px + vec2<f32>(37.0, 17.0));
    let fu = fract(su + vdc2(frame));
    let phiBase = 6.2831853 * fract(sp + vdc3(frame));

    let cRange = u.gridDimsRange.w;
    let origin = p + n * u.params.w;

    // 1-Lipschitz empty-sphere skip
    var minCosClear = 2.0;
    let dClear2 = sampleSDF(p + n * (2.0 * cRange));
    if (dClear2 >= 2.0 * cRange - 0.004 && dClear2 < 1e3) {
      minCosClear = 0.25;
    } else {
      let dClear1 = sampleSDF(p + n * cRange);
      if (dClear1 >= cRange - 0.003 && dClear1 < 1e3) { minCosClear = 0.5; }
    }

    // Hoisted 3D contact grid lookup (direct storage buffer)
    var cellRoot = 0u;
    var cellCnt = 0u;
    var cellQMin = u.rootMin.xyz;
    var cellQScale = u.rootSpan.xyz * (1.0 / 65535.0);
    let gSize = u.gridMinSize.w;
    if (gSize > 0.0) {
      let gDims = vec3<i32>(u.gridDimsRange.xyz);
      let cell = vec3<i32>(floor((p - u.gridMinSize.xyz) / gSize));
      if (all(cell >= vec3<i32>(0)) && all(cell < gDims)) {
        let cid = u32((cell.z * gDims.y + cell.y) * gDims.x + cell.x);
        let bnd = bvhGrid[cid];
        cellRoot = bnd.x;
        cellCnt = bnd.y;
        cellQMin = u.gridMinSize.xyz + vec3<f32>(cell) * gSize - vec3<f32>(cRange + abs(u.params.w));
        cellQScale = vec3<f32>((gSize + 2.0 * (cRange + abs(u.params.w))) * (1.0 / 65535.0));
      }
    } else {
      cellCnt = u.extra.w;
    }

    var visSum = 0.0;
    var giSum = vec3<f32>(0.0);
    var hitDistSum = 0.0;
    var bestShare = HitRec(vec4<f32>(0.0, 0.0, 0.0, -1.0), vec4<f32>(0.0), vec4<f32>(0.0, 0.0, 0.0, 1.0));

    for (var i = 0u; i < 4u; i++) {
      if (i >= nd) { break; }
      let uu = clamp((f32(i) + fu) / f32(nd), 1e-4, 0.9999);
      let phi = phiBase + f32(i) * (6.2831853 / f32(nd));
      let cosn = sqrt(1.0 - uu);
      let sinT = sqrt(uu);
      let w = tVec * (sinT * cos(phi)) + bVec * (sinT * sin(phi)) + n * cosn;

      var tHit = cRange;
      var hitN = vec3<f32>(0.0);
      var blocked = false;
      if (cosn < minCosClear) {
        blocked = bvhContactHit(origin, w, cellRoot, cellCnt, cellQMin, cellQScale, &tHit, &hitN);
      }

      var v = 1.0;
      var rad = vec3<f32>(0.0);
      var rayHitT = u.emissiveCol.w;

      if (blocked) {
        v = 0.0;
        rayHitT = tHit;
        if (useGI) {
          let nl = length(hitN);
          if (nl > 1e-8) {
            let hn = hitN / nl;
            if (dot(hn, -w) > 0.0) {
              rad = evalGIHitRadiance(origin + w * tHit, w);
              if (tHit < 0.15) {
                let sDir = normalize(u.sunDirScale.xyz);
                let hitNdl = max(0.0, dot(hn, sDir));
                rad *= mix(0.28 + 0.72 * smoothstep(0.0, 0.16, hitNdl), 1.0, smoothstep(0.04, 0.15, tHit));
              }
              if (i == 0u) {
                bestShare = HitRec(vec4<f32>(origin + w * tHit, tHit), vec4<f32>(hn, 1.0), vec4<f32>(rad, 0.0));
              }
            }
          }
        } else if (i == 0u) {
          let hn = select(vec3<f32>(0.0, 0.0, 1.0), normalize(hitN), length(hitN) > 1e-8);
          bestShare = HitRec(vec4<f32>(origin + w * tHit, tHit), vec4<f32>(hn, 1.0), vec4<f32>(0.0));
        }
      } else {
        var s = cRange;
        var minD = 1e4;
        var tMinD = cRange;
        for (var k = 0u; k < 16u; k++) {
          let d = sampleSDF(p + w * s);
          if (d < minD) { minD = d; tMinD = s; }
          let e = max(min(0.025, 0.1 * s * cosn), 1e-6);
          v = min(v, clamp((d + e) / (4.0 * e), 0.0, 1.0));
          if (v < 0.01) { break; }
          s += max(d, 0.072);
          if (s > 1.12) { break; }
        }
        if (useGI) {
          if (v < 0.5) {
            rayHitT = tMinD;
            rad = evalGIHitRadiance(p + w * tMinD, w);
          } else {
            var sg = max(s, 1.12);
            var hitFar = false;
            let giMaxSteps = max(u.extra.z >> 8u, 8u);
            for (var k = 0u; k < giMaxSteps; k++) {
              let d = sampleSDF(p + w * sg);
              if (d > 100.0) { break; }
              if (d < 0.045) {
                rayHitT = sg;
                rad = evalGIHitRadiance(p + w * sg, w);
                hitFar = true;
                break;
              }
              sg += select(max(d, 0.08), d * 1.15, d > 0.30);
              if (sg > u.emissiveCol.w) { break; }
            }
            if (!hitFar) {
              // Subtle skylight contribution on open ceiling hits
              rad = vec3<f32>(0.18, 0.22, 0.28) * max(0.0, w.z);
            }
          }
          if (i == 0u && rayHitT < u.emissiveCol.w * 0.95) {
            bestShare = HitRec(vec4<f32>(p + w * rayHitT, rayHitT), vec4<f32>(-w, 1.0), vec4<f32>(rad, v));
          }
        } else if (i == 0u && v < 0.5) {
          bestShare = HitRec(vec4<f32>(p + w * tMinD, tMinD), vec4<f32>(-w, 1.0), vec4<f32>(0.0, 0.0, 0.0, v));
        }
      }
      visSum += v;
      giSum += rad;
      hitDistSum += rayHitT;
    }

    sharedHits[lidx] = bestShare;
    tracedAO = visSum / f32(nd);
    tracedGI = giSum / f32(nd);
    avgHitDist = hitDistSum / f32(nd);
  }

  // 3) ReSTIR-GI 4-Neighbor Weighted Spatial Reservoir Reuse in 8x8 Workgroup Shared Memory
  // Uses exact spatial Jacobian + midpoint SDF visibility validation so GI never leaks across thin walls!
  workgroupBarrier();

  if (needTrace && (u.extra.z & 1u) != 0u) {
    let lx = lidx & 7u;
    let ly = lidx >> 3u;
    let peers = array<u32, 4>(
      (ly << 3u) | (lx ^ 1u),
      ((ly ^ 1u) << 3u) | lx,
      (ly << 3u) | ((lx + 2u) & 7u),
      (((ly + 2u) & 7u) << 3u) | lx
    );
    var reuseVis = 0.0;
    var reuseGI = vec3<f32>(0.0);
    var reuseW = 0.0;
    for (var pi = 0u; pi < 4u; pi++) {
      let hr = sharedHits[peers[pi]];
      if (hr.norValid.w > 0.5 && hr.posDist.w > 0.02) {
        let toH = hr.posDist.xyz - p;
        let dH = length(toH);
        if (dH > 0.04 && dH < u.emissiveCol.w) {
          let wH = toH / dH;
          let cosIn = dot(n, wH);
          let cosOut = dot(hr.norValid.xyz, -wH);
          if (cosIn > 0.06 && cosOut > 0.04) {
            // Midpoint SDF visibility validation on immediate peers (prevents thin-wall light leaking at low cost)
            var visOk = true;
            if (pi < 2u) {
              visOk = sampleSDF(p + wH * min(dH * 0.5, 0.45)) > -0.02;
            }
            if (visOk) {
              // Exact ReSTIR-GI spatial Jacobian (clamped to suppress fireflies)
              let jac = clamp((hr.posDist.w * hr.posDist.w) / max(dH * dH, 0.05), 0.25, 1.8);
              let wt = clamp(cosIn * jac * 0.22, 0.0, 0.22);
              if (dH <= 1.12) { reuseVis += hr.radVis.w * wt; } else { reuseVis += wt; }
              reuseGI += hr.radVis.rgb * wt;
              reuseW += wt;
            }
          }
        }
      }
    }
    if (reuseW > 0.01) {
      tracedAO = (tracedAO + reuseVis) / (1.0 + reuseW);
      tracedGI = (tracedGI + reuseGI) / (1.0 + reuseW);
    }
  }

  // 4) Commit to SHaRC World-Space Spatial Hash Cache + output half-res targets
  if (!validPx) { return; }
  if (!isSurf) {
    textureStore(outAOGI, vec2<i32>(gid.xy), vec4<f32>(0.0, 0.0, 0.0, 1.0));
    textureStore(outMeta, vec2<i32>(gid.xy), vec4<f32>(1.0, 1.0, 1.0, 0.0));
    return;
  }

  var finalAO = tracedAO;
  var finalGI = tracedGI;
  var hitFlag = 0.0;

  if (cacheHit) {
    atomicAdd(&stats[1], 1u);
    hitFlag = 1.0;
  } else {
    atomicAdd(&stats[0], 1u);
    if (useHash && slotFound != 0xFFFFFFFFu) {
      let addAO = u32(clamp(tracedAO, 0.0, 1.0) * 65535.0);
      let invS = 65535.0 / u.sunDirScale.w;
      let addR = u32(clamp(tracedGI.r * invS, 0.0, 65535.0));
      let addG = u32(clamp(tracedGI.g * invS, 0.0, 65535.0));
      let addB = u32(clamp(tracedGI.b * invS, 0.0, 65535.0));
      let prevAO = atomicAdd(&hashTable[slotFound].aoSum, addAO);
      let prevR = atomicAdd(&hashTable[slotFound].giR, addR);
      let prevG = atomicAdd(&hashTable[slotFound].giG, addG);
      let prevB = atomicAdd(&hashTable[slotFound].giB, addB);
      let prevCnt = atomicAdd(&hashTable[slotFound].count, 1u);
      atomicStore(&hashTable[slotFound].lastFrame, frame);
      let newCnt = prevCnt + 1u;
      let invN = 1.0 / (f32(newCnt) * 65535.0);
      finalAO = clamp(f32(prevAO + addAO) * invN, 0.0, 1.0);
      finalGI = vec3<f32>(f32(prevR + addR), f32(prevG + addG), f32(prevB + addB)) * (u.sunDirScale.w * invN);
    }
  }

  // Half-res direct sun + orb shadows (skipped completely once static shadows have converged!)
  var sunSh = -1.0;
  var orbSh = -1.0;
  let traceShadows = (u.extra.z & 2u) != 0u;
  if (useGI && traceShadows) {
    sunSh = sdfSunShadow(p, n, normalize(u.sunDirScale.xyz), px, frame);
    if (dot(u.emissiveCol.rgb, u.emissiveCol.rgb) > 1e-4) {
      orbSh = sdfPointShadow(p, n, u.emissivePos.xyz, u.emissivePos.w, px, frame);
    } else {
      orbSh = 1.0;
    }
  }

  let normHit = clamp(avgHitDist / 4.0, 0.05, 1.0);
  textureStore(outAOGI, vec2<i32>(gid.xy), vec4<f32>(finalGI, finalAO));
  textureStore(outMeta, vec2<i32>(gid.xy), vec4<f32>(sunSh, orbSh, normHit, hitFlag));
}
`,pi=`
struct TempU {
  prevViewProj: mat4x4<f32>,
  params: vec4<f32>, // x=W, y=H, z=alpha(0.06..0.14), w=validPrev(0/1)
};
@group(0) @binding(0) var<uniform> u: TempU;
@group(0) @binding(1) var curAOGI: texture_2d<f32>;
@group(0) @binding(2) var curPosDepth: texture_2d<f32>;
@group(0) @binding(3) var curNormal: texture_2d<f32>;
@group(0) @binding(4) var prevAOGI: texture_2d<f32>;
@group(0) @binding(5) var prevPosDepth: texture_2d<f32>;
@group(0) @binding(6) var prevNormal: texture_2d<f32>;
@group(0) @binding(7) var outAOGI: texture_storage_2d<rgba16float, write>;
@group(0) @binding(8) var curMeta: texture_2d<f32>;
@group(0) @binding(9) var prevMeta: texture_2d<f32>;
@group(0) @binding(10) var outMeta: texture_storage_2d<rgba16float, write>;

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let W = i32(u.params.x);
  let H = i32(u.params.y);
  let q = vec2<i32>(gid.xy);
  if (q.x >= W || q.y >= H) { return; }

  let cur = textureLoad(curAOGI, q, 0);
  let curM = textureLoad(curMeta, q, 0);
  let pd = textureLoad(curPosDepth, q, 0);
  let gn = textureLoad(curNormal, q, 0);
  if (pd.w <= 0.0 || gn.w < 0.5) {
    textureStore(outAOGI, q, cur);
    textureStore(outMeta, q, curM);
    return;
  }

  let p = pd.xyz;
  let n = normalize(gn.xyz);
  let planeTol = 0.0025 * pd.w + 0.012;

  // SIGMA-lite 1-SPP Penumbra-Guided Shadow Pre-Filter + REBLUR-lite 3x3 Bilateral Moments
  // Computes local 3x3 bilateral mean & std-dev for fast variance-clamped anti-lag AND
  // filters 1-SPP stochastic penumbras on frame 1 while keeping contact shadows razor sharp!
  var m1 = cur;
  var m2 = cur * cur;
  var nCnt = 1.0;
  let doShadow = curM.x >= -0.5;
  var shSum = select(vec2<f32>(0.0), curM.xy, doShadow);
  var shW = select(0.0, 1.0, doShadow);
  // Only run SIGMA penumbra filter when pixel or neighbor is near a shadow transition (skip deep shadow / full lit!)
  let inPenumbra = doShadow && ((curM.x > 0.01 && curM.x < 0.99) || (curM.y > 0.01 && curM.y < 0.99));
  for (var dy = -1; dy <= 1; dy++) {
    for (var dx = -1; dx <= 1; dx++) {
      if (dx == 0 && dy == 0) { continue; }
      let nq = q + vec2<i32>(dx, dy);
      if (nq.x < 0 || nq.y < 0 || nq.x >= W || nq.y >= H) { continue; }
      let npd = textureLoad(curPosDepth, nq, 0);
      let ngn = textureLoad(curNormal, nq, 0);
      if (npd.w <= 0.0 || ngn.w < 0.5) { continue; }
      if (dot(normalize(ngn.xyz), n) < 0.92) { continue; }
      if (abs(dot(n, npd.xyz - p)) > planeTol) { continue; }
      let nc = textureLoad(curAOGI, nq, 0);
      m1 += nc;
      m2 += nc * nc;
      nCnt += 1.0;
      if (doShadow) {
        let nm = textureLoad(curMeta, nq, 0);
        if (nm.x >= -0.5) {
          let isEdge = inPenumbra || abs(nm.x - curM.x) > 0.06 || abs(nm.y - curM.y) > 0.06;
          if (isEdge) {
            let wk = select(0.55, 0.90, dx == 0 || dy == 0);
            shSum += nm.xy * wk;
            shW += wk;
          }
        }
      }
    }
  }
  // Extra 4-tap stride-2 SIGMA penumbra ring when inside a soft shadow transition (eliminates penumbra banding!)
  if (inPenumbra) {
    let offs = array<vec2<i32>, 4>(vec2<i32>(2, 0), vec2<i32>(-2, 0), vec2<i32>(0, 2), vec2<i32>(0, -2));
    for (var oi = 0u; oi < 4u; oi++) {
      let nq = q + offs[oi];
      if (nq.x < 0 || nq.y < 0 || nq.x >= W || nq.y >= H) { continue; }
      let npd = textureLoad(curPosDepth, nq, 0);
      let ngn = textureLoad(curNormal, nq, 0);
      if (npd.w <= 0.0 || ngn.w < 0.5) { continue; }
      if (dot(normalize(ngn.xyz), n) < 0.92) { continue; }
      if (abs(dot(n, npd.xyz - p)) > planeTol * 2.0) { continue; }
      let nm = textureLoad(curMeta, nq, 0);
      if (nm.x >= -0.5) {
        shSum += nm.xy * 0.45;
        shW += 0.45;
      }
    }
  }
  let mu = m1 / nCnt;
  let sigma = sqrt(max(m2 / nCnt - mu * mu, vec4<f32>(0.0)));
  let sigmaSh = select(curM.xy, shSum / max(shW, 1e-4), doShadow && shW > 1.0);

  if (u.params.w < 0.5) {
    let fireflyClamped = clamp(cur, mu - sigma * 1.5, mu + sigma * 1.5);
    textureStore(outAOGI, q, mix(fireflyClamped, mu, 0.65));
    textureStore(outMeta, q, vec4<f32>(max(sigmaSh, vec2<f32>(0.0)), curM.zw));
    return;
  }

  let clip = u.prevViewProj * vec4<f32>(p, 1.0);
  if (clip.w <= 0.0) {
    textureStore(outAOGI, q, mix(cur, mu, 0.45));
    textureStore(outMeta, q, vec4<f32>(max(sigmaSh, vec2<f32>(0.0)), curM.zw));
    return;
  }
  let ndc = clip.xy / clip.w;
  let uv = vec2<f32>(ndc.x * 0.5 + 0.5, 0.5 - ndc.y * 0.5);
  let res = vec2<f32>(u.params.xy);
  var f = uv * res - 0.5;
  // Snap to texel center when camera is still to avoid recursive bilinear blur
  f = select(f, round(f), abs(f - round(f)) < vec2<f32>(0.02));
  let i0 = vec2<i32>(floor(f));
  let fw = f - floor(f);

  var acc = vec4<f32>(0.0);
  var mAcc = vec2<f32>(0.0);
  var wSum = 0.0;
  for (var k = 0; k < 4; k++) {
    let o = vec2<i32>(k & 1, k >> 1);
    let pq = i0 + o;
    let bw = select(1.0 - fw.x, fw.x, o.x == 1) * select(1.0 - fw.y, fw.y, o.y == 1);
    if (bw < 1e-4 || pq.x < 0 || pq.y < 0 || pq.x >= W || pq.y >= H) { continue; }
    let ppd = textureLoad(prevPosDepth, pq, 0);
    let pgn = textureLoad(prevNormal, pq, 0);
    if (ppd.w <= 0.0 || pgn.w < 0.5) { continue; }
    if (dot(normalize(pgn.xyz), n) < 0.9) { continue; }
    if (abs(dot(n, ppd.xyz - p)) > planeTol) { continue; }
    acc += textureLoad(prevAOGI, pq, 0) * bw;
    mAcc += textureLoad(prevMeta, pq, 0).xy * bw;
    wSum += bw;
  }

  if (wSum > 0.01) {
    var prev = acc / wSum;
    let prevSh = mAcc / wSum;
    // REBLUR-lite soft neighborhood variance clamping: instant anti-lag for moving orb/sun
    // while keeping 1-SPP static frames rock-solid (generous 2.4-sigma box + soft pull)
    let boxMin = mu - sigma * vec4<f32>(3.0, 3.0, 3.0, 3.2) - vec4<f32>(0.06, 0.06, 0.06, 0.04);
    let boxMax = mu + sigma * vec4<f32>(3.0, 3.0, 3.0, 3.2) + vec4<f32>(0.06, 0.06, 0.06, 0.04);
    let clampedPrev = clamp(prev, boxMin, boxMax);
    prev = mix(prev, clampedPrev, 0.22);
    textureStore(outAOGI, q, mix(prev, cur, u.params.z));
    // Reuse converged static shadow directly when curM.x < 0 (shadow trace skipped!)
    let shAlpha = max(u.params.z, 0.16);
    let smoothSh = select(mix(prevSh, sigmaSh, shAlpha), prevSh, !doShadow);
    textureStore(outMeta, q, vec4<f32>(smoothSh, curM.zw));
  } else {
    // Disoccluded pixel: initialize with bilateral 3x3 mean for instant 1-SPP noise suppression!
    textureStore(outAOGI, q, mix(cur, mu, 0.55));
    textureStore(outMeta, q, vec4<f32>(max(sigmaSh, vec2<f32>(0.0)), curM.zw));
  }
}
`,mi=`
struct DenoiseU {
  params: vec4<u32>, // x=W, y=H, z=stepSize, w=filterAO(0/1)
};
@group(0) @binding(0) var<uniform> u: DenoiseU;
@group(0) @binding(1) var srcAOGI: texture_2d<f32>;
@group(0) @binding(2) var gPosDepth: texture_2d<f32>;
@group(0) @binding(3) var gNormal: texture_2d<f32>;
@group(0) @binding(4) var metaTex: texture_2d<f32>;
@group(0) @binding(5) var dstAOGI: texture_storage_2d<rgba16float, write>;

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let W = i32(u.params.x);
  let H = i32(u.params.y);
  let q = vec2<i32>(gid.xy);
  if (q.x >= W || q.y >= H) { return; }

  let pdC = textureLoad(gPosDepth, q, 0);
  let gnC = textureLoad(gNormal, q, 0);
  let cC = textureLoad(srcAOGI, q, 0);
  if (pdC.w <= 0.0 || gnC.w < 0.5) {
    textureStore(dstAOGI, q, cC);
    return;
  }

  let pC = pdC.xyz;
  let nC = normalize(gnC.xyz);
  let metaC = textureLoad(metaTex, q, 0);
  // REBLUR-lite hit-distance-guided kernel: tight contact hits stay sharp, far bounces filter smoothly
  // without luma edge-rejection (which would preserve noisy 1-SPP fireflies as moving splotches!)
  let hitScale = clamp(sqrt(metaC.z) * 1.35, 0.5, 1.0);
  let stepS = max(1, i32(round(f32(u.params.z) * hitScale)));
  let planeTol = (0.0025 * pdC.w + 0.01) * f32(stepS);

  var giSum = cC.rgb;
  var aoSum = cC.a;
  var wSum = 1.0;

  for (var dy = -1; dy <= 1; dy++) {
    for (var dx = -1; dx <= 1; dx++) {
      if (dx == 0 && dy == 0) { continue; }
      let p = q + vec2<i32>(dx, dy) * stepS;
      if (p.x < 0 || p.y < 0 || p.x >= W || p.y >= H) { continue; }
      let pdP = textureLoad(gPosDepth, p, 0);
      let gnP = textureLoad(gNormal, p, 0);
      if (pdP.w <= 0.0 || gnP.w < 0.5) { continue; }
      let nP = normalize(gnP.xyz);
      if (dot(nP, nC) < 0.9) { continue; }
      if (abs(dot(nC, pdP.xyz - pC)) > planeTol) { continue; }
      let cP = textureLoad(srcAOGI, p, 0);
      let wK = select(0.25, 0.5, dx == 0 || dy == 0);
      giSum += cP.rgb * wK;
      aoSum += cP.a * wK;
      wSum += wK;
    }
  }
  let outAO = select(cC.a, aoSum / wSum, u.params.w != 0u);
  textureStore(dstAOGI, q, vec4<f32>(giSum / wSum, outAO));
}
`,vi=`
struct CompU {
  viewProj: mat4x4<f32>,
  eye: vec4<f32>,
  sunDir: vec4<f32>,      // xyz=sunDir, w=useGI(0/1)
  emissivePos: vec4<f32>, // xyz=pos, w=radius
  emissiveCol: vec4<f32>, // rgb=col, w=viewMode(0=shaded,1=aoMask,2=giOnly,3=hashCache,4=reflOnly)
  screen: vec4<f32>,      // x=W, y=H, z=aoW, w=aoH
  sdfMin: vec4<f32>,      // xyz=sdfMin, w=radScale
  sdfInvSpan: vec4<f32>,  // xyz=sdfInvSpan, w=useReflections(0/1)
  dynPosRad: array<vec4<f32>, 4>,
  dynColRough: array<vec4<f32>, 4>,
};
@group(0) @binding(0) var<uniform> u: CompU;
@group(0) @binding(1) var aoGITex: texture_2d<f32>;
@group(0) @binding(2) var gPosDepth: texture_2d<f32>;
@group(0) @binding(3) var gNormal: texture_2d<f32>;
@group(0) @binding(4) var metaTex: texture_2d<f32>;
@group(0) @binding(5) var reflTex: texture_2d<f32>;
@group(0) @binding(6) var sdfTex: texture_3d<f32>;
@group(0) @binding(7) var radVol: texture_3d<f32>;
@group(0) @binding(8) var gAlbedoRough: texture_2d<f32>;
@group(0) @binding(9) var linSamp: sampler;

struct VIn {
  @location(0) pos: vec3<f32>,
  @location(1) nor: vec3<f32>,
  @location(2) colRough: vec4<f32>,
};
struct DynVIn {
  @location(0) pos: vec3<f32>,
};
struct VOut {
  @builtin(position) clip: vec4<f32>,
  @location(0) wPos: vec3<f32>,
  @location(1) wNor: vec3<f32>,
  @location(2) colRough: vec4<f32>,
};
@vertex fn vs(v: VIn) -> VOut {
  var o: VOut;
  o.clip = u.viewProj * vec4<f32>(v.pos, 1.0);
  o.wPos = v.pos;
  o.wNor = v.nor;
  o.colRough = v.colRough;
  return o;
}
@vertex fn vsDyn(v: DynVIn, @builtin(instance_index) inst: u32) -> VOut {
  var o: VOut;
  let pr = u.dynPosRad[inst];
  let cr = u.dynColRough[inst];
  let wpos = pr.xyz + v.pos * pr.w;
  o.clip = u.viewProj * vec4<f32>(wpos, 1.0);
  o.wPos = wpos;
  o.wNor = normalize(v.pos);
  o.colRough = cr;
  return o;
}

fn multiBounceAO(ao: f32, alb: vec3<f32>) -> vec3<f32> {
  let a = 2.0404 * alb - 0.3324;
  let b = -4.7951 * alb + 0.6417;
  let c = 2.7552 * alb + 0.6903;
  return max(vec3<f32>(ao), ((ao * a + b) * ao + c) * ao);
}

fn acesToneMap(x: vec3<f32>) -> vec3<f32> {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), vec3<f32>(0.0), vec3<f32>(1.0));
}

fn linearToSrgb(c: vec3<f32>) -> vec3<f32> {
  let lo = 12.92 * c;
  let hi = 1.055 * pow(max(c, vec3<f32>(0.0)), vec3<f32>(1.0 / 2.4)) - 0.055;
  return select(lo, hi, c >= vec3<f32>(0.0031308));
}

fn ignComp(q: vec2<f32>) -> f32 {
  return fract(52.9829189 * fract(dot(q, vec2<f32>(0.06711056, 0.00583715))));
}

fn compSampleSDF(p: vec3<f32>) -> f32 {
  let uv = (p - u.sdfMin.xyz) * u.sdfInvSpan.xyz;
  var d = 1e4;
  if (all(uv >= vec3<f32>(0.0)) && all(uv <= vec3<f32>(1.0))) {
    d = textureSampleLevel(sdfTex, linSamp, uv, 0.0).r;
  }
  if (u.dynPosRad[0].w > 0.0) {
    for (var i = 0u; i < 4u; i++) {
      let pr = u.dynPosRad[i];
      if (pr.w > 0.0) {
        d = min(d, length(p - pr.xyz) - pr.w);
      }
    }
  }
  return d;
}

fn compSampleRad(p: vec3<f32>) -> vec3<f32> {
  let uv = (p - u.sdfMin.xyz) * u.sdfInvSpan.xyz;
  if (any(uv < vec3<f32>(0.0)) || any(uv > vec3<f32>(1.0))) { return vec3<f32>(0.0); }
  return textureSampleLevel(radVol, linSamp, uv, 0.0).rgb * u.sdfMin.w;
}

// Full-resolution 1280x720 exact mirror chrome trace (runs ONLY on mirror pixels: <1.5% of screen!)
// Zero half-res stair-stepping, zero temporal smear, pixel-sharp G-buffer + 360-deg radVol fallback.
fn traceMirrorFullRes(p: vec3<f32>, n: vec3<f32>, V: vec3<f32>) -> vec3<f32> {
  let R = reflect(-V, n);
  let ro = p + n * 0.032 + R * 0.02;
  var hitDist = 10.5;
  var hitAny = false;
  var orbT = 1e9;
  if (dot(u.emissiveCol.rgb, u.emissiveCol.rgb) > 1e-4) {
    let oc = ro - u.emissivePos.xyz;
    let b = dot(oc, R);
    let c = dot(oc, oc) - u.emissivePos.w * u.emissivePos.w;
    let disc = b * b - c;
    if (disc >= 0.0) {
      let t0 = -b - sqrt(disc);
      if (t0 > 0.02 && t0 < hitDist) { orbT = t0; }
    }
  }
  var s = 0.04;
  for (var k = 0u; k < 44u; k++) {
    if (s >= orbT) { break; }
    let d = compSampleSDF(ro + R * s);
    if (d > 100.0) { break; }
    let hitEps = select(0.015, 0.004, k < 2u);
    if (d < hitEps) {
      hitAny = true;
      hitDist = max(0.04, s + d * 0.5);
      break;
    }
    s += max(d * 0.85, 0.025);
    if (s > 10.5) { break; }
  }
  if (orbT < hitDist) { return u.emissiveCol.rgb * 1.9; }
  if (!hitAny) {
    let skyT = clamp(R.z * 0.5 + 0.5, 0.0, 1.0);
    let sDir = normalize(u.sunDir.xyz);
    let sunDisc = pow(max(dot(R, sDir), 0.0), 36.0) * vec3<f32>(3.2, 2.9, 2.4);
    let keyBox = pow(max(dot(R, normalize(vec3<f32>(0.55, -0.62, 0.56))), 0.0), 10.0) * vec3<f32>(1.35, 1.28, 1.18);
    let rimBox = pow(max(dot(R, normalize(vec3<f32>(-0.72, -0.35, 0.58))), 0.0), 8.0) * vec3<f32>(0.75, 0.92, 1.15);
    let softBox = smoothstep(0.35, 0.92, R.z) * vec3<f32>(0.55, 0.62, 0.72);
    return mix(vec3<f32>(0.22, 0.24, 0.28), vec3<f32>(0.62, 0.72, 0.88), skyT) + sunDisc + keyBox + rimBox + softBox;
  }
  let hitP = ro + R * hitDist;
  if (u.dynPosRad[0].w > 0.0) {
    for (var i = 0u; i < 4u; i++) {
      let pr = u.dynPosRad[i];
      if (pr.w > 0.0 && abs(length(hitP - pr.xyz) - pr.w) < 0.05) {
        let hn = normalize(hitP - pr.xyz);
        let sDir = normalize(u.sunDir.xyz);
        let sun = max(0.0, dot(hn, sDir));
        let skyT = clamp(hn.z * 0.5 + 0.5, 0.0, 1.0);
        return u.dynColRough[i].rgb * (vec3<f32>(2.25, 2.10, 1.85) * sun + mix(vec3<f32>(0.25, 0.23, 0.21), vec3<f32>(0.68, 0.79, 0.96), skyT) * 0.45);
      }
    }
  }
  let clip = u.viewProj * vec4<f32>(hitP, 1.0);
  if (clip.w > 0.1) {
    let ndc = clip.xy / clip.w;
    if (abs(ndc.x) < 0.995 && abs(ndc.y) < 0.995) {
      let uv = vec2<f32>(ndc.x * 0.5 + 0.5, 0.5 - ndc.y * 0.5);
      let iq = clamp(vec2<i32>(uv * u.screen.zw), vec2<i32>(0), vec2<i32>(u.screen.zw) - 1);
      let gpd = textureLoad(gPosDepth, iq, 0);
      let gnr = textureLoad(gNormal, iq, 0);
      if (gpd.w > 0.0 && gnr.w > 0.5 && length(gpd.xyz - hitP) < 0.14) {
        let hn = normalize(gnr.xyz);
        if (dot(hn, -R) > 0.02) {
          let halb = textureLoad(gAlbedoRough, iq, 0).rgb;
          let ag = textureLoad(aoGITex, iq, 0);
          let mt = textureLoad(metaTex, iq, 0);
          let sDir = normalize(u.sunDir.xyz);
          let sun = max(0.0, dot(hn, sDir)) * clamp(mt.x, 0.0, 1.0);
          var col = halb * (vec3<f32>(2.25, 2.10, 1.85) * sun + max(ag.rgb, vec3<f32>(0.0)) + vec3<f32>(0.08, 0.09, 0.11) * clamp(ag.a, 0.0, 1.0));
          if (dot(u.emissiveCol.rgb, u.emissiveCol.rgb) > 1e-4) {
            let toO = u.emissivePos.xyz - hitP;
            let d2 = dot(toO, toO);
            let dist = sqrt(d2);
            let ndlO = max(0.0, dot(hn, toO / max(dist, 1e-4)));
            if (ndlO > 0.001 && dist < 7.5) {
              col += halb * u.emissiveCol.rgb * (2.6 * ndlO * clamp(mt.y, 0.0, 1.0) / (0.28 + d2));
            }
          }
          return max(col, vec3<f32>(0.0));
        }
      }
    }
  }
  return compSampleRad(hitP);
}

@fragment fn fs(i: VOut) -> @location(0) vec4<f32> {
  let p = i.wPos;
  let n = normalize(i.wNor);
  let alb = i.colRough.rgb;
  let isMetal = select(0.0, 1.0, i.colRough.a < 0.0);
  let rough = clamp(abs(i.colRough.a), 0.03, 1.0);
  let aoRes = u.screen.zw;
  let f = i.clip.xy * (aoRes / u.screen.xy) - 0.5;
  let i0 = vec2<i32>(floor(f));
  let fw = f - floor(f);
  let maxI = vec2<i32>(aoRes) - 1;

  let viewDepth = length(p - u.eye.xyz);
  let planeTol = 0.0025 * viewDepth + 0.01;

  var agSum = vec4<f32>(0.0);
  var mSum = vec4<f32>(0.0);
  var rSum = vec4<f32>(0.0);
  var wSum = 0.0;
  var bestAG = vec4<f32>(0.0, 0.0, 0.0, 1.0);
  var bestM = vec4<f32>(1.0, 1.0, 1.0, 0.0);
  var bestR = vec4<f32>(0.0);
  var bestScore = 1e9;

  for (var k = 0; k < 4; k++) {
    let o = vec2<i32>(k & 1, k >> 1);
    let q = clamp(i0 + o, vec2<i32>(0), maxI);
    let bw = select(1.0 - fw.x, fw.x, o.x == 1) * select(1.0 - fw.y, fw.y, o.y == 1);
    let pd = textureLoad(gPosDepth, q, 0);
    let gn = textureLoad(gNormal, q, 0);
    if (pd.w <= 0.0 || gn.w < 0.5) { continue; }
    let nQ = normalize(gn.xyz);
    let dn = dot(nQ, n);
    let pDist = abs(dot(n, pd.xyz - p));
    let ag = textureLoad(aoGITex, q, 0);
    let mt = textureLoad(metaTex, q, 0);
    let rf = textureLoad(reflTex, q, 0);
    let score = pDist + (1.0 - max(dn, 0.0)) * 0.5;
    if (score < bestScore) { bestScore = score; bestAG = ag; bestM = mt; bestR = rf; }
    if (dn >= 0.88 && pDist <= planeTol) {
      agSum += ag * bw;
      mSum += mt * bw;
      rSum += rf * bw;
      wSum += bw;
    }
  }
  let ag = select(bestAG, agSum / wSum, wSum > 0.01);
  let mt = select(bestM, mSum / wSum, wSum > 0.01);
  let rf = select(bestR, rSum / wSum, wSum > 0.01);
  let gi = ag.rgb;
  let ao = clamp(ag.a, 0.0, 1.0);
  let sunSh = mt.x;
  let orbSh = mt.y;
  let hashHit = mt.w;

  let V = normalize(u.eye.xyz - p);
  let NoV = max(dot(n, V), 1e-3);
  var reflRGB = rf.rgb;
  if (u.sdfInvSpan.w > 0.5 && isMetal > 0.5 && rough <= 0.08) {
    reflRGB = traceMirrorFullRes(p, n, V);
  }

  let mode = i32(round(u.emissiveCol.w));
  if (mode == 1) { return vec4<f32>(vec3<f32>(ao), 1.0); }
  if (mode == 2) { return vec4<f32>(linearToSrgb(acesToneMap(gi * 1.15)), 1.0); }
  if (mode == 3) {
    let dbg = mix(vec3<f32>(0.90, 0.20, 0.65), vec3<f32>(0.12, 0.85, 0.52), hashHit);
    return vec4<f32>(linearToSrgb(dbg * (0.35 + 0.65 * ao)), 1.0);
  }
  if (mode == 4) {
    return vec4<f32>(linearToSrgb(acesToneMap(reflRGB * 1.1)), 1.0);
  }

  let sDir = normalize(u.sunDir.xyz);
  let sun = max(0.0, dot(n, sDir));
  if (u.sunDir.w < 0.5) {
    // Archive / AO-only shading
    let col = alb * (0.26 * sun + 0.74 * ao);
    return vec4<f32>(pow(max(col, vec3<f32>(0.0)), vec3<f32>(1.0 / 2.2)), 1.0);
  }

  // PBR + Multi-Bounce GI + Real-Time Glossy SDF Reflections + Chrome Conductor + Dynamic Emissive Orb
  let mbAO = multiBounceAO(ao, alb);
  let skyCol = vec3<f32>(0.68, 0.79, 0.96);
  let gndCol = vec3<f32>(0.30, 0.27, 0.24);
  let ambEnv = mix(gndCol, skyCol, n.z * 0.5 + 0.5);
  let diffWeight = 1.0 - isMetal;
  var color = alb * diffWeight * (vec3<f32>(2.25, 2.10, 1.85) * sun * sunSh + gi + ambEnv * mbAO * 0.16);

  // Fresnel + GTSO specular occlusion glossy reflection blend (conductor F0 = albedo for chrome)
  if (rough < 0.72 || isMetal > 0.5) {
    let F0 = mix(vec3<f32>(0.04), alb, isMetal);
    let F = F0 + (vec3<f32>(1.0) - F0) * pow(1.0 - NoV, 5.0);
    let specOcc = clamp(pow(NoV + ao, exp2(-16.0 * rough - 1.0)) - 1.0 + ao, 0.0, 1.0);
    let reflFade = mix(smoothstep(0.72, 0.12, rough) * 1.35, 1.05, isMetal);
    color += reflRGB * F * (specOcc * reflFade);

    // Crisp GGX direct sun specular highlight on smooth/rough chrome & glossy dielectric
    if (sun > 0.001) {
      let H = normalize(V + sDir);
      let NoH = max(dot(n, H), 0.0);
      let a = max(rough * rough, 0.004);
      let a2 = a * a;
      let dn = NoH * NoH * (a2 - 1.0) + 1.0;
      let D = a2 / (3.14159265 * dn * dn + 1e-5);
      let specSun = min(D * 0.22, 6.0) * sun * sunSh * specOcc;
      color += vec3<f32>(2.25, 2.10, 1.85) * F * specSun;
    }
  }

  if (dot(u.emissiveCol.rgb, u.emissiveCol.rgb) > 1e-4) {
    let toO = u.emissivePos.xyz - p;
    let d2 = dot(toO, toO);
    let dist = sqrt(d2);
    let lDir = toO / max(dist, 1e-4);
    let ndlO = max(0.0, dot(n, lDir));
    if (ndlO > 0.001 && dist < 7.5) {
      let att = 1.0 / (0.28 + d2);
      color += alb * diffWeight * u.emissiveCol.rgb * (2.6 * att * ndlO * orbSh);
    }
  }
  // Spatio-temporal triangular-PDF IGN dithering eliminates 8-bit swapchain banding on smooth walls
  let fOff = vec2<f32>(f32(u32(u.eye.w) & 63u)) * vec2<f32>(5.588238, 11.17647);
  let triDither = (ignComp(i.clip.xy + fOff) + ignComp(i.clip.xy + fOff + vec2<f32>(17.0, 31.0)) - 1.0) * (1.25 / 255.0);
  let srgb = linearToSrgb(acesToneMap(color * 0.88)) + triDither;
  return vec4<f32>(clamp(srgb, vec3<f32>(0.0), vec3<f32>(1.0)), 1.0);
}
`,gi=`
struct OrbU {
  viewProj: mat4x4<f32>,
  posRad: vec4<f32>, // xyz=pos, w=radius
  col: vec4<f32>,    // rgb=emissiveColor
};
@group(0) @binding(0) var<uniform> u: OrbU;

struct VOut {
  @builtin(position) clip: vec4<f32>,
  @location(0) nor: vec3<f32>,
};
@vertex fn vs(@location(0) p: vec3<f32>) -> VOut {
  var o: VOut;
  let wp = u.posRad.xyz + p * u.posRad.w;
  o.clip = u.viewProj * vec4<f32>(wp, 1.0);
  o.nor = p;
  return o;
}
@fragment fn fs(i: VOut) -> @location(0) vec4<f32> {
  let glow = u.col.rgb * 1.1 + vec3<f32>(0.45);
  let mapped = clamp((glow * (2.51 * glow + 0.03)) / (glow * (2.43 * glow + 0.59) + 0.14), vec3<f32>(0.0), vec3<f32>(1.0));
  let lo = 12.92 * mapped;
  let hi = 1.055 * pow(max(mapped, vec3<f32>(0.0)), vec3<f32>(1.0 / 2.4)) - 0.055;
  return vec4<f32>(select(lo, hi, mapped >= vec3<f32>(0.0031308)), 1.0);
}
`;function xi(n=20,e=14){const a=[],t=[];for(let c=0;c<=e;c++){const i=c/e*Math.PI,u=Math.sin(i),p=Math.cos(i);for(let r=0;r<=n;r++){const o=r/n*Math.PI*2;a.push(u*Math.cos(o),u*Math.sin(o),p)}}const m=n+1;for(let c=0;c<e;c++)for(let i=0;i<n;i++){const u=c*m+i,p=u+1,r=u+m,o=r+1;c>0&&t.push(u,r,p),c<e-1&&t.push(p,r,o)}return{pos:new Float32Array(a),idx:new Uint32Array(t)}}function bi(n,e,a,t,m,c,i=Ge){const[u,p,r]=i,o=u*p*r,b=new Float32Array(o),P=new Float32Array(o),k=new Float32Array(o),z=new Float32Array(o),$=new Float32Array(o),G=new Float32Array(o),Me=new Float32Array(o),[ve,de,ce]=m,[he,H,ee]=c,A=u/he,qe=p/H,pe=r/ee,Te=Math.min(he/u,H/p,ee/r)*.82,C=t?t.length/3:n.length/9;for(let g=0;g<C;g++){const w=t?t[g*3]:g*3,_=t?t[g*3+1]:g*3+1,re=t?t[g*3+2]:g*3+2,X=n[w*3],v=n[w*3+1],y=n[w*3+2],s=n[_*3],h=n[_*3+1],q=n[_*3+2],T=n[re*3],O=n[re*3+1],S=n[re*3+2],M=s-X,B=h-v,K=q-y,Ie=T-X,Ve=O-v,Oe=S-y,Ye=B*Oe-K*Ve,He=K*Ie-M*Oe,ae=M*Ve-B*Ie,Qe=Math.hypot(Ye,He,ae);if(Qe<1e-9)continue;const Xe=1/Qe,ot=Ye*Xe,vt=He*Xe,gt=ae*Xe,xt=(a[w*3]+a[_*3]+a[re*3])/3,bt=(a[w*3+1]+a[_*3+1]+a[re*3+1])/3,yt=(a[w*3+2]+a[_*3+2]+a[re*3+2])/3,wt=Math.max(Math.hypot(M,B,K),Math.hypot(Ie,Ve,Oe),Math.hypot(T-s,O-h,S-q)),$e=Math.max(1,Math.min(32,Math.ceil(wt/Te))),Ze=.5*Qe/(($e+1)*($e+2)*.5);for(let Je=0;Je<=$e;Je++){const St=Je/$e;for(let j=0;j<=$e-Je;j++){const Ke=j/$e,Z=X+M*St+Ie*Ke,_e=v+B*St+Ve*Ke,Mt=y+K*St+Oe*Ke,et=Math.floor((Z-ve)*A),tt=Math.floor((_e-de)*qe),zt=Math.floor((Mt-ce)*pe);if(et<0||tt<0||zt<0||et>=u||tt>=p||zt>=r)continue;const Ne=(zt*p+tt)*u+et;b[Ne]+=xt*Ze,P[Ne]+=bt*Ze,k[Ne]+=yt*Ze,z[Ne]+=ot*Ze,$[Ne]+=vt*Ze,G[Ne]+=gt*Ze,Me[Ne]+=Ze}}}const Q=new Uint8Array(o*4),ie=new Uint8Array(o*4);for(let g=0;g<o;g++){const w=Me[g];if(w>0){const _=1/w;Q[g*4]=Math.min(255,Math.round(b[g]*_*255)),Q[g*4+1]=Math.min(255,Math.round(P[g]*_*255)),Q[g*4+2]=Math.min(255,Math.round(k[g]*_*255)),Q[g*4+3]=255;const re=Math.hypot(z[g],$[g],G[g])||1;ie[g*4]=Math.round((z[g]/re*.5+.5)*255),ie[g*4+1]=Math.round(($[g]/re*.5+.5)*255),ie[g*4+2]=Math.round((G[g]/re*.5+.5)*255),ie[g*4+3]=0}}for(let g=0;g<r;g++)for(let w=0;w<p;w++)for(let _=0;_<u;_++){const re=(g*p+w)*u+_;if(Me[re]>0)continue;let X=-1e9,v=0;for(let y=-1;y<=1;y++){const s=g+y;if(!(s<0||s>=r))for(let h=-1;h<=1;h++){const q=w+h;if(!(q<0||q>=p))for(let T=-1;T<=1;T++){const O=_+T;if(O<0||O>=u||T===0&&h===0&&y===0)continue;const S=(s*p+q)*u+O;if(Me[S]<=0)continue;const M=Math.hypot(z[S],$[S],G[S])||1,K=-(z[S]*T+$[S]*h+G[S]*y)/(M*Math.hypot(T,h,y))*2-(Math.abs(T)+Math.abs(h)+Math.abs(y))*.15;K>X&&(X=K,v=(y+1)*9+(h+1)*3+(T+1)+1)}}}ie[re*4+3]=v}return{albedoU8:Q,normalU8:ie,dims:i}}function yi(n,e,a){const t=e[0]-n[0],m=e[1]-n[1],c=e[2]-n[2],i=Math.hypot(t,m,c)||1,u=-t/i,p=-m/i,r=-c/i;let o=a[1]*r-a[2]*p,b=a[2]*u-a[0]*r,P=a[0]*p-a[1]*u;const k=Math.hypot(o,b,P)||1;o/=k,b/=k,P/=k;const z=p*P-r*b,$=r*o-u*P,G=u*b-p*o;return new Float32Array([o,z,u,0,b,$,p,0,P,G,r,0,-(o*n[0]+b*n[1]+P*n[2]),-(z*n[0]+$*n[1]+G*n[2]),-(u*n[0]+p*n[1]+r*n[2]),1])}function wi(n,e,a,t){const m=1/Math.tan(n*Math.PI/360),c=1/(a-t);return new Float32Array([m/e,0,0,0,0,m,0,0,0,0,t*c,-1,0,0,t*a*c,0])}function Si(n,e){const a=new Float32Array(16);for(let t=0;t<4;t++)for(let m=0;m<4;m++)a[t*4+m]=n[m]*e[t*4]+n[4+m]*e[t*4+1]+n[8+m]*e[t*4+2]+n[12+m]*e[t*4+3];return a}class Yt{constructor(e,a,t,{width:m=1280,height:c=720,hasTimestamp:i=!1}={}){this.device=e,this.context=a,this.format=t,this.width=m,this.height=c,this.aoW=Math.round(m*.5),this.aoH=Math.round(c*.5),this.hasTimestamp=i,this.quality="high",this.useGI=!0,this.useHash=!0,this.reuseEnabled=!0,this.useReflections=!0,this.viewMode=0,this.frame=0,this.sunDir=[.35,-.25,.9],this.emissivePos=[1.2,1,1.8],this.emissiveCol=[0,0,0],this.emissiveRadius=.2,this.dynObjects=[],this._relightTick=0,this.lastGpuMs=0,this.lastSkipPct=0,this.sceneRes=null,this._initPipelines(),this._initSharedTargets()}static async create(e,a={}){if(!navigator.gpu)throw Error("WebGPU is not supported in this browser.");const t=await navigator.gpu.requestAdapter({powerPreference:"high-performance"});if(!t)throw Error("No WebGPU adapter available.");const m=t.features.has("timestamp-query"),c=await t.requestDevice({requiredFeatures:m?["timestamp-query"]:[]}),i=e.getContext("webgpu"),u=navigator.gpu.getPreferredCanvasFormat();i.configure({device:c,format:u,alphaMode:"opaque"});const p=new Yt(c,i,u,{width:e.width,height:e.height,hasTimestamp:m,...a});return p.adapterInfo=t.info||{},p}_initPipelines(){const e=this.device,a={arrayStride:40,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x3"},{shaderLocation:2,offset:24,format:"float32x4"}]},t=e.createShaderModule({code:ui}),m={arrayStride:12,attributes:[{shaderLocation:0,offset:0,format:"float32x3"}]};this.gPipe=e.createRenderPipeline({layout:"auto",vertex:{module:t,entryPoint:"vs",buffers:[a]},fragment:{module:t,entryPoint:"fs",targets:[{format:"rgba32float"},{format:"rgba16float"},{format:"rgba8unorm"}]},primitive:{topology:"triangle-list",cullMode:"back"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),this.dynGPipe=e.createRenderPipeline({layout:"auto",vertex:{module:t,entryPoint:"vsDyn",buffers:[m]},fragment:{module:t,entryPoint:"fs",targets:[{format:"rgba32float"},{format:"rgba16float"},{format:"rgba8unorm"}]},primitive:{topology:"triangle-list",cullMode:"back"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}});const c=e.createShaderModule({code:fi});this.relightDirectPipe=e.createComputePipeline({layout:"auto",compute:{module:c,entryPoint:"relightDirect"}}),this.relightBouncePipe=e.createComputePipeline({layout:"auto",compute:{module:c,entryPoint:"relightBounce"}});const i=e.createShaderModule({code:di});this.hashDecayPipe=e.createComputePipeline({layout:"auto",compute:{module:i,entryPoint:"main"}});const u=e.createShaderModule({code:hi});this.tracePipe=e.createComputePipeline({layout:"auto",compute:{module:u,entryPoint:"main"}});const p=e.createShaderModule({code:pi});this.tempPipe=e.createComputePipeline({layout:"auto",compute:{module:p,entryPoint:"main"}});const r=e.createShaderModule({code:mi});this.denoisePipe=e.createComputePipeline({layout:"auto",compute:{module:r,entryPoint:"main"}});const o=e.createShaderModule({code:ni});this.reflTracePipe=e.createComputePipeline({layout:"auto",compute:{module:o,entryPoint:"main"}});const b=e.createShaderModule({code:li});this.reflFiltPipe=e.createComputePipeline({layout:"auto",compute:{module:b,entryPoint:"main"}});const P=e.createShaderModule({code:vi});this.compPipe=e.createRenderPipeline({layout:"auto",vertex:{module:P,entryPoint:"vs",buffers:[a]},fragment:{module:P,entryPoint:"fs",targets:[{format:this.format}]},primitive:{topology:"triangle-list",cullMode:"back"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),this.dynCompPipe=e.createRenderPipeline({layout:"auto",vertex:{module:P,entryPoint:"vsDyn",buffers:[m]},fragment:{module:P,entryPoint:"fs",targets:[{format:this.format}]},primitive:{topology:"triangle-list",cullMode:"back"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}});const k=e.createShaderModule({code:gi});this.orbPipe=e.createRenderPipeline({layout:"auto",vertex:{module:k,entryPoint:"vs",buffers:[{arrayStride:12,attributes:[{shaderLocation:0,offset:0,format:"float32x3"}]}]},fragment:{module:k,entryPoint:"fs",targets:[{format:this.format}]},primitive:{topology:"triangle-list",cullMode:"back"},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}});const z=xi(20,14);this.orbVB=e.createBuffer({size:z.pos.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),e.queue.writeBuffer(this.orbVB,0,z.pos),this.orbIB=e.createBuffer({size:z.idx.byteLength,usage:GPUBufferUsage.INDEX|GPUBufferUsage.COPY_DST}),e.queue.writeBuffer(this.orbIB,0,z.idx),this.orbIdxCount=z.idx.length,this.orbUBuf=e.createBuffer({size:96,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.orbBG=e.createBindGroup({layout:this.orbPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.orbUBuf}}]}),this.linSamp=e.createSampler({magFilter:"linear",minFilter:"linear",addressModeU:"clamp-to-edge",addressModeV:"clamp-to-edge",addressModeW:"clamp-to-edge"})}_initSharedTargets(){const e=this.device,a=(c,i,u,p)=>e.createTexture({size:[c,i,1],format:u,usage:p}),t=GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.STORAGE_BINDING,m=GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT;this.gPosDepth=[a(this.aoW,this.aoH,"rgba32float",m),a(this.aoW,this.aoH,"rgba32float",m)],this.gNormal=[a(this.aoW,this.aoH,"rgba16float",m),a(this.aoW,this.aoH,"rgba16float",m)],this.gAlbedo=a(this.aoW,this.aoH,"rgba8unorm",m),this.gDepth=a(this.aoW,this.aoH,"depth24plus",GPUTextureUsage.RENDER_ATTACHMENT),this.fullDepth=a(this.width,this.height,"depth24plus",GPUTextureUsage.RENDER_ATTACHMENT),this.rawAOGI=a(this.aoW,this.aoH,"rgba16float",t),this.histAOGI=[a(this.aoW,this.aoH,"rgba16float",t),a(this.aoW,this.aoH,"rgba16float",t)],this.rawRefl=a(this.aoW,this.aoH,"rgba16float",t),this.histRefl=[a(this.aoW,this.aoH,"rgba16float",t),a(this.aoW,this.aoH,"rgba16float",t)],this.denoiseA=a(this.aoW,this.aoH,"rgba16float",t),this.denoiseB=a(this.aoW,this.aoH,"rgba16float",t),this.metaTex=a(this.aoW,this.aoH,"rgba16float",t),this.histMeta=[a(this.aoW,this.aoH,"rgba16float",t),a(this.aoW,this.aoH,"rgba16float",t)],this.pingIdx=0,this.hasPrev=!1,this.prevVP=new Float32Array(16),this.stillFrames=0,this.hashBuf=e.createBuffer({size:Pt*28,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),this.statsBuf=e.createBuffer({size:16,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST}),this.statsRead=e.createBuffer({size:16,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),this.camUBuf=e.createBuffer({size:256,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.relightUBuf=e.createBuffer({size:96,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.decayUBuf=e.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.traceUBuf=e.createBuffer({size:384,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.reflUBuf=e.createBuffer({size:384,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.reflFiltUBuf=e.createBuffer({size:96,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.tempUBuf=e.createBuffer({size:80,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.denoiseUBuf1=e.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.denoiseUBuf2=e.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.denoiseUBuf3=e.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.compUBuf=e.createBuffer({size:304,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.radVolA=e.createTexture({size:Ge,dimension:"3d",format:"rgba8unorm",usage:t}),this.radVolB=e.createTexture({size:Ge,dimension:"3d",format:"rgba8unorm",usage:t}),this.hasTimestamp&&(this.tsQuery=e.createQuerySet({type:"timestamp",count:2}),this.tsResolve=e.createBuffer({size:16,usage:GPUBufferUsage.QUERY_RESOLVE|GPUBufferUsage.COPY_SRC}),this.tsRead=e.createBuffer({size:16,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST})),this._statsMapped=!1,this._tsMapped=!1}async bakeSDF(e,a){return oi(this.device,e,a)}loadScene({positions:e,normals:a,colors:t,roughness:m=null,indices:c,sdfHalf:i=null,sdfTex:u=null,sdfDims:p,sdfMin:r,sdfSpan:o,bvh:b,contactRange:P=.24,useGI:k=!0}){const z=this.device;this.sceneRes&&(this.sceneRes.vb.destroy(),this.sceneRes.ib.destroy(),this.sceneRes.ownsSdfTex&&this.sceneRes.sdfTex.destroy(),this.sceneRes.albVol.destroy(),this.sceneRes.norVol.destroy(),this.sceneRes.bvhNodes.destroy(),this.sceneRes.bvhTris.destroy(),this.sceneRes.bvhGrid.destroy());const $=e.length/3,G=new Float32Array($*10);for(let s=0;s<$;s++){const h=e[s*3],q=e[s*3+1],T=e[s*3+2],O=a[s*3],S=a[s*3+1],M=a[s*3+2];G[s*10]=h,G[s*10+1]=q,G[s*10+2]=T,G[s*10+3]=O,G[s*10+4]=S,G[s*10+5]=M,G[s*10+6]=t[s*3],G[s*10+7]=t[s*3+1],G[s*10+8]=t[s*3+2];let B=.45;m?B=m[s]:T<.02&&M>.85?B=.16:Math.abs(M)<.15&&(Math.abs(h)>3.2||Math.abs(q)>3.2)?B=.8:T<2.2?B=.22:B=.55,G[s*10+9]=B}const Me=z.createBuffer({size:G.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});z.queue.writeBuffer(Me,0,G);const ve=c instanceof Uint32Array?c:new Uint32Array(c),de=z.createBuffer({size:Math.ceil(ve.byteLength/4)*4,usage:GPUBufferUsage.INDEX|GPUBufferUsage.COPY_DST});z.queue.writeBuffer(de,0,ve);let ce=u,he=!1;if(!ce){const[s,h,q]=p;ce=z.createTexture({size:[s,h,q],dimension:"3d",format:"r16float",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),z.queue.writeTexture({texture:ce},i,{bytesPerRow:s*2,rowsPerImage:h},[s,h,q]),he=!0}const H=bi(e,a,t,ve,r,o,Ge),[ee,A,qe]=Ge,pe=z.createTexture({size:Ge,dimension:"3d",format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),Te=z.createTexture({size:Ge,dimension:"3d",format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});z.queue.writeTexture({texture:pe},H.albedoU8,{bytesPerRow:ee*4,rowsPerImage:A},Ge),z.queue.writeTexture({texture:Te},H.normalU8,{bytesPerRow:ee*4,rowsPerImage:A},Ge);const C=b.uniforms.contactNodes.value.image.data,Q=b.uniforms.contactTriangles.value.image.data,ie=b.uniforms.contactGrid.value.image.data,g=s=>{const h=Math.max(16,Math.ceil(s.byteLength/16)*16),q=z.createBuffer({size:h,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});return z.queue.writeBuffer(q,0,s),q},w=g(C),_=g(Q),re=g(ie),X=b.uniforms.contactGridMin.value,v=b.uniforms.contactRootMin.value,y=b.uniforms.contactRootSpan.value;this.sceneRes={vb:Me,ib:de,indexCount:ve.length,sdfTex:ce,ownsSdfTex:he,albVol:pe,norVol:Te,bvhNodes:w,bvhTris:_,bvhGrid:re,sdfMin:r,sdfSpan:o,sdfDims:p,contactRange:P,gridMin:[X.x,X.y,X.z],gridSize:b.uniforms.contactGridSize.value,gridDims:b.gridDims,nodeCount:b.nodes,rootMin:[v.x,v.y,v.z],rootSpan:[y.x,y.y,y.z]},this.useGI=k,this._rebuildBindGroups(),this.clearHash(),this.relight(!1)}_rebuildBindGroups(){const e=this.device,a=this.sceneRes;this.gBG=e.createBindGroup({layout:this.gPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.camUBuf}}]}),this.dynGBG=e.createBindGroup({layout:this.dynGPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.camUBuf}}]}),this.relightDirectBG=e.createBindGroup({layout:this.relightDirectPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.relightUBuf}},{binding:1,resource:a.sdfTex.createView()},{binding:2,resource:this.linSamp},{binding:3,resource:a.albVol.createView()},{binding:4,resource:a.norVol.createView()},{binding:6,resource:this.radVolA.createView()}]}),this.relightBounceBG=e.createBindGroup({layout:this.relightBouncePipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.relightUBuf}},{binding:1,resource:a.sdfTex.createView()},{binding:2,resource:this.linSamp},{binding:3,resource:a.albVol.createView()},{binding:4,resource:a.norVol.createView()},{binding:5,resource:this.radVolA.createView()},{binding:6,resource:this.radVolB.createView()}]}),this.decayBG=e.createBindGroup({layout:this.hashDecayPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.decayUBuf}},{binding:1,resource:{buffer:this.hashBuf}}]});const t=(r,o)=>e.createBindGroup({layout:this.tracePipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.traceUBuf}},{binding:1,resource:this.gPosDepth[o].createView()},{binding:2,resource:this.gNormal[o].createView()},{binding:3,resource:a.sdfTex.createView()},{binding:4,resource:r},{binding:5,resource:this.linSamp},{binding:6,resource:{buffer:a.bvhNodes}},{binding:7,resource:{buffer:a.bvhTris}},{binding:8,resource:{buffer:a.bvhGrid}},{binding:9,resource:{buffer:this.hashBuf}},{binding:10,resource:this.rawAOGI.createView()},{binding:11,resource:this.metaTex.createView()},{binding:12,resource:{buffer:this.statsBuf}},{binding:13,resource:this.gAlbedo.createView()},{binding:14,resource:this.histMeta[1-o].createView()}]});this.traceBG1B=[t(this.radVolA.createView(),0),t(this.radVolA.createView(),1)],this.traceBG2B=[t(this.radVolB.createView(),0),t(this.radVolB.createView(),1)];const m=r=>{const o=1-r;return e.createBindGroup({layout:this.tempPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.tempUBuf}},{binding:1,resource:this.rawAOGI.createView()},{binding:2,resource:this.gPosDepth[r].createView()},{binding:3,resource:this.gNormal[r].createView()},{binding:4,resource:this.histAOGI[o].createView()},{binding:5,resource:this.gPosDepth[o].createView()},{binding:6,resource:this.gNormal[o].createView()},{binding:7,resource:this.histAOGI[r].createView()},{binding:8,resource:this.metaTex.createView()},{binding:9,resource:this.histMeta[o].createView()},{binding:10,resource:this.histMeta[r].createView()}]})};this.tempBG=[m(0),m(1)];const c=(r,o,b,P)=>e.createBindGroup({layout:this.denoisePipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:r}},{binding:1,resource:o.createView()},{binding:2,resource:this.gPosDepth[P].createView()},{binding:3,resource:this.gNormal[P].createView()},{binding:4,resource:this.metaTex.createView()},{binding:5,resource:b.createView()}]});this.denoiseBG1=[c(this.denoiseUBuf1,this.histAOGI[0],this.denoiseA,0),c(this.denoiseUBuf1,this.histAOGI[1],this.denoiseA,1)],this.denoiseBG2=[c(this.denoiseUBuf2,this.denoiseA,this.denoiseB,0),c(this.denoiseUBuf2,this.denoiseA,this.denoiseB,1)],this.denoiseBG3=[c(this.denoiseUBuf3,this.denoiseB,this.denoiseA,0),c(this.denoiseUBuf3,this.denoiseB,this.denoiseA,1)];const i=(r,o)=>e.createBindGroup({layout:this.reflTracePipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.reflUBuf}},{binding:1,resource:this.gPosDepth[o].createView()},{binding:2,resource:this.gNormal[o].createView()},{binding:3,resource:this.gAlbedo.createView()},{binding:4,resource:a.sdfTex.createView()},{binding:5,resource:r},{binding:6,resource:this.linSamp},{binding:7,resource:{buffer:a.bvhNodes}},{binding:8,resource:{buffer:a.bvhTris}},{binding:9,resource:{buffer:a.bvhGrid}},{binding:10,resource:this.histAOGI[o].createView()},{binding:11,resource:this.histMeta[o].createView()},{binding:12,resource:this.rawRefl.createView()}]});this.reflTraceBG1B=[i(this.radVolA.createView(),0),i(this.radVolA.createView(),1)],this.reflTraceBG2B=[i(this.radVolB.createView(),0),i(this.radVolB.createView(),1)];const u=r=>{const o=1-r;return e.createBindGroup({layout:this.reflFiltPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.reflFiltUBuf}},{binding:1,resource:this.rawRefl.createView()},{binding:2,resource:this.gPosDepth[r].createView()},{binding:3,resource:this.gNormal[r].createView()},{binding:4,resource:this.gAlbedo.createView()},{binding:5,resource:this.histRefl[o].createView()},{binding:6,resource:this.gPosDepth[o].createView()},{binding:7,resource:this.gNormal[o].createView()},{binding:8,resource:this.histRefl[r].createView()}]})};this.reflFiltBG=[u(0),u(1)];const p=(r,o,b)=>e.createBindGroup({layout:r.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.compUBuf}},{binding:1,resource:o.createView()},{binding:2,resource:this.gPosDepth[b].createView()},{binding:3,resource:this.gNormal[b].createView()},{binding:4,resource:this.histMeta[b].createView()},{binding:5,resource:this.histRefl[b].createView()},{binding:6,resource:a.sdfTex.createView()},{binding:7,resource:this.radVolB.createView()},{binding:8,resource:this.gAlbedo.createView()},{binding:9,resource:this.linSamp}]});this.compBGHist=[p(this.compPipe,this.histAOGI[0],0),p(this.compPipe,this.histAOGI[1],1)],this.compBGD1=[p(this.compPipe,this.denoiseA,0),p(this.compPipe,this.denoiseA,1)],this.compBGD2=[p(this.compPipe,this.denoiseB,0),p(this.compPipe,this.denoiseB,1)],this.dynCompBGHist=[p(this.dynCompPipe,this.histAOGI[0],0),p(this.dynCompPipe,this.histAOGI[1],1)],this.dynCompBGD1=[p(this.dynCompPipe,this.denoiseA,0),p(this.dynCompPipe,this.denoiseA,1)],this.dynCompBGD2=[p(this.dynCompPipe,this.denoiseB,0),p(this.dynCompPipe,this.denoiseB,1)]}clearHash(){this.frame=0,this.hasPrev=!1,this.stillFrames=0,this._lastCompBG=null;const e=this.device;e.queue.writeBuffer(this.decayUBuf,0,new Uint32Array([Pt,0,0,1]));const a=e.createCommandEncoder(),t=a.beginComputePass();t.setPipeline(this.hashDecayPipe),t.setBindGroup(0,this.decayBG),t.dispatchWorkgroups(Math.ceil(Pt/256)),t.end(),e.queue.submit([a.finish()])}relight(e=!0){if(!this.sceneRes)return;this.stillFrames=0;const a=this.device,t=this.sceneRes,m=It[this.quality],c=new ArrayBuffer(96),i=new Float32Array(c),u=new Uint32Array(c);i.set([t.sdfMin[0],t.sdfMin[1],t.sdfMin[2],0],0),i.set([1/t.sdfSpan[0],1/t.sdfSpan[1],1/t.sdfSpan[2],0],4),i.set([this.sunDir[0],this.sunDir[1],this.sunDir[2],Ut],8),i.set([this.emissivePos[0],this.emissivePos[1],this.emissivePos[2],this.emissiveRadius],12),i.set([this.emissiveCol[0],this.emissiveCol[1],this.emissiveCol[2],m.multiBounce?.72:0],16),u.set([Ge[0],Ge[1],Ge[2],0],20),a.queue.writeBuffer(this.relightUBuf,0,c);const p=a.createCommandEncoder(),r=p.beginComputePass();r.setPipeline(this.relightDirectPipe),r.setBindGroup(0,this.relightDirectBG),r.dispatchWorkgroups(Ge[0]/4,Ge[1]/4,Ge[2]/4),m.multiBounce&&(!e||(this._relightTick++&1)===0)&&(r.setPipeline(this.relightBouncePipe),r.setBindGroup(0,this.relightBounceBG),r.dispatchWorkgroups(Ge[0]/4,Ge[1]/4,Ge[2]/4)),e&&(a.queue.writeBuffer(this.decayUBuf,0,new Uint32Array([Pt,this.frame,1,0])),r.setPipeline(this.hashDecayPipe),r.setBindGroup(0,this.decayBG),r.dispatchWorkgroups(Math.ceil(Pt/256))),r.end(),a.queue.submit([p.finish()])}setQuality(e){It[e]&&(this.quality=e,this.useReflections=It[e].reflEnabled,this.stillFrames=0,this.relight(!1))}render(e,a,{fovDeg:t=37,up:m=[0,0,1]}={}){if(!this.sceneRes)return;const c=this.device,i=this.sceneRes,u=It[this.quality],p=yi(e,a,m),r=wi(t,this.width/this.height,.1,100),o=Si(r,p);let b=this.hasPrev;if(b){for(let S=0;S<16;S++)if(Math.abs(o[S]-this.prevVP[S])>1e-5){b=!1;break}}const P=this.dynObjects&&this.dynObjects.length>0,k=P?Math.min(this.dynObjects.length,4):0,z=new Float32Array(16),$=new Float32Array(16);for(let S=0;S<k;S++){const M=this.dynObjects[S];z.set([M.pos[0],M.pos[1],M.pos[2],M.radius],S*4),$.set([M.color[0],M.color[1],M.color[2],M.roughness],S*4)}const G=this.emissiveCol[0]+this.emissiveCol[1]+this.emissiveCol[2]>.001;this.stillFrames=b&&!P&&!G?this.stillFrames+1:0;const Me=!b||P||G||this.stillFrames<28,ve=this.useGI&&this.useReflections&&(!b||P||G||this.stillFrames<46),de=!b||P?Math.min(u.shadowSteps,32):u.shadowSteps,ce=b?u.giSteps:Math.min(u.giSteps,10),he=!b||P?Math.min(u.denoisePasses,2):u.denoisePasses,H=new Float32Array(64);H.set(o,0),H.set(p,16),H.set(z,32),H.set($,48),c.queue.writeBuffer(this.camUBuf,0,H);const ee=new ArrayBuffer(384),A=new Float32Array(ee),qe=new Uint32Array(ee);A.set(o,0),A.set([i.sdfMin[0],i.sdfMin[1],i.sdfMin[2],0],16),A.set([1/i.sdfSpan[0],1/i.sdfSpan[1],1/i.sdfSpan[2],0],20),A.set([i.gridMin[0],i.gridMin[1],i.gridMin[2],i.gridSize],24),A.set([i.gridDims[0],i.gridDims[1],i.gridDims[2],i.contactRange],28),A.set([this.sunDir[0],this.sunDir[1],this.sunDir[2],Ut],32),A.set([this.emissivePos[0],this.emissivePos[1],this.emissivePos[2],this.emissiveRadius],36),A.set([this.emissiveCol[0],this.emissiveCol[1],this.emissiveCol[2],u.giMaxDist],40),A.set([this.aoW,this.aoH,this.frame,5e-4],44),qe.set([u.rays,u.maxSamples,this.useGI?1:0,this.useHash&&!P&&!G?1:0],48);const pe=(this.reuseEnabled?1:0)|(Me?2:0)|(u.multiBounce?4:0)|(P?8:0)|(ce&255)<<8;qe.set([de,ci,pe,i.nodeCount],52),A.set([i.rootMin[0],i.rootMin[1],i.rootMin[2],0],56),A.set([i.rootSpan[0],i.rootSpan[1],i.rootSpan[2],0],60),A.set(z,64),A.set($,80),c.queue.writeBuffer(this.traceUBuf,0,ee);const Te=new ArrayBuffer(384),C=new Float32Array(Te),Q=new Uint32Array(Te);C.set(o,0),C.set([i.sdfMin[0],i.sdfMin[1],i.sdfMin[2],0],16),C.set([1/i.sdfSpan[0],1/i.sdfSpan[1],1/i.sdfSpan[2],0],20),C.set([i.gridMin[0],i.gridMin[1],i.gridMin[2],i.gridSize],24),C.set([i.gridDims[0],i.gridDims[1],i.gridDims[2],i.contactRange],28),C.set([e[0],e[1],e[2],this.frame],32),C.set([this.sunDir[0],this.sunDir[1],this.sunDir[2],0],36),C.set([this.emissivePos[0],this.emissivePos[1],this.emissivePos[2],this.emissiveRadius],40),C.set([this.emissiveCol[0],this.emissiveCol[1],this.emissiveCol[2],Ut],44),C.set([this.aoW,this.aoH,u.reflRoughCut,10],48),C.set([i.rootMin[0],i.rootMin[1],i.rootMin[2],0],52),C.set([i.rootSpan[0],i.rootSpan[1],i.rootSpan[2],0],56);const ie=(u.reflChecker?1:0)|(u.reflUseBvh?2:0)|(P?4:0);Q.set([i.nodeCount,this.useGI&&this.useReflections?1:0,ie,u.reflSteps],60),C.set(z,64),C.set($,80),c.queue.writeBuffer(this.reflUBuf,0,Te);const g=new Float32Array(24);g.set(this.prevVP,0),g.set([this.aoW,this.aoH,this.frame<4?1/(this.frame+1):.12,this.hasPrev?1:0],16),g.set([e[0],e[1],e[2],1],20),c.queue.writeBuffer(this.reflFiltUBuf,0,g);const w=this.pingIdx,_=new Float32Array(20);_.set(this.prevVP,0);const re=this.frame<4?1/(this.frame+1):.08;_.set([this.aoW,this.aoH,re,this.hasPrev?1:0],16),c.queue.writeBuffer(this.tempUBuf,0,_),c.queue.writeBuffer(this.denoiseUBuf1,0,new Uint32Array([this.aoW,this.aoH,1,1])),c.queue.writeBuffer(this.denoiseUBuf2,0,new Uint32Array([this.aoW,this.aoH,2,0])),c.queue.writeBuffer(this.denoiseUBuf3,0,new Uint32Array([this.aoW,this.aoH,4,0]));const X=new Float32Array(76);if(X.set(o,0),X.set([e[0],e[1],e[2],this.frame],16),X.set([this.sunDir[0],this.sunDir[1],this.sunDir[2],this.useGI?1:0],20),X.set([this.emissivePos[0],this.emissivePos[1],this.emissivePos[2],this.emissiveRadius],24),X.set([this.emissiveCol[0],this.emissiveCol[1],this.emissiveCol[2],this.viewMode],28),X.set([this.width,this.height,this.aoW,this.aoH],32),X.set([i.sdfMin[0],i.sdfMin[1],i.sdfMin[2],Ut],36),X.set([1/i.sdfSpan[0],1/i.sdfSpan[1],1/i.sdfSpan[2],this.useGI&&this.useReflections?1:0],40),X.set(z,44),X.set($,60),c.queue.writeBuffer(this.compUBuf,0,X),b&&!P&&this.stillFrames>=72&&this.lastSkipPct>=90&&this._lastCompBG){const S=c.createCommandEncoder(),M=S.beginRenderPass({colorAttachments:[{view:this.context.getCurrentTexture().createView(),clearValue:{r:.07,g:.09,b:.13,a:1},loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:this.fullDepth.createView(),depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"store"},...this.hasTimestamp?{timestampWrites:{querySet:this.tsQuery,beginningOfPassWriteIndex:0,endOfPassWriteIndex:1}}:{}});if(M.setPipeline(this.compPipe),M.setBindGroup(0,this._lastCompBG),M.setVertexBuffer(0,i.vb),M.setIndexBuffer(i.ib,"uint32"),M.drawIndexed(i.indexCount),this.viewMode===0&&this.emissiveCol[0]+this.emissiveCol[1]+this.emissiveCol[2]>.001){const B=new Float32Array(24);B.set(o,0),B.set([this.emissivePos[0],this.emissivePos[1],this.emissivePos[2],this.emissiveRadius],16),B.set([this.emissiveCol[0],this.emissiveCol[1],this.emissiveCol[2],1],20),c.queue.writeBuffer(this.orbUBuf,0,B),M.setPipeline(this.orbPipe),M.setBindGroup(0,this.orbBG),M.setVertexBuffer(0,this.orbVB),M.setIndexBuffer(this.orbIB,"uint32"),M.drawIndexed(this.orbIdxCount)}M.end(),this.hasTimestamp&&!this._tsMapped&&(S.resolveQuerySet(this.tsQuery,0,2,this.tsResolve,0),S.copyBufferToBuffer(this.tsResolve,0,this.tsRead,0,16)),c.queue.submit([S.finish()]),this.frame++,this.hasTimestamp&&!this._tsMapped&&(this._tsMapped=!0,this.tsRead.mapAsync(GPUMapMode.READ).then(()=>{const B=new BigInt64Array(this.tsRead.getMappedRange()),K=Number(B[1]-B[0])/1e6;K>0&&K<200&&(this.lastGpuMs=K),this.tsRead.unmap(),this._tsMapped=!1}).catch(()=>{this._tsMapped=!1}));return}c.queue.writeBuffer(this.statsBuf,0,new Uint32Array([0,0,0,0]));const y=c.createCommandEncoder(),s=y.beginRenderPass({colorAttachments:[{view:this.gPosDepth[w].createView(),clearValue:{r:0,g:0,b:0,a:0},loadOp:"clear",storeOp:"store"},{view:this.gNormal[w].createView(),clearValue:{r:0,g:0,b:0,a:0},loadOp:"clear",storeOp:"store"},{view:this.gAlbedo.createView(),clearValue:{r:0,g:0,b:0,a:0},loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:this.gDepth.createView(),depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"store"},...this.hasTimestamp?{timestampWrites:{querySet:this.tsQuery,beginningOfPassWriteIndex:0}}:{}});s.setPipeline(this.gPipe),s.setBindGroup(0,this.gBG),s.setVertexBuffer(0,i.vb),s.setIndexBuffer(i.ib,"uint32"),s.drawIndexed(i.indexCount),k>0&&(s.setPipeline(this.dynGPipe),s.setBindGroup(0,this.dynGBG),s.setVertexBuffer(0,this.orbVB),s.setIndexBuffer(this.orbIB,"uint32"),s.drawIndexed(this.orbIdxCount,k)),s.end();const h=y.beginComputePass();h.setPipeline(this.tracePipe),h.setBindGroup(0,(u.multiBounce?this.traceBG2B:this.traceBG1B)[w]),h.dispatchWorkgroups(Math.ceil(this.aoW/8),Math.ceil(this.aoH/8)),h.setPipeline(this.tempPipe),h.setBindGroup(0,this.tempBG[w]),h.dispatchWorkgroups(Math.ceil(this.aoW/8),Math.ceil(this.aoH/8)),(ve||this.useGI&&!this.useReflections&&this.stillFrames<2)&&(h.setPipeline(this.reflTracePipe),h.setBindGroup(0,(u.multiBounce?this.reflTraceBG2B:this.reflTraceBG1B)[w]),h.dispatchWorkgroups(Math.ceil(this.aoW/8),Math.ceil(this.aoH/8)),h.setPipeline(this.reflFiltPipe),h.setBindGroup(0,this.reflFiltBG[w]),h.dispatchWorkgroups(Math.ceil(this.aoW/8),Math.ceil(this.aoH/8)));let q=this.compBGHist[w],T=this.dynCompBGHist[w];this.useGI?(h.setPipeline(this.denoisePipe),h.setBindGroup(0,this.denoiseBG1[w]),h.dispatchWorkgroups(Math.ceil(this.aoW/8),Math.ceil(this.aoH/8)),q=this.compBGD1[w],T=this.dynCompBGD1[w],he>=2&&(h.setBindGroup(0,this.denoiseBG2[w]),h.dispatchWorkgroups(Math.ceil(this.aoW/8),Math.ceil(this.aoH/8)),q=this.compBGD2[w],T=this.dynCompBGD2[w]),he>=3&&(h.setBindGroup(0,this.denoiseBG3[w]),h.dispatchWorkgroups(Math.ceil(this.aoW/8),Math.ceil(this.aoH/8)),q=this.compBGD1[w],T=this.dynCompBGD1[w])):(h.setPipeline(this.denoisePipe),h.setBindGroup(0,this.denoiseBG1[w]),h.dispatchWorkgroups(Math.ceil(this.aoW/8),Math.ceil(this.aoH/8)),q=this.compBGD1[w],T=this.dynCompBGD1[w]),h.end();const O=y.beginRenderPass({colorAttachments:[{view:this.context.getCurrentTexture().createView(),clearValue:{r:.07,g:.09,b:.13,a:1},loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:this.fullDepth.createView(),depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"store"},...this.hasTimestamp?{timestampWrites:{querySet:this.tsQuery,endOfPassWriteIndex:1}}:{}});if(O.setPipeline(this.compPipe),O.setBindGroup(0,q),this._lastCompBG=q,O.setVertexBuffer(0,i.vb),O.setIndexBuffer(i.ib,"uint32"),O.drawIndexed(i.indexCount),k>0&&(O.setPipeline(this.dynCompPipe),O.setBindGroup(0,T),O.setVertexBuffer(0,this.orbVB),O.setIndexBuffer(this.orbIB,"uint32"),O.drawIndexed(this.orbIdxCount,k)),this.viewMode===0&&this.emissiveCol[0]+this.emissiveCol[1]+this.emissiveCol[2]>.001){const S=new Float32Array(24);S.set(o,0),S.set([this.emissivePos[0],this.emissivePos[1],this.emissivePos[2],this.emissiveRadius],16),S.set([this.emissiveCol[0],this.emissiveCol[1],this.emissiveCol[2],1],20),c.queue.writeBuffer(this.orbUBuf,0,S),O.setPipeline(this.orbPipe),O.setBindGroup(0,this.orbBG),O.setVertexBuffer(0,this.orbVB),O.setIndexBuffer(this.orbIB,"uint32"),O.drawIndexed(this.orbIdxCount)}O.end(),this.prevVP.set(o),this.hasPrev=!0,this.pingIdx=1-w,this._statsMapped||y.copyBufferToBuffer(this.statsBuf,0,this.statsRead,0,16),this.hasTimestamp&&!this._tsMapped&&(y.resolveQuerySet(this.tsQuery,0,2,this.tsResolve,0),y.copyBufferToBuffer(this.tsResolve,0,this.tsRead,0,16)),c.queue.submit([y.finish()]),this.frame++,this._statsMapped||(this._statsMapped=!0,this.statsRead.mapAsync(GPUMapMode.READ).then(()=>{const S=new Uint32Array(this.statsRead.getMappedRange()),M=S[0],B=S[1];this.lastSkipPct=M+B>0?100*B/(M+B):0,this.statsRead.unmap(),this._statsMapped=!1}).catch(()=>{this._statsMapped=!1})),this.hasTimestamp&&!this._tsMapped&&(this._tsMapped=!0,this.tsRead.mapAsync(GPUMapMode.READ).then(()=>{const S=new BigInt64Array(this.tsRead.getMappedRange()),M=Number(S[1]-S[0])/1e6;M>0&&M<200&&(this.lastGpuMs=M),this.tsRead.unmap(),this._tsMapped=!1}).catch(()=>{this._tsMapped=!1}))}}const Fe=8,ut=new Float32Array(Fe),ft=new Float32Array(Fe),dt=new Float32Array(Fe),ht=new Float32Array(Fe),pt=new Float32Array(Fe),mt=new Float32Array(Fe),Lt=new Int32Array(Fe),Wt=new Float32Array(Fe),Et=new Int32Array(Fe);function Jt(n,e,{gridSize:a=0,range:t=.25,maxLeaf:m=7,maxTextureSize:c=4096,max3DTextureSize:i=256}={}){const u=a==="auto";if(!Number.isFinite(t)||t<0||!u&&(!Number.isFinite(a)||a<0))throw Error("Invalid contact BVH range/grid size");const p=Math.max(1,Math.min(7,m|0));let r=0;for(const x of n){x.updateWorldMatrix(!0,!1);const l=x.geometry,D=l.index,N=l.attributes.position,R=(D?D.count:N.count)/3;r+=R*(x.isInstancedMesh?x.count:1)}const o=new Float32Array(r),b=new Float32Array(r),P=new Float32Array(r),k=new Float32Array(r),z=new Float32Array(r),$=new Float32Array(r),G=new Float32Array(r),Me=new Float32Array(r),ve=new Float32Array(r),de=new Float32Array(r),ce=new Float32Array(r),he=new Float32Array(r),H=new Float32Array(r),ee=new Float32Array(r),A=new Float32Array(r),qe=new Float32Array(r),pe=new Float32Array(r),Te=new Float32Array(r);let C=1/0,Q=1/0,ie=1/0,g=-1/0,w=-1/0,_=-1/0;const re=new e.Matrix4,X=new e.Matrix4;let v=0;for(const x of n){const l=x.geometry,D=l.attributes.position,N=l.index,R=D.array,Y=D.itemSize,oe=N?N.array:null,ne=N?N.count:D.count,ze=x.isInstancedMesh?x.count:1;for(let Be=0;Be<ze;Be++){re.copy(x.matrixWorld),x.isInstancedMesh&&(x.getMatrixAt(Be,X),re.multiply(X));const W=re.elements,ue=W[0],f=W[1],J=W[2],V=W[4],L=W[5],Ae=W[6],De=W[8],ge=W[9],I=W[10],te=W[12],se=W[13],fe=W[14];for(let le=0;le<ne;le+=3){const Re=(oe?oe[le]:le)*Y,Pe=(oe?oe[le+1]:le+1)*Y,ye=(oe?oe[le+2]:le+2)*Y,me=R[Re],xe=R[Re+1],U=R[Re+2],Ue=R[Pe],Le=R[Pe+1],we=R[Pe+2],ke=R[ye],d=R[ye+1],E=R[ye+2],F=ue*me+V*xe+De*U+te,be=f*me+L*xe+ge*U+se,Se=J*me+Ae*xe+I*U+fe,Ee=ue*Ue+V*Le+De*we+te,lt=f*Ue+L*Le+ge*we+se,ct=J*Ue+Ae*Le+I*we+fe,rt=ue*ke+V*d+De*E+te,at=f*ke+L*d+ge*E+se,st=J*ke+Ae*d+I*E+fe;o[v]=F,b[v]=be,P[v]=Se,k[v]=Ee-F,z[v]=lt-be,$[v]=ct-Se,G[v]=rt-F,Me[v]=at-be,ve[v]=st-Se;const Gt=F<Ee?F<rt?F:rt:Ee<rt?Ee:rt,Ct=be<lt?be<at?be:at:lt<at?lt:at,Ft=Se<ct?Se<st?Se:st:ct<st?ct:st,Tt=F>Ee?F>rt?F:rt:Ee>rt?Ee:rt,At=be>lt?be>at?be:at:lt>at?lt:at,qt=Se>ct?Se>st?Se:st:ct>st?ct:st;de[v]=Gt,ce[v]=Ct,he[v]=Ft,H[v]=Tt,ee[v]=At,A[v]=qt,qe[v]=(Gt+Tt)*.5,pe[v]=(Ct+At)*.5,Te[v]=(Ft+qt)*.5,Gt<C&&(C=Gt),Ct<Q&&(Q=Ct),Ft<ie&&(ie=Ft),Tt>g&&(g=Tt),At>w&&(w=At),qt>_&&(_=qt),v++}}}let y=Math.max(256,r*4),s=0,h=new Uint32Array(y*4),q=Math.max(256,r*4),T=0,O=new Int32Array(q);function S(x){if(s+x<=y)return;for(;s+x>y;)y*=2;const l=new Uint32Array(y*4);l.set(h.subarray(0,s*4)),h=l}function M(x){if(T+x<=q)return;for(;T+x>q;)q*=2;const l=new Int32Array(q);l.set(O.subarray(0,T)),O=l}let B=Math.max(256,r),K=new Int32Array(B),Ie=new Float32Array(B),Ve=new Float32Array(B),Oe=new Float32Array(B),Ye=new Float32Array(B),He=new Float32Array(B),ae=new Float32Array(B),Qe=new Float32Array(B),Xe=new Float32Array(B),ot=new Float32Array(B),vt=0,gt=0,xt=0,bt=1,yt=1,wt=1;function $e(x,l,D,N,R,Y,oe,ne){const ze=Math.max(0,Math.min(65535,Math.floor((l-vt)*bt))),Be=Math.max(0,Math.min(65535,Math.floor((D-gt)*yt))),W=Math.max(0,Math.min(65535,Math.floor((N-xt)*wt))),ue=Math.max(ze,Math.min(65535,Math.ceil((R-vt)*bt))),f=Math.max(Be,Math.min(65535,Math.ceil((Y-gt)*yt))),J=Math.max(W,Math.min(65535,Math.ceil((oe-xt)*wt))),V=x*4;h[V]=(ze|Be<<16)>>>0,h[V+1]=(W|ue<<16)>>>0,h[V+2]=(f|J<<16)>>>0,h[V+3]=ne>>>0}function Ze(x,l,D,N,R,Y,oe,ne){const ze=Y-D,Be=oe-N,W=ne-R;let ue=1/0,f=-1,J=0;for(let L=0;L<3;L++){const Ae=L===0?D:L===1?N:R,De=L===0?ze:L===1?Be:W;if(De<=1e-7)continue;const ge=Fe/De,I=L===0?Qe:L===1?Xe:ot;for(let d=0;d<Fe;d++)Lt[d]=0,ut[d]=ft[d]=dt[d]=1/0,ht[d]=pt[d]=mt[d]=-1/0;for(let d=x;d<l;d++){const E=K[d];let F=(I[E]-Ae)*ge|0;F>=Fe?F=Fe-1:F<0&&(F=0),Lt[F]++,Ie[E]<ut[F]&&(ut[F]=Ie[E]),Ve[E]<ft[F]&&(ft[F]=Ve[E]),Oe[E]<dt[F]&&(dt[F]=Oe[E]),Ye[E]>ht[F]&&(ht[F]=Ye[E]),He[E]>pt[F]&&(pt[F]=He[E]),ae[E]>mt[F]&&(mt[F]=ae[E])}let te=1/0,se=1/0,fe=1/0,le=-1/0,Re=-1/0,Pe=-1/0,ye=0;for(let d=Fe-1;d>0;d--)if(ye+=Lt[d],ut[d]<te&&(te=ut[d]),ft[d]<se&&(se=ft[d]),dt[d]<fe&&(fe=dt[d]),ht[d]>le&&(le=ht[d]),pt[d]>Re&&(Re=pt[d]),mt[d]>Pe&&(Pe=mt[d]),Et[d]=ye,ye){const E=le-te,F=Re-se,be=Pe-fe;Wt[d]=E*F+F*be+be*E}else Wt[d]=0;let me=1/0,xe=1/0,U=1/0,Ue=-1/0,Le=-1/0,we=-1/0,ke=0;for(let d=0;d<Fe-1;d++){if(ke+=Lt[d],ut[d]<me&&(me=ut[d]),ft[d]<xe&&(xe=ft[d]),dt[d]<U&&(U=dt[d]),ht[d]>Ue&&(Ue=ht[d]),pt[d]>Le&&(Le=pt[d]),mt[d]>we&&(we=mt[d]),!ke||!Et[d+1])continue;const E=Ue-me,F=Le-xe,be=we-U,Se=(E*F+F*be+be*E)*ke+Wt[d+1]*Et[d+1];Se<ue&&(ue=Se,f=L,J=d+1)}}let V=x;if(f>=0){const L=f===0?D:f===1?N:R,De=Fe/(f===0?ze:f===1?Be:W),ge=f===0?Qe:f===1?Xe:ot;let I=x,te=l-1;for(;I<=te;){let se=(ge[K[I]]-L)*De|0;if(se>=Fe&&(se=Fe-1),se<J)I++;else{const fe=K[I];K[I]=K[te],K[te]=fe,te--}}V=I}return(V<=x||V>=l)&&(V=x+l>>1),V}function Je(x,l,D){let N=1/0,R=1/0,Y=1/0,oe=-1/0,ne=-1/0,ze=-1/0,Be=1/0,W=1/0,ue=1/0,f=-1/0,J=-1/0,V=-1/0;for(let ge=l;ge<D;ge++){const I=K[ge],te=Ie[I],se=Ve[I],fe=Oe[I],le=Ye[I],Re=He[I],Pe=ae[I];te<N&&(N=te),se<R&&(R=se),fe<Y&&(Y=fe),le>oe&&(oe=le),Re>ne&&(ne=Re),Pe>ze&&(ze=Pe);const ye=Qe[I],me=Xe[I],xe=ot[I];ye<Be&&(Be=ye),me<W&&(W=me),xe<ue&&(ue=xe),ye>f&&(f=ye),me>J&&(J=me),xe>V&&(V=xe)}const L=D-l;if(L<=p){M(L);const ge=T;for(let I=l;I<D;I++)O[T++]=K[I];$e(x,N,R,Y,oe,ne,ze,(2147483648|(ge<<3|L))>>>0);return}const Ae=Ze(l,D,Be,W,ue,f,J,V);S(2);const De=s;s+=2,$e(x,N,R,Y,oe,ne,ze,De>>>0),Je(De,l,Ae),Je(De+1,Ae,D)}function St(x,l){if(l-x<=p){S(1);const ue=s++;return Je(ue,x,l),ue}let N=1/0,R=1/0,Y=1/0,oe=-1/0,ne=-1/0,ze=-1/0;for(let ue=x;ue<l;ue++){const f=K[ue],J=Qe[f],V=Xe[f],L=ot[f];J<N&&(N=J),V<R&&(R=V),L<Y&&(Y=L),J>oe&&(oe=J),V>ne&&(ne=V),L>ze&&(ze=L)}const Be=Ze(x,l,N,R,Y,oe,ne,ze);S(2);const W=s;return s+=2,Je(W,x,Be),Je(W+1,Be,l),W}let j=u?0:a;if(u&&r>0){const x=Math.max(g-C,.001),l=Math.max(w-Q,.001),D=Math.max(_-ie,.001),N=x*l*D,R=r/N;let Y=Math.cbrt(40/Math.max(R,1e-6));const oe=Math.max(.75,t*2.5);Y=Math.max(oe,Math.min(1,Y));const ne=Math.max(x,l,D);ne/Y>i-2&&(Y=ne/(i-2)),x/Y*(l/Y)*(D/Y)>65536&&(Y=Math.cbrt(N/65536)),j=Math.round(Y*20)/20}let Ke=new Uint32Array(2),Z=[0,0,0],_e=[1,1,1],Mt=0,et=[0,0,0],tt=[1,1,1];if(j>0&&r>0){if(Z=[Math.floor(C/j)*j,Math.floor(Q/j)*j,Math.floor(ie/j)*j],_e=[Math.floor((g-Z[0])/j)+1,Math.floor((w-Z[1])/j)+1,Math.floor((_-Z[2])/j)+1],_e[0]>i||_e[1]>i||_e[2]>i)throw Error(`Contact grid exceeds device 3D texture limit ${i}`);const x=_e[0],l=_e[1],D=_e[2],N=x*l*D,R=1/j,Y=.5*j+t,oe=new Int32Array(N);for(let f=0;f<r;f++){const J=Math.max(0,Math.floor((de[f]-t-Z[0])*R)),V=Math.min(x-1,Math.floor((H[f]+t-Z[0])*R)),L=Math.max(0,Math.floor((ce[f]-t-Z[1])*R)),Ae=Math.min(l-1,Math.floor((ee[f]+t-Z[1])*R)),De=Math.max(0,Math.floor((he[f]-t-Z[2])*R)),ge=Math.min(D-1,Math.floor((A[f]+t-Z[2])*R)),I=k[f],te=z[f],se=$[f],fe=G[f],le=Me[f],Re=ve[f],Pe=te*Re-se*le,ye=se*fe-I*Re,me=I*le-te*fe,xe=Y*(Math.abs(Pe)+Math.abs(ye)+Math.abs(me))+1e-5,U=o[f],Ue=b[f],Le=P[f];for(let we=De;we<=ge;we++){const ke=Z[2]+(we+.5)*j-Le;for(let d=L;d<=Ae;d++){const E=Z[1]+(d+.5)*j-Ue,F=ye*E+me*ke;let be=(we*l+d)*x+J;for(let Se=J;Se<=V;Se++,be++){const Ee=Z[0]+(Se+.5)*j-U;Math.abs(Pe*Ee+F)<=xe&&oe[be]++}}}}const ne=new Int32Array(N+1);for(let f=0;f<N;f++)ne[f+1]=ne[f]+oe[f];const ze=new Int32Array(ne[N]),Be=new Int32Array(ne.subarray(0,N));for(let f=0;f<r;f++){const J=Math.max(0,Math.floor((de[f]-t-Z[0])*R)),V=Math.min(x-1,Math.floor((H[f]+t-Z[0])*R)),L=Math.max(0,Math.floor((ce[f]-t-Z[1])*R)),Ae=Math.min(l-1,Math.floor((ee[f]+t-Z[1])*R)),De=Math.max(0,Math.floor((he[f]-t-Z[2])*R)),ge=Math.min(D-1,Math.floor((A[f]+t-Z[2])*R)),I=k[f],te=z[f],se=$[f],fe=G[f],le=Me[f],Re=ve[f],Pe=te*Re-se*le,ye=se*fe-I*Re,me=I*le-te*fe,xe=Y*(Math.abs(Pe)+Math.abs(ye)+Math.abs(me))+1e-5,U=o[f],Ue=b[f],Le=P[f];for(let we=De;we<=ge;we++){const ke=Z[2]+(we+.5)*j-Le;for(let d=L;d<=Ae;d++){const E=Z[1]+(d+.5)*j-Ue,F=ye*E+me*ke;let be=(we*l+d)*x+J;for(let Se=J;Se<=V;Se++,be++){const Ee=Z[0]+(Se+.5)*j-U;Math.abs(Pe*Ee+F)<=xe&&(ze[Be[be]++]=f)}}}}Ke=new Uint32Array(N*2);const W=j+2*t,ue=65535/W;for(let f=0;f<D;f++)for(let J=0;J<l;J++)for(let V=0;V<x;V++){const L=(f*l+J)*x+V,Ae=ne[L],De=ne[L+1],ge=De-Ae,I=s;if(ge>0){const te=Z[0]+V*j-t,se=Z[1]+J*j-t,fe=Z[2]+f*j-t,le=te+W,Re=se+W,Pe=fe+W;vt=te,gt=se,xt=fe,bt=ue,yt=ue,wt=ue;for(let xe=0;xe<ge;xe++){const U=ze[Ae+xe];K[xe]=U;const Ue=de[U]>te?de[U]:te,Le=ce[U]>se?ce[U]:se,we=he[U]>fe?he[U]:fe,ke=H[U]<le?H[U]:le,d=ee[U]<Re?ee[U]:Re,E=A[U]<Pe?A[U]:Pe;Ie[U]=Ue,Ve[U]=Le,Oe[U]=we,Ye[U]=ke,He[U]=d,ae[U]=E,Qe[U]=(Ue+ke)*.5,Xe[U]=(Le+d)*.5,ot[U]=(we+E)*.5}const ye=St(0,ge),me=s-I;me>Mt&&(Mt=me),Ke[L*2]=ye,Ke[L*2+1]=me}}}else if(r>0){et=[C-1e-4,Q-1e-4,ie-1e-4],tt=[Math.max(g-C+2*1e-4,.001),Math.max(w-Q+2*1e-4,.001),Math.max(_-ie+2*1e-4,.001)],vt=et[0],gt=et[1],xt=et[2],bt=65535/tt[0],yt=65535/tt[1],wt=65535/tt[2];for(let l=0;l<r;l++)K[l]=l,Ie[l]=de[l],Ve[l]=ce[l],Oe[l]=he[l],Ye[l]=H[l],He[l]=ee[l],ae[l]=A[l],Qe[l]=qe[l],Xe[l]=pe[l],ot[l]=Te[l];St(0,r),Mt=s}if(T*8>=2147483647)throw Error("BVH triangle addressing exceeds 28-bit leaf range");const zt=1024,Ne=zt,Ot=Math.ceil(Math.max(1,s)/Ne);if(Ot>c)throw Error(`Contact BVH node texture exceeds device limit ${c}`);const Vt=new Uint32Array(Ne*Ot*4);Vt.set(h.subarray(0,s*4));const nt=new e.DataTexture(Vt,Ne,Ot,e.RGBAIntegerFormat,e.UnsignedIntType);nt.internalFormat="RGBA32UI",nt.minFilter=nt.magFilter=e.NearestFilter,nt.generateMipmaps=!1,nt.needsUpdate=!0;const Kt=Math.max(1,T*3),Ht=zt,_t=Math.ceil(Kt/Ht);if(_t>c)throw Error(`Contact BVH triangle texture exceeds device limit ${c}`);const We=new Float32Array(Ht*_t*4);for(let x=0;x<T;x++){const l=O[x],D=x*12;We[D]=o[l],We[D+1]=b[l],We[D+2]=P[l],We[D+4]=k[l],We[D+5]=z[l],We[D+6]=$[l],We[D+8]=G[l],We[D+9]=Me[l],We[D+10]=ve[l]}const Rt=new e.DataTexture(We,Ht,_t,e.RGBAFormat,e.FloatType);Rt.minFilter=Rt.magFilter=e.NearestFilter,Rt.generateMipmaps=!1,Rt.needsUpdate=!0;const it=new e.Data3DTexture(Ke,..._e);return it.format=e.RGIntegerFormat,it.type=e.UnsignedIntType,it.internalFormat="RG32UI",it.minFilter=it.magFilter=e.NearestFilter,it.unpackAlignment=1,it.needsUpdate=!0,{uniforms:{contactNodes:{value:nt},contactTriangles:{value:Rt},contactNodeCount:{value:s},contactGrid:{value:it},contactGridMin:{value:new e.Vector3(...Z)},contactGridSize:{value:j},contactRootMin:{value:new e.Vector3(...et)},contactRootSpan:{value:new e.Vector3(...tt)}},gridDims:_e,gridSize:j,maxTreeNodes:Mt,triangles:r,nodes:s,bytes:Vt.byteLength+We.byteLength+Ke.byteLength,dispose(){nt.dispose(),Rt.dispose(),it.dispose()}}}const Mi=/^(edge-lines|contact-shadow|lamp-glow|lamp-fixture|window-glass|prod-ao|space-ao|plan-marks|roof-shadow|house-out|house-lowwall|slot-props|prop-[a-z-]+)$/;let je=null,jt=null,kt=0,Dt=0;const Ce={tris:0,dims:[0,0,0],bakeMs:0,prepMs:0,frames:[],last:0,quality:"medium"},$t=new WeakMap;function zi(n){const e=$t.get(n);if(e)return e;let a=[.6,.6,.6];try{const t=n.image;if(t&&(t.width??0)>0){const m=document.createElement("canvas");m.width=m.height=8;const c=m.getContext("2d",{willReadFrequently:!0});c.drawImage(t,0,0,8,8);const i=c.getImageData(0,0,8,8).data,u=n.colorSpace===ai,p=[0,0,0];for(let r=0;r<64;r++)for(let o=0;o<3;o++)p[o]+=u?(void 0)(i[r*4+o]/255):i[r*4+o]/255;a=p.map(r=>r/64)}}catch{}return $t.set(n,a),a}const Bt=n=>[n.x,-n.z,n.y];function Ri(){const n=Ce.frames,e=n.length?n.reduce((t,m)=>t+m,0)/n.length:0,a=n.slice().sort((t,m)=>t-m);return{품질:Ce.quality,삼각형:Ce.tris,SDF:Ce.dims.join("×"),준비_ms:Math.round(Ce.prepMs),굽기_ms:Math.round(Ce.bakeMs),프레임_ms:+e.toFixed(2),느린10퍼_ms:+(a[Math.floor(a.length*.9)]??0).toFixed(2),fps:e?+(1e3/e).toFixed(1):0,GPU_ms:je?.hasTimestamp?+je.lastGpuMs.toFixed(2):null,장수:n.length}}function Pi(n){Ce.quality=n,Ce.frames.length=0,je?.setQuality(n)}globalThis.__sdfgi={stats:Ri,setQuality:Pi};async function Gi(n,e,a,t,m,c,i){Bi();const u=++Dt,p=performance.now();if(!navigator.gpu)return i?.("이 브라우저는 WebGPU 가 없어 SDF GI 를 쓸 수 없습니다"),!1;i?.("SDF GI — 장면을 모으고 거리장을 굽는 중…");const r=[],o=[],b=[],P=[],k=[],z=new Qt,$=new Qt,G=new ei,Me=v=>{for(let y=v;y;y=y.parent)if(!y.visible)return!1;return!0};for(const v of e)v?.traverse(y=>{const s=y;if(!s.isMesh||s.isInstancedMesh||Mi.test(s.name)||!Me(s)||(s.geometry.boundingSphere||s.geometry.computeBoundingSphere(),s.geometry.boundingSphere.radius*s.matrixWorld.getMaxScaleOnAxis()<.04))return;const h=Array.isArray(s.material)?s.material[0]:s.material;if(!h||h.visible===!1||h.colorWrite===!1||h.transparent||(h.opacity??1)<.99)return;const q=s.geometry,T=q.getAttribute("position");if(!T)return;q.getAttribute("normal")||q.computeVertexNormals();const O=q.getAttribute("normal"),S=q.index;s.updateWorldMatrix(!0,!1),G.getNormalMatrix(s.matrixWorld);const M=h.map?zi(h.map):[1,1,1],B=h.color??new ti(.7,.7,.7),K=h.emissive?[h.emissive.r,h.emissive.g,h.emissive.b].map(ae=>ae*(h.emissiveIntensity??1)):[0,0,0],Ie=[B.r*M[0]+K[0],B.g*M[1]+K[1],B.b*M[2]+K[2]].map(ae=>Math.min(1,Math.max(.02,ae))),Ve=(h.metalness??0)>=.85,Oe=h.roughness??.6,Ye=Ve?-Math.max(.03,Math.min(.95,Oe)):Math.max(.04,Math.min(.98,Oe)),He=r.length/3;for(let ae=0;ae<T.count;ae++)z.fromBufferAttribute(T,ae).applyMatrix4(s.matrixWorld),r.push(...Bt(z)),$.fromBufferAttribute(O,ae).applyMatrix3(G).normalize(),o.push(...Bt($)),b.push(Ie[0],Ie[1],Ie[2]),P.push(Ye);if(S)for(let ae=0;ae<S.count;ae++)k.push(He+S.getX(ae));else for(let ae=0;ae<T.count;ae++)k.push(He+ae)});if(k.length<3)return i?.("SDF GI — 그릴 메시가 없습니다"),!1;const ve={positions:new Float32Array(r),normals:new Float32Array(o),colors:new Float32Array(b),roughness:new Float32Array(P),indices:new Uint32Array(k)},de=[1/0,1/0,1/0],ce=[-1/0,-1/0,-1/0];for(let v=0;v<r.length;v+=3)for(let y=0;y<3;y++)de[y]=Math.min(de[y],r[v+y]),ce[y]=Math.max(ce[y],r[v+y]);const he=de.map(v=>v-.3),H=ce.map((v,y)=>v-de[y]+.6);let ee=Math.max(.08,Math.cbrt(H[0]*H[1]*H[2]/12e5));ee=Math.max(ee,...H.map(v=>v/256));const A=H.map(v=>Math.max(8,Math.ceil(v/ee))),qe=Math.max(.18,.12+.5*Math.hypot(...H.map((v,y)=>v/A[y]))),pe=document.createElement("canvas"),Te=Math.min(1,window.devicePixelRatio||1);pe.width=Math.max(64,Math.round(n.clientWidth*Te)),pe.height=Math.max(64,Math.round(n.clientHeight*Te)),pe.style.cssText="position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:1;",n.append(pe);let C;try{C=await Yt.create(pe)}catch(v){return pe.remove(),i?.(`SDF GI 를 시작하지 못했습니다 — ${v.message}`),!1}if(u!==Dt)return pe.remove(),!0;const Q=new ii;Q.setAttribute("position",new Nt(ve.positions,3)),Q.setAttribute("normal",new Nt(ve.normals,3)),Q.setIndex(new Nt(ve.indices,1));const ie=new ri(Q);let g,w,_,re;try{g=Jt([ie],Xt,{gridSize:0,range:1e4}),w=Jt([ie],Xt,{gridSize:"auto",range:qe+5e-4}),Ce.prepMs=performance.now()-p,{sdfTex:_,bakeMs:re}=await C.bakeSDF(g,{sdfMin:he,sdfSpan:H,sdfDims:A,clip:1.5}),g.dispose()}catch(v){Q.dispose();try{C.device.destroy()}catch{}return pe.remove(),i?.(`SDF GI 를 켜지 못했습니다 — 삼각형 ${(k.length/3).toLocaleString()}개 · ${v.message}`),!1}if(Q.dispose(),u!==Dt)return _.destroy(),pe.remove(),!0;C.sunDir=Bt(m.clone().normalize()),C.loadScene({...ve,sdfTex:_,sdfDims:A,sdfMin:he,sdfSpan:H,bvh:w,contactRange:qe,useGI:!0}),C.setQuality(c),je=C,jt=pe,Object.assign(Ce,{tris:k.length/3,dims:A,bakeMs:re,quality:c,last:0}),Ce.frames.length=0,i?.(`⑥ SDF GI · Fast-SDF-AO — 삼각형 ${(k.length/3).toLocaleString()} · 거리장 ${A.join("×")}(${Math.round(ee*1e3)}mm) · GPU 굽기 ${Math.round(re)}ms · 준비 ${Math.round(Ce.prepMs)}ms`);const X=()=>{if(u!==Dt||!je)return;const v=performance.now();Ce.last&&(Ce.frames.push(v-Ce.last),Ce.frames.length>240&&Ce.frames.shift()),Ce.last=v,je.render(Bt(a.position),Bt(t),{fovDeg:a.fov,up:[0,0,1]}),kt=requestAnimationFrame(X)};return kt=requestAnimationFrame(X),!0}function Ci(n){je&&(je.sunDir=Bt(n.clone().normalize()),je.relight(!0))}function Bi(){Dt++,cancelAnimationFrame(kt),kt=0;try{je?.device.destroy()}catch{}je=null,jt?.remove(),jt=null}export{Bi as hideSdfGi,Ri as sdfGiStats,Ci as sdfGiSun,Pi as setSdfGiQuality,Gi as showSdfGi};
