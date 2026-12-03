const scenarioFields = [
  "id", "title", "summary", "question", "request", "provenance",
  "events"
];

const eventFields = [
  "id", "nodeId", "kind", "label", "description", "input", "output",
  "edgeId", "viaNodes", "viaEdgeIds", "skippedNodeIds", "playbackMs", "recordedAtMs", "requestBody", "notice", "transcript",
  "highlights",
  "probabilities", "threshold", "status", "recommendation", "nextAction"
];

function pick(object, fields, name) {
  if (!object || typeof object !== "object" || Array.isArray(object)) {
    throw new TypeError(`${name} must be an object`);
  }
  return Object.fromEntries(fields
    .filter(field => object[field] !== undefined)
    .map(field => [field, structuredClone(object[field])]));
}

function requirePublicText(value, name) {
  if (typeof value !== "string" || !value.trim()) {
    throw new TypeError(`${name} must be nonempty public-safe text`);
  }
  const forbidden = /(authorization\s*:|x-apikey\s*:|bearer\s+[a-z0-9._~-]+|<script\b)/i;
  if (forbidden.test(value)) {
    throw new Error(`${name} contains credentials or executable markup`);
  }
}

export function projectRecording(input) {
  if (!input || typeof input !== "object") {
    throw new TypeError("Recording input must be an object");
  }
  if (input.recordingPrivate?.sourceRunId) {
    throw new Error("Private source identifiers must not enter a public projection");
  }
  const recording = pick(input.recording, ["runLabel", "integration", "capturedAt"], "recording");
  for (const [field, value] of Object.entries(recording)) requirePublicText(value, `recording.${field}`);

  const scenario = pick(input, scenarioFields, "scenario");
  for (const field of ["id", "title", "summary", "question", "provenance"]) {
    requirePublicText(scenario[field], `scenario.${field}`);
  }
  if (!Array.isArray(scenario.request) || !scenario.request.length ||
      !Array.isArray(scenario.events) || !scenario.events.length) {
    throw new TypeError("A recording needs request facts and events");
  }
  scenario.request.forEach((fact, index) => requirePublicText(fact, `request[${index}]`));
  scenario.events = scenario.events.map((event, index) => {
    const projected = pick(event, eventFields, `events[${index}]`);
    for (const field of ["id", "nodeId", "kind", "label", "description", "input", "output"]) {
      requirePublicText(projected[field], `events[${index}].${field}`);
    }
    for (const field of ["transcript", "status", "recommendation", "nextAction"]) {
      if (projected[field] !== undefined) requirePublicText(projected[field], `events[${index}].${field}`);
    }
    return projected;
  });

  return {
    ...scenario,
    mode: "recorded",
    recording
  };
}
