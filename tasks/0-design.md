# Task 0: design multi-channel publishing

15 minutes. Whiteboard or plain text. No code.

## The problem

Today an approved item goes to one external publishing system, which calls us back when the item is live.

Customers now want an approved item published to several channels at once: their HCP portal, an email platform and a partner content network. More channels will follow.

- Each channel has its own API, rate limits and failure modes. One is slow and rate-limits hard. One sometimes accepts a request and then fails later.
- Each channel sends a delivery receipt, sometimes minutes later, sometimes never.
- A failed delivery must be retried without publishing twice.
- Customers must be able to query an audit trail: for each item and channel, what was sent, when, by whom, and what came back. Regulated customers keep this for years.
- One tenant's backlog must not hold up another tenant.

The service runs on AWS. You can use any AWS building block.

## What we want from you

Take it from question to plan. Cover, in whatever order you like:

1. **Shape.** The service boundaries, the contracts between them, the data model, and the AWS building blocks you would use. Say what you would leave out.
2. **Spike.** What you are least sure about, and the small throwaway thing you would build first to find out. What result would change your plan?
3. **Agents.** How you would set coding agents up to build it: what instructions and context they get, how you split the work, and what checks tell you their output is right.

Ask us questions. We will play the product owner and the customer.
