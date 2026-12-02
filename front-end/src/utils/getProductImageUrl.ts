const apiUrl = import.meta.env.VITE_API_URL.replace(/\/+$/, "");

export const getProductImageUrl = (imagePath: string) => {
  const normalizedPath = imagePath.trim();

  if (/^https?:\/\//i.test(normalizedPath)) {
    return normalizedPath;
  }

  const filename = normalizedPath
    .replace(/\\/g, "/")
    .split("/")
    .filter(Boolean)
    .at(-1);

  return filename ? `${apiUrl}/public/${encodeURIComponent(filename)}` : "";
};
