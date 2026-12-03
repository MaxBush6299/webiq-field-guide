import { liveAutoScenario, liveNewsScenario, liveAdvancedScenario } from "./recordings/portal-live.mjs";

export const site = {
  title: "Microsoft Web IQ field guide",
  hero: "Web IQ",
  introduction: "Microsoft Web IQ is a suite of AI-native web search and grounding APIs that gives LLMs, AI agents, and applications access to current, relevant public-web information. It returns citation-ready evidence; your model and application logic decide what to say and what to do next.",
  image: "./assets/generated/hero-evidence-observatory.webp",
  imageAlt: "A tactile evidence workspace gathers several kinds of public information into one reviewable set of cited material.",
  imageCredit: "Original visual generated with Microsoft Foundry MAI-Image-2.7 (2026-11-02), then optimized as WebP.",
  visualStories: [
    {
      image: "./assets/generated/scope-gate.webp",
      alt: "Approved evidence passes through a visible source-policy gate while excluded evidence remains outside the review path.",
      caption: "Source scope is a retrieval control, not a model prompt decoration."
    },
    {
      image: "./assets/generated/multi-pass-research.webp",
      alt: "A single question moves through a few controlled evidence passes before reaching a structured, cited outcome.",
      caption: "Auto Advanced makes a multi-pass research loop one bounded experience."
    }
  ],
  highlights: [
    {
      eyebrow: "One call",
      title: "Auto",
      text: "A complete question can fan out across eligible Web IQ evidence types and return cited passages."
    },
    {
      eyebrow: "Harder questions",
      title: "Auto Advanced",
      text: "Iterative retrieval can check evidence sufficiency, rewrite gaps, and run additional passes."
    },
    {
      eyebrow: "Beyond prose",
      title: "Structured knowledge",
      text: "Places and Weather supply compact, model-ready facts alongside public-web evidence."
    },
    {
      eyebrow: "Source control",
      title: "Scopes",
      text: "Named include and exclude rules constrain retrieval before results reach the model."
    }
  ],
  routes: [
    {
      index: "01",
      name: "Auto",
      mode: "Default starting point",
      description: "Give Web IQ a complete question and let it select relevant evidence types across web, news, places, weather, images, and more.",
      useWhen: "Start here when speed matters and the question is straightforward or related to one topic."
    },
    {
      index: "02",
      name: "Auto Advanced",
      mode: "Multi-pass research",
      description: "Run additional retrieval passes for complex questions that need evidence from several documents or dependent facts.",
      useWhen: "Choose it when comprehensiveness matters more than the extra retrieval work."
    },
    {
      index: "03",
      name: "Web + News",
      mode: "Orchestrated search",
      description: "Control each lookup explicitly with focused Web Search or News Search requests and query-relevant passages.",
      useWhen: "Use these when your agent owns the research sequence or needs a specific result type."
    },
    {
      index: "04",
      name: "Images + Video",
      mode: "Media search",
      description: "Retrieve public-web images or videos with metadata when the evidence is visual or media-based.",
      useWhen: "Use them for product discovery, demonstrations, launch coverage, or visual evidence."
    },
    {
      index: "05",
      name: "Browse",
      mode: "Known URL",
      description: "Extract focused content from a live URL when the application already knows which page matters.",
      useWhen: "Use it for verification, extraction, and source review after an earlier step identified a page."
    },
    {
      index: "06",
      name: "Places + structured data",
      mode: "Fact-ready evidence",
      description: "Use structured Places information and other supported evidence types instead of parsing only unstructured prose.",
      useWhen: "Use it when the workflow needs addresses, hours, coordinates, weather, or compact structured facts."
    }
  ],
  foundry: [
    {
      index: "A",
      label: "Responses API",
      title: "Add web_search to one model request",
      text: "Web search is powered by Web IQ and is available directly through the Responses API `web_search` tool. The model can retrieve real-time public-web information and return current answers with inline citations.",
      boundary: "Direct path: Web IQ.",
      href: "https://learn.microsoft.com/azure/foundry/openai/how-to/web-search",
      linkLabel: "Microsoft Learn: Responses API web search"
    },
    {
      index: "B",
      label: "Foundry Agent Service",
      title: "Add WebSearchTool to a prompt agent",
      text: "A prompt agent can use `WebSearchTool` directly without a toolbox or separate Bing project connection. This direct agent path uses Web IQ and supports general web search and image search.",
      boundary: "Direct prompt-agent path: Web IQ.",
      href: "https://learn.microsoft.com/azure/foundry/agents/how-to/tools/web-search#add-web-search-directly-to-an-agent",
      linkLabel: "Microsoft Learn: prompt-agent web search"
    },
    {
      index: "C",
      label: "Hosted agent toolbox",
      title: "Know when the underlying service changes",
      text: "A hosted agent using `WebSearchToolboxTool` connects through a toolbox MCP endpoint. That toolbox path uses Grounding with Bing Search, not Web IQ. Keep the direct-agent and toolbox paths distinct.",
      boundary: "Toolbox path: Grounding with Bing Search.",
      href: "https://learn.microsoft.com/azure/foundry/agents/how-to/tools/web-search#choose-a-web-grounding-scenario",
      linkLabel: "Microsoft Learn: toolbox grounding paths"
    }
  ],
  integrationPaths: [
    {
      index: "01",
      title: "REST",
      text: "Call the public Web IQ APIs from any application and shape requests, evidence selection, and citations in your own code."
    },
    {
      index: "02",
      title: "MCP",
      text: "Expose Web IQ to an MCP-capable agent. Select a named scope on each tool call when the workflow requires a source boundary."
    },
    {
      index: "03",
      title: "Official SDKs",
      text: "Use typed clients for Python, TypeScript, Rust, Java, or .NET while keeping authentication and source controls outside source control."
    },
    {
      index: "04",
      title: "Foundry native tools",
      text: "Use direct Responses API or prompt-agent web search for the simplest model-to-grounding path in Microsoft Foundry."
    }
  ],
  repoSamples: [
    {
      title: "Movie Night",
      format: "TypeScript / React",
      description: "Agent-planned Auto queries, linked citations, and movie media in a customer chat experience.",
      href: "https://github.com/microsoft/webiq-samples/tree/main/samples/typescript/movie-chat"
    },
    {
      title: "Foundry Voice Agent",
      format: "Python + TypeScript",
      description: "A Foundry voice agent decides when to search Web IQ Auto and presents cited evidence after speaking.",
      href: "https://github.com/microsoft/webiq-samples/tree/main/samples/python/foundry-voice-agent"
    },
    {
      title: "Market briefing",
      format: "Python",
      description: "Turn Web and News passages into a cited Markdown briefing with your preferred model.",
      href: "https://github.com/microsoft/webiq-samples/tree/main/samples/python/market-briefing"
    },
    {
      title: "Vendor questionnaire",
      format: "Python",
      description: "Use Browse passages to prepare public-company evidence for a vendor security questionnaire without calling a model.",
      href: "https://github.com/microsoft/webiq-samples/tree/main/samples/python/vendor-questionnaire"
    },
    {
      title: "Auto claim check",
      format: "Python",
      description: "Run one Auto call and show supporting web and news evidence for human review before publication.",
      href: "https://github.com/microsoft/webiq-samples/tree/main/samples/python/claim-check"
    },
    {
      title: "Managed-identity gateway",
      format: "Terraform / APIM",
      description: "Protect Web IQ behind Entra authentication, query redaction, and optional operational telemetry.",
      href: "https://github.com/microsoft/webiq-samples/tree/main/samples/terraform/apim-managed-identity"
    },
    {
      title: "Web IQ resource",
      format: "Terraform / AzAPI",
      description: "Create the Azure Web IQ resource, then connect its resource ID to obtain an AppID in the Developer Portal.",
      href: "https://github.com/microsoft/webiq-samples/tree/main/samples/terraform/webiq-resource"
    },
    {
      title: "Named scopes",
      format: "Python / .NET / Rust",
      description: "Manage reusable source controls through the Customer Management API and consume scoped search results.",
      href: "https://github.com/microsoft/webiq-samples/tree/main/samples/python/named-scopes"
    }
  ],
  sources: [
    {
      label: "Web IQ overview",
      href: "https://learn.microsoft.com/web-iq/overview"
    },
    {
      label: "Integration options",
      href: "https://learn.microsoft.com/web-iq/integrations/overview"
    },
    {
      label: "Filter results with Scopes",
      href: "https://learn.microsoft.com/web-iq/guides/create-scopes"
    },
    {
      label: "Use the Web IQ MCP server",
      href: "https://learn.microsoft.com/web-iq/integrations/mcp"
    },
    {
      label: "What's new at Ignite 2026",
      href: "https://techcommunity.microsoft.com/blog/azuredevcommunityblog/whats-new-with-web-iq-ignite-2026-edition/4574183"
    },
    {
      label: "Microsoft Web IQ samples",
      href: "https://github.com/microsoft/webiq-samples"
    },
    {
      label: "Foundry Responses API web search",
      href: "https://learn.microsoft.com/azure/foundry/openai/how-to/web-search"
    },
    {
      label: "Foundry Agent Service web search",
      href: "https://learn.microsoft.com/azure/foundry/agents/how-to/tools/web-search"
    },
    {
      label: "Web design best practices for 2026",
      href: "https://www.designrush.com/agency/website-design-development/trends/web-design-best-practices"
    }
  ],
  learnTitle: "From a live question to a responsible answer",
  learnSummary: "Follow one product-compatibility question through route selection, source control, Web IQ retrieval, model generation, and human review.",
  learnCase: "A customer asks whether a newly released docking station works with their managed device. The answer depends on current public product documentation, and the application may answer only from approved product sources.",
  learn: [
    {
      title: "Keep the question complete",
      text: "Preserve the product, managed-device context, version, and date-sensitive requirement. The grounding request should describe the information to find, not the formatting of the final answer.",
      input: "The full customer question plus trusted product and policy context.",
      output: "One bounded research need with no missing critical qualifier.",
      boundary: "Web IQ is for public-web information. Do not put private customer configuration, secrets, or internal records in a public-web query.",
      route: "Request quality",
      sourceLabel: "Query best practices",
      sourceHref: "https://learn.microsoft.com/web-iq/guides/best-practices"
    },
    {
      title: "Choose the retrieval route",
      text: "Auto is the normal starting point when Web IQ should select evidence types. This example uses Web Search because the application needs explicit control of the result shape and a reusable approved-source scope.",
      input: "The complete question and the application's control requirements.",
      output: "A route decision: Auto, Auto Advanced, or a specialized API.",
      boundary: "Auto Advanced is for more comprehensive multi-step retrieval; it is not a separate model and does not guarantee complete coverage.",
      route: "Web Search",
      sourceLabel: "Auto and Auto Advanced guidance",
      sourceHref: "https://learn.microsoft.com/web-iq/guides/best-practices#choose-auto-or-auto-advanced"
    },
    {
      title: "Apply the source policy",
      text: "The application selects a named ProductDocs scope and keeps failOnMissingScope at true. A failed or missing scope stops the request instead of silently broadening it to unapproved results.",
      input: "The chosen route, the named scope, and the application's mandatory control.",
      output: "A scoped request that either applies the intended source boundary or fails.",
      boundary: "A Web IQ scope filters sources; it is not an Entra permission scope. App code should select it on every protected request.",
      route: "ProductDocs scope",
      sourceLabel: "Filter results with Scopes",
      sourceHref: "https://learn.microsoft.com/web-iq/guides/create-scopes"
    },
    {
      title: "Retrieve cited evidence",
      text: "Web IQ returns ranked passages with titles, URLs, timestamps, and provenance. The application selects the passages that support each part of the compatibility answer.",
      input: "A focused Web Search request with the approved scope.",
      output: "Citation-ready public-web context for the model or agent.",
      boundary: "Web IQ is the grounding layer, not an LLM. Included sources are eligible, but their presence does not guarantee a matching indexed result.",
      route: "Web IQ evidence",
      sourceLabel: "Web Search reference",
      sourceHref: "https://learn.microsoft.com/web-iq/reference/web-search"
    },
    {
      title: "Generate with the chosen model",
      text: "A custom application passes selected evidence to its model. In the direct Foundry Responses API or prompt-agent path, the Web IQ-backed web search tool can retrieve evidence inside the model or agent request and return inline citations.",
      input: "The question, selected or tool-retrieved evidence, and application instructions.",
      output: "A cited draft answer with uncertainty where the evidence is incomplete.",
      boundary: "A generated answer remains a model output. Keep model reasoning, source attribution, application policy, and authority to act separate.",
      route: "Model / Foundry",
      sourceLabel: "Foundry web search",
      sourceHref: "https://learn.microsoft.com/azure/foundry/openai/how-to/web-search"
    },
    {
      title: "Review and hand off",
      text: "The application checks that each material claim has supporting evidence, preserves uncertainty, and routes the result for customer delivery or human review. No device, policy, or business action is taken by this walkthrough.",
      input: "Draft answer, evidence map, source-policy result, and delivery rules.",
      output: "A cited answer, clarification request, or review handoff.",
      boundary: "A recommendation is not execution. Web IQ does not approve a device change or carry out a customer action.",
      route: "Human authority",
      sourceLabel: "Web IQ FAQ",
      sourceHref: "https://learn.microsoft.com/web-iq/resources/faq"
    }
  ]
};

