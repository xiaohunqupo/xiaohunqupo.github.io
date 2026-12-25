/**
 * 项目页数据源（纯内容）。
 * 页面展示与筛选规则由 src/config/projectsConfig.ts 控制。
 */
import type { ProjectItem } from "@/types/projectsConfig";

export const projectsData: ProjectItem[] = [
	{
		key: "svg3dx",
		title: "svg3dx",
		summary: "开放的参数化三维格式，在 SVG 上加一层三维配方。",
		category: "format",
		phase: "building",
		technologies: ["svg3dx"],
		icon: "material-symbols:view-in-ar-outline-rounded",
		cover: "/assets/projects/svg3dx.png",
		featured: true,
		website: "https://dannyxu.net/svg3dx-studio/",
		repository: "https://github.com/xiaohunqupo/svg3dx",
		year: "2026",
	},
	{
		key: "tututool",
		title: "tututool",
		summary: "纯前端的图片预览、编辑与格式转换。",
		category: "tool",
		phase: "building",
		technologies: ["vue", "image"],
		icon: "material-symbols:image-outline-rounded",
		cover: "/assets/projects/tututool.png",
		featured: true,
		website: "https://xiaohunqupo.github.io/tututool/",
		repository: "https://github.com/xiaohunqupo/tututool",
		year: "2026",
	},
	{
		key: "ttc2sfnt",
		title: "ttc2sfnt",
		summary: "把 TrueType Collection 拆成独立字体。C++11，无第三方依赖。",
		category: "tool",
		phase: "shipped",
		technologies: ["ttc", "c++"],
		icon: "material-symbols:font-download-outline-rounded",
		cover: "/assets/projects/ttc2sfnt.png",
		repository: "https://github.com/xiaohunqupo/ttc2sfnt",
		year: "2024",
	},
];

/** 获取所有项目数据列表 */
export function getProjectsList(): ProjectItem[] {
	return projectsData;
}
