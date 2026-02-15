
import React, { Suspense, useRef, useCallback } from 'react'
import { Canvas, useThree, useFrame } from '@react-three/fiber'
import { OrbitControls, Environment, ContactShadows, Text, PivotControls, MeshReflectorMaterial, Sparkles, Stars, Cloud, PerspectiveCamera } from '@react-three/drei'
import { PhoneMockup, LaptopMockup, DesktopMockup, TabletMockup, WatchMockup, BillboardMockup, SignageMockup, BrowserMockup } from './mockups/Models'
import * as THREE from 'three'

interface TextLayer {
    id: string
    text: string
    font: string
    fontSize: number
    color: string
    position: [number, number, number]
    letterSpacing?: number
    lineHeight?: number
    textAlign?: 'left' | 'center' | 'right'
    opacity?: number
    maxWidth?: number
}

interface SceneProps {
    deviceType: 'phone' | 'laptop' | 'desktop' | 'tablet' | 'watch' | 'billboard' | 'signage' | 'browser' | 'custom'
    mockupColor: string
    backgroundColor: string
    isMoving: boolean
    rotation: [number, number, number]
    zoom: number
    animationType: string
    mediaUrl?: string
    mediaType?: 'image' | 'video'
    isClay?: boolean
    logoUrl?: string
    textLayers: TextLayer[]
    activeTextId: string | null
    onUpdateTextLayer: (id: string, updates: Partial<TextLayer>) => void
    deviceId?: string
    // Pro Features
    environmentPreset?: string
    showReflections?: boolean
    atmosphericEffect?: string
    showBloom?: boolean
    backgroundType?: string
}

const CameraController: React.FC<{ zoom: number }> = ({ zoom }) => {
    const { camera } = useThree()

    useFrame(() => {
        // Smooth transition for FOV/Zoom using frame-based lerping
        camera.position.z = THREE.MathUtils.lerp(camera.position.z, zoom, 0.1)
        camera.updateProjectionMatrix()
    })

    return null
}

const DraggableTextLayer = ({
    layer,
    isActive,
    onUpdate,
    onActivate
}: {
    layer: TextLayer
    isActive: boolean
    onUpdate: (id: string, updates: Partial<TextLayer>) => void
    onActivate: (id: string) => void
}) => {
    const dragGroup = useRef<THREE.Group>(null)

    const handleDragEnd = useCallback(() => {
        if (!dragGroup.current) return

        // Get final world position
        const worldPos = new THREE.Vector3()
        dragGroup.current.getWorldPosition(worldPos)

        onUpdate(layer.id, {
            position: [worldPos.x, worldPos.y, worldPos.z]
        })
    }, [layer.id, onUpdate])

    const textContent = (
        <group ref={dragGroup}>
            <Text
                fontSize={layer.fontSize}
                color={layer.color}
                font={layer.font}
                anchorX="center"
                anchorY="middle"
                letterSpacing={layer.letterSpacing ?? 0}
                lineHeight={layer.lineHeight ?? 1}
                textAlign={layer.textAlign ?? 'center'}
                fillOpacity={layer.opacity ?? 1}
                maxWidth={layer.maxWidth ?? 3}
                depthOffset={-1}
                onPointerDown={(e) => {
                    e.stopPropagation()
                    onActivate(layer.id)
                }}
            >
                {layer.text}
            </Text>
        </group>
    )

    return (
        <group position={layer.position}>
            {isActive ? (
                <PivotControls
                    key={layer.id + JSON.stringify(layer.position)}
                    depthTest={false}
                    anchor={[0, 0, 0]}
                    scale={0.8}
                    onDragEnd={handleDragEnd}
                >
                    {textContent}
                </PivotControls>
            ) : (
                textContent
            )}
        </group>
    )
}

