Brief 202 — delete-dialog authorisation fix and Brief 201 clean-up

CONTEXT: This follows the Brief 201 addendum verification report saved at .lovable/reports/brief201/verification-checks.md. Items 1 to 4 are changes to apply. Item 5 is read-only. Do not touch the four business notification switches, the delete dialog description text, or any of the 8 corrections already approved and applied.

1. FIX — "Delete profile" is shown to non-owners on the rejected-listing card

Your report item B6 found that on a business page, while its club listing is rejected, the status card shows "Delete profile" to any member of that business, including admins and editors. The dialog opens identically to the owner's, and the server only refuses once "Delete business" is tapped, showing the toast "Couldn't delete business".

Change it so that "Delete profile" on the rejected-listing status card is rendered for the owner only, matching the gating already used on the Settings tab and in My businesses. Do not gate it by hiding the button after a failed attempt, and do not rely on disabling it — it should not render at all for a non-owner.

Reuse whatever ownership predicate the Settings tab and My businesses already use rather than writing a new check. Name that predicate in your report so I can see all three now share it.

Add a test asserting that for a business where the member is an admin or an editor but not the owner, and whose listing is rejected, the status card renders without a "Delete profile" control. Add a second asserting the owner still sees it.

2. FIX — the code comment that documents the wrong source for `new_post`

Your report noted that Brief 201 §1 said the server reads a `new_post` mute from the business settings, that your code comment repeats this, and that in the saved migration files `new_post` is read from personal settings only. The §1 fix itself is correct; only the comment is wrong.

Correct the comment so it names personal settings as the source for `new_post`. Quote the old comment and the new comment in your report.

3. TIDY — three names for one action

The three entry points label the action "Delete business", "Delete business profile" and "Delete profile", and the dialog itself uses two of those names. Settle on one label for the trigger and one for the confirm button, apply them everywhere, and tell me in your report exactly which strings you changed, old to new. Do not change the dialog's title or its description text.

4. REMOVE OR EXPLAIN — the fourth caller

Your report item B2 noted a fourth caller in code with a "Delete business profile" menu item on a card that is not shown on any screen. Confirm whether it is genuinely unreachable from every route. If it is, remove it and say what you removed. If it is reachable by any path, do not remove it — describe the path and apply the same owner-only gating as item 1.

5. READ ONLY — does any live business row hold `dm`?

Give me one read-only statement, ready to run, that returns the count of business rows whose muted_types list contains `dm`, and nothing else. Do not run it, do not write a migration, and do not strip anything. I will run it and decide. If the count is zero there is nothing to clean up; if it is not, I will ask you for the statement to strip it.

TESTS AND REPORTING

Run the related checks for the files you touch, then the whole suite in four separately saved quarters, and reconcile the quarter totals against the whole-suite figure in your report as you did for Brief 201.

If any existing test fails as a result of items 1 to 4, STOP and list the proposed corrections for my approval before applying them, exactly as you did for the Brief 201 addendum. State the count of renames and confirm whether any assertion would be removed.

Report the before and after test counts against the Brief 201 baseline of 14,566 across 1,156 files.

Do not publish.