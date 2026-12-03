import test from "node:test";
import assert from "node:assert/strict";
import { scenarios } from "../data.mjs";

class Element {
  constructor(tagName) {
    this.tagName = tagName.toLowerCase();
    this.className = "";
    this.children = [];
    this.attributes = {};
    this.listeners = {};
    this.text = "";
    this.disabled = false;
  }
  get textContent() { return this.text + this.children.map(child => child.textContent).join(""); }
  set textContent(value) { this.text = String(value); this.children = []; }
  append(...children) {
    this.children.push(...children.map(child => typeof child === "string" ? textNode(child) : child));
  }
  replaceChildren(...children) { this.text = ""; this.children = []; this.append(...children); }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  addEventListener(name, callback) { this.listeners[name] = callback; }
  click() {
    assert.equal(this.disabled, false);
    this.listeners.click?.();
  }
  scrollIntoView() {}
  querySelectorAll(selector) {
    return this.children.flatMap(child => {
      if (!(child instanceof Element)) return [];
      const matches = selector.startsWith(".")
        ? child.className.split(/\s+/).includes(selector.slice(1))
        : child.tagName === selector;
      return [...(matches ? [child] : []), ...child.querySelectorAll(selector)];
    });
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }
}

function textNode(text) { return { textContent: String(text) }; }

test("showcase presents each request and response with usable highlights", async () => {
  const original = Object.fromEntries(["document", "window", "location"]
    .map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)]));
  const main = new Element("main");
  const navigation = ["#home", "#learn", "#showcase"].map(hash => {
    const anchor = new Element("a");
    anchor.hash = hash;
    return anchor;
  });
  const listeners = {};
  globalThis.document = {
    querySelector: selector => selector === "main" ? main : null,
    querySelectorAll: selector => selector === ".site-header nav a" ? navigation : [],
    createElement: tag => new Element(tag),
    createTextNode: textNode
  };
  globalThis.location = { hash: "#showcase" };
  globalThis.window = {
    addEventListener: (name, callback) => { listeners[name] = callback; },
    scrollTo() {}
  };

  try {
    await import("../app.mjs");
    const button = label => {
      const match = main.querySelectorAll("button").find(item => item.textContent === label);
      assert.ok(match, `missing ${label} button`);
      return match;
    };

    for (const scenario of scenarios) {
      location.hash = `#showcase/${scenario.id}`;
      listeners.hashchange();
      assert.match(main.querySelector(".step-caption").textContent, /^Step 1 of 2:/);
      assert.equal(main.querySelector(".response-highlights").querySelectorAll("button").length, 0);
      const request = main.querySelector(".request-body").textContent;
      const response = main.querySelector(".response-body");
      assert.notEqual(response.textContent, scenario.events[1].transcript);
      if (scenario.mode === "recorded") {
        assert.equal(request, scenario.events[0].requestBody);
        assert.equal(main.querySelector(".response-context").textContent,
          "Retrieved evidence, not a generated answer.");
      } else {
        assert.match(request, /Illustrative request/);
        assert.equal(main.querySelector(".call-method").textContent, "Illustrative");
        assert.equal(main.querySelector(".call-endpoint").textContent, "Named scope required");
        assert.equal(main.querySelector(".response-status").textContent, "Illustrative output");
      }

      button("Next").click();
      assert.match(main.querySelector(".step-caption").textContent, /^Step 2 of 2:/);
      assert.equal(response.textContent, scenario.events[1].transcript);
      const highlights = main.querySelector(".response-highlights").querySelectorAll("button");
      assert.equal(highlights.length, scenario.events[1].highlights?.length ?? 0);
      highlights.forEach((highlight, index) => {
        highlight.click();
        assert.equal(response.querySelector("mark").textContent, scenario.events[1].highlights[index].match);
        assert.equal(response.textContent, scenario.events[1].transcript);
      });

      button("Back").click();
      assert.match(main.querySelector(".step-caption").textContent, /^Step 1 of 2:/);
      assert.notEqual(response.textContent, scenario.events[1].transcript);
      assert.equal(main.querySelector(".response-highlights").querySelectorAll("button").length, 0);
      assert.equal(main.textContent.includes("Compress long waits"), false);
    }

    const speed = main.querySelector("select");
    speed.value = "4";
    speed.listeners.change();
    button("Play").click();
    assert.equal(button("Pause").textContent, "Pause");
    await new Promise(resolve => setTimeout(resolve, 750));
    assert.match(main.querySelector(".step-caption").textContent, /^Step 2 of 2:/);
    button("Restart").click();
    assert.match(main.querySelector(".step-caption").textContent, /^Step 1 of 2:/);
  } finally {
    for (const [name, descriptor] of Object.entries(original)) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  }
});
