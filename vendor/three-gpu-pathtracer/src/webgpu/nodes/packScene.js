// planfit: BVHComputeData.update() of three-mesh-bvh 0.9.16, as a generator so the work can be spread over frames.
// The buffers are identical to the original's (checked by tools/probe-ptbvh.ts). What differs:
// - geometries are looked up in a Map (the original searched a list for each of the ~70k clusters, 0.6s)
// - plain float attributes are copied directly (the original went through a Vector4 per vertex, 0.7s)
// - cluster bounds are transformed without allocating, which also makes updateTransforms cheap enough to run per frame
import { Matrix4, StorageBufferAttribute, StructTypeNode, Vector4 } from 'three/webgpu';
import { storage } from 'three/tsl';
import { SAH } from 'three-mesh-bvh';
import { bvhNodeStruct } from 'three-mesh-bvh/webgpu';
import { ClusteredBVH } from 'three-mesh-bvh/src/webgpu/ClusteredBVH.js';
import { appendBVHData, appendBVHSubtree, appendIndexData, appendGeometryData, getSubtreeNodeCount, getMaxNodeDepth } from 'three-mesh-bvh/src/webgpu/utils/packBVHBufferUtils.js';
import { getSampleTrianglePointFn } from 'three-mesh-bvh/src/webgpu/shapecastFns/getSampleTrianglePointFn.js';
import { BYTES_PER_NODE, UINT32_PER_NODE } from 'three-mesh-bvh/src/core/Constants.js';
import { BVH_STACK_DEPTH } from 'three-mesh-bvh/src/webgpu/tsl/constants.js';

const _def = /* @__PURE__ */ new Vector4();
const _matrix = /* @__PURE__ */ new Matrix4();

export class FastClusteredBVH extends ClusteredBVH {

	// note: called from the super constructor, so there are no field initializers
	init( options ) {

		this._startBounds();
		super.init( options );

	}

	refit( ...args ) {

		this._startBounds();
		super.refit( ...args );

	}

	_startBounds() {

		this._inverse = this.matrixWorld.clone().invert();
		this._instances = new Map();

	}

	_getInstance( compositeId ) {

		let info = this._instances.get( compositeId );
		if ( ! info ) {

			const object = this.objects[ this.getObjectId( compositeId ) ];
			const instanceId = this.getInstanceId( compositeId );
			if ( object.isInstancedMesh || object.isBatchedMesh ) {

				object.getMatrixAt( instanceId, _matrix );
				_matrix.premultiply( object.matrixWorld );

			} else {

				_matrix.copy( object.matrixWorld );

			}

			_matrix.premultiply( this._inverse );
			info = {
				elements: _matrix.elements.slice(),
				roots: this.bvhMap.get( object )[ instanceId ]._roots.map( root => new Float32Array( root ) ),
			};
			this._instances.set( compositeId, info );

		}

		return info;

	}

	writePrimitiveBounds( i, targetBuffer, writeOffset ) {

		const { primitiveBuffer } = this;
		const compositeNodeId = primitiveBuffer[ 2 * i + 1 ];
		const { elements, roots } = this._getInstance( primitiveBuffer[ 2 * i ] );
		const bounds = roots[ this.getBVHRootIndex( compositeNodeId ) ];
		const n = this.getBVHNodeIndex( compositeNodeId );
		const empty = bounds[ n ] > bounds[ n + 3 ];
		for ( let r = 0; r < 3; r ++ ) {

			let min = elements[ 12 + r ];
			let max = min;
			for ( let c = 0; c < 3; c ++ ) {

				const e = elements[ 4 * c + r ];
				const a = e * bounds[ n + c ];
				const b = e * bounds[ n + c + 3 ];
				min += a < b ? a : b;
				max += a < b ? b : a;

			}

			targetBuffer[ writeOffset + r ] = empty ? Infinity : min;
			targetBuffer[ writeOffset + r + 3 ] = empty ? - Infinity : max;

		}

	}

}

