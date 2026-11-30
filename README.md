# VaidyaVani (వైద్యవాణి)

Multilingual Pan-India (`22+1` Indian languages) Symptoms Voice Upload and dialect symptom triage web application.

## User Flow

1. **Language Selection**: Choose any of the 22 scheduled Indian languages plus Indian English (with Telugu default) on the welcome screen.
2. **Symptoms Voice Upload**: Record live voice audio, upload an audio file (`.wav`, `.mp3`, `.webm`, `.m4a`, `.ogg`, `.aac`, `.flac` up to 20 MB), or type symptoms to receive bilingual guidance, zero-wait emergency `108` / `112` red-flag screening, and a structured clinical summary.

## Medical Disclaimer

VaidyaVani is an informational communication and preliminary symptom-guidance prototype only and **does not provide medical diagnosis, medical advice, or treatment**. It is not a substitute for consultation with a qualified healthcare professional. If you or someone else experiences severe or life-threatening symptoms, seek immediate emergency medical care or call local emergency services (**108** / **112** in India).

## Quick Start (One-Command Docker)

No API keys or secrets are required to build, launch, and run the application.

```bash
docker compose up --build
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

### Keyless Mode Behavior

- Language Selection, the full Symptoms Voice Upload interface, instant `108` / `112` zero-wait emergency triage, AES-256 encrypted local device vault, and browser speech fallback run immediately without any API keys.
- When `GEMINI_API_KEY` (or `SARVAM_API_KEY`) is not set, a clear `"API key not set"` banner is shown and any live AI voice/text inference request returns a clear `"API key not set"` fallback status without crashing.

## Optional Environment Variables

Copy `.env.example` to `.env` only if you want to enable live external AI providers:

- `GEMINI_API_KEY` (or `API_KEY`): Enables live Gemini audio transcription, symptom analysis, and cloud TTS fallback.
- `SARVAM_API_KEY`: Optional Indian-language STT/TTS provider.

Never commit `.env` or real credentials to version control.

## Local Development (Without Docker)

```bash
npm install
npm run dev
```

For a local production build:

```bash
npm run build
NODE_ENV=production npm start
```
