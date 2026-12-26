/** KB 14 §4, rubric of WRITE_TASK. The weights add up to 100. */
export const writeTaskRubric = [
  { key: 'task', weight: 30, description: 'does what was asked, includes the required points, respects the length' },
  { key: 'grammar', weight: 25, description: 'mistakes weighted by how serious they are for the sublevel' },
  { key: 'vocabulary', weight: 20, description: 'precision, variety and work terms' },
  { key: 'coherence', weight: 15, description: 'order, connectors and clarity' },
  {
    key: 'register',
    weight: 10,
    description: 'tone that fits the channel: relaxed in Slack, formal in an email to a client',
  },
];

/** KB 07 §3: the categories that a written answer can have. */
export const writingErrorCategories = [
  ...['verb-tense', 'subject-verb-agreement', 'articles', 'prepositions', 'word-order', 'plurals', 'modals'],
  ...['questions', 'conditionals', 'passive'],
  ...['wrong-word', 'false-friend', 'collocation', 'register', 'tech-term'],
  ...['spelling', 'punctuation', 'capitalization'],
  ...['task-not-answered', 'too-short', 'coherence', 'politeness'],
];
