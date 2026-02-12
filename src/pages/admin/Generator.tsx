
import React, { useState, useRef, useEffect, useMemo } from "react";
import {
    Upload,
    Sparkles,
    Code2,
    Monitor,
    Smartphone,
    Tablet,
    Laptop,
    Tv,
    Watch,
    ArrowRight,
    Loader2,
    CheckCircle2,
    Save,
    Play,
    Eye,
    Trash2,
    Palette,
    Copy,
    Key,
    TerminalSquare,
    AlertCircle,
    RotateCcw
} from "lucide-react";
import { Canvas } from "@react-three/fiber";
import {
    OrbitControls,
    Stage,
    Environment,
    ContactShadows,
    Center,
    Float,
    PerspectiveCamera,
} from "@react-three/drei";
import * as THREE from "three";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { NeuralRegistry } from "@/lib/neural-registry";

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const DEFAULT_API_KEY = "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";

const DEVICE_TYPES = [
    { value: "phone", label: "Mobile Phone", icon: Smartphone },
    { value: "laptop", label: "Laptop", icon: Laptop },
    { value: "web", label: "Web App", icon: Monitor },
    { value: "desktop", label: "Desktop", icon: Monitor },
    { value: "ipad", label: "iPad / Tablet", icon: Tablet },
    { value: "imac", label: "iMac", icon: Monitor },
    { value: "tv", label: "TV Screen", icon: Tv },
    { value: "smartwatch", label: "Smartwatch", icon: Watch },
    { value: "android", label: "Android Device", icon: Smartphone },
];

const FRAME_COLORS = [
    "#1D1D1F", "#F5F5F7", "#3B3B3B", "#1E3A8A", "#7C3AED",
    "#B91C1C", "#047857", "#D97706", "#BE185D", "#0369A1"
];

// ── 3D Preview — pure code-generated geometry, no textures ─────────────────
const LiveCodePreview: React.FC<{
    code: string;
    style: "realistic" | "clay";
    color: string;
}> = ({ code, style, color }) => {
    const deviceGroup = useMemo(() => {
        try {
            // eslint-disable-next-line no-new-func
            const factory = new Function('THREE', code);
            const result = factory(THREE);
            if (result instanceof THREE.Group) return result;
            const w = new THREE.Group();
            w.add(result);
            return w;
        } catch (error) {
            console.error('[LivePreview] Code execution error:', error);
            const fallback = new THREE.Group();
            const geo = new THREE.BoxGeometry(2, 4, 0.2);
            const mat = new THREE.MeshStandardMaterial({ color: '#cc0000', wireframe: true });
            fallback.add(new THREE.Mesh(geo, mat));
            return fallback;
        }
    }, [code]);

    // Apply style overrides — ensures 'screen' is white and chassis matches color picker (if needed)
    useEffect(() => {
        deviceGroup.traverse((child) => {
            if (child instanceof THREE.Mesh) {
                const n = child.name.toLowerCase();

                if (n === 'screen') {
                    const mat = child.material as THREE.MeshStandardMaterial;
                    mat.color.set('#ffffff');
                    mat.emissive.set('#ffffff');
                    mat.emissiveIntensity = 0.5;
                    mat.needsUpdate = true;
                    return;
                }

                const mat = child.material;
                if (mat instanceof THREE.MeshStandardMaterial) {
                    if (style === 'clay') {
                        mat.color.set('#ffffff');
                        mat.metalness = 0;
                        mat.roughness = 0.85;
                    } else if (n === 'chassis' || n === 'frame' || n.includes('body')) {
                        // Priority is actually code-generated color, but this allows user to adjust it
                        mat.color.set(color);
                    }
                    mat.needsUpdate = true;
                }
            }
        });
    }, [style, color, deviceGroup]);

    return (
        <Float speed={2} rotationIntensity={0.3} floatIntensity={0.3}>
            <Center>
                <Stage environment="city" intensity={0.6} adjustCamera={false}>
                    <primitive object={deviceGroup} />
                </Stage>
            </Center>
        </Float>
    );
};

