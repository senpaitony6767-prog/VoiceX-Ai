# VoiceX AI

A simple Express website for generating speech with the ElevenLabs API.

## Run locally
1. Install Node.js 18 or newer.
2. Extract this folder.
3. Run `npm install`.
4. Set `ELEVENLABS_API_KEY` in your environment, or copy `.env.example` to `.env` and add your key.
5. Run `npm start`.
6. Open `http://localhost:3000`.

## Deploy to Render
1. Upload this folder to a GitHub repository.
2. In Render, create a **Web Service** connected to that repository.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variable `ELEVENLABS_API_KEY` with your secret API key.
6. Deploy.

## Security
- Keep the API key only in server environment variables.
- Never put the real key in `public/app.js`, HTML, or a public GitHub repository.
- If a key is exposed, revoke it in ElevenLabs and create a replacement.

## Current feature scope
- Single-voice text-to-speech generation.
- Voice list fetched from your ElevenLabs account.
- Model selection and voice-setting sliders.
- MP3 playback and download.
- The interface shows character-label examples, but automatic multi-character voice assignment and automatic emotion analysis are not implemented in this starter build.