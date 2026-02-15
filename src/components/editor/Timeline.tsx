
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, Plus, Trash2, Download, Film, Clock, Clapperboard, RotateCcw } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { CanvasRecorder } from '@/lib/recorder';
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

// Keyframe Definition
export interface KeyframeData {
    id: string;
    duration: number;
    thumbnail?: string;
    state: any;
    transition: 'linear' | 'ease-in-out' | 'cut';
}

interface TimelineProps {
    currentState: any;
    onApplyState: (state: any) => void;
    uiTheme: 'light' | 'dark';
    keyframes: KeyframeData[];
    setKeyframes: React.Dispatch<React.SetStateAction<KeyframeData[]>>;
    autoPlay?: boolean;
}

// Helper to interpolate between two states
const interpolateState = (start: any, end: any, progress: number) => {
    // Simple Lerp for numbers
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    // Smoothstep for ease-in-out
    const ease = (t: number) => t < .5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    const t = ease(progress);

    // Create new state object
    const newState: any = { ...start };

    // Interpolate numeric values
    if (typeof start.zoom === 'number' && typeof end.zoom === 'number') {
        newState.zoom = lerp(start.zoom, end.zoom, t);
    }

    // Snap discrete props
    newState.deviceType = end.deviceType;
    newState.mockupColor = end.mockupColor;
    newState.mediaUrl = end.mediaUrl;
    newState.logoUrl = end.logoUrl;
    newState.textLayers = end.textLayers;

    return newState;
};

