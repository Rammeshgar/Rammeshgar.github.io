function applyPapercutFinish(mesh) {
    if (/glass|lence|mouth_cavity/i.test(mesh.name)) return;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const isSkin = /new_head/i.test(mesh.name);
    const isBody = /^body$/i.test(mesh.name);
    const isHair = /^hair/i.test(mesh.name);
    const paperStrength = isSkin ? 0.19 : isBody ? 0.23 : 0.17;
    const paletteTreatment = isSkin
        ? `diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.16, 0.82, 0.66), 0.48);
           diffuseColor.rgb += vec3(0.018, 0.006, 0.0);`
        : isBody
            ? `float ivoryMask = smoothstep(0.52, 0.88, paperLuma);
               vec3 midnightCloth = diffuseColor.rgb * vec3(0.72, 0.91, 1.08);
               vec3 warmIvory = diffuseColor.rgb * vec3(1.16, 0.82, 0.66);
               diffuseColor.rgb = mix(midnightCloth, warmIvory, ivoryMask * 0.82);`
            : isHair
                ? `diffuseColor.rgb *= vec3(0.68, 0.80, 1.0);`
                : "";

    for (const material of materials) {
        if (!material?.isMeshStandardMaterial) continue;
        const matteRoughness = isHair ? 0.98 : isSkin ? 0.90 : isBody ? 0.92 : 0.88;
        material.roughness = Math.max(material.roughness ?? 0, matteRoughness);
        material.metalness = Math.min(material.metalness ?? 0, 0.02);
        material.envMapIntensity = Math.min(material.envMapIntensity ?? 1, isHair ? 0.18 : isSkin ? 0.30 : 0.42);
        material.flatShading = true;
        material.onBeforeCompile = (shader) => {
            shader.vertexShader = shader.vertexShader
                .replace("#include <common>", "#include <common>\nvarying vec3 vPaperPosition;")
                .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPaperPosition = position;");
            shader.fragmentShader = shader.fragmentShader
                .replace("#include <common>", `#include <common>
                    varying vec3 vPaperPosition;
                    float paperHash(vec3 p) {
                        p = fract(p * 0.3183099 + vec3(0.17, 0.31, 0.53));
                        p *= 17.0;
                        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
                    }
                    float paperNoise(vec3 p) {
                        vec3 i = floor(p);
                        vec3 f = fract(p);
                        f = f * f * (3.0 - 2.0 * f);
                        return mix(
                            mix(mix(paperHash(i), paperHash(i + vec3(1,0,0)), f.x),
                                mix(paperHash(i + vec3(0,1,0)), paperHash(i + vec3(1,1,0)), f.x), f.y),
                            mix(mix(paperHash(i + vec3(0,0,1)), paperHash(i + vec3(1,0,1)), f.x),
                                mix(paperHash(i + vec3(0,1,1)), paperHash(i + vec3(1,1,1)), f.x), f.y), f.z);
                    }`)
                .replace("#include <color_fragment>", `#include <color_fragment>
                    float paperBroad = paperNoise(vPaperPosition * 18.0);
                    float paperFiber = paperNoise(vPaperPosition * 115.0);
                    float paperGrain = mix(paperBroad, paperFiber, 0.42);
                    float paperValue = mix(0.88, 1.08, paperGrain);
                    float paperLuma = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
                    diffuseColor.rgb = mix(vec3(paperLuma), diffuseColor.rgb, 1.12);
                    diffuseColor.rgb *= mix(1.0, paperValue, ${paperStrength.toFixed(3)});
                    diffuseColor.rgb *= vec3(1.018, 1.0, 0.965);
                    ${paletteTreatment}`);
        };
        material.customProgramCacheKey = () => `papercut-v2-${paperStrength}`;
        material.needsUpdate = true;
    }
}
export {applyPapercutFinish}
