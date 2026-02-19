# AI Voice Receptionist for Interior Design Agency

A fully automated, real-time AI Voice Receptionist system that converts digital leads into voice conversations, analyzes transcripts with AI, and provides a live executive dashboard.

## Tech Stack

- **Frontend**: Next.js 14 with TypeScript
- **Database**: Convex (reactive, real-time backend)
- **Automation**: n8n (self-hosted)
- **Voice**: Vapi (AI voice calling)
- **AI Analysis**: Google Gemini

## Features

- 📝 Lead capture form with instant callback trigger
- 📞 Automated AI receptionist calls via Vapi
- 🤖 Interior design consultation conversation flow
- 📊 Real-time executive dashboard (no refresh needed)
- 🎯 AI-powered transcript analysis with Gemini
- 💬 Sentiment and interest level detection
- 📋 Automatic requirement extraction

## Project Structure

```
ai-receptionist-app/
├── src/
│   ├── app/
│   │   ├── dashboard/page.tsx    # Executive dashboard
│   │   ├── globals.css           # Premium dark theme styles
│   │   ├── layout.tsx            # Root layout with Convex
│   │   └── page.tsx              # Lead capture landing page
│   └── components/
│       ├── ConvexClientProvider.tsx
│       ├── LeadCard.tsx          # Expandable lead card
│       ├── LeadForm.tsx          # Lead capture form
│       ├── SentimentBadge.tsx    # Sentiment/interest badges
│       └── StatusBadge.tsx       # Status indicator
├── convex/
│   ├── schema.ts                 # Database schema
│   ├── leads.ts                  # Lead mutations/queries
│   ├── calls.ts                  # Call tracking
│   ├── transcripts.ts            # Transcript storage
│   └── http.ts                   # Webhook endpoints
├── n8n-workflows/
│   └── lead-to-call.json         # n8n workflow export
└── .env.local.example            # Environment template
```

## Quick Start

### 1. Install Dependencies

```bash
cd ai-receptionist-app
npm install
```

### 2. Set Up Convex

```bash
npx convex dev
```

This will:
- Create a Convex account/project if needed
- Generate the `NEXT_PUBLIC_CONVEX_URL` for you
- Start the Convex development server

### 3. Configure Environment

Copy `.env.local.example` to `.env.local` and fill in:

```env
NEXT_PUBLIC_CONVEX_URL=<your-convex-url>
NEXT_PUBLIC_N8N_WEBHOOK_URL=http://localhost:5678/webhook/new-lead
```

### 4. Start Development Server

```bash
npm run dev
```

Visit:
- **Lead Form**: http://localhost:3000
- **Dashboard**: http://localhost:3000/dashboard

## n8n Setup

### Import Workflow

1. Open your n8n instance
2. Go to **Workflows** → **Import from File**
3. Select `n8n-workflows/lead-to-call.json`

### Configure Credentials

Create these credentials in n8n:

1. **Vapi API Key** (HTTP Header Auth)
   - Name: `Authorization`
   - Value: `Bearer <your-vapi-api-key>`

2. **Gemini API Key** (HTTP Query Auth)
   - Name: `key`
   - Value: `<your-gemini-api-key>`

### Environment Variables (n8n)

Set these in your n8n environment:

```
VAPI_ASSISTANT_ID=<your-vapi-assistant-id>
VAPI_PHONE_NUMBER_ID=<your-vapi-phone-number-id>
CONVEX_HTTP_URL=<your-convex-http-actions-url>
```

## Vapi Assistant Setup

Create a Vapi assistant with this system prompt:

```
You are a friendly AI receptionist for Lumina Interiors, a premium interior design agency.

Your role:
1. Warmly greet the caller and thank them for their interest
2. Ask about the type of space they want to design (residential/commercial)
3. Understand their style preferences (modern, traditional, minimalist, etc.)
4. Inquire about their timeline and budget range
5. Note any specific requirements or challenges
6. Summarize what you've learned and explain next steps

Be conversational, professional, and enthusiastic about design. 
Keep responses concise but warm.
```

### Configure Vapi Webhooks

Set your call ended webhook to:
```
https://your-n8n-url/webhook/vapi-call-ended
```

## Testing

### Manual Testing Flow

1. Open http://localhost:3000
2. Fill in the lead form with a test phone number
3. Watch the dashboard for real-time updates
4. After the call completes, see the AI analysis appear

### Test with Convex Dashboard

Visit your Convex dashboard to:
- View/edit data directly
- Monitor real-time subscriptions
- Debug mutations and queries
