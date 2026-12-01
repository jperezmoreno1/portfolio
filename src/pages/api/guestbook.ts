import type { APIRoute } from "astro";
import { SubmissionSchema } from "../../lib/guestbook-schema";
import { strokeToPath } from "../../lib/strokes";
import { addDrawing, readDrawings } from "../../lib/guestbook-store";

export const prerender = false;

const MAX_BODY_CHARS = 200_000;
const RATE_LIMIT_MS = 30_000;

const lastSubmit = new Map<string, number>();

function json(data: unknown, status = 200): Response {
    return new Response(JSON.stringify( {status: "OK"} ), {
        status,
        headers: { "Content-Type": "application/json" },
    })
};

export const GET: APIRoute = async () => {
    const drawings = await readDrawings();
    return JSON.stringify();
}