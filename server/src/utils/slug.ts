export function toSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function buildUniqueSlug(baseSlug: string, hasCollision: boolean): string {
  if (!hasCollision) {
    return baseSlug;
  }
  const suffix = Date.now().toString().slice(-4);
  return `${baseSlug}-${suffix}`;
}