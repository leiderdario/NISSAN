// Shrinks a car model for the web: node scripts/compress-model.mjs <name> [share of triangles] [max error]
// Reads models-original/<name>.glb, writes public/models/<name>.glb.
// Drops textures and UVs (cars are painted in code), simplifies, and applies EXT_meshopt_compression.
// Material names, vertex colors and the node tree are kept: car-viewer.tsx paints by them.
import { readFileSync, writeFileSync } from "node:fs";
import { MeshoptEncoder } from "meshoptimizer/encoder";
import { MeshoptSimplifier } from "meshoptimizer/simplifier";

const [name, keep = "0.45", maxError = "0.0015"] = process.argv.slice(2);
if (!name) throw new Error("usage: node scripts/compress-model.mjs <name> [keep] [maxError]");
const INPUT = `models-original/${name}.glb`;
const OUTPUT = `public/models/${name}.glb`;
const KEEP = Number(keep); // share of triangles aimed for
const MAX_ERROR = Number(maxError); // relative to each mesh's size; wins over KEEP

await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]);

const file = readFileSync(INPUT);
const jsonLength = file.readUInt32LE(12);
const gltf = JSON.parse(file.subarray(20, 20 + jsonLength));
const bin = file.subarray(28 + jsonLength);

const SIZES = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
function read(index) {
  const a = gltf.accessors[index];
  const view = gltf.bufferViews[a.bufferView];
  const Type = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType];
  if (!Type) throw new Error(`unsupported component type ${a.componentType}`);
  const width = SIZES[a.type];
  const stride = view.byteStride || width * Type.BYTES_PER_ELEMENT;
  const start = (view.byteOffset || 0) + (a.byteOffset || 0);
  const out = new Type(a.count * width);
  const bytes = new Uint8Array(out.buffer);
  for (let i = 0; i < a.count; i++) {
    bytes.set(bin.subarray(start + i * stride, start + i * stride + width * Type.BYTES_PER_ELEMENT), i * width * Type.BYTES_PER_ELEMENT);
  }
  return out;
}

const accessors = [];
const bufferViews = [];
const chunks = [];
let packed = 0; // bytes in the compressed (real) buffer
let unpacked = 0; // bytes in the decoded (virtual) buffer

function addView(raw, count, stride, mode, filter, accessor) {
  const data = MeshoptEncoder.encodeGltfBuffer(raw, count, stride, mode, 0);
  const length = count * stride;
  bufferViews.push({
    buffer: 1,
    byteOffset: unpacked,
    byteLength: length,
    ...(mode === "ATTRIBUTES" && { byteStride: stride }),
    target: mode === "ATTRIBUTES" ? 34962 : 34963,
    extensions: {
      EXT_meshopt_compression: { buffer: 0, byteOffset: packed, byteLength: data.length, byteStride: stride, count, mode, ...(filter && { filter }) },
    },
  });
  const pad = (4 - (data.length % 4)) % 4;
  chunks.push(data, new Uint8Array(pad));
  packed += data.length + pad;
  unpacked += length + ((4 - (length % 4)) % 4);
  accessors.push({ bufferView: bufferViews.length - 1, count, ...accessor });
  return accessors.length - 1;
}

// Some files model both sides of every panel as two triangles; the simplifier can't collapse those.
// Keeps the first of each pair (the one that matches the normals).
function dropBackFaces(indices, positions) {
  const vertex = new Map();
  const at = (i) => {
    const key = `${positions.subarray(i * 3, i * 3 + 3)}`;
    if (!vertex.has(key)) vertex.set(key, i);
    return vertex.get(key);
  };
  const faces = new Set();
  const out = [];
  for (let t = 0; t < indices.length; t += 3) {
    const corners = indices.subarray(t, t + 3);
    const key = Array.from(corners, at).sort((a, b) => a - b).join();
    if (faces.has(key)) continue;
    faces.add(key);
    out.push(...corners);
  }
  return Uint32Array.from(out);
}

let before = 0;
let after = 0;
// Some files carry outline strokes as line primitives; only triangles are drawn.
const isTriangles = (p) => p.mode === undefined || p.mode === 4;
const kept = gltf.meshes.map((mesh) => ({ ...mesh, primitives: mesh.primitives.filter(isTriangles) }));
const newIndex = new Map(kept.map((mesh, i) => [i, mesh]).filter(([, m]) => m.primitives.length).map(([i], n) => [i, n]));
const meshes = kept.filter((mesh) => mesh.primitives.length);
const nodes = gltf.nodes.map(({ mesh, ...node }) => (newIndex.has(mesh) ? { ...node, mesh: newIndex.get(mesh) } : node));

