export function compose(
  master: ArrayBuffer,
  fields: unknown[],
  figures: object,
  details: [number, string][],
): Promise<Uint8Array<ArrayBuffer>>
