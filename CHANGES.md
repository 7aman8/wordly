# Onemic - MVP 1.0 Changelog

## ✨ Features

- **Floating Mic Buttons**: A microphone and pause button are now automatically injected next to focused text fields (`<input>`, `<textarea>`, `contenteditable`) across the web.
- **Local Transcription**: All speech-to-text processing is handled 100% locally and privately using the Xenova Whisper model. No data ever leaves your machine.
- **Local LLM Processing**: In "Ideation" mode, raw transcriptions are automatically structured into a clean JSON format by a local `gemma-2b` model. This provides instant clarity on your spoken thoughts.
- **Popup UI**: A clean and simple popup allows you to:
  - Toggle whether the transcription is automatically inserted into the text field.
  - Switch between different modes (`Ideation`, `Notes`, etc.).
  - Opt for a large, central microphone button in the popup for easier access.
- **Offscreen Processing**: All heavy model inference is done in a dedicated offscreen document to ensure the main browser UI remains fast and responsive.

## 🛠️ Architecture

- **Modular Logic**: The core functionalities for Whisper (`whisper.js`) and the LLM (`llm.js`) have been separated into their own modules for better maintainability.
- **CRXJS with Vite**: Built on a modern Chrome Extension stack using CRXJS and Vite for a fast development experience and an optimized production build.
- **React & TailwindCSS**: The UI for the popup and floating buttons is built with React and styled with TailwindCSS for a modern and consistent look.

## ✅ MVP State

This version represents a complete Minimum Viable Product (MVP). The core loop of speaking, transcribing, processing, and inserting text is fully functional and operates entirely within the user's browser.
