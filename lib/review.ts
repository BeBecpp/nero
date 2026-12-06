/** True on local and preview builds: show notes meant for the owner, hidden in production. */
export const SHOW_REVIEW_NOTES = process.env.NEXT_PUBLIC_REVIEW_NOTES !== '0';
