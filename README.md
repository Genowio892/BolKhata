# BolKhata 🎙️ | Voice-First Bookkeeping for India's Kirana Stores

**BolKhata** is a hands-free, vernacular voice assistant for bookkeeping and inventory, built for India's small shopkeepers. No typing, no menus, no English required. Press one big button, speak in your own language, and the ledger updates itself.

> *"Ramesh wa 2 kil wa Chawal Lai Gawa"*: records Ramesh's credit (udhaar), deducts 2 kg of rice from stock, and can send a WhatsApp receipt.

## Why it exists
Over 60 million MSMEs still use handwritten notebooks. Existing apps demand typing and formal literacy, which is impractical during rush hour and hard for elderly or impaired users.

## Features
- Voice entries for credit, cash sales, and restocks
- Spoken answers: *"How much credit is pending this week?"*
- Dozens of languages and dialects: Hindi, Hinglish, Marathi, Tamil, Telugu, Bengali, Urdu, Punjabi, Gujarati, Bhojpuri, Marwadi, Konkani, and more
- Spoken amounts via [`indic-numtowords`](https://github.com/AI4Bharat/indic-numtowords)
- Confirm-before-save and 30-second undo
- Offline-first, with WhatsApp receipts
- Large-button, accessible UI designed for shop owners

## Tech stack
React, TypeScript, Vite (PWA), Capacitor, FastAPI, Gemini, Dexie, and Postgres, hosted on Vercel. One codebase powers both web and mobile.

## Status
Early development. Contributions, dialect samples, and shopkeeper feedback are welcome.

**License:** MIT

This is about 200 words. For GitHub's one-line repo description field, use: *"Hands-free vernacular voice bookkeeping and inventory assistant for Indian kirana shops. PWA + mobile."*
