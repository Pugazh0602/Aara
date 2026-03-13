import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

export default function AaraDaughter() {
  return (
    <div className="w-80 h-full bg-black">
      <Canvas camera={{ position: [0, 1.5, 2] }}>
        {/* lights */}
        <ambientLight intensity={0.7} />
        <directionalLight position={[2, 2, 2]} />

        {/* placeholder body */}
        <mesh position={[0, 1, 0]}>
          <boxGeometry args={[0.8, 1.6, 0.5]} />
          <meshStandardMaterial color="pink" />
        </mesh>

        {/* head */}
        <mesh position={[0, 2, 0]}>
          <sphereGeometry args={[0.35, 32, 32]} />
          <meshStandardMaterial color="#ffd1dc" />
        </mesh>

        <OrbitControls enableZoom={false} />
      </Canvas>
    </div>
  );
}