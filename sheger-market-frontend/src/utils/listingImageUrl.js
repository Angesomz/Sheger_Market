export default function listingImageUrl(src) {
  const url = new URL(src, window.location.origin);
  if (
    import.meta.env.DEV &&
    !import.meta.env.VITE_API_BASE_URL &&
    ["127.0.0.1", "localhost"].includes(url.hostname) &&
    url.pathname.startsWith("/media/")
  ) {
    return url.pathname + url.search;
  }
  return url.href;
}
