/**
 * Smart Natural Voice Engine (Web Speech API) + Safe MediaRecorder & SpeechRecognition helpers.
 */

export function isTtsSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function scoreVoiceNaturalness(voice) {
  const name = (voice.name || '').toLowerCase();
  const lang = (voice.lang || '').toLowerCase();
  let score = 0;

  if (lang.startsWith('en-us') || lang.startsWith('en-gb')) score += 25;
  else if (lang.startsWith('en')) score += 15;
  else return -100;

  // Highest priority: Neural / Natural / Online cloud voices (Edge Aria/Jenny/Guy, Chrome Google US/UK)
  if (name.includes('natural')) score += 60;
  if (name.includes('neural')) score += 55;
  if (name.includes('online')) score += 45;
  if (name.includes('aria') || name.includes('jenny') || name.includes('guy') || name.includes('sonia')) {
    score += 35;
  }
  if (name.includes('google us english') || name.includes('google uk english')) score += 50;
  else if (name.includes('google')) score += 35;
  if (name.includes('enhanced') || name.includes('premium')) score += 30;
  if (name.includes('samantha') || name.includes('daniel') || name.includes('karen') || name.includes('moira')) {
    score += 25;
  }

  // Deprioritize robotic legacy desktop voices
  if (name.includes('espeak') || name.includes('david') || name.includes('zira') || name.includes('mark')) {
    score -= 10;
  }

  return score;
}

export function getRankedEnglishVoices() {
  if (!isTtsSupported()) return [];
  const voices = window.speechSynthesis.getVoices() || [];
  return voices
    .filter((v) => (v.lang || '').toLowerCase().startsWith('en'))
    .map((voice) => ({ voice, qualityScore: scoreVoiceNaturalness(voice) }))
    .sort((a, b) => b.qualityScore - a.qualityScore)
    .map((item) => item.voice);
}

export function stopSpeaking() {
  if (isTtsSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakText({ text, voiceURI = '', rate = 0.92, onStart, onEnd, onError }) {
  if (!isTtsSupported() || !text) {
    if (onError) onError('Speech synthesis is not supported in this browser.');
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const ranked = getRankedEnglishVoices();
  const chosen = ranked.find((v) => v.voiceURI === voiceURI) || ranked[0] || null;

  if (chosen) {
    utterance.voice = chosen;
    utterance.lang = chosen.lang;
  } else {
    utterance.lang = 'en-US';
  }

  utterance.rate = rate;
  utterance.pitch = 1.0;

  utterance.onstart = () => {
    if (onStart) onStart();
  };
  utterance.onend = () => {
    if (onEnd) onEnd();
  };
  utterance.onerror = (event) => {
    // Ignore normal interruption when user clicks replay
    if (event?.error === 'interrupted' || event?.error === 'canceled') {
      if (onEnd) onEnd();
      return;
    }
    if (onError) onError(event?.error || 'Audio playback error.');
  };

  window.speechSynthesis.speak(utterance);
}

export function getSupportedAudioMimeType() {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return '';
}

export function isSpeechRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function createSpeechRecognition({ lang = 'en-US', onResult, onEnd, onError }) {
  if (!isSpeechRecognitionSupported()) return null;

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRec();
  recognition.lang = lang;
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    let finalTranscript = '';
    let interimTranscript = '';

    for (let i = 0; i < event.results.length; i += 1) {
      const part = event.results[i][0]?.transcript || '';
      if (event.results[i].isFinal) {
        finalTranscript += `${part} `;
      } else {
        interimTranscript += `${part} `;
      }
    }

    if (onResult) {
      onResult({
        finalTranscript: finalTranscript.trim(),
        interimTranscript: interimTranscript.trim(),
        combined: `${finalTranscript} ${interimTranscript}`.trim(),
      });
    }
  };

  recognition.onerror = (event) => {
    if (onError) onError(event?.error || 'speech-error');
  };

  recognition.onend = () => {
    if (onEnd) onEnd();
  };

  return recognition;
}