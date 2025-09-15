import { enhanceTextWithLLM } from './lib/llm.js';

// --- Offscreen Document Management ---
let creating;
let offscreenReady = false;
const messageQueue = [];

// Setup or get the offscreen document
async function setupOffscreenDocument(path) {
  const offscreenUrl = chrome.runtime.getURL(path);

  const existingContexts = await chrome.runtime.getContexts({
    contextTypes: ['OFFSCREEN_DOCUMENT'],
    documentUrls: [offscreenUrl]
  });

  if (existingContexts.length > 0) return;

  if (creating) {
    await creating;
  } else {
    creating = chrome.offscreen.createDocument({
      url: path,
      reasons: ['USER_MEDIA'],
      justification: 'Recording audio from the microphone for transcription.',
    }).then(() => {
      creating = null;
    });
    await creating;
  }
}

// Send a message to offscreen safely
function sendToOffscreen(message) {
  if (offscreenReady) {
    chrome.runtime.sendMessage(message);
  } else {
    console.log("Offscreen not ready yet, queuing message:", message.type);
    messageQueue.push(message);
  }
}

// Flush queued messages once offscreen is ready
function flushQueue() {
  while (messageQueue.length > 0) {
    const msg = messageQueue.shift();
    chrome.runtime.sendMessage(msg);
  }
}

// --- Message Handling ---
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // Handle enhance text action
  if (message.action === "enhanceText") {
    if (message.text) {
      enhanceTextWithLLM(message.text);
    }
    sendResponse({ status: "done" });
    return true;
  }

  // Handle other actions
  switch (message.type) {
    case 'start-recording':
      console.log('Background: Received start-recording message');
      setupOffscreenDocument('offscreen.html').then(() => {
        sendToOffscreen({ type: 'start-offscreen-recording' });
      });
      sendResponse({ success: true });
      break;

    case 'stop-recording':
      console.log('Background: Received stop-recording message');
      sendToOffscreen({ type: 'stop-offscreen-recording' });
      sendResponse({ success: true });
      break;

    case 'offscreen-ready':
      console.log('Background: Offscreen document is ready');
      offscreenReady = true;
      flushQueue();
      break;

    case 'transcription-ready':
      console.log('Background: Received final transcription:', message.transcription);
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
          chrome.tabs.sendMessage(tabs[0].id, { 
            type: 'insert-transcription', 
            transcription: message.transcription 
          });
        }
      });
      chrome.offscreen.closeDocument();
      offscreenReady = false;
      sendResponse({ success: true });
      break;

    default:
      break;
  }

  return true;
});
