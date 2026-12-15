import { z } from "zod";

/**
 * The saved data. Types come from these schemas, so what we accept from storage
 * or a backup file and what the code expects cannot drift apart.
 *
 * A session is a log: each trial keeps what was asked, what was answered, and
 * the automatic mark. Anything else (scores, the next question, whether a fact is
 * solid) is worked out from the log and never stored.
 */

export const markSchema = z.enum(["correct", "incorrect", "skip"]);
export type Mark = z.infer<typeof markSchema>;

const reviewSchema = z.object({
  mark: z.union([markSchema, z.literal("auto")]),
  reason: z.string().max(200),
  at: z.number(),
});

const trialFields = {
  auto: z.enum(["correct", "incorrect"]),
  ms: z.number().nonnegative(),
  /** The page was hidden while this question was open, so the time is unreliable. */
  interrupted: z.boolean(),
  /** Corrections by a person, oldest first. The automatic mark is never changed. */
  reviews: z.array(reviewSchema),
};

const shape = z.number().int().min(0).max(7);
export const operationSchema = z.enum(["add", "subtract", "multiply", "divide"]);
export type Operation = z.infer<typeof operationSchema>;

const factSchema = z.object({
  op: operationSchema,
  a: z.number().int().min(1).max(12),
  b: z.number().int().min(1).max(12),
});
export type Fact = z.infer<typeof factSchema>;

const shapeOrderTrialSchema = z.object({
  ...trialFields,
  /** The shapes to tap in order, and whether the directions were also read aloud. */
  item: z.object({ shapes: z.array(shape).min(2).max(7), aloud: z.boolean() }),
  /** What was tapped. Shorter than the item when the player said they didn't remember. */
  answer: z.array(shape).max(7),
});
const factTrialSchema = z.object({
  ...trialFields,
  item: factSchema,
  answer: z.number().int().nullable(),
});

const sessionFields = {
  id: z.string().min(1),
  playerId: z.string().min(1),
  startedAt: z.number(),
  endedAt: z.number().nullable(),
  seed: z.number().int(),
  /** How many times the round was reopened part-way. */
  resumes: z.number().int().nonnegative(),
};

/** Which way the learner said felt easier, asked at the end of a Shape order round. */
export const feltSchema = z.enum(["aloud", "plain", "same", "unsure"]);
export type Felt = z.infer<typeof feltSchema>;

const shapeOrderSessionSchema = z.object({
  ...sessionFields,
  activity: z.literal("shape-order"),
  trials: z.array(shapeOrderTrialSchema),
  /** Null until the learner answers, or if they stopped before the question. */
  felt: feltSchema.nullable(),
  /** The helper's own words about what they saw. Never changes the result. */
  note: z.string().max(500),
});
const factsSessionSchema = z.object({
  ...sessionFields,
  activity: z.literal("facts"),
  op: operationSchema,
  max: z.number().int().min(1).max(12),
  deck: z.array(factSchema).min(1),
  trials: z.array(factTrialSchema),
});
const sessionSchema = z.discriminatedUnion("activity", [
  shapeOrderSessionSchema,
  factsSessionSchema,
]);

const playerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(30),
  /** Answers at or under this time count as quick. Set per person. */
  quickMs: z.number().positive(),
});

export const dataSchema = z.object({
  version: z.literal(1),
  players: z.array(playerSchema),
  sessions: z.array(sessionSchema),
});

export type ShapeOrderTrial = z.infer<typeof shapeOrderTrialSchema>;
export type FactTrial = z.infer<typeof factTrialSchema>;
export type Trial = ShapeOrderTrial | FactTrial;
export type ShapeOrderSession = z.infer<typeof shapeOrderSessionSchema>;
export type FactsSession = z.infer<typeof factsSessionSchema>;
export type Session = z.infer<typeof sessionSchema>;
export type Player = z.infer<typeof playerSchema>;
export type Data = z.infer<typeof dataSchema>;

export const emptyData: Data = { version: 1, players: [], sessions: [] };