for (const mesh of meshes) {
  for (const primitive of mesh.primitives) {
    const colorIndex = primitive.attributes.COLOR_0;
    const colors = colorIndex === undefined ? null : read(colorIndex);
    if (colors && (gltf.accessors[colorIndex].componentType !== 5126 || gltf.accessors[colorIndex].type !== "VEC4"))
      throw new Error("vertex colors must be float VEC4");
    const positions = read(primitive.attributes.POSITION);
    const normals = read(primitive.attributes.NORMAL);
    const source = primitive.indices === undefined
      ? Uint32Array.from({ length: positions.length / 3 }, (_, i) => i)
      : Uint32Array.from(read(primitive.indices));

    const single = dropBackFaces(source, positions);
    const isDoubled = single.length < source.length * 0.75;
    if (isDoubled) gltf.materials[primitive.material].doubleSided = true;

    // Weld vertices that only differed by their UVs.
    const seen = new Map();
    const welded = (isDoubled ? single : source).map((i) => {
      const key = `${positions.subarray(i * 3, i * 3 + 3)}|${normals.subarray(i * 3, i * 3 + 3)}|${colors?.subarray(i * 4, i * 4 + 4)}`;
      if (!seen.has(key)) seen.set(key, i);
      return seen.get(key);
    });
    const target = Math.floor((welded.length * KEEP) / 3) * 3;
    // The simplifier locks vertices that share a position with another, even unused ones: compact first.
    const used = [...new Set(welded)];
    const slot = new Map(used.map((from, to) => [from, to]));
    const pick = (data, width) => {
      const out = new Float32Array(used.length * width);
      used.forEach((from, to) => out.set(data.subarray(from * width, (from + 1) * width), to * width));
      return out;
    };
    const compactPositions = isDoubled ? pick(positions, 3) : positions;
    const compactNormals = isDoubled ? pick(normals, 3) : normals;
    const input = isDoubled ? welded.map((i) => slot.get(i)) : welded;
    const [simplified] = MeshoptSimplifier.simplifyWithAttributes(
      input, compactPositions, 3, compactNormals, 3, isDoubled ? [0.2, 0.2, 0.2] : [0.5, 0.5, 0.5], null, target, MAX_ERROR,
      isDoubled ? ["Permissive"] : [],
    );
    before += source.length / 3;
    after += simplified.length / 3;

    const indices = isDoubled ? Uint32Array.from(simplified, (i) => used[i]) : new Uint32Array(simplified);
    const [remap, count] = MeshoptEncoder.reorderMesh(indices, true, true);
    const p = new Float32Array(count * 3);
    const n = new Float32Array(count * 4);
    const c = new Uint8Array(count * 4);
    remap.forEach((to, from) => {
      if (to === 0xffffffff) return;
      p.set(positions.subarray(from * 3, from * 3 + 3), to * 3);
      n.set(normals.subarray(from * 3, from * 3 + 3), to * 4);
      if (colors) c.set(Array.from(colors.subarray(from * 4, from * 4 + 4), (v) => Math.round(v * 255)), to * 4);
    });
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    p.forEach((v, i) => {
      min[i % 3] = Math.min(min[i % 3], v);
      max[i % 3] = Math.max(max[i % 3], v);
    });
    const small = count < 65535;
    const out = small ? Uint16Array.from(indices) : indices;

    primitive.attributes = {
      POSITION: addView(MeshoptEncoder.encodeFilterExp(p, count, 12, 15), count, 12, "ATTRIBUTES", "EXPONENTIAL", { componentType: 5126, type: "VEC3", min, max }),
      NORMAL: addView(MeshoptEncoder.encodeFilterOct(n, count, 4, 8), count, 4, "ATTRIBUTES", "OCTAHEDRAL", { componentType: 5120, type: "VEC3", normalized: true }),
      ...(colors && { COLOR_0: addView(c, count, 4, "ATTRIBUTES", null, { componentType: 5121, type: "VEC4", normalized: true }) }),
    };
    primitive.indices = addView(new Uint8Array(out.buffer), out.length, small ? 2 : 4, "TRIANGLES", null, { componentType: small ? 5123 : 5125, type: "SCALAR" });
  }
}

// Textures point into the old buffer and their UVs are gone, so they are removed.
const { images, textures, samplers, ...rest } = gltf;
const materials = JSON.parse(JSON.stringify(gltf.materials ?? [], (key, value) => (/Texture$/.test(key) ? undefined : value)));
const required = ["EXT_meshopt_compression", "KHR_mesh_quantization"];
const json = Buffer.from(JSON.stringify({
  ...rest,
  meshes,
  nodes,
  materials,
  accessors,
  bufferViews,
  buffers: [{ byteLength: packed }, { byteLength: unpacked, extensions: { EXT_meshopt_compression: { fallback: true } } }],
  extensionsUsed: [...new Set([...(gltf.extensionsUsed ?? []), ...required])],
  extensionsRequired: required,
}));
const jsonChunk = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)]);
const binChunk = Buffer.concat(chunks);
const header = (...words) => Buffer.from(Uint32Array.from(words).buffer);
const total = 12 + 8 + jsonChunk.length + 8 + binChunk.length;
writeFileSync(OUTPUT, Buffer.concat([
  header(0x46546c67, 2, total),
  header(jsonChunk.length, 0x4e4f534a), jsonChunk,
  header(binChunk.length, 0x004e4942), binChunk,
]));
console.log(`triangles ${before} -> ${after}, file ${(file.length / 1e6).toFixed(1)} MB -> ${(total / 1e6).toFixed(2)} MB`);
