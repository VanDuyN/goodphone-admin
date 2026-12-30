---
name: GoodPhone Admin
colors:
  background: '#f4f7f5'
  foreground: '#1a2420'
  card: '#ffffff'
  muted: '#eaf0ec'
  muted-foreground: '#55635c'
  primary: '#1f6b4a'
  primary-hover: '#17543a'
  signal: '#31d488'
  shell: '#12372a'
  shell-foreground: '#d3e6dc'
  destructive: '#b3261e'
  warning: '#7a5000'
  info: '#1b5a84'
  border: '#d8e1dc'
  chart: '#2d7f59'
typography:
  body:
    fontFamily: Be Vietnam Pro
    fontSize: 0.875rem
  title:
    fontFamily: Be Vietnam Pro
    fontSize: 1.5625rem
rounded:
  sm: 4px
  md: 6px
  lg: 10px
components:
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.card}'
    rounded: '{rounded.md}'
  button-primary-hover:
    backgroundColor: '{colors.primary-hover}'
---

# Design System: GoodPhone Admin

## Overview

A tool for people who process orders all day. Lists are dense, the next step is one click away, and
nothing moves for decoration.

## Colors

Green belongs to the shop and to the main action. The dark green shell marks where the menu ends and
the work begins. Red is only for what destroys or cancels, amber for what waits, blue for what is
under way. Colour never carries a meaning alone: a word or a shape goes with it.

## Typography

One family, Be Vietnam Pro, because it draws stacked Vietnamese accents clearly. Numbers in tables
use figures of equal width and line up on the right.

## Elevation & Depth

White panels with a thin border on a pale ground. Only things that float, such as dialogs, have a
shadow.

## Components

- **Signal meter**: the bars of a phone signal show how far an order has come. This is the one
  ornament, and it carries information.
- **Lists**: a skeleton while loading, a sentence when empty, a reason and a retry button on failure.
- **Dialogs**: only for what cannot be undone or needs a reason. The button names the act.

## Do's and Don'ts

- Do put the values from `src/index.css` in code, never a hex colour.
- Do write both `vi.ts` and `en.ts`.
- Don't use the bright signal green for text; it is too light on white.
- Don't add a card around a card.
