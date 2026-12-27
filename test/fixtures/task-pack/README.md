# Packages of a task handed over, one folder for each format

`format-<n>/person.zip` (for another person, the living protected) and `format-<n>/own.zip` (for the person's own
computer) are packages as `core/taskpack.ts` writes them, of the made-up research of `test/cli/task-cut.helpers.ts`.
What raises the format is said at the head of `core/taskpack.ts`.

- **A released format is never made anew**: people have files of it, and every later strom reads them. A changed shape is
  a new format with a folder of its own.
- `format-1/` may still change until the first beta that carries `strom task hand` is out; from then on it stays as it is.
  Until then: `STROM_MAKE_TASK_PACK=1 node --test test/cli/task-pack.test.ts`.

`format-<n>/result-person.zip` and `format-<n>/result-own.zip` are results of those two packages as `strom task return`
writes them (`core/taskresult.ts`): a find, a fact taken back, a note beside the sources. The formats of packages and of
results are counted apart (`TASK_PACK_FORMAT`, `TASK_RESULT_FORMATS`); the same rule holds for both. Until the first beta:
`STROM_MAKE_TASK_PACK=1 node --test test/cli/task-return.test.ts`.

`tasks/person.zip` and `tasks/result-person.zip` are of several tasks handed over as one file (`needs: ["tasks"]`, still
format 1: a strom that does not know the word refuses the file and says to update): three tasks, two of them in the
result, one done and one not. The same rule holds: not made anew once a beta that writes them is out. Until then:
`STROM_MAKE_TASK_PACK=1 node --test test/cli/task-many-kept.test.ts`.
