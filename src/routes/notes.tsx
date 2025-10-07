import { useSuspenseQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import { notesListQueryOptions } from '../utils/notes-queries';
import { useState } from 'react';
import { addNote } from '../api/notes-api';

export const Route = createFileRoute('/notes')({
    loader: async ({ context }) => {
        await context.queryClient.ensureQueryData(notesListQueryOptions());
    },
    head: () => ({
        meta: [{ title: "Notes" }],
    }),
    component: NotesComponent,
});

function NotesComponent() {
    const queryClient = useQueryClient();
    const notesQuery = useSuspenseQuery(notesListQueryOptions());

    const mutation = useMutation({
        mutationFn: (note: { title: string; body?: string }) => addNote({ data: note }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notes'] });
        },
    });

    const [title, setTitle] = useState("");
    const [body, setBody] = useState("");

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!title.trim()) return;

        mutation.mutate({ title, body });
        setTitle("");
        setBody("");
    };
    const notes = notesQuery.data ?? [];

    return (
        <div className='flex flex-col items-center min-h-screen bg-gray-100'>
            <div className='w-72 mt-20'>
                <h1 className='text-3xl font-bold text-center'>Notes app</h1>
                <form onSubmit={handleSubmit} className="flex flex-col gap-2 my-4">
                    <input
                        className="border border-gray-400 p-2 rounded text-sm"
                        placeholder="Title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />
                    <textarea
                        className="border border-gray-400 p-2 rounded text-sm"
                        placeholder="Description"
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                    />
                    <button
                        type="submit"
                        disabled={!title || mutation.isPending}
                        className="bg-blue-500 text-white px-3 py-1 rounded disabled:opacity-60 self-start"
                    >
                        {mutation.isPending ? "Saving..." : "Add note"}
                    </button>
                </form>
                <ul className='flex flex-col gap-2 border border-gray-400 bg-white rounded px-4 pt-2 pb-4'>
                    {notes.map((note) => (
                        <li className='border-b hover:underline' key={note.id}>
                            <Link to="/notes/$id" params={{ id: note.id.toString() }}>
                                {note.title}
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

