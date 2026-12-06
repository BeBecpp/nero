import { z } from 'zod';

/**
 * THE VAULT record schema. One JSON file per record in content/proof/records/.
 * See content/proof/README.md for the workflow. The build fails on an invalid record.
 */
const isoDate = z.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/, 'Use YYYY, YYYY-MM or YYYY-MM-DD');
const publicPath = z.string().regex(/^\/proof\/[a-z0-9-]+\/[A-Za-z0-9._-]+$/, 'Media must live in /public/proof/<record-id>/');

export const mediaSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('image'),
    src: publicPath.refine((s) => /\.(png|jpe?g|webp)$/i.test(s), 'Images must be PNG, JPG or WebP'),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    alt: z.string().min(8),
  }),
  z.object({
    kind: z.literal('pdf'),
    src: publicPath.refine((s) => /\.pdf$/i.test(s), 'Documents must be PDF'),
    thumb: publicPath.refine((s) => /\.(png|jpe?g|webp)$/i.test(s)).optional(),
    thumbWidth: z.number().int().positive().optional(),
    thumbHeight: z.number().int().positive().optional(),
    pages: z.number().int().positive().optional(),
    alt: z.string().min(8),
  }),
  z.object({
    kind: z.literal('data'),
    src: publicPath.refine((s) => /\.json$/i.test(s), 'Data files must be JSON'),
    label: z.string(),
  }),
]);

export const recordSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string().min(3),
    type: z.enum(['certificate', 'award', 'ranking', 'participation', 'research', 'submission']),
    category: z.enum(['ai', 'security', 'hackathon', 'research', 'robotics', 'programming', 'community', 'other']),
    issuer: z.string().min(2),
    date: isoDate,
    scope: z.enum(['individual', 'team']),
    team: z.string().optional(),
    outcome: z.string().optional(),
    round: z.string().optional(),
    description: z.string().min(10),
    contribution: z.string().optional(),
    evidence: z.enum(['source-verified', 'owner-reported', 'draft']),
    source: z.object({ label: z.string(), url: z.string().url() }).optional(),
    verifyUrl: z.string().url().optional(),
    media: z.array(mediaSchema).default([]),
    projects: z.array(z.string()).default([]),
    publish: z.boolean(),
    featured: z.boolean().default(false),
    order: z.number().int().default(0),
    rightsReviewed: z.boolean(),
    expires: isoDate.optional(),
    note: z.string().optional(),
  })
  .superRefine((r, ctx) => {
    if (r.publish && r.evidence === 'draft') ctx.addIssue({ code: 'custom', message: 'Draft records cannot be published' });
    if (r.publish && !r.rightsReviewed) ctx.addIssue({ code: 'custom', message: 'Published records need rightsReviewed: true' });
    if (r.evidence === 'source-verified' && !r.source && !r.verifyUrl) ctx.addIssue({ code: 'custom', message: 'source-verified needs a source or verifyUrl' });
    for (const m of r.media) if (!m.src.startsWith(`/proof/${r.id}/`)) ctx.addIssue({ code: 'custom', message: `Media ${m.src} must be under /proof/${r.id}/` });
  });

export type ProofRecord = z.infer<typeof recordSchema>;
export type ProofMedia = z.infer<typeof mediaSchema>;

export const typeLabel: Record<ProofRecord['type'], string> = {
  certificate: 'Certificate',
  award: 'Award',
  ranking: 'Ranking',
  participation: 'Participation',
  research: 'Research evidence',
  submission: 'Submission',
};
export const categoryLabel: Record<ProofRecord['category'], string> = {
  ai: 'AI',
  security: 'Security',
  hackathon: 'Hackathon',
  research: 'Research',
  robotics: 'Robotics',
  programming: 'Programming',
  community: 'Community',
  other: 'Other',
};
export const evidenceLabel: Record<ProofRecord['evidence'], string> = {
  'source-verified': 'Source-verified',
  'owner-reported': 'Owner-reported',
  draft: 'Draft',
};
