import { useEffect, useRef, useState } from "react";

const LANGUAGE_OPTIONS = [
  { code: "en-US", label: "English" },
  { code: "es-ES", label: "Spanish" },
  { code: "hi-IN", label: "Hindi" },
  { code: "ar-SA", label: "Arabic" },
];

export default function Home() {
  const [inputLang, setInputLang] = useState("en-US");
  const [outputLang, setOutputLang] = useState("es-ES");
  const [originalText, setOriginalText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [error, setError] = useState("");
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = inputLang;

        recognition.onresult = (event) => {
          let text = "";
          for (let i = 0; i < event.results.length; i++) {
            text += event.results[i][0].transcript + " ";
          }
          setOriginalText(text.trim());
        };

        recognition.onerror = (event) => {
          console.error("Speech recognition error:", event.error);
          setError("Speech recognition error: " + event.error);
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      }
    }
  }, [inputLang]);

  const handleStartListening = () => {
    setError("");
    if (!recognitionRef.current) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }
    recognitionRef.current.lang = inputLang;
    recognitionRef.current.start();
    setIsListening(true);
  };

  const handleStopListening = () => {
    setError("");
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  const handleTranslate = async () => {
    setError("");
    setTranslatedText("");
    if (!originalText.trim()) {
      setError("Please speak or type something to translate.");
      return;
    }
    setIsTranslating(true);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: originalText,
          sourceLang: inputLang,
          targetLang: outputLang,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Translation failed. Please try again.");
      }
      const data = await res.json();
      setTranslatedText(data.translation || "");
    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong.");
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSpeakTranslated = () => {
    setError("");
    if (!translatedText.trim()) {
      setError("Nothing to speak. Please translate some text first.");
      return;
    }
    if (typeof window === "undefined" || !window.speechSynthesis) {
      setError("Speech synthesis is not supported in this browser.");
      return;
    }
    const utterance = new SpeechSynthesisUtterance(translatedText);
    utterance.lang = outputLang;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center px-4 py-6">
      <header className="w-full max-w-4xl flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-sky-700">
            Nao Health Translator
          </h1>
          <p className="text-slate-600 text-sm sm:text-base">
            Real-time multilingual communication between patients and providers.
          </p>
        </div>
        <div className="flex gap-2 mt-3 sm:mt-0">
          <div className="flex flex-col text-xs text-slate-600">
            <span>Input language</span>
            <select
              className="border rounded-md px-2 py-1 bg-white"
              value={inputLang}
              onChange={(e) => setInputLang(e.target.value)}
            >
              {LANGUAGE_OPTIONS.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col text-xs text-slate-600">
            <span>Output language</span>
            <select
              className="border rounded-md px-2 py-1 bg-white"
              value={outputLang}
              onChange={(e) => setOutputLang(e.target.value)}
            >
              {LANGUAGE_OPTIONS.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <main className="w-full max-w-4xl flex-1 flex flex-col gap-4">
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-medium text-slate-800 text-sm">
                Original transcript
              </h2>
              <span className="text-[11px] text-slate-500">
                {LANGUAGE_OPTIONS.find((l) => l.code === inputLang)?.label}
              </span>
            </div>
            <textarea
              className="flex-1 border rounded-md px-3 py-2 text-sm resize-none outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
              rows={6}
              value={originalText}
              onChange={(e) => setOriginalText(e.target.value)}
              placeholder="Start speaking or type the patient/provider message here..."
            />
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-medium text-slate-800 text-sm">
                Translated transcript
              </h2>
              <span className="text-[11px] text-slate-500">
                {LANGUAGE_OPTIONS.find((l) => l.code === outputLang)?.label}
              </span>
            </div>
            <div className="flex-1 border rounded-md px-3 py-2 text-sm bg-slate-50 overflow-y-auto whitespace-pre-wrap">
              {translatedText || (
                <span className="text-slate-400">
                  Translation will appear here.
                </span>
              )}
            </div>
          </div>
        </section>

        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex gap-2">
            {!isListening ? (
              <button
                onClick={handleStartListening}
                className="inline-flex items-center gap-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium px-4 py-2"
              >
                🎤 Start listening
              </button>
            ) : (
              <button
                onClick={handleStopListening}
                className="inline-flex items-center gap-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium px-4 py-2"
              >
                ⛔ Stop
              </button>
            )}

            <button
              onClick={handleTranslate}
              disabled={isTranslating}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-medium px-4 py-2"
            >
              {isTranslating ? "Translating..." : "🌐 Translate"}
            </button>

            <button
              onClick={handleSpeakTranslated}
              className="inline-flex items-center gap-1 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-2"
            >
              🔊 Speak
            </button>
          </div>

          <p className="text-[11px] text-slate-500 max-w-xs">
            Voice stays in the browser. Only anonymized text is sent securely to
            the translation AI.
          </p>
        </section>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm px-3 py-2 rounded-md">
            {error}
          </div>
        )}

        <section className="mt-2 text-[11px] text-slate-500">
          <p>
            This is a prototype and does not replace professional medical
            interpretation. Do not store patient identifiers in the text.
          </p>
        </section>
      </main>
    </div>
  );
}