const isPlain = attr => ! attr || ( ! attr.isInterleavedBufferAttribute && attr.array instanceof Float32Array );

function packGeometry( info, writeOffset, target, targetF32, attributeStruct, stride, bvhData ) {

	const { bvh, range } = info;
	const { attributes } = bvh.geometry;
	const members = attributeStruct.membersLayout;
	if ( bvh.mesh || ! members.every( ( { name } ) => isPlain( attributes[ name ] ) ) ) {

		appendGeometryData( bvh, range, writeOffset, target, attributeStruct, bvhData );
		return;

	}

	members.forEach( ( { name }, member ) => {

		const attr = attributes[ name ];
		const size = attr ? Math.min( attr.itemSize, 4 ) : 0;
		const step = attr ? attr.itemSize : 0;
		const array = attr ? attr.array : null;
		const def = bvhData.getDefaultAttributeValue( name, _def ).toArray();
		let read = range.vertexStart * step;
		let write = writeOffset * stride + member * 4;
		for ( let i = 0, l = range.vertexCount; i < l; i ++, read += step, write += stride ) {

			let c = 0;
			for ( ; c < size; c ++ ) targetF32[ write + c ] = array[ read + c ];
			for ( ; c < 4; c ++ ) targetF32[ write + c ] = def[ c ];

		}

	} );

}

const byteLength = bvh => bvh._roots.reduce( ( v, root ) => v + root.byteLength, 0 );

