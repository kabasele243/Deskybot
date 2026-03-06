Here is the updated Architectural Design Document.

It completely separates the **Studio** (the visual builder) into its own dedicated package, removing it from the desktop client. It also explicitly details how a complex workflow like your **System Design** mode is translated from hardcoded TypeScript into this new visual graph paradigm.

You can save this as `ARCHITECTURE.md`.

---

# Wingy: Dynamic Visual Graph Engine

## Architectural Design Document

### 1. Project Vision & Overview

Wingy is a dynamic, AI-powered desktop "wingman" for developers. The core philosophy is a **JSON-Driven Architecture** where the application is strictly divided into two completely separate environments:

1. **The Studio (Web App):** A visual node-based builder where developers design complex AI pipelines (modes) and export them as JSON manifests.
2. **The Wingman (Desktop Client & Server):** The execution engine that consumes these JSON files to dynamically route context, instantiate Mastra AI agents, and stream results to the user.

There is no hardcoded AI workflow logic in the backend. All features are defined by data.

### 2. Technology Stack

- **Architecture:** Monorepo (npm workspaces)
- **Shared Layer:** TypeScript, Zod (Schema validation)
- **Studio (Visual Builder):** React, Vite, Tailwind CSS, `@xyflow/react` (React Flow)
- **Client (Desktop Execution):** Electron, React, Vite, Tailwind CSS
- **Server (AI Engine):** Node.js, Express, `@mastra/core`

---

### 3. Monorepo Structure

The monorepo is divided into four distinct packages to strictly separate the build environment from the execution environment.

#### 3.1 `/shared` (The Data Contract)

Contains the strict Zod schemas guaranteeing safe data transfer across the entire platform.

- **`ModeManifest`**: The JSON payload containing the mode `id`, `name`, `uiTemplate` (e.g., `chat`, `canvas`), and the `graph` object.
- **`NodeSchema` / `EdgeSchema**`: The structure of the visual graph logic.

#### 3.2 `/studio` (The Visual Builder Web App)

A standalone React web application (runs in the browser, completely independent of Electron).

- **Infinite Canvas:** Uses `@xyflow/react` for drag-and-drop node building.
- **Custom Nodes:** `<InputNode />`, `<AgentNode />`, `<ToolNode />`, `<OutputNode />`.
- **Export Engine:** Translates the visual graph state into a standard `ModeManifest` JSON.
- _Workflow:_ Users build their modes here in the browser and click "Export to Wingy", which saves the JSON to the user's local `~/.wingy/modes/` directory.

#### 3.3 `/client` (The Desktop Application)

The Electron desktop application. It knows nothing about node graphs or building pipelines. It is purely an execution interface.

- **Dynamic Sidebar:** Reads the user's `~/.wingy/modes/` directory and renders available custom modes.
- **Mode Renderer:** Reads the selected mode's `uiTemplate` property and renders the appropriate layout (e.g., standard chat window, side-by-side code editor, or a whiteboard canvas).
- **Native Context:** Handles Electron IPC for screen captures, audio recording, and global hotkeys.

#### 3.4 `/server` (The AI Execution Engine)

A local Node.js server designed purely to compile and execute JSON.

- **Mode Registry:** Watches `~/.wingy/modes/` and caches valid JSON manifests.
- **The Graph Compiler:** Dynamically converts the JSON nodes into Mastra `Agent` instances and strings them together into a Mastra `Workflow` using `.then()` chaining.
- **Execution API (`POST /api/execute`):** Executes the compiled Mastra workflow and streams the SSE response back to the desktop client.

---

### 4. How to Create a Mode: The "System Design" Example

To understand how this architecture works, here is how a complex, multi-agent pipeline like **System Design** is built entirely in the `/studio` and executed by the `/server`, replacing the need for hardcoded TypeScript files.

#### Step 1: Building the Pipeline in the Studio

Instead of writing orchestration code, a user opens the `/studio` web app and drags the following nodes onto the canvas:

1. **Input Node:** Connects the user's initial prompt (e.g., "Design WhatsApp").
2. **Agent Node 1 (HLD - High Level Design):**

- _Configuration:_ User pastes the system prompt: _"You are an expert system design architect. Generate the High-Level Design..."_
- _Model Selection:_ GPT-4o.

3. **Agent Node 2 (BOE - Back of Envelope):**

- _Configuration:_ User pastes the system prompt: _"You are an expert in capacity planning. Calculate the bandwidth and storage..."_

4. **Agent Node 3 (API & Data):**

- _Configuration:_ User pastes the system prompt: _"Define the gRPC API contracts and PostgreSQL database schema..."_

5. **Agent Node 4 (Deep Dive):**

- _Configuration:_ User pastes the system prompt: _"Identify single points of failure and bottlenecks in this architecture..."_

6. **Output Node:** Aggregates the final markdown.

#### Step 2: Wiring the Graph

The user drags edges (lines) between the nodes to enforce the execution order:
`Input Node` ➔ `HLD Agent` ➔ `BOE Agent` ➔ `API Agent` ➔ `Deep Dive Agent` ➔ `Output Node`

#### Step 3: Exporting the JSON Manifest

Clicking "Save" in the Studio generates a `system-design.json` file structured like this:

```json
{
  "id": "system-design-expert",
  "name": "System Design Interviewer",
  "uiTemplate": "canvas",
  "graph": {
    "nodes": [
      { "id": "input_1", "type": "input" },
      {
        "id": "agent_hld",
        "type": "agent",
        "data": {
          "systemPrompt": "You are an expert architect...",
          "model": "gpt-4o"
        }
      },
      {
        "id": "agent_boe",
        "type": "agent",
        "data": {
          "systemPrompt": "Calculate capacity...",
          "model": "claude-3-5-sonnet"
        }
      }
      // ... API and Deep Dive nodes
    ],
    "edges": [
      { "source": "input_1", "target": "agent_hld" },
      { "source": "agent_hld", "target": "agent_boe" }
      // ... subsequent edges
    ]
  }
}
```

#### Step 4: Dynamic Execution (The Client & Server)

1. **The Client:** The Electron app detects `system-design.json`. The user selects "System Design Interviewer" from the sidebar, types "Design WhatsApp", and hits enter.
2. **The Server's Graph Compiler:** The backend receives the request. It reads the JSON, and creates a dynamic Mastra Workflow in memory:

- Instantiates `Agent(hld_prompt)`, wraps it in `Step A`.
- Instantiates `Agent(boe_prompt)`, wraps it in `Step B`.
- Wires them: `StepA.then(StepB)`.

3. **Result:** The pipeline runs, and the comprehensive system design breakdown is streamed back to the desktop application.

By separating the Studio from the Client, Wingy becomes an extensible platform where any developer can visually author an AI mode in the browser, drop the JSON file into their local directory, and instantly use it in their desktop workflow.
