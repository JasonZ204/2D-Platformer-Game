// Extension: canvas
// A general-purpose interactive canvas
//
// extension.json declares this canvas and its actions, so the canvas is listed
// without starting this process; the process starts when the canvas is first
// opened. This entry point registers the canvas from that same declaration, so
// the two cannot drift apart: declare the canvas's actions and input schemas in
// extension.json, and add a handler below for each declared action. To add
// another canvas, declare it in extension.json and register it with its own
// createCanvas call below; every declared canvas must be registered.
// extension.json accepts only the $schema, schemaVersion, version, initialization,
// tools, canvases, and commands fields; any other field turns on-demand loading
// off.
//
// This single-file skeleton is a starting point. For more complex canvases
// (multiple actions with non-trivial logic, shared state, a custom renderer,
// etc.) prefer splitting things out: move each action handler into its own
// function, extract `open`/`onClose` into helpers, and pull large units
// (renderer assets, schema definitions, shared utilities) into sibling files
// imported from this entry point. Keep extension.mjs focused on wiring.

import { createServer } from "node:http";
import { joinSession, createCanvas } from "@microsoft/copilot-sdk/extension";
import manifest from "./extension.json" with { type: "json" };

const servers = new Map();
const states = new Map();

function renderHtml(instanceId) {
    return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="theme-color" content="#ffffff" />
    <title>Canvas</title>
    <style>
      :root { --status-bar-color: var(--background-color-default, #ffffff); }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        background: var(--background-color-default, #ffffff);
        color: var(--text-color-default, #1f2328);
        font-family: var(--font-sans, system-ui, sans-serif);
      }
      main {
        width: min(560px, calc(100vw - 32px));
        border: 1px solid var(--border-color-default, #d0d7de);
        border-radius: 16px;
        padding: 28px;
        background: var(--background-color-inset, #f6f8fa);
      }
      h1 { margin: 0 0 8px; font-size: var(--text-title-large, 26px); }
      p { color: var(--text-color-muted, #656d76); }
      .counter {
        margin: 24px 0;
        text-align: center;
        font-size: 72px;
        line-height: 1;
        font-weight: var(--font-weight-semibold, 700);
        font-variant-numeric: tabular-nums;
      }
      .actions { display: flex; gap: 8px; }
      button {
        flex: 1;
        border: 1px solid var(--border-color-default, #d0d7de);
        border-radius: 8px;
        padding: 10px 14px;
        background: var(--background-color-default, #ffffff);
        color: var(--text-color-default, #1f2328);
        cursor: pointer;
        font: inherit;
      }
      button.primary {
        border-color: var(--border-color-accent-emphasis, #0969da);
        background: var(--background-color-accent-emphasis, #0969da);
        color: var(--color-white, #ffffff);
      }
      code { color: var(--text-color-muted, #656d76); }
    </style>
  </head>
  <body>
    <main>
      <h1>Canvas</h1>
      <p>Interactive canvas for <code>${instanceId}</code></p>
      <div class="counter" id="count">0</div>
      <div class="actions">
        <button class="primary" id="increment">Increment</button>
        <button id="reset">Reset</button>
      </div>
    </main>
    <script>
      async function refresh() {
        const response = await fetch("/state");
        const state = await response.json();
        document.getElementById("count").textContent = state.count;
      }
      document.getElementById("increment").addEventListener("click", async () => {
        await fetch("/increment", { method: "POST" });
        await refresh();
      });
      document.getElementById("reset").addEventListener("click", async () => {
        await fetch("/reset", { method: "POST" });
        await refresh();
      });
      refresh();
    </script>
  </body>
</html>`;
}

async function startServer(instanceId) {
    const server = createServer((req, res) => {
        if (req.url === "/state") {
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(states.get(instanceId) ?? { count: 0 }));
            return;
        }
        if (req.url === "/increment" && req.method === "POST") {
            const state = states.get(instanceId) ?? { count: 0 };
            state.count += 1;
            states.set(instanceId, state);
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(state));
            return;
        }
        if (req.url === "/reset" && req.method === "POST") {
            const state = { count: 0 };
            states.set(instanceId, state);
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(state));
            return;
        }
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(renderHtml(instanceId));
    });
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;
    return { server, url: `http://127.0.0.1:${port}/` };
}

const actionHandlers = {
    increment: async (ctx) => {
        const amount = ctx.input?.amount ?? 1;
        const state = states.get(ctx.instanceId) ?? { count: 0 };
        state.count += amount;
        states.set(ctx.instanceId, state);
        return { count: state.count };
    },
    reset: async (ctx) => {
        const state = { count: 0 };
        states.set(ctx.instanceId, state);
        return state;
    },
};

const [declaration] = manifest.canvases;

await joinSession({
    canvases: { definitions: [
        createCanvas({
            ...declaration,
            actions: declaration.actions?.map((action) => {
                const handler = Object.hasOwn(actionHandlers, action.name)
                    ? actionHandlers[action.name]
                    : undefined;
                if (typeof handler !== "function") {
                    throw new Error(`No handler for action "${action.name}" declared in extension.json`);
                }
                return { ...action, handler };
            }),
            open: async (ctx) => {
                let entry = servers.get(ctx.instanceId);
                if (!entry) {
                    entry = await startServer(ctx.instanceId);
                    servers.set(ctx.instanceId, entry);
                }
                if (!states.has(ctx.instanceId)) {
                    states.set(ctx.instanceId, { count: 0 });
                }
                return {
                    title: declaration.displayName,
                    url: entry.url,
                };
            },
            onClose: async (ctx) => {
                const entry = servers.get(ctx.instanceId);
                if (entry) {
                    servers.delete(ctx.instanceId);
                    await new Promise((resolve) => entry.server.close(() => resolve()));
                }
            },
        }),
    ] },
});
