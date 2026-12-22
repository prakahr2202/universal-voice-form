# Universal Voice Form (`universal-voice-form`)

> **"Don't Fill Forms. Just Talk."**  
> An enterprise-grade, zero-AI, client-side React and JavaScript SDK that transforms static forms into dynamic, trilingual, voice-guided interactive dialogues.

---

## 🌟 Enterprise Highlights

* **Zero AI / Zero Operational Cost:** Eliminates all third-party LLMs (OpenAI, Gemini), cloud speech fees, and server roundtrips. Runs 100% deterministically in the client browser using Web Speech APIs.
* **Universal Drop-In (Zero Host Modification):** Point `<VoiceForm form="#myForm" />` to ANY existing form. React 16–19 synthetic events (`_valueTracker`), Vue, Angular, and Vanilla JS forms update state natively without needing custom `onChange` glue code.
* **Multi-Tab & Multi-Step Auto-Shift:** Seamlessly transitions across 3, 5, or more tabs/steps in wizard and complex forms (e.g. Tab 1 $\rightarrow$ Tab 2 $\rightarrow$ Tab 3) with vocal section completion cues, active tab highlighting, and voice tab commands (*"अगला टैब"*, *"पिछला टैब"*).
* **Conversational Voice Self-Correction:** Corrects mistakes naturally in real time (e.g. *"Nahi, Rajesh nahi Ramesh"* $\rightarrow$ *"Ramesh"*, *"Number 9826 nahi 9827 hai"* $\rightarrow$ *"9827"*).
* **Mobile Wireless Mic Companion & Tap-to-Edit:** Scan a QR code on any smartphone to turn the phone into a handheld dictaphone terminal with dual-channel WebSocket + HTTP relay, vocalized TTS questions, and one-tap live transcript editing with keyboard/voice.
* **Acoustic & Spoken Delimiter Normalization:** Converts spoken "by", "की", "में", "बटे", "slash" between numbers into clean standard formats (e.g. *"24 by 32"* $\rightarrow$ `24/32`, *"45 ki 2024"* $\rightarrow$ `45/2024`, *"223 by 2027"* $\rightarrow$ `223/2027`).
* **Headless Hook (`useVoiceForm`):** Build completely custom UI with programmatic control (`start`, `stop`, `pause`, `repeat`, `skip`, `setAnswer`, `progress`, `answers`).
* **Trilingual Phonetic Engine:** Seamlessly handles Hindi (`hi-IN`), Indian English (`en-IN`), and Romanized Hinglish with automatic phonetic transliteration (Devanagari $\leftrightarrow$ Latin), consonant fingerprinting, and fuzzy synonym matching.
* **Enterprise Privacy:** Spoken audio never leaves the officer's device sandbox. Fully compliant with law-enforcement and governmental air-gapped deployments.

---

## 📦 Installation

```bash
npm install universal-voice-form
# or
yarn add universal-voice-form
```

---

## 🚀 Quick Start (2 Methods)

### Method 1: Drop-In React Component (`<VoiceForm />`)

Simply place `<VoiceForm />` inside your page. It automatically scans your form inputs, selects, textareas, and radios, asks questions sequentially, and fills fields live:

```jsx
import React, { useState } from 'react';
import { VoiceForm } from 'universal-voice-form';
import 'universal-voice-form/dist/style.css';

export function RegistrationForm() {
  const [name, setName] = useState('');
  const [district, setDistrict] = useState('');

  return (
    <div>
      <form id="reg-form">
        <label>Full Name</label>
        <input name="name" value={name} onChange={(e) => setName(e.target.value)} />

        <label>District</label>
        <select name="district" value={district} onChange={(e) => setDistrict(e.target.value)}>
          <option value="">Select District</option>
          <option value="Raipur">Raipur</option>
          <option value="Bilaspur">Bilaspur</option>
          <option value="Durg">Durg</option>
        </select>
      </form>

      {/* Floating Voice Assistant */}
      <VoiceForm
        form="#reg-form"
        language="hi"
        position="bottom-right"
        onComplete={(data) => console.log('Completed:', data)}
      />
    </div>
  );
}
```

