# Shard 4 waiting limit

The fresh unchanged one-call rerun reached the 600-second waiting limit with no final JSON. It is not a result and its partial output is not used in reconciliation. No failing test or unhandled-error summary was present. No runner process remained when checked.

Per Ben’s ruling, the original ordered 267-file list is split contiguously: 4a first 134 files, 4b final 133 files. The halves are disjoint and their union equals the original list; each will run in a separate sequential call. No app or test edits.
