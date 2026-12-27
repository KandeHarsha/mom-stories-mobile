// Lets the journal entry screen tell the journal list about a delete right away,
// so the list can drop the entry without waiting for the next fetch.
type Listener = (entryId: string) => void

const listeners = new Set<Listener>()

// Entries deleted this session. The list filters these out of fetched results too,
// in case a fetch that started before the delete finishes after it.
const deletedEntryIds = new Set<string>()

export function notifyJournalEntryDeleted(entryId: string) {
  deletedEntryIds.add(entryId)
  listeners.forEach((listener) => listener(entryId))
}

export function onJournalEntryDeleted(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function isJournalEntryDeleted(entryId: string): boolean {
  return deletedEntryIds.has(entryId)
}
