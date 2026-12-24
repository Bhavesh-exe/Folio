import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { MeshoptEncoder } from "meshoptimizer/encoder";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
const extension = "EXT_meshopt_compression";

function pad(bytes, fill = 0) {
  return Buffer.concat([
    bytes,
    Buffer.alloc((4 - (bytes.length % 4)) % 4, fill),
  ]);
}

function pack(json, binary) {
  const metadata = pad(Buffer.from(JSON.stringify(json)), 32);
  const header = Buffer.alloc(20);
  header.write("glTF");
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(28 + metadata.length + binary.length, 8);
  header.writeUInt32LE(metadata.length, 12);
  header.write("JSON", 16);
  const chunk = Buffer.alloc(8);
  chunk.writeUInt32LE(binary.length);
  chunk.write("BIN", 4);
  return Buffer.concat([header, metadata, chunk, binary]);
}

// Blender writes a tightly packed view per unique accessor for these untextured meshes.
function compress(file) {
  const end = 20 + file.readUInt32LE(12);
  const json = JSON.parse(file.toString("utf8", 20, end));
  assert.equal(json.buffers.length, 1);
  const chunks = [];
  let offset = 0;
  for (const [index, view] of json.bufferViews.entries()) {
    const accessors = json.accessors.filter((a) => a.bufferView === index);
    assert.equal(accessors.length, 1);
    const { count, byteOffset = 0 } = accessors[0];
    assert.equal(byteOffset, 0);
    const byteStride = view.byteLength / count;
    const mode = view.target === 34963 ? "INDICES" : "ATTRIBUTES";
    const start = end + 8 + (view.byteOffset ?? 0);
    const input = file.subarray(start, start + view.byteLength);
    const bytes = MeshoptEncoder.encodeGltfBuffer(
      input,
      count,
      byteStride,
      mode,
    );
    const restored = Buffer.alloc(input.length);
    MeshoptDecoder.decodeGltfBuffer(restored, count, byteStride, bytes, mode);
    assert(input.equals(restored), "Meshopt round trip changed the geometry");
    view.buffer = 1;
    view.extensions = {
      [extension]: {
        buffer: 0,
        byteOffset: offset,
        byteLength: bytes.length,
        byteStride,
        count,
        mode,
      },
    };
    const padded = pad(bytes);
    chunks.push(padded);
    offset += padded.length;
  }
  json.buffers[0].extensions = { [extension]: { fallback: true } };
  json.buffers.unshift({ byteLength: offset });
  json.extensionsUsed = [extension];
  json.extensionsRequired = [extension];
  return pack(json, Buffer.concat(chunks));
}

const outputs = ["desktop", "phone"].map((tier) => {
  const joined = readFileSync(`assets-source/exports/${tier}-joined.glb`);
  const result = compress(joined);
  console.log(tier, joined.length, "->", result.length);
  return { tier, result };
});
assert(outputs[0].result.length + outputs[1].result.length < 2_000_000);
for (const { tier, result } of outputs)
  writeFileSync(`public/car-${tier}.glb`, result);
