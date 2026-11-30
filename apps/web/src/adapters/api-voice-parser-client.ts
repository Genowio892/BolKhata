import { API_REQUEST_TIMEOUT_MS, VoiceIntentResultSchema, type VoiceIntentResult, type VoiceParserClient } from '@bolkhata/core';

export class ApiVoiceParserClient implements VoiceParserClient {
  constructor(private readonly apiBaseUrl: string, private readonly getToken: () => string | null) {}

  async parseTranscript(transcript: string, langId: string): Promise<VoiceIntentResult> {
    const token = this.getToken();
    const res = await fetch(`${this.apiBaseUrl}/v1/voice/parse-text`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ transcript, lang_id: langId }),
      signal: AbortSignal.timeout(API_REQUEST_TIMEOUT_MS)
    });
    if (!res.ok) throw new Error(`Voice parse failed (${String(res.status)})`);
    return VoiceIntentResultSchema.parse(await res.json());
  }

  async parseAudio(audioBlob: Blob, _mimeType: string, langId: string): Promise<VoiceIntentResult> {
    const token = this.getToken();
    const form = new FormData();
    form.append('audio', audioBlob, 'clip.webm');
    form.append('lang_id', langId);
    const res = await fetch(`${this.apiBaseUrl}/v1/voice/parse-audio`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
      signal: AbortSignal.timeout(API_REQUEST_TIMEOUT_MS)
    });
    if (!res.ok) throw new Error(`Audio parse failed (${String(res.status)})`);
    return VoiceIntentResultSchema.parse(await res.json());
  }
}
