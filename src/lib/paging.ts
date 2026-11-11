export const PAGE_SIZE = 10;

export function matchesListingQuery(item: { internalCode: string; modelName: string }, query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  return item.internalCode.toLowerCase().includes(normalized) || item.modelName.toLowerCase().includes(normalized);
}

export function sortNewest<T extends { createdAt: string }>(items: T[]) {
  return [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function pageOf<T>(items: T[], page: number, size = PAGE_SIZE) {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, page || 1), pages);
  const start = (current - 1) * size;
  return { page: current, pages, total: items.length, items: items.slice(start, start + size) };
}
