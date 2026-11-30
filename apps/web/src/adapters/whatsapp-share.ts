import type { Customer, ShareAdapter, SharePayload } from '@bolkhata/core';
import { getLanguageOrDefault } from '@bolkhata/i18n';

export function buildWhatsAppReceiptText(customer: Customer, langId: string): string {
  const rupees = Math.round(Math.abs(customer.balancePaise) / 100);
  const baseLang = getLanguageOrDefault(langId).parent_language ?? langId;
  if (baseLang === 'en') return `Namaste ${customer.name}, your BolKhata balance is Rs ${rupees}. Thank you!`;
  if (baseLang === 'mr') return `नमस्कार ${customer.name}, तुमची बोलखाता बाकी ₹${rupees} आहे. धन्यवाद!`;
  return `नमस्ते ${customer.name} जी, बोलखाता में आपका बकाया ₹${rupees} है। धन्यवाद!`;
}

export class WebShareAdapter implements ShareAdapter {
  async shareWhatsApp(payload: SharePayload): Promise<boolean> {
    const cleanPhone = payload.phone?.replace(/\D/g, '') ?? '';
    const encoded = encodeURIComponent(payload.text);
    const url = cleanPhone ? `https://wa.me/${cleanPhone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
    if (typeof window !== 'undefined') { window.open(url, '_blank', 'noopener,noreferrer'); return true; }
    return false;
  }
  async shareFile(fileName: string, blob: Blob): Promise<boolean> {
    if (typeof navigator !== 'undefined' && navigator.share) {
      await navigator.share({ title: fileName, files: [new File([blob], fileName, { type: blob.type })] });
      return true;
    }
    return false;
  }
}
