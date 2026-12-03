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
      "live-auto-request",
      "request",
      "request",
      "Submit one complete task",
      "The public Ignite 2026 Web IQ question",
      "A complete Auto retrieval request",
      "The request asks for the connected product story in one query instead of splitting each relationship into a separate search.",
      0
    ),
    recordedEvent(
      "live-auto-route",
      "policy",
      "policy",
      "Choose Auto lite",
      "The complete question, English, United States, strict safe search",
      "Web IQ Auto mode lite",
      "The portal request uses Auto so Web IQ can select eligible evidence types for the whole task.",
      100,
      {
        edgeId: "request-policy",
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
      "live-auto-results",
      "web-iq",
      "tool",
      "Retrieve ten cited evidence items",
      "POST /v3/auto with the public question",
      "HTTP 200 with ten text evidence results and supporting citations",
      "Web IQ returned authoritative Microsoft and public sources spanning the Ignite release, Foundry integration, and Web IQ architecture.",
      800,
      {
        edgeId: "policy-web-iq",
        notice: "Auto selected multiple evidence sources for one complete question and returned each result with its own citations. This is evidence retrieval—not a generated final answer.",
        highlights: [
          {
            label: "results[]",
            match: "\"results\":",
            title: "A list of evidence results",
            text: "Auto can return several evidence objects for one complete question. Each item can carry different source evidence and citations."
          },
          {
            label: "evidence.type",
            match: "\"type\": \"text\"",
            title: "Evidence shape",
            text: "The response identifies the evidence type, so the application can decide how to render and reason over it."
          },
          {
            label: "citations",
            match: "\"citations\":",
            title: "Claim-level attribution",
            text: "Each evidence item carries its own citations. Do not attach one item's citation to an unrelated result."
          },
          {
            label: "querySignals",
            match: "\"querySignals\":",
            title: "Query interpretation",
            text: "Signals expose supported response metadata without making assumptions about hidden retrieval steps."
          }
        ],
        transcript: rawAutoResponse
      }
    ),
    recordedEvent(
      "live-auto-review",
      "evidence",
      "review",
      "Review citation provenance",
      "Typed evidence items and citations",
      "A source map for each supported product statement",
      "The response distinguishes Web IQ evidence from the model answer and preserves a source URL for each claim group.",
      900,
      { edgeId: "web-iq-evidence" }
    ),
    recordedEvent(
      "live-auto-final",
      "response",
      "final",
      "Hand off grounded evidence",
      "Ten public Web IQ evidence results",
      "A verified evidence package ready for model or human use",
      "The recording stops at the grounding boundary. No model-generated final answer or business action is fabricated.",
      1000,
      {
        edgeId: "evidence-response",
        status: "Live retrieval verified",
        recommendation: "Use Auto for the default multi-source route, then keep the model answer and each claim's citations separate from the retrieval record.",
        nextAction: "A model or reviewer can now synthesize the cited evidence. This captured request itself did not generate or publish an answer."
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
    "No named scope was available on this trial profile, so this is a route comparison—not a scoped-source recording."
  ],
  [
    recordedEvent(
      "live-news-request",
      "request",
      "request",
      "Submit a focused news question",
      "A public request for Microsoft Web IQ and Ignite coverage",
      "A specialized News Search request",
      "The application chooses News because the result type is part of the task rather than leaving route selection to Auto.",
      0
    ),
    recordedEvent(
      "live-news-route",
      "policy",
      "policy",
      "Choose the News vertical",
      "The query, English, United States, and default news settings",
      "POST /v3/search/news",
      "The specialized route controls the result category and keeps the query focused on the requested development.",
      100,
      {
        edgeId: "request-policy",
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
      "live-news-results",
      "web-iq",
      "tool",
      "Retrieve ten news results",
      "The News Search request",
      "HTTP 200 with ten newsResults including titles, URLs, publishers, and article content",
      "News Search returned recent coverage from TechRepublic, Tech-Critter, InfoQ, Yahoo News, Cloud Wars, and other publishers.",
      650,
      {
        edgeId: "policy-web-iq",
        notice: "News Search makes the result type explicit. The response includes publisher, title, URL, date/content fields, so recency and publisher review can happen before synthesis.",
        highlights: [
          {
            label: "newsResults[]",
            match: "\"newsResults\":",
            title: "Explicit news result set",
            text: "Because News Search was selected, every returned item is a news result rather than a mixed Auto evidence set."
          },
          {
            label: "title + url",
            match: "\"title\": \"Everything Microsoft Announced at Ignite 2026 So Far\"",
            title: "Article identity",
            text: "Review the article title and canonical URL before deciding whether a source is relevant to the task."
          },
          {
            label: "content",
            match: "\"content\": \"Everything Microsoft Announced",
            title: "Publisher text",
            text: "The article content is public evidence to review or ground a response; it is not already a generated customer answer."
          },
          {
            label: "publisher",
            match: "\"source\": \"TechRepublic\"",
            title: "Publisher provenance",
            text: "Publisher metadata helps the reviewer distinguish the source of the coverage from the Web IQ service that retrieved it."
          }
        ],
        transcript: rawNewsResponse
      }
    ),
    recordedEvent(
      "live-news-review",
      "evidence",
      "review",
      "Review freshness and publisher",
      "News titles, publisher names, URLs, dates, and article content",
      "A news set ready for claim-level review",
      "The caller can compare article dates and publishers before using coverage. The recording does not claim those publishers are organization-approved.",
      750,
      { edgeId: "web-iq-evidence" }
    ),
    recordedEvent(
      "live-news-final",
      "response",
      "final",
      "Hand off the news evidence",
      "Ten captured news results",
      "A specialized news evidence package",
      "The specialized result can now be summarized or reviewed without pretending a source scope was applied.",
      850,
      {
        edgeId: "evidence-response",
        status: "Live news evidence verified",
        recommendation: "Use News Search when recency and article coverage are the explicit requirement; add a named scope separately for mandatory publisher restrictions.",
        nextAction: "A reviewer selects credible articles and decides what to summarize. This capture did not apply or claim an approved-source scope."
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
      "live-advanced-request",
      "request",
      "request",
      "Submit the dependent research task",
      "The multi-part Web IQ and Foundry question",
      "A complete Auto Advanced research request",
      "The task preserves the relationship between Ignite capabilities and the official integration documentation.",
      0
    ),
    recordedEvent(
      "live-advanced-mode",
      "policy",
      "policy",
      "Select Advanced mode",
      "The complete task and the need for comprehensive retrieval",
      "Auto with mode advanced",
      "Advanced mode allows additional retrieval work when one pass is insufficient. The recording does not claim an unobserved number of internal passes.",
      100,
      {
        edgeId: "request-policy",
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
      "live-advanced-results",
      "web-iq",
      "tool",
      "Retrieve the broader evidence set",
      "POST /v3/auto with mode advanced",
      "HTTP 200 with ten cited evidence items",
      "The captured response connected the Ignite announcement, Web IQ best practices, Responses API web search, Foundry prompt-agent documentation, and Microsoft IQ context.",
      1200,
      {
        edgeId: "policy-web-iq",
        notice: "Auto Advanced handled a dependent product-and-integration question as one research task. The response contains ten evidence objects with citations; the recording does not expose hidden internal pass counts.",
        highlights: [
          {
            label: "results[]",
            match: "\"results\":",
            title: "Broader evidence package",
            text: "Advanced mode returns a multi-item evidence set for a dependent task. This does not reveal or imply an exact number of hidden retrieval passes."
          },
          {
            label: "Auto + Auto Advanced",
            match: "\"content\": \"Today we're announcing",
            title: "Capability evidence",
            text: "The first result supports the Ignite 2026 changes, including Auto and Auto Advanced, from a first-party Web IQ source."
          },
          {
            label: "Foundry direct path",
            match: "\"content\": \"In this quickstart, you call the Responses API",
            title: "Integration evidence",
            text: "A Microsoft Learn result supports the Responses API agent pattern, showing where Web IQ-backed web search can enter the model request."
          },
          {
            label: "citations[].url",
            match: "\"url\": \"https://learn.microsoft.com/en-us/azure/foundry/agents/quickstarts/responses-api\"",
            title: "Traceable source",
            text: "A citation URL lets a reviewer open the supporting source and verify the exact claim independently."
          },
          {
            label: "querySignals",
            match: "\"querySignals\":",
            title: "Visible response metadata",
            text: "Use documented response metadata as evidence about the request; do not invent hidden model prompts, scoring, or internal orchestration."
          }
        ],
        transcript: rawAutoAdvancedResponse
      }
    ),
    recordedEvent(
      "live-advanced-evidence",
      "evidence",
      "review",
      "Connect the evidence to the question",
      "Cited evidence across product, API, and Foundry integration sources",
      "A claim map showing what each source supports",
      "The evidence includes the Auto/Auto Advanced capability story and the direct Foundry web-search integration, while the toolbox distinction remains a separate documented check.",
      1300,
      { edgeId: "web-iq-evidence" }
    ),
    recordedEvent(
      "live-advanced-final",
      "response",
      "final",
      "Prepare a cited research handoff",
      "Ten captured evidence items with source URLs",
      "A verified evidence package for a human-reviewed brief",
      "The portal recording proves retrieval, not a generated final answer. Model synthesis and review remain separate.",
      1400,
      {
        edgeId: "evidence-response",
        status: "Advanced evidence captured",
        recommendation: "Use Auto Advanced when the question has dependent facts or requires broader source coverage; keep the resulting claims traceable to the cited evidence.",
        nextAction: "A responsible reviewer or chosen model synthesizes the evidence and verifies that the direct Foundry path is not confused with the hosted-agent toolbox path."
      }
    )
  ],
  "Auto Advanced"
);
import { rawAutoAdvancedResponse } from "./auto-advanced-raw-response.mjs";
import { rawAutoResponse } from "./auto-lite-raw-response.mjs";
import { rawNewsResponse } from "./news-raw-response.mjs";

