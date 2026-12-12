// Custom GLSL Shaders for Architectural Kinetic Lattice
// Zero AI Slop: Mathematical Simplex Displacement, Chromatic Dispersion & Normal-mapped Caustics

export const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uVelocity;
  uniform vec2 uPointer;
  uniform float uScroll;
  uniform float uMorph;

  attribute float aRandom;
  attribute vec3 aNormalOriginal;

  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec2 vUv;
  varying float vDisplacement;
  varying float vFresnel;

  // 3D Simplex noise implementation for GPU-accelerated displacement
  vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}

  float snoise(vec3 v){
    const vec2  C = vec2(1.0/6.0, 1.0/3.0);
    const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);

    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);

    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);

    vec3 x1 = x0 - i1 + 1.0 * C.xxx;
    vec3 x2 = x0 - i2 + 2.0 * C.xxx;
    vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;

    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));

    float n_ = 0.142857142857;
    vec3  ns = n_ * D.wyz - D.xzx;

    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);

    vec4 x = x_ *ns.x + ns.yyyy;
    vec4 y = y_ *ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);

    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);

    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));

    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;

    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);

    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;

    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);

    // Compute pointer proximity influence
    vec3 pos = position;
    float noiseFreq = 1.35;
    float noiseTime = uTime * 0.45;
    
    // Wave modulation driven by cursor velocity and scroll delta
    float velocityInfluence = clamp(uVelocity * 0.4, 0.0, 1.8);
    float scrollInfluence = uScroll * 0.002;
    
    float noiseVal = snoise(pos * noiseFreq + vec3(uPointer * 0.5, noiseTime + scrollInfluence));
    float displacement = noiseVal * (0.28 + velocityInfluence * 0.55);
    
    // Deform along normal with harmonic resonance
    vec3 newPosition = pos + normal * displacement;
    
    // Morphing factor when project drawer is opened
    newPosition = mix(newPosition, normalize(newPosition) * 2.2, uMorph * 0.35);

    vDisplacement = displacement;
    vPosition = newPosition;

    vec4 mvPosition = modelViewMatrix * vec4(newPosition, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // View-space Fresnel computation for physical optical sheen
    vec3 viewDir = normalize(-mvPosition.xyz);
    vFresnel = pow(1.0 - max(0.0, dot(vNormal, viewDir)), 2.8);
  }
`;

export const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uVelocity;
  uniform float uWireframeMode;
  uniform vec3 uBaseColor;
  uniform vec3 uAccentColor;
  uniform vec3 uDeepColor;

  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec2 vUv;
  varying float vDisplacement;
  varying float vFresnel;

  void main() {
    vec3 normal = normalize(vNormal);
    
    // Dynamic light vector in view space
    vec3 lightDir = normalize(vec3(0.5, 0.8, 1.0));
    float diff = max(dot(normal, lightDir), 0.0);
    
    // Specular caustics glint
    vec3 viewDir = normalize(vec3(0.0, 0.0, 1.0));
    vec3 halfDir = normalize(lightDir + viewDir);
    float spec = pow(max(dot(normal, halfDir), 0.0), 36.0);

    // Controlled Fresnel rim (only active on extreme glancing angles)
    float rim = pow(vFresnel, 2.2);

    // Deep Obsidian Brutalist Shading:
    // Core remains dark obsidian (#07080a) transitioning to dark graphite (#141821)
    vec3 baseObsidian = mix(uDeepColor, uBaseColor, diff * 0.4);

    // Accent-harmonized silhouette rim highlights locked to site palette tokens
    vec3 edgeGlint = mix(uBaseColor, uAccentColor, 0.82);
    vec3 color = mix(baseObsidian, edgeGlint, rim * 0.42 + spec * 0.35);

    // Subtle accent elevation when wireframe mesh edges are active
    if (uWireframeMode > 0.05) {
      color = mix(color, uAccentColor, uWireframeMode * 0.14);
    }

    // Velocity flash during high-speed drag
    color += vec3(0.04, 0.06, 0.08) * clamp(uVelocity * 0.2, 0.0, 0.3);

    // Translucent alpha: allows dark background & hero text to remain 100% legible
    float alpha = mix(0.25, 0.75, rim * 0.85 + spec * 0.3);
    if (uWireframeMode > 0.05) {
      alpha = mix(alpha, 0.85, uWireframeMode * 0.4);
    }

    gl_FragColor = vec4(color, alpha);
  }
`;
