
import React, { useRef, useMemo, Suspense, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox, useTexture, useVideoTexture } from '@react-three/drei'
import * as THREE from 'three'

interface MockupProps {
    id?: string
    color?: string
    mediaUrl?: string
    mediaType?: 'image' | 'video'
    isMoving?: boolean
    animationType?: string
    isClay?: boolean
    logoUrl?: string
}

const roundedRect = (w: number, h: number, r: number) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    return s;
}

const PhoneContent: React.FC<MockupProps> = ({
    id = 'iphone-15-pro',
    color = '#1a1a1a',
    mediaUrl,
    mediaType = 'image',
    isMoving = false,
    animationType = 'none',
    isClay = false,
    logoUrl
}) => {
    const group = useRef<THREE.Group>(null)

    // Device Generation Logic
    const config = useMemo(() => {
        const lowerId = id.toLowerCase();

        // Features
        const isDynamicIsland = lowerId.includes('14-pro') ||
            lowerId.includes('15') ||
            lowerId.includes('16') ||
            lowerId.includes('17');

        const isFlat = !lowerId.includes('iphone-x') && !lowerId.includes('11');

        const hasActionBtn = lowerId.includes('15-pro') ||
            lowerId.includes('16') ||
            lowerId.includes('17');

        // Sizing presets (Hero aspect ratios)
        const isMaxOrPlus = lowerId.includes('max') || lowerId.includes('plus') || lowerId.includes('ultra');
        const isMini = lowerId.includes('mini');

        let size: [number, number, number] = [2.1, 4.6, 0.16]; // Regular (Taller)
        if (isMaxOrPlus) size = [2.5, 5.2, 0.16];
        if (isMini) size = [1.9, 4.2, 0.14];

        const screenAspectRatio = size[0] / size[1];

        // Aesthetics (Extreme rounding for the "liquid" premium look)
        let cornerRadius = 0.52;
        if (lowerId.includes('iphone-x') || lowerId.includes('11')) cornerRadius = 0.55;

        const bevel = isFlat ? 0.05 : 0.15;

        return { isDynamicIsland, isFlat, hasActionBtn, screenAspectRatio, cornerRadius, bevel, size, isMaxOrPlus, isMini };
    }, [id]);

    const imageTexture = mediaType === 'image' && mediaUrl ? useTexture(mediaUrl) : null
    const videoTexture = mediaType === 'video' && mediaUrl ? useVideoTexture(mediaUrl) : null
    const texture = (mediaType === 'video' ? videoTexture : imageTexture) as THREE.Texture | null
    const logoTexture = logoUrl ? useTexture(logoUrl) : null

    useEffect(() => {
        if (texture) {
            texture.colorSpace = THREE.SRGBColorSpace
            texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping
            texture.matrixAutoUpdate = false

            const updateTextureMatrix = () => {
                if (!texture.image) return
                const img = texture.image as HTMLImageElement | HTMLVideoElement
                const textureAspect = img.width / img.height
                const screenAspect = config.screenAspectRatio

                if (textureAspect > screenAspect) {
                    const repeatX = screenAspect / textureAspect
                    texture.matrix.setUvTransform(0, 0, repeatX, 1, 0, 0.5, 0.5)
                    texture.offset.x = (1 - repeatX) / 2
                } else {
                    const repeatY = textureAspect / screenAspect
                    texture.matrix.setUvTransform(0, 0, 1, repeatY, 0, 0.5, 0.5)
                    texture.offset.y = (1 - repeatY) / 2
                }
            }
            if (mediaType === 'video') {
                const video = texture.image as HTMLVideoElement
                if (video.readyState >= 2) updateTextureMatrix()
                else video.addEventListener('loadeddata', updateTextureMatrix, { once: true })
            } else { updateTextureMatrix() }
        }
    }, [texture, mediaType, config.screenAspectRatio])

    useFrame((state) => {
        if (!group.current) return
        const t = state.clock.elapsedTime
        if (isMoving) {
            const slowT = t * 0.4
            switch (animationType) {
                case 'float':
                    group.current.position.y = Math.sin(slowT * 2) * 0.15
                    group.current.rotation.z = Math.sin(slowT) * 0.05
                    group.current.rotation.x = Math.cos(slowT * 0.5) * 0.08
                    break
                case 'spin':
                    group.current.rotation.y += 0.005 + (Math.sin(slowT) + 1) * 0.015
                    break
                case 'tilt':
                    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, Math.sin(t * 0.8) * 0.25, 0.05)
                    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, Math.cos(t * 1.2) * 0.3, 0.05)
                    break
                case 'bounce':
                    const bounce = Math.abs(Math.sin(t * 2.5)) * Math.exp(-0.05 * (t % 5))
                    group.current.position.y = bounce * 0.4
                    break
                case 'pulse':
                    const s = 1 + Math.sin(t * 1.5) * 0.035
                    group.current.scale.set(s, s, s)
                    break
                default:
                    group.current.rotation.y = Math.sin(slowT) * 0.2
            }
        }
    })

    const phoneSize = config.size;
    // Micro bezels: 0.02 (Real world 1.5mm look)
    const bezel = 0.025;
    const screenWidth = phoneSize[0] - bezel * 2;
    const screenHeight = phoneSize[1] - bezel * 2;
    const screenRadius = config.cornerRadius - bezel;

    return (
        <group ref={group}>
            {/* Main Chassis */}
            <RoundedBox args={phoneSize as [number, number, number]} radius={config.cornerRadius} smoothness={16}>
                <meshStandardMaterial
                    color={isClay ? '#ffffff' : color}
                    metalness={isClay ? 0 : (config.isFlat ? 0.95 : 0.8)}
                    roughness={isClay ? 0.8 : (config.isFlat ? 0.05 : 0.1)}
                />
            </RoundedBox>

            {/* Screen with Rounded Corners matching the frame */}
            <mesh position={[0, 0, phoneSize[2] / 2 + 0.005]}>
                <shapeGeometry args={[roundedRect(screenWidth, screenHeight, screenRadius)]} />
                <meshStandardMaterial
                    map={texture || null}
                    color={texture ? '#fff' : '#000'}
                    emissive="#ffffff"
                    emissiveIntensity={texture ? 0.35 : 0.05}
                    toneMapped={false}
                />
            </mesh>

            {/* Notch / Dynamic Island (Now floating slightly above for depth) */}
            {config.isDynamicIsland ? (
                // Dynamic Island
                <mesh position={[0, phoneSize[1] * 0.38, phoneSize[2] / 2 + 0.012]} rotation={[0, 0, Math.PI / 2]}>
                    <capsuleGeometry args={[0.07, 0.25, 12, 24]} />
                    <meshStandardMaterial color="#000" metalness={0.8} roughness={0.2} />
                </mesh>
            ) : (
                // Classic Notch
                <mesh position={[0, phoneSize[1] * 0.445, phoneSize[2] / 2 + 0.012]}>
                    <shapeGeometry args={[roundedRect(screenWidth * 0.45, 0.12, 0.04)]} />
                    <meshStandardMaterial color="#000" metalness={0.8} roughness={0.2} />
                </mesh>
            )}

            {/* Buttons (Side - Unified look) */}
            <group position={[phoneSize[0] / 2 - 0.01, phoneSize[1] * 0.15, 0]}>
                <RoundedBox args={[0.04, 0.6, 0.06]} radius={0.02}>
                    <meshStandardMaterial color={color} metalness={1} roughness={0.1} />
                </RoundedBox>
            </group>

            {/* Action/Mute Button */}
            <group position={[-phoneSize[0] / 2 + 0.01, phoneSize[1] * 0.25, 0]}>
                <RoundedBox args={[0.04, 0.15, 0.06]} radius={0.01}>
                    <meshStandardMaterial color={color} metalness={1} roughness={0.1} />
                </RoundedBox>
            </group>

            {/* Content for Logo */}
            {logoTexture && (
                <mesh position={[0, 0, -phoneSize[2] / 2 - 0.005]} rotation={[0, Math.PI, 0]}>
                    <planeGeometry args={[0.5, 0.5]} />
                    <meshStandardMaterial map={logoTexture} transparent alphaTest={0.5} />
                </mesh>
            )}
        </group>
    )
}

