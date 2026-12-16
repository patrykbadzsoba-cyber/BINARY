# BINARE Task Queue API v0.1

**Status:** implemented in `worker.js`; syntax-checked and exercised with a mocked Durable Object storage harness; not deployed or end-to-end tested against Cloudflare.  
**Authentication:** service-to-service only. The secret `BINARE_SERVICE_TOKEN` must be configured in Cloudflare Worker before use.

## Purpose

This is the first server-side foundation for BINARE's central task registry and human approval gate. It stores task proposals per workspace in the existing Cloudflare Durable Object namespace.

It does **not** execute external actions. An approved task is only marked `approved`; Etsy, email, payments, publishing and other external connectors must be implemented separately and must verify approval before execution.

## Authentication

Every endpoint requires:

```http
x-binare-service-token: <BINARE_SERVICE_TOKEN>
```

Never place this token in browser JavaScript, a public repository, a shareable URL, or a client-side app. The current endpoint is intended for trusted server-to-server callers only. A future employee-facing UI must use user authentication and server-side authorization rather than exposing this service token.

## Endpoints

### Create a task proposal

`POST /api/binare/workspaces/{workspaceId}/tasks`

Example body:

```json
{
  "title": "Przygotuj szkic oferty Etsy",
  "objective": "Na podstawie dostarczonych zdjęć przygotuj propozycję tytułu, opisu i tagów. Nie publikuj.",
  "agent": "etsy_listing",
  "actor": "seller-001",
  "inputSummary": "3 zdjęcia produktu; sprzedawca potwierdzi materiał i wymiary."
}
```

Returns a task in `waiting_for_approval` state and an `approvalHash`. The hash binds approval to the exact proposal payload.

### List tasks

`GET /api/binare/workspaces/{workspaceId}/tasks`

Returns tasks and approval hashes to the authenticated service caller.

### Approve or reject a proposal

`POST /api/binare/workspaces/{workspaceId}/tasks/{taskId}/decision`

Example:

```json
{
  "decision": "approve",
  "actor": "seller-001",
  "approvalHash": "<exact hash returned for this task>"
}
```

The approval is rejected if the task is no longer waiting or the hash does not match. Any future change to the proposal must create a new proposal and a new approval.

Response includes `externalActionExecuted: false`. Approval does not publish an Etsy listing or trigger another side effect.

### Read audit log

`GET /api/binare/workspaces/{workspaceId}/audit`

Returns task creation and approval/rejection events.

## Task states

- `waiting_for_approval`
- `approved`
- `rejected`

Execution states such as `running`, `succeeded`, `failed` and `cancelled` will be added with the execution engine and connector adapters.

## Storage

Tasks and audit events are stored in the workspace's existing `NEURO_BUS` Durable Object. This initial implementation is not a complete multi-tenant identity system. Workspace UUIDs are still bearer-style room identifiers in the existing dashboard. Do not store sensitive customer data or use this queue for real customer operations until authentication, tenant isolation, rate limits, retention and security tests are complete.

## Cloudflare configuration

Set `BINARE_SERVICE_TOKEN` as a Cloudflare Worker secret. Do not add its value to `wrangler.toml`, GitHub files or frontend code.

After the Worker is deployed, test:
1. request without token returns HTTP 401;
2. create task returns HTTP 201 and `waiting_for_approval`;
3. list task returns the same task;
4. wrong hash returns HTTP 409;
5. correct hash records approval but `externalActionExecuted` remains false;
6. repeated decision returns HTTP 409;
7. a different workspace cannot read the task.

## Next implementation stages

1. Identity and role-based access for employees and workspace owners.
2. Task scheduler, agent registry and provider adapters.
3. Per-tenant limits, cost accounting and audit retention.
4. Etsy connector in read-only mode.
5. Human-approved draft listing creation.
