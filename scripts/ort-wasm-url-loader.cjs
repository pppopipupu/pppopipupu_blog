// Turbopack parses onnxruntime-web's webgpu bundle and rewrites its
// `new URL("ort-wasm-simd-threaded.asyncify.wasm", import.meta.url)` into an emitted asset.
// That copy is 25.6 MiB, over Cloudflare Workers' 25 MiB per-asset limit, and the runtime never
// fetches it: ai.worker.ts sets env.backends.onnx.wasm.wasmPaths = "/wasm/". Point the expression
// at the public copy instead so nothing oversized is emitted.
const ASYNCIFY_URL =
  /new URL\(\s*(["'])ort-wasm-simd-threaded\.asyncify\.wasm\1\s*,\s*import\.meta\.url\s*\)(\.href)?/g;

module.exports = function ortWasmUrlLoader(source) {
  return source.replace(ASYNCIFY_URL, (match, quote, href) =>
    href
      ? '"/wasm/ort-wasm-simd-threaded.asyncify.wasm"'
      : 'new URL("/wasm/ort-wasm-simd-threaded.asyncify.wasm", import.meta.url)'
  );
};
