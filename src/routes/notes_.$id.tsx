import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { noteByIdQueryOptions } from "~/utils/notes-queries";
import { updateNote, deleteNote } from "~/api/notes-api";
import { useState } from "react";

export const Route = createFileRoute('/notes_/$id')({
    loader: async ({ context, params }) => {
        const noteId = Number(params.id);
        await context.queryClient.ensureQueryData(noteByIdQueryOptions(noteId));
    },
    component: NoteDetail,
});

function NoteDetail() {
    const params = Route.useParams();
    const noteId = Number(params.id);
    const queryClient = useQueryClient();
    const { data: note } = useSuspenseQuery(noteByIdQueryOptions(noteId));
    const [title, setTitle] = useState(note?.title || "");
    const [body, setBody] = useState(note?.body || "");
    const [flashMessage, setFlashMessage] = useState<string | null>(null);

    const saveMutation = useMutation({
        mutationFn: async () => updateNote({ data: { id: noteId, title, body } }),
        onMutate: async () => {
            await queryClient.cancelQueries({ queryKey: ["notes"] });
            const previousNotes = queryClient.getQueryData(["notes"]);
            queryClient.setQueryData(["notes"], (old: any) =>
                old?.map((n: any) =>
                    n.id === noteId ? { ...n, title, body } : n
                )
            );
            return { previousNotes };
        },
        onError: (_err, _vars, context) => {
            if (context?.previousNotes) {
                queryClient.setQueryData(["notes"], context.previousNotes);
            }
            setFlashMessage("Failed to save note.");
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["notes"] });
            queryClient.invalidateQueries({ queryKey: ["noteById", noteId] });
            setFlashMessage("Note saved!");
            setTimeout(() => {
                window.location.href = "/notes";
            }, 1000);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: () => deleteNote({ data: noteId }),
        onMutate: async () => {
            await queryClient.cancelQueries({ queryKey: ["notes"] });
            const previousNotes = queryClient.getQueryData(["notes"]);
            queryClient.setQueryData(["notes"], (old: any) =>
                old?.filter((n: any) => n.id !== noteId)
            );
            return { previousNotes };
        },
        onError: (_err, _vars, context) => {
            if (context?.previousNotes) {
                queryClient.setQueryData(["notes"], context.previousNotes);
            }
            setFlashMessage("Failed to delete note.");
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["notes"] });
            setFlashMessage("Note deleted!");
            setTimeout(() => {
                window.location.href = "/notes";
            }, 1000);
        },
    });

    if (!note) return <div>Note not found</div>;

    return (
        <div className="flex flex-col items-center mt-20 gap-4">
            <div className="w-72">
                <h1 className='text-lg font-medium mb-2'>Edit note</h1>
                <div className="flex flex-col gap-2 bg-gray-100 border border-gray-400 p-4 rounded">
                    <input
                        className="border border-gray-400 p-2 rounded text-sm"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />
                    <textarea
                        className="border border-gray-400 p-2 rounded text-sm"
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                    />

                    <div className="flex gap-2">
                        <button
                            className="bg-green-500 text-white px-3 py-1 rounded"
                            onClick={() => saveMutation.mutate()}
                            disabled={saveMutation.isPending}
                        >
                            {saveMutation.isPending ? "Saving..." : "Save"}
                        </button>

                        <button
                            className="bg-red-500 text-white px-3 py-1 rounded"
                            onClick={() => deleteMutation.mutate()}
                            disabled={deleteMutation.isPending}
                        >
                            {deleteMutation.isPending ? "Deleting..." : "Delete"}
                        </button>
                    </div>
                </div>
                <Link to="/notes" className="hover:underline mt-2 inline-block">
                    Back to list
                </Link>
            </div>
            {flashMessage && (
                <div className="bg-blue-200 text-blue-800 p-2 rounded">
                    {flashMessage}
                </div>
            )}
        </div>
    );
}


