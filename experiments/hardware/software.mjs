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
