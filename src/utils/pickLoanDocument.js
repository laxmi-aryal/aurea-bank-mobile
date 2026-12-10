import { File } from "expo-file-system";

const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png"];
const ALLOWED_EXTENSIONS = ["pdf", "png", "jpg", "jpeg"];
const MAX_BYTES = 10 * 1024 * 1024;

export async function pickLoanDocument() {
  const selection = await File.pickFileAsync({ mimeTypes: ALLOWED_TYPES });
  if (selection.canceled) return null;

  const file = selection.result;
  const extension = file.name.split(".").pop().toLowerCase();

  if (
    !ALLOWED_TYPES.includes(file.type) &&
    !ALLOWED_EXTENSIONS.includes(extension)
  ) {
    throw new Error("Choose a PDF, JPG or PNG file.");
  }
  if (!file.size || file.size > MAX_BYTES) {
    throw new Error("Choose a non-empty document under 10 MB.");
  }

  return { name: file.name, uri: file.uri, size: file.size };
}
