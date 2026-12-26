// Explicit, unattended software-only control. Never set flags in the portable launcher.
// The Vulkan loader is restricted to the selected SwiftShader library.
export function softwareOptions(driver) {
  if (!driver) return {};
  if (!driver.endsWith('/vk_swiftshader_icd.json')) throw Error('Expected the SwiftShader ICD');
  return {
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--use-vulkan=swiftshader', '--enable-features=Vulkan', '--enable-unsafe-webgpu'],
    env: { ...process.env, VK_DRIVER_FILES: driver },
  };
}

// Prefer an inconclusive result over labeling a software or masked adapter as hardware.
// A reported adapter name is a browser observation, not proof of a physical device.
export function requireAdapter(name, { adapter, lightweight, fallback }) {
  const gpu = name === 'gpu' || name === 'gpuFull';
  if (!adapter?.trim() || lightweight || (gpu && fallback !== false) ||
      /swiftshader|llvmpipe|softpipe|software|basic render|lavapipe|^WebKit WebGL$|^WebGPU$/i.test(adapter)) {
    throw Error('Hardware not verified for ' + name + ' · ' + (adapter || 'unknown adapter'));
  }
}

export async function probeAdapters(needsGPU) {
  const gl = document.createElement('canvas').getContext('webgl2', { powerPreference: 'high-performance' });
  const debug = gl?.getExtension('WEBGL_debug_renderer_info');
  const adapters = { gl: { adapter: debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) } };
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  if (needsGPU) {
    const adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' });
    const info = adapter?.info;
    adapters.gpu = {
      adapter: [info?.vendor, info?.architecture, info?.device, info?.description].filter(Boolean).join(' '),
      fallback: info?.isFallbackAdapter,
    };
  }
  return adapters;
}
