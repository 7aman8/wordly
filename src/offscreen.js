
import { processTranscriptionWithLLM } from './lib/llm.js';

// Notify background that offscreen page is ready
chrome.runtime.sendMessage({ type: 'offscreen-ready' });

// --- Audio Recording & Processing ---
let mediaRecorder;
let audioChunks = [];

async function startRecording() {
    const { transcribeAudio } = await import('./lib/whisper.js');

    if (mediaRecorder && mediaRecorder.state === 'recording') return;

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorder = new MediaRecorder(stream);
        
        mediaRecorder.ondataavailable = event => audioChunks.push(event.data);
        
        mediaRecorder.onstop = async () => {
            const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
            const arrayBuffer = await audioBlob.arrayBuffer();
            const audioContext = new AudioContext({ sampleRate: 16000 });
            const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
            const pcmData = audioBuffer.getChannelData(0);

            // 1. Transcribe the audio
            const transcription = await transcribeAudio(pcmData);
            if (!transcription) {
                console.error("Offscreen: Transcription failed.");
                return;
            }

            // 2. Check user's selected mode from storage
            const { selectedMode } = await chrome.storage.local.get('selectedMode');
            let finalText = transcription;

            // 3. If mode is 'ideation', process with LLM
            if (selectedMode === 'ideation') {
                console.log("Offscreen: Ideation mode detected. Processing with LLM...");
                const llmResult = await processTranscriptionWithLLM(transcription);
                if (llmResult) {
                    finalText = llmResult;
                } else {
                    console.error("Offscreen: LLM processing failed. Falling back to raw transcription.");
                }
            }

            // 4. Send the final result to the background script
            chrome.runtime.sendMessage({
                type: 'transcription-ready',
                transcription: finalText,
            });

            // Clean up
            audioChunks = [];
            stream.getTracks().forEach(track => track.stop());
        };
        
        audioChunks = [];
        mediaRecorder.start();
        console.log('Offscreen: Recording started.');
    } catch (error) {
        console.error('Offscreen: Error starting recording:', error);
    }
}

function stopRecording() {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
        mediaRecorder.stop();
    }
}

// --- Message Listener ---
chrome.runtime.onMessage.addListener((message) => {
    switch (message.type) {
        case 'start-offscreen-recording':
            startRecording();
            break;
        case 'stop-offscreen-recording':
            stopRecording();
            break;
    }
    return true;
});