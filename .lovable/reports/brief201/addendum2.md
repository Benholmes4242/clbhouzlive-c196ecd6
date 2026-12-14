Brief 201 addendum — two verification checks before sign-off

SCOPE: This is a report-only task. Do not change any code, copy, schema or test. Investigate, report findings, and wait. If either check surfaces a problem, propose the fix in the report but do not apply it — the decision is mine.

CHECK A — the fifth switch and the stored `dm` value

The addendum was titled "existing tests that pin five switches" and the delivered business Settings tab has four: Likes, Comments, New followers, Mentions. Your report also noted that "a stored `dm` mute is carried through every save untouched." I want to know whether a fifth switch was deliberately removed or has gone missing.

Report the following:

1. List every notification preference key that exists in storage for a business profile, with its current default value, and mark which of them has a visible control in the business Settings tab today.

2. State exactly what the business Settings tab contained immediately before §7 and §8 of Brief 201 were built — the full list of switches, in order, with their labels. If `dm` had a switch then and does not now, say so plainly.

3. For the stored `dm` value specifically: say where it is written from today, whether any surface in the app — business Settings, personal Settings, Messages, anywhere — currently lets a member read or change it, and what reads it at send time.

4. State whether `dm` is now an orphaned key: stored, honoured when sending, but with no way for a member to see or change it. Answer yes or no, not "possibly."

5. If it is orphaned, give me both options with the work involved in each: (a) restore a DMs switch to the business Settings tab alongside the other four, or (b) remove the key and the code that reads it. Do not implement either.

6. Confirm whether the same question applies to personal profiles, or only to business profiles.

CHECK B — the shared delete dialog wording in every entry point

The new description is in a dialog that is shared across more than one surface. Only the business Settings route was reviewed.

Report the following:

1. Quote the OLD description text and the NEW description text, verbatim, side by side.

2. List every entry point in the app that opens this shared delete dialog. Your report named business Settings, My businesses, and the business page — confirm whether that list is complete, and add any others.

3. For each entry point, give me: the exact dialog title shown, the exact description shown, the exact button labels, and what the member tapped immediately before it opened.

4. For each entry point, state whether the new description reads correctly in that context. Pay particular attention to whether it names the business, assumes the member is already inside that business's settings, or refers to "this business" in a place where more than one business is on screen.

5. Flag any entry point where the wording is ambiguous or wrong given where the member came from. If the copy needs to vary by entry point rather than being one shared string, say so and quote what each one should say — but do not change it.

6. Confirm whether the dialog is reachable for a business the member does not own or administer, and if so what it shows.

RETURN FORMAT

One report, Check A then Check B, in the order above, with every item numbered as listed. Where you quote copy, quote it exactly as it renders, not as it appears in source with placeholders unresolved. If you cannot determine something without running the app signed in, say which item and why rather than inferring it.