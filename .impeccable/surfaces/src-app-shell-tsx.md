---
version: 1
slug: "src-app-shell-tsx"
primary_target: "src/app/shell.tsx"
related_targets: []
---

# Good Phone web admin

Mode: Operate. Desktop first, usable on a phone. Authority: the Good Phone Android app's identity (greens, mascot, words), expanded for a wide working screen.

## Direction contract

THESIS: A shop counter, not a report. The first thing on screen is what waits for the shop; numbers come after.

OWN-WORLD: Good Phone's brick phone with a hat. Deep handset green for the shell, the app's bright green only for "you are here" and for signal, plain white working surfaces, Be Vietnam Pro in one family. The signature is the signal meter: an order's progress is drawn as phone reception bars that fill from "just ordered" to "completed", always next to its name in words.

STORY: Sign in, see the queue, open the first order, take its one next step, go back to the same filtered list.

FIRST VIEWPORT: Left, a deep green rail with six destinations. Right, "Việc cần xử lý" as one list of waiting work with counts that link to filtered lists; beside or under it revenue for a period the reader chooses.

FORM: Dense tables with real headers, one primary action per screen, dialogs only for what cannot be undone or needs a reason. No cards of the same size with a big number each. seed: none (unavailable)

FINISH: Every list has loading, empty, no-match and failed states; every error says what happened and what to do; keyboard reaches everything; Vietnamese strings fit; type, lint, test and build pass.
