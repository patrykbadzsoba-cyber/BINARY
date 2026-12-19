# Daniel & Dziwota EU Import Export — B2B website and Trade Ops prototype

## Current website build

`index.html` is the public-facing company presentation (DE/EN/PL) and now includes a structured B2B enquiry form. The form validates required fields and prepares an email draft containing the buyer's company, contact, country, product, quantity, destination and requirements.

**Before the form can send enquiries:** replace `SET_APPROVED_COMPANY_EMAIL` in the page JavaScript with the company's approved business email address. The form uses the visitor's email application (`mailto:`); it does not transmit data to a server or store leads centrally. A hosted form endpoint and database/CRM are still required for unattended lead capture.

## Prototype
Open `prototype.html` in a browser to explore the interactive company landing page and the Trade Ops workspace.

The prototype includes:
- Public-facing B2B company presentation.
- Responsive desktop/mobile layout.
- Trade Ops workspace with overview, inquiries, sourcing, offers and agent views.
- Local demo inquiry capture and indicative offer arithmetic.
- Demonstration agent interaction for structuring trade workflows.
- Explicit human approval boundary before any external communication or commitment.

## Important prototype boundaries
This is a front-end demonstration, not a production trading system:
- Agent replies are deterministic demo responses, not an LLM connection.
- No real supplier/customer search, email, CRM, database, authentication, payment or order integration is connected.
- Example companies, supplier names, pipeline figures and activities are fictional placeholders.
- Inquiry data is held only in the current page session and is not transmitted or persisted.
- Offer calculation is illustrative only; it excludes margin, tax, currency, Incoterms, compliance and other commercial costs.
- No message, offer, order or contract is sent or accepted by the prototype.

## Production work still required
1. Company approval of legal identity, official contact details, Impressum and privacy notice.
2. Secure backend, database, authentication, roles and audit trail.
3. LLM/agent service with tool permissions and source citations.
4. Verified supplier/customer discovery and evidence capture.
5. Email/CRM integration with explicit approval before sending.
6. Commercial calculation engine including tax, margin, transport, currency and Incoterms.
7. Automated tests, accessibility checks, security review and deployment pipeline.

## Deployment
The existing repository Pages workflow deploys from `main` and publishes the repository root. It does not publish this feature branch automatically. Do not treat a GitHub file URL as a live website URL. Configure an isolated Pages project/site or an approved preview host before sharing a public demo URL.

## Branch
`binary-trade-ops-agent-v0.1`

Prototype file: `projects/dand-trade-ops/prototype.html`
