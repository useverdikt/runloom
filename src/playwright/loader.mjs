const FIXTURE = new URL("./fixture.mjs", import.meta.url).href;

export async function resolve(specifier, context, nextResolve) {
  if (specifier === "@playwright/test") {
    return { url: FIXTURE, shortCircuit: true };
  }
  return nextResolve(specifier, context);
}
