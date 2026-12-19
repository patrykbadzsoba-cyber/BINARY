# D&D Trade Ops — zero-cost-first implementation plan v0.1

**Repository:** `patrykbadzsoba-cyber/BINARY`  
**Working branch:** `binary-trade-ops-agent-v0.1`  
**Status:** architecture and infrastructure inventory; not a production deployment.

## Objective

Deliver a managed D&D Trade Ops service operated by BINARY. The business owner should initially receive only a simple approval interface: review a prepared proposal, inspect its exact contents, and approve or reject it. The owner must not need to operate an agent console.

The agent may research, classify, draft and prepare. It must not send external messages, publish offers, place orders, accept contracts, change prices or make other binding commitments without a recorded approval bound to the exact action payload.

## Verified repository inventory (2026-12-19)

- The public repository `BINARY` exists and the working branch `binary-trade-ops-agent-v0.1` exists.
- `worker.js` contains a Cloudflare Worker API and a `NeuroBus` Durable Object.
- `wrangler.toml` declares Worker `neuro-league-open-api` and Durable Object binding `NEURO_BUS`.
- `.github/workflows/deploy-worker.yml` can deploy the Worker from `main` when the required GitHub Actions secrets are configured.
- The Worker source contains BINARE agent registry and task proposal/decision routes. The service routes require `BINARE_SERVICE_TOKEN`.
- `docs/BINARE_TASK_QUEUE_API_v0.1.md` says the queue is implemented and syntax/mock-tested, but not deployed or end-to-end tested. Approval currently records a decision only; it does not execute external actions.
- `docs/BINARE_HOSTED_AGENT_PLATFORM_v0.1.md` describes a managed client runtime, but explicitly says secure multi-tenant authentication, client dashboard and full hosted platform remain to be implemented.
- Repository metadata currently reports `has_pages: false`. Do not assume GitHub Pages is enabled or a public site URL is live.
- Existing D&D pages in `projects/dand-trade-ops/` are prototypes. The form currently depends on a placeholder company email and `mailto:`; it is not server-side lead capture.
- The Lovable D&D project is blocked by workspace credits and is not the foundation for this implementation.

## Infrastructure facts not yet verified

No confirmed live Worker URL, Cloudflare account access, successful deployment, configured Worker secrets, server hardware, local model runtime, production database, company mailbox or domain registration was found in the accessible repository evidence.

Do not claim these resources are active until their owner-controlled configuration and live health checks have been verified.

## Zero-cost-first target architecture

1. **Public company site:** static, multilingual site hosted on an already available free hosting tier. Use a provider-generated subdomain initially; do not purchase a custom domain for the pilot.
2. **API:** reuse the existing BINARY Worker only after verifying its deployment, isolating D&D routes and confirming the hosting limits and cost tier.
3. **Storage:** use the existing Durable Object binding only with a dedicated D&D workspace namespace and explicit data-retention rules. Do not mix D&D records with public NEURAL LINK data.
4. **Agent:** begin with a model/provider adapter that supports a local or otherwise already-funded model. Paid model APIs must remain disabled unless a budget is explicitly approved. Research integrations must have hard usage caps.
5. **Approval app:** authenticated, mobile-friendly, minimal interface showing proposal, recipient, exact message/offer, source evidence, risk flags and two actions: approve or reject.
6. **Email:** connect a mailbox owned/authorized by D&D using OAuth or a server-side provider adapter. Do not use a developer's personal mailbox as the company's identity. Until a mailbox is connected, allow draft generation only.
7. **Audit:** record proposal hash, agent/version, evidence references, approver, decision, timestamp and execution result.
8. **Execution gateway:** every outbound side effect must re-check the approval, exact payload hash, client workspace, permission and idempotency key immediately before execution.

## Required security boundary

- Never expose `BINARE_SERVICE_TOKEN`, provider keys or OAuth refresh tokens to browser code.
- Do not use an unguessable URL as the sole authentication mechanism.
- Add real owner authentication and server-side authorization before storing customer or supplier personal data.
- Enforce workspace isolation, rate limits, audit retention and revocation.
- Reject stale, altered, duplicate or out-of-scope approvals.
- Initial pilot is draft-and-approval only. No automatic sending, binding orders, contract acceptance, payments or refunds.

## Delivery sequence

### Gate 0 — infrastructure verification
- Confirm the Cloudflare account and actual Worker deployment URL through owner-authorized access.
- Check GitHub Actions deployment history and whether deployment secrets are configured (never expose their values).
- Run `GET /health` and verify the actual service and configuration status.
- Establish which free-tier limits apply and set usage ceilings.
- Confirm whether an existing authorized mail provider/account can be connected without new spend.

### Gate 1 — isolated D&D runtime
- Add D&D-specific API routes and workspace namespace.
- Add owner authentication and role checks.
- Add D&D task schema, approval API and audit records.
- Add automated tests for authorization, payload hashing, duplicate decisions and tenant isolation.

### Gate 2 — agent workflow
- Implement buyer/supplier research with source capture and explicit usage caps.
- Implement inquiry classification and offer/message drafting.
- Mark unknown or unverified commercial facts; never fabricate stock, prices, lead times, certifications or supplier identities.
- Generate approval proposals, not outbound actions.

### Gate 3 — owner approval app
- Build the minimal mobile interface.
- Require explicit sign-in.
- Show the exact proposed action and evidence.
- Approve/reject only; expose no operational complexity.

### Gate 4 — mailbox and controlled execution
- Connect the D&D-owned mailbox using OAuth or an authorized provider integration.
- Start in read/draft mode.
- Add send execution only after a successful approval-boundary test suite.
- Keep orders, contracts, pricing commitments and payments outside autonomous execution.

### Gate 5 — handover
- Verify public website, owner sign-in, proposal creation, approve/reject, audit history, mailbox connection and rejection paths.
- Provide the owner with a short instruction: open app, review, approve or reject.
- Do not label the system production-ready until all checks pass.

## Cost policy

The project must use existing resources and free tiers first. No domain purchase, paid hosting, paid model API, paid mailbox, paid search API or plan upgrade may be made without explicit approval of the exact cost and recurring commitment. Free tiers have limits and may change; “zero cost” is a target, not a guarantee.

## Acceptance criteria

- The company website is reachable at a verified public URL.
- The owner can authenticate on a phone.
- A real test inquiry produces a traceable proposal.
- The proposal displays the exact recipient and message/offer.
- Approve and reject decisions are recorded with an immutable payload hash.
- Rejection causes no external side effect.
- Approval alone does not execute a side effect until the separately tested execution gateway is enabled.
- D&D data and credentials are isolated from other BINARY projects.
- No paid service is activated without explicit cost approval.
