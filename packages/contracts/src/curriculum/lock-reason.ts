import { z } from 'zod';

/** Why something of the map cannot be played yet. `explore_mode`: the placement test is missing (KB 04 §3.1). */
export const lockReasonSchema = z.enum(['explore_mode']);
