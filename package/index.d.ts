import React from 'react';

export interface VoiceFormProps {
  /** Form DOM selector (e.g. '#my-form') or HTMLFormElement or React ref */
  form?: string | HTMLElement | React.RefObject<any>;
  /** Canonical source definition */
  source?: {
    type: 'html' | 'json';
    element?: string | HTMLElement;
    schema?: any;
  };
  /** Spoken language: 'en', 'hi', or 'hinglish' */
  language?: 'en' | 'hi' | 'hinglish' | 'auto';
  /** Dictation mode: 'interview' (spoken Q&A) or 'rapid' (fast auto-jump dictation) */
  mode?: 'interview' | 'rapid';
  /** Floating trigger position */
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  /** Theme: 'light' or 'dark' */
  theme?: 'light' | 'dark' | 'auto';
  /** Automatically open QR modal on first mic click */
  autoShowQrOnMic?: boolean;
  /** Callback fired when auto-shifting to the next tab */
  onTabChange?: (tabIndex: number) => void;
  /** Callback fired whenever any field is filled */
  onFieldFilled?: (fieldId: string, value: any) => void;
  /** Callback fired when all form questions are completed */
  onComplete?: (data: any) => void;
  /** Callback fired on error */
  onError?: (error: any) => void;
  /** Callback fired when language changes */
  onLanguageChange?: (lang: string) => void;
}

export declare const VoiceForm: React.FC<VoiceFormProps>;

export interface UseVoiceInputOptions {
  language?: string;
  autoPunctuation?: boolean;
  smartNumbers?: boolean;
  continuous?: boolean;
  autoRestart?: boolean;
}

export interface UseVoiceInputReturn {
  isListening: boolean;
  isSupported: boolean;
  error: string | null;
  transcript: string;
  interimTranscript: string;
  startListening: () => void;
  stopListening: () => void;
  toggleListening: () => void;
  clearTranscript: () => void;
  setBaseText: (text: string) => void;
  setTranscript: (text: string) => void;
}

export declare function useVoiceInput(options?: UseVoiceInputOptions): UseVoiceInputReturn;

export interface UseVoiceFormOptions {
  language?: 'en' | 'hi' | 'hinglish' | 'auto';
  autoStart?: boolean;
  onFieldFilled?: (fieldId: string, value: any, field?: any) => void;
  onComplete?: (data: any) => void;
  onError?: (error: any) => void;
  onStateChange?: (state: string) => void;
}

export interface UseVoiceFormReturn {
  start: () => void;
  stop: () => void;
  pause: () => void;
  resume: () => void;
  repeat: () => void;
  skip: () => void;
  setAnswer: (fieldId: string, value: any) => void;
  state: string;
  isListening: boolean;
  isSpeaking: boolean;
  currentQuestion: any;
  currentField: any;
  progress: { current: number; total: number };
  answers: Record<string, any>;
  isSupported: boolean;
}

export declare function useVoiceForm(
  formTarget: string | HTMLElement | React.RefObject<any>,
  options?: UseVoiceFormOptions
): UseVoiceFormReturn;

export interface InlineVoiceInputProps {
  targetInputRef?: React.RefObject<HTMLInputElement | HTMLTextAreaElement>;
  language?: string;
  autoPunctuation?: boolean;
  smartNumbers?: boolean;
  className?: string;
  onTranscriptChange?: (text: string) => void;
}

export declare const InlineVoiceInput: React.FC<InlineVoiceInputProps>;

export interface RemoteMicViewProps {
  sessionId: string;
}

export declare const RemoteMicView: React.FC<RemoteMicViewProps>;

export interface AttachOptions {
  mode?: 'interview' | 'rapid';
  language?: 'en' | 'hi' | 'hinglish';
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  theme?: 'light' | 'dark' | 'auto';
  autoShowQrOnMic?: boolean;
  onFieldFilled?: (fieldId: string, value: any) => void;
  onComplete?: (data: any) => void;
  onError?: (err: any) => void;
}

export interface AttachController {
  destroy: () => void;
  setMode: (mode: 'interview' | 'rapid') => void;
}

/**
 * Attaches Universal Voice Form to any HTML form in vanilla HTML, PHP, JSP, ASP.NET:
 * UniversalVoiceForm.attach('#my-form', { mode: 'rapid' });
 */
export declare function attach(target: string | HTMLElement, options?: AttachOptions): AttachController | null;

/**
 * Injects required styles into <head>
 */
export declare function injectStyles(): void;

export declare function remoteMicPlugin(): any;

declare global {
  interface Window {
    UniversalVoiceForm?: {
      attach: typeof attach;
      injectStyles: typeof injectStyles;
      VoiceForm: typeof VoiceForm;
    };
  }
}

export default VoiceForm;

