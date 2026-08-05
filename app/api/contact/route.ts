import { createHash } from 'node:crypto';
import { Pool } from 'pg';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

export const runtime = 'nodejs';

const submissionSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  message: z.string().trim().min(20).max(4000),
  company: z.string().max(0).optional().default(''),
});

let pool: Pool | undefined;

function getPool() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error('Database not configured');
  }

  pool ??= new Pool({
    connectionString,
    ssl:
      process.env.NODE_ENV === 'production'
        ? { rejectUnauthorized: false }
        : undefined,
    max: 2,
  });

  return pool;
}

export async function POST(request: NextRequest) {
  try {
    const parsed = submissionSchema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid submission' }, { status: 400 });
    }

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: 'Database not configured' },
        { status: 503 },
      );
    }

    const forwardedFor = request.headers.get('x-forwarded-for');
    const ip = forwardedFor?.split(',')[0]?.trim() || 'unknown';
    const salt = process.env.CONTACT_HASH_SALT || 'nero-portfolio';
    const ipHash = createHash('sha256').update(`${ip}:${salt}`).digest('hex');

    const client = await getPool().connect();

    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS contact_messages (
          id BIGSERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          message TEXT NOT NULL,
          ip_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);

      const recent = await client.query(
        `
          SELECT COUNT(*)::int AS count
          FROM contact_messages
          WHERE ip_hash = $1
            AND created_at > NOW() - INTERVAL '1 hour'
        `,
        [ipHash],
      );

      if (Number(recent.rows[0]?.count || 0) >= 4) {
        return NextResponse.json(
          { error: 'Too many messages' },
          { status: 429 },
        );
      }

      await client.query(
        `
          INSERT INTO contact_messages (name, email, message, ip_hash)
          VALUES ($1, $2, $3, $4)
        `,
        [parsed.data.name, parsed.data.email, parsed.data.message, ipHash],
      );

      return NextResponse.json({ ok: true });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Contact submission failed:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
