export function startIdentityRecording(viewfinder) {
  const video = viewfinder?.querySelector("video");
  const tracks =
    video?.srcObject
      ?.getVideoTracks?.()
      .filter((track) => track.readyState === "live") || [];

  if (!tracks.length || typeof MediaRecorder === "undefined") {
    throw new Error(
      "Video recording is not available in this browser. Use a supported device."
    );
  }

  const stream = new MediaStream(tracks);
  const recorder = new MediaRecorder(stream);
  const chunks = [];

  const result = new Promise((resolve, reject) => {
    recorder.ondataavailable = (event) => {
      if (event.data?.size) chunks.push(event.data);
    };
    recorder.onerror = () =>
      reject(new Error("The recording was interrupted."));
    recorder.onstop = () => {
      const blob = new Blob(chunks, {
        type: recorder.mimeType || "video/webm",
      });
      if (!blob.size) {
        return reject(new Error("The camera did not record any video."));
      }
      resolve({ uri: URL.createObjectURL(blob) });
    };
  });

  recorder.start();

  return {
    result,
    stop: () => {
      if (recorder.state !== "inactive") recorder.stop();
    },
  };
}

export function discardIdentityRecording(uri) {
  if (typeof uri === "string" && uri.startsWith("blob:")) {
    URL.revokeObjectURL(uri);
  }
}
