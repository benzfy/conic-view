import React, { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, Text, Float, Grid } from '@react-three/drei';
import * as THREE from 'three';
import { ConicState, ConicTypeCN, CONE_HEIGHT, CONE_RADIUS } from '../types';

interface ConicSceneProps {
  conicState: ConicState;
}

const DoubleCone = () => {
  return (
    <group>
      {/* Top Cone (Upper Nappe) - Inverted V shape */}
      <mesh position={[0, CONE_HEIGHT / 2, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[CONE_RADIUS, CONE_HEIGHT, 64, 1, true]} />
        <meshPhysicalMaterial 
          color="#a5f3fc" 
          transparent 
          opacity={0.25} 
          side={THREE.DoubleSide} 
          roughness={0.1}
          clearcoat={1}
          depthWrite={false} 
        />
      </mesh>
      
      {/* Wireframe overlay */}
      <mesh position={[0, CONE_HEIGHT / 2, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[CONE_RADIUS * 0.99, CONE_HEIGHT, 16, 4, true]} />
        <meshBasicMaterial color="#0ea5e9" wireframe transparent opacity={0.1} />
      </mesh>

      {/* Bottom Cone (Lower Nappe) */}
      <mesh position={[0, -CONE_HEIGHT / 2, 0]} rotation={[0, 0, 0]}>
        <coneGeometry args={[CONE_RADIUS, CONE_HEIGHT, 64, 1, true]} />
        <meshPhysicalMaterial 
          color="#a5f3fc" 
          transparent 
          opacity={0.25} 
          side={THREE.DoubleSide} 
          roughness={0.1}
          clearcoat={1}
          depthWrite={false}
        />
      </mesh>

       {/* Wireframe overlay */}
       <mesh position={[0, -CONE_HEIGHT / 2, 0]} rotation={[0, 0, 0]}>
        <coneGeometry args={[CONE_RADIUS * 0.99, CONE_HEIGHT, 16, 4, true]} />
        <meshBasicMaterial color="#0ea5e9" wireframe transparent opacity={0.1} />
      </mesh>
    </group>
  );
};

const CuttingPlane = ({ angle, offset, horizontalOffset }: { angle: number; offset: number; horizontalOffset: number }) => {
  const planeRef = useRef<THREE.Mesh>(null);
  
  // Rotate around X axis
  const rotationX = (angle * Math.PI) / 180;

  // Position needs to handle both vertical (Y) and horizontal (Z) offsets
  // Note: The plane rotates around its local center. 
  return (
    <group position={[0, offset, horizontalOffset]} rotation={[rotationX, 0, 0]}>
        {/* The Plane Surface */}
        <mesh ref={planeRef}>
            <boxGeometry args={[14, 0.02, 14]} />
            <meshPhysicalMaterial 
                color="#f43f5e" 
                metalness={0.1}
                roughness={0.2}
                transparent 
                opacity={0.4} 
                side={THREE.DoubleSide}
                transmission={0.2}
            />
        </mesh>
        
        {/* Border */}
        <lineSegments>
            <edgesGeometry args={[new THREE.BoxGeometry(14, 0.02, 14)]} />
            <lineBasicMaterial color="#fda4af" linewidth={2} />
        </lineSegments>

        {/* Helper Grid */}
        <gridHelper args={[14, 28, 0xffffff, 0xffffff]} rotation={[0, 0, 0]} position={[0, 0.02, 0]}>
             <meshBasicMaterial attach="material" color="#fff" transparent opacity={0.15} />
        </gridHelper>
    </group>
  );
};

const Annotations = ({ typeName }: { typeName: string }) => {
  return (
    <Float speed={2} rotationIntensity={0.1} floatIntensity={0.5}>
      <Text
        position={[3.5, 2.5, 0]}
        fontSize={0.6}
        color="white"
        anchorX="left"
        anchorY="middle"
        outlineWidth={0.02}
        outlineColor="#000"
      >
        {typeName.split(' ')[0]}
      </Text>
      <Text
        position={[3.5, 2.0, 0]}
        fontSize={0.3}
        color="#94a3b8"
        anchorX="left"
        anchorY="middle"
      >
        {typeName.split(' ')[1]}
      </Text>
    </Float>
  );
};

export const ConicScene: React.FC<ConicSceneProps> = ({ conicState }) => {
  return (
    <div className="w-full h-full bg-slate-950 relative">
       <Canvas shadows dpr={[1, 2]} gl={{ antialias: true }}>
        <PerspectiveCamera makeDefault position={[14, 8, 14]} fov={30} />
        <OrbitControls 
          minDistance={5} 
          maxDistance={40}
          enableDamping
          dampingFactor={0.05}
          target={[0, 0, 0]} 
        />
        
        <Environment preset="night" />
        
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -5, -10]} intensity={0.5} color="#f43f5e" />
        
        {/* Axes Helper */}
        <group>
            <primitive object={new THREE.AxesHelper(2)} /> 
            {/* Y-Axis Line representing Cone Axis */}
            <mesh position={[0, 0, 0]}>
                <cylinderGeometry args={[0.02, 0.02, 12, 8]} />
                <meshBasicMaterial color="#475569" opacity={0.3} transparent />
            </mesh>
        </group>

        <group position={[0, 0, 0]}>
          <DoubleCone />
          <CuttingPlane 
            angle={conicState.angle} 
            offset={conicState.offset} 
            horizontalOffset={conicState.horizontalOffset} 
          />
          <Annotations typeName={ConicTypeCN[conicState.type]} />
        </group>
        
        <Grid 
            position={[0, -5, 0]} 
            args={[20, 20]} 
            cellSize={1} 
            cellThickness={0.5} 
            cellColor="#1e293b" 
            sectionSize={5}
            sectionThickness={1}
            sectionColor="#334155"
            fadeDistance={15}
        />

      </Canvas>
      
      <div className="absolute bottom-6 left-6 text-slate-500 text-xs pointer-events-none select-none">
        <p>使用鼠标左键旋转，右键平移，滚轮缩放</p>
      </div>
    </div>
  );
};