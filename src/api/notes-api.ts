import { createServerFn } from "@tanstack/react-start";
import fs from "fs/promises";
import path from "path";

function getFilePath() {
  return path.join(process.cwd(), "notes.json");
}

export type Note = {
  id: number;
  title: string;
  body?: string;
  favorite?: boolean;
};

export const getNotes = createServerFn({
  method: "GET",
}).handler(async () => await readNotes());

export const getNote = createServerFn({
  method: "GET",
})
  .inputValidator((id: number) => id)
  .handler(async ({ data }) => await readNote(data));

export async function readNotes(): Promise<Note[]> {
  try {
    const data = await fs.readFile(getFilePath(), "utf-8");
    return JSON.parse(data);
  } catch {
    const initial: Note[] = [
      { id: 1, title: "hej", body: "hej", favorite: false },
    ];
    await writeNotes(initial);
    return initial;
  }
}

export async function readNote(id: number): Promise<Note | undefined> {
  const data = await fs.readFile(getFilePath(), "utf-8");
  const notes = JSON.parse(data) as Note[];
  const note = notes.find((n) => n.id == id);
  return note;
}

export async function writeNotes(notes: Note[]) {
  await fs.writeFile(getFilePath(), JSON.stringify(notes, null, 2), "utf-8");
}

export const addNote = createServerFn({
  method: "POST",
})
  .inputValidator((note: { title: string; body?: string; favorite?: boolean }) => note)
  .handler(async ({ data }) => {
    const notes = await readNotes();
    const id = notes.length > 0 ? Math.max(...notes.map((n) => n.id)) + 1 : 1;

    const newNote: Note = {
      id,
      title: data.title,
      body: data.body ?? "",
      favorite: data.favorite ?? false,
    };

    const updated = [...notes, newNote];
    await writeNotes(updated);
    return newNote;
  });

export const updateNote = createServerFn({
  method: "POST",
})
  .inputValidator((note: { id: number; title: string; body?: string }) => note)
  .handler(async ({ data }) => {
    const notes = await readNotes();
    const updatedNotes = notes.map((n) =>
      n.id === data.id ? { ...n, title: data.title, body: data.body ?? "" } : n
    );
    await writeNotes(updatedNotes);
    return updatedNotes.find((n) => n.id === data.id);
  });

  export const deleteNote = createServerFn({
  method: "POST",
})
  .inputValidator((id: number) => id)
  .handler(async ({ data }) => {
    const notes = await readNotes();
    const updatedNotes = notes.filter(n => n.id !== data);
    await writeNotes(updatedNotes);
    return data; 
  });