export const PhoneMockup: React.FC<MockupProps> = (props) => (
    <Suspense fallback={null}>
        <PhoneContent {...props} />
    </Suspense>
)

const LaptopContent: React.FC<MockupProps> = ({
    color = '#2e2e2e',
    mediaUrl,
    mediaType = 'image',
    isMoving = false,
    animationType = 'none',
    isClay = false,
    logoUrl
}) => {
    const group = useRef<THREE.Group>(null)

    const imageTexture = mediaType === 'image' && mediaUrl ? useTexture(mediaUrl) : null
    const videoTexture = mediaType === 'video' && mediaUrl ? useVideoTexture(mediaUrl) : null
    const texture = (mediaType === 'video' ? videoTexture : imageTexture) as THREE.Texture | null
    const logoTexture = logoUrl ? useTexture(logoUrl) : null

    useEffect(() => {
        if (texture) {
            texture.colorSpace = THREE.SRGBColorSpace
            texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping
            texture.matrixAutoUpdate = false

            const updateTextureMatrix = () => {
                if (!texture.image) return

                const img = texture.image as HTMLImageElement | HTMLVideoElement
                const textureAspect = img.width / img.height
                const screenAspect = 4.8 / 3

                if (textureAspect > screenAspect) {
                    const repeatX = screenAspect / textureAspect
                    texture.matrix.setUvTransform(0, 0, repeatX, 1, 0, 0.5, 0.5)
                    texture.offset.x = (1 - repeatX) / 2
                } else {
                    const repeatY = textureAspect / screenAspect
                    texture.matrix.setUvTransform(0, 0, 1, repeatY, 0, 0.5, 0.5)
                    texture.offset.y = (1 - repeatY) / 2
                }
            }

            if (mediaType === 'video') {
                const video = texture.image as HTMLVideoElement
                if (video.readyState >= 2) updateTextureMatrix()
                else video.addEventListener('loadeddata', updateTextureMatrix, { once: true })
            } else {
                updateTextureMatrix()
            }
        }
    }, [texture, mediaType])

    useFrame((state) => {
        if (!group.current) return
        const t = state.clock.elapsedTime

        if (isMoving) {
            const slowT = t * 0.3
            switch (animationType) {
                case 'float':
                    group.current.position.y = -0.5 + Math.sin(slowT * 2.5) * 0.12
                    group.current.rotation.z = Math.sin(slowT) * 0.02
                    break
                case 'spin':
                    group.current.rotation.y += 0.004
                    break
                case 'tilt':
                    group.current.rotation.z = Math.sin(t * 0.6) * 0.04
                    group.current.rotation.x = Math.cos(t * 0.4) * 0.03
                    break
                case 'bounce':
                    group.current.position.y = -0.5 + Math.abs(Math.sin(t * 1.8)) * 0.18
                    break
                case 'pulse':
                    const s = 1 + Math.sin(t * 1.4) * 0.025
                    group.current.scale.set(s, s, s)
                    break
                default:
                    group.current.rotation.y = Math.cos(slowT) * 0.15
            }
        }
    })

    return (
        <group ref={group} position={[0, -0.5, 0]}>
            <RoundedBox args={[5, 0.15, 3.5]} radius={0.05} position={[0, 0, 0]}>
                <meshStandardMaterial
                    color={isClay ? '#ffffff' : color}
                    metalness={isClay ? 0 : 0.95}
                    roughness={isClay ? 0.8 : 0.05}
                />
            </RoundedBox>
            {logoTexture && (
                <mesh position={[0, 0.1, 1.2]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[0.8, 0.8]} />
                    <meshStandardMaterial map={logoTexture} transparent alphaTest={0.5} />
                </mesh>
            )}
            <mesh position={[0, 0.08, 1]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[1.6, 0.9]} />
                <meshStandardMaterial color="#000" opacity={0.4} transparent />
            </mesh>
            <group position={[0, 0.075, -1.7]} rotation={[-0.15, 0, 0]}>
                <RoundedBox args={[5, 3.2, 0.1]} radius={0.05} position={[0, 1.6, 0]}>
                    <meshStandardMaterial
                        color={isClay ? '#ffffff' : color}
                        metalness={isClay ? 0 : 0.95}
                        roughness={isClay ? 0.8 : 0.05}
                    />
                </RoundedBox>
                <RoundedBox args={[4.8, 3, 0.01]} radius={0.05} position={[0, 1.6, 0.049]}>
                    <meshStandardMaterial
                        emissive="#ffffff"
                        emissiveIntensity={mediaUrl ? 0 : 1}
                        transparent
                        opacity={mediaUrl ? 0 : 1}
                    />
                </RoundedBox>
                {mediaUrl && (
                    <mesh position={[0, 1.6, 0.05]}>
                        <planeGeometry args={[4.8, 3]} />
                        {mediaType === 'video' && videoTexture ? (
                            <meshBasicMaterial map={videoTexture} />
                        ) : (
                            <meshBasicMaterial map={texture || undefined} color={!texture ? "#ffffff" : undefined} />
                        )}
                    </mesh>
                )}
            </group>
        </group>
    )
}

