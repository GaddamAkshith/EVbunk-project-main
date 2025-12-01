/**
 * Utility function to safely join base URL and path segments,
 * ensuring no double slashes except after protocol part.
 * @param {string} baseUrl - The base URL like 'http://localhost:3000' or similar
 * @param {string} path - API endpoint or path segment
 * @returns {string} - Joined URL without double slashes
 */
export function joinUrl(baseUrl, path) {
  if (!baseUrl) return path || '';
  if (!path) return baseUrl;

  // Remove trailing slashes from baseUrl
  let normalizedBase = baseUrl.replace(/\/+$/, '');

  // Remove leading slashes from path
  let normalizedPath = path.replace(/^\/+/, '');

  return normalizedBase + '/' + normalizedPath;
}
