import { z } from "zod";

/**
 * The saved data. Types come from these schemas, so what we accept from storage
 * or a backup file and what the code expects cannot drift apart.
 *
 * A session is a log: each trial keeps what was asked, what was answered, and
 * the automatic mark. Anything else (counts, the result, the next turn) is worked
 * out from the log and never stored.
 */

export const markSchema = z.enum(["correct", "incorrect", "skip"]);
export type Mark = z.infer<typeof markSchema>;

const reviewSchema = z.object({
  mark: z.union([markSchema, z.literal("auto")]),
  reason: z.string().max(200),
  at: z.number(),
});

const shape = z.number().int().min(0).max(7);

const trialSchema = z.object({
  /** The shapes to tap in order, and whether the directions were also read aloud. */
  item: z.object({ shapes: z.array(shape).min(2).max(7), aloud: z.boolean() }),
  /** What was tapped. Shorter than the item when the player said they didn't remember. */
  answer: z.array(shape).max(7),
  auto: z.enum(["correct", "incorrect"]),
  ms: z.number().nonnegative(),
  /** The page was hidden while this question was open, so the time is unreliable. */
  interrupted: z.boolean(),
  /** The learner pressed "Oops, I made a mistake". Shown to the reviewer; never changes the mark. */
  oops: z.boolean().default(false),
  /** Corrections by a person, oldest first. The automatic mark is never changed. */
  reviews: z.array(reviewSchema),
});

/** Which way the learner said felt easier, asked at the end of a round. */
export const feltSchema = z.enum(["aloud", "plain", "same", "unsure"]);
export type Felt = z.infer<typeof feltSchema>;

const sessionSchema = z.object({
  id: z.string().min(1),
  playerId: z.string().min(1),
  startedAt: z.number(),
  endedAt: z.number().nullable(),
  seed: z.number().int(),
  /** How many times the round was reopened part-way. */
  resumes: z.number().int().nonnegative(),
  /** How many turns the round has. Rounds saved before there was a choice had 12. */
  turns: z.union([z.literal(4), z.literal(8), z.literal(12)]).default(12),
  trials: z.array(trialSchema),
  /** Null until the learner answers, or if they stopped before the question. */
  felt: feltSchema.nullable(),
  /** The helper's own words about what they saw. Never changes the result. */
  note: z.string().max(500),
});

const playerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(30),
});

export const dataSchema = z.object({
  version: z.literal(1),
  players: z.array(playerSchema),
  sessions: z.array(sessionSchema),
});

export type Trial = z.infer<typeof trialSchema>;
export type Session = z.infer<typeof sessionSchema>;
export type Player = z.infer<typeof playerSchema>;
export type Data = z.infer<typeof dataSchema>;

export const emptyData: Data = { version: 1, players: [], sessions: [] };
