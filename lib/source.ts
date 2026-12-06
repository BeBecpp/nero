/** Links into this site's own repository, pinned to the commit the build came from. */
export const REPO = 'https://github.com/BeBecpp/nero';
export const SOURCE_REF = process.env.NEXT_PUBLIC_SOURCE_REF || 'main';
export const blob = (path: string) => `${REPO}/blob/${SOURCE_REF}/${path.replace(/^\//, '')}`;
export const tree = (path: string) => `${REPO}/tree/${SOURCE_REF}/${path.replace(/^\//, '')}`;
