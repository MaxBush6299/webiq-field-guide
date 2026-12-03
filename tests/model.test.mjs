import test from "node:test";
import assert from "node:assert/strict";
import { topology, scenarios } from "../data.mjs";
import { validate, stateAt, playbackDelay, routeFrom, nodeLines } from "../model.mjs";
import { projectRecording } from "../recording-projector.mjs";

function mutate(change) {
  const diagram = structuredClone(topology);
  const cases = structuredClone(scenarios);
  change(diagram, cases);
  return () => validate(diagram, cases);
}

test("all bundled scenarios satisfy the contract", () => {
  assert.equal(validate(topology, scenarios), true);
});

test("scenario walkthroughs use a request and response stage", () => {
  for (const scenario of scenarios) {
    assert.equal(scenario.events.length, 2, `${scenario.id} should have two stages`);
    if (scenario.mode === "recorded") {
      assert.equal(scenario.events[0].requestBody?.trim().startsWith("{"), true);
    }
    assert.equal(scenario.events.at(-1).kind, "final");
  }
});

test("grouped response paths trace the complete topology", () => {
  const autoResponse = stateAt(scenarios[0], 1);
  assert.deepEqual([...autoResponse.visitedNodes], ["request", "policy", "web-iq", "evidence", "response"]);
  assert.deepEqual([...autoResponse.visitedEdges],
    ["request-policy", "policy-web-iq", "web-iq-evidence", "evidence-response"]);
  assert.throws(mutate((diagram, cases) => {
    cases[0].events[1].viaEdgeIds[2] = "evidence-model";
  }), /grouped path/);
});

test("IDs must be unique", () => {
  assert.throws(mutate((diagram) => {
    diagram.nodes[1].id = diagram.nodes[0].id;
  }), /duplicate/);
});

test("events cannot reference unknown nodes or edges", () => {
  assert.throws(mutate((diagram, cases) => {
    cases[0].events[0].nodeId = "absent";
  }), /invalid event/);
  assert.throws(mutate((diagram, cases) => {
    cases[0].events[1].edgeId = "absent";
  }), /arrival edge/);
});

test("arrival edges must target the active node", () => {
  assert.throws(mutate((diagram, cases) => {
    cases[0].events[1].edgeId = "policy-web-iq";
  }), /arrival edge/);
});

test("node cards must remain within the viewBox", () => {
  assert.throws(mutate((diagram) => {
    diagram.nodes[0].x = 0;
  }), /canvas bounds/);
});

test("probability values and optional thresholds must be valid", () => {
  assert.throws(mutate((diagram, cases) => {
    cases[0].events[1].probabilities = [{ label: "Invalid", value: 2 }];
  }), /probabilities/);
  assert.throws(mutate((diagram, cases) => {
    cases[0].events[1].probabilities = [{ label: "Valid", value: 0.5 }];
    cases[0].events[1].threshold = -0.1;
  }), /threshold/);
});

test("illustrative pacing cannot masquerade as captured timing", () => {
  assert.throws(mutate((diagram, cases) => {
    cases[2].events[0].recordedAtMs = 100;
  }), /timestamp/);
});

test("captured timestamps must be monotonic", () => {
  assert.throws(mutate((diagram, cases) => {
    cases[0].mode = "recorded";
    cases[0].captureStatus = undefined;
    cases[0].recording = {
      runLabel: "Demo run",
      integration: "REST",
      capturedAt: "2026-12-03"
    };
    cases[0].events[0].recordedAtMs = 200;
    cases[0].events[1].recordedAtMs = 100;
  }), /timestamp/);
});

test("recorded mode requires public provenance", () => {
  assert.throws(mutate((diagram, cases) => {
    delete cases[0].recording;
  }), /recording provenance/);
});

test("recorded retrieval events include a full response body", () => {
  for (const scenario of scenarios.filter(item => item.mode === "recorded")) {
    const response = scenario.events.at(-1);
    assert.ok(response.transcript?.trim().startsWith("{"),
      `${scenario.id} response must be the raw JSON body`);
    assert.ok(response.transcript.length > 1000,
      `${scenario.id} must not use a summary transcript`);
  }
});

test("recorded highlights point to actual response text", () => {
  for (const scenario of scenarios.filter(item => item.mode === "recorded")) {
    const event = scenario.events.find(item => item.highlights);
    assert.ok(event, `${scenario.id} needs review highlights`);
    for (const highlight of event.highlights) {
      assert.ok(event.transcript.includes(highlight.match),
        `${scenario.id} missing highlight match: ${highlight.label}`);
    }
  }
});

