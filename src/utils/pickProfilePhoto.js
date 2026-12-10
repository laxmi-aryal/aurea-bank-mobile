import { File } from "expo-file-system";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const EXTENSION_TO_MIME = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export async function pickProfilePhoto() {
  const selection = await File.pickFileAsync({ mimeTypes: ALLOWED_TYPES });
  if (selection.canceled) return null;

  const file = selection.result;
  const extension = file.name.split(".").pop().toLowerCase();
  const type = file.type || EXTENSION_TO_MIME[extension];

  if (!ALLOWED_TYPES.includes(type)) {
    throw new Error("Choose a JPG, PNG or WebP image.");
  }
  if (!file.size || file.size > MAX_BYTES) {
    throw new Error("Choose an image smaller than 5 MB.");
  }

  return `data:${type};base64,${await file.base64()}`;
}
