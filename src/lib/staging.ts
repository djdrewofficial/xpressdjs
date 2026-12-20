// Cloudflare Pages supplies the branch at build time, including for hashed preview URLs.
export const isStaging = process.env.CF_PAGES_BRANCH === 'staging';
