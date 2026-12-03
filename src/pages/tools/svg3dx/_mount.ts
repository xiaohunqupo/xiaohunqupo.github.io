/**
 * 在顶栏下面挂上 svg3dx-studio。
 * 用 hash 路由，静态托管刷新编辑页时仍落在这一页。
 * 内置助手需要单独的 Copilot 服务，这里关掉。
 */
import { createPinia } from "pinia";
import { BrowsePage, EditPage, installStudio } from "svg3dx-studio";
import TDesign, {
	ConfigProvider,
	type GlobalConfigProvider,
} from "tdesign-vue-next";
import enUS from "tdesign-vue-next/es/locale/en_US";
import zhCN from "tdesign-vue-next/es/locale/zh_CN";
import { type App, createApp, defineComponent, h, nextTick } from "vue";
import {
	createRouter,
	createWebHashHistory,
	type RouteLocationNormalizedLoadedGeneric,
	RouterView,
} from "vue-router";
import { bindSvg3dxStudioTheme } from "@/utils/svg3dx-studio-theme";
import "tdesign-vue-next/es/style/index.css";
import "svg3dx-studio/style.css";

function studioLocale() {
	const lang = document.documentElement.lang.toLowerCase();
	return lang.startsWith("zh") ? zhCN : enUS;
}

function editProps(route: RouteLocationNormalizedLoadedGeneric) {
	return {
		id: String(route.params.id ?? ""),
		showAiAssistant: false,
		showSettingsMenu: false,
	};
}

/** 库构建时把 /logo-nav.png 收成了空地址，这里补上官方仓库里的同一张图。 */
function fillStudioLogo(root: HTMLElement, logo: string): void {
	if (!logo) return;
	for (const img of root.querySelectorAll<HTMLImageElement>("img.logo")) {
		if (!img.getAttribute("src")) img.src = logo;
	}
}

interface StudioNode {
	component: StudioInstance | null;
	children?: StudioNode[] | string | null;
	dynamicChildren?: StudioNode[] | null;
}

interface StudioInstance {
	exposed: Record<string, unknown> | null;
	subTree: StudioNode | null;
}

interface StudioApp {
	_instance: StudioInstance | null;
}

/** 三维视口只在库自己的配色开关变化时重读底色，这里在站点主题变了之后补一次。 */
let lastViewportBackground = "";

function syncStudioViewport(app: StudioApp): void {
	const probe = document.createElement("span");
	probe.style.backgroundColor = "var(--td-bg-color-page)";
	document.body.appendChild(probe);
	const background = getComputedStyle(probe).backgroundColor;
	probe.remove();
	if (!background || background === "rgba(0, 0, 0, 0)") return;
	if (background === lastViewportBackground) return;
	lastViewportBackground = background;

	const seen = new Set<StudioInstance>();
	const visit = (node: StudioNode | null | undefined) => {
		if (!node || typeof node !== "object") return;
		const component = node.component;
		if (component && !seen.has(component)) {
			seen.add(component);
			const exposed = component.exposed;
			if (exposed) {
				for (const key of ["getViewer", "getInteract"]) {
					const getter = exposed[key];
					if (typeof getter !== "function") continue;
					const viewer = (
						getter as () => { setBackground?: (color: string) => void } | null
					)();
					viewer?.setBackground?.(background);
				}
			}
			visit(component.subTree);
		}
		if (Array.isArray(node.children)) {
			for (const child of node.children) visit(child);
		}
		if (Array.isArray(node.dynamicChildren)) {
			for (const child of node.dynamicChildren) visit(child);
		}
	};
	visit(app._instance?.subTree);
}

export function mountSvg3dxStudio(root: HTMLElement): void {
	const base = root.dataset.studioBase || "/tools/svg3dx/";
	const logo = root.dataset.studioLogo || "";
	let app: App | null = null;
	const sync = () => {
		if (app) syncStudioViewport(app as unknown as StudioApp);
	};
	bindSvg3dxStudioTheme({ light: "github-light", dark: "github-dark" }, sync);

	const router = createRouter({
		history: createWebHashHistory(base),
		routes: [
			{
				path: "/",
				name: "browse",
				component: BrowsePage,
				props: { showAiAssistant: false, showSettingsMenu: false },
			},
			{
				path: "/edit/:id",
				name: "edit",
				component: EditPage,
				props: editProps,
			},
		],
	});

	const StudioRoot = defineComponent({
		name: "Svg3dxStudioRoot",
		setup() {
			const globalConfig = studioLocale() as unknown as GlobalConfigProvider;
			return () => h(ConfigProvider, { globalConfig }, () => h(RouterView));
		},
	});

	const appInstance = createApp(StudioRoot);
	appInstance.use(createPinia());
	appInstance.use(router);
	installStudio(appInstance, {
		showAiAssistant: false,
		navigation: {
			goBrowse: () => {
				void router.push({ name: "browse" });
			},
			goEdit: (id) => {
				void router.push({ name: "edit", params: { id } });
			},
		},
	});
	appInstance.use(TDesign);
	app = appInstance;
	app.mount(root);
	void nextTick().then(() => {
		fillStudioLogo(root, logo);
		sync();
	});
	router.afterEach(() => {
		void nextTick().then(() => fillStudioLogo(root, logo));
	});
}
