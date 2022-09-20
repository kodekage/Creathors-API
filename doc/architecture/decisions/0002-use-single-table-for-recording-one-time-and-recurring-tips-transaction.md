# 2. Use single table for recording one-time and recurring tips transaction

Date: 2022-09-20

## Status

Accepted

Supercedes [1. Record architecture decisions](0001-record-architecture-decisions.md)

## Context

We need to be able to store transaction details for one-time and recurring tips to enable track historical transactions and be able
to extract historical data for analytics purposes for creathors.

We need to store the transaction data in such a way that:
- We can easily read from a single transaction table
- Save db cost.
- Track Initiated, successful anf failed transaction

## Decision

We will be storing both one-time tips and recurring tips in a single transaction table.

## Consequences

This decision allows us to:
- Fetch all tip transactions from a single db table
- Track initiated, successful and cancelled tip payments
- Perform future analytics on using the various transaction status

Some side effects that come with this decision includes
- Holes in table as one time tips wont have a payment plan
- Uniquesless table columns (except for the ID column)
- I'm worried when the table grows, we might end up having slow reads (I need to reasearch if non uniques table columns can be indexed)
- Redundant data (especially with recurring tips)
