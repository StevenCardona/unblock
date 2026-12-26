/** KB 04 §2.1 in English. The catalogue of can-do statements replaces it with its spec. */
export const levelDescriptions = {
  A1: 'Introduce themselves, say their role and their stack, and understand very simple instructions.',
  A2: 'Give a simple update in the daily, write short messages and understand direct questions.',
  B1: 'Explain a problem and its cause, write clear emails, follow a meeting when it is clear and ask for clarification.',
  B2: 'Discuss solutions, give and receive feedback, present their work and understand several accents.',
  C1: 'Negotiate, persuade, handle difficult situations with clients and write documentation with style.',
};

export type Level = keyof typeof levelDescriptions;
