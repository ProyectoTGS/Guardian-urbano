export function getPublicAppUrl() {
  const rawValue = process.env.NEXT_PUBLIC_APP_URL?.trim();

  if (!rawValue) {
    return undefined;
  }

  return rawValue.replace(/\/+$/, "");
}
