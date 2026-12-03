function recordedEvent(id, nodeId, kind, label, input, output, description, recordedAtMs, extra = {}) {
  return {
    id, nodeId, kind, label, input, output, description,
    playbackMs: 1400,
    recordedAtMs,
    ...extra
  };
}

function recordedScenario(id, title, summary, question, request, events, route) {
  return {
    id,
    title,
    summary,
    question,
    request,
    events,
    mode: "recorded",
    captureStatus: "captured",
    recording: {
      runLabel: `Developer Portal ${route} recording`,
      integration: `Web IQ ${route} / Developer Portal`,
      capturedAt: "2026-12-03"
    },
    provenance: `Recorded in the authenticated Web IQ Developer Portal on 2026-12-03 with the ${route} route. The response shown is the public Web IQ response body; authentication headers and portal session data are excluded.`
  };
}

export const liveAutoScenario = recordedScenario(
  "fresh-grounding",
  "Auto grounding",
  "One complete question returns a focused set of cited evidence across the relevant public sources.",
  "What changed in Microsoft Web IQ at Ignite 2026, and how do Auto, Auto Advanced, scopes, REST, MCP, and Microsoft Foundry integrations fit together?",
  [
    "The request remains one complete public question.",
    "Auto uses mode lite and may select multiple eligible evidence types.",
    "No customer, tenant, or private company data is included."
  ],
  [
    recordedEvent(
      "live-auto-route",
      "request",
      "request",
      "Send one complete question",
      "The public Ignite 2026 Web IQ question",
      "Auto lite request with strict safe search",
      "One related product-and-integration question lets Auto choose eligible evidence types.",
      100,
      {
        skippedNodeIds: ["model"],
        requestBody: `{
  "query": "What changed in Microsoft's Web IQ at Ignite 2026, and how do Auto, Auto Advanced, scopes, REST, MCP, and Microsoft Foundry integrations fit together? Cite authoritative Microsoft sources.",
  "language": "en",
  "region": "US",
  "mode": "lite",
  "safeSearch": "strict",
  "maxResponseLength": 30000
}`
      }
    ),
    recordedEvent(
      "live-auto-response",
      "response",
      "final",
      "Review the cited evidence",
      "The public question and Auto lite request",
      "Ten text evidence items, each with citations",
      "Keep each claim with the citations attached to its evidence.",
      800,
      {
        edgeId: "evidence-response",
        viaNodes: ["policy", "web-iq", "evidence"],
        viaEdgeIds: ["request-policy", "policy-web-iq", "web-iq-evidence"],
        status: "Live retrieval verified",
        recommendation: "Use Auto as the default multi-source route, then keep the model answer separate from the retrieved evidence.",
        nextAction: "A model or reviewer can synthesize the cited evidence. This capture itself did not generate or publish an answer.",
        highlights: [
          {
            label: "results[]",
            match: "\"results\":",
            title: "Evidence items",
            text: "Auto returned ten evidence objects for the complete question."
          },
          {
            label: "citations",
            match: "\"citations\":",
            title: "Keep citations attached",
            text: "Each evidence item carries its own citations; use them to support the corresponding claims."
          }
        ],
        transcript: rawAutoResponse
      }
    )
  ],
  "Auto"
);

