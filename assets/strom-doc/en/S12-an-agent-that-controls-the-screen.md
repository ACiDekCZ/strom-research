<a id="S12"></a>
# S12 Working with an agent that controls the screen

An agent with computer use or with the page tools in a browser can open the Strom app and archive websites as a person
does. Strom neither watches such an agent nor recommends it: on the screen it cannot tell it from a person. The
chapter says which of the research's manual tasks ([R6](R6-awaiting-action.md)) can be done on the screen and what
stays with the person. [R12.10](R12-where-the-agent-works.md#R12.10) and [A9.4](A9-using-the-app.md#A9.4) say how
the research's agent itself handles computer use.

<!-- zdroj: dirigent:analyza/2026-12-14-aplikace-pro-computer-use/pruzkum.md (S3, otázka 5 „ano“), analyza/2026-12-14-spec-186-smysl/analyza.md (bod 4, doporučení C, K-docs), prace/_drobnosti/doc.md (14. 12., Milan) · research:src/agents/files.ts AGENTS.md „## When you have computer use“ -->

<a id="S12.1"></a>
## S12.1 What Strom watches and what not

`strom` refuses a command reserved for a person to an agent it recognizes: an agent that runs it in its own command
line ([R6.6](R6-awaiting-action.md#R6.6), [R12](R12-where-the-agent-works.md)). An agent that clicks in the Strom app
or in the research's menu looks like a person, and this barrier does not reach it: Strom then acts as if a person had
done it.

- **Limits:**
  - strom neither switches computer use off nor on ([R12.10](R12-where-the-agent-works.md#R12.10));
  - the archives' rules apply the same even where Strom does not watch: the level, the pace, "by hand only"
    ([R9.1](R9-archives.md#R9.1)).
- **Enforced by the code:** only `strom` commands from an agent it recognizes; nothing on the screen.
- **Controls:** nothing. Terminal: `strom doctor`, the row **desktop apps' browser**.
- **Since:** research 1.29.0

<!-- zdroj: research:src/cli/main.ts (def.person && isAgent → requireHuman) · src/commands/setup.ts requireHuman (okno systému, které agent nevidí) · src/core/which.ts detectAgent · R12.10 (ovládání počítače strom nehlídá) · dirigent:analyza/2026-12-14-spec-186-smysl/analyza.md bod 4 (v GUI agent vypadá jako člověk, isAgent obejde) -->

<a id="S12.2"></a>
## S12.2 What can be done on the screen

- **Finding a task:** the link `?tree=…&research=…&show=waiting&task=T…` opens the task's item with its detail
  ([S1.2.1](S1-connecting-app-and-research.md#S1.2.1)). The task's number stands at the end of the details line in
  the detail ([S4.4](S4-research-from-the-app.md#S4.4)) and is the same as in the research:
  `strom task list --state waiting`, `strom task show T…` (the link, the book, the image numbers, the task's folder).
- **The result of an action:** the notice after an action disappears by itself; what was done at the item stays as a
  quiet line until the overview is closed (“Answered 14:02 · the task is back in the queue”,
  [S4.4](S4-research-from-the-app.md#S4.4)).
- **Images into the task's folder:** files saved under the image number (`40.jpg`) into the task's folder
  (`inbox/<B… book title>`, **Open folder** in the app and in the terminal) are taken over by strom itself: with a
  bridge to the app at once, otherwise at the next session; the task returns to the queue
  ([R9.6](R9-archives.md#R9.6), [R9.9](R9-archives.md#R9.9)). Only from an archive with the level **allowed**
  ([R9.1](R9-archives.md#R9.1)).
- **Limits:** the link to a task, the task's number and the quiet line only in an app that has them; images from an
  archive of another level are saved by the person ([S12.3](#S12.3)).
- **Controls:** app: **Awaiting action**; terminal: `strom task list --state waiting`, `strom task show T…`,
  `strom media add --inbox --waiting`.
- **Since:** app 3.39.0 (the link to a task, the task's number, the quiet line); the task's folder from research 1.27.0

<!-- zdroj: app:4d689f7c src/deep-link.ts (task), src/ui/research-overview-ui.ts (taskNo, waitingDone), src/waiting-done.ts · research:src/core/inboxsettle.ts (soubory převzaté, až se dopíší), src/commands/tasks.ts task show, task list --state waiting · R9.9 kroky 4–5 · dirigent:prace/_drobnosti/doc.md 14. 12. („co smí: uložit snímky do složky úkolu, archivy allowed“) -->

<a id="S12.3"></a>
## S12.3 What stays with the person

The research refuses these steps to the agent, or the terms of the archive or the service allow them to a person only.
On the screen Strom does not stop them, and so they stay with the person:

| Step | Why | Where |
|---|---|---|
| **Answer** a task, checking a site (**What is there?**), deciding conflicts and hypotheses | an answer and a decision belong to a person only | [R6.6](R6-awaiting-action.md#R6.6) |
| **Retry with the agent** | only a person may return a task to the agent | [R6.7.3](R6-awaiting-action.md#R6.7.3) |
| an archive's permission (**Permission…**) and a person's other consents and settings | a permission belongs to a person only | [R9.2](R9-archives.md#R9.2) |
| sending a letter or an e-mail, a payment, **Sent** | only on a person's word | [R6.6](R6-awaiting-action.md#R6.6) |
| logging in to a site and the "I am not a robot" check (CAPTCHA) | the archive wants the login and the check from a person | [R9.9](R9-archives.md#R9.9) |
| images from an archive **by hand only** or **forbidden**, and from a site only through a person's browser | the archive's terms | [R9.1](R9-archives.md#R9.1) |
| a snapshot of a street panorama (Street View, Mapy.com) | the services allow no tool to download their pictures | [S10.3.6](S10-houses.md#S10.3.6) |

- **Limits:** Strom locks and slows nothing here: an agent on the screen can carry out these steps and Strom does not
  notice.
- **Enforced by the code:** nothing on the screen. In the agent's command line `strom` refuses the same steps
  ([S12.1](#S12.1)).
- **Controls:** app: **Awaiting action**; terminal: the menu **What waits**.
- **Since:** app 3.39.0, research 1.44.0

<!-- zdroj: R6.6 (jen člověk: odpověď, ověření webu, svolení, rozhodnutí; Odesláno jen na slovo člověka), R6.7.3 (task wake --retry jen člověk), R9.1 (úrovně), R9.9 (přihlášení a kontrola člověka) · research:e859671f strom help house manual (panorama: žádný nástroj) · dirigent:prace/_drobnosti/doc.md 14. 12. (co ne: odpovědi, Zkusit znovu, svolení, odeslání, přihlášení, CAPTCHA, archivy jen ručně, panoramata; Strom computer use nehlídá), analyza/2026-12-14-spec-186-smysl/analyza.md otázka 2 -->