// ── Ultra-precise AI Reconstruction Prompt ─────────────────────────────────
function buildCodeGenPrompt(deviceName: string, deviceType: string, style: string): string {
    return `You are a world-class Three.js 3D modeler specializing in high-fidelity hardware reconstruction. Analyze the reference images with microscopic attention to detail and generate Three.js code that creates a 200% hyper-realistic 3D replica.

▸ MANDATORY: 200% REALISM MODE.
The camera module is the soul of the device. You must not simplify. Recreate every minute hardware detail.

▸ CAMERA LENS ANATOMY (Build each lens with 5+ layers):
1. OUTER CHROME RING: A thin torus or cylinder with metalness 1.0, roughness 0.05, and color '#CCCCCC'.
2. INNER RING/BEZEL: A slightly darker, recessed ring or chamfered edge inside the chrome.
3. MAIN BARREL: A deep dark cylinder (color '#050505') representing the physical lens housing.
4. SENSOR ELEMENT: A tiny circle at the very bottom of the barrel with a dark blue/purple tint ('#0a0a2e') to simulate optical coating.
5. CONVEX GLASS COVER: A SphereGeometry (cut in half or very flat) representing the lens glass. Material: { transparent: true, opacity: 0.3, transmission: 0.9, thickness: 0.1, roughness: 0, metalness: 0, color: '#ffffff' }.

▸ CAMERA PLATFORM / MODULE:
- Build a separate rounded extrude sitting on the back surface.
- Match the exact translucency/matte finish. If frosted glass: { roughness: 0.3, metalness: 0.1, color: extracted_color }.
- Position lenses based on the EXACT arrangement in the reference photo (triangle, vertical, diagonal).

▸ MICRO-DETAILS (DO NOT MISS):
- FLASH: Build an inner yellowish-white circle ('#FFFFAA') with a subtle Fresnel-style pattern (using small concentric ring geometries).
- MICROPHONE HOLE: A tiny, deep black CylinderGeometry recessed into the camera module platform.
- LIDAR (if visible): A dark matte grey circle with a glassy finish.

▸ GEOMETRY & MATERIAL SPECIFICATION:
1. CURVED EDGES: You MUST use the "roundedRect" helper for the chassis, screen, and back panel. NO sharp 90-degree corners.
2. CHASSIS: ExtrudeGeometry(roundedRect(w, h, r), { depth, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 10 }).
3. SCREEN: ShapeGeometry(roundedRect(w-0.08, h-0.08, r-0.04)). Position at exactly z: (depth/2 + 0.02). 
   - MATERIAL: Use a pure white mesh ('#ffffff') with MeshStandardMaterial. 
   - GLOW: Set emissive to '#ffffff' and emissiveIntensity to 0.5 to make it look like a lit-up screen.
   - THE 0.02 OFFSET IS CRITICAL TO PREVENT FLICKERING/GLITCHING.
4. BACK SURFACE: ShapeGeometry(roundedRect(w, h, r)). Position at exactly z: (-depth/2 - 0.02).
   - THE -0.02 OFFSET IS CRITICAL TO PREVENT FLICKERING/GLITCHING.
5. NO OVERLAPPING PLANES: Never place two planes at the exact same Z coordinate.

▸ STRICT VISION MANDATE:
- Do NOT guess the model. If the photo shows an iPhone 16 Pro, do NOT generate an iPhone 12/13.
- Pay attention to the camera count and arrangement. Match the exact edge profile (flat vs rounded).
- Match the exact camera island shape (e.g. capsule for iPhone 16 vs square for Pro).

▸ EMPTY CENTER MANDATE (CRITICAL):
- NEVER generate any brand logos (Apple, Samsung, etc.), text, or markings in the center of the back panel.
- The area outside of the camera module must be 100% CLEAN and empty.
- No MagSafe rings, no certification text, no "iPhone" text. Just solid beautiful color.

═══════════════════════════════════════════════════
DEVICE: ${deviceName} (${deviceType})
MODEL STYLE: ${style === 'realistic' ? 'Museum-grade metal & glass' : 'Pristine Clay'}
═══════════════════════════════════════════════════

▸ COLOR EXTRACTION (PRIORITY #1):
- IGNORE the color variable if it differs from the photo.
- The 'back_surface' and 'chassis' color must be 100% IDENTICAL to the color seen in the uploaded reference photo.
- Use your vision capabilities to pick the EXACT hex code from the center of the device back in the image.
- Match subtle variations (e.g., the difference between Natural Titanium, Desert Titanium, or White).
- Apply this same extracted color to the chassis edges.

▸ MANDATORY MESH NAMING:
'chassis', 'screen', 'back_surface', 'camera_module', 'camera_lens_0', 'camera_glass_0', 'camera_ring_0', 'flash', 'microphone_hole', 'power_button', 'vol_up', 'vol_down'.

▸ HELPER FUNCTION (YOU MUST INCLUDE THIS):
function roundedRect(w, h, r) {
    const s = new THREE.Shape();
    s.moveTo(-w/2 + r, -h/2);
    s.lineTo(w/2 - r, -h/2);
    s.quadraticCurveTo(w/2, -h/2, w/2, -h/2 + r);
    s.lineTo(w/2, h/2 - r);
    s.quadraticCurveTo(w/2, h/2, w/2 - r, h/2);
    s.lineTo(-w/2 + r, h/2);
    s.quadraticCurveTo(-w/2, h/2, -w/2, h/2 - r);
    s.lineTo(-w/2, -h/2 + r);
    s.quadraticCurveTo(-w/2, -h/2, -w/2 + r, -h/2);
    return s;
}

▸ OUTPUT FORMAT:
- Pure JavaScript only. Start directly with: const group = new THREE.Group();
- End with: return group;
- No explanation, No markdown, No backticks. Just raw executable code.`;
}



