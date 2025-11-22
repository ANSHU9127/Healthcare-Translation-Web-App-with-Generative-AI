# Nao Health Translator

A healthcare-focused real-time translation web app prototype.

## Features

- Voice-to-text using the browser Web Speech API (where supported).
- Dual transcript view (original + translated).
- AI-powered medical-aware translation using OpenAI.
- Text-to-speech playback of the translated text.
- Mobile-first, responsive layout.
- No data is stored; text is sent only transiently to the OpenAI API.

## Requirements

- Node.js 18+
- An OpenAI API key with access to the `responses` API (gpt-4.1-mini or similar).
- Modern browser (Chrome recommended) for speech recognition.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env.local` file at the project root:

```bash
OPENAI_API_KEY=your_openai_api_key_here
```

3. Run the development server:

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment (e.g., Vercel)

1. Push this project to a GitHub repository.
2. On Vercel, create a new project from that repo.
3. In the project settings → Environment Variables, add:

- `OPENAI_API_KEY` = your OpenAI API key

4. Deploy. The `/api/translate` route will run as a serverless function.

## Security & Privacy Notes

- This is a prototype and should not be used as a sole clinical decision tool.
- Do not send full patient identifiers or highly sensitive PHI.
- Data is not stored in any database in this version; it is only passed transiently to OpenAI for translation.
- Use HTTPS (Vercel does this by default).

## Recording Guide (for the assignment)

1. Start screen recording.
2. Open the deployed app.
3. Show:
   - Selecting languages.
   - Clicking **Start listening**, speaking a sample sentence.
   - Stopping listening and clicking **Translate**.
   - Showing the translated transcript.
   - Clicking **Speak** to play back the translation.
4. Briefly explain:
   - It uses Web Speech API for voice.
   - OpenAI for medical-aware translation.
   - No data is stored; only transient calls are made.

