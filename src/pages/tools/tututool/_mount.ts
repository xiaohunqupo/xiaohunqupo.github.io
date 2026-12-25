/**
 * 在顶栏下面挂上 tututool。
 * 嵌入模式把主题收在岛根上；OCR 和 PDF 字体从站点自己的资源目录读取。
 */
import { createPinia } from "pinia";
import TDesign, {
	ConfigProvider,
	type GlobalConfigProvider,
} from "tdesign-vue-next";
import enUS from "tdesign-vue-next/es/locale/en_US";
import zhCN from "tdesign-vue-next/es/locale/zh_CN";
import { useLocaleStore, WorkspacePage } from "tututool";
import { createApp, defineComponent, h, nextTick, ref } from "vue";
import { bindSvg3dxStudioTheme } from "@/utils/svg3dx-studio-theme";
import "tdesign-vue-next/es/style/index.css";
import "tututool/style.css";

const BRAND_TOKENS = [
	"--td-brand-color",
	"--td-brand-color-hover",
	"--td-brand-color-active",
	"--td-brand-color-7",
] as const;

/** 库把品牌色写在 `.tt-page` 上，行内变量才能盖过它自己的样式表。 */
function paintTututoolBrand(root: HTMLElement): void {
	const page = root.querySelector<HTMLElement>(".tt-page");
	if (!page) return;
	for (const token of BRAND_TOKENS) {
		page.style.setProperty(token, "var(--primary)");
	}
}

/** 嵌入模式不渲染库自己的品牌。预览、编辑、排版 chrome 切换后都要补回左侧。 */
function ensureTututoolChromeBrand(root: HTMLElement): void {
	const logo = root.dataset.brandLogo;
	const name = root.dataset.brandName;
	if (!logo || !name) return;

	for (const left of root.querySelectorAll<HTMLElement>(
		"header.chrome .left",
	)) {
		if (left.querySelector(":scope > .brand")) continue;

		const brand = document.createElement("div");
		brand.className = "brand";
		brand.title = name;

		const mark = document.createElement("img");
		mark.className = "mark";
		mark.src = logo;
		mark.alt = "";
		mark.draggable = false;
		mark.width = 28;
		mark.height = 28;

		const label = document.createElement("span");
		label.className = "name";
		label.textContent = name;

		brand.append(mark, label);

		const divider = document.createElement("span");
		divider.className = "tt-divider";
		divider.setAttribute("aria-hidden", "true");

		left.prepend(divider);
		left.prepend(brand);
	}
}

function sitePrefersZh(): boolean {
	return document.documentElement.lang.toLowerCase().startsWith("zh");
}

function siteTheme(): "light" | "dark" {
	return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function mountTututool(root: HTMLElement): void {
	const assetBase = root.dataset.assetBase || "/assets/tututool/";
	const siteLang = document.documentElement.lang;
	const theme = ref<"light" | "dark">(siteTheme());

	bindSvg3dxStudioTheme({ light: "github-light", dark: "github-dark" }, () => {
		theme.value = siteTheme();
		paintTututoolBrand(root);
		ensureTututoolChromeBrand(root);
	});

	const TututoolRoot = defineComponent({
		name: "TututoolRoot",
		setup() {
			const globalConfig = (sitePrefersZh()
				? zhCN
				: enUS) as unknown as GlobalConfigProvider;
			return () =>
				h(ConfigProvider, { globalConfig }, () =>
					h(WorkspacePage, {
						embedded: true,
						theme: theme.value,
						assetBase,
					}),
				);
		},
	});

	const app = createApp(TututoolRoot);
	app.use(createPinia());
	app.use(TDesign);
	app.mount(root);
	void nextTick().then(() => {
		paintTututoolBrand(root);
		ensureTututoolChromeBrand(root);
	});

	const brandWatch = new MutationObserver(() =>
		ensureTututoolChromeBrand(root),
	);
	brandWatch.observe(root, { childList: true, subtree: true });

	useLocaleStore().setLocale(sitePrefersZh() ? "zh" : "en");
	document.documentElement.lang = siteLang;
	const restoreLang = new MutationObserver(() => {
		if (document.documentElement.lang !== siteLang) {
			document.documentElement.lang = siteLang;
		}
	});
	restoreLang.observe(document.documentElement, {
		attributes: true,
		attributeFilter: ["lang"],
	});
}
