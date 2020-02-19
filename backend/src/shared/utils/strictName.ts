export const toStrictName = (friendlyName: string): string => {
  return friendlyName
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_');
};