export const topology = {
  nodes: [
    { id: "request", label: "Customer request", type: "input", x: 85, y: 195 },
    { id: "policy", label: "App policy", type: "control", x: 275, y: 195 },
    { id: "web-iq", label: "Microsoft Web IQ", type: "grounding", x: 475, y: 195 },
    { id: "evidence", label: "Cited evidence", type: "evidence", x: 675, y: 195 },
    { id: "model", label: "Chosen model", type: "generation", x: 675, y: 70 },
    { id: "response", label: "Response / review", type: "authority", x: 930, y: 195 }
  ],
  edges: [
    { id: "request-policy", from: "request", to: "policy", label: "question" },
    { id: "policy-web-iq", from: "policy", to: "web-iq", label: "scoped request" },
    { id: "web-iq-evidence", from: "web-iq", to: "evidence", label: "ranked context" },
    { id: "evidence-model", from: "evidence", to: "model", label: "citations" },
    { id: "evidence-response", from: "evidence", to: "response", label: "evidence handoff" },
    { id: "model-response", from: "model", to: "response", label: "draft answer" },
    { id: "web-iq-response", from: "web-iq", to: "response", label: "failure handoff" }
  ]
};

function event(id, nodeId, kind, label, input, output, description, extra = {}) {
  return {
    id,
    nodeId,
    kind,
    label,
    description,
    input,
    output,
    playbackMs: 1500,
    ...extra
  };
}

