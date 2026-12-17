# BINARE — Haspa Voice Companion v0.1

**Branch:** `feature/haspa-voice-companion`  
**Status:** voice-first frontend prototype; not deployed or connected to a live bank session.

## User experience
- One large microphone button; speech recognition (Web Speech API) and spoken responses (SpeechSynthesis).
- Polish voice conversation for Marek; German wording can be prepared for the Haspa adviser.
- Uses the existing Worker endpoint `POST /api/chat`; configure the Worker URL in the browser once.
- Opens the official Haspa adviser-chat page in a separate tab.

## Critical integration boundary
A normal website cannot read or control another origin's authenticated banking tab, the Haspa mobile app, or its private browser session. Browser same-origin protections prevent this. This prototype does **not** inspect the banking screen, log in, send messages to Haspa, or submit loan applications. Marek must sign in himself and personally review/send any message. A real integration would require an explicitly supported Haspa API or a bank-approved authorization flow; do not automate credentials, TANs, SMS codes, or payment authorization.

## Data handling
- Do not ask for passwords, PINs, TANs, SMS codes, full card/account numbers, or authentication details.
- Conversation history is held in page memory only and is cleared when the page is closed or refreshed.
- The Worker receives the conversation through its existing `/api/chat` route. Review the applicable provider and hosting privacy terms before real personal data is used.
- Do not paste bank statements or identity documents into the assistant.

## Deployment checklist
1. Deploy the existing Cloudflare Worker and configure `OPENAI_API_KEY`.
2. Configure the GitHub Pages deployment to publish this branch or merge the branch after review.
3. Set the Worker URL on the device when prompted.
4. Test microphone permission, speech recognition, speech playback, and the `/api/chat` route on Marek's exact mobile browser.
5. Confirm the page is served over HTTPS.
6. Only then share the deployed HTTPS page link.

## Known limitations
- Speech recognition availability varies by browser/device. If unsupported, the voice-only flow cannot start.
- Background microphone use while switching to the bank app is not guaranteed; mobile browsers commonly suspend page audio and recognition.
- No live banking integration, screen reading, automatic form filling, or message sending is implemented.
- This is not a credit assessment or financial advice.
