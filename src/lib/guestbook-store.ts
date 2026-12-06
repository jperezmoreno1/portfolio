import { readFile, writeFile, rename, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { randomUUID } from "node:crypto";
import type { Drawing } from "./guestbook-schema";

const FILE = process.env.GUESTBOOK_FILE ?? "./guestbook.json";
const MAX_DRAWINGS = 250;

let queue: Promise<unknown> = Promise.resolve();

function withLock<T>(task: () => Promise<T>): Promise<T> {
    const run = queue.then(task);
    queue = run.catch(() => {});
    return run;
}

export async function readDrawings(): Promise<Drawing[]> {
    try {
        const data = await readFile(FILE, "utf-8");
        return JSON.parse(data) as Drawing[];
    } catch (err) {
        if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
        throw err;
    }
}

export function addDrawing(paths: string[]): Promise<Drawing> {
    return withLock(async () => {

        const drawings = await readDrawings();
        const drawing = { id: randomUUID(), 
            createdAt: new Date().toISOString(), 
            paths
        };

        drawings.push(drawing);
        drawings.slice(-MAX_DRAWINGS);

        await mkdir(dirname(FILE), { recursive: true });
        
        await writeFile(FILE + ".tmp", JSON.stringify(drawings));
        await rename(FILE + ".tmp", FILE);

        return drawing;
    })
}