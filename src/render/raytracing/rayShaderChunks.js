import { CHUNK_SIZE, WORLD_HEIGHT } from '../../world/chunkLayout.js';
import { LightClass } from '../../lighting/lightClass.js';
import { WINDOW_CHUNKS } from '../../lighting/voxelWindow.js';
import { PROBE_ATLAS_COLUMNS, PROBE_SIZE } from '../../lighting/probeWindow.js';
import { MAX_SHADOW_CASTERS } from '../../lighting/shadowCasters.js';
import { GLOSS_SHIFT, Gloss } from '../../lighting/surfaceGloss.js';

export const RAY_TUNING = Object.freeze({
  shadowSteps: 128,
  foliagePass: 0.45,
  waterPass: 0.82,
  minimumLight: 0.03,
  surfaceOffset: 0.02,
  probeMargin: 2,
  probeFade: 6,
});

const float = (value) => (Number.isInteger(value) ? `${value}.0` : `${value}`);

export const RAY_CONSTANTS = `
#define RT_WINDOW ${WINDOW_CHUNKS * CHUNK_SIZE}
#define RT_HEIGHT ${WORLD_HEIGHT}
#define RT_PROBES ${PROBE_SIZE}
#define RT_ATLAS_COLUMNS ${PROBE_ATLAS_COLUMNS}
#define RT_MAX_CASTERS ${MAX_SHADOW_CASTERS}
#define RT_SHADOW_STEPS ${RAY_TUNING.shadowSteps}
#define RT_EMPTY ${LightClass.EMPTY}
#define RT_OPAQUE ${LightClass.OPAQUE}
#define RT_FOLIAGE ${LightClass.FOLIAGE}
#define RT_WATER ${LightClass.WATER}
#define RT_EMISSIVE ${LightClass.EMISSIVE}
#define RT_GLOSS_SHIFT ${GLOSS_SHIFT}
#define RT_GLOSS_MATTE ${Gloss.MATTE}
#define RT_GLOSS_SNOW ${Gloss.SNOW}
#define RT_GLOSS_ICE ${Gloss.ICE}
#define RT_FOLIAGE_PASS ${float(RAY_TUNING.foliagePass)}
#define RT_WATER_PASS ${float(RAY_TUNING.waterPass)}
#define RT_MIN_LIGHT ${float(RAY_TUNING.minimumLight)}
#define RT_SURFACE_OFFSET ${float(RAY_TUNING.surfaceOffset)}
#define RT_PROBE_MARGIN ${float(RAY_TUNING.probeMargin)}
#define RT_PROBE_FADE ${float(RAY_TUNING.probeFade)}
`;

export const RAY_VOXELS = `
uniform highp sampler3D rtVoxels;
uniform ivec2 rtVoxelMin;
uniform vec3 rtSunDirection;
uniform vec3 rtSunColor;
uniform vec3 rtAmbient;

struct RtWalker {
  ivec3 cell;
  ivec3 stepDir;
  vec3 side;
  vec3 delta;
};

bool rtInside( ivec3 cell ) {
  ivec2 local = cell.xz - rtVoxelMin;
  return cell.y < RT_HEIGHT && all( greaterThanEqual( local, ivec2( 0 ) ) ) && all( lessThan( local, ivec2( RT_WINDOW ) ) );
}

vec4 rtFetch( ivec3 cell ) {
  return texelFetch( rtVoxels, ivec3( cell.x & ( RT_WINDOW - 1 ), cell.y, cell.z & ( RT_WINDOW - 1 ) ), 0 );
}

int rtTagOf( vec4 voxel ) {
  return int( voxel.a * 255.0 + 0.5 );
}

int rtClassOf( vec4 voxel ) {
  return rtTagOf( voxel ) & ( ( 1 << RT_GLOSS_SHIFT ) - 1 );
}

int rtGlossOf( vec4 voxel ) {
  return rtTagOf( voxel ) >> RT_GLOSS_SHIFT;
}

float rtTransmittance( int kind ) {
  if ( kind == RT_EMPTY ) return 1.0;
  if ( kind == RT_FOLIAGE ) return RT_FOLIAGE_PASS;
  if ( kind == RT_WATER ) return RT_WATER_PASS;
  return 0.0;
}

vec3 rtSafeDirection( vec3 direction ) {
  return mix( direction, vec3( 1e-6 ), lessThan( abs( direction ), vec3( 1e-6 ) ) );
}

RtWalker rtStart( vec3 origin, vec3 direction ) {
  vec3 safe = rtSafeDirection( direction );
  ivec3 cell = ivec3( floor( origin ) );
  vec3 stepDir = sign( safe );
  vec3 delta = abs( 1.0 / safe );
  vec3 side = ( stepDir * ( vec3( cell ) - origin ) + max( stepDir, 0.0 ) ) * delta;
  return RtWalker( cell, ivec3( stepDir ), side, delta );
}

int rtAdvance( inout RtWalker walker ) {
  if ( walker.side.x < walker.side.y && walker.side.x < walker.side.z ) {
    walker.cell.x += walker.stepDir.x;
    walker.side.x += walker.delta.x;
    return 0;
  }
  if ( walker.side.y < walker.side.z ) {
    walker.cell.y += walker.stepDir.y;
    walker.side.y += walker.delta.y;
    return 1;
  }
  walker.cell.z += walker.stepDir.z;
  walker.side.z += walker.delta.z;
  return 2;
}

float rtSunVisibility( vec3 origin, vec3 direction, int maxSteps ) {
  RtWalker walker = rtStart( origin, direction );
  float light = 1.0;
  for ( int i = 0; i < maxSteps; i ++ ) {
    if ( walker.cell.y < 0 ) return 0.0;
    if ( ! rtInside( walker.cell ) ) return light;
    light *= rtTransmittance( rtClassOf( rtFetch( walker.cell ) ) );
    if ( light < RT_MIN_LIGHT ) return 0.0;
    rtAdvance( walker );
  }
  return light;
}
`;

