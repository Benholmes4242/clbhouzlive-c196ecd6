# Brief 199 addendum — §12 Club-linked businesses can set their own address and pin

Club-linked businesses (`club_id` set) can open and save both Address and Map pin. Address, latitude and longitude are not protected fields. Name remains read-only for club-linked businesses with its own-line “From your club” reason (§6).

Implementation scope:
- `BusinessEditWhereContact`: remove the club-linked Address guard, Address reason and Map pin hiding.
- `BusinessProfileEditor.saveContact`: remove the club-linked “Address is read-only” throw.
- `brief199.test.tsx`: add a club-linked case proving both rows open, an address save sends its address fields, and Name stays read-only.
- Any existing test pinning the old club-address rule remains a STOP with an exact proposed correction.

No SQL, migration, server change, publishing or deployment.
