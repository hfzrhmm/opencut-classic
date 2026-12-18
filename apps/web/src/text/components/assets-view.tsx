import { useEffect, useState } from "react";
import { loadFonts } from "@/fonts/google-fonts";
import { DraggableItem } from "@/components/editor/panels/assets/draggable-item";
import { PanelView } from "@/components/editor/panels/assets/views/base-panel";
import { useEditor } from "@/editor/use-editor";
import { DEFAULTS } from "@/timeline/defaults";
import { buildTextElement } from "@/timeline/element-utils";
import type { MediaTime } from "@/wasm";
import type { ParamValues } from "@/params";
import {
	DEFAULT_PALETTE_ID,
	TEXT_PALETTES,
	TEXT_PRESETS,
	getPalette,
	type TextPalette,
	type TextPreset,
} from "@/text/presets";

const PALETTE_STORAGE_KEY = "pett:text-palette";

function readStoredPalette(): string {
	try {
		return localStorage.getItem(PALETTE_STORAGE_KEY) ?? DEFAULT_PALETTE_ID;
	} catch {
		return DEFAULT_PALETTE_ID;
	}
}

function PresetPreview({
	preset,
	palette,
}: {
	preset: TextPreset;
	palette: TextPalette;
}) {
	const params = preset.build(palette);
	const hasBox = params["background.enabled"] === true;
	const isPill = preset.id === "dapogo-pill";
	return (
		<div className="flex size-full items-center justify-center rounded bg-[linear-gradient(135deg,#6b7280,#9ca3af)] p-2">
			<span
				className="max-w-full truncate text-center text-[10px] leading-tight select-none"
				style={{
					color: String(params.color ?? "#fff"),
					fontFamily: String(params.fontFamily ?? "Poppins"),
					fontWeight: params.fontWeight === "bold" ? 700 : 400,
					fontStyle: params.fontStyle === "italic" ? "italic" : "normal",
					background: hasBox ? String(params["background.color"]) : "transparent",
					borderRadius: isPill ? 999 : 4,
					padding: hasBox ? "3px 6px" : 0,
					whiteSpace: "pre-line",
				}}
			>
				{preset.content}
			</span>
		</div>
	);
}

export function TextView() {
	const editor = useEditor();
	const [paletteId, setPaletteId] = useState(DEFAULT_PALETTE_ID);

	useEffect(() => {
		setPaletteId(readStoredPalette());
		// make sure preset fonts are ready before they are dropped on the canvas
		void loadFonts({ families: ["Poppins", "Playfair Display"] });
	}, []);

	const palette = getPalette(paletteId);

	const changePalette = (id: string) => {
		setPaletteId(id);
		try {
			localStorage.setItem(PALETTE_STORAGE_KEY, id);
		} catch {
			// storage unavailable: keep in memory only
		}
	};

	const insertText = ({
		currentTime,
		content,
		params,
		name,
	}: {
		currentTime: MediaTime;
		content: string;
		params?: Partial<ParamValues>;
		name: string;
	}) => {
		const activeScene = editor.scenes.getActiveScene();
		if (!activeScene) return;

		const element = buildTextElement({
			raw: {
				...DEFAULTS.text.element,
				name,
				params: {
					...DEFAULTS.text.element.params,
					...(params ?? {}),
					content,
				},
			},
			startTime: currentTime,
		});

		editor.timeline.insertElement({
			element,
			placement: { mode: "auto" },
		});
	};

	const renderGroup = (group: TextPreset["group"], title: string) => (
		<div className="flex flex-col gap-2">
			<p className="text-muted-foreground text-xs font-medium">{title}</p>
			<div className="grid grid-cols-2 gap-2">
				{TEXT_PRESETS.filter((p) => p.group === group).map((preset) => {
					const params = preset.build(palette);
					return (
						<div key={preset.id} className="flex flex-col gap-1">
							<DraggableItem
								name={preset.label}
								preview={<PresetPreview preset={preset} palette={palette} />}
								dragData={{
									id: `preset-${preset.id}`,
									type: "text",
									name: preset.label,
									content: preset.content,
									params,
								}}
								aspectRatio={16 / 9}
								onAddToTimeline={({ currentTime }) =>
									insertText({
										currentTime,
										content: preset.content,
										params,
										name: preset.label,
									})
								}
								shouldShowLabel={false}
							/>
							<div className="px-0.5">
								<p className="text-xs font-medium leading-tight">{preset.label}</p>
								<p className="text-muted-foreground text-[10px] leading-tight">
									{preset.hint}
								</p>
							</div>
						</div>
					);
				})}
			</div>
		</div>
	);

	return (
		<PanelView title="Text">
			<div className="flex flex-col gap-4">
				<label className="flex flex-col gap-1">
					<span className="text-muted-foreground text-xs font-medium">
						Palet warna (tukar setiap video)
					</span>
					<select
						className="bg-background border-input h-8 rounded-md border px-2 text-xs"
						value={paletteId}
						onChange={(e) => changePalette(e.target.value)}
					>
						{TEXT_PALETTES.map((p) => (
							<option key={p.id} value={p.id}>
								{p.name}
							</option>
						))}
					</select>
					<div className="flex gap-1 pt-1">
						{[palette.bg, palette.accent, palette.text].map((c) => (
							<span
								key={c}
								className="size-4 rounded border"
								style={{ background: c }}
							/>
						))}
					</div>
				</label>

				{renderGroup("pett", "Preset Pett")}
				{renderGroup("dapogo", "Template DapoGo")}

				<div className="flex flex-col gap-2">
					<p className="text-muted-foreground text-xs font-medium">Asal</p>
					<div className="grid grid-cols-2 gap-2">
						<DraggableItem
							name="Default text"
							preview={
								<div className="bg-accent flex size-full items-center justify-center rounded">
									<span className="text-xs select-none">Default text</span>
								</div>
							}
							dragData={{
								id: "temp-text-id",
								type: DEFAULTS.text.element.type,
								name: DEFAULTS.text.element.name,
								content: "Default text",
							}}
							aspectRatio={16 / 9}
							onAddToTimeline={({ currentTime }) =>
								insertText({
									currentTime,
									content: "Default text",
									name: DEFAULTS.text.element.name,
								})
							}
							shouldShowLabel={false}
						/>
					</div>
				</div>
			</div>
		</PanelView>
	);
}
