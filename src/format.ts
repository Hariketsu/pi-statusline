/** Number, duration and model-name formatting. Kept pure so tests do not need pi. */

export function fmtTokens(n: number): string {
	if (!Number.isFinite(n) || n <= 0) return "0";
	if (n < 1000) return String(Math.round(n));
	if (n < 10_000) return `${trimZero((n / 1000).toFixed(1))}k`;
	if (n < 1_000_000) return `${Math.round(n / 1000)}k`;
	return `${trimZero((n / 1_000_000).toFixed(1))}M`;
}

export function fmtDuration(ms: number): string {
	const total = Number.isFinite(ms) && ms > 0 ? Math.floor(ms / 1000) : 0;
	if (total < 60) return `${total}s`;
	const minutes = Math.floor(total / 60);
	if (minutes < 60) return `${minutes}m`;
	const hours = Math.floor(minutes / 60);
	if (hours < 24) return minutes % 60 ? `${hours}h${minutes % 60}m` : `${hours}h`;
	const days = Math.floor(hours / 24);
	return hours % 24 ? `${days}d${hours % 24}h` : `${days}d`;
}

export function fmtPercent(percent: number | null | undefined): string {
	if (percent === null || percent === undefined || !Number.isFinite(percent)) return "?";
	return percent >= 10 ? `${Math.round(percent)}%` : `${percent.toFixed(1)}%`;
}

/** Last path component, tolerating Windows separators and trailing slashes. */
export function basename(path: string): string {
	const normalized = path.replace(/\\/g, "/").replace(/\/+$/, "");
	const cut = normalized.slice(normalized.lastIndexOf("/") + 1);
	return cut || normalized || "/";
}

function charWidth(ch: string): number {
	const cp = ch.codePointAt(0) ?? 0;
	if (
		(cp >= 0x1100 && cp <= 0x115f) ||
		(cp >= 0x2e80 && cp <= 0xa4cf && cp !== 0x303f) ||
		(cp >= 0xac00 && cp <= 0xd7a3) ||
		(cp >= 0xf900 && cp <= 0xfaff) ||
		(cp >= 0xfe10 && cp <= 0xfe6f) ||
		(cp >= 0xff00 && cp <= 0xff60) ||
		(cp >= 0xffe0 && cp <= 0xffe6) ||
		(cp >= 0x1f300 && cp <= 0x1faff) ||
		(cp >= 0x20000 && cp <= 0x3fffd)
	) {
		return 2;
	}
	return 1;
}

/**
 * Short model label: drops a vendor prefix and a trailing snapshot date, then
 * cuts to `max` display columns without splitting surrogate pairs or wide glyphs.
 * `~/.pi/agent/statusline.json` can override names.
 */
export function shortModel(id: string | undefined, max = 24): string {
	if (!id) return "no-model";
	const tail = id.split("/").filter(Boolean).pop() ?? id;
	const name = tail.replace(/-\d{8}$/, "");
	const chars = Array.from(name);
	let total = 0;
	for (const ch of chars) total += charWidth(ch);
	if (total <= max) return name;
	let out = "";
	let width = 0;
	const budget = Math.max(0, max - 1);
	for (const ch of chars) {
		const w = charWidth(ch);
		if (width + w > budget) break;
		out += ch;
		width += w;
	}
	return `${out}…`;
}

function trimZero(value: string): string {
	return value.replace(/\.0$/, "");
}
