import { z } from "astro/zod";
import { CANVAS_WIDTH, CANVAS_HEIGHT } from "./strokes";

const MAX_STROKES = 200;
const MAX_POINTS_PER_STROKE = 2000;

const PointSchema = z.tuple([
    z.number().min(0).max(CANVAS_WIDTH),
    z.number().min(0).max(CANVAS_HEIGHT),
    z.number().min(0).max(1),
]);

const StrokeSchema = z.object({
    points: z.array(PointSchema).min(1).max(MAX_POINTS_PER_STROKE),
});

export const SubmissionSchema = z.object({
    strokes: z.array(StrokeSchema).min(1).max(MAX_STROKES),
})

export type Submission = z.infer<typeof SubmissionSchema>;

export type Drawing = {
    id: string;
    createdAt: string;
    paths: string[];
};

