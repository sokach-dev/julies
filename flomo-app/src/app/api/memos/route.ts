import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

// Regular expression to find all tags in the content.
// It looks for a '#' followed by one or more non-whitespace characters.
// The tag can contain slashes for multi-level tags.
const tagRegex = /#([\w\/]+)/g;

/**
 * GET /api/memos
 * Fetches all memos, with optional filtering by tag.
 * If a `tag` query param is provided, it will filter memos containing that tag.
 * The filtering is hierarchical, so searching for "work" will also find "work/project".
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tag = searchParams.get('tag');
  const db = await getDb();

  try {
    if (tag) {
      // Use LIKE to find memos that contain the tag string.
      // The `%` wildcards mean it can appear anywhere in the content.
      // This is a simple but effective way to handle hierarchical tags.
      const memos = await db.all(
        'SELECT * FROM memos WHERE content LIKE ? ORDER BY created_at DESC',
        `%#${tag}%`
      );
      return NextResponse.json(memos);
    } else {
      // If no tag is specified, return all memos.
      const memos = await db.all('SELECT * FROM memos ORDER BY created_at DESC');
      return NextResponse.json(memos);
    }
  } catch (error) {
    console.error('Failed to fetch memos:', error);
    return NextResponse.json({ error: 'Failed to fetch memos' }, { status: 500 });
  }
}

/**
 * POST /api/memos
 * Creates a new memo.
 */
export async function POST(request: Request) {
  const { content } = await request.json();

  if (!content) {
    return NextResponse.json({ error: 'Content is required' }, { status: 400 });
  }

  const db = await getDb();

  try {
    const result = await db.run(
      'INSERT INTO memos (content) VALUES (?)',
      content
    );

    // The `lastID` property contains the ID of the newly inserted row.
    const newMemoId = result.lastID;
    const newMemo = await db.get('SELECT * FROM memos WHERE id = ?', newMemoId);

    return NextResponse.json(newMemo, { status: 201 });
  } catch (error) {
    console.error('Failed to create memo:', error);
    return NextResponse.json({ error: 'Failed to create memo' }, { status: 500 });
  }
}
