# VyapaarAI

**Your AI-Powered Business Co-Founder**

A responsive React + Firebase starter application for Indian entrepreneurs. Gemini is the only generative-AI provider in this project.

## Included in this starter ZIP

- React + Vite frontend
- Firebase Authentication (email/password)
- Firestore business profiles and starter security rules
- Firebase callable Cloud Function for Gemini
- English, Hindi and Marathi language selection for AI requests
- AI Co-Founder chat page
- Business profile creation
- Basic sales-minus-expenses calculator
- Responsive desktop/mobile layout
- Idea, plan, schemes and marketing task modes routed through Gemini

This is a working foundation, not a finished production product. The scheme finder currently provides AI guidance only; connect a verified, maintained official scheme dataset before showing specific scheme matches. The business manager calculator is local-only and does not yet save transactions.

## Requirements

- Node.js 22
- npm
- Firebase project
- Google AI Studio Gemini API key
- Firebase CLI

## 1. Install frontend packages

```bash
npm install
```

## 2. Configure Firebase

1. Create a Firebase project at https://console.firebase.google.com/
2. Register a Web App.
3. Enable Authentication > Email/Password.
4. Create a Cloud Firestore database.
5. Copy `.env.example` to `.env`.
6. Fill in the Firebase Web App configuration values.

Firebase web configuration values identify the app. Firestore Rules and Authentication protect user data. Do not put Gemini API keys in `.env` or frontend code.

## 3. Initialize Firebase CLI

```bash
npm install -g firebase-tools
firebase login
firebase use --add
```

Select the Firebase project you created. If Firebase CLI asks to initialize files, the project already includes `firebase.json` and `firestore.rules`; avoid overwriting them.

## 4. Install backend packages

```bash
cd functions
npm install
cd ..
```

## 5. Store Gemini key as a Firebase secret

Create an API key in Google AI Studio, then run from the project root:

```bash
firebase functions:secrets:set GEMINI_API_KEY
```

Paste the key when prompted. Never commit this key to Git.

The backend model is set to `gemini-2.5-flash` in `functions/index.js`. Change it only after confirming that the selected model is available to your Gemini API project.

## 6. Deploy Firestore rules and function

```bash
firebase deploy --only firestore:rules
firebase deploy --only functions
```

Cloud Functions deployment may require a billing-enabled Google Cloud/Firebase project. Review pricing and set budget alerts before deployment.

## 7. Run locally

In the project root:

```bash
npm run dev
```

Open the local URL printed by Vite, normally http://localhost:5173.

For local AI function testing, use the Firebase Emulator Suite after installing and configuring the emulators. A deployed callable function is needed if you do not use the emulator.

## 8. Build and deploy Hosting

```bash
npm run build
firebase deploy --only hosting
```

## Firestore data layout

```text
users/{uid}
businesses/{businessId}
businesses/{businessId}/ideas/{ideaId}
businesses/{businessId}/plans/{planId}
businesses/{businessId}/transactions/{transactionId}
businesses/{businessId}/inventory/{itemId}
businesses/{businessId}/tasks/{taskId}
businesses/{businessId}/conversations/{conversationId}
schemes/{schemeId}
mentors/{mentorId}
```

## Security checklist before real users

- Keep Gemini key in Secret Manager.
- Enable Firebase App Check and enforce it on callable functions after configuring the web app.
- Add rate limiting / per-user usage controls.
- Validate every backend input and business ownership.
- Review Firestore rules and test them with the Firebase Rules Emulator.
- Do not store sensitive personal information unless necessary.
- Treat AI output as unverified until checked.
- Use official government sources for scheme details.
- Add privacy policy, terms and data deletion process.
- Monitor API usage and configure billing alerts.

## Suggested next milestones

1. Save AI conversation history in Firestore.
2. Pass the selected business ID to the AI chat.
3. Add structured idea-validation and business-plan outputs.
4. Add verified scheme data with source URLs and last-verified dates.
5. Save income/expense records and build analytics.
6. Add browser speech input after checking browser support and user consent.
7. Add tests, App Check, rate limits and production monitoring.
