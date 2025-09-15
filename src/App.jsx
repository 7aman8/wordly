import React, { useState, useEffect } from 'react';
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Sparkles, Copy } from 'lucide-react';
import { enhanceTextWithLLM } from './lib/llm';
import logo from './assets/logo.svg';
import "./index.css";

function App() {
  const [text, setText] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [readingTimeMin, setReadingTimeMin] = useState(0);
  const [readingTimeSec, setReadingTimeSec] = useState(0);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [observerEnabled, setObserverEnabled] = useState(true);

  useEffect(() => {
    // Load the observer state from storage
    chrome.storage.local.get(['observerEnabled'], (result) => {
      if (result.observerEnabled !== undefined) {
        setObserverEnabled(result.observerEnabled);
      }
    });
  }, []);

  const updateMetrics = (newText) => {
    const words = newText.trim().split(/\s+/).filter(Boolean);
    const count = words.length;
    setWordCount(count);

    const readingTime = count / 200; // Assuming 200 words per minute
    const totalSeconds = readingTime * 60;

    if (totalSeconds < 60) {
      setReadingTimeMin(0);
      setReadingTimeSec(Math.round(totalSeconds));
    } else {
      setReadingTimeMin(Math.floor(readingTime));
      setReadingTimeSec(Math.round((readingTime % 1) * 60));
    }
  };

  const handleTextChange = (e) => {
    const newText = e.target.value;
    setText(newText);
    updateMetrics(newText);
  };

  const handleEnhance = () => {
    if (text) {
      enhanceTextWithLLM(text);
    }
  };

  const handleToggleObserver = (enabled) => {
    setObserverEnabled(enabled);
    chrome.storage.local.set({ observerEnabled: enabled });
    // Send a message to the content script to toggle the observer
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0] && tabs[0].id) {
            chrome.tabs.sendMessage(tabs[0].id, {
                action: "toggleObserver",
                enabled: enabled
            });
        }
    });
  };

  return (
    <div className="w-[400px] rounded-full bg-white p-4 font-mono">
      <header className="flex items-center justify-center mb-4">
        <img src={logo} alt="Wordly Logo" className="w-12 h-12 mr-2" />
        <h1 className="text-2xl font-bold font-mono text-gray-800">Wordly</h1>
      </header>

      <main className=' rounded-2xl '>
        <div className="relative w-full max-h-[200px]">
          <Textarea
            className="w-full max-h-[200px] p-4 border rounded-lg text-[12px] font-mono resize-none focus:ring-2 focus:ring-indigo-500"
            rows={10}
            value={text}
            onChange={handleTextChange}
            placeholder="Start writing, pasting, or dragging text here..."
          />
          
          {/* Copy button in bottom-right */}
          <button
            onClick={() => navigator.clipboard.writeText(text)}
            className="absolute bottom-2 right-2 p-1 rounded bg-white text-black transition"
          >
            <Copy size={16} />
          </button>
        </div>

        <div className="flex items-center justify-between mt-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="observer-toggle"
                    checked={observerEnabled}
                    onCheckedChange={handleToggleObserver}
                  />
                  <label htmlFor="observer-toggle" className="text-sm font-mono font-medium text-zinc-800">
                    Observer
                  </label>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Toggle the on-page metrics and enhancer.</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <div className="flex flex-row items-center justify-end space-x-4">
            <span className="text-zinc-700 font-mono">Words: {wordCount}</span>
            <span className="text-zinc-500 font-mono">
              ⏱ {readingTimeMin > 0 && `${readingTimeMin}m `}{readingTimeSec}s
            </span>
            <button
              onClick={handleEnhance}
              disabled={isEnhancing || !text}
              className="flex flex-row items-center gap-1 py-1 px-3 rounded-lg font-medium font-mono text-white bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 border-none cursor-pointer disabled:opacity-50"
            >
              <Sparkles size={16} />
              {isEnhancing ? 'Enhancing...' : 'Enhance'}
            </button>
          </div>
        </div>
      </main>

    </div>
  );
}

export default App;