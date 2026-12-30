# Product

<!-- impeccable:product-schema 1 -->

Nobody could be interviewed when this file was written. What is marked *(assumed)* comes from the brief and from the code of the app and the API, and waits for the owner's confirmation.

## Platform

web

## Stack

Pinned by the owner: React, Vite, TypeScript, Tailwind, shadcn/ui, TanStack Query, react-hook-form with zod, zustand, axios, react-router, vitest with testing-library.

## Users

The owner and staff of one phone shop, signed in with an `admin` account. They work at a desk or at the counter during opening hours, with a queue of orders to move along and a catalogue to keep right *(assumed)*. A phone in the hand is the second case: the Android app has admin screens of its own.

## Product Purpose

Everything the API offers an admin, on a screen wide enough to compare, filter and type: orders, returns, products, customers, discount codes, reviews and sales. It works when an order gets from "just came in" to "handled" without a reload, a phone call or a second tool.

## Operating Context

- One backend, `goodphone-backend`, shared with the Android app. The server decides what may happen: `allowedActions` and `nextStatus` in each order, never a copy of the rules here.
- Several people, tabs and the app may work on the same order at once. A step that somebody else took first is an ordinary event, not a crash.
- Money is whole Vietnamese dong. Days are days in Vietnam.

## Capabilities and Constraints

- No real payment takes place. "Refunded" records money that the shop returned itself.
- A deleted product, a cancelled order and a deleted review do not come back.
- A discount code cannot be deleted or change its worth, only be switched off or limited.

## Brand Commitments

- The name Good Phone, its mascot (a phone with a hat) and its greens, `#31D488` and `#2D7F59`, from the Android app.
- Vietnamese first, English second. Words for the same thing match the Android app.

## Product Principles

1. What waits for the shop comes first.
2. Say what a button does before it does it, above all when it cannot be undone.
3. Never lose what somebody typed.
4. A link shows the same list to whoever opens it: filters live in the address.
