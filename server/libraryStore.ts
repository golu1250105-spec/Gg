import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { LibraryItem, LibraryItemType } from '../src/types.ts';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const LIBRARY_FILE = path.join(DATA_DIR, 'library.json');

async function ensureStore(): Promise<LibraryItem[]> {
  await mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await readFile(LIBRARY_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LibraryItem[]) : [];
  } catch {
    await writeFile(LIBRARY_FILE, '[]', 'utf-8');
    return [];
  }
}

export async function listLibraryItems(query?: string, type?: string): Promise<LibraryItem[]> {
  const items = await ensureStore();
  let filtered = items;

  if (type && type !== 'all') {
    filtered = filtered.filter((item) => item.type === type);
  }

  if (query && query.trim()) {
    const q = query.trim().toLowerCase();
    filtered = filtered.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function saveLibraryItem(input: {
  type: LibraryItemType;
  title: string;
  summary: string;
  content: string;
  tags?: string[];
}): Promise<LibraryItem> {
  const items = await ensureStore();
  const newItem: LibraryItem = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type: input.type,
    title: input.title.trim(),
    summary: input.summary.trim(),
    content: input.content.trim(),
    tags: Array.isArray(input.tags) ? input.tags.filter(Boolean) : [],
    createdAt: new Date().toISOString(),
  };
  items.unshift(newItem);
  await writeFile(LIBRARY_FILE, JSON.stringify(items, null, 2), 'utf-8');
  return newItem;
}

export async function deleteLibraryItem(id: string): Promise<boolean> {
  const items = await ensureStore();
  const next = items.filter((item) => item.id !== id);
  if (next.length === items.length) {
    return false;
  }
  await writeFile(LIBRARY_FILE, JSON.stringify(next, null, 2), 'utf-8');
  return true;
}