function scenario(id, title, summary, question, request, events) {
  return {
    id,
    title,
    summary,
    question,
    request,
    events,
    mode: "illustrative",
    captureStatus: "awaiting-approved-recording",
    provenance: "Illustrative walkthrough with authored events and presentation pacing. No Web IQ or model call is shown as captured. Replace with sanitized approved recordings before external use."
  };
}

export const scenarios = [
  liveAutoScenario,
  liveNewsScenario,
  scenario(
    "safe-pause",
    "Safe pause on missing scope",
    "A required scope cannot be applied. The application must not silently broaden the search.",
    "Can the assistant answer when its mandatory source boundary is unavailable?",
    [
      "The workflow requires a named scope.",
      "failOnMissingScope is true.",
      "The application has no approved policy for an unrestricted fallback."
    ],
    [
      event(
        "receive-constrained",
        "request",
        "request",
        "Receive the constrained request",
        "A question requiring approved-source evidence",
        "A request with an explicit source boundary",
        "The user's question cannot be separated from the policy that governs it."
      ),
      event(
        "set-required-scope",
        "policy",
        "policy",
        "Set the required scope",
        "Question and mandatory scope configuration",
        "A fail-closed Web IQ request",
        "The app passes the scope name and keeps failOnMissingScope at its safe default of true.",
        { edgeId: "request-policy" }
      ),
      event(
        "scope-fails",
        "web-iq",
        "tool",
        "Report the scope failure",
        "A search request naming a missing or unavailable scope",
        "A documented error instead of unrestricted results",
        "A confirmed missing scope or scope-application failure stops this workflow. The application does not strip the scope and retry.",
        {
          edgeId: "policy-web-iq",
          skippedNodeIds: ["evidence", "model"],
          transcript: "Illustrative failure: the requested scope cannot be applied.\n\nSafe behavior: preserve the requirement, report the failure, and do not retry without the scope."
        }
      ),
      event(
        "review-failure",
        "response",
        "final",
        "Request a safe next step",
        "Scope failure and the mandatory policy",
        "A clarification or administrator handoff",
        "The application surfaces the policy failure instead of presenting an unsupported answer.",
        {
          edgeId: "web-iq-response",
          status: "More evidence needed",
          recommendation: "Pause the answer, verify that the intended scope exists and has propagated, then rerun the scoped request.",
          nextAction: "An administrator checks the scope and access, or an authorized owner approves a different source policy. No unrestricted answer is generated."
        }
      )
    ]
  ),
  liveAdvancedScenario
];
