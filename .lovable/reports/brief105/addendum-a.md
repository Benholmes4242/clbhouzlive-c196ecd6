Brief 105, addendum A — early data on the share-of-play title.

DECISION: the percentage title keeps its wording at every sample size and carries the early-data chip beneath ten rounds. It does not fall back to different copy.

1. THRESHOLD. Fewer than ten rounds in the window the percentage is computed over shows the chip. Exactly ten does not. The threshold is the app's existing early-data rule, so take it from wherever that rule already lives rather than writing a new literal in this section; name the file and constant you used in your report. If the rule exists only as a repeated literal and has no single home, say so and use ten, and I will decide separately whether it gets a constant.

2. THE CHIP IS THE APP'S EXISTING ONE. Do not build a new chip, and do not restyle the one you find. Report its component path in your reply. If there is genuinely no existing early-data chip component, stop and report that rather than inventing one — that is a design decision, not a build step.

3. PLACEMENT. The chip sits directly beneath the title, on the canvas, left-aligned to it. It is not inline in the sentence, not in the head, and the title does not reflow or shorten when the chip is present.

4. SCOPE — EVERY SHARE-OF-PLAY FIGURE IN THE SECTION, NOT JUST THE TITLE. If any other percentage or share-of-play claim renders in this section below the threshold, it is covered by the same chip; one chip for the section, never one per figure. List in your report every site in the section that states a share or percentage, so I can see whether one chip covers them.

5. THE COUNT BEHIND THE GATE IS THE SAME COUNT THE PERCENTAGE IS DERIVED FROM. Do not gate on total rounds played if the percentage's denominator is something narrower (a window, a year, a course set). State in your report which count you gated on and which denominator the percentage uses, and confirm they are the same number. If they are not, stop — that is a correctness fault in the section, not a chip question.

6. TESTS. Add to the voice test, or a sibling if that file's scope does not fit: nine rounds renders the chip, ten rounds does not, and the title's wording is byte-identical in both cases. The boundary case at exactly ten is the one that matters — assert it explicitly rather than testing only a low and a high number. Both cases on an own profile and on a visitor profile.

7. OUT OF SCOPE AND MUST NOT MOVE: the head sentence, the month sentences, the kicker colour, and anything settled in points 1 to 8 of the earlier ruling.