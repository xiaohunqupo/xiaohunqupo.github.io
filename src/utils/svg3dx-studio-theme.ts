/**
 * 把站点的明暗和 M3 主题色写进 TDesign 变量。
 * Studio 自己的开关会把 data-theme 写成 light/dark，这里改回代码块主题名，
 * 并让 theme-mode 跟着站点的 dark class 走。
 */
import {
	argbFromHex,
	argbFromRgb,
	Hct,
	TonalPalette,
} from "@material/material-color-utilities";
import { DARK_MODE, LIGHT_MODE } from "@/constants/constants.ts";
import { setTheme } from "@/utils/setting-utils";

const LIGHT_TONES = [98, 95, 90, 80, 70, 60, 40, 30, 20, 10];
const DARK_TONES = [20, 24, 30, 36, 42, 50, 60, 70, 80, 90];
/** TDesign 灰阶 1 最亮、14 最暗。库的暗色面板直接引用这组灰色，不跟着主题色走。 */
const GRAY_TONES = [98, 96, 94, 91, 84, 72, 60, 50, 42, 34, 28, 22, 16, 11];

/**
 * 布局面用站点已经分好明暗的表面，不用 M3 的 lowest。
 * 暗色里 lowest 是纯黑，会和卡片、页面底色脱开。
 */
const SURFACE_TOKENS: Record<string, string> = {
	"--td-bg-color-page": "var(--card-bg)",
	"--td-bg-color-container": "var(--float-panel-bg)",
	"--td-bg-color-container-hover":
		"color-mix(in srgb, var(--float-panel-bg) 86%, var(--on-surface))",
	"--td-bg-color-container-active":
		"color-mix(in srgb, var(--float-panel-bg) 74%, var(--on-surface))",
	"--td-bg-color-container-select": "var(--primary-container)",
	"--td-bg-color-secondarycontainer": "var(--surface-container)",
	"--td-bg-color-secondarycontainer-hover":
		"color-mix(in srgb, var(--surface-container) 86%, var(--on-surface))",
	"--td-bg-color-secondarycontainer-active":
		"color-mix(in srgb, var(--surface-container) 74%, var(--on-surface))",
	"--td-bg-color-component": "var(--surface-container-high)",
	"--td-bg-color-component-hover":
		"color-mix(in srgb, var(--surface-container-high) 86%, var(--on-surface))",
	"--td-bg-color-component-active":
		"color-mix(in srgb, var(--surface-container-high) 74%, var(--on-surface))",
	"--td-bg-color-component-disabled": "var(--surface-dim)",
	"--td-bg-color-secondarycomponent": "var(--surface-container-high)",
	"--td-bg-color-secondarycomponent-hover":
		"color-mix(in srgb, var(--surface-container-high) 88%, var(--on-surface))",
	"--td-bg-color-secondarycomponent-active":
		"color-mix(in srgb, var(--surface-container-high) 76%, var(--on-surface))",
	"--td-text-color-primary": "var(--on-surface)",
	"--td-text-color-secondary": "var(--on-surface-variant)",
	"--td-text-color-placeholder": "var(--on-surface-variant)",
	"--td-text-color-disabled":
		"color-mix(in srgb, var(--on-surface) 38%, transparent)",
	"--td-component-border": "var(--outline-variant)",
	"--td-component-stroke": "var(--outline-variant)",
	"--td-border-level-1-color": "var(--outline-variant)",
	"--td-border-level-2-color": "var(--outline)",
	"--td-brand-color": "var(--primary)",
	"--td-brand-color-hover": "var(--primary)",
	"--td-brand-color-active": "var(--primary)",
	"--td-brand-color-light": "var(--primary-container)",
	"--td-brand-color-focus": "var(--primary-container)",
	"--td-brand-color-light-hover": "var(--primary-container)",
	"--td-text-color-brand": "var(--primary)",
	"--td-text-color-link": "var(--primary)",
	"--td-text-color-anti": "var(--on-primary)",
	"--td-error-color": "var(--error)",
	"--td-mask-background": "color-mix(in srgb, var(--page-bg) 86%, transparent)",
	"--td-mask-active": "color-mix(in srgb, var(--page-bg) 46%, transparent)",
	"--td-mask-disabled": "color-mix(in srgb, var(--page-bg) 62%, transparent)",
	"--td-shadow-inset-top": "inset 0 0.5px 0 var(--outline-variant)",
	"--td-shadow-inset-right": "inset 0.5px 0 0 var(--outline-variant)",
	"--td-shadow-inset-bottom": "inset 0 -0.5px 0 var(--outline-variant)",
	"--td-shadow-inset-left": "inset -0.5px 0 0 var(--outline-variant)",
	"--td-scroll-track-color": "var(--card-bg)",
	"--td-scrollbar-color":
		"color-mix(in srgb, var(--on-surface-variant) 28%, transparent)",
	"--td-scrollbar-hover-color":
		"color-mix(in srgb, var(--on-surface-variant) 46%, transparent)",
};

