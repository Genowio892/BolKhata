import { AUDIO_SAMPLE_RATE_HZ, MAX_AUDIO_CLIP_SECONDS, type SpeechCaptureResult, type SpeechInputAdapter } from '@bolkhata/core';

export class WebAudioClipInputAdapter implements SpeechInputAdapter {
  readonly mode = 'audio_clip' as const;
  private recorder: MediaRecorder | null = null;
  private chunks: BlobPart[] = [];
  private stream: MediaStream | null = null;
  private startedAt = 0;
  private autoStopTimer: number | null = null;

  async isSupported(): Promise<boolean> { return typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia); }
  async requestPermission(): Promise<boolean> {
    try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); s.getTracks().forEach((t) => t.stop()); return true; }
    catch { return false; }
  }
  async startListening(): Promise<void> {
    this.chunks = [];
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, sampleRate: AUDIO_SAMPLE_RATE_HZ, echoCancellation: true } });
    const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : 'audio/webm';
    this.recorder = new MediaRecorder(this.stream, { mimeType });
    this.recorder.ondataavailable = (e) => { if (e.data.size > 0) this.chunks.push(e.data); };
    this.startedAt = Date.now();
    this.recorder.start(250);
    this.autoStopTimer = window.setTimeout(() => { void this.stopListening(); }, MAX_AUDIO_CLIP_SECONDS * 1000);
  }
  async stopListening(): Promise<SpeechCaptureResult> {
    if (this.autoStopTimer !== null) { clearTimeout(this.autoStopTimer); this.autoStopTimer = null; }
    const recorder = this.recorder;
    if (!recorder || recorder.state === 'inactive') return { durationMs: 0 };
    return new Promise((resolve) => {
      recorder.onstop = () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const audioBlob = new Blob(this.chunks, { type: mimeType });
        this.cleanup();
        resolve({ audioBlob, mimeType, durationMs: Date.now() - this.startedAt });
      };
      recorder.stop();
    });
  }
  async cancel(): Promise<void> { this.cleanup(); }
  private cleanup(): void { this.stream?.getTracks().forEach((t) => t.stop()); this.stream = null; this.recorder = null; }
}
