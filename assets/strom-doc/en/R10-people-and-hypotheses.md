<a id="R10"></a>
# R10 People: identification, names and hypotheses

How the research recognises that an entry belongs to the person sought, what it does with two records of one person,
how it keeps competing explanations (hypotheses), and how it records names and the people an entry names. Describes
the research 1.27.0 and the Strom app 3.23.0; changes from a later version carry its number. Each rule says what is **enforced by the code** and what is only a
**rule of the method**.

<a id="R10.1"></a>
## R10.1 A namesake is not the person sought

An entry belongs to the person sought only when more than the name identifies them. Two people of the same name in
one village are common.

- **Method only:**
  - a person is identified by year, place, house number, occupation, spouse and parents. Most cases are decided by the
    mother's maiden name;
  - two entries that give the same name other parents (another mother) are **two persons**, even in the same house
    and with the same father's name. The difference is not explained by a scribe's error and is not decided by
    a majority ([R5.1.1](R5-conflicts.md#R5.1.1));
  - the person sought is the one named by the entry about their own family. The others are separate persons;
    “the same woman?” is a hypothesis ([R10.3](#R10.3)) with what would decide it;
  - a source outside the registers (a newspaper, a directory, the web): it is enough when the name, place and time
    agree **and one more detail** (house, occupation, spouse, age, a relative). Otherwise a hypothesis.
- **Why:** two people of the same name in one village are common; the mother's maiden name decides most cases (the
  method).
- **Controls:** terminal (agent). The app shows hypotheses at a person in **What the research knows → Hypotheses**
  ([S3.5](S3-what-the-research-knows.md#S3.5)).
- **Since:** research 1.0.0; a source outside the registers 1.10.0

<!-- zdroj: research:assets/method/core.md "A namesake is not your person" · research:assets/method/link.md krok 4 "Identify" · research:assets/method/enrich.md "Your person, not a namesake" (od v1.10.0) -->

<a id="R10.2"></a>
## R10.2 Two records of one person: merging

When two records in the research turn out to be one person, they are merged. The second record does not disappear:
it stays retracted, with a note saying into whom it was merged.

- **Enforced by the code** (`strom person merge <kept> <other> --reason "…"`):
  - a merge needs a reason;
  - names, facts, notes, families and all references (tasks, hypotheses, godparents…) pass to the person who stays;
  - facts are not merged: two births after a merge are two. strom points out which facts are now there twice; the
    better one is kept with its citations, the other is retracted with a reason;
  - it refuses to merge persons of different sex (when neither has an unknown sex), the partners of one family,
    an ancestor with a descendant, and persons with **different parents**. When they are the same parents in two
    records, the families are merged first (`strom family merge`).
- **Method only:** a person from an imported family tree who is already researched in the research is merged **into**
  the researched person; that person keeps their documents ([R11.3](R11-material-from-the-user.md#R11.3)).
- **Why:** strom never chooses quietly between two facts: the evidence decides which one stands. The other is retracted
  with a reason, so what stood where stays visible.
- **Controls:** terminal: `strom person merge`, `strom family merge`. Possible duplicates in the tree are reported by
  the app in the Tree check ([A5.6](A5-tree-check.md#A5.6)).
- **Since:** research 1.0.0

<!-- zdroj: research:src/commands/people.ts person merge (description, SINGLE_KINDS) · research:src/core (mergePersons: merge.needs-reason, sex, partners, ancestor, different birth parents) · research:assets/method/intake.md krok 5 -->

<a id="R10.3"></a>
## R10.3 A hypothesis: competing explanations

When the records allow more than one explanation (whose child it is, whether two entries are one person, whether it
is a married couple), the research does not choose silently. It records a hypothesis: the question and its versions
A, B, C… with what speaks for each and what against.

- **Enforced by the code:**
  - a hypothesis has at least two versions and concerns at least one person or record (`--about`);
  - the letter of a version belongs to one claim for good. A new claim gets the next free letter; a letter once used
    is not used again. A version can be added only to an open hypothesis;
  - a version can say what it would connect: a child of a family or of parents, two records of one person, a couple,
    siblings. Nothing is connected in the tree by that; the connection is recorded only after the hypothesis is
    decided.
- **Method only:** what would decide the hypothesis is a task (`strom task add … --about H…`), not a detour in another
  task. The connection of a version is recorded only when the claim states it beyond doubt; a namesake stays out.
- **Controls:** terminal: `strom hypothesis add "<question>" --about P… --variant "…" --variant "…"`,
  `hypothesis argue`, `hypothesis variant`, `hypothesis link`, `hypothesis show`, `hypothesis list`. The app shows the
  versions and lets them be drawn into the tree for the view only ([S3.5](S3-what-the-research-knows.md#S3.5),
  [S3.5.1](S3-what-the-research-knows.md#S3.5.1)).
- **Since:** research 1.0.0; connections of versions and a new version for an open hypothesis 1.14.0

<!-- zdroj: research:src/commands/analysis.ts hypothesis add ("at least two --variant", "--about is required"), variant (VARIANT_LABEL, nextLabel, "a letter is never used twice"), link (description) · research:assets/method/core.md "Say what a hypothesis would connect" -->

<a id="R10.3.1"></a>
### R10.3.1 Deciding a hypothesis

A hypothesis is decided for one version, or abandoned when none can be decided. Who decides it is a choice of the
research ([R10.3.2](#R10.3.2)): **The AI decides** (the agent decides itself, only by a cited record; the default
when no choice is saved), or **The user decides** (the agent only proposes the decision). A person decides in the
terminal, or in the Strom app by choosing a version that the research terminal confirms ([R10.3.3](#R10.3.3)).

- **Enforced by the code:**
  - with **The user decides**, a decision is a person's step. When the agent runs `strom hypothesis decide` (also
    inside `strom batch`), strom refuses it;
  - the agent proposes the decision: a version and the text of the decision (`strom hypothesis propose`), or
    abandoning (`--abandon`). A new proposal replaces the previous one. The work does not wait for the answer;
  - the proposal waits in **What waits** in the group **Hypotheses to decide** ([R6.3.4](R6-awaiting-action.md#R6.3.4)):
    a person decides as proposed, otherwise (another version or none, with a reason), or leaves the hypothesis as it
    is. A proposal not taken stays in a note of the hypothesis;
  - with **The user decides**, an open hypothesis without a proposal waits in the same group too, in the terminal and
    in the Strom app that decides hypotheses ([S3.5.2](S3-what-the-research-knows.md#S3.5.2)): a person decides it (a
    version or none), or leaves it open. A hypothesis left open shows up in What waits again once the agent proposes
    how to decide it;
  - a decision and a proposal need the text of the decision (`--decision`); abandoning is `--abandon`;
  - a hypothesis whose versions say what they would connect is decided and proposed only with the version named
    (`--variant B`). Without it strom refuses and writes nothing;
  - deciding again (and proposing again) is possible only with a reason (`--reason`). The previous decision stays in
    a note of the hypothesis, also with the fact that the agent decided it. A decided or abandoned hypothesis offers
    **Change the decision** in the menu;
  - what a person's decision connects (a child of a family, a couple) strom writes at once, in the same step
    ([R10.3.3](#R10.3.3)). What could not be written, and the sources of the chosen version that no fact of its
    persons cites, the agent gets at the start of its next work as the first task.
- **Method only:** the agent proposes a decision when the records point to one version, and tells the person in one
  sentence. A decided hypothesis that a new record overturns the agent proposes again, with a reason. What the agent
  held back while the person was only a hypothesis it records at the person once the hypothesis is decided.
- **Why:** a new decision needs a reason because decisions change in the open: the previous one stays readable and
  the new one says what changed it (usually a new record).
- **Controls:** terminal: the `strom` menu → **What waits** → **Hypotheses to decide** → **Decide as proposed**,
  **Decide otherwise**, **Leave it as it is (the proposal not taken)**; at an open hypothesis without a proposal
  **Decide**, **Leave it open**; at a decided or abandoned one **Change the decision** (text and reason required). The
  same screen is in the person review: **Add to the research** → **Review one person** → **Hypotheses about the person
  (n)**. By command `strom hypothesis decide H… --proposed`, `--keep-open`, or `--variant B --decision "…"` (again
  with `--reason "…"`). The agent: `strom hypothesis propose H… --variant B --decision "…"`. App: **What the research
  knows** → the hypothesis → **Choose** at a version ([S3.5.2](S3-what-the-research-knows.md#S3.5.2)); with an older
  research **Decide in the research**, at a decided one **Change in the research**
  ([S3.5](S3-what-the-research-knows.md#S3.5)).
- **Since:** research 1.0.0; the list of sources not recorded 1.12.0
- **From research 1.28.0:** only a person decides, the agent proposes; the code enforces the named version (formerly
  method only). Hypotheses the agent decided before stay as they were.
- **From research 1.29.0:** who decides is a choice of the research ([R10.3.2](#R10.3.2)); without a saved choice the
  AI decides, also in a research set up earlier. What waits also offers
  open hypotheses without a proposal (**Decide**, **Leave it open**) and the menu **Change the decision**. Up to 1.28.0
  an open hypothesis without a proposal was not in What waits and was decided only by the command `strom hypothesis
  decide`.
- **From app 3.25.0:** **Decide in the research** and **Change in the research** in **What the research knows**, where
  the research on this computer offers them.
- **From research 1.31.0:** strom writes the links of a person's decision at once; before, the agent wrote them in its
  next work. A hypothesis can also be decided in the Strom app 3.27.0 ([R10.3.3](#R10.3.3)).

<!-- zdroj: research:src/commands/analysis.ts hypothesis propose, hypothesis decide (person: …, agentMay, --proposed, --keep-open bez návrhu → leftOpen, againNeedsReason, decidedVariant, "earlier … by the agent") · src/cli/main.ts:288 def.person && isAgent && !def.agentMay · src/commands/batch.ts (def.agentMay) · src/core/waiting.ts (hypotheses, hypothesesOpen, TERMINAL_ONLY) · src/cli/menu-waiting.ts decideHypothesis (proposed / open / decided: ui.wait.hypothesis.change) · src/cli/menu-research.ts:532 ui.review.hypotheses · src/core/hypolinks.ts decidedToRecord, sourcesNotOnPeople · src/brief/brief.ts "Decided by the user — record it on the tree first" · assets/lang/cs.json wait.group.hypotheses, ui.wait.hypothesis.*, ui.review.hypotheses · research:assets/method/core.md "The user decides a hypothesis" · assets/method/recording.md "is proposed again" · CHANGELOG.cs.md 1.28.0, 1.29.0 · research 1.28.0 = commit 94a593db · app:src/strings.ts research.decideInResearch, research.hypoChange · CHANGELOG.cs.md 3.25.0 · výzkum 1.31.0: src/core/hypolinks.ts writeDecision (vazby child/partners zvolené verze hned), decidedToRecord (zbytek agentovi), sourcesNotOnPeople (jen zvolená verze) · src/core/waiting.ts hypothesesApp (i aplikaci, priority -1 bez návrhu, !leftOpen) · commity 7a8f4b53, 8e27fa5c, 06cca755 · CHANGELOG.cs.md 1.31.0 -->

<a id="R10.3.2"></a>
### R10.3.2 Who decides the hypotheses: the user or the AI

The research's choice **Who decides the hypotheses** sets who decides a hypothesis. **The AI decides** is the
default: the agent decides itself once a cited record points to one version; its decision is marked and a person can
change it at any time. **The user decides**: the agent only proposes and the decision waits in **What waits**. Back to
the user deciding: `strom config set hypotheses.decide person`.

In research newer than 1.46.0 the same choice also holds for tasks to reconsider
([R2.2.5](R2-lines-and-queue.md#R2.2.5)) and is called **Who decides hypotheses and tasks to look at again**, in an app
newer than 3.41.0 **Who decides hypotheses and tasks to reconsider**. A choice saved earlier for hypotheses holds for the
tasks too. Switching changes nothing already decided, and a person decides the proposals that already wait.

- **Enforced by the code:**
  - without a saved choice the AI decides: in a new research, in a research set up earlier (up to version 1.28.0 the
    choice did not exist), in a setup without a terminal and when an agent runs the setup. A saved choice (**The user
    decides** and **The AI decides** alike) stays. Switching does not change hypotheses already decided;
  - the setup (`strom setup`) offers **The AI decides (recommended)** first, with the sentence "Recommended: the AI
    decides – the research goes on without hypotheses waiting; each of its decisions is marked and can be changed."
    Enter takes it without a further confirmation. **The user decides**, when chosen, is saved, and the next `strom
    setup` offers it as the current choice;
  - where **The user decides** is saved, only a person turns **The AI decides** on again: in the terminal, where the
    question explains what it means and asks for a second yes, or in the app on the computer with the research after
    confirming the question **Let the AI decide hypotheses and tasks to reconsider?** (**Switch on**; an app newer
    than 3.41.0, a research newer than 1.46.0). The saved choice can be removed (`strom config unset
    hypotheses.decide`) only in the terminal, also with a second yes, because without it the AI decides. strom refuses
    both to the agent; this choice cannot be changed from a phone or another device. Going back to **The user
    decides** is possible at any time, without confirmation;
  - with **The user decides** saved and 10 or more open hypotheses in the tree, the app offers the switch in one
    sentence in **What the research knows**, the section **Hypotheses**: "N open hypotheses wait for a person to
    decide; with "The AI decides" the agent decides them itself, each with its reason." **Switch to "The AI decides"**
    shows the same question and, once confirmed, turns the choice on right in the app; with an older research it opens
    the research in the terminal, where the choice is confirmed with a second yes. **Hide** hides the offer for this
    research for good (in this browser). The offer is only at a research on this computer that knows the choice and
    offers the link into the research ([S3.5](S3-what-the-research-knows.md#S3.5));
  - the choice applies to the research on this computer. One research can have its own (`--for-tree`); the choice from
    the app is written only for that research;
  - the agent decides only a version that a cited source of the research (S…) supports. Without one strom refuses and
    offers a proposal (`strom hypothesis propose`);
  - a version that would connect a branch of 10 or more people off the tree to it the agent decides only with two cited
    sources and no objection against it; otherwise it only proposes it;
  - the agent never changes a person's decision; when a new record overturns it, the agent proposes it again
    ([R10.3.1](#R10.3.1));
  - a hypothesis that cannot be decided the agent abandons with the text of the decision;
  - the agent's decision carries a mark and the day. Terminal: at the hypothesis **Decided by the agent (day).**, in the
    list of changes "H… decided by the agent: …" and "H… abandoned by the agent: …". App: **What the research knows** →
    **decided by the agent** with the day and the reason;
  - what the agent's decision connects the agent records on the tree at once;
  - when a person changes the agent's decision, the mark goes and the previous decision stays in a note of the
    hypothesis;
  - in a Strom archive the choice does not exist.
- **Method only:** the agent tells the person in one sentence what it decided.
- **Controls:** terminal: the setup `strom setup`, the step **Who decides the hypotheses — the uncertain links between
  people?** (only when a person runs the setup in the terminal; without a terminal it does not ask and the saved
  choice applies, without one **The AI decides**; the recommendation is only here, the menu Settings offers the
  current choice); the menu **Settings** → **Language, agent, model, what the agent may do alone, stories… (the
  setup)** → **Who decides the hypotheses: …**; `strom config set hypotheses.decide person|agent [--for-tree]`, the
  value in force is shown by `strom config where`. Back to the user deciding: `strom config set hypotheses.decide
  person`. App: **Research** → **Other actions** → **Research for this tree…** → **Who decides hypotheses**: **The
  user decides** is written to the research at once, **The AI decides** after confirming it in the app (**Switch
  on**), with an older research in its terminal (**Confirm in the research**). The row shows only with a research that
  knows the choice. The offer in **What the research knows** → **Hypotheses**: **Switch to "The AI decides"**,
  **Hide**.
- **Since:** research 1.29.0, app 3.25.0

<!-- zdroj (zapnutí v aplikaci): research:42170e9a src/core/live.ts POST /hypotheses, /handover/decide {confirmed} (decide.app), src/commands/setup.ts decidedInApp, src/core/device-allow.ts · app:7bfc10d2 src/ui/handover-decide-setting-ui.ts agentDecidesHere, confirmAgentDecides, person-research-ui.ts switchHypothesesOfferHere · dirigent:spec/201 K3.12 -->
<!-- zdroj (úkoly k přehodnocení): research:6a3a7d2f assets/lang/cs.json ui.setup.hypotheses, ui.settings.hypotheses, ui.link.hypotheses.agent.done · app:b2a8e554 strings.ts hypoDecideTasksTitle, hypoDecideTasksDesc, hypoDecideTasksNotRetro -->
<!-- zdroj: research:src/core/config.ts:301 hypotheses.decide (choices person|agent, tree: true), hypothesesDecide · src/commands/setup.ts:1203 requireHuman (ui.consent.hypotheses.agent), :1686 help config set · src/cli/wizard.ts 5c (ctx.interactive && !isAgent) · src/cli/menu-settings.ts:87 hypothesesStep · src/commands/analysis.ts agentMayDecide (hypothesis.user, hypothesis.evidence, hypothesis.branch), citedInSupport · src/core/kin.ts BIG_BRANCH=10, branchJoined · src/core/model.ts:730 decidedByAgent, decidedAt · src/core/changelog.ts:360 · src/core/live.ts:2039 /status.hypotheses, :4647 POST /hypotheses (person hned, agent 403 hypotheses.link) · src/core/links.ts:112 · assets/lang/cs.json ui.setup.hypotheses, ui.hypotheses.decide.*, ui.settings.hypotheses, ui.consent.hypotheses.agent, ui.wait.hypothesis.byAgent, log.hypothesis.decide.agent, log.hypothesis.abandon.agent · CHANGELOG.cs.md 1.29.0 · app:src/strings.ts research.hypoDecideTitle/Person/Agent, hypoDecideConfirm(Link), hypoByAgent, hypoReason, research.treeSettings · src/ui/research-tree-settings-ui.ts · CHANGELOG.cs.md 3.25.0 · spec 060 K1.1–K1.5, K2.1 · výchozí AI (výzkum 1.29.0): research:src/core/config.ts hypothesesDecide (=== person ? person : agent), getDefault hypotheses.decide agent · src/commands/setup.ts syncDecisions/layerChange (agent nebo unset tam, kde je person → requireHuman) · src/cli/wizard.ts 5c (was = stored === person ? 0 : 1; druhé ano jen při uloženém person; person uloženo; ui.setup.model.recommended, ui.setup.hypotheses.recommended) · src/cli/menu-settings.ts hypothesesStep (bez doporučení) · CHANGELOG.cs.md 1.29.0 „Kde nic zvoleno není, rozhoduje AI“ · spec 060 K1.9 · nabídka: app:src/ui/person-research-ui.ts HYPOTHESES_OFFER_MIN = 10, researchHypothesesOffer (HYPOTHESES_DECIDE_FEATURE, hypothesesDecide === person, isOpenHypothesis celého stromu, activeResearchLink hypotheses decide=agent), hideHypothesesOffer (localStorage na výzkum) · strings.ts research.hypoOfferAgent, hypoOfferSwitch, hypoOfferHide · spec 060 K1.6–K1.8 -->

<a id="R10.3.3"></a>
### R10.3.3 A hypothesis decided in the Strom app

A hypothesis whose versions connect only a child to a family or two people as a couple, or connect no one to the
tree (where a person came from, say), can also be decided in the Strom app
([S3.5.2](S3-what-the-research-knows.md#S3.5.2)). The app itself writes nothing: the choice opens the
research terminal, which asks in one sentence and writes the decision as a person's decision. The links of the chosen
version are on the tree at once.

- **Enforced by the code:**
  - the link from the app carries only the number of the hypothesis, what is to happen (decide for a version, no
    version holds, leave open, reopen, accept proposals) and the letter of the version, no text. The terminal asks
    "The Strom app asks for: decide hypothesis H0001: variant B holds — …" and "Go on?" (Enter = yes), then for the
    reason: "Why? (Enter = “decided in the Strom app: variant B”, 0 = nothing changed)";
  - the decision is a person's decision with the note "decided in the Strom app" and the day; the agent cannot make it
    from the app. A hypothesis already decided the terminal names ("H0001 is decided: variant A holds …") and asks
    about the change;
  - the links of the chosen version strom writes in the same step, citing the first source that supports the
    version: "On the tree now: …". What the tree does not take it says as "Not written on the tree: …" with the reason
    (has birth parents in the family …; the earlier link stays, other work stands on it; it would make a circle among
    the ancestors) and "What is not on the tree, the agent writes in its next work." The same holds for a decision in
    the terminal and in What waits;
  - a version that connects no one writes only the decision; the confirmation says so first ("The tree does not
    change."). The terminal leaves the sentence out when the choice would take a link of an earlier decision off the
    tree;
  - a **change** to another version and **no version holds** at a decided hypothesis remove what the previous
    decision wrote; **reopen** (`--reopen`) removes the record and opens the hypothesis ("Taken off the tree: …");
  - **other work** on a link is a change of the link's family after it was written (a child, a fact, a citation, the
    partners), a merge of the link's family or persons and a new family with the link's persons; the persons' own
    facts, names and citations are not work. A decision whose record other work stands on cannot be reopened: "Other
    work stands on what the decision of hypothesis H0001 wrote on the tree (links: 2); a link cannot take it back.
    Another variant picked changes it." On a change such a link stays and the new one is not written; the terminal
    says so first ("The earlier link stays on the tree, other work stands on it: …; the new one is not written: …")
    and the default answer is no;
  - nor can a decision be reopened whose links the tree has but this decision did not write (the agent wrote them,
    say): "The decision of hypothesis H0001 is on the tree already (links: 2); a link cannot take it back. Another
    variant picked changes it." In place of **Reopen** the app says "Cannot be reopened: the link is already written
    in the research tree (2 links). Change is possible.";
  - two records of one person (`same`) and siblings without parents (`siblings`) are not decided from the app, even
    when only one version of the hypothesis is such: "H0001 cannot be decided by a pick in the app; it is decided here,
    on its whole screen.";
  - a version that joins 50 or more people to the tree says the number in the confirmation ("This joins 214 people to
    the tree.");
  - the agent's proposals can be accepted at once, at most 50 hypotheses with one confirmation: the terminal lists them
    ("The agent's proposals to take:"), names those left out ("Left aside:": no proposal any more, decided here) and
    says "✓ Decided as proposed: n."
- **Limits:** the app offers the choice only with a research that can do it (the features `hypothesis.decide.link`
  and `hypotheses.accept.link` in the bridge's `/status`); otherwise **Decide in the research** stays. Who decides the
  hypotheses is still a choice of the research ([R10.3.2](#R10.3.2)). strom writes the links of a person's decision at
  once in a Strom archive too.
- **Controls:** app: **What the research knows** → **Hypotheses** and **Awaiting action** → **Hypotheses to decide**
  ([S3.5.2](S3-what-the-research-knows.md#S3.5.2)). Terminal: the link `strom-research://hypothesis?…` opens the
  research with the question; `strom hypothesis decide H… --reopen --reason "…"` returns the decision to open.
- **Since:** research 1.31.0 with app 3.27.0
- **From research 1.42.0 (app 3.37.0):** with a paired app ([R5.6.2](R5-conflicts.md#R5.6.2)) a hypothesis is
  decided without the terminal, in two steps as a conflict ([R5.6.3](R5-conflicts.md#R5.6.3)):
  - the choices one below another: **Accept the agent's proposal: B – …**, the versions, **No version holds** and
    **Leave open**; under the chosen one an optional **Reason** (at **Leave open** only “Nothing is written; the
    hypothesis leaves “Awaiting action” and stays open.”), then **Send**;
  - the research writes the person's decision and the links of the chosen version just as after a confirmation in the
    terminal. The app says the result: “Decided: B – ….” and “In the tree now: Josef Horák as a child of the family
    ….”, or “Not written to the tree: … (already has birth parents in the family …). The agent writes it in its next
    work.”;
  - a change at which the old link stays is stopped first: “The old link stays in the tree: the new one is not
    written, only the decision is.” with **Decide anyway**;
  - **Reopen** is still confirmed by the research's terminal, only on the computer with the research. On a device,
    from app 3.44.0 (research 1.49.0), the dialog **Reopen the hypothesis?** confirms it, with an optional reason;
  - several hypotheses at once: [R5.6.4](R5-conflicts.md#R5.6.4); on a device the same
    ([S5.12](S5-phone.md#S5.12)).

<!-- zdroj 1.42.0: research:5bff8324, 92cd689d src/core/decide.ts device/hypothesis/H (decide | abandon | keep-open; _STAYS → 409 hypothesis.stays, confirm: stays; odpověď wrote/notWritten: merge, siblings, parents, ancestor, other; reopen 403 device.computer-only) · /status features hypothesis.stays, hypothesis.wrote · app:3fdffb63, 59c1a428 src/ui/hypothesis-decide-ui.ts · src/research-hypothesis-card.ts (reopen dál odkazem) · strings.ts research.hypoAcceptRow, hypoLeaveLine, hypoStaysWarn, hypoDecideAnyway, hypoResultDecided, hypoResultChild, hypoResultNotWritten, hypoNotWrittenWhy · dirigent:spec/174 rozhodnutí 5 -->
<!-- zdroj: research:src/core/links.ts (hypothesis do=decide|abandon|keep-open|reopen, variant; hypotheses do=accept, ids ≤ 50) · assets/lang/cs.json ui.link.asks, ui.link.what.hypothesis.pick/repick, ui.link.hypothesis.why, pick.default, repick.default, isDecided, notInApp, joins, recorded, work, treeSame, ui.hypothesis.tree.now/off/notNow/stays, ui.hypothesis.why.parents/kept/ancestor/merge/siblings, ui.hypothesis.decided.links, ui.link.accept.list/skipped/skip.*/done · src/core/hypolinks.ts writeDecision, undoDecision, workOnLink (rodina vazby po zápisu, sloučení, nová rodina; ne vlastní údaje osob), reopenBlock (tree: vazby zvolené verze ve stromu, které rozhodnutí nezapsalo; work), changeKeeps, pickableInApp (každá vazba každé verze child nebo partners, i verze bez vazby; c769f2eb, spec 074 K1.6) · src/cli/menu-links.ts (treeSame: verze bez vazby a nic z dřívějšího zápisu ve stromu; menu-links.ts:784 recorded) · src/gedcom/export.ts (rozhodnuté a zrušené pickableInApp pro aplikaci s hypothesisPick) · app:strings.ts research.hypoCannotReopenTree · src/commands/analysis.ts hypothesis decide --from-app (rozhodnutí člověka, ne agenta), --reopen, decidedIn app · ui.link.go · src/core/live.ts /status features hypothesis.decide.link, hypotheses.accept.link · src/core/stromapp.ts APP_DECIDES_HYPOTHESES · assets/method/core.md (rozhodnutí člověka je ve stromu hned) · commity 7a8f4b53, 8e27fa5c, 06cca755, d4c6da07 · CHANGELOG.cs.md 1.31.0 „Hypotéza rozhodnutá v aplikaci Strom“ · spec 074 K1.5 -->

<a id="R10.3.4"></a>
### R10.3.4 Moving a child after a hypothesis is decided

A decided version can place a child in a family while the child has birth parents in another family. Such a link the
tree did not write before ("Not written to the tree: … (already has birth parents in the family …)",
[R10.3.3](#R10.3.3)). Now the child can be moved: taken out of the family of the current birth parents and written
into the family the version names, citing the first source of the version. The move is one change that belongs to
the decision.

- **Enforced by the code:**
  - **a person decides:** strom offers the move and waits for the person's word. The decision says "P… can be moved
    from the family F… to the family F…:" with the command, and **What waits** has the item "Move P… to the family F…
    (H…, variant B)" with the choices **Move to the family F…** and **Leave where it is**. **Leave where it is**
    closes the offer and it does not come again;
  - **the agent decides** (the choice **The AI decides**, [R10.3.2](#R10.3.2)): it makes the move itself as a part of
    the decision. **What waits** only announces "P… moved from the family F… to the family F… by H… (variant B)" with
    **Undo: back to the family F…** (the child back, the decision stays) and **Leave it so** (the item goes);
  - reopening the hypothesis or deciding it otherwise returns the child where it belonged;
  - the move is refused and nothing is written when the child's parents changed meanwhile, the offer no longer holds,
    the child would be their own ancestor in the new family, or the child or a parent of the new family is no longer
    in the research;
  - **baptism:** when a person's decision rests on a baptism (a source of the kind baptism, or a source that cites a
    baptism in the tree) that no birth or baptism of the child cites, strom creates the task "Record the baptism from
    S… for P…".
- **In the app:** the card of a decided hypothesis says "P… has birth parents in the family F…. Decision B places them
  in the family F…." with **Move to the family F…** and **Leave**. **Move** asks once more: "… stops being a child of
  the family F… and becomes a child of the family F…. Undone by reopening hypothesis H…." A move the agent made has in
  **Awaiting action** the row "Moved as hypothesis H… – B says: …" with **Undo** and **Keep**. The same works on the
  phone and other devices. Refusals: "Not moved: …", "Not undone: …".
- **Controls:** terminal: `strom hypothesis move H… --person P… --to F… [--from F…]` (move), `--keep` (leave; at the
  agent's move keep it moved), `--undo` (undo the agent's move); the menu **What waits**. App: the hypothesis's card,
  **Awaiting action**.
- **Since:** research 1.44.0 with app 3.39.0; an older app gets the item with the command in **What waits**.

<!-- zdroj: research:4c1cb722, a90b6686 src/core/hypolinks.ts (moveOffer, moveByDecision, agentMoves, undoMove, MOVE_IS_USERS, baptismTasks HYPOTHESIS_BAPTISM_ORIGIN), src/core/decide.ts (POST device/hypothesis/H/move do: move|keep|undo; move.changed, move.none, move.refused), src/commands/analysis.ts hypothesis move · src/core/waiting.ts W-M, W-MV (kind move, moved; APP_SHOWS_MOVE) · assets/lang/cs.json ui.hypothesis.move.offer, ui.waiting.move, ui.waiting.moved, ui.wait.move.*, ui.wait.moved.*, ui.decide.refused.move*, hypothesis.baptism.* · strom help hypothesis move · app:9e7a0199, fc5d2c76 src/ui/hypothesis-move-ui.ts, src/child-move.ts · strings.ts research.childMove.* · CHANGELOG.cs.md 1.44.0, 3.39.0 -->

<a id="R10.4"></a>
## R10.4 A family outside the tree waits for a proven link

A family found in the records that no proven link joins to the tree is not researched further: neither its parents
nor its children. First it must be proven that it belongs in the tree.

- **Method only:** the agent records a hypothesis that would attach the family to a person of the tree (`--about` the
  person of the tree), and a task that verifies it and names it (`--about H…`). The agent researches a family outside
  the tree further only at the user's request.
- **Enforced by the code:** the queue holds back the other tasks about people outside the tree. They return by
  themselves once the link is recorded ([R2.2.3](R2-lines-and-queue.md#R2.2.3)).
- **Why:** work on a family that does not belong in the tree is lost work; the link decides, not the name (the method
  “The tree first, then above it”).
- **Controls:** terminal: `strom task list --off-tree`. The app shows a family outside the tree at a person in **Above
  the person** ([S3.3](S3-what-the-research-knows.md#S3.3)).
- **Since:** research 1.9.0

<!-- zdroj: research:assets/method/core.md "The tree first, then above it" · research:src/commands/tasks.ts --off-tree (od v1.9.0) -->

<a id="R10.5"></a>
## R10.5 A person's names

A person can have more than one name: a birth name, a married name, a religious name, another one. Each name has its
own record. Names are recorded as they stand in the entry; only dates are standardised.

- **Enforced by the code:**
  - kinds of name: birth (`birth`), married (`married`), religious (`religious`), another name (`alias`), no kind;
  - a name without a surname (“Marie”) is completed by the full name from the entry, and the person is then shown by
    it. The same name again only adds a citation;
  - a woman is shown by her birth name; the married name stays beside it;
  - of several married names the current one is that of the last marriage, or the one the user chose in the app. The
    others stay married names; the file for the app gives the current one last
    ([A4.6.1](A4-surnames-and-families.md#A4.6.1), [A4.6.2](A4-surnames-and-families.md#A4.6.2));
  - a title written with the name (“Ing.”, “MUDr.”, “ml.”) goes into the prefix or suffix of the name (`--prefix`,
    `--suffix`), not into the given name or the surname;
  - **the name a person is shown by** (a divorced woman back at her birth surname) is the user's choice, not a fact
    from a record: `strom name primary`. The person's identity (correcting the name, matching) stays with the birth
    name.
- **Method only:**
  - a rank or office the entry states is a fact (`TITL`, `OCCU`), not part of the name;
  - a child the entry does not name (stillborn, died unbaptised) has no given name; a description is not written in
    place of the name;
  - a person whom a weaker record named differently keeps that name as a variant; the correct name is marked as the
    main one. Nothing is deleted;
  - a name read only in part: [R8.6](R8-reading-scans.md#R8.6).
- **Why:** a description in place of a name (“stillborn son”) would be shown and searched as a given name by the app
  and by GEDCOM, and name matching would take it for a name. That the child died without a name is a fact (a death,
  a note).
- **Controls:** terminal: `strom name add P… "Marie /Vlková/" --kind birth --cite S…`, `strom name primary P…
  "…"` (`--clear` returns the birth name). Surname forms in the app: [A4.5](A4-surnames-and-families.md#A4.5),
  [A4.6](A4-surnames-and-families.md#A4.6).
- **Since:** research 1.0.0; prefix and suffix 1.13.0; the name a person is shown by 1.27.0; an unnamed child 1.27.0;
  the current married name 1.36.0
- **From research 1.38.0:** only a name that is wholly one group in brackets (“(dítě)”, “[syn]”) is taken as
  a description in place of a name. Brackets between words are part of the name: “(Jan) Josef (Karel) Horák” stays
  as written when a family tree is taken over, with `strom person add`, `strom name add` and in a sync from the app;
  the same as in the app ([A2.3](A2-loading-a-family-tree.md#A2.3)).
- **From research 1.44.0:** `strom name primary P… "Marie /Vlková/" --both` shows the person under both surnames as
  one name, first the married one, then the birth one ([A4.6.3](A4-surnames-and-families.md#A4.6.3)); only for a
  married name. Both names stay separate. `strom person show` shows “Marie Vlková Horáková” in the header and
  “current: both surnames” at the name; `strom export gedcom --for standard` gives both surnames as the first name,
  with the birth and the married name beside it.

<!-- zdroj 1.44.0: research:fbd59980 src/commands/people.ts name primary --both (jen kind married), person show, src/gedcom/export.ts (standard: NAME s oběma, TYPE birth/married) · `strom help name primary` · research CHANGELOG.cs.md 1.44.0 · dirigent:spec/192 K1.8 -->
<!-- zdroj: research:src/core/model.ts NAME_KINDS · research:src/commands/people.ts name add (description), name primary (od v1.27.0), TITLE_OPTIONS (od v1.13.0) · research:assets/method/recording.md "The names a record gives", "A child the record does not name" (od v1.27.0), "People named wrongly by the weaker record" · research:assets/method/intake.md krok 4 · aktuální jméno po sňatku: research:5476514e src/core/married.ts marriedInOrder, src/gedcom/export.ts, src/core/sync.ts name.now (spec 010 K4.1, K4.2) · 1.38.0: research:fb240b4d src/core/people.ts notAName (jedna skupina v závorce; K055) -->

<a id="R10.5.1"></a>
### R10.5.1 A wrong name and a note are retracted

A name or a note that turns out to be wrong is not deleted. It is retracted with a reason and stays only in the
history.

- **Enforced by the code:**
  - a retracted name disappears from everything that shows, reads or matches names: `strom person show`, the agent's
    briefing, GEDCOM (the app does not show it after loading the tree), searching and matching;
  - the name a person is shown by can be retracted only when the person has another name as well. A typo in it is
    corrected with `strom person edit --name`;
  - a retracted name cannot be added again; it is brought back with `strom name restore` and a reason;
  - a note is corrected (`strom note edit`) or retracted (`strom note retract`) with a reason; it is brought back with
    `strom note restore`.
- **Controls:** terminal: `strom name retract P… "Josef /Horák/" --reason "…"`, `strom person show P… --history`.
- **Since:** research 1.18.0

<!-- zdroj: research:src/commands/people.ts name retract (description), name restore, name add ("name.retracted"), note edit/retract/restore (od v1.18.0) · GitHub issue strom-research #3 -->

<a id="R10.5.2"></a>
### R10.5.2 How sure a name is

A person's name has a degree of certainty like a fact ([R3.1](R3-verification-and-citation.md#R3.1)): **Proven**,
**Probable**, **Possible** or **Lead**. The degree is given by the record that names the person and that the name
cites.

- **Enforced by the code:**
  - the degree is written with the citation: `strom cite P… S… --status …` gives the citation to the person's name
    and the degree to the name; `strom name add … --cite S… --status …` to another name; `strom person add … --cite
    S… --name-status …` to the name of a new person (`--status` at `person add` still applies to the birth and the
    death);
  - **Proven** only from the original record with primary information, as for a fact
    ([R3.2](R3-verification-and-citation.md#R3.2)). A copy, an index or a family tree is refused;
  - a citation without `--status` gives a name with no degree **Probable** when it is a record of the research:
    a source of quality 2 or 3 that is not an index or a derivative work, nor a source from the Strom app that the
    research has not read. Otherwise the name gets no degree;
  - a name has no degree **Disproven**: another name is a conflict ([R5](R5-conflicts.md)) or a further name of the
    person;
  - any name of a person may have a degree. Confirmation by a person, verification by the agent and the number for
    the bridge (`P….N`) belong only to the name of the person's identity: the birth name, or the first name without
    a kind ([R10.5](#R10.5)), not the name the person is shown by. Only that name counts toward the card's mark in the app
    ([S7.10](S7-reliability-and-verification.md#S7.10));
  - a name a person confirmed against the scan is not changed by the agent: another degree from the agent is refused,
    a citation without `--status` passes. A name a person wrote in stays without a degree, as it is;
  - changing the words of a name ends its confirmation and its verification.
- **Method only:** a record that names the person (a baptism, a marriage, a death) proves the person's name too. The
  agent cites the name as it stands in the record (`--quote`): **Proven** when it read the record itself in the
  original; **Probable** when the record writes the same name in another language (“Joannes” for “Jan”). A different
  name is not a degree but a conflict or a further name (`strom name add`).
- **Verifying the name:** a task verifying a birth or a baptism whose record cites the name too takes the name along:
  the agent reads the same record and compares the name as well. A name confirmed by a person or already proven is
  not taken. The name alone is verified only on a person's request (the app, `strom verify facts --fact P….N`).
  Verification never changes the value of a name ([S7.7](S7-reliability-and-verification.md#S7.7)).
- **Controls:** terminal: `strom cite P… S… --quote "…" --status proven|probable|possible|lead`, `strom name add P… "…"
  --cite S… --status …`, `strom person add … --cite S… --name-status …`, `strom person show P…` (the name's degree),
  `strom verify done P….N --proven|--kept`, confirmation by a person `strom verify confirm P….N [--undo]`. App:
  [S7.10](S7-reliability-and-verification.md#S7.10).
- **Why:** while a name had no degree, a name from a family tree the research took in stayed **From family tree** for
  good, even when the agent had proven the birth and the death from the registers, and the person's mark in the tree
  thus said less than the research knows (spec 066 P5).
- **Since:** research 1.36.0

<!-- zdroj: research:6a266761 src/core/namestatus.ts (nameEid P….N, parseNameStatus NAME_STATUSES bez disproven, namesThePerson: !retracted, !isWeak, app jen s reading, quay ≥ 2; usersName confirmed nebo origin user; nameStatusAfter: asked → checkStatus, jinak probable; refuseConfirmedName event.confirmed jen primaryName) · src/core/model.ts:39 NAME_STATUSES · src/core/actions.ts:271-331 person add --name-status ("a status of a name needs the record that names the person"), :783 cite, :854-861 name add · src/core/people.ts:191 primaryName (bez druhu nebo birth), currentName · research:8b92b3ae src/core/verify.ts:19-21, 243-256 nameAlong (BIRT/BAPM/CHR se stejným pramenem, ne confirmed, ne proven), src/commands/verify.ts:70-78 verify facts --fact P….N · assets/method/recording.md:43-52 (cite P… --quote --status proven; probable jinojazyčný tvar; jiné jméno rozpor/name add) · assets/lang/cs.json verify.search.done.name · CHANGELOG.cs.md 1.36.0 „Jména – jak jistá a po sňatku“ · dirigent:spec/066 K6.2, K6.4 · app:docs/ZADANI_VYZKUM_stav-jmena.md Odpověď výzkumu -->

<a id="R10.5.3"></a>
### R10.5.3 How sure names are in older researches

A research created before version 1.36.0 cites records at names, but the names have no degree. The fix **How sure
the names are** works it out for them once from the citations already in the research.

- **Enforced by the code:**
  - the fix runs by itself once, at the first start of the new version after the research's backup and at the start
    of the bridge; in a Strom archive too. A new research does not run it;
  - a name with no degree that cites a record of the research (quality 2 or 3, not an index or a derivative work) gets
    **Probable**. Never **Proven**: that comes only from a new reading of the original (verification, or a citation
    with `--status proven`);
  - a citation that an import brought (a family tree the research took in, the source the name came from, a source
    from the Strom app that the research has not read) gives no degree;
  - a name confirmed by a person or written in by a person does not change;
  - only the degree changes: no name, citation or source. It is one step of the history with a reason, free, and
    nothing is sent anywhere;
  - `strom fixes undo name-status` takes the degree off again; a name that has changed since the fix is left as it
    is.
- **In the app:** the app itself converts nothing; it takes a name's degree only from the research's file
  ([S7.10](S7-reliability-and-verification.md#S7.10)).
- **Controls:** terminal: `strom fixes` (the list of fixes), `strom fixes show name-status`, `strom fixes undo
  name-status`.
- **Since:** research 1.36.0

<!-- zdroj: research:6a266761 src/core/namestatusfix.ts (NAME_STATUS_SINCE 1.36.0, NAME_STATUS_SETTLED, NAME_STATUS_FIX_FILE quality/name-status.json, importsCitation: Source.imported, origin.source, was.cites, app bez reading; researchRecords namesThePerson; nameStatusFixes: !status, !usersName; settleNameStatus první start po záloze, start mostu, i archiv; undo jen nezměněná) · src/core/links.ts LINK_FIX_IDS name-status · assets/lang/cs.json ui.fixes.name-status.* · dirigent:spec/066 K6.5 · app:docs/ZADANI_VYZKUM_stav-jmena.md „Starší stromy“ -->

<a id="R10.6"></a>
## R10.6 People a record names

An entry names more people than the main person: godparents, witnesses, the midwife, the officiating priest, the
informant, parents and grandparents. Everything the entry says about them is recorded at the first reading.

- **Method only:**
  - everyone in a role goes to the event as the role and the name, with what the entry says about them in brackets:
    “godparent: Jan Horák (farmer, Lhota No. 12)”. A priest is the one who married or baptised;
  - a person in a role is linked to a person of the tree only when the entry says so. The same name is not enough;
  - what the entry says about each person it names (occupation, residence, house number) becomes their fact with the
    date of the entry, for grandparents too. An entry that names the parents (a grandchild's baptism) is secondary
    information for them ([R3.2.1](R3-verification-and-citation.md#R3.2.1));
  - a place is only the municipality; the house number goes into its own field.
- **Why:** godparents and witnesses are often relatives and prove a further link; by occupation and house the person
  is searched for further. Opening the same page again costs more than recording it at once (the method).
- **Controls:** terminal: `strom event add … --with "godparent:…" --house 13`. App: a recurring godparent in the
  Leads of the Tree check ([A5.5](A5-tree-check.md#A5.5)).
- **Since:** research 1.0.0

<!-- zdroj: research:assets/method/recording.md "Everyone the entry names in a role", "What the entry says about each person", "A place is the municipality only" · research:assets/method/core.md "Extract everything the first time" · research:assets/method/link.md krok 6 -->
