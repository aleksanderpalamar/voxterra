import { MAX_REFLECTED_FIGURES } from '../../lighting/reflectedFigures.js';

export const RAY_FIGURES = `
#define RT_MAX_FIGURES ${MAX_REFLECTED_FIGURES}
#define RT_FIGURE_MISS 1e9
uniform int rtFigureCount;
uniform vec3 rtFigureMin[ RT_MAX_FIGURES ];
uniform vec3 rtFigureMax[ RT_MAX_FIGURES ];
uniform int rtFigureStart[ RT_MAX_FIGURES ];
uniform int rtFigureParts[ RT_MAX_FIGURES ];
uniform highp sampler2D rtFigureTable;

struct RtFigureHit {
  float t;
  vec3 albedo;
  vec3 normal;
  float glow;
};

vec2 rtSlab( vec3 origin, vec3 invDirection, vec3 low, vec3 high ) {
  vec3 near = min( ( low - origin ) * invDirection, ( high - origin ) * invDirection );
  vec3 far = max( ( low - origin ) * invDirection, ( high - origin ) * invDirection );
  return vec2( max( max( near.x, near.y ), near.z ), min( min( far.x, far.y ), far.z ) );
}

vec3 rtEntryNormal( vec3 origin, vec3 direction, vec3 invDirection, vec3 halfSize, float entry ) {
  vec3 near = min( ( - halfSize - origin ) * invDirection, ( halfSize - origin ) * invDirection );
  if ( near.x >= entry ) return vec3( - sign( direction.x ), 0.0, 0.0 );
  if ( near.y >= entry ) return vec3( 0.0, - sign( direction.y ), 0.0 );
  return vec3( 0.0, 0.0, - sign( direction.z ) );
}

void rtHitPart( int row, vec3 origin, vec3 direction, inout RtFigureHit hit ) {
  vec4 r0 = texelFetch( rtFigureTable, ivec2( 0, row ), 0 );
  vec4 r1 = texelFetch( rtFigureTable, ivec2( 1, row ), 0 );
  vec4 r2 = texelFetch( rtFigureTable, ivec2( 2, row ), 0 );
  vec3 halfSize = texelFetch( rtFigureTable, ivec2( 3, row ), 0 ).xyz;
  vec3 localOrigin = vec3( dot( r0.xyz, origin ) + r0.w, dot( r1.xyz, origin ) + r1.w, dot( r2.xyz, origin ) + r2.w );
  vec3 localDirection = rtSafeDirection( vec3( dot( r0.xyz, direction ), dot( r1.xyz, direction ), dot( r2.xyz, direction ) ) );
  vec3 invDirection = 1.0 / localDirection;
  vec2 span = rtSlab( localOrigin, invDirection, - halfSize, halfSize );
  if ( span.x > span.y || span.x <= 0.0 || span.x >= hit.t ) return;
  vec3 local = rtEntryNormal( localOrigin, localDirection, invDirection, halfSize, span.x );
  vec4 tint = texelFetch( rtFigureTable, ivec2( 4, row ), 0 );
  hit = RtFigureHit( span.x, tint.rgb, normalize( local.x * r0.xyz + local.y * r1.xyz + local.z * r2.xyz ), tint.a );
}

RtFigureHit rtTraceFigures( vec3 origin, vec3 direction ) {
  RtFigureHit hit = RtFigureHit( RT_FIGURE_MISS, vec3( 0.0 ), vec3( 0.0, 1.0, 0.0 ), 0.0 );
  vec3 invDirection = 1.0 / rtSafeDirection( direction );
  for ( int i = 0; i < RT_MAX_FIGURES; i ++ ) {
    if ( i >= rtFigureCount ) break;
    vec2 span = rtSlab( origin, invDirection, rtFigureMin[ i ], rtFigureMax[ i ] );
    if ( span.x > span.y || span.y <= 0.0 || span.x >= hit.t ) continue;
    for ( int p = 0; p < rtFigureParts[ i ]; p ++ ) rtHitPart( rtFigureStart[ i ] + p, origin, direction, hit );
  }
  return hit;
}
`;
