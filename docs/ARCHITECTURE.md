# Offline-First Expense Splitter Architecture

## Goal
Build a Splitwise-like app using Expo + React Native (JavaScript) that works offline first and supports debt simplification.

## Layered Structure
- `src/domain`: pure business logic (no UI, no storage SDK calls)
- `src/data`: local persistence and sync adapters
- `src/features`: app use-cases and screen-level logic
- `src/shared` (future): reusable UI, constants, utilities

## Core Domain Models
- `Member`: `{ id, name, joinedAt }`
- `Expense`: `{ id, groupId, paidBy, amountCents, splitMemberIds, createdAt }`
- `LedgerEdge`: directed debt edge from debtor to creditor
- `Settlement`: `{ fromMemberId, toMemberId, amountCents }`

## Core Flows
1. Load local group snapshot from device storage.
2. Recompute net balances from full expense history.
3. Run min-cash-flow simplification to generate minimal settlements.
4. Queue pending changes for sync when online.
5. On conflict, apply deterministic merge + full recomputation.

## Offline-First Data Strategy (next phase)
- Local store first (SQLite preferred for production)
- Outbox table for unsynced mutations
- Last-write metadata + conflict resolver
- Idempotent recomputation from event/expense history

## Testing Priorities
- Deterministic tests for net balance computation
- Edge-case tests for min-cash-flow output
- Regression tests for add-expense and offline persistence flows