### Method 2: Headless Hook (`useVoiceForm`)

For fully customized button styling or headless workflows:

```jsx
import React from 'react';
import { useVoiceForm } from 'universal-voice-form';

export function CustomVoicePage() {
  const {
    start,
    stop,
    isListening,
    currentQuestion,
    progress,
    answers
  } = useVoiceForm('#my-form', {
    language: 'hi',
    autoStart: false
  });

  return (
    <div>
      <form id="my-form">
        <input name="applicant" placeholder="Applicant Name" />
      </form>

      <button onClick={start} disabled={isListening}>
        {isListening ? '🎙️ Listening...' : 'Start Voice Guide'}
      </button>

      {currentQuestion && (
        <p>Active Question: {currentQuestion.displayPrompt}</p>
      )}
    </div>
  );
}
```

---

## 📱 Mobile Wireless Microphone Pairing

Enable officers to scan a QR code on their smartphone to dictate answers hands-free:

### 1. Enable the Vite Plugin (in `vite.config.js`)

```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { remoteMicPlugin } from 'universal-voice-form/vite-plugin';

export default defineConfig({
  plugins: [react(), remoteMicPlugin()],
  resolve: {
    dedupe: ['react', 'react-dom']
  }
});
```

### 2. Render Mobile View in your App (e.g. `App.jsx`)

```jsx
import { RemoteMicView } from 'universal-voice-form';
import 'universal-voice-form/dist/style.css';

export function App() {
  const isPort5174 = typeof window !== 'undefined' && window.location.port === '5174';
  const isRemoteMode = new URLSearchParams(window.location.search).get('mode') === 'remote-mic' || isPort5174;

  if (isRemoteMode) {
    return <RemoteMicView />;
  }

  return <MainAppContent />;
}
```

---

## 🛠️ API Reference

### `<VoiceForm />` Props

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `form` | `string \| HTMLElement \| RefObject` | **Required** | CSS selector, DOM element, or React ref of the form |
| `language` | `'hi' \| 'en' \| 'hinglish' \| 'auto'` | `'hi'` | Initial speech & UI language |
| `position` | `'bottom-right' \| 'bottom-left' \| 'top-right' \| 'top-left' \| 'inline'` | `'bottom-right'` | Visual position of the floating trigger widget |
| `theme` | `'light' \| 'dark' \| 'auto'` | `'light'` | Color theme |
| `onTabChange` | `(tabIndex: number) => void` | `undefined` | Callback fired when auto-shifting to the next tab in multi-tab forms |
| `onFieldFilled` | `(fieldId: string, value: any) => void` | `undefined` | Callback fired when each individual field completes |
| `onComplete` | `(data: Record<string, any>) => void` | `undefined` | Callback fired upon dialogue completion & review confirmation |
| `onError` | `(err: { code: string, message: string }) => void` | `undefined` | Callback fired on recognition or validation errors |

### `useVoiceForm(target, options)` Hook API

Returns:
* `start()`: Starts scanning and voice dialogue.
* `stop()`: Halts dialogue and closes session.
* `pause()` / `resume()`: Temporarily freezes or resumes voice prompts.
* `repeat()`: Repeats current question aloud.
* `skip()`: Skips active optional field.
* `setAnswer(val)`: Manually programmatic fill for current field.
* `isListening`: Boolean state.
* `isSpeaking`: Boolean state.
* `currentQuestion`: Object containing `{ displayPrompt, spokenPrompt, subtext }`.
* `progress`: `{ current, total, percentage }`.
* `answers`: Key-value map of collected form data.

---

## 🧪 Testing & Verification

```bash
# Run Vitest unit tests (181 tests across 18 suites)
npm test

# Build production bundle & standalone dist
npm run build

# Generate distribution tarball (.tgz)
npm run pack
```

---

## 📄 License

MIT © Google Antigravity & Chhattisgarh Police / CRA Team
