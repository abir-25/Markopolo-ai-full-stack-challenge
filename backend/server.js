const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

const CONNECTORS = [
  { id: "google-ads", name: "Google Ads Tag" },
  { id: "shopify", name: "Shopify" },
  { id: "crm", name: "CRM" },
  { id: "facebook-pixel", name: "Facebook Pixel" },
  { id: "website", name: "Website" },
];

app.get("/connectors", (req, res) => {
  res.json(CONNECTORS);
});

app.post("/connect", (req, res) => {
  const { id } = req.body || {};
  const connector = CONNECTORS.find((c) => c.id === id);
  if (!connector) return res.status(404).json({ error: "No such connector" });

  const connection = {
    connectorId: id,
    connectionId: uuidv4(),
    status: "connected",
    connectedAt: new Date().toISOString(),
  };
  res.json(connection);
});

app.post("/campaign/stream", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const body = req.body || {};
  const { query = "Default ask", connectors = [], channels = [] } = body;

  const send = (event, data) => {
    res.write(`event: ${event}\n`);
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  const campaign = {
    id: uuidv4(),
    createdAt: new Date().toISOString(),
    query,
    connectorsUsed: connectors,
    channels,
    strategy: {},
    audience: {},
    schedule: {},
    messages: {},
  };

  const delays = [300, 600, 600, 600, 500]; // ms

  const decideAudience = () => {
    const aud = {
      segments: [],
    };
    if (connectors.includes("shopify")) {
      aud.segments.push({
        name: "Recent buyers (30d)",
        filter: "last_purchase <= 30d",
        sizeEstimate: Math.floor(Math.random() * 800) + 200,
      });
    }
    if (connectors.includes("crm")) {
      aud.segments.push({
        name: "High LTV leads",
        filter: "lifetime_value >= 500",
        sizeEstimate: Math.floor(Math.random() * 400) + 50,
      });
    }
    if (connectors.includes("google-ads")) {
      aud.segments.push({
        name: "Active PPC engagers",
        filter: "clicked_recent_ads = true",
        sizeEstimate: Math.floor(Math.random() * 1200) + 100,
      });
    }
    if (aud.segments.length === 0) {
      aud.segments.push({
        name: "General visitors",
        filter: "all",
        sizeEstimate: 10000,
      });
    }
    return aud;
  };

  const decideSchedule = () => {
    return {
      timezone: "UTC",
      windows: [
        {
          start: "2025-10-01T08:00:00Z",
          end: "2025-10-01T20:00:00Z",
          reason: "High engagement hours",
        },
        {
          start: "2025-10-02T08:00:00Z",
          end: "2025-10-05T20:00:00Z",
          reason: "Campaign launch week",
        },
      ],
    };
  };

  const decideStrategy = () => {
    return {
      objective: "Conversion lift",
      budget: {
        total: 2000,
        allocation: channels.reduce((acc, ch) => {
          acc[ch] = Math.round(2000 * (Math.random() * 0.25 + 0.15));
          return acc;
        }, {}),
      },
      KPIs: ["CTR", "Conversion rate", "CPA"],
    };
  };

  const generateMessages = (channelsList, audienceSegments) => {
    const messages = {};
    channelsList.forEach((ch) => {
      messages[ch] = audienceSegments.map((seg, idx) => {
        const base = {
          audience: seg.name,
          subject: `Special offer for ${seg.name}`,
          body: "",
        };
        switch (ch.toLowerCase()) {
          case "email":
            base.body = `Hi there — we noticed you're ${seg.name.toLowerCase()}. Get 20% off this week. Use code: VIP20.`;
            break;
          case "sms":
            base.body = `20% off for ${seg.name}. Shop now: https://t.co/offer`;
            break;
          case "whatsapp":
            base.body = `Hello! Exclusive deal for ${seg.name}. Reply YES to claim.`;
            break;
          case "messenger":
            base.body = `New offer: 20% off for ${seg.name}. Tap to claim.`;
            break;
          default:
            base.body = `Hello ${seg.name}, personalized message via ${ch}.`;
        }
        base.variationId = `${ch}-${idx}-${Math.floor(Math.random() * 10000)}`;
        return base;
      });
    });
    return messages;
  };

  (async () => {
    try {
      send("thinking", {
        status: "starting",
        note: "Analyzing connectors and user query",
      });

      await new Promise((r) => setTimeout(r, delays[0]));

      campaign.audience = decideAudience();
      send("partial", { step: "audience", payload: campaign.audience });

      await new Promise((r) => setTimeout(r, delays[1]));

      campaign.schedule = decideSchedule();
      send("partial", { step: "schedule", payload: campaign.schedule });

      await new Promise((r) => setTimeout(r, delays[2]));

      campaign.strategy = decideStrategy();
      send("partial", { step: "strategy", payload: campaign.strategy });

      await new Promise((r) => setTimeout(r, delays[3]));

      campaign.messages = generateMessages(
        campaign.channels,
        campaign.audience.segments
      );
      send("partial", {
        step: "messages_preview",
        payload: {
          channels: Object.keys(campaign.messages),
          sample: Object.fromEntries(
            Object.entries(campaign.messages).map(([k, v]) => [k, v[0]])
          ),
        },
      });

      await new Promise((r) => setTimeout(r, delays[4]));

      send("final", { step: "final_campaign", payload: campaign });

      send("done", { status: "completed", campaignId: campaign.id });
      res.end();
    } catch (err) {
      send("error", { error: err.message });
      res.end();
    }
  })();
});

app.get("/", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
