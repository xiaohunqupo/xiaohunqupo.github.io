/**
 * Publish tututool's OCR / PDF runtime files at `/assets/tututool/`.
 *
 * The npm package keeps `fonts/`, `tessdata/`, and `tesseract/` next to the
 * library build. Those trees are tens of megabytes, so they stay out of Git.
 * Dev serves them from the installed package; a production build copies them
 * into the static output. A project that does not depend on tututool skips both.
 */

import { createReadStream, existsSync, statSync } from "node:fs";
import { cp } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, extname, join, normalize, sep } from "node:path";
import type { Connect, Plugin } from "vite";
import type { ResolvedShironesPaths } from "../types.ts";

const ASSET_DIRS = ["fonts", "tessdata", "tesseract"] as const;
const PUBLIC_PREFIX = "/assets/tututool/";

const MIME: Record<string, string> = {
	".js": "text/javascript; charset=utf-8",
	".mjs": "text/javascript; charset=utf-8",
	".wasm": "application/wasm",
	".json": "application/json; charset=utf-8",
	".ttf": "font/ttf",
	".otf": "font/otf",
	".woff": "font/woff",
	".woff2": "font/woff2",
};

function resolveTututoolDistLib(projectRoot: string): string | null {
	try {
		const require = createRequire(join(projectRoot, "package.json"));
		const packageJsonPath = require.resolve("tututool/package.json");
		return join(dirname(packageJsonPath), "dist-lib");
	} catch {
		return null;
	}
}

function stripBase(urlPath: string, base: string): string {
	const normalizedBase = base.endsWith("/") ? base : `${base}/`;
	if (
		normalizedBase !== "/" &&
		urlPath.startsWith(normalizedBase.slice(0, -1))
	) {
		return urlPath.slice(normalizedBase.length - 1) || "/";
	}
	return urlPath;
}

function resolveAssetFile(
	distLib: string,
	relativePath: string,
): string | null {
	const cleaned = relativePath.replace(/^\/+/, "");
	const top = cleaned.split("/")[0] ?? "";
	if (!ASSET_DIRS.includes(top as (typeof ASSET_DIRS)[number])) return null;
	const resolved = normalize(join(distLib, cleaned));
	const root = normalize(distLib + sep);
	if (resolved !== normalize(distLib) && !resolved.startsWith(root))
		return null;
	if (!existsSync(resolved) || !statSync(resolved).isFile()) return null;
	return resolved;
}

export async function copyTututoolAssets(
	projectRoot: string,
	targetRoot: string,
): Promise<boolean> {
	const distLib = resolveTututoolDistLib(projectRoot);
	if (!distLib) return false;
	for (const dir of ASSET_DIRS) {
		const from = join(distLib, dir);
		if (!existsSync(from)) continue;
		await cp(from, join(targetRoot, dir), { recursive: true });
	}
	return true;
}

function serveTututoolAssets(
	projectRoot: string,
	base: string,
): Connect.NextHandleFunction {
	return (req, res, next) => {
		const rawUrl = req.url ?? "";
		const pathname = decodeURIComponent(rawUrl.split("?")[0] ?? "");
		const stripped = stripBase(pathname, base);
		if (!stripped.startsWith(PUBLIC_PREFIX)) {
			next();
			return;
		}
		const distLib = resolveTututoolDistLib(projectRoot);
		if (!distLib) {
			next();
			return;
		}
		const file = resolveAssetFile(
			distLib,
			stripped.slice(PUBLIC_PREFIX.length),
		);
		if (!file) {
			next();
			return;
		}
		const type =
			MIME[extname(file).toLowerCase()] ?? "application/octet-stream";
		res.setHeader("Content-Type", type);
		res.setHeader("Cache-Control", "no-cache");
		createReadStream(file).pipe(res);
	};
}

export function shironesTututoolAssets(paths: ResolvedShironesPaths): Plugin {
	return {
		name: "shirones-tututool-assets",
		configureServer(server) {
			server.middlewares.use(
				serveTututoolAssets(paths.projectRoot, server.config.base),
			);
		},
	};
}