export const LaptopMockup: React.FC<MockupProps> = (props) => (
    <Suspense fallback={null}>
        <LaptopContent {...props} />
    </Suspense>
)

// ── Code-Driven AI Mockup ─────────────────────────────────────────────────
// AI generates ALL 3D geometry + materials + colors in pure Three.js code.
// NO image textures are used — the AI recreates every detail (cameras, logos,
// colors, buttons, ports) in 3D with exact accuracy from the reference images.
// Front screen is white by default; users can upload their own media onto it.

interface CodeDrivenMockupProps extends MockupProps {
    code: string
}

// Applies user's image to the 'screen' mesh (only when user uploads their own content)
const ScreenImageMapper: React.FC<{ deviceGroup: THREE.Group; url: string }> = ({ deviceGroup, url }) => {
    const texture = useTexture(url)
    useEffect(() => {
        texture.colorSpace = THREE.SRGBColorSpace
        const screen = deviceGroup.getObjectByName('screen')
        if (screen instanceof THREE.Mesh) {
            const mat = screen.material as THREE.MeshStandardMaterial
            mat.map = texture
            mat.color.set('#ffffff')
            mat.emissive = new THREE.Color('#ffffff')
            mat.emissiveMap = texture
            mat.emissiveIntensity = 0.4
            mat.toneMapped = false
            mat.needsUpdate = true
        }
    }, [texture, deviceGroup])
    return null
}