export default function Timeline({ currentState, onApplyState, uiTheme, keyframes, setKeyframes, autoPlay = false }: TimelineProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [activeKeyframeId, setActiveKeyframeId] = useState<string | null>(null);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [isRecording, setIsRecording] = useState(false);

    const animationFrameRef = useRef<number | null>(null);
    const startTimeRef = useRef<number>(0);
    const recorderRef = useRef<CanvasRecorder | null>(null);

    // Calculate total duration
    const totalDuration = keyframes.reduce((acc, k) => acc + k.duration, 0);

    // Initialize Recorder
    useEffect(() => {
        const canvas = document.querySelector('canvas');
        if (canvas) {
            recorderRef.current = new CanvasRecorder(canvas);
        }
    }, []);

    // AutoPlay Logic
    useEffect(() => {
        if (autoPlay && keyframes.length > 0 && !isPlaying) {
            // Tiny delay to ensure component is fully mounted/rendered
            const timer = setTimeout(() => {
                startPlayback(false);
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [autoPlay]); // Trigger when autoPlay becomes true

    // Add Keyframe
    const addKeyframe = useCallback(async () => {
        // Capture thumbnail
        const canvas = document.querySelector('canvas');
        let thumbnail = '';
        if (canvas) {
            thumbnail = canvas.toDataURL('image/jpeg', 0.5); // Low quality for thumb
        }

        const newKeyframe: KeyframeData = {
            id: Math.random().toString(36).substr(2, 9),
            duration: 2.0, // Default 2s
            thumbnail,
            state: { ...currentState },
            transition: 'ease-in-out'
        };

        setKeyframes(prev => [...prev, newKeyframe]);
        toast.success("Scene captured to timeline");
    }, [currentState, setKeyframes]);

    const updateKeyframeDuration = (id: string, duration: number) => {
        setKeyframes(prev => prev.map(k => k.id === id ? { ...k, duration } : k));
    };

    const deleteKeyframe = (id: string) => {
        setKeyframes(prev => prev.filter(k => k.id !== id));
    };

    const applyKeyframe = (keyframe: KeyframeData) => {
        onApplyState(keyframe.state);
        setActiveKeyframeId(keyframe.id);
    };

    // Playback Logic
    const stopPlayback = () => {
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        setIsPlaying(false);
        setIsRecording(false);
    };

    const startPlayback = useCallback(async (record = false) => {
        if (keyframes.length < 1) return;

        setIsPlaying(true);
        if (record) {
            setIsRecording(true);
            try {
                recorderRef.current?.start(60, 25); // 60 FPS, 25 Mbps
            } catch (e) {
                toast.error("Recording failed to start");
                stopPlayback();
                return;
            }
        }

        const startEpoch = performance.now();
        startTimeRef.current = startEpoch;

        const animate = () => {
            const now = performance.now();
            const elapsed = (now - startEpoch) / 1000; // in seconds
            setCurrentTime(elapsed);

            if (elapsed >= totalDuration) {
                // End
                stopPlayback();
                if (record) {
                    finishRecording();
                }
                return;
            }

            // Determine which keyframe we are in
            let timeAccumulator = 0;
            let currentKeyframeIndex = 0;

            for (let i = 0; i < keyframes.length; i++) {
                if (elapsed < timeAccumulator + keyframes[i].duration) {
                    currentKeyframeIndex = i;
                    break;
                }
                timeAccumulator += keyframes[i].duration;
            }

            const currentKeyframe = keyframes[currentKeyframeIndex];
            const previousKeyframe = currentKeyframeIndex > 0 ? keyframes[currentKeyframeIndex - 1] : keyframes[0];

            // Calculate progress within this keyframe
            const segmentTime = elapsed - timeAccumulator;
            const segmentProgress = Math.min(Math.max(segmentTime / currentKeyframe.duration, 0), 1);

            let interpolated;
            if (currentKeyframeIndex === 0) {
                interpolated = currentKeyframe.state;
            } else {
                interpolated = interpolateState(previousKeyframe.state, currentKeyframe.state, segmentProgress);
            }

            onApplyState(interpolated);
            setActiveKeyframeId(currentKeyframe.id);

            animationFrameRef.current = requestAnimationFrame(animate);
        };

        animationFrameRef.current = requestAnimationFrame(animate);

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [keyframes, onApplyState, totalDuration]);

    const finishRecording = async () => {
        if (recorderRef.current) {
            const toastId = toast.loading("Processing High-Res Video...");
            try {
                const blob = await recorderRef.current.stop();
                CanvasRecorder.download(blob, `render-${Date.now()}.webm`);
                toast.success("Video Exported Successfully!");
            } catch (e) {
                toast.error("Export failed");
            } finally {
                toast.dismiss(toastId);
            }
        }
    };

    return (
        <div className={cn(
            "w-full backdrop-blur-3xl transition-all duration-500 flex flex-col border-t shadow-2xl safe-area-bottom pb-4",
            uiTheme === 'dark' ? "bg-[#09090b]/80 border-white/10" : "bg-white/80 border-black/5"
        )}>
            {/* Header / Meta Bar */}
            <div className="h-12 border-b border-white/5 flex items-center justify-between px-6 bg-transparent">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <div className={cn("p-1.5 rounded-lg", uiTheme === 'dark' ? "bg-blue-500/10 text-blue-400" : "bg-blue-50 text-blue-600")}>
                            <Clapperboard className="h-3.5 w-3.5" />
                        </div>
                        <span className="text-[11px] font-bold uppercase tracking-widest opacity-70">Sequencer</span>
                    </div>
                    <div className="h-4 w-[1px] bg-white/10" />
                    <div className="flex items-center gap-3">
                        <Clock className="h-3.5 w-3.5 opacity-40" />
                        <span className="font-mono text-[11px] font-medium opacity-80 tabular-nums tracking-wide">
                            {currentTime.toFixed(1)}s <span className="opacity-30">/</span> {totalDuration.toFixed(1)}s
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 rounded-lg hover:bg-white/10"
                                onClick={() => { setKeyframes([]); setCurrentTime(0); }}
                            >
                                <Trash2 className="h-3.5 w-3.5 opacity-60" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Clear All Scenes</TooltipContent>
                    </Tooltip>

                    <div className="h-4 w-[1px] bg-white/10 mx-1" />

                    <Badge variant="outline" className="h-6 text-[9px] font-mono border-white/10 bg-white/5 uppercase tracking-wider px-2 gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                        Ready
                    </Badge>
                </div>
            </div>

            {/* Main Area: Controls + Timeline - Split Layout */}
            <div className="flex h-48">
                {/* Visual Controls (Left Stick) */}
                <div className="w-64 border-r border-white/5 p-4 flex flex-col gap-3 shrink-0 bg-white/[0.02]">
                    <div className="flex items-center justify-center gap-3 mb-2">
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-10 w-10 rounded-full border-2 border-white/10 bg-transparent hover:bg-white/5 active:scale-95 transition-all"
                            onClick={() => setCurrentTime(0)}
                            disabled={isPlaying}
                        >
                            <RotateCcw className="h-3.5 w-3.5 ml-[-1px] opacity-70" style={{ transform: 'scaleX(-1)' }} />
                            {/* Using RotateCcw roughly as rewind/restart */}
                        </Button>
                        <Button
                            size="icon"
                            className={cn(
                                "h-14 w-14 rounded-full shadow-[0_0_30px_-5px_var(--shadow-color)] transition-all active:scale-90 hover:scale-105 border-4",
                                isPlaying
                                    ? "bg-red-500 border-red-400/20 [--shadow-color:rgba(239,68,68,0.4)]"
                                    : "bg-white text-black border-white/20 [--shadow-color:rgba(255,255,255,0.3)]"
                            )}
                            onClick={() => isPlaying ? stopPlayback() : startPlayback(false)}
                        >
                            {isPlaying ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current ml-0.5" />}
                        </Button>
                        <div className="w-10" /> {/* Spacer to balance layout */}
                    </div>

                    <div className="grid grid-cols-1 gap-2 mt-auto">
                        <Button
                            variant="outline"
                            className="h-10 text-[10px] font-black uppercase tracking-widest gap-2 justify-start px-4 border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 transition-all group"
                            onClick={addKeyframe}
                        >
                            <div className="p-1 rounded bg-white/10 group-hover:bg-white/20 transition-colors">
                                <Plus className="h-3 w-3" />
                            </div>
                            Capt. Scene
                        </Button>
                        <Button
                            className={cn(
                                "h-10 text-[10px] font-black uppercase tracking-widest gap-2 justify-start px-4 transition-all relative overflow-hidden group",
                                uiTheme === 'dark' ? "bg-white text-black hover:bg-white/90" : "bg-black text-white hover:bg-black/90"
                            )}
                            onClick={() => startPlayback(true)}
                            disabled={isPlaying || keyframes.length === 0}
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out" />
                            <Download className="h-3.5 w-3.5" />
                            Export 4K
                        </Button>
                    </div>
                </div>

                {/* Timeline Strip (Right Area) */}
                <div className="flex-1 min-w-0 flex flex-col">
                    {keyframes.length === 0 ? (
                        <div className="flex-1 flex flex-col items-center justify-center opacity-30 gap-4 select-none pointer-events-none">
                            <div className="p-4 rounded-full bg-white/5 border border-white/5">
                                <Film className="h-8 w-8 opacity-50" />
                            </div>
                            <div className="text-center space-y-1">
                                <p className="text-xs font-black uppercase tracking-widest">Timeline Empty</p>
                                <p className="text-[10px] opacity-60">Capture scenes to start creating your sequence</p>
                            </div>
                        </div>
                    ) : (
                        <ScrollArea className="w-full h-full">
                            <div className="flex gap-0.5 p-6 min-w-full items-center pl-8">
                                {/* Timeline Start Marker */}
                                <div className="h-24 w-1 bg-gradient-to-b from-transparent via-blue-500/50 to-transparent mr-4 rounded-full" />

                                {keyframes.map((kf, index) => (
                                    <div
                                        key={kf.id}
                                        className={cn(
                                            "relative flex-none h-32 transition-all duration-300 group/item cursor-pointer perspective-1000",
                                            activeKeyframeId === kf.id ? "w-[240px] z-10 scale-105" : "w-[160px] opacity-60 hover:opacity-100 hover:w-[180px] z-0"
                                        )}
                                        onClick={() => applyKeyframe(kf)}
                                    >
                                        <div className={cn(
                                            "w-full h-full rounded-2xl overflow-hidden border transition-all relative shadow-lg bg-black/40",
                                            activeKeyframeId === kf.id
                                                ? "border-blue-500 shadow-[0_10px_40px_-10px_rgba(59,130,246,0.3)] ring-1 ring-blue-500/20"
                                                : "border-white/10 hover:border-white/30"
                                        )}>
                                            {/* Thumbnail */}
                                            {kf.thumbnail && (
                                                <img
                                                    src={kf.thumbnail}
                                                    className="w-full h-full object-cover transition-transform duration-700 group-hover/item:scale-110"
                                                    alt={`scene-${index}`}
                                                />
                                            )}

                                            {/* Gradient Overlay */}
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

                                            {/* Keyframe Number Badge */}
                                            <div className="absolute top-3 left-3">
                                                <Badge className="bg-black/40 backdrop-blur-md border border-white/10 text-[9px] h-5 px-1.5 font-mono">
                                                    #{String(index + 1).padStart(2, '0')}
                                                </Badge>
                                            </div>

                                            {/* Controls Overlay */}
                                            <div className="absolute bottom-0 left-0 right-0 p-3 space-y-2 translate-y-2 opacity-0 group-hover/item:translate-y-0 group-hover/item:opacity-100 transition-all duration-300">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-1.5 text-white/80">
                                                        <Clock className="h-3 w-3" />
                                                        <span className="text-[10px] font-mono font-bold">{kf.duration}s</span>
                                                    </div>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-6 w-6 rounded-full hover:bg-red-500/20 hover:text-red-400 text-white/40"
                                                        onClick={(e) => { e.stopPropagation(); deleteKeyframe(kf.id); }}
                                                    >
                                                        <Trash2 className="h-3 w-3" />
                                                    </Button>
                                                </div>

                                                {/* Hidden Slider until hover */}
                                                <div onClick={(e) => e.stopPropagation()} className="pt-1">
                                                    <Slider
                                                        min={0.5} max={10} step={0.5}
                                                        value={[kf.duration]}
                                                        onValueChange={([val]) => updateKeyframeDuration(kf.id, val)}
                                                        className="h-1.5"
                                                    />
                                                </div>
                                            </div>

                                            {/* Active Indicator */}
                                            {activeKeyframeId === kf.id && (
                                                <div className="absolute inset-0 rounded-2xl ring-2 ring-inset ring-blue-500/50 pointer-events-none animate-pulse-slow" />
                                            )}
                                        </div>

                                        {/* Connector Line */}
                                        {index < keyframes.length - 1 && (
                                            <div className="absolute -right-4 top-1/2 -translate-y-1/2 w-8 h-[2px] bg-gradient-to-r from-white/20 to-transparent pointer-events-none z-[-1]" />
                                        )}
                                    </div>
                                ))}

                                <div className="w-12 shrink-0" /> {/* End padding */}
                            </div>
                            <ScrollBar orientation="horizontal" className="h-2.5 m-1 rounded-full bg-white/5 hover:bg-white/10" />
                        </ScrollArea>
                    )}
                </div>
            </div>
        </div>
    );
}
