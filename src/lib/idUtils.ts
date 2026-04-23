export function getId(item: { id?: string; _id?: string } | null | undefined): string | undefined {
  if (!item) return undefined;
  return item.id || item._id;
}

export function setId<T extends { id?: string; _id?: string }>(item: T, id: string): T {
  return { ...item, id, _id: id };
}

export function normalizeItem<T extends { id?: string; _id?: string }>(item: T): T & { id: string } {
  if (!item) return item as T & { id: string };
  const id = item.id || item._id;
  return { ...item, id: id as string };
}

export function normalizeArray<T extends { id?: string; _id?: string }>(items: T[]): (T & { id: string })[] {
  return items.map(normalizeItem);
}