export const RAY_CASTERS = `
uniform int rtCasterCount;
uniform vec3 rtCasterMin[ RT_MAX_CASTERS ];
uniform vec3 rtCasterMax[ RT_MAX_CASTERS ];

float rtCasterVisibility( vec3 origin, vec3 direction ) {
  vec3 inverse = 1.0 / rtSafeDirection( direction );
  for ( int i = 0; i < RT_MAX_CASTERS; i ++ ) {
    if ( i >= rtCasterCount ) break;
    vec3 near = ( rtCasterMin[ i ] - origin ) * inverse;
    vec3 far = ( rtCasterMax[ i ] - origin ) * inverse;
    vec3 entry = min( near, far );
    vec3 exit = max( near, far );
    float enter = max( max( entry.x, entry.y ), entry.z );
    float leave = min( min( exit.x, exit.y ), exit.z );
    if ( leave > max( enter, 0.0 ) ) return 0.0;
  }
  return 1.0;
}
`;

export const RAY_PROBE_ATLAS = `
ivec2 rtAtlasTexel( ivec3 slot ) {
  return ivec2( slot.x + RT_PROBES * ( slot.z % RT_ATLAS_COLUMNS ), slot.y + RT_PROBES * ( slot.z / RT_ATLAS_COLUMNS ) );
}

ivec3 rtProbeSlot( ivec3 cell ) {
  return ivec3( cell.x & ( RT_PROBES - 1 ), clamp( cell.y, 0, RT_PROBES - 1 ), cell.z & ( RT_PROBES - 1 ) );
}
`;

export const RAY_PROBE_SAMPLING = `
uniform highp sampler2D rtProbes;
uniform vec3 rtProbeMin;

vec3 rtProbeAt( ivec3 cell ) {
  return texelFetch( rtProbes, rtAtlasTexel( rtProbeSlot( cell ) ), 0 ).rgb;
}

vec3 rtProbeTrilinear( vec3 point ) {
  vec3 shifted = point - 0.5;
  ivec3 base = ivec3( floor( shifted ) );
  vec3 f = shifted - vec3( base );
  vec3 bottom = mix(
    mix( rtProbeAt( base ), rtProbeAt( base + ivec3( 1, 0, 0 ) ), f.x ),
    mix( rtProbeAt( base + ivec3( 0, 0, 1 ) ), rtProbeAt( base + ivec3( 1, 0, 1 ) ), f.x ),
    f.z );
  vec3 top = mix(
    mix( rtProbeAt( base + ivec3( 0, 1, 0 ) ), rtProbeAt( base + ivec3( 1, 1, 0 ) ), f.x ),
    mix( rtProbeAt( base + ivec3( 0, 1, 1 ) ), rtProbeAt( base + ivec3( 1, 1, 1 ) ), f.x ),
    f.z );
  return mix( bottom, top, f.y );
}

vec3 rtIndirect( vec3 position, vec3 normal ) {
  vec3 point = position + normal * 0.5;
  vec2 local = point.xz - rtProbeMin.xz;
  vec2 room = min( local, float( RT_PROBES ) - local );
  float weight = clamp( ( min( room.x, room.y ) - RT_PROBE_MARGIN ) / RT_PROBE_FADE, 0.0, 1.0 );
  if ( weight <= 0.0 ) return rtAmbient;
  vec3 probe = rtProbeTrilinear( point );
  return mix( rtAmbient, probe, weight );
}
`;
