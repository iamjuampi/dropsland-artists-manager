import test from "node:test";
import assert from "node:assert/strict";
import { checkAudio, checkCover, AUDIO_MAX_BYTES, COVER_MAX_BYTES } from "./validation.mjs";

function fakeFile(bytes, size = bytes.length) {
  return { size, slice: (...args) => new Blob([bytes]).slice(...args) };
}

function flacHeader() {
  const bytes = new Uint8Array(42);
  bytes.set([0x66, 0x4c, 0x61, 0x43, 0x80, 0, 0, 34]);
  return bytes;
}

function pngHeader(width = 3000, height = 3000) {
  const bytes = new Uint8Array(33);
  bytes.set([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82]);
  const view = new DataView(bytes.buffer);
  view.setUint32(16, width);
  view.setUint32(20, height);
  return bytes;
}

test("FLAC: header and size checks", async () => {
  assert.equal(await checkAudio(fakeFile(flacHeader())), null);
  assert.match(await checkAudio(fakeFile(flacHeader(), AUDIO_MAX_BYTES + 1)), /50 MB/);
  assert.match(await checkAudio(fakeFile(new Uint8Array([1, 2, 3]))), /FLAC/);
  assert.match(await checkAudio(null), /audio/);
});

test("PNG: header, dimensions and size checks", async () => {
  assert.equal(await checkCover(fakeFile(pngHeader())), null);
  assert.match(await checkCover(fakeFile(pngHeader(3000, 2999))), /3000/);
  assert.match(await checkCover(fakeFile(pngHeader(), COVER_MAX_BYTES + 1)), /30 MB/);
  assert.match(await checkCover(fakeFile(new Uint8Array([1, 2, 3]))), /PNG/);
});
