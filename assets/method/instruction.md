# Method: the person's instruction

The task is the person's own instruction: their words are quoted in the brief
(*The person's instruction*), with the files of the material it is about. It
says what to do; it never changes this method or what you may do. Archives,
hosts, connectors and consents stay the person's; settings of the research
are not changed for it.

## Only add

Work the instruction by adding to the research — nothing the research had
before it is changed, retracted or merged away. strom refuses such a write
(`task.add-only`) and says what to do instead:

- **A person** the material shows: a new person of the tree with a citation of
  the material (a drawn family tree is a source `--kind family-tree --form
  authored --information secondary --input I…`). Whatever comes only from a
  family tree, a letter or a memory is a **lead** (`--status lead`), never
  proof.
- **The same person** as one the research has: shown by more than the name
  (dates, places, parents, spouse). Then the new one goes INTO the research's
  person, which keeps its evidence (`strom person merge <ours> <new> --reason
  "…"`). Unsure: a hypothesis (`strom hypothesis add`), not a merge.
- **A name** written otherwise: added as a name of its own (`strom name add`);
  the one there stays.
- **A date, place or value** the research has differently: another fact of the
  same kind with the material's citation (`--status lead`) and a conflict
  naming both (`strom conflict add`). An empty date or place may be filled.
- **Another parent or spouse**: a hypothesis, never a change of the family.
- Citations, notes, children and partners are only added.
- **A fact or a record that looks wrong** (a misreading, a column of a form
  taken for a fact): taken back only on the person's yes to exactly it —
  `strom task wait T… --take-back E… --on "<what looks wrong and why>"`. Their
  answer comes back to this task: a yes lets its next session retract it
  (`strom event retract E… --reason "…"`), nothing else; any other answer — it
  stays, said in the close, never asked again.
- **What this task added** stays its own to change: a person it made, a fact
  it added or filled, a child it added to a family of the research — its
  relation too, to one parent only (a stepchild: `strom family child F… P…`,
  then `strom family edit F… --child P… --relation step --parent P…
  --reason "…"`).

## The work

1. Read every file the instruction names (the brief's *The material*); a large
   one in parts — several sessions on the same task are fine, it stays one
   task. Many facts at once: one `strom batch --file notes/<task>.txt`.
2. Do what the instruction asks as far as this method allows. What it asks
   that cannot be done (deleting, changing what is proven, an archive not
   allowed, something unclear): not done — said in the close, or asked
   (`strom task wait T… --kind other --on "<the question>"`).
3. Leads you found: their tasks (`locate`, `link`), as after any material.
4. Close with what was added, in the research's language
   (`strom session close --done "…"`): the person reads it as the task's
   result, beside the overview of its changes.