function readArgb(value: string): number | null {
	const color = value.trim();
	if (color.startsWith("#")) return argbFromHex(color);
	const match = color.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/);
	if (!match) return null;
	return argbFromRgb(Number(match[1]), Number(match[2]), Number(match[3]));
}

function toneHex(palette: TonalPalette, tone: number): string {
	const argb = palette.tone(tone);
	return `#${[16, 8, 0]
		.map((shift) => ((argb >> shift) & 0xff).toString(16).padStart(2, "0"))
		.join("")}`;
}

export interface StudioThemeLabels {
	light: string;
	dark: string;
}

/** 把当前站点配色写到 documentElement 上的 TDesign 变量。 */
export function applySvg3dxStudioTheme(labels: StudioThemeLabels): void {
	const root = document.documentElement;
	const theme = root.getAttribute("data-theme");
	if (theme === "light" || theme === "dark") {
		setTheme(theme === "dark" ? DARK_MODE : LIGHT_MODE);
	}
	const isDark = root.classList.contains("dark");
	root.setAttribute("theme-mode", isDark ? "dark" : "light");
	root.style.colorScheme = isDark ? "dark" : "light";
	if (
		root.getAttribute("data-theme") === "light" ||
		root.getAttribute("data-theme") === "dark"
	) {
		root.setAttribute("data-theme", isDark ? labels.dark : labels.light);
	}

	for (const [token, value] of Object.entries(SURFACE_TOKENS)) {
		root.style.setProperty(token, value);
	}

	const style = getComputedStyle(root);
	writeNeutralScale(root, style.getPropertyValue("--mc-surface"));

	const primary = readArgb(style.getPropertyValue("--mc-primary"));
	if (primary == null) return;
	const seed = Hct.fromInt(primary);
	const palette = TonalPalette.fromHueAndChroma(
		seed.hue,
		Math.max(seed.chroma, 32),
	);
	const tones = isDark ? DARK_TONES : LIGHT_TONES;
	tones.forEach((tone, index) => {
		root.style.setProperty(
			`--td-brand-color-${index + 1}`,
			toneHex(palette, tone),
		);
	});
	// 库把第 7 阶当作品牌主色。暗色阶梯的第 7 阶比站点主色深，这里改回主色。
	root.style.setProperty("--td-brand-color-7", "var(--primary)");
}

/** 用表面色的色相铺一层灰阶，替换库里的中性灰。 */
function writeNeutralScale(root: HTMLElement, surfaceValue: string): void {
	const surface = readArgb(surfaceValue);
	if (surface == null) return;
	const seed = Hct.fromInt(surface);
	const palette = TonalPalette.fromHueAndChroma(
		seed.hue,
		Math.max(seed.chroma, 6),
	);
	GRAY_TONES.forEach((tone, index) => {
		root.style.setProperty(
			`--td-gray-color-${index + 1}`,
			toneHex(palette, tone),
		);
	});
}

/** 站点明暗或 Studio 自己的开关变化时，重新对齐配色。 */
export function bindSvg3dxStudioTheme(
	labels: StudioThemeLabels,
	onApplied?: () => void,
): () => void {
	const root = document.documentElement;
	let applying = false;
	const apply = () => {
		if (applying) return;
		applying = true;
		try {
			applySvg3dxStudioTheme(labels);
			onApplied?.();
		} finally {
			applying = false;
		}
	};
	apply();
	const observer = new MutationObserver(apply);
	observer.observe(root, {
		attributes: true,
		attributeFilter: ["class", "data-theme"],
	});
	return () => observer.disconnect();
}