const SceneContent: React.FC<SceneProps & { sceneGroup: React.RefObject<THREE.Group | null> }> = ({
    deviceType,
    mockupColor,
    isMoving,
    rotation,
    animationType,
    mediaUrl,
    mediaType,
    isClay,
    logoUrl,
    textLayers,
    activeTextId,
    onUpdateTextLayer,
    sceneGroup,
    deviceId,
    // Pro Features Destructured
    environmentPreset = 'city',
    showReflections = false,
    atmosphericEffect = 'none',
    showBloom = false
}) => {
    useFrame(() => {
        if (!sceneGroup.current || !isMoving || animationType !== 'spin') return
        sceneGroup.current.rotation.y += 0.015
    })

    return (
        <Suspense fallback={null}>
            <group ref={sceneGroup} rotation={rotation}>

                {/* Device Mockups */}
                {deviceType === 'phone' && (
                    <PhoneMockup
                        id={deviceId}
                        color={mockupColor}
                        isMoving={isMoving && animationType !== 'spin'}
                        animationType={animationType}
                        mediaUrl={mediaUrl}
                        mediaType={mediaType}
                        isClay={isClay}
                        logoUrl={logoUrl}
                    />
                )}
                {deviceType === 'laptop' && (
                    <LaptopMockup
                        id={deviceId}
                        color={mockupColor}
                        isMoving={isMoving && animationType !== 'spin'}
                        animationType={animationType}
                        mediaUrl={mediaUrl}
                        mediaType={mediaType}
                        isClay={isClay}
                        logoUrl={logoUrl}
                    />
                )}

                {deviceType === 'desktop' && (
                    <DesktopMockup
                        id={deviceId}
                        color={mockupColor}
                        isMoving={isMoving && animationType !== 'spin'}
                        animationType={animationType}
                        mediaUrl={mediaUrl}
                        mediaType={mediaType}
                        isClay={isClay}
                        logoUrl={logoUrl}
                    />
                )}
                {deviceType === 'tablet' && (
                    <TabletMockup
                        id={deviceId}
                        color={mockupColor}
                        isMoving={isMoving && animationType !== 'spin'}
                        animationType={animationType}
                        mediaUrl={mediaUrl}
                        mediaType={mediaType}
                        isClay={isClay}
                        logoUrl={logoUrl}
                    />
                )}
                {deviceType === 'watch' && (
                    <WatchMockup
                        id={deviceId}
                        color={mockupColor}
                        isMoving={isMoving && animationType !== 'spin'}
                        animationType={animationType}
                        mediaUrl={mediaUrl}
                        mediaType={mediaType}
                        isClay={isClay}
                        logoUrl={logoUrl}
                    />
                )}
                {deviceType === 'billboard' && (
                    <BillboardMockup
                        id={deviceId}
                        color={mockupColor}
                        isMoving={isMoving && animationType !== 'spin'}
                        animationType={animationType}
                        mediaUrl={mediaUrl}
                        mediaType={mediaType}
                        isClay={isClay}
                        logoUrl={logoUrl}
                    />
                )}
                {deviceType === 'signage' && (
                    <SignageMockup
                        id={deviceId}
                        color={mockupColor}
                        isMoving={isMoving && animationType !== 'spin'}
                        animationType={animationType}
                        mediaUrl={mediaUrl}
                        mediaType={mediaType}
                        isClay={isClay}
                        logoUrl={logoUrl}
                    />
                )}
                {deviceType === 'browser' && (
                    <BrowserMockup
                        id={deviceId}
                        color={mockupColor}
                        isMoving={isMoving && animationType !== 'spin'}
                        animationType={animationType}
                        mediaUrl={mediaUrl}
                        mediaType={mediaType}
                        isClay={isClay}
                        logoUrl={logoUrl}
                    />
                )}

                {/* Text Layers with Interactive Positioning */}
                {textLayers.map((layer) => (
                    <DraggableTextLayer
                        key={layer.id}
                        layer={layer}
                        isActive={layer.id === activeTextId}
                        onUpdate={onUpdateTextLayer}
                        onActivate={(id) => onUpdateTextLayer(id, {})}
                    />
                ))}
            </group>

            {showReflections ? (
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
                    <planeGeometry args={[50, 50]} />
                    <MeshReflectorMaterial
                        blur={[300, 100]}
                        resolution={2048}
                        mixBlur={1}
                        mixStrength={40}
                        roughness={1}
                        depthScale={1.2}
                        minDepthThreshold={0.4}
                        maxDepthThreshold={1.4}
                        color="#101010"
                        metalness={0.5}
                    />
                </mesh>
            ) : (
                <ContactShadows
                    position={[0, -2, 0]}
                    opacity={0.5}
                    scale={20}
                    blur={2.5}
                    far={4.5}
                />
            )}

            {/* --- ATMOSPHERIC MICRO-ANIMATIONS (20 VARIANTS) --- */}

            {atmosphericEffect === 'dust-simple' && <Sparkles count={150} scale={12} size={3} speed={0.4} opacity={0.6} color="#ffffff" />}
            {atmosphericEffect === 'dust-gold' && <Sparkles count={100} scale={10} size={5} speed={0.2} opacity={0.8} color="#FFD700" noise={0.5} />}
            {atmosphericEffect === 'fireflies' && <Sparkles count={60} scale={10} size={6} speed={2} opacity={1} color="#eab308" noise={1} />}
            {atmosphericEffect === 'stars-static' && <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={0.5} />}
            {atmosphericEffect === 'stars-twinkle' && <Sparkles count={800} scale={20} size={2} speed={0.8} opacity={0.8} color="#ffffff" noise={0.2} />}

            {atmosphericEffect === 'snow' && <Sparkles count={400} scale={[15, 15, 15]} size={4} speed={0.9} opacity={0.8} color="#ffffff" noise={0.1} />}
            {atmosphericEffect === 'rain-blue' && <Sparkles count={500} scale={[10, 10, 10]} size={2} speed={3} opacity={0.4} color="#60a5fa" noise={0} />}
            {atmosphericEffect === 'drizzle' && <Sparkles count={200} scale={[10, 10, 10]} size={1} speed={1.5} opacity={0.3} color="#93c5fd" noise={0} />}

            {atmosphericEffect === 'embers' && <Sparkles count={150} scale={8} size={6} speed={1.5} opacity={0.8} color="#f97316" noise={0.8} />}
            {atmosphericEffect === 'ash' && <Sparkles count={200} scale={10} size={3} speed={0.5} opacity={0.6} color="#9ca3af" noise={0.5} />}

            {atmosphericEffect === 'bubbles' && <Sparkles count={50} scale={8} size={15} speed={0.6} opacity={0.3} color="#22d3ee" noise={0.3} />}
            {atmosphericEffect === 'pollen' && <Sparkles count={300} scale={12} size={2} speed={0.4} opacity={0.5} color="#facc15" noise={0.6} />}
            {atmosphericEffect === 'confetti' && <Sparkles count={150} scale={10} size={8} speed={1.2} opacity={1} color="#ec4899" noise={1} />}

            {atmosphericEffect === 'magic-purple' && <Sparkles count={120} scale={10} size={6} speed={0.8} opacity={0.7} color="#a855f7" noise={0.5} />}
            {atmosphericEffect === 'magic-cyan' && <Sparkles count={120} scale={10} size={6} speed={0.8} opacity={0.7} color="#06b6d4" noise={0.5} />}
            {atmosphericEffect === 'digital-green' && <Sparkles count={300} scale={10} size={2} speed={2} opacity={0.9} color="#22c55e" noise={0} />}

            {atmosphericEffect === 'fog-white' && <Cloud opacity={0.3} speed={0.2} width={10} depth={1.5} segments={20} color="#ffffff" position={[0, -2, -5]} />}
            {atmosphericEffect === 'fog-red' && <Cloud opacity={0.3} speed={0.2} width={10} depth={1.5} segments={20} color="#ef4444" position={[0, -2, -5]} />}
            {atmosphericEffect === 'fog-gold' && <Cloud opacity={0.3} speed={0.2} width={10} depth={1.5} segments={20} color="#fbbf24" position={[0, -2, -5]} />}

            {atmosphericEffect === 'grid-moving' && (
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.01, 0]}>
                    <planeGeometry args={[50, 50]} />
                    <meshBasicMaterial color={mockupColor === '#ffffff' ? '#000000' : '#ffffff'} opacity={0.1} transparent wireframe />
                </mesh>
            )}

            {showBloom && (
                <mesh position={[0, 0, -5]}>
                    <sphereGeometry args={[10, 32, 32]} />
                    <meshBasicMaterial color={mockupColor} transparent opacity={0.1} />
                </mesh>
            )}

            <Environment preset={environmentPreset as any} />
        </Suspense >
    )
}

const Scene: React.FC<SceneProps> = (props) => {
    const sceneGroup = React.useRef<THREE.Group>(null)

    return (
        <div style={{ width: '100%', height: '100%', backgroundColor: props.backgroundColor }}>
            <Canvas shadows camera={{ position: [0, 0, 8], fov: 35 }} dpr={[1, 2]} gl={{ antialias: true, preserveDrawingBuffer: true }}>
                <color attach="background" args={[props.backgroundColor]} />
                <ambientLight intensity={0.4} />
                <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />

                <SceneContent {...props} sceneGroup={sceneGroup} />

                <OrbitControls
                    makeDefault
                    minPolarAngle={0}
                    maxPolarAngle={Math.PI / 1.75}
                    enableZoom={true}
                    enablePan={true}
                />
                <CameraController zoom={props.zoom} />
            </Canvas>
        </div>
    )
}

export default Scene
