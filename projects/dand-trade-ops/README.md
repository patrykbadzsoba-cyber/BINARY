# Binary Trade Operations — prototype v0.1

Independent development branch for a trade/import-export order management workspace.

## What this prototype demonstrates
- Central register of customer orders, quantities, delivery destinations and deadlines.
- A procurement queue showing products that must be sourced to fulfil open orders.
- Basic operational statuses: action required, in progress, completed.
- A demo assistant that answers simple questions against sample data.
- Human approval boundary: the assistant does not send supplier orders or make payments.

## Important status
This is a front-end demonstration with fictional sample records. It is not connected to the client's real orders, suppliers, email, accounting, stock, logistics or an AI model. No real purchase order, invoice, payment or customer communication is created by this prototype.

## Target workflow
1. Capture a customer request/order.
2. Validate product, specification, quantity, delivery location and deadline.
3. Check stock and existing purchase orders.
4. Calculate the uncovered quantity: customer demand minus available stock and confirmed incoming supply.
5. Find/compare suppliers, prices, lead times, minimum order quantities and shipping costs.
6. Prepare a purchase recommendation and draft supplier order.
7. Require an authorised human to approve the supplier, price, quantity and terms.
8. Track supplier confirmation, shipment, receipt and customer delivery.
9. Reconcile order completion and prepare data for invoicing/accounting.

## Required production integrations
- Authenticated backend and role-based access.
- Persistent database and audit log.
- AI model connection with tool permissions limited by role.
- Supplier/customer master data and product catalogue.
- Email/document ingestion and export.
- Optional accounting, inventory and shipping integrations after client requirements are confirmed.

## Commercial boundary
The prototype is a demonstration, not a binding service agreement. Before handling live business data or building production integrations, Binary and the client should agree in writing on scope, access, data protection, acceptance criteria, support and remuneration. If payment is intended to depend on the client's revenue, define the measurable revenue event, calculation basis, reporting access, payment date and a fallback fee for work delivered if the business does not generate revenue. Issue invoices in accordance with the agreed contract and applicable tax rules.

## Run
Open `index.html` in a browser. The demo works without a build step.