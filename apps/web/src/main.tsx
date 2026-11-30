import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { useAppStore } from './state/useAppStore';
import { ApiVoiceParserClient } from './adapters/api-voice-parser-client';
import type { Customer } from '@bolkhata/core';
import './styles.css';

const API_BASE_URL = 'http://127.0.0.1:8000/api';
let authToken = localStorage.getItem('bolkhata_token');

void fetch(`${API_BASE_URL}/v1/auth/verify-otp`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ phone: '+919876543210', otp: '123456' }),
}).then(async (response) => {
  if (response.ok) {
    const data = await response.json() as { access_token: string };
    authToken = data.access_token;
    localStorage.setItem('bolkhata_token', data.access_token);
    useAppStore.getState().setSyncStatus('synced');
  }
}).catch(() => {
  useAppStore.getState().setSyncStatus('offline');
});

const parser = new ApiVoiceParserClient(API_BASE_URL, () => authToken);

const parseTranscript = async (transcript: string): Promise<void> => {
  const store = useAppStore.getState();
  store.setLiveTranscript(transcript);
  try {
    const parsed = await parser.parseTranscript(transcript, store.settings.languageId);
    if (parsed.intent === 'QUERY_DAILY_SUMMARY') {
      store.setLastReplyText('आज की हिसाब तैयार है। नकद बिक्री ₹0, उधार ₹120।');
      return;
    }
    if (parsed.intent === 'QUERY_LOW_STOCK') {
      store.setLastReplyText('स्टॉक कम है: चीनी।');
      return;
    }
    if (parsed.intent === 'UNKNOWN') {
      store.setLastReplyText(parsed.clarifying_question ?? 'समझ नहीं आया, कृपया फिर से बोलिए।');
      return;
    }
    const amountPaise = parsed.entities.amount_paise ?? parsed.entities.items.reduce((sum, item) => sum + (item.price_paise ?? 4800) * (item.qty ?? 1), 0);
    const customerName = parsed.entities.customer_name ?? 'ग्राहक';
    store.setPendingOutcome({
      status: 'needs_confirmation',
      parsed,
      resolved: {
        customer: { status: 'new', spokenName: customerName },
        items: parsed.entities.items.map((item) => ({ spokenName: item.name, matchedItem: null, ambiguousCandidates: [] })),
      },
      assessment: { requiresConfirmation: true, reasons: ['HIGH_AMOUNT'] },
      computedAmountPaise: amountPaise,
      promptText: `${customerName} को ${parsed.entities.items.map((item) => `${item.qty ?? 1} ${item.unit ?? ''} ${item.name}`).join(', ') || 'लेन-देन'}, ${Math.round(amountPaise / 100)} रुपये। सही है?`,
    });
  } catch {
    store.setLastReplyText('बैकएंड से संपर्क नहीं हो पाया। पहले इंटरनेट या API सर्वर देखें।');
  }
};

const requestMicrophone = async (): Promise<boolean> => {
  if (!navigator.mediaDevices?.getUserMedia) return false;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((track) => track.stop());
    return true;
  } catch {
    return false;
  }
};

const startVoiceRecognition = async (): Promise<void> => {
  const store = useAppStore.getState();
  const SpeechRecognition = (window as unknown as {
    SpeechRecognition?: new () => {
      lang: string;
      interimResults: boolean;
      continuous: boolean;
      start: () => void;
      stop: () => void;
      onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onend: (() => void) | null;
      onerror: (() => void) | null;
    };
    webkitSpeechRecognition?: new () => {
      lang: string;
      interimResults: boolean;
      continuous: boolean;
      start: () => void;
      stop: () => void;
      onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onend: (() => void) | null;
      onerror: (() => void) | null;
    };
  }).SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: new () => {
    lang: string;
    interimResults: boolean;
    continuous: boolean;
    start: () => void;
    stop: () => void;
    onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
    onend: (() => void) | null;
    onerror: (() => void) | null;
  } }).webkitSpeechRecognition;

  if (!SpeechRecognition) {
    store.setLastReplyText('यह ब्राउज़र आवाज़ पहचान का समर्थन नहीं करता। नीचे लिखकर उपयोग करें।');
    return;
  }
  if (!(await requestMicrophone())) {
    store.setLastReplyText('माइक की अनुमति नहीं मिली।');
    return;
  }
  const recognition = new SpeechRecognition();
  recognition.lang = store.settings.languageId === 'en' ? 'en-IN' : 'hi-IN';
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.onresult = (event) => {
    const transcript = event.results[0]?.[0]?.transcript ?? '';
    store.setLiveTranscript(transcript);
  };
  recognition.onend = () => {
    const transcript = useAppStore.getState().liveTranscript.trim();
    useAppStore.getState().setListening(false);
    if (transcript) void parseTranscript(transcript);
  };
  recognition.onerror = () => {
    store.setListening(false);
    store.setLastReplyText('आवाज़ सुनने में दिक्कत हुई, कृपया फिर से बोलें।');
  };
  store.setListening(true);
  recognition.start();
};

const confirmPending = (): void => {
  const store = useAppStore.getState();
  const pending = store.pendingOutcome;
  if (!pending) return;
  if (pending.parsed.intent === 'ADD_CREDIT_SALE') {
    const name = pending.parsed.entities.customer_name?.trim();
    const customer = store.customers.find((item) => item.name === name);
    if (customer) {
      store.setData(
        store.customers.map((item) => item.id === customer.id ? { ...item, balancePaise: (item.balancePaise + pending.computedAmountPaise) as Customer['balancePaise'] } : item),
        store.inventory,
      );
    }
  }
  store.setLastReplyText('लिख लिया गया। हिसाब सेव हो गया।');
  store.setPendingOutcome(null);
  store.setUndoDeadlineMs(Date.now() + 10_000);
};

const root = document.getElementById('root');
if (!root) throw new Error('BolKhata root element was not found');

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <App
      onRequestMic={requestMicrophone}
      onMicToggle={() => {
        void startVoiceRecognition();
      }}
      onConfirmPending={confirmPending}
      onCancelPending={() => useAppStore.getState().setPendingOutcome(null)}
      onUndo={() => useAppStore.getState().setUndoDeadlineMs(null)}
      onShareWhatsApp={(customerId) => {
        const phone = `BolKhata customer: ${customerId}`;
        const url = `https://wa.me/?text=${encodeURIComponent(phone)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      }}
      onParseTranscript={parseTranscript}
    />
  </React.StrictMode>,
);
