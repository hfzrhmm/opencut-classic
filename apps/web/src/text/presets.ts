import type { ParamValues } from "@/params";

/**
 * Pett text presets.
 * - Label / pill backgrounds are ~80% opaque (hex alpha "cc").
 * - Ending / CTA cards are ~50% opaque (hex alpha "80") so the footage still shows.
 * - Text itself stays solid.
 * - "Emosi" presets have no box (for sad / emotional videos).
 */

export interface TextPalette {
	id: string;
	name: string;
	/** Label / pill background (solid hex, alpha is added per preset). */
	bg: string;
	/** Accent colour (hook text, highlights). */
	accent: string;
	/** Main text colour. */
	text: string;
}

export const TEXT_PALETTES: TextPalette[] = [
	{ id: "ocean", name: "Ocean Depths", bg: "#1a2332", accent: "#a8dadc", text: "#f1faee" },
	{ id: "sunset", name: "Sunset Boulevard", bg: "#264653", accent: "#e9c46a", text: "#ffffff" },
	{ id: "forest", name: "Forest Canopy", bg: "#2d4a2b", accent: "#a4ac86", text: "#faf9f6" },
	{ id: "minimal", name: "Modern Minimalist", bg: "#36454f", accent: "#d3d3d3", text: "#ffffff" },
	{ id: "golden", name: "Golden Hour", bg: "#4a403a", accent: "#f4a900", text: "#ffffff" },
	{ id: "arctic", name: "Arctic Frost", bg: "#4a6fa5", accent: "#d4e4f7", text: "#ffffff" },
	{ id: "rose", name: "Desert Rose", bg: "#5d2e46", accent: "#d4a5a5", text: "#ffffff" },
	{ id: "tech", name: "Tech Innovation", bg: "#1e1e1e", accent: "#00ffff", text: "#ffffff" },
	{ id: "botanical", name: "Botanical Garden", bg: "#4a7c59", accent: "#f9a620", text: "#f5f3ed" },
	{ id: "galaxy", name: "Midnight Galaxy", bg: "#2b1e3e", accent: "#a490c2", text: "#e6e6fa" },
];

export const DEFAULT_PALETTE_ID = "golden";

export type TextPresetGroup = "pett" | "dapogo";

export interface TextPreset {
	id: string;
	group: TextPresetGroup;
	/** Name shown in the panel. */
	label: string;
	/** Short hint shown under the name. */
	hint: string;
	/** Default text inserted. */
	content: string;
	/** Params for this preset, built from the chosen palette. */
	build: (palette: TextPalette) => Partial<ParamValues>;
}

const ALPHA_LABEL = "cc"; // ~80%
const ALPHA_CTA = "80"; // ~50%

function boxed({
	bg,
	alpha,
	color,
	fontSize,
	fontFamily = "Poppins",
	bold = true,
	radius,
	padX,
	padY,
	y,
}: {
	bg: string;
	alpha: string;
	color: string;
	fontSize: number;
	fontFamily?: string;
	bold?: boolean;
	radius: number;
	padX: number;
	padY: number;
	y: number;
}): Partial<ParamValues> {
	return {
		fontFamily,
		fontSize,
		color,
		fontWeight: bold ? "bold" : "normal",
		textAlign: "center",
		"background.enabled": true,
		"background.color": `${bg}${alpha}`,
		"background.cornerRadius": radius,
		// layout multiplies padding by fontSize / 15, so convert from real px
		"background.paddingX": Math.round(padX / (fontSize / 15)),
		"background.paddingY": Math.round(padY / (fontSize / 15)),
		"transform.positionY": y,
	};
}

function plain({
	color,
	fontSize,
	fontFamily,
	bold,
	italic = false,
	y,
}: {
	color: string;
	fontSize: number;
	fontFamily: string;
	bold: boolean;
	italic?: boolean;
	y: number;
}): Partial<ParamValues> {
	return {
		fontFamily,
		fontSize,
		color,
		fontWeight: bold ? "bold" : "normal",
		fontStyle: italic ? "italic" : "normal",
		textAlign: "center",
		"background.enabled": false,
		"transform.positionY": y,
	};
}