export function* packSceneSteps( data ) {

	const root = data.getRootObject();
	let total = 0;
	root.traverse( c => {

		if ( c.isMesh ) total ++;

	} );

	const _range = { start: 0, count: 0, vertexStart: 0, vertexCount: 0 };
	data.bvh = new FastClusteredBVH( root, {
		strategy: SAH,
		getBVH: ( object, instance ) => data.getBVH( object, instance, _range ),
		primitiveLimit: total < 3 ? Infinity : 64,
	} );
	yield;

	data.dispose();

	const { attributes, structs, bvh } = data;
	const bvhInfo = new Map();
	const subtreeInfo = [];
	const primitiveInfo = [];
	let nodesLength = byteLength( bvh );
	let indexLength = 0;
	let vertexLength = 0;
	let maxSubtreeDepth = 0;

	const transformMap = data._getTransformMap( bvh );
	yield;

	// geometry + transform slot per instance, so each cluster needs a single lookup
	const instances = new Map();
	const getInstance = ( compositeId, root ) => {

		const key = `${ compositeId }_${ root }`;
		let instance = instances.get( key );
		if ( ! instance ) {

			const range = { start: 0, count: 0, vertexStart: 0, vertexCount: 0 };
			const primBvh = data.getBVH( bvh.objects[ bvh.getObjectId( compositeId ) ], bvh.getInstanceId( compositeId ), range );
			if ( ! primBvh ) throw new Error( 'BVHComputeData: BVH not found.' );

			let info = bvhInfo.get( primBvh );
			if ( ! info ) {

				info = { bvh: primBvh, range, geometryOffset: 0, subtrees: primBvh._roots.map( () => new Map() ) };
				indexLength += range.count;
				vertexLength += range.vertexCount;
				bvhInfo.set( primBvh, info );

			}

			instance = { info, slot: transformMap.get( key ).slot };
			instances.set( key, instance );

		}

		return instance;

	};

	const { primitiveBuffer, primitiveBufferStride } = bvh;
	for ( let i = 0, l = primitiveBuffer.length; i < l; i += primitiveBufferStride ) {

		const compositeNodeId = primitiveBuffer[ i + 1 ];
		const root = bvh.getBVHRootIndex( compositeNodeId );
		const node = bvh.getBVHNodeIndex( compositeNodeId ) / UINT32_PER_NODE;
		const { info, slot } = getInstance( primitiveBuffer[ i ], root );
		let subtree = info.subtrees[ root ].get( node );
		if ( subtree === undefined ) {

			const nodes = info.bvh._roots[ root ];
			subtree = { info, root, node, size: getSubtreeNodeCount( nodes, node ), base: 0 };
			info.subtrees[ root ].set( node, subtree );
			subtreeInfo.push( subtree );
			nodesLength += subtree.size * BYTES_PER_NODE;
			maxSubtreeDepth = Math.max( maxSubtreeDepth, getMaxNodeDepth( nodes, node ) );

		}

		primitiveInfo.push( { transformSlot: slot, subtree } );
		if ( ( i & 1023 ) === 0 ) yield;

	}

	if ( getMaxNodeDepth( bvh._roots[ 0 ] ) + maxSubtreeDepth - 1 > BVH_STACK_DEPTH.value ) {

		throw new Error( 'BVHComputeData: BVH depth overruns the compute stack depth.' );

	}

	// a minimum length of 2 keeps TSL from turning the buffers into scalars
	const attributeStruct = new StructTypeNode( attributes, 'bvh_GeometryStruct' );
	const stride = attributeStruct.getLength();
	const indexBuffer = new Uint32Array( Math.max( indexLength, 2 ) );
	const attributesBuffer = new ArrayBuffer( Math.max( vertexLength, 2 ) * stride * 4 );
	const attributesF32 = new Float32Array( attributesBuffer );
	const nodesBuffer = new ArrayBuffer( nodesLength );
	let attributesOffset = 0;
	let indexOffset = 0;
	for ( const info of bvhInfo.values() ) {

		// a non-indirect bvh over a sub-range stores absolute leaf offsets
		info.geometryOffset = indexOffset / 3 - ( info.bvh.indirect ? 0 : info.range.start / 3 );
		appendIndexData( info.bvh, info.range, attributesOffset, indexOffset, indexBuffer );
		packGeometry( info, attributesOffset, attributesBuffer, attributesF32, attributeStruct, stride, data );
		indexOffset += info.range.count;
		attributesOffset += info.range.vertexCount;
		yield;

	}

	let nodeOffset = byteLength( bvh ) / BYTES_PER_NODE;
	for ( let i = 0, l = subtreeInfo.length; i < l; i ++ ) {

		const subtree = subtreeInfo[ i ];
		subtree.base = nodeOffset;
		appendBVHSubtree( subtree.info.bvh._roots[ subtree.root ], subtree.node, subtree.size, subtree.info.geometryOffset, nodeOffset, nodesBuffer );
		nodeOffset += subtree.size;
		if ( ( i & 255 ) === 0 ) yield;

	}

	primitiveInfo.forEach( info => info.nodeOffset = info.subtree.base );
	appendBVHData( bvh, primitiveInfo, 0, nodesBuffer );
	yield;

	const transforms = new ArrayBuffer( structs.transform.getLength() * Math.max( transformMap.size, 2 ) * 4 );
	data.storage.transforms = storage( new StorageBufferAttribute( new Uint32Array( transforms ), 1 ), structs.transform ).toReadOnly().setName( 'bvh_transforms' );
	data.storage.nodes = storage( new StorageBufferAttribute( new Uint32Array( nodesBuffer ), 1 ), bvhNodeStruct ).toReadOnly().setName( 'bvh_nodes' );
	data.storage.index = storage( new StorageBufferAttribute( indexBuffer, 1 ), 'uint' ).toReadOnly().setName( 'bvh_index' );
	data.storage.attributes = storage( new StorageBufferAttribute( new Uint32Array( attributesBuffer ), stride ), attributeStruct ).toReadOnly().setName( 'bvh_attributes' );
	data.structs.attributes = attributeStruct;

	const inverse = bvh.matrixWorld.clone().invert();
	transformMap.forEach( info => data.writeTransformData( info, inverse, info.slot, transforms ) );

	data.fns.sampleTrianglePoint = getSampleTrianglePointFn( data );
	data._bvhCache.clear();

}
