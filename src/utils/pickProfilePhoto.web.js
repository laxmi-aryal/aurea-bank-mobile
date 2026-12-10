const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function pickProfilePhoto() {
  return new Promise((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ALLOWED_TYPES.join(",");
    input.style.display = "none";
    document.body.appendChild(input);

    const cleanup = () => input.remove();

    input.addEventListener(
      "cancel",
      () => {
        cleanup();
        resolve(null);
      },
      { once: true }
    );

    input.addEventListener(
      "change",
      () => {
        const file = input.files?.[0];
        cleanup();
        if (!file) return resolve(null);
        if (!ALLOWED_TYPES.includes(file.type)) {
          return reject(new Error("Choose a JPG, PNG or WebP image."));
        }
        if (!file.size || file.size > MAX_BYTES) {
          return reject(new Error("Choose an image smaller than 5 MB."));
        }

        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Could not read this image."));
        reader.readAsDataURL(file);
      },
      { once: true }
    );

    input.click();
  });
}
