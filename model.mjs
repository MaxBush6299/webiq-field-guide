const kinds = new Set(["request", "score", "policy", "agent", "tool", "wait", "review", "final"]);
const idPattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

function requireValue(condition, message) {
  if (!condition) throw new Error(`Showcase data: ${message}`);
}
function text(value) { return typeof value === "string" && value.trim().length > 0; }
function uniqueIds(items, name) {
  requireValue(Array.isArray(items) && items.length > 0, `${name} must be a nonempty array`);
  const ids = new Set();
  for (const item of items) {
    requireValue(item && idPattern.test(item.id) && !ids.has(item.id), `${name} has invalid or duplicate id`);
    ids.add(item.id);
  }
  return ids;
}

export function validate(topology, scenarios) {
  requireValue(topology && typeof topology === "object", "topology is required");
  const nodes = uniqueIds(topology.nodes, "nodes");
  for (const node of topology.nodes) {
    requireValue(text(node.label) && text(node.type), `node ${node.id} requires label/type`);
    requireValue(node.label.length <= 32 && node.type.length <= 12,
      `node ${node.id} needs shorter label/type (32/12 characters maximum)`);
    requireValue(Number.isFinite(node.x) && node.x >= 66 && node.x <= 1014 &&
      Number.isFinite(node.y) && node.y >= 42 && node.y <= 318, `node ${node.id} is outside canvas bounds`);
  }
  const edges = uniqueIds(topology.edges, "edges");
  for (const edge of topology.edges) {
    requireValue(nodes.has(edge.from) && nodes.has(edge.to) && text(edge.label), `invalid edge ${edge.id}`);
  }
  uniqueIds(scenarios, "scenarios");
  for (const scenario of scenarios) {
    requireValue(["illustrative", "recorded"].includes(scenario.mode), `${scenario.id} has invalid mode`);
    for (const field of ["title", "summary", "question", "provenance"]) {
      requireValue(text(scenario[field]), `${scenario.id} requires ${field}`);
    }
    requireValue(Array.isArray(scenario.request) && scenario.request.length > 0 &&
      scenario.request.every(text), `${scenario.id} requires request facts`);
    if (scenario.mode === "recorded") {
      requireValue(scenario.recording && text(scenario.recording.runLabel) &&
        text(scenario.recording.integration) && text(scenario.recording.capturedAt),
        `${scenario.id} recorded mode requires public recording provenance`);
    } else {
      requireValue(scenario.captureStatus === "awaiting-approved-recording",
        `${scenario.id} illustrative mode must disclose recording status`);
    }
    uniqueIds(scenario.events, `${scenario.id} events`);
    let timestamp = -1;
    const skipped = new Set();
    const visited = new Set();
    scenario.events.forEach((event, i) => {
      requireValue(nodes.has(event.nodeId) && kinds.has(event.kind), `invalid event ${event.id}`);
      for (const field of ["label", "description", "input", "output"]) {
        requireValue(text(event[field]), `${event.id} requires ${field}`);
      }
      requireValue(Number.isFinite(event.playbackMs) && event.playbackMs >= 0 &&
        event.playbackMs <= 3600000, `${event.id} has invalid playback delay`);
      if (event.edgeId !== undefined) {
        requireValue(edges.has(event.edgeId) &&
          topology.edges.find(edge => edge.id === event.edgeId).to === event.nodeId,
        `${event.id} has invalid arrival edge`);
      }
      if (event.viaNodes !== undefined || event.viaEdgeIds !== undefined) {
        requireValue(Array.isArray(event.viaNodes) && Array.isArray(event.viaEdgeIds) &&
          event.viaNodes.length > 0 && event.viaNodes.length === event.viaEdgeIds.length &&
          event.edgeId !== undefined,
        `${event.id} has an invalid grouped path`);
        let from = scenario.events[i - 1]?.nodeId
          ?? topology.edges.find(edge => edge.id === event.viaEdgeIds[0])?.from;
        for (let pathIndex = 0; pathIndex < event.viaNodes.length; pathIndex++) {
          const pathEdge = topology.edges.find(edge => edge.id === event.viaEdgeIds[pathIndex]);
          requireValue(pathEdge && pathEdge.from === from &&
            pathEdge.to === event.viaNodes[pathIndex] &&
            nodes.has(event.viaNodes[pathIndex]),
          `${event.id} has an invalid grouped path`);
          from = pathEdge.to;
        }
        const arrival = topology.edges.find(edge => edge.id === event.edgeId);
        requireValue(arrival?.from === from && arrival.to === event.nodeId,
          `${event.id} has an invalid grouped path`);
      }
      if (event.recordedAtMs !== undefined) {
        requireValue(scenario.mode === "recorded" && Number.isFinite(event.recordedAtMs) &&
          event.recordedAtMs >= timestamp, `${event.id} has invalid recorded timestamp`);
        timestamp = event.recordedAtMs;
      }
      requireValue(!skipped.has(event.nodeId), `${event.id} executes a skipped node`);
      for (const id of event.viaNodes ?? []) {
        requireValue(!skipped.has(id), `${event.id} executes a skipped node`);
        visited.add(id);
      }
      visited.add(event.nodeId);
      if (event.skippedNodeIds !== undefined) {
        requireValue(Array.isArray(event.skippedNodeIds), `${event.id} has invalid skip list`);
        for (const id of event.skippedNodeIds) {
          requireValue(nodes.has(id) && !visited.has(id), `${event.id} skips an invalid or visited node`);
          skipped.add(id);
        }
      }
      if (event.probabilities !== undefined) {
        requireValue(Array.isArray(event.probabilities) && event.probabilities.length > 0 &&
          event.probabilities.every(p => p && text(p.label) &&
            Number.isFinite(p.value) && p.value >= 0 && p.value <= 1),
        `${event.id} has invalid probabilities`);
      }
      if (event.threshold !== undefined) {
        requireValue(event.probabilities && Number.isFinite(event.threshold) &&
          event.threshold >= 0 && event.threshold <= 1, `${event.id} has invalid threshold`);
      }
      const final = i === scenario.events.length - 1;
      requireValue((event.kind === "final") === final, `${scenario.id} needs a unique final event last`);
      if (final) {
        requireValue(text(event.status) && text(event.recommendation) && text(event.nextAction),
          `${scenario.id} final event needs status, recommendation and nextAction`);
      } else {
        requireValue(event.status === undefined && event.recommendation === undefined &&
          event.nextAction === undefined, `${event.id} leaks a final outcome before the final event`);
      }
    });
  }
  return true;
}

