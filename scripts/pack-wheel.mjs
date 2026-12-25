// Pack the Blender export's tightly spaced vertex streams, retaining the
// embedded PNGs, UVs, material extensions and source credit.
import { readFileSync, writeFileSync } from "node:fs";
import { MeshoptEncoder } from "meshoptimizer/encoder";
await MeshoptEncoder.ready;
const raw = readFileSync("assets-source/exports/steering-raw.glb");
const end = 20 + raw.readUInt32LE(12);
const gltf = JSON.parse(raw.toString("utf8", 20, end));
const ext = "EXT_meshopt_compression";
const chunks = [];
let size = 0;
for (const [i, view] of gltf.bufferViews.entries()) {
  const start = end + 8 + (view.byteOffset ?? 0);
  const data = raw.subarray(start, start + view.byteLength);
  const accessor = gltf.accessors.find(a => a.bufferView === i);
  let bytes = data;
  if (!accessor) {
    view.byteOffset = size;
  } else {
    const { count } = accessor;
    const mode = view.target === 34963 ? "TRIANGLES" : "ATTRIBUTES";
    const byteStride = data.length / count;
    bytes = MeshoptEncoder.encodeGltfBuffer(data, count, byteStride, mode);
    view.buffer = 1;
    view.extensions = { [ext]: { buffer: 0, byteOffset: size,
      byteLength: bytes.length, byteStride, count, mode } };
  }
  const padding = (4 - bytes.length % 4) % 4;
  chunks.push(bytes, Buffer.alloc(padding));
  size += bytes.length + padding;
}
gltf.buffers[0].extensions = { [ext]: { fallback: true } };
gltf.buffers.unshift({ byteLength: size });
(gltf.extensionsUsed ??= []).push(ext);
(gltf.extensionsRequired ??= []).push(ext);
const json = Buffer.from(JSON.stringify(gltf));
const padded = Buffer.concat([json, Buffer.alloc((4 - json.length % 4) % 4, 32)]);
const header = Buffer.from(raw.subarray(0, 20));
header.writeUInt32LE(28 + padded.length + size, 8);
header.writeUInt32LE(padded.length, 12);
const bin = Buffer.alloc(8);
bin.writeUInt32LE(size);
bin.write("BIN", 4);
writeFileSync("public/steering.glb", Buffer.concat([header, padded, bin, ...chunks]));
