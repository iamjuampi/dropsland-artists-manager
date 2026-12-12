// Preliminary browser-side checks only. Do not use these to authorize uploads:
// a trusted server must validate the complete files before accepting them.
export const AUDIO_MAX_BYTES = 50_000_000;
export const COVER_MAX_BYTES = 30_000_000;

async function prefix(file, length) {
  return new Uint8Array(await file.slice(0, length).arrayBuffer());
}

export async function checkAudio(file) {
  if (!file || file.size === 0) return "Elegí un archivo de audio.";
  if (file.size > AUDIO_MAX_BYTES) return "El audio supera los 50 MB.";
  const b = await prefix(file, 42);
  const isFlac =
    b.length === 42 &&
    b[0] === 0x66 && b[1] === 0x4c && b[2] === 0x61 && b[3] === 0x43 &&
    (b[4] & 0x7f) === 0 && b[5] === 0 && b[6] === 0 && b[7] === 34;
  return isFlac ? null : "El archivo no tiene una cabecera FLAC válida.";
}

export async function checkCover(file) {
  if (!file || file.size === 0) return "Elegí una portada.";
  if (file.size > COVER_MAX_BYTES) return "La portada supera los 30 MB.";
  const b = await prefix(file, 33);
  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  if (
    b.length !== 33 ||
    !signature.every((value, index) => b[index] === value) ||
    b[8] !== 0 || b[9] !== 0 || b[10] !== 0 || b[11] !== 13 ||
    String.fromCharCode(...b.slice(12, 16)) !== "IHDR"
  ) return "El archivo no tiene una cabecera PNG válida.";
  const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (view.getUint32(16) !== 3000 || view.getUint32(20) !== 3000) {
    return "La portada debe medir exactamente 3000 × 3000 píxeles.";
  }
  return null;
}
