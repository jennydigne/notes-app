import { queryOptions } from "@tanstack/react-query";
import { getNotes, getNote } from "~/api/notes-api";

export function notesListQueryOptions() {
  return queryOptions({
    queryKey: ["notes"],
    queryFn: () => getNotes(),
  });
}

export function noteByIdQueryOptions(id: number) {
  return queryOptions({
    queryKey: ["noteById", id],
    queryFn: () => getNote({ data: id }),
  });
}

