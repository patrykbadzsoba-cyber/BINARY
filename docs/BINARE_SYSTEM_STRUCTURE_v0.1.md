# BINARE — System Structure v0.1

**Phase:** foundation / prototype.  
**Current operating assumption:** there are no employees and no employee accounts. Do not design or implement HR, employee onboarding, employee identity, hiring, or per-employee agents in this phase.

## 1. Product goal

Build one central automation engine for a small business workflow, starting with the Etsy seller pilot. The system is composed of a core coordinator, a registry of specialist agents, task orchestration, controlled connectors, an approval gate, storage, and an operator dashboard.

## 2. Logical architecture

```text
Operator / Owner
      |
      v
BINARE Dashboard
      |
      v
BINARE API
      |
      v
Core Coordinator
      |
      +---- Agent Registry
      |        +---- Etsy Listing Agent
      |        +---- Research Agent
      |        +---- Inventory Agent (planned)
      |
      +---- Task Orchestrator
      |        +---- Task Queue
      |        +---- State Machine
      |        +---- Audit Events
      |
      +---- Approval Gate
      |        +---- Human decision
      |        +---- Approval hash / immutable proposal binding
      |
      +---- Connector Layer
               +---- Etsy API (read-only first)
               +---- Image / file input
               +---- Other integrations (later)
      |
      v
Workspace Data Store
```

## 3. Modules and responsibilities

- **Core Coordinator:** interprets the business request, creates a structured plan, selects an agent from the allowlisted registry, and returns a result.
- **Agent Registry:** defines agent identity, role, capabilities, provider/model configuration, allowed action types, and status. Registry entries are configuration, not autonomous workers.
- **Task Orchestrator:** validates requests, creates tasks, tracks state, and routes only to registered active agents.
- **Approval Gate:** binds approval to the exact proposed payload. External side effects remain blocked until an explicit approval is verified.
- **Connector Layer:** adapters for external services. Start with Etsy read-only access. No scraping and no arbitrary URL execution.
- **Storage:** workspace-scoped records for tasks, proposals, configuration, and audit events.
- **Dashboard:** one operator-facing control surface for tasks, agent status, proposals, approvals, and logs.
- **Observability:** structured logs, error states, request IDs, usage and cost tracking.

## 4. Initial agent set

1. **Coordinator** — planning and delegation.
2. **Etsy Listing Agent** — reads product inputs and drafts listing content.
3. **Research Agent** — gathers and summarizes sources.
4. **Inventory Agent** — planned; not active until inventory data is defined.

Agents are logical roles inside the system. They are not employees and do not imply employee accounts.

## 5. Task lifecycle

`received → planned → assigned → processing → proposal_ready → waiting_for_approval → approved/rejected → completed/failed`

For the current implementation, only task creation and approval states are implemented. The later execution states are architectural targets, not claims of existing functionality.

Approval means permission for a defined action, not permission to perform any arbitrary action. The connector must independently verify the approved payload before executing a side effect.

## 6. Current prototype scope

- Workspace-scoped agent registry.
- Allowlisted agent selection for task creation.
- Task queue and approval hash.
- Audit events for registry and task decisions.
- No employee directory or employee identity.
- No automatic Etsy publishing, messaging, pricing changes, refunds, or payments.
- No dynamic tool loading or arbitrary outbound URLs.
- No production claim until authenticated tenant boundaries and live deployment tests exist.

## 7. Build order

1. Stabilize core API contracts and module boundaries.
2. Complete task orchestrator and state machine.
3. Build the dashboard views for agents, tasks, proposals, and approvals.
4. Add mock connector tests and deterministic integration tests.
5. Implement Etsy OAuth and read-only adapter.
6. Generate listing drafts from seller-provided product data and photos.
7. Add explicitly approved Etsy write operations only after read-only operation and security tests are reliable.

Employee accounts, employee agents, HR workflows, and hiring are explicitly out of scope until the business actually has employees and requests those capabilities.
