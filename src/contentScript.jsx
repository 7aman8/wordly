import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { Sparkles, LoaderCircle } from 'lucide-react';

// --- Singleton Check ---
if (window.wordlyObserverInitialized) {
  // The script has already been injected and initialized. Do nothing.
} else {
  window.wordlyObserverInitialized = true;

  let observer;
  let observerEnabled = true;

  const startObserver = () => {
    if (observer) {
      observer.observe(document.body, { childList: true, subtree: true });
      // Also inject into existing elements on page load
      document.querySelectorAll('textarea, [contenteditable="true"]').forEach(injectUI);
    }
  };

  const removeInjectedUIs = () => {
    document.querySelectorAll('.thinkout-container').forEach(el => el.remove());
  };

  const stopObserver = () => {
    if (observer) {
      observer.disconnect();
    }
    removeInjectedUIs();
  };

  // Load initial state from storage
  chrome.storage.local.get(['observerEnabled'], (result) => {
    if (result.observerEnabled === false) {
      observerEnabled = false;
      stopObserver();
    } else {
      observerEnabled = true;
      startObserver();
    }
  });

  // Listen for messages from the popup
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "toggleObserver") {
      if (request.enabled) {
        observerEnabled = true;
        startObserver();
      } else {
        observerEnabled = false;
        stopObserver();
      }
    }
    // To prevent the error "The message port closed before a response was received."
    sendResponse({ status: "done" });
    return true; 
  });


  // Function to inject the UI into a target element
  const injectUI = (targetElement) => {
    // Check if the target is within a hidden or non-interactive element
    if (!targetElement.offsetParent) return;

    const existingContainer = targetElement.parentNode.querySelector(':scope > .thinkout-container');
    if (existingContainer) {
      return; // UI already injected
    }

    const container = document.createElement('div');
    container.className = 'thinkout-container relative'; // Use relative for positioning children
    targetElement.parentNode.insertBefore(container, targetElement.nextSibling);

    const root = ReactDOM.createRoot(container);
    root.render(<InjectedUI targetElement={targetElement} />);
  };

  const InjectedUI = ({ targetElement }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [position, setPosition] = useState({ top: 0, left: 0 });
    const [wordCount, setWordCount] = useState(0);
    const [readingTimeMin, setReadingTimeMin] = useState(0);
    const [readingTimeSec, setReadingTimeSec] = useState(0);
    const [isEnhancing, setIsEnhancing] = useState(false);

    const updateMetrics = (text) => {
      const words = text.trim().split(/\s+/).filter(Boolean);
      const count = words.length;
      setWordCount(count);

      const readingTime = count / 200; // Assuming 200 words per minute
      setReadingTimeMin(Math.floor(readingTime));
      setReadingTimeSec(Math.round((readingTime % 1) * 60));
    };

    const updatePosition = () => {
      const rect = targetElement.getBoundingClientRect();
      // Position at bottom-right of the input field
      setPosition({
        top: rect.bottom + window.scrollY - 40, // 40px for button height
        left: rect.right + window.scrollX - 80, // 80px for button width
      });
    };

    const handleEnhance = () => {
      const text = targetElement.isContentEditable ? targetElement.innerText : targetElement.value;
      if (text) {
        chrome.runtime.sendMessage({ action: "enhanceText", text: text });
      }
    };

    useEffect(() => {
      const handleFocus = () => setIsVisible(true);
      const handleBlur = () => setIsVisible(false);
      const handleInput = () => {
        const text = targetElement.isContentEditable ? targetElement.innerText : targetElement.value;
        updateMetrics(text);
      };

      targetElement.addEventListener('focus', handleFocus);
      targetElement.addEventListener('blur', handleBlur);
      targetElement.addEventListener('input', handleInput);


      // Initial position and update on scroll/resize
      updatePosition();
      window.addEventListener('resize', updatePosition);
      window.addEventListener('scroll', updatePosition);

      // Initial calculation
      const initialText = targetElement.isContentEditable ? targetElement.innerText : targetElement.value;
      updateMetrics(initialText);

      return () => {
        targetElement.removeEventListener('focus', handleFocus);
        targetElement.removeEventListener('blur', handleBlur);
        targetElement.removeEventListener('input', handleInput);
        window.removeEventListener('resize', updatePosition);
        window.removeEventListener('scroll', updatePosition);
      };
    }, [targetElement]);


    return (
      <div
        style={{
          top: position.top,
          left: position.left,
          display: 'flex',
          flexDirection: 'column',
          gap: '5px',
          padding: '8px',
          borderRadius: '16px',
          color: 'white',
          mixBlendMode: 'difference',
          fontFamily: `'Fira Code', 'JetBrains Mono', 'Consolas', 'Menlo', monospace`
        }}
      >
        <span style={{ color: '#808080' }}>Words: {wordCount}</span>
        <span style={{ color: '#71717a' }}>⏱ {readingTimeMin}m {readingTimeSec}s</span>
        <button
          onClick={() => handleEnhance()}
          disabled={isEnhancing}
          style={{
            display: 'flex',      // flex-row
            flexDirection: 'row',
            alignItems: 'center',
            gap: '4px',
            borderRadius: '8px',
            fontWeight: '500',
            background: 'linear-gradient(90deg, #6366f1, #a855f7, #ec4899)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            border: 'none',
            cursor: 'pointer',
            opacity: isEnhancing ? 0.5 : 1,
          }}
        >
          <Sparkles size={16} color='#FFD93D' />
          {isEnhancing ? `Enhancing... ${<LoaderCircle size={20} color="#4CAF50" strokeWidth={2} style={{ animation: 'spin 1s linear infinite' }} />}` : 'Enhance'}
        </button>
      </div>
    );
  };

  // MutationObserver to detect new input/textarea/contenteditable fields
  observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === "childList" && mutation.addedNodes.length > 0) {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            // Target Google Docs editable containers
            const elements = node.querySelectorAll(
              'textarea, [contenteditable="true"], .kix-lineview-content, .kix-paragraphrenderer'
            );

            elements.forEach((el) => {
              injectUI(el);
            });
          }
        });
      }
    });
  });

  // Initial observer state check
  if (observerEnabled) {
    startObserver();
  }
}
