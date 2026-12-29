/** The Cloudflare Vite plugin compiles these ahead of time; Workers can't compile them at runtime. */
declare module '*.wasm' {
  const module: WebAssembly.Module
  export default module
}
