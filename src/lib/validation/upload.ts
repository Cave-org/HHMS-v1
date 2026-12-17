/**
 * Checks for files a student uploads (problem photos, student ID).
 *
 * The browser-reported MIME type can be faked, so the backend must check the
 * real file contents, re-encode images and store uploads outside the web root.
 * These checks only stop obvious mistakes early.
 */

export type UploadRule = {
  /** Allowed MIME types. */
  types: readonly string[];
  /** Allowed extensions, lower case, with the dot. */
  extensions: readonly string[];
  /** Largest allowed size in bytes. */
  maxBytes: number;
  /** Shown in errors, e.g. "a JPG, PNG or WebP photo". */
  description: string;
};

const MB = 1024 * 1024;

export const PHOTO_UPLOAD: UploadRule = {
  types: ["image/jpeg", "image/png", "image/webp"],
  extensions: [".jpg", ".jpeg", ".png", ".webp"],
  maxBytes: 5 * MB,
  description: "a JPG, PNG or WebP photo",
};

export const DOCUMENT_UPLOAD: UploadRule = {
  types: ["image/jpeg", "image/png", "application/pdf"],
  extensions: [".jpg", ".jpeg", ".png", ".pdf"],
  maxBytes: 8 * MB,
  description: "a JPG, PNG or PDF file",
};

/** Returns an error message, or null when the file passes. */
export function checkUpload(file: Pick<File, "name" | "size" | "type">, rule: UploadRule): string | null {
  const name = file.name.toLowerCase();
  const ext = name.includes(".") ? name.slice(name.lastIndexOf(".")) : "";
  if (!rule.types.includes(file.type) || !rule.extensions.includes(ext)) {
    return `Upload ${rule.description}.`;
  }
  if (file.size === 0) return "That file is empty.";
  if (file.size > rule.maxBytes) {
    return `That file is too large. The limit is ${Math.round(rule.maxBytes / MB)} MB.`;
  }
  return null;
}