// ── Main Generator Component ───────────────────────────────────────────────
export default function AIGenerator() {
    const [frontImage, setFrontImage] = useState<string | null>(null);
    const [backImage, setBackImage] = useState<string | null>(null);
    const [deviceName, setDeviceName] = useState("");
    const [deviceType, setDeviceType] = useState("phone");
    const [style, setStyle] = useState<"realistic" | "clay">("realistic");
    const [color, setColor] = useState("#1D1D1F");
    const [apiKey, setApiKey] = useState(DEFAULT_API_KEY);
    const [showApiKey, setShowApiKey] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedCode, setGeneratedCode] = useState("");
    const [activeTab, setActiveTab] = useState("input");
    const [showLivePreview, setShowLivePreview] = useState(true);
    const [engine, setEngine] = useState<"pro" | "flash">("flash");
    const [statusMessage, setStatusMessage] = useState("");
    const [codeError, setCodeError] = useState<string | null>(null);
    const codeViewerRef = useRef<HTMLPreElement>(null);

    // Auto-scroll code viewer as code streams in
    useEffect(() => {
        if (codeViewerRef.current) {
            codeViewerRef.current.scrollTop = codeViewerRef.current.scrollHeight;
        }
    }, [generatedCode]);

    // Validate generated code can execute
    const codeIsValid = useMemo(() => {
        if (!generatedCode || generatedCode.length < 50) return false;
        try {
            // eslint-disable-next-line no-new-func
            const factory = new Function('THREE', generatedCode);
            const result = factory(THREE);
            setCodeError(null);
            return result instanceof THREE.Group || result instanceof THREE.Object3D;
        } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : 'Unknown error';
            setCodeError(msg);
            return false;
        }
    }, [generatedCode]);

    const onImageUpload = (e: React.ChangeEvent<HTMLInputElement>, side: 'front' | 'back') => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                if (side === 'front') setFrontImage(reader.result as string);
                else setBackImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    // ── Helper: stream tokens from OpenRouter and return the full text ──
    const streamFromOpenRouter = async (
        modelId: string,
        messages: Array<{ role: string; content: unknown }>,
        onDelta: (fullSoFar: string) => void,
    ): Promise<string> => {
        const response = await fetch(OPENROUTER_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': window.location.origin,
                'X-Title': 'Neural Mesh Generator',
            },
            body: JSON.stringify({
                model: modelId,
                messages,
                stream: true,
                max_tokens: 32768,
                temperature: 0.1,
            })
        });

        if (!response.ok) {
            const errorBody = await response.text();
            throw new Error(`OpenRouter API error (${response.status}): ${errorBody}`);
        }
        if (!response.body) throw new Error("No response body received");

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullText = "";
        let buffer = "";

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || "";

            for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed || !trimmed.startsWith('data: ')) continue;
                const data = trimmed.slice(6);
                if (data === '[DONE]') continue;

                try {
                    const parsed = JSON.parse(data);
                    const delta = parsed.choices?.[0]?.delta?.content;
                    if (delta) {
                        fullText += delta;
                        onDelta(fullText);
                    }
                } catch {
                    // Skip malformed JSON chunks
                }
            }
        }
        return fullText;
    };

    // ── Helper: check if code looks complete ──────────────────────────
    const isCodeComplete = (code: string): boolean => {
        const trimmed = code.trim();
        // Must end with "return group;" (with optional trailing whitespace/comments)
        return /return\s+group\s*;?\s*(\/\/.*)?$/.test(trimmed);
    };

    // ── Helper: clean up raw AI output ────────────────────────────────
    const cleanRawCode = (raw: string): string => {
        let code = raw.trim();
        // Remove markdown fences if the model wrapped them
        const fencedMatch = code.match(/```(?:javascript|js)?\s*([\s\S]*?)```/);
        if (fencedMatch) {
            code = fencedMatch[1].trim();
        }
        // Remove any leading text before the first const/let/var/function
        const codeStart = code.search(/^(const |let |var |function )/m);
        if (codeStart > 0) {
            code = code.substring(codeStart);
        }
        return code;
    };

    const generateCode = async () => {
        if (!deviceName || !frontImage) {
            toast.error("Please provide a device name and at least the front image.");
            return;
        }
        if (!apiKey) {
            toast.error("Please enter your OpenRouter API key.");
            return;
        }

        setIsGenerating(true);
        setGeneratedCode("");
        setCodeError(null);
        setStatusMessage("Initializing Gemini 3 Pro via OpenRouter...");
        setActiveTab("preview");

        try {
            const modelId = engine === "pro"
                ? "google/gemini-3-pro-preview"
                : "google/gemini-3-flash-preview";

            // Build multimodal message content
            const content: Array<{ type: string; text?: string; image_url?: { url: string } }> = [];

            // Front image
            content.push({
                type: "image_url",
                image_url: { url: frontImage }
            });

            // Back image (if available)
            if (backImage) {
                content.push({
                    type: "image_url",
                    image_url: { url: backImage }
                });
            }

            // Text prompt
            content.push({
                type: "text",
                text: buildCodeGenPrompt(deviceName, deviceType, style)
            });

            setStatusMessage(`Streaming code from ${modelId}...`);

            // ── Initial generation ──
            let fullCode = await streamFromOpenRouter(
                modelId,
                [{ role: 'user', content }],
                (soFar) => setGeneratedCode(soFar),
            );

            let cleanCode = cleanRawCode(fullCode);
            setGeneratedCode(cleanCode);

            // ── Auto-continuation: if code is incomplete, keep asking AI to finish ──
            const MAX_CONTINUATIONS = 4;
            let continuationCount = 0;

            while (!isCodeComplete(cleanCode) && continuationCount < MAX_CONTINUATIONS) {
                continuationCount++;
                setStatusMessage(`Code incomplete — auto-continuing (attempt ${continuationCount}/${MAX_CONTINUATIONS})...`);
                toast.info(`Code incomplete, auto-continuing... (${continuationCount}/${MAX_CONTINUATIONS})`);

                // Send continuation request with the partial code
                const continuationPrompt = `The following Three.js code was cut off before completion. Continue writing the code from EXACTLY where it left off. Do NOT repeat any code that's already there. Do NOT add markdown fences. Just continue the raw JavaScript code until you reach "return group;" as the final statement.

INCOMPLETE CODE SO FAR:
\`\`\`
${cleanCode}
\`\`\`

CONTINUE from the last line above. Write ONLY the remaining code. End with "return group;"`;

                const continuationCode = await streamFromOpenRouter(
                    modelId,
                    [{ role: 'user', content: continuationPrompt }],
                    (soFar) => {
                        const cleanContinuation = cleanRawCode(soFar);
                        setGeneratedCode(cleanCode + '\n' + cleanContinuation);
                    },
                );

                const cleanContinuation = cleanRawCode(continuationCode);
                cleanCode = cleanCode + '\n' + cleanContinuation;
                setGeneratedCode(cleanCode);
            }

            if (!isCodeComplete(cleanCode)) {
                // Last resort: forcefully append return group; if still incomplete
                cleanCode += '\n\nreturn group;';
                setGeneratedCode(cleanCode);
                toast.warning("Code may be incomplete — appended 'return group;' to finalize.");
            }

            setStatusMessage("Code generation complete.");
            toast.success(`Gemini 3 ${engine === 'pro' ? 'Pro' : 'Flash'}: ${cleanCode.split('\n').length} lines of Three.js code generated.`);

        } catch (error: unknown) {
            console.error("Generation error:", error);
            const msg = error instanceof Error ? error.message : "Unknown error";
            toast.error(`Generation failed: ${msg}`);
            setStatusMessage(`Error: ${msg}`);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleRegister = () => {
        if (!generatedCode || !deviceName || !codeIsValid) {
            toast.error("No valid generated code to register.");
            return;
        }

        NeuralRegistry.registerMesh({
            name: deviceName,
            type: deviceType,
            code: generatedCode,
            frontImageUrl: frontImage || "",
            backImageUrl: backImage || "",
            thumbnailUrl: frontImage || backImage || "",
            style: style,
        });

        toast.success(`"${deviceName}" registered to Device Vault.`, {
            description: "Now available in the User Editor → Devices tab."
        });
    };

    const copyCode = () => {
        navigator.clipboard.writeText(generatedCode);
        toast.success("Code copied to clipboard.");
    };

    // Simple syntax highlighting for the code viewer
    const highlightCode = (code: string): string => {
        return code
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/(\/\/.*$)/gm, '<span style="color:#6b7280;font-style:italic">$1</span>')
            .replace(/\b(const|let|var|function|return|new|if|else|for|switch|case|break|true|false)\b/g, '<span style="color:#c084fc">$1</span>')
            .replace(/\b(THREE)\b/g, '<span style="color:#60a5fa">$1</span>')
            .replace(/((?:THREE\.)\w+)/g, '<span style="color:#34d399">$1</span>')
            .replace(/('[^']*'|"[^"]*")/g, '<span style="color:#fbbf24">$1</span>')
            .replace(/\b(\d+\.?\d*)\b/g, '<span style="color:#fb923c">$1</span>');
    };

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-primary">
                    <Sparkles className="h-5 w-5 animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-[0.4em]">AI Mockup Engine v3.0 — OpenRouter × Gemini 3 Pro</span>
                </div>
                <h1 className="text-4xl font-black tracking-tight italic">NEURAL MESH GENERATOR</h1>
                <p className="text-muted-foreground max-w-2xl text-lg">
                    Upload device photos → Gemini 3 Pro <strong>writes actual Three.js code</strong> → Creates production 3D geometry with chassis, cameras, buttons & screen.
                </p>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="bg-muted/50 p-1 rounded-2xl border mb-6">
                    <TabsTrigger value="input" className="rounded-xl px-8 italic font-bold uppercase text-[10px] tracking-widest transition-all">
                        Asset Ingest
                    </TabsTrigger>
                    <TabsTrigger value="preview" className="rounded-xl px-8 italic font-bold uppercase text-[10px] tracking-widest transition-all">
                        Code Artifact & 3D Preview
                    </TabsTrigger>
                </TabsList>

                {/* ─── TAB 1: ASSET INGEST ─────────────────────────────── */}
                <TabsContent value="input" className="space-y-8 mt-0">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Device Config */}
                        <Card className="p-8 bg-card border-none shadow-[0_20px_50px_rgba(0,0,0,0.1)] relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                                <Code2 className="h-24 w-24" />
                            </div>

                            <div className="space-y-6 relative z-10">
                                <h3 className="text-xl font-black italic uppercase tracking-wider mb-6 flex items-center gap-3">
                                    <div className="h-6 w-1 bg-primary rounded-full" />
                                    Device Specifications
                                </h3>

                                <div className="space-y-4">
                                    {/* Device Name */}
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-50">Custom Name</Label>
                                        <Input
                                            placeholder="e.g. iPhone 16 Pro Max"
                                            className="h-14 rounded-2xl bg-muted/30 border-none focus-visible:ring-1 text-lg font-medium"
                                            value={deviceName}
                                            onChange={(e) => setDeviceName(e.target.value)}
                                        />
                                    </div>

                                    {/* Form Factor + Engine */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-50">Form Factor</Label>
                                            <Select value={deviceType} onValueChange={setDeviceType}>
                                                <SelectTrigger className="h-14 rounded-2xl bg-muted/30 border-none focus-visible:ring-1">
                                                    <SelectValue placeholder="Select type" />
                                                </SelectTrigger>
                                                <SelectContent className="rounded-2xl border-none shadow-2xl backdrop-blur-3xl">
                                                    {DEVICE_TYPES.map((type) => (
                                                        <SelectItem key={type.value} value={type.value} className="rounded-xl py-3 cursor-pointer">
                                                            <div className="flex items-center gap-3">
                                                                <type.icon className="h-4 w-4" />
                                                                <span className="font-medium">{type.label}</span>
                                                            </div>
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-50">Gemini Engine</Label>
                                            <div className="flex p-1 bg-muted/30 rounded-2xl h-14">
                                                <button
                                                    onClick={() => setEngine("pro")}
                                                    className={cn(
                                                        "flex-1 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all gap-2 flex items-center justify-center",
                                                        engine === "pro" ? "bg-white text-black shadow-lg shadow-black/5" : "text-muted-foreground hover:text-foreground"
                                                    )}
                                                >
                                                    <Sparkles className="h-3 w-3" />
                                                    Pro 3
                                                </button>
                                                <button
                                                    onClick={() => setEngine("flash")}
                                                    className={cn(
                                                        "flex-1 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all gap-2 flex items-center justify-center",
                                                        engine === "flash" ? "bg-white text-black shadow-lg shadow-black/5" : "text-muted-foreground hover:text-foreground"
                                                    )}
                                                >
                                                    <Loader2 className="h-3 w-3" />
                                                    Flash 3
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Visual Style */}
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-50">Visual Style</Label>
                                        <div className="flex p-1 bg-muted/30 rounded-2xl h-14">
                                            <button
                                                onClick={() => setStyle("realistic")}
                                                className={cn(
                                                    "flex-1 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                                                    style === "realistic" ? "bg-white text-black shadow-lg shadow-black/5" : "text-muted-foreground hover:text-foreground"
                                                )}
                                            >
                                                Realistic
                                            </button>
                                            <button
                                                onClick={() => setStyle("clay")}
                                                className={cn(
                                                    "flex-1 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                                                    style === "clay" ? "bg-white text-black shadow-lg shadow-black/5" : "text-muted-foreground hover:text-foreground"
                                                )}
                                            >
                                                Clay
                                            </button>
                                        </div>
                                    </div>

                                    {/* Frame Color */}
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-50">
                                            <Palette className="h-3 w-3 inline mr-2" />Frame Color
                                        </Label>
                                        <div className="flex flex-wrap gap-2">
                                            {FRAME_COLORS.map((c) => (
                                                <button
                                                    key={c}
                                                    onClick={() => setColor(c)}
                                                    className={cn(
                                                        "h-10 w-10 rounded-xl border-2 transition-all hover:scale-110 active:scale-95",
                                                        color === c ? "border-primary ring-2 ring-primary/20 scale-110" : "border-transparent"
                                                    )}
                                                    style={{ backgroundColor: c }}
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    {/* OpenRouter API Key */}
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-50">
                                            <Key className="h-3 w-3 inline mr-2" />OpenRouter API Key
                                        </Label>
                                        <div className="relative">
                                            <Input
                                                type={showApiKey ? "text" : "password"}
                                                placeholder="sk-or-v1-..."
                                                className="h-14 rounded-2xl bg-muted/30 border-none focus-visible:ring-1 font-mono text-xs pr-24"
                                                value={apiKey}
                                                onChange={(e) => setApiKey(e.target.value)}
                                            />
                                            <button
                                                onClick={() => setShowApiKey(!showApiKey)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-black uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors bg-muted/50 px-3 py-1.5 rounded-xl"
                                            >
                                                {showApiKey ? "Hide" : "Show"}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card>

                        {/* Image Uploads */}
                        <div className="grid grid-cols-2 gap-6">
                            {[
                                { side: 'front' as const, label: 'Front View', desc: 'Screen side facing camera' },
                                { side: 'back' as const, label: 'Back View', desc: 'Camera array / rear panel' }
                            ].map((item) => {
                                const img = item.side === 'front' ? frontImage : backImage;
                                return (
                                    <div key={item.side} className="group relative">
                                        <div className={cn(
                                            "h-full min-h-[360px] rounded-[32px] border-2 border-dashed transition-all flex flex-col items-center justify-center p-8 text-center relative overflow-hidden",
                                            img
                                                ? "border-primary/20 bg-primary/5"
                                                : "border-muted hover:border-primary/40 hover:bg-primary/[0.02]"
                                        )}>
                                            {img ? (
                                                <>
                                                    <img
                                                        src={img}
                                                        className="absolute inset-0 w-full h-full object-contain opacity-80 rounded-[30px] p-4"
                                                        alt={item.label}
                                                    />
                                                    <div className="relative z-10 flex flex-col items-center gap-4">
                                                        <div className="h-12 w-12 rounded-2xl bg-white text-black flex items-center justify-center shadow-2xl">
                                                            <CheckCircle2 className="h-6 w-6" />
                                                        </div>
                                                        <span className="text-xs font-black uppercase tracking-widest bg-white text-black px-4 py-2 rounded-xl shadow-lg">{item.label} Loaded</span>
                                                        <button
                                                            onClick={() => item.side === 'front' ? setFrontImage(null) : setBackImage(null)}
                                                            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest bg-red-500/90 text-white px-4 py-2 rounded-xl hover:bg-red-600 transition-colors"
                                                        >
                                                            <Trash2 className="h-3 w-3" /> Remove
                                                        </button>
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <div className="h-20 w-20 rounded-3xl bg-muted/50 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-primary transition-all duration-500">
                                                        <Upload className="h-8 w-8 text-muted-foreground group-hover:text-primary-foreground" />
                                                    </div>
                                                    <h4 className="text-sm font-black italic uppercase tracking-wider mb-1">{item.label}</h4>
                                                    <p className="text-[10px] text-muted-foreground uppercase font-medium tracking-widest mb-1">{item.desc}</p>
                                                    <p className="text-[9px] text-muted-foreground uppercase font-medium tracking-widest mb-6">JPG, PNG up to 10MB</p>
                                                    <Label htmlFor={`upload-${item.side}`} className="absolute inset-0 cursor-pointer" />
                                                    <Input
                                                        id={`upload-${item.side}`}
                                                        type="file"
                                                        className="hidden"
                                                        onChange={(e) => onImageUpload(e, item.side)}
                                                        accept="image/*"
                                                    />
                                                </>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Generate Button */}
                    <div className="flex justify-end pt-4">
                        <Button
                            className="h-16 px-12 rounded-2xl bg-black text-white hover:bg-black/90 text-sm font-black italic uppercase tracking-[0.2em] shadow-2xl transition-all hover:scale-105 active:scale-95 flex items-center gap-4"
                            onClick={generateCode}
                            disabled={isGenerating}
                        >
                            {isGenerating ? (
                                <>
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                    Generating Three.js code...
                                </>
                            ) : (
                                <>
                                    <TerminalSquare className="h-5 w-5" />
                                    Generate 3D Code Artifact
                                    <ArrowRight className="h-5 w-5" />
                                </>
                            )}
                        </Button>
                    </div>
                </TabsContent>

                {/* ─── TAB 2: CODE ARTIFACT & 3D PREVIEW ──────────────── */}
                <TabsContent value="preview" className="mt-0">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Code Viewer */}
                        <Card className="min-h-[700px] bg-[#0a0a0f] border-none overflow-hidden rounded-[40px] shadow-2xl flex flex-col relative">
                            {/* Code Viewer Header */}
                            <div className="px-8 py-4 border-b border-white/5 flex items-center justify-between bg-white/[0.02] z-20">
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-2">
                                        <TerminalSquare className="h-4 w-4 text-green-400" />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-white/40 italic">
                                            Generated Code Artifact
                                        </span>
                                    </div>
                                    {generatedCode && (
                                        <span className="text-[9px] font-mono text-white/20 bg-white/5 px-2 py-0.5 rounded">
                                            {generatedCode.split('\n').length} lines
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    {generatedCode && (
                                        <Button
                                            onClick={copyCode}
                                            variant="ghost"
                                            size="sm"
                                            className="h-9 rounded-xl px-4 text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white hover:bg-white/5"
                                        >
                                            <Copy className="h-3 w-3 mr-2" />
                                            Copy
                                        </Button>
                                    )}
                                </div>
                            </div>

                            {/* Code Content */}
                            <div className="flex-1 relative overflow-hidden">
                                {generatedCode ? (
                                    <pre
                                        ref={codeViewerRef}
                                        className="absolute inset-0 overflow-auto p-6 text-[11px] leading-5 font-mono text-white/80 selection:bg-blue-500/30"
                                        dangerouslySetInnerHTML={{ __html: highlightCode(generatedCode) }}
                                    />
                                ) : (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 text-white/20">
                                        {isGenerating ? (
                                            <>
                                                <div className="relative">
                                                    <div className="h-24 w-24 rounded-full border-4 border-white/5 border-t-green-500 animate-spin" />
                                                    <Code2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-8 w-8 text-green-500 animate-pulse" />
                                                </div>
                                                <div className="space-y-2 text-center">
                                                    <h3 className="text-lg font-black italic uppercase tracking-wider text-white">
                                                        Gemini 3 {engine === 'pro' ? 'Pro' : 'Flash'} Codegen
                                                    </h3>
                                                    <p className="text-white/30 uppercase text-[10px] font-bold tracking-[0.3em] animate-pulse max-w-xs">
                                                        {statusMessage}
                                                    </p>
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <Code2 className="h-16 w-16 opacity-20" />
                                                <div className="space-y-2 text-center">
                                                    <h3 className="text-lg font-black italic uppercase tracking-wider text-white/30">No Code Generated</h3>
                                                    <p className="text-sm text-white/15">Upload images and run generation to see AI-written Three.js code here.</p>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                )}

                                {/* Streaming indicator */}
                                {isGenerating && generatedCode && (
                                    <div className="absolute bottom-4 left-6 flex items-center gap-2">
                                        <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                                        <span className="text-[9px] font-black uppercase tracking-widest text-green-500/50">Streaming...</span>
                                    </div>
                                )}
                            </div>

                            {/* Code Validation Status */}
                            {generatedCode && !isGenerating && (
                                <div className={cn(
                                    "px-8 py-3 border-t border-white/5 flex items-center gap-3",
                                    codeIsValid ? "bg-green-500/5" : "bg-red-500/5"
                                )}>
                                    {codeIsValid ? (
                                        <>
                                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                                            <span className="text-[10px] font-black uppercase tracking-widest text-green-400">Code validates — 3D mesh compiles successfully</span>
                                        </>
                                    ) : (
                                        <>
                                            <AlertCircle className="h-4 w-4 text-red-500" />
                                            <span className="text-[10px] font-black uppercase tracking-widest text-red-400 truncate">
                                                Execution error: {codeError}
                                            </span>
                                        </>
                                    )}
                                </div>
                            )}
                        </Card>

                        {/* 3D Live Preview */}
                        <Card className="min-h-[700px] bg-black border-none overflow-hidden rounded-[40px] shadow-2xl flex flex-col relative">
                            {/* Preview Header */}
                            <div className="px-8 py-4 border-b border-white/5 flex items-center justify-between bg-white/[0.02] z-20">
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-2">
                                        <div className={cn("h-2 w-2 rounded-full", codeIsValid ? "bg-green-500" : isGenerating ? "bg-orange-500 animate-pulse" : "bg-white/20")} />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-white/40 italic">
                                            {codeIsValid ? "Live 3D Preview" : isGenerating ? "Generating..." : "Awaiting Code"}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button
                                        onClick={() => setShowLivePreview(!showLivePreview)}
                                        variant="ghost"
                                        size="sm"
                                        className={cn(
                                            "h-9 rounded-xl px-4 text-[10px] font-black uppercase tracking-widest transition-all",
                                            showLivePreview ? "bg-white text-black" : "text-white/40 hover:text-white hover:bg-white/5"
                                        )}
                                    >
                                        <Play className="h-3 w-3 mr-2" />
                                        3D View
                                    </Button>
                                    {generatedCode && !isGenerating && (
                                        <Button
                                            onClick={generateCode}
                                            variant="ghost"
                                            size="sm"
                                            className="h-9 rounded-xl px-4 text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white hover:bg-white/5"
                                        >
                                            <RotateCcw className="h-3 w-3 mr-2" />
                                            Regenerate
                                        </Button>
                                    )}
                                    <Button
                                        onClick={handleRegister}
                                        disabled={!codeIsValid}
                                        className="h-9 rounded-xl px-6 bg-white text-black hover:bg-white/90 text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-30"
                                    >
                                        <Save className="h-3 w-3 mr-2" />
                                        Register Device
                                    </Button>
                                </div>
                            </div>

                            {/* 3D Viewport */}
                            <div className="flex-1 relative">
                                {showLivePreview && codeIsValid && generatedCode ? (
                                    <Canvas shadows dpr={[1, 2]} style={{ background: '#ffffff' }}>
                                        <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={35} />
                                        <color attach="background" args={["#ffffff"]} />
                                        <ambientLight intensity={0.6} />
                                        <directionalLight position={[5, 8, 5]} intensity={1} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
                                        <spotLight position={[-5, 5, -5]} angle={0.3} penumbra={1} intensity={0.5} />

                                        <React.Suspense fallback={null}>
                                            <LiveCodePreview code={generatedCode} style={style} color={color} />
                                            <ContactShadows position={[0, -2.8, 0]} opacity={0.65} scale={12} blur={2} far={5} color="#000000" />
                                            <Environment preset="studio" />
                                            <OrbitControls makeDefault minPolarAngle={0} maxPolarAngle={Math.PI / 1.75} />
                                        </React.Suspense>
                                    </Canvas>
                                ) : codeError && !isGenerating ? (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 text-center px-10">
                                        <AlertCircle className="h-16 w-16 text-red-500/30" />
                                        <div className="space-y-2">
                                            <h3 className="text-white font-black italic uppercase tracking-widest text-xs">Code Execution Error</h3>
                                            <p className="text-red-400/80 text-[10px] font-mono max-w-md">{codeError}</p>
                                        </div>
                                        <Button
                                            onClick={generateCode}
                                            className="rounded-full h-12 px-8 bg-white text-black hover:bg-white/90 font-black uppercase text-[10px] tracking-widest shadow-xl"
                                        >
                                            <RotateCcw className="h-4 w-4 mr-2" />
                                            Retry Generation
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 text-white/20">
                                        {isGenerating ? (
                                            <>
                                                <div className="relative">
                                                    <div className="h-32 w-32 rounded-full border-4 border-white/5 border-t-primary animate-spin" />
                                                    <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-8 w-8 text-primary animate-pulse" />
                                                </div>
                                                <div className="space-y-2 text-center">
                                                    <h3 className="text-xl font-black italic uppercase tracking-wider text-white">
                                                        Writing Three.js Code...
                                                    </h3>
                                                    <p className="text-white/40 uppercase text-[10px] font-bold tracking-[0.3em] animate-pulse max-w-xs">
                                                        Preview will appear when code compiles
                                                    </p>
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <Eye className="h-20 w-20 opacity-10" />
                                                <h4 className="text-white/30 font-black italic uppercase tracking-widest text-xs">3D Preview will appear here</h4>
                                            </>
                                        )}
                                    </div>
                                )}

                                {/* Viewport Info */}
                                {codeIsValid && showLivePreview && (
                                    <div className="absolute bottom-4 left-4 z-20">
                                        <div className="px-3 py-1 rounded-lg bg-black/60 border border-white/10 backdrop-blur-xl text-[8px] font-black uppercase tracking-widest text-white/60 italic">
                                            Drag to orbit • Scroll to zoom
                                        </div>
                                    </div>
                                )}
                            </div>
                        </Card>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
