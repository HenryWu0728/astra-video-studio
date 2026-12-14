import { ThreeCanvas } from "@remotion/three";
import { useMemo } from "react";
import { random, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { AdditiveBlending } from "three";
import { screenVertex, filaments, motesVertex, motesFragment } from "./fields";

export const Origin = () => {
  const { width, height, fps } = useVideoConfig();
  const f = useCurrentFrame();
  const positions = useMemo(
    () =>
      Float32Array.from({ length: 42000 * 3 }, (_, i) => random("dust-" + i)),
    [],
  );
  const clock = { seconds: { value: f / fps }, resolution: { value: height } };
  return (
    <ThreeCanvas
      width={width}
      height={height}
      dpr={1}
      gl={{ antialias: false, alpha: false }}
      frameloop="demand"
      style={{
        opacity: interpolate(f, [146, 154], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
    >
      <mesh frustumCulled={false}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          uniforms={clock}
          vertexShader={screenVertex}
          fragmentShader={filaments}
          depthTest={false}
          depthWrite={false}
        />
      </mesh>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <shaderMaterial
          transparent
          blending={AdditiveBlending}
          depthWrite={false}
          depthTest={false}
          uniforms={clock}
          vertexShader={motesVertex}
          fragmentShader={motesFragment}
        />
      </points>
    </ThreeCanvas>
  );
};
