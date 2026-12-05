export function safeTorreDestination(value: unknown) {
  if (typeof value !== "string" || value.length > 1500 || /[\\\u0000-\u001f\u007f]/.test(value)) {
    return "/torre";
  }

  const pathname = value.split("?")[0];
  if (!/^\/torre(?:\/[\w-]+)*\/?$/.test(pathname) ||
    pathname === "/torre/login" || pathname.startsWith("/torre/login/")) {
    return "/torre";
  }
  return value;
}
