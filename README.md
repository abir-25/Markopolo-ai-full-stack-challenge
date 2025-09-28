
# 📡 AI Campaign Chat Interface

A full-stack project inspired by Perplexity-style chat streaming.
It connects to different data sources (Facebook, Google Ads, Shopify, etc.) and simulates generating a “right time, right channel, right message, for the right audience” campaign.

The UI streams live updates as the campaign is assembled.


## Features

- Chat interface (React.Js)
- Streaming responses like Perplexity
- Connect to 3+ Data Sources (Facebook Page, Google Ads Tag, Shopify, etc.)
- Choose 4+ Channels (Email, SMS, WhatsApp, Ads, etc.)
- Simulated backend that streams JSON payloads using Server-Sent Events (SSE) or Fetch streaming
## Tech Stack
- React Js 
- Event streaming via fetch().body.getReader
- Node.js + Express
- Streaming endpoint at /campaign/stream
- Sends events (thinking, partial, final, done) 

## Getting Started

Clone repo

```bash
git clone https://github.com/abir-25/perplexity-chat-campaign.git
cd perplexity-chat-campaign
```

Setup Backend
```bash
cd backend
npm install
npm start
```

This runs Express backend at:
👉 http://localhost:4000

Setup Frontend

```bash
cd ../frontend
npm install
npm run dev
```

This runs React app at:
👉 http://localhost:5173


Example Streaming Endpoint: /campaign/stream
```bash
POST /campaign/stream
Content-Type: application/json

{
  "query": "Promote our new shoes to young adults",
  "connectors": ["facebook-page", "google-ads-tag", "shopify"],
  "channels": ["Email", "SMS", "WhatsApp", "Ads"]
}
```

Sample Streaming Output
```bash
event: thinking
data: {"note":"Analyzing audience segments from connectors"}

event: partial
data: {"step":"Identified young adult segment (18-25) from Facebook + Shopify data"}

event: final
data: {
  "payload": {
    "audience": "Young adults 18-25",
    "message": "🔥 Check out our new sneakers! Limited-time offer",
    "channels": [
      {"type":"Email", "send_time":"2025-09-29T10:00:00Z"},
      {"type":"WhatsApp", "send_time":"2025-09-29T12:00:00Z"},
      {"type":"Ads", "platform":"Google Ads", "budget":"$500"}
    ]
  }
}

event: done
data: {}
```


## Frontend: How It Works
- Users type queries in the chat box.
- handleAsk(query) sends the request to /campaign/stream.
- Response is streamed (partial updates, thinking notes, final payload).
- UI updates in real time, just like Perplexity AI.

## License
MIT © 2025 Mohammad Abir Mahmud