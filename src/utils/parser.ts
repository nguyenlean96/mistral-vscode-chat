export function tryParseJSONObject(
	text: string,
): { ok: true; value: Record<string, unknown> } | { ok: false } {
	try {
		if (!text || !/[{]/.test(text)) {
      throw new Error("Invalid JSON format.")
		}

    const value = JSON.parse(text);
    if (value && typeof value === "object" && !Array.isArray(value)) {
      return { ok: true, value };
    }
	} catch {
		return { ok: false };
	}
  
  return { ok: false };
}