export const liveNewsScenario = recordedScenario(
  "approved-sources",
  "News Search contrast",
  "A specialized News request makes the result type explicit and returns current coverage instead of letting Auto choose the evidence mix.",
  "What are the latest official and reputable news reports about Microsoft Web IQ and Ignite 2026?",
  [
    "The application explicitly wants news coverage.",
    "The captured response contains ten news results.",
    "This route comparison does not apply a named source scope."
  ],
  [
    recordedEvent(
      "live-news-route",
      "request",
      "request",
      "Request news coverage",
      "A public request for Microsoft Web IQ and Ignite coverage",
      "News Search request for ten results",
      "Choose News because the result type is part of the task.",
      100,
      {
        skippedNodeIds: ["model"],
        requestBody: `{
  "query": "Latest official Microsoft Web IQ news and Ignite 2026 announcements about Auto, Auto Advanced, Places, Weather, and Foundry integrations",
  "maxResults": 10,
  "language": "en",
  "region": "US",
  "contentFormat": "text",
  "maxLength": 10000
}`
      }
    ),
    recordedEvent(
      "live-news-response",
      "response",
      "final",
      "Review the news records",
      "The focused News Search request",
      "Ten article records with title, publisher, URL, and last-updated time",
      "Review relevance and publisher before summarizing. This request did not apply an approved-source scope.",
      650,
      {
        edgeId: "evidence-response",
        viaNodes: ["policy", "web-iq", "evidence"],
        viaEdgeIds: ["request-policy", "policy-web-iq", "web-iq-evidence"],
        status: "Live news evidence verified",
        recommendation: "Use News Search when current article coverage is the requirement; add a named scope separately when publisher restrictions are mandatory.",
        nextAction: "A reviewer checks the article and publisher before summarizing. This capture did not apply an approved-source scope.",
        highlights: [
          {
            label: "title + url",
            match: "\"title\": \"Everything Microsoft Announced at Ignite 2026 So Far\",\n      \"url\": \"https://www.techrepublic.com/article/news-microsoft-ignite-2026-announcements/\"",
            title: "Article identity",
            text: "The title and URL identify the article."
          },
          {
            label: "source",
            match: "\"source\": \"TechRepublic\"",
            title: "Publisher",
            text: "Check the publisher before using the coverage."
          },
          {
            label: "lastUpdatedAt",
            match: "\"lastUpdatedAt\":",
            title: "Check recency",
            text: "The response supplies a last-updated timestamp; it is not necessarily the article's publication date."
          }
        ],
        transcript: rawNewsResponse
      }
    )
  ],
  "News"
);

export const liveAdvancedScenario = recordedScenario(
  "auto-advanced",
  "Auto Advanced research",
  "A dependent, multi-part question returns a broader evidence set with Auto Advanced.",
  "How did Microsoft Web IQ Auto and Auto Advanced evolve at Ignite 2026, and which official Microsoft documentation explains direct Responses API and prompt-agent integration?",
  [
    "The task depends on multiple product and integration facts.",
    "Auto mode advanced is explicitly selected.",
    "Authoritative Microsoft sources are requested."
  ],
  [
    recordedEvent(
      "live-advanced-mode",
      "request",
      "request",
      "Ask one dependent research question",
      "The linked Web IQ and Foundry question",
      "Auto Advanced request for official Microsoft sources",
      "Advanced is selected for this dependent question; no internal pass count is exposed.",
      100,
      {
        skippedNodeIds: ["model"],
        requestBody: `{
  "query": "How did Microsoft Web IQ Auto and Auto Advanced evolve at Ignite 2026, and which official Microsoft documentation explains direct integration with Microsoft Foundry Responses API and prompt agents? Cite authoritative Microsoft sources.",
  "language": "en",
  "region": "US",
  "mode": "advanced",
  "safeSearch": "strict",
  "maxResponseLength": 30000
}`
      }
    ),
    recordedEvent(
      "live-advanced-response",
      "response",
      "final",
      "Connect product and Foundry evidence",
      "The complete question and Auto Advanced request",
      "Ten cited evidence items across product and integration sources",
      "The citations support the product change and Foundry integration claims. Keep the direct Responses API or prompt-agent path distinct from the hosted toolbox path.",
      1200,
      {
        edgeId: "evidence-response",
        viaNodes: ["policy", "web-iq", "evidence"],
        viaEdgeIds: ["request-policy", "policy-web-iq", "web-iq-evidence"],
        status: "Advanced evidence captured",
        recommendation: "Use Auto Advanced when a question depends on multiple facts or needs broader source coverage; keep claims traceable to their citations.",
        nextAction: "A reviewer or chosen model can synthesize the cited evidence and verify which Foundry path each source supports.",
        highlights: [
          {
            label: "Auto + Auto Advanced",
            match: "\"content\": \"Today we're announcing",
            title: "Capability evidence",
            text: "The first result supports the Ignite 2026 changes, including Auto and Auto Advanced, from a first-party Web IQ source."
          },
          {
            label: "Foundry direct path",
            match: "\"content\": \"In this quickstart, you call the Responses API",
            title: "Foundry integration",
            text: "The cited Microsoft Learn result supports the direct Responses API integration."
          },
          {
            label: "citation URL",
            match: "\"url\": \"https://learn.microsoft.com/en-us/azure/foundry/agents/quickstarts/responses-api\"",
            title: "Verify the source",
            text: "Open the citation to confirm the exact integration claim."
          }
        ],
        transcript: rawAutoAdvancedResponse
      }
    )
  ],
  "Auto Advanced"
);
import { rawAutoAdvancedResponse } from "./auto-advanced-raw-response.mjs";
import { rawAutoResponse } from "./auto-lite-raw-response.mjs";
import { rawNewsResponse } from "./news-raw-response.mjs";

