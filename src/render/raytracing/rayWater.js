import { WATER_SURFACE_HEIGHT } from '../../world/fluids.js';
import { WATER_MOTION } from '../waterMotion.js';

const TURN = Math.PI * 2;
const float = (value) => (Number.isInteger(value) ? `${value}.0` : `${value}`);
const vec2 = ([x, y]) => `vec2( ${x.toFixed(4)}, ${y.toFixed(4)} )`;

function argument({ direction, wavelength, cycles }) {
  return `rtWaveArgument( p, ${vec2(direction)}, ${(TURN / wavelength).toFixed(4)}, ${float(cycles)} )`;
}

function heightTerm(wave) {
  return `${float(wave.amplitude)} * sin( ${argument(wave)} )`;
}

function slopeTerm(wave) {
  const steepness = (wave.amplitude * TURN) / wave.wavelength;
  return `${vec2(wave.direction)} * ( ${steepness.toFixed(4)} * cos( ${argument(wave)} ) )`;
}

const sum = (waves, term) => waves.map(term).join('\n    + ');
const [swellA, swellB] = WATER_MOTION.swells;
const [fadeStart, fadeEnd] = WATER_MOTION.rippleFade;

export const RAY_WATER = `
#define RT_WATER_SURFACE ${float(WATER_SURFACE_HEIGHT)}
uniform float rtWaterPhase;

float rtWaveArgument( vec2 p, vec2 direction, float frequency, float cycles ) {
  return dot( direction, p ) * frequency + cycles * rtWaterPhase;
}

float rtSwellHeight( vec2 p ) {
  return ${sum(WATER_MOTION.swells, heightTerm)};
}

vec2 rtSwellSlope( vec2 p ) {
  return ${sum(WATER_MOTION.swells, slopeTerm)};
}

vec2 rtRippleSlope( vec2 p ) {
  return ${sum(WATER_MOTION.ripples, slopeTerm)};
}

float rtWaterShimmer( vec2 p ) {
  return ${float(WATER_MOTION.shimmer)} * sin( ${argument(swellA)} ) * sin( ${argument(swellB)} );
}

vec3 rtWaveNormal( vec3 position ) {
  float calm = smoothstep( ${float(fadeStart)}, ${float(fadeEnd)}, length( position - cameraPosition ) );
  vec2 slope = rtSwellSlope( position.xz ) + rtRippleSlope( position.xz ) * ( 1.0 - calm );
  vec3 normal = normalize( vec3( - slope.x, 1.0, - slope.y ) );
  vec3 mirror = reflect( normalize( position - cameraPosition ), normal );
  return mirror.y > 0.02 ? normal : vec3( 0.0, 1.0, 0.0 );
}
`;

export const WATER_SWELL = `#include <begin_vertex>
vec3 rtWaveWorld = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
if ( abs( fract( rtWaveWorld.y ) - RT_WATER_SURFACE ) < 0.01 ) transformed.y += rtSwellHeight( rtWaveWorld.xz );`;

export const WATER_SHIMMER = `#include <map_fragment>
diffuseColor.rgb *= 1.0 + rtWaterShimmer( vRtWorldPosition.xz );`;
