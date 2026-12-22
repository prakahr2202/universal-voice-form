/**
 * Universal Voice Form (universal-voice-form)
 * Zero-AI, deterministic client-side voice form filling engine.
 */

// Import styles for Rollup/Vite asset extraction
import './components/VoiceForm.css';

// React Components
export { VoiceForm } from './components/VoiceForm.jsx';
export { VoiceInputButton } from './components/VoiceInputButton.jsx';
export { InlineVoiceInput } from './components/InlineVoiceInput.jsx';
export { VoiceFormField } from './components/VoiceFormField.jsx';
export { ProgressBar } from './components/ProgressBar.jsx';
export { QuestionDisplay } from './components/QuestionDisplay.jsx';
export { ReviewScreen } from './components/ReviewScreen.jsx';
export { RemoteMicModal } from './components/RemoteMicModal.jsx';
export { RemoteMicView } from './components/RemoteMicView.jsx';

// Standalone HTML / PHP / CDN Single-Line Integration & Web Component
export { attach, injectStyles } from './standalone/attach.js';

// Remote Mobile Microphone Pairing
export { RemoteMicBridge } from './remote/RemoteMicBridge.js';

// Core Engines and Dialogue Runtime
export { FormEngine, ENGINE_STATES } from './engine/FormEngine.js';
export { MultiTabManager } from './engine/MultiTabManager.js';
export { VoiceCommandHandler, VOICE_COMMANDS } from './engine/VoiceCommandHandler.js';
export { PoliceLexicon, CG_DISTRICTS, POLICE_VOCABULARY } from './engine/PoliceLexicon.js';
export { FormSession } from './session/FormSession.js';
export { FormDetector, FormNotFoundError } from './detection/FormDetector.js';
export { HTMLFormDetector } from './detection/HTMLFormDetector.js';
export { FieldClassifier } from './understanding/FieldClassifier.js';
export { SEMANTIC_TYPES, FIELD_DICTIONARY } from './understanding/FieldDictionary.js';
export { ConfidenceManager, CONFIDENCE_LEVELS } from './understanding/ConfidenceManager.js';
export { QuestionGenerator } from './engine/QuestionGenerator.js';
export { AnswerProcessor } from './engine/AnswerProcessor.js';
export { FieldValidator, VALIDATION_ERRORS } from './validation/FieldValidator.js';
export { FormFiller } from './engine/FormFiller.js';

// Language and Internationalization
export { LanguageManager, SUPPORTED_LANGUAGES, SPEECH_LOCALES } from './language/LanguageManager.js';
export {
  PROMPT_TEMPLATES,
  FALLBACK_TEMPLATES,
  SUBTEXT_TEMPLATES,
  SELECT_TEMPLATES,
  SYSTEM_MESSAGES
} from './language/translations.js';

// Speech Subsystem & Formatting
export { SpeechToText } from './speech/SpeechToText.js';
export { TextToSpeech } from './speech/TextToSpeech.js';
export { SpeechAdapter } from './speech/SpeechAdapter.js';
export {
  SpeechFormatter,
  PUNCTUATION_MAP,
  ONES_DICTIONARY,
  TENS_DICTIONARY,
  SCALES_DICTIONARY
} from './speech/SpeechFormatter.js';

// React Hooks
export { useVoiceInput } from './hooks/useVoiceInput.js';
export { useVoiceForm } from './hooks/useVoiceForm.js';

// Default Export
import { VoiceForm } from './components/VoiceForm.jsx';
export default VoiceForm;

