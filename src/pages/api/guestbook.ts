import type { APIRoute } from "astro";
import { SubmissionSchema } from "../../lib/guestbook-schema";
import { strokeToPath } from "../../lib/strokes";
import { addDrawing, readDrawings } from "../../lib/guestbook-store";

export const prerender = false;

const MAX_BODY_CHARS = 200_000;
const RATE_LIMIT_MS = 30_000;

const lastSubmit = new Map<string, number>();

function json(data: unknown, status = 200): Response {
    return new Response(JSON.stringify(data), {
        status,
        headers: { "Content-Type": "application/json" },
    })
};

export const GET: APIRoute = async () => {
    const drawings = await readDrawings();

    console.log("Drawings:", drawings);
    console.log("Type:", typeof drawings);
    console.log("Is array:", Array.isArray(drawings));
    
    const reverseDrawings = [...drawings].reverse();
    return json(reverseDrawings);
};

export const POST: APIRoute = async ( {request, clientAddress }) => {
    const now = Date.now();

    if (lastSubmit.get(clientAddress) !== undefined) {
        const elapsed = now - lastSubmit.get(clientAddress)!;
        if (elapsed < RATE_LIMIT_MS) {
            return json( "Too many requests", 429);
        };
    };

    const text = await request.text();

    if (text.length > MAX_BODY_CHARS) {
        return json("Request body too large", 413);
    }

    let body: unknown;
    try {
        body = JSON.parse(text);
    } catch {
        return json("Invalid JSON", 400);
    }

    const result = SubmissionSchema.safeParse(body);
    if (!result.success) {
        return json("Invalid submission", 400);
    }

    const paths = result.data.strokes.map((stroke) => strokeToPath(stroke.points));

    await addDrawing(paths);
    return json("Drawing added", 201);
};