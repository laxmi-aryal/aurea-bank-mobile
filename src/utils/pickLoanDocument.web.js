const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png"];
const MAX_BYTES = 10 * 1024 * 1024;

export function pickLoanDocument() {
  return new Promise((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ALLOWED_TYPES.join(",");
    input.style.display = "none";
    document.body.appendChild(input);

    input.addEventListener(
      "cancel",
      () => {
        input.remove();
        resolve(null);
      },
      { once: true }
    );

    input.addEventListener(
      "change",
      () => {
        const file = input.files?.[0];
        input.remove();
        if (!file) return resolve(null);
        if (!ALLOWED_TYPES.includes(file.type)) {
          return reject(new Error("Choose a PDF, JPG or PNG file."));
        }
        if (!file.size || file.size > MAX_BYTES) {
          return reject(new Error("Choose a non-empty document under 10 MB."));
        }

        const reader = new FileReader();
        reader.onload = () =>
          resolve({ name: file.name, uri: reader.result, size: file.size });
        reader.onerror = () =>
          reject(new Error("Could not read this document."));
        reader.readAsDataURL(file);
      },
      { once: true }
    );

    input.click();
  });
}
