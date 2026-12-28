// The note a session leaves at its task when it ended before the task did (core/session.ts closeSession): words strom
// writes for the agent that goes on with the task there, in English and by the session's number. In a result they are no
// news to a person — what is left to do the result says by itself (`left`) — and no note of the research it comes to.

const ENDED = ["continued", "interrupted", "closed"] as const;

export const endedNote = (how: (typeof ENDED)[number], session: string, words: string): string => `${how} in ${session}: ${words}`.slice(0, 500);

// (the number of a session as it is here, in a package, or left out of one: "N…")
const LEFT = new RegExp(`^(?:${ENDED.join("|")}) in N(?:\\d+|…): `, "u");

/** Whether a note is one a session left so. */
export const isEndedNote = (note: unknown): boolean => LEFT.test((note as { text?: string } | undefined)?.text ?? "");
