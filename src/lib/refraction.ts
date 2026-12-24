// Both the sculpture and the project frames split the same incoming ray into
// three samples. The caller supplies the surface normal and the image behind it.
export const refractionGLSL = `
uniform sampler2D uRefractionTexture;
uniform vec2 uRefractionUvScale;
uniform float uRefractionIor;
uniform float uRefractionAmount;
uniform float uRefractionDispersion;
uniform float uRefractionMix;

vec2 refractedUV(vec2 uv, vec3 incident, vec3 faceNormal, float ior) {
  vec2 bend = refract(incident, faceNormal, 1.0 / max(1.0, ior)).xy - incident.xy;
  return clamp(uv + bend * uRefractionAmount * uRefractionUvScale, 0.0, 1.0);
}

vec3 refractRGB(vec3 color, vec2 uv, vec3 incident, vec3 faceNormal) {
  vec4 r = texture2D(uRefractionTexture, refractedUV(uv, incident, faceNormal, uRefractionIor - uRefractionDispersion));
  vec4 g = texture2D(uRefractionTexture, refractedUV(uv, incident, faceNormal, uRefractionIor));
  vec4 b = texture2D(uRefractionTexture, refractedUV(uv, incident, faceNormal, uRefractionIor + uRefractionDispersion));
  float coverage = max(r.a, max(g.a, b.a));
  return mix(color, vec3(r.r, g.g, b.b), clamp(uRefractionMix * coverage, 0.0, 1.0));
}
`;