// Applies user's video to the 'screen' mesh
const ScreenVideoMapper: React.FC<{ deviceGroup: THREE.Group; url: string }> = ({ deviceGroup, url }) => {
    const texture = useVideoTexture(url)
    useEffect(() => {
        const screen = deviceGroup.getObjectByName('screen')
        if (screen instanceof THREE.Mesh) {
            const mat = screen.material as THREE.MeshStandardMaterial
            mat.map = texture
            mat.color.set('#ffffff')
            mat.emissive = new THREE.Color('#ffffff')
            mat.emissiveMap = texture
            mat.emissiveIntensity = 0.3
            mat.toneMapped = false
            mat.needsUpdate = true
        }
    }, [texture, deviceGroup])
    return null
}

const CodeDrivenContent: React.FC<CodeDrivenMockupProps> = ({
    code,
    color = '#1a1a1a',
    mediaUrl,
    mediaType = 'image',
    isMoving = false,
    animationType = 'none',
    isClay = false,
}) => {
    const groupRef = useRef<THREE.Group>(null)

    // Execute the AI-generated Three.js code to build the COMPLETE 3D device
    // All details (cameras, logos, colors, buttons) are in the code itself
    const deviceGroup = useMemo(() => {
        try {
            // eslint-disable-next-line no-new-func
            const factory = new Function('THREE', code)
            const result = factory(THREE)
            if (result instanceof THREE.Group) {
                return result
            }
            const wrapper = new THREE.Group()
            wrapper.add(result)
            return wrapper
        } catch (error) {
            console.error('[CodeDrivenMockup] Failed to execute device code:', error)
            const fallback = new THREE.Group()
            const geo = new THREE.BoxGeometry(2, 4, 0.2)
            const mat = new THREE.MeshStandardMaterial({ color: '#cc0000', wireframe: true })
            const mesh = new THREE.Mesh(geo, mat)
            mesh.name = 'fallback_error'
            fallback.add(mesh)
            return fallback
        }
    }, [code])

    // Apply color override and clay mode
    // Only affects chassis/frame — NOT the AI-generated back details, cameras, logo, etc.
    useEffect(() => {
        deviceGroup.traverse((child) => {
            if (child instanceof THREE.Mesh) {
                const n = child.name.toLowerCase()

                // Default screen to white if no media is present
                if (n === 'screen' && !mediaUrl) {
                    const mat = child.material as THREE.MeshStandardMaterial
                    mat.color.set('#ffffff')
                    mat.emissive.set('#ffffff')
                    mat.emissiveIntensity = 0.5
                    mat.needsUpdate = true
                    return
                }

                // If media present, don't touch screen color here (it's handled by Mappers)
                if (n === 'screen') return

                const mat = child.material
                if (mat instanceof THREE.MeshStandardMaterial) {
                    if (isClay) {
                        mat.color.set('#ffffff')
                        mat.metalness = 0
                        mat.roughness = 0.85
                    } else if (n === 'chassis' || n === 'frame' || n.includes('body')) {
                        mat.color.set(color)
                    }
                    mat.needsUpdate = true
                }
            }
        })
    }, [color, isClay, deviceGroup, mediaUrl])

    // Animations
    useFrame((state) => {
        if (!groupRef.current || !isMoving) return
        const t = state.clock.elapsedTime
        const slowT = t * 0.4

        switch (animationType) {
            case 'float':
                groupRef.current.position.y = Math.sin(slowT * 2) * 0.15
                groupRef.current.rotation.z = Math.sin(slowT) * 0.05
                groupRef.current.rotation.x = Math.cos(slowT * 0.5) * 0.08
                break
            case 'spin':
                groupRef.current.rotation.y += 0.005 + (Math.sin(slowT) + 1) * 0.015
                break
            case 'tilt':
                groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, Math.sin(t * 0.8) * 0.25, 0.05)
                groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, Math.cos(t * 1.2) * 0.3, 0.05)
                break
            case 'bounce': {
                const bounce = Math.abs(Math.sin(t * 2.5)) * Math.exp(-0.05 * (t % 5))
                groupRef.current.position.y = bounce * 0.4
                break
            }
            case 'pulse': {
                const s = 1 + Math.sin(t * 1.5) * 0.035
                groupRef.current.scale.set(s, s, s)
                break
            }
            default:
                groupRef.current.rotation.y = Math.sin(slowT) * 0.2
        }
    })

    return (
        <group ref={groupRef}>
            <primitive object={deviceGroup} />
            {/* Only map user-uploaded content onto the screen */}
            {mediaUrl && mediaType === 'image' && (
                <Suspense fallback={null}>
                    <ScreenImageMapper deviceGroup={deviceGroup} url={mediaUrl} />
                </Suspense>
            )}
            {mediaUrl && mediaType === 'video' && (
                <Suspense fallback={null}>
                    <ScreenVideoMapper deviceGroup={deviceGroup} url={mediaUrl} />
                </Suspense>
            )}
        </group>
    )
}

export const CodeDrivenMockup: React.FC<CodeDrivenMockupProps> = (props) => (
    <Suspense fallback={null}>
        <CodeDrivenContent {...props} />
    </Suspense>
)


