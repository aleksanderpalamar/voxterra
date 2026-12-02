import { RAY_CONSTANTS, RAY_PROBE_ATLAS, RAY_VOXELS } from './rayShaderChunks.js';

export const PROBE_TUNING = Object.freeze({
  rays: 12,
  openRays: 1,
  steps: 24,
  sunSteps: 48,
  surfacePeriod: 0,
  openPeriod: 7,
  hysteresis: 0.96,
  sunScale: 0.9,
  fire: [7.0, 3.2, 1.0],
});

const PROBE_TRACING = `
#define RT_GI_RAYS ${PROBE_TUNING.rays}
#define RT_GI_OPEN_RAYS ${PROBE_TUNING.openRays}
#define RT_GI_STEPS ${PROBE_TUNING.steps}
#define RT_GI_SUN_STEPS ${PROBE_TUNING.sunSteps}
#define RT_SURFACE_PERIOD ${PROBE_TUNING.surfacePeriod}
#define RT_OPEN_PERIOD ${PROBE_TUNING.openPeriod}
#define RT_PI 3.141592653589793
#define RT_SUN_SCALE ${PROBE_TUNING.sunScale}
const vec3 RT_FIRE = vec3( ${PROBE_TUNING.fire.map((value) => value.toFixed(2)).join(', ')} );

layout( location = 0 ) out highp vec4 rtProbeColor;
uniform highp sampler2D rtHistory;
uniform ivec3 rtProbeCellMin;
uniform float rtFrame;
uniform float rtHysteresis;
uniform vec3 rtSkyZenith;
uniform vec3 rtSkyHorizon;

uint rtHash( uint value ) {
  value ^= value >> 16u;
  value *= 0x7feb352du;
  value ^= value >> 15u;
  value *= 0x846ca68bu;
  value ^= value >> 16u;
  return value;
}

float rtRandom( inout uint state ) {
  state = rtHash( state );
  return float( state ) / 4294967295.0;
}

vec3 rtSphereDirection( inout uint state ) {
  float height = rtRandom( state ) * 2.0 - 1.0;
  float angle = rtRandom( state ) * 2.0 * RT_PI;
  float radius = sqrt( max( 0.0, 1.0 - height * height ) );
  return vec3( radius * cos( angle ), height, radius * sin( angle ) );
}

bool rtInProbes( ivec3 cell ) {
  ivec3 local = cell - rtProbeCellMin;
  return all( greaterThanEqual( local, ivec3( 0 ) ) ) && all( lessThan( local, ivec3( RT_PROBES ) ) );
}

int rtTag( ivec3 cell ) {
  ivec2 tile = ( cell.xz >> 6 ) & 7;
  return tile.x + tile.y * 8 + 1;
}

vec4 rtCachedLight( ivec3 cell ) {
  if ( ! rtInProbes( cell ) ) return vec4( rtAmbient, rtSunVisibility( vec3( cell ) + 0.5, rtSunDirection, RT_GI_SUN_STEPS ) );
  vec4 probe = texelFetch( rtHistory, rtAtlasTexel( rtProbeSlot( cell ) ), 0 );
  return vec4( probe.rgb, fract( probe.a ) / RT_SUN_SCALE );
}

vec3 rtSky( vec3 direction ) {
  return mix( rtSkyHorizon, rtSkyZenith, clamp( direction.y, 0.0, 1.0 ) );
}

vec3 rtFaceNormal( int axis, ivec3 stepDir ) {
  if ( axis == 0 ) return vec3( - float( stepDir.x ), 0.0, 0.0 );
  if ( axis == 1 ) return vec3( 0.0, - float( stepDir.y ), 0.0 );
  return vec3( 0.0, 0.0, - float( stepDir.z ) );
}

vec3 rtSurface( vec4 voxel, ivec3 before, vec3 normal ) {
  float lambert = max( dot( normal, rtSunDirection ), 0.0 );
  vec4 cached = rtCachedLight( before );
  vec3 light = voxel.rgb * ( rtSunColor * ( lambert * cached.a / RT_PI ) + cached.rgb );
  if ( rtClassOf( voxel ) == RT_EMISSIVE ) light += RT_FIRE;
  return light;
}

vec3 rtTraceRadiance( vec3 origin, vec3 direction ) {
  RtWalker walker = rtStart( origin, direction );
  float throughput = 1.0;
  for ( int i = 0; i < RT_GI_STEPS; i ++ ) {
    ivec3 before = walker.cell;
    int axis = rtAdvance( walker );
    if ( walker.cell.y < 0 ) return vec3( 0.0 );
    if ( ! rtInside( walker.cell ) ) return rtSky( direction ) * throughput;
    vec4 voxel = rtFetch( walker.cell );
    int kind = rtClassOf( voxel );
    if ( kind == RT_WATER ) throughput *= RT_WATER_PASS;
    if ( kind == RT_EMPTY || kind == RT_WATER ) continue;
    return rtSurface( voxel, before, rtFaceNormal( axis, walker.stepDir ) ) * throughput;
  }
  return rtSky( direction ) * throughput;
}

ivec3 rtProbeCell( ivec3 slot ) {
  return rtProbeCellMin + ( ( slot - rtProbeCellMin ) & ( RT_PROBES - 1 ) );
}

uint rtSeed( ivec3 cell ) {
  uvec3 bits = uvec3( cell ) * uvec3( 73856093u, 19349663u, 83492791u );
  return rtHash( bits.x ^ bits.y ^ bits.z ^ rtHash( uint( rtFrame ) ) );
}

const ivec3 RT_NEIGHBORS[ 6 ] = ivec3[ 6 ]( ivec3( 1, 0, 0 ), ivec3( -1, 0, 0 ), ivec3( 0, 1, 0 ), ivec3( 0, -1, 0 ), ivec3( 0, 0, 1 ), ivec3( 0, 0, -1 ) );

bool rtTouchesSurface( ivec3 cell ) {
  for ( int i = 0; i < 6; i ++ ) {
    int kind = rtClassOf( rtFetch( cell + RT_NEIGHBORS[ i ] ) );
    if ( kind != RT_EMPTY && kind != RT_WATER ) return true;
  }
  return false;
}

bool rtRestsThisFrame( ivec3 cell, bool surface ) {
  int period = surface ? RT_SURFACE_PERIOD : RT_OPEN_PERIOD;
  return ( ( cell.x + cell.y + cell.z + int( rtFrame ) ) & period ) != 0;
}

vec3 rtGather( ivec3 cell, int rays ) {
  uint state = rtSeed( cell );
  vec3 sum = vec3( 0.0 );
  for ( int k = 0; k < rays; k ++ ) {
    vec3 direction = rtSphereDirection( state );
    vec3 jitter = vec3( rtRandom( state ), rtRandom( state ), rtRandom( state ) );
    sum += rtTraceRadiance( vec3( cell ) + 0.25 + jitter * 0.5, direction );
  }
  return sum / float( rays );
}

void main() {
  ivec2 texel = ivec2( gl_FragCoord.xy );
  ivec2 tile = texel / RT_PROBES;
  ivec3 slot = ivec3( texel.x % RT_PROBES, texel.y % RT_PROBES, tile.x + tile.y * RT_ATLAS_COLUMNS );
  ivec3 cell = rtProbeCell( slot );
  int tag = rtTag( cell );
  int kind = rtClassOf( rtFetch( cell ) );
  if ( kind == RT_OPAQUE || kind == RT_EMISSIVE ) {
    rtProbeColor = vec4( 0.0, 0.0, 0.0, float( tag ) );
    return;
  }
  vec4 history = texelFetch( rtHistory, texel, 0 );
  bool valid = int( floor( history.a ) ) == tag;
  bool surface = rtTouchesSurface( cell );
  if ( valid && rtRestsThisFrame( cell, surface ) ) {
    rtProbeColor = history;
    return;
  }
  float sunHere = surface ? rtSunVisibility( vec3( cell ) + 0.5, rtSunDirection, RT_GI_SUN_STEPS ) : 0.0;
  vec3 fresh = rtGather( cell, surface ? RT_GI_RAYS : RT_GI_OPEN_RAYS );
  rtProbeColor = vec4( valid ? mix( fresh, history.rgb, rtHysteresis ) : fresh, float( tag ) + sunHere * RT_SUN_SCALE );
}
`;

export const PROBE_VERTEX_SHADER = `
void main() {
  gl_Position = vec4( position.xy, 0.0, 1.0 );
}
`;

export const PROBE_FRAGMENT_SHADER = `${RAY_CONSTANTS}${RAY_VOXELS}${RAY_PROBE_ATLAS}${PROBE_TRACING}`;
