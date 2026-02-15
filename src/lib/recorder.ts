
export class CanvasRecorder {
    private mediaRecorder: MediaRecorder | null = null;
    private recordedChunks: Blob[] = [];
    private stream: MediaStream | null = null;
    private canvas: HTMLCanvasElement;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
    }

    start(fps: number = 60, mbps: number = 25) {
        this.recordedChunks = [];

        // Capture stream at desired FPS
        try {
            this.stream = this.canvas.captureStream(fps);
        } catch (e) {
            console.error("captureStream not supported", e);
            throw new Error("Screen recording not supported in this browser");
        }

        // Setup MediaRecorder options
        const mimeTypes = [
            "video/webm;codecs=vp9",
            "video/webm;codecs=vp8",
            "video/webm"
        ];

        const mimeType = mimeTypes.find(type => MediaRecorder.isTypeSupported(type)) || "video/webm";

        const options: MediaRecorderOptions = {
            mimeType,
            videoBitsPerSecond: mbps * 1000 * 1000 // Mbps to bps
        };

        try {
            this.mediaRecorder = new MediaRecorder(this.stream, options);
        } catch (e) {
            console.error("MediaRecorder creation failed", e);
            this.mediaRecorder = new MediaRecorder(this.stream); // Fallback to defaults
        }

        if (!this.mediaRecorder) return;

        this.mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                this.recordedChunks.push(event.data);
            }
        };

        this.mediaRecorder.start();
    }

    stop(): Promise<Blob> {
        return new Promise((resolve, reject) => {
            if (!this.mediaRecorder) {
                reject(new Error("Recorder not started"));
                return;
            }

            this.mediaRecorder.onstop = () => {
                const blob = new Blob(this.recordedChunks, {
                    type: this.mediaRecorder?.mimeType || "video/webm"
                });
                this.recordedChunks = [];
                resolve(blob);
            };

            this.mediaRecorder.stop();

            // Stop all tracks to release resources
            if (this.stream) {
                this.stream.getTracks().forEach(track => track.stop());
            }
        });
    }

    static download(blob: Blob, filename: string) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        document.body.appendChild(a);
        a.style.display = "none";
        a.href = url;
        a.download = filename;
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    }
}
