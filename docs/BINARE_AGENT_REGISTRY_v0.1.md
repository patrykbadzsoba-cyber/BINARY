# BINARE Agent Registry v0.1

**Status:** implemented in `worker.js`; syntax-checked after commit. Not deployed to Cloudflare and not end-to-end tested against a live Durable Object.

## Purpose

The registry stores workspace-scoped agent definitions. It is an allowlist and policy record, not an execution engine. It does not dynamically load code, call arbitrary URLs, or execute tools.

## Authentication

Both endpoints require the server-side `BINARE_SERVICE_TOKEN` header. The token must remain in a trusted backend and must never be shipped to dashboard JavaScript or mobile clients.

## Endpoints

- `GET /api/binare/workspaces/{workspaceId}/agents` — list agents.
- `POST /api/binare/workspaces/{workspaceId}/agents` — create or update an agent by stable ID.

Agent fields: `id`, `name`, `role`, `description`, `capabilities`, `provider`, `model`, `allowedActions`, `requiresHumanApproval`, and `status`.

Allowed providers: `openai`, `meta`, `gemini`, `exa`, `local`, `manual`.

Allowed actions: `plan_task`, `research`, `analyze_inventory`, `draft_listing`, `prepare_message`, `summarize`.

The API rejects agent definitions that do not require human approval. Registry changes are recorded in the existing BINARE audit log.

## Built-in workspace agents

When a workspace first reads or uses its registry, the system initializes:
- `coordinator` — planning and coordination.
- `etsy_listing` — listing analysis and draft preparation.
- `research` — research and summarization.

## Task routing

Task creation now checks that the requested agent exists in the same workspace and is active. Unregistered or disabled agents are rejected with HTTP 422. Tasks remain in `waiting_for_approval`; approval still does not execute external actions.

## Current limitations

This is not employee identity, tenant authentication, provider execution, or a production security boundary. Existing workspace UUIDs remain bearer-style identifiers in the wider application. Do not use this API for real customer data until authenticated employee sessions, tenant ownership checks, rate limits, retention controls, and live deployment tests are complete.
