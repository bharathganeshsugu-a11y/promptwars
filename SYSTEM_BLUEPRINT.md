# THE ASSEMBLER: SYSTEM BLUEPRINT & ENGINEERING MANUAL (v1.0.2)

This document is an exhaustive technical breakdown of **The Assembler**, intended for lead engineers and architects. It details the internal wiring, inter-component linkages, and the agentic intelligence protocols.

---

## 🗺 1. Architectural Flow Diagram (The Request Lifecycle)

The following diagram illustrates the "Zero-Trust" data flow through the system:

```mermaid
graph TD
    A[User PDF Upload] -->|POST| B(API: review-resume)
    B -->|Native Multi-modal| C[Reviewer Agent]
    C -->|Output JSON| D[initialAtsScore & Roadmap]
    D -->|AES-256 Encrypt| E[Encrypted Blob stored in Browser]
    
    E -->|POST /api/optimize| F(Swarm Orchestrator)
    F -->|Decrypt in Memory| G[Agent Memory Buffer]
    
    G --> H[Expert Agent: Industry Trends]
    H --> I[Forge Agent: STAR Optimization]
    I --> J[Audit Agent: Adversarial Gate]
    
    J -->|Score < 85| I
    J -->|Score >= 85| K[Render Agent: PDF Ready]
    
    K -->|Re-Encrypt| L[Final Optimized Blob]
    L -->|POST /api/generate-pdf| M(PDF Engine: jsPDF)
    M -->|Download| N[Optimized Resume PDF]
```

---

## 🛠 2. Component & File Linkage Map

| Component | Responsibility | Linked To | Data Handled |
| :--- | :--- | :--- | :--- |
| **`Home (page.tsx)`** | Top-level State Sync | `SwarmTerminal`, `Dashboard` | Lifted state (Messages, Scores) |
| **`IntakeForm.tsx`** | Initial User Entry | `/api/review-resume` | Raw Input & Extracted JSON |
| **`SwarmTerminal.tsx`**| Live Orchestration UI | `/api/optimize` (SSE) | Streamed Event Objects |
| **`Dashboard.tsx`** | Live Telemetry Sidebar | `Home` (via Props) | Reactive UI States & Gauges |
| **`swarm.ts`** | The Agentic Brain | Google Gemini SDK | Multi-Agent Logic Functions |
| **`generate-pdf/`** | Structural Rendering | `jspdf` | Final Optimized JSON Schema |

---

## 🧠 3. Intelligence Layer: The "Ask" Protocol

Each agent in `lib/agents/swarm.ts` is not just a function; it is a **Persona-Driven AI Module**. We use a technique called **Systemic Persona Injection** to ensure quality:

### The "Ask" Engineering Strategy:
- **Audit Agent**: The prompt instructs the AI to be **adversarial**. It is told to look for *flaws* rather than just scoring. This "Ask" creates the recursive loop.
- **Forge Agent**: The "Ask" is to follow the **McKinsey-standard STAR method**. It is fed SITUATION, TASK, ACTION, and RESULT categories explicitly.
- **Expert Agent**: The "Ask" is to act as a **2026 Market Futurist**. It scans the resume for "legacy" language and swaps it for "high-value" 2026 industry terminology.

---

## 🔒 4. A2A Encryption Details (Agent-to-Agent)

The A2A security model ensures that sensitive career data remains encrypted even when being processed by different agents.

### The Cryptographic Chain (`lib/encryption.ts`):
1.  **Key Derivation**: We use a `PBKDF2` derived key or a static `ENCRYPTION_MASTER_KEY` (AES-256).
2.  **Initialization Vector (IV)**: Every encryption creates a unique 12-byte IV.
3.  **Authentication Tag (GCM)**: We use Galois/Counter Mode to ensure the data hasn't been tampered with between agent calls (e.g., from the Expert agent to the Forge agent).
4.  **In-Memory Lifecycle**: 
    - The data is ONLY decrypted during the exactly 5-10 seconds the Gemini API is processing it. 
    - As soon as the API returns, the plaintext is wiped from the server's local variables (Garbage Collection).

---

## 🌊 5. The Resilience Layer (withRetry)

To solve the **429 (Quota)** and **503 (Demand)** issues, we implemented an asynchronous recursion helper:

```typescript
// Located in swarm.ts
async function withRetry(fn) {
    // Phase 1: Try the agent call
    // Phase 2: If fail, check if error is 'Retryable'
    // Phase 3: Wait [Base * 2^RetryCount] ms
    // Phase 4: Re-inject the prompt into a fresh agent instance
}
```

---

## 📊 6. The Telemetry Synchronization

**Problem**: How does the Sidebar Dashboard know when the Terminal updates?
**Solution**: **State Lifting**.

1.  The `SwarmTerminal` sends an `onMessagesUpdate` callback every time a chunk arrives from the API.
2.  The `Home` page catches this callback and updates its local `messages` array.
3.  Because the `Dashboard` is a child of the `Home` page, it automatically re-renders with the new score and agent status.
4.  This creates a **Real-Time Mirroring Effect** where the terminal and sidebar move in perfect unison.

---

## 📐 7. Performance & Scalability (2026+)

- **Model Selection**: We use **`gemini-2.0-flash-lite`** to maximize the request-per-day quota while maintaining a < 10s response time per agent.
- **Payload Limits**: The system is capped at **100KB** per resume to ensure the encryption/decryption cycles remain under 50ms, preventing server-side bottlenecks.

---
*The Assembler System Blueprint | Internal Documentation*