test("a final event must contain a recommendation and next action", () => {
  assert.throws(mutate((diagram, cases) => {
    delete cases[0].events.at(-1).recommendation;
  }), /recommendation/);
});

test("a final event must be unique and last", () => {
  assert.throws(mutate((diagram, cases) => {
    cases[0].events[0].kind = "final";
  }), /final event last/);
});

test("future final status and transcript stay hidden", () => {
  const start = stateAt(scenarios[0], 0);
  assert.equal(start.final, false);
  assert.equal(start.event.status, undefined);
  assert.ok(!start.transcript.includes(scenarios[0].events.at(-1).recommendation));
  assert.equal(stateAt(scenarios[0], scenarios[0].events.length - 1).final, true);
});

test("intermediate events cannot carry final outcomes", () => {
  assert.throws(mutate((diagram, cases) => {
    cases[0].events[0].status = "Done";
  }), /leaks/);
});

test("skipped nodes stay skipped and cannot execute", () => {
  const failedScope = stateAt(scenarios[2], 1);
  assert.deepEqual([...failedScope.skippedNodes], ["model", "evidence"]);
  assert.throws(mutate((diagram, cases) => {
    cases[2].events[1].viaNodes = ["policy", "web-iq", "evidence"];
    cases[2].events[1].viaEdgeIds = ["request-policy", "policy-web-iq", "web-iq-evidence"];
    cases[2].events[1].edgeId = "evidence-response";
  }), /skipped node|skip list|invalid or visited/);
});

test("scenario changes do not mutate the master diagram", () => {
  const before = JSON.stringify(topology);
  stateAt(scenarios[0], 1);
  const switched = stateAt(scenarios[2], 0);
  assert.deepEqual([...switched.visitedNodes], ["request"]);
  assert.deepEqual([...switched.skippedNodes], ["model"]);
  assert.equal(JSON.stringify(topology), before);
});

test("indices are bounded", () => {
  assert.throws(() => stateAt(scenarios[0], -1), RangeError);
  assert.throws(() => stateAt(scenarios[0], 100), RangeError);
});

test("compression changes wait pacing only", () => {
  const wait = { kind: "wait", playbackMs: 8000 };
  const ordinary = { kind: "tool", playbackMs: 1200 };
  assert.equal(playbackDelay(wait, 1, false), 8000);
  assert.equal(playbackDelay(wait, 1, true), 800);
  assert.equal(playbackDelay(ordinary, 2, true), 600);
  assert.throws(() => playbackDelay(wait, 0, true), /speed/);
});

test("deep links work and invalid routes are explicit", () => {
  assert.equal(routeFrom("", scenarios).page, "home");
  assert.equal(routeFrom("#learn", scenarios).page, "learn");
  assert.equal(routeFrom("#showcase", scenarios).scenario.id, "fresh-grounding");
  assert.equal(routeFrom("#showcase/safe-pause", scenarios).scenario.id, "safe-pause");
  assert.equal(routeFrom("#showcase/absent", scenarios).page, "missing");
});

test("long first words never create an empty label line", () => {
  assert.deepEqual(nodeLines("Supercalifragilistic step"), ["Supercalifragilistic", "step"]);
  assert.deepEqual(nodeLines("Evidence"), ["Evidence"]);
  assert.equal(nodeLines("A longer but bounded node label").length, 2);
});

test("labels too long to read must be shortened", () => {
  assert.throws(mutate((diagram) => {
    diagram.nodes[0].label = "An extremely long description instead of a short node name";
  }), /shorter label/);
});

test("recording projector allowlists public fields", () => {
  const source = structuredClone(scenarios[0]);
  source.recording = {
    runLabel: "Compatibility example",
    integration: "REST",
    capturedAt: "2026-12-03",
    token: "must-not-pass"
  };
  source.rawLog = { private: true };
  const projected = projectRecording(source);
  assert.equal(projected.mode, "recorded");
  assert.equal(projected.recording.token, undefined);
  assert.equal(projected.rawLog, undefined);
  assert.equal(projected.captureStatus, undefined);
  assert.deepEqual(projected.events[1].viaNodes, source.events[1].viaNodes);
  assert.deepEqual(projected.events[1].viaEdgeIds, source.events[1].viaEdgeIds);
  assert.equal(validate(topology, [projected]), true);
});

test("recording projector rejects credentials and executable markup", () => {
  const source = structuredClone(scenarios[0]);
  source.recording = {
    runLabel: "Authorization: Bearer abc",
    integration: "REST",
    capturedAt: "2026-12-03"
  };
  assert.throws(() => projectRecording(source), /credentials/);
  source.recording.runLabel = "<script>alert(1)</script>";
  assert.throws(() => projectRecording(source), /executable markup/);
});
