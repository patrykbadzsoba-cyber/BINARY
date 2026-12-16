# BINARE — Hosted Agent Platform v0.1

**Product direction:** BINARE is a centrally operated platform for building, testing, packaging and delivering ready-to-use AI agents to client businesses.

**Operating rule:** build and validate agents in infrastructure controlled by BINARE first. A client receives access to an assigned client workspace/runtime through a link; the client does not need to build, prompt-engineer or host the agent independently.

## 1. Product model

BINARE is not a self-service agent builder in the first release. It is a managed agent platform.

1. BINARE designs an agent for a defined business workflow.
2. The agent is developed and tested in BINARE Lab using synthetic or explicitly authorized test data.
3. A versioned agent package is approved for release.
4. BINARE provisions a logically isolated client workspace and enables that agent there.
5. The client receives a secure access link to their workspace.
6. BINARE operates and updates the platform; the client controls business-specific data, permissions and approvals.
7. Agent actions that affect external systems remain behind explicit client approval unless a separately agreed policy safely permits a narrower action.

## 2. Three platform environments

```text
BINARE CONTROL PLANE (private, operated by BINARE)
  Agent Registry · Versioning · Policies · Deployment Manager
                  |
                  v
BINARE LAB (private development and QA)
  Prototypes · Test data · Mock connectors · Evaluation · Release gate
                  |
          approved agent version
                  |
                  v
BINARE HOSTED RUNTIME
  Client Workspace A       Client Workspace B
  Agent instances          Agent instances
  Client data               Client data
  Approvals                 Approvals
  Audit trail               Audit trail
  Integrations              Integrations
                  |
                  v
       Secure client access link
```

The control plane manages definitions and releases. Lab is not a client production environment. Runtime workspaces isolate each client's configuration, credentials, data, tasks and audit trail.

## 3. Core modules

- **Agent Factory:** reusable agent definitions, role instructions, task contracts, capability declarations and version history.
- **BINARE Core / Orchestrator:** interprets requests, creates tasks, selects only registered agents and coordinates workflow state.
- **BINARE Lab:** repeatable tests with mock services, fixtures, evaluation cases, regression checks and release approval.
- **Release Manager:** promotes an immutable, versioned agent build from Lab to selected client workspaces; supports rollback.
- **Client Runtime:** runs enabled agent versions inside a client-scoped workspace.
- **Connector Gateway:** approved, typed adapters to external services. Credentials are stored server-side and scoped to the relevant client connection.
- **Approval Gate:** presents the exact proposed external action and payload for human review; approval is bound to that payload.
- **Audit and Observability:** records task transitions, agent version, connector calls, approvals, failures and usage.
- **Client Dashboard:** secure link to the client's agents, tasks, proposals, approvals, activity and integration status.

## 4. Agent definition contract

Each agent version must declare:

- stable agent ID and semantic version;
- purpose, role and supported business workflow;
- input schema and output schema;
- allowed capabilities and connector types;
- prohibited actions;
- model/provider configuration held server-side;
- data access scope;
- approval requirements;
- timeout, retry and usage limits;
- evaluation suite and release status.

An agent definition is configuration plus versioned instructions and contracts. It must not be arbitrary executable code supplied by a client or dynamically loaded from an untrusted URL.

## 5. Client workspace isolation

Every client workspace must have a server-enforced workspace ID and isolated:
- records, files and task queues;
- agent instance configuration;
- connector credentials and OAuth grants;
- approval decisions and audit events;
- usage limits and retention settings.

A URL is only an entry point, not an authorization mechanism. Client access requires authenticated sessions or secure, expiring invitations with revocation. Never expose service tokens, provider keys or connector secrets in browser code or shareable URLs.

Do not reuse the current UUID bearer-room pattern as production client authentication. The existing prototype APIs are not yet a certified multi-tenant security boundary.

## 6. Human control and external actions

Default lifecycle:

`request_received → planned → assigned → running → proposal_ready → waiting_for_approval → approved/rejected → executed/failed`

The first release may stop at `proposal_ready` / `waiting_for_approval`. An approval record must identify the client workspace, task, agent version, connector, exact action and payload hash. The connector must revalidate the approval immediately before a side effect. Reject stale, altered, duplicated or out-of-scope approvals.

## 7. First product: Etsy Operations Agent

The first client pilot is one Etsy seller workflow:
- ingest seller-authorized product information and images;
- analyze product details;
- draft title, description, tags and attributes;
- show the draft and supporting reasoning in the client workspace;
- require the seller's approval before any Etsy write operation.

Start with read-only Etsy API access and mock connector tests. Do not scrape Etsy pages. Do not automatically publish listings, message buyers, change prices, issue refunds or handle payments in the initial pilot.

## 8. Build sequence

1. Establish module boundaries and stable contracts between Core, Agent Factory, Lab and Runtime.
2. Finish the orchestrator state machine and deterministic tests.
3. Add agent versioning and immutable release records.
4. Build Lab test runner with mock connectors and evaluation fixtures.
5. Implement client workspace isolation and real authentication before storing client data.
6. Build the client dashboard and secure invitation flow.
7. Implement the Etsy read-only connector and first listing-draft agent.
8. Pilot with one authorized seller; measure quality, reliability, latency and cost.
9. Add narrowly scoped write operations only after approval and security tests pass.

## 9. Explicit non-goals for the current phase

- No employee directory, HR, recruitment or employee accounts.
- No client requirement to host or configure their own AI engine.
- No public self-service agent marketplace.
- No direct transfer of BINARE's internal control plane or service credentials to clients.
- No production readiness claim until authentication, tenant isolation, deployment and end-to-end tests are verified.

## 10. Current implementation status

This document records the intended product architecture, not a claim that the hosted platform already exists. The repository currently contains prototype components for a workspace-scoped agent registry, task creation and approval records. A complete Agent Factory, Lab release pipeline, secure multi-tenant runtime, client authentication and production Etsy connector remain to be implemented and verified.