export function stateAt(scenario, index) {
  if (!Number.isInteger(index) || index < 0 || index >= scenario.events.length) {
    throw new RangeError("Event index is outside the scenario");
  }
  const reached = scenario.events.slice(0, index + 1);
  const event = scenario.events[index];
  return {
    event, index, count: scenario.events.length,
    visitedNodes: new Set(reached.flatMap(e => [...(e.viaNodes ?? []), e.nodeId])),
    visitedEdges: new Set(reached.flatMap(e => [...(e.viaEdgeIds ?? []), ...(e.edgeId ? [e.edgeId] : [])])),
    skippedNodes: new Set(reached.flatMap(e => e.skippedNodeIds ?? [])),
    final: event.kind === "final",
    transcript: reached.map(e => e.transcript ?? `${e.label}\n${e.output}`).join("\n\n")
  };
}

export function playbackDelay(event, speed, compressWaits) {
  if (![0.5, 1, 2, 4].includes(speed)) throw new RangeError("Unsupported speed");
  const delay = compressWaits && event.kind === "wait" ? Math.min(event.playbackMs, 800) : event.playbackMs;
  return Math.max(100, delay / speed);
}

export function routeFrom(hash, scenarios) {
  const normalized = hash.replace(/^#/, "") || "home";
  if (normalized === "home" || normalized === "learn") return { page: normalized };
  if (normalized === "showcase") return { page: "showcase", scenario: scenarios[0] };
  if (normalized.startsWith("showcase/")) {
    const scenario = scenarios.find(s => s.id === normalized.slice("showcase/".length));
    if (scenario) return { page: "showcase", scenario };
  }
  return { page: "missing" };
}

export function nodeLines(label) {
  if (label.length <= 16) return [label];
  const spaces = [...label.matchAll(/\s+/g)].map(match => match.index);
  if (!spaces.length) return [label];
  const split = spaces.reduce((best, index) =>
    Math.abs(index - label.length / 2) < Math.abs(best - label.length / 2) ? index : best);
  return [label.slice(0, split).trim(), label.slice(split).trim()];
}