/*
 * fontSize: real px = fontSize * canvasHeight / 90 (about 21px per unit at 1920 tall).
 * padX / padY below are real px.
 * Positions are in canvas pixels from the centre (negative = up).
 * Values are tuned for a 1080x1920 (9:16) project and keep text away from
 * the bottom / right edge where TikTok buttons and captions sit.
 */
export const TEXT_PRESETS: TextPreset[] = [
	// ---------- Pett general presets ----------
	{
		id: "pett-hook",
		group: "pett",
		label: "Hook",
		hint: "Teks pembuka, kotak 80%",
		content: "TULIS HOOK DI SINI",
		build: (p) => ({
			...boxed({ bg: p.bg, alpha: ALPHA_LABEL, color: p.accent, fontSize: 3.5, radius: 30, padX: 34, padY: 20, y: -560 }),
		}),
	},
	{
		id: "pett-label",
		group: "pett",
		label: "Label",
		hint: "Label babak, kotak 80%",
		content: "Label pendek",
		build: (p) =>
			boxed({ bg: p.bg, alpha: ALPHA_LABEL, color: p.text, fontSize: 2.5, radius: 30, padX: 28, padY: 16, y: -400 }),
	},
	{
		id: "pett-cta",
		group: "pett",
		label: "CTA ending",
		hint: "Kad penutup, kotak 50%",
		content: "LINK KAT BIO",
		build: (p) =>
			boxed({ bg: p.bg, alpha: ALPHA_CTA, color: p.text, fontSize: 3, radius: 24, padX: 44, padY: 30, y: 120 }),
	},
	{
		id: "pett-emosi",
		group: "pett",
		label: "Teks emosi",
		hint: "Tanpa kotak, serif",
		content: "Rindu masakan mak...",
		build: (p) =>
			plain({ color: p.text, fontSize: 3, fontFamily: "Playfair Display", bold: false, italic: true, y: 300 }),
	},
	// ---------- DapoGo templates ----------
	{
		id: "dapogo-pill",
		group: "dapogo",
		label: "Pill siri",
		hint: "LAUK HARI INI #N",
		content: "LAUK HARI INI #1",
		build: (p) =>
			boxed({ bg: p.bg, alpha: ALPHA_LABEL, color: p.accent, fontSize: 2, radius: 100, padX: 30, padY: 14, y: -720 }),
	},
	{
		id: "dapogo-hook",
		group: "dapogo",
		label: "Hook DapoGo",
		hint: "Hook kemas, saiz sederhana",
		content: "Cuti sekolah,\ntak sempat masak?",
		build: (p) =>
			boxed({ bg: p.bg, alpha: ALPHA_LABEL, color: p.text, fontSize: 3.2, radius: 30, padX: 34, padY: 20, y: -560 }),
	},
	{
		id: "dapogo-watak",
		group: "dapogo",
		label: "Kad watak",
		hint: "Nama watak + peranan",
		content: "MAK LANG\nPakar lauk kampung",
		build: (p) =>
			boxed({ bg: p.bg, alpha: ALPHA_LABEL, color: p.text, fontSize: 2.4, radius: 24, padX: 28, padY: 18, y: 330 }),
	},
	{
		id: "dapogo-cta",
		group: "dapogo",
		label: "CTA kombo",
		hint: "Kad ending 50%",
		content: "Kombo Cuti Sekolah\nLINK KAT BIO",
		build: (p) =>
			boxed({ bg: p.bg, alpha: ALPHA_CTA, color: p.text, fontSize: 3, radius: 24, padX: 44, padY: 30, y: 120 }),
	},
];

export function getPalette(id: string): TextPalette {
	return TEXT_PALETTES.find((p) => p.id === id) ?? TEXT_PALETTES[0];
}
