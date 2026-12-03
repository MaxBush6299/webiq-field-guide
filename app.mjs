import { site, topology, scenarios } from "./data.mjs";
import { validate, stateAt, playbackDelay, routeFrom, nodeLines } from "./model.mjs";

const main = document.querySelector("main");
const namespace = "http://www.w3.org/2000/svg";
let timer;
let playing = false;
let speed = 1;
let compressWaits = true;
let currentScenario;
let cursor = 0;
let learnStep = 0;
let renderStep;
let paneOpen = false;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function svg(tag, attributes, text) {
  const node = document.createElementNS(namespace, tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  if (text !== undefined) node.textContent = text;
  return node;
}
function link(label, href, className = "button") {
  const node = el("a", className, label);
  node.href = href;
  return node;
}
function button(label, action) {
  const node = el("button", "", label);
  node.type = "button";
  node.addEventListener("click", action);
  return node;
}
function image() {
  const figure = el("figure");
  const img = el("img");
  img.src = site.image;
  img.alt = site.imageAlt;
  img.width = 1536;
  img.height = 1024;
  img.decoding = "async";
  img.fetchPriority = "high";
  figure.append(img, el("figcaption", "muted", site.imageCredit));
  return figure;
}
function home() {
  const hero = el("section", "webiq-masthead");
  const heroImage = el("img");
  heroImage.src = site.image;
  heroImage.alt = site.imageAlt;
  heroImage.width = 1536;
  heroImage.height = 1024;
  heroImage.fetchPriority = "high";
  heroImage.decoding = "async";
  const heroOverlay = el("div", "webiq-wordmark");
  heroOverlay.append(el("p", "eyebrow", "The public-web grounding layer for AI"),
    el("h1", "", site.hero),
    el("p", "hero-credit", "Microsoft Web IQ"));
  hero.append(heroImage, heroOverlay);

  const definition = el("section", "definition-band");
  const definitionTitle = el("div");
  definitionTitle.append(el("p", "eyebrow", "01 / What it is"),
    el("h2", "", "Current evidence for models that need to know what changed."));
  const definitionCopy = el("div", "definition-copy");
  definitionCopy.append(el("p", "definition-lead", site.introduction),
    el("p", "", "Web IQ retrieves and ranks public-web evidence. It does not generate the final answer, access private company information, approve an action, or execute one."));
  definition.append(definitionTitle, definitionCopy);

  const routes = el("section", "route-chapter");
  const routesHeading = el("div", "chapter-heading");
  routesHeading.append(el("p", "eyebrow", "02 / Choose the route"),
    el("h2", "", "Start with Auto. Use a specialist when the task is specific."),
    el("p", "", "Auto keeps a complete question together and lets Web IQ select evidence types. Specialized APIs give your application explicit control of each search."));
  routes.append(routesHeading);
  const routeList = el("div", "route-list");
  for (const route of site.routes) {
    const row = el("article", "route-row");
    const identity = el("div", "route-identity");
    identity.append(el("span", "route-index", route.index), el("h3", "", route.name),
      el("p", "route-mode", route.mode));
    const explanation = el("div", "route-explanation");
    explanation.append(el("p", "", route.description),
      el("p", "route-use", route.useWhen));
    row.append(identity, explanation);
    routeList.append(row);
  }
  routes.append(routeList);

  const foundry = el("section", "foundry-chapter");
  const foundryHeading = el("div", "chapter-heading chapter-heading-light");
  foundryHeading.append(el("p", "eyebrow", "03 / Microsoft Foundry"),
    el("h2", "", "Web IQ can sit inside the model path—or inside the agent path."),
    el("p", "", "The direct routes are different from the toolbox route. That distinction determines which grounding service actually runs."));
  foundry.append(foundryHeading);
  const foundryPaths = el("div", "foundry-paths");
  for (const pathway of site.foundry) {
    const panel = el("article", "foundry-path");
    const learnLink = el("a", "foundry-learn-link", pathway.linkLabel);
    learnLink.href = pathway.href;
    learnLink.rel = "noreferrer";
    panel.append(el("p", "eyebrow", pathway.label),
      el("h3", "", pathway.title),
      el("p", "", pathway.text),
      learnLink);
    foundryPaths.append(panel);
  }
  foundry.append(foundryPaths,
    el("p", "foundry-note", "Important: Direct Responses API and direct prompt-agent web search use Web IQ. The hosted-agent toolbox path uses Grounding with Bing Search. Web IQ connection costs and compliance implications still apply."));

  const stack = el("section", "stack-chapter");
  const stackCopy = el("div", "stack-copy");
  stackCopy.append(el("p", "eyebrow", "04 / Add it to your stack"),
    el("h2", "", "Keep the model, keep the framework, add grounded public evidence."),
    el("p", "lead", "Web IQ is model-agnostic. Choose the integration boundary that fits the application rather than rebuilding the AI stack around retrieval."));
  const stackFigure = el("figure", "stack-figure");
  const stackImage = el("img");
  stackImage.src = site.visualStories[0].image;
  stackImage.alt = site.visualStories[0].alt;
  stackImage.width = 1536;
  stackImage.height = 1024;
  stackImage.loading = "lazy";
  stackImage.decoding = "async";
  stackFigure.append(stackImage, el("figcaption", "muted", "Scope the evidence before it reaches model context."));
  stack.append(stackCopy, stackFigure);
  const integrationList = el("div", "integration-list");
  for (const path of site.integrationPaths) {
    const row = el("article", "integration-row");
    row.append(el("span", "route-index", path.index), el("h3", "", path.title), el("p", "", path.text));
    integrationList.append(row);
  }
  stack.append(integrationList);

  const repo = el("section", "repo-chapter");
  const repoHeading = el("div", "chapter-heading");
  repoHeading.append(el("p", "eyebrow", "05 / Choose a proven starting point"),
    el("h2", "", "What customers can take from the Web IQ samples repository"),
    el("p", "", "The repository is a set of runnable educational samples—not production reference architectures. Pick the example that matches the interaction, identity, and deployment problem you already have."));
  repo.append(repoHeading);
  const sampleList = el("div", "sample-list");
  site.repoSamples.forEach((sample, index) => {
    const sampleLink = el("a", "sample-row");
    sampleLink.href = sample.href;
    sampleLink.rel = "noreferrer";
    sampleLink.append(el("span", "sample-number", String(index + 1).padStart(2, "0")),
      (() => {
        const name = el("div", "sample-name");
        name.append(el("h3", "", sample.title), el("p", "sample-format", sample.format));
        return name;
      })(),
      el("p", "sample-description", sample.description),
      el("span", "sample-arrow", "↗"));
    sampleList.append(sampleLink);
  });
  repo.append(sampleList,
    link("Open the full Web IQ samples repository", "https://github.com/microsoft/webiq-samples"));

  const invitation = el("section", "demo-invitation");
  const invitationCopy = el("div");
  invitationCopy.append(el("p", "eyebrow", "See the routes in motion"),
    el("h2", "", "One stable architecture. Four contrasting decisions."),
    el("p", "", "Replay fresh grounding, source control, safe failure, and Auto Advanced as short, recordable walkthroughs."));
  invitationCopy.append(link("Open the demo showcase", "#showcase"));
  invitation.append(invitationCopy);
  const invitationImage = el("img");
  invitationImage.src = site.visualStories[1].image;
  invitationImage.alt = site.visualStories[1].alt;
  invitationImage.width = 1536;
  invitationImage.height = 1024;
  invitationImage.loading = "lazy";
  invitationImage.decoding = "async";
  invitation.append(invitationImage);

  const sources = el("details", "sources");
  sources.append(el("summary", "", "Sources and product notes"));
  const sourceList = el("ul");
  for (const source of site.sources) {
    const item = el("li");
    const anchor = el("a", "", source.label);
    anchor.href = source.href;
    anchor.rel = "noreferrer";
    sourceList.append(item);
    item.append(anchor);
  }
  sources.append(sourceList,
    el("p", "muted", "Product availability, endpoint capabilities, pricing, limits, and benchmark claims can change. Confirm current Microsoft documentation before customer use."));
  main.append(hero, definition, routes, foundry, stack, repo, invitation, sources);
}
function learn() {
  const intro = el("section", "learn-intro");
  intro.append(el("p", "eyebrow", "Learn / One controlled path"),
    el("h1", "", site.learnTitle),
    el("p", "lead", site.learnSummary));
  const caseBand = el("section", "learn-case");
  const routeSummary = el("div", "learn-route-summary");
  for (const label of ["Web Search", "ProductDocs scope", "Chosen model", "Human review"]) {
    routeSummary.append(el("span", "", label));
  }
  caseBand.append(el("span", "learn-case-label", "THE QUESTION"),
    el("p", "", site.learnCase), routeSummary);

  const shell = el("section", "learn-shell");
  const tabs = el("nav", "learn-rail");
  tabs.setAttribute("aria-label", "Worked example stages");
  site.learn.forEach((step, i) => {
    const tab = button("", () => {
      learnStep = i;
      main.replaceChildren();
      learn();
    });
    tab.className = "learn-rail-step";
    tab.setAttribute("aria-current", String(i === learnStep ? "step" : "false"));
    const copy = el("span", "learn-step-copy");
    copy.append(el("span", "learn-step-title", step.title),
      el("span", "learn-step-route", step.route));
    tab.append(el("span", "learn-step-number", String(i + 1).padStart(2, "0")), copy);
    tabs.append(tab);
  });
  const current = site.learn[learnStep];
  const stage = el("article", "learn-stage");
  const stageHeader = el("div", "learn-stage-header");
  const stageCopy = el("div");
  stageCopy.append(el("p", "eyebrow", `${current.route} / Stage ${learnStep + 1} of ${site.learn.length}`),
    el("h2", "", current.title),
    el("p", "lead", current.text));
  stageHeader.append(el("span", "learn-stage-number", String(learnStep + 1).padStart(2, "0")),
    stageCopy);
  stage.append(stageHeader);
  const contract = el("div", "learn-contract");
  for (const [label, value] of [
    ["Gets", current.input],
    ["Produces", current.output],
    ["Boundary", current.boundary]
  ]) {
    const item = el("div", "learn-contract-item");
    item.append(el("p", "eyebrow", label), el("p", "", value));
    contract.append(item);
  }
  stage.append(contract);
  const source = el("a", "learn-source-link", current.sourceLabel);
  source.href = current.sourceHref;
  source.rel = "noreferrer";
  stage.append(source);
  const controls = el("div", "controls learn-controls");
  const previous = button("Previous stage", () => tabs.children[learnStep - 1].click());
  const next = button("Next stage", () => tabs.children[learnStep + 1].click());
  previous.disabled = learnStep === 0;
  next.disabled = learnStep === site.learn.length - 1;
  controls.append(previous, next, link("See it in the demo", "#showcase/approved-sources", "text-link"));
  stage.append(controls);
  shell.append(tabs, stage);
  const outcome = el("section", "learn-outcome");
  outcome.append(el("p", "eyebrow", "The learning outcome"),
    el("h2", "", "You should be able to name who does each job."),
    el("p", "lead", "Web IQ retrieves evidence. The chosen model generates. Application policy constrains. Human or application authority decides what happens next."),
    el("p", "muted", scenarios[0].provenance));
  main.append(intro, caseBand, shell, outcome);
}
function stop() {
  clearTimeout(timer);
  timer = undefined;
  playing = false;
}
function schedule() {
  clearTimeout(timer);
  if (!playing) return;
  timer = setTimeout(() => {
    if (cursor < currentScenario.events.length - 1) cursor += 1;
    if (cursor === currentScenario.events.length - 1) stop();
    renderStep();
    schedule();
  }, playbackDelay(currentScenario.events[cursor], speed, compressWaits));
}
function move(index) {
  stop();
  cursor = index;
  renderStep();
}
function chart() {
  const drawing = svg("svg", { viewBox: "0 0 1080 360", role: "img", "aria-label": "System flow" });
  const defs = svg("defs", {});
  const marker = svg("marker", { id: "arrow", viewBox: "0 0 10 10", refX: 9, refY: 5,
    markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" });
  marker.append(svg("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: "context-stroke" }));
  defs.append(marker);
  drawing.append(defs);
  const edgeMap = new Map();
  for (const edge of topology.edges) {
    const from = topology.nodes.find(node => node.id === edge.from);
    const to = topology.nodes.find(node => node.id === edge.to);
    const group = svg("g", { class: "edge" });
    const x1 = from.x + 80, x2 = to.x - 80;
    const mid = (x1 + x2) / 2;
    group.append(svg("path", { d: `M${x1},${from.y} C${mid},${from.y} ${mid},${to.y} ${x2},${to.y}`, "marker-end": "url(#arrow)" }));
    group.append(svg("text", {
      x: (from.x + to.x) / 2,
      y: Math.min(from.y, to.y) - 50,
      "text-anchor": "middle"
    }, edge.label));
    edgeMap.set(edge.id, group);
    drawing.append(group);
  }
  const nodeMap = new Map();
  for (const node of topology.nodes) {
    const group = svg("g", { class: "flow-node", transform: `translate(${node.x - 80},${node.y - 42})` });
    group.append(svg("title", {}, `${node.type}: ${node.label}`),
      svg("rect", { width: 160, height: 84, rx: 2 }),
      svg("text", { class: "node-type", x: 14, y: 23 }, node.type.toUpperCase()));
    nodeLines(node.label).forEach((line, i) => {
      const attributes = { class: "node-label", x: 14, y: 49 + i * 18 };
      if (line.length > 18) Object.assign(attributes, { textLength: 132, lengthAdjust: "spacingAndGlyphs" });
      group.append(svg("text", attributes, line));
    });
    nodeMap.set(node.id, group);
    drawing.append(group);
  }
  return { drawing, edgeMap, nodeMap };
}
function detail(parent, title, text) {
  parent.append(el("h3", "", title), el("p", "", text));
}
function showcase(scenario) {
  currentScenario = scenario;
  cursor = 0;
  const intro = el("section", "demo-intro");
  intro.append(el("p", "eyebrow", "Demo showcase"),
    el("h1", "", "Four scenarios. One architecture."),
    el("p", "lead", "Compare each request with its response, including an illustrative safe pause when a required scope is unavailable."));
  const selector = el("nav", "scenario-selector");
  selector.setAttribute("aria-label", "Choose a scenario");
  scenarios.forEach((sample, index) => {
    const anchor = link(sample.title, `#showcase/${sample.id}`, "scenario-choice");
    const indexLabel = el("span", "scenario-index", String(index + 1).padStart(2, "0"));
    anchor.replaceChildren(indexLabel, document.createTextNode(sample.title));
    if (sample.id === scenario.id) anchor.setAttribute("aria-current", "page");
    selector.append(anchor);
  });
  const heading = el("div", "scenario-heading");
  const mode = el("span", "mode-badge", scenario.mode === "recorded" ? "Recorded demo" : "Illustrative demo");
  heading.append(mode, el("h2", "", scenario.title), el("p", "", scenario.summary));
  const requestBrief = el("section", "demo-request");
  const requestFacts = el("details");
  requestFacts.append(el("summary", "", "View supplied facts"));
  scenario.request.forEach(fact => requestFacts.append(el("p", "", fact)));
  requestBrief.append(el("p", "eyebrow", "The question"),
    el("h2", "", scenario.question),
    requestFacts);
  const workspace = el("section", "recording-workspace");
  const explanation = el("article", "recording-explanation");
  explanation.append(el("p", "eyebrow", "What to notice"),
    el("h2", "recording-step-title"),
    el("p", "recording-step-description"),
    el("div", "recording-step-contract"));
  const responsePanel = el("section", "response-panel");
  const responseHeader = el("div", "response-panel-header");
  const responseHeading = el("div");
  responseHeading.append(el("p", "eyebrow", "Web IQ response"),
    el("h2", "", scenario.mode === "recorded" ? "Public response body" : "Illustrative failure"));
  if (scenario.mode === "recorded") {
    responseHeading.append(el("p", "response-context", "Retrieved evidence, not a generated answer."));
  }
  responseHeader.append(responseHeading,
    el("span", "response-status",
      scenario.mode === "recorded" ? "Recorded output" : "Illustrative output"));
  const responseText = el("pre", "response-body");
  responsePanel.append(responseHeader, responseText);
  const callBody = el("div", "call-body");
  const requestPanel = el("section", "request-panel");
  const requestHeader = el("div", "call-panel-header");
  requestHeader.append(el("span", "call-method", scenario.mode === "recorded" ? "POST" : "Illustrative"),
    el("span", "call-endpoint"));
  const requestText = el("pre", "request-body");
  requestPanel.append(requestHeader, requestText);
  callBody.append(requestPanel, responsePanel);
  workspace.append(explanation, callBody);
  const highlightList = el("div", "response-highlights");
  explanation.append(highlightList);
  const controls = el("div", "controls");
  const restart = button("Restart", () => move(0));
  const back = button("Back", () => move(cursor - 1));
  const next = button("Next", () => move(cursor + 1));
  const play = button("Play", () => {
    if (playing) stop();
    else {
      if (cursor === scenario.events.length - 1) cursor = 0;
      playing = true;
    }
    renderStep();
    schedule();
  });
  play.className = "primary-control";
  const speedLabel = el("label", "", "Speed ");
  const speedSelect = el("select");
  for (const value of [0.5, 1, 2, 4]) {
    const option = el("option", "", `${value}x`);
    option.value = value;
    speedSelect.append(option);
  }
  speedSelect.value = String(speed);
  speedSelect.addEventListener("change", () => {
    speed = Number(speedSelect.value);
    schedule();
  });
  speedLabel.append(speedSelect);
  const waitLabel = el("label");
  const waitInput = el("input");
  waitInput.type = "checkbox";
  waitInput.checked = compressWaits;
  waitInput.addEventListener("change", () => {
    compressWaits = waitInput.checked;
    schedule();
  });
  waitLabel.append(waitInput, document.createTextNode(" Compress long waits"));
  controls.append(play, back, next, restart, speedLabel);
  if (scenario.events.some(event => event.kind === "wait")) controls.append(waitLabel);
  const caption = el("p", "step-caption");
  caption.setAttribute("aria-live", "polite");
  caption.setAttribute("aria-atomic", "true");
  const provenance = el("p", "provenance", scenario.provenance);
  main.append(intro, selector, heading, requestBrief, workspace, controls, caption, provenance);

  renderStep = () => {
    const state = stateAt(scenario, cursor);
    explanation.querySelector(".recording-step-title").textContent = state.event.label;
    explanation.querySelector(".recording-step-description").textContent =
      state.event.notice ?? state.event.description;
    const contract = explanation.querySelector(".recording-step-contract");
    contract.replaceChildren();
    for (const [label, value] of [
      ["Input", state.event.input],
      ["Result", state.event.output]
    ]) {
      const item = el("div", "recording-contract-item");
      item.append(el("span", "recording-contract-label", label), el("p", "", value));
      contract.append(item);
    }
    const visibleTranscript = state.event.transcript
      ?? reachedPreview(scenario, cursor);
    responseText.textContent = visibleTranscript;
    highlightList.replaceChildren();
    const activeHighlights = scenario.events.slice(0, cursor + 1)
      .findLast(event => event.highlights)?.highlights ?? [];
    for (const highlight of activeHighlights) {
      const marker = button("", () => {
        const start = responseText.textContent.indexOf(highlight.match);
        if (start < 0) return;
        const text = responseText.textContent;
        const before = document.createTextNode(text.slice(0, start));
        const mark = el("mark", "response-highlight", text.slice(start, start + highlight.match.length));
        const after = document.createTextNode(text.slice(start + highlight.match.length));
        responseText.replaceChildren(before, mark, after);
        mark.scrollIntoView({ block: "center", behavior: "smooth" });
      });
      marker.className = "highlight-marker";
      marker.append(el("span", "highlight-key", highlight.label),
        (() => {
          const copy = el("span", "highlight-copy");
          copy.append(el("strong", "", highlight.title),
            el("span", "", highlight.text));
          return copy;
        })());
      highlightList.append(marker);
    }
    const latestRequest = scenario.events.slice(0, cursor + 1)
      .findLast(event => event.requestBody);
    requestText.textContent = latestRequest?.requestBody
      ?? `Illustrative request\n${scenario.events[0].input}\n${scenario.events[0].output}`;
    const endpoint = scenario.mode === "illustrative" ? "Named scope required" :
      scenario.recording?.integration?.includes("News") ? "/v3/search/news" : "/v3/auto";
    callBody.querySelector(".call-endpoint").textContent = endpoint;
    back.disabled = cursor === 0;
    next.disabled = state.final;
    play.textContent = playing ? "Pause" : state.final ? "Play again" : "Play";
    caption.textContent = `Step ${cursor + 1} of ${state.count}: ${state.event.label}${state.final ? ` - ${state.event.status}` : ""}`;
  };
  renderStep();
}

function reachedPreview(scenario, index) {
  const latest = scenario.events.slice(0, index + 1)
    .findLast(event => event.transcript);
  return latest?.transcript
    ?? (scenario.mode === "recorded"
      ? "Advance to the response to see the captured evidence."
      : "Advance to the response to see the illustrative failure.");
}
function navigate() {
  // An ordinary document anchor is not a page route.
  if (location.hash === "#main") return;
  stop();
  renderStep = undefined;
  main.replaceChildren();
  const route = routeFrom(location.hash, scenarios);
  main.className = route.page === "showcase" ? "showcase" :
    route.page === "home" ? "home" : route.page === "learn" ? "learn-page" : "";
  for (const anchor of document.querySelectorAll(".site-header nav a")) {
    anchor.setAttribute("aria-current", anchor.hash === `#${route.page}` ? "page" : "false");
  }
  if (route.page === "home") home();
  else if (route.page === "learn") learn();
  else if (route.page === "showcase") showcase(route.scenario);
  else main.append(el("h1", "", "Page not found"), link("Return home", "#home"));
  window.scrollTo({ top: 0, behavior: "instant" });
}
try {
  validate(topology, scenarios);
  document.title = site.title;
  navigate();
  window.addEventListener("hashchange", navigate);
  window.addEventListener("resize", () => renderStep?.());
} catch (error) {
  stop();
  console.error("Showcase initialization failed", error);
  main.replaceChildren(el("h1", "", "The showcase could not load"),
    el("p", "", error instanceof Error ? error.message : "Unknown initialization error"));
}
