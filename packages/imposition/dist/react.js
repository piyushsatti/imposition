import { i as e, n as t, r as n, t as r } from "./bucketToken-BKzt1wp5.js";
import { useLayoutEffect as i, useRef as a, useState as o, useSyncExternalStore as s } from "react";
import { jsx as c, jsxs as l } from "react/jsx-runtime";
//#region src/react/layoutViewport.ts
function u() {
	return document.documentElement.clientWidth;
}
function d() {
	return document.documentElement.clientHeight;
}
//#endregion
//#region src/react/useSizeClasses.ts
function f() {
	return parseFloat(getComputedStyle(document.documentElement).fontSize);
}
var p = null;
function m() {
	let e = n(u(), d(), f());
	return p !== null && p.widthClass === e.widthClass && p.heightClass === e.heightClass && p.twoPaneCapable === e.twoPaneCapable || (p = e), p;
}
function h(e) {
	return window.addEventListener("resize", e), () => window.removeEventListener("resize", e);
}
var g = {
	widthClass: "compact",
	heightClass: "compact",
	twoPaneCapable: !1
};
function _() {
	return g;
}
function v() {
	return s(h, m, _);
}
//#endregion
//#region src/react/useContainerToken.ts
function y(e) {
	return parseFloat(getComputedStyle(e).fontSize);
}
function b(e, t) {
	let [n, s] = o(null), c = a(null);
	return c.current = n, i(() => {
		let n = e.current;
		if (!n) return;
		let i = (e) => {
			let i = r(e, y(n), t);
			i !== c.current && (c.current = i, s(i));
		};
		i(n.getBoundingClientRect().width);
		let a = null, o = null, l = () => {
			a = null, o !== null && (i(o), o = null);
		}, u = new ResizeObserver((e) => {
			let t = e[e.length - 1];
			if (!t) return;
			let r = t.borderBoxSize?.[0];
			o = r ? r.inlineSize : n.getBoundingClientRect().width, a === null && (a = requestAnimationFrame(l));
		});
		return u.observe(n, { box: "border-box" }), () => {
			u.disconnect(), a !== null && cancelAnimationFrame(a);
		};
	}, [e, t]), n;
}
//#endregion
//#region src/react/PageHost.tsx
function x({ declaration: e, regions: n }) {
	let r = v(), i = t(e, r);
	return /* @__PURE__ */ c("div", {
		"data-page-host": !0,
		"data-page": i.page,
		"data-page-arrangement": i.arrangement,
		"data-nav-pattern": i.navPattern,
		children: i.regions.filter((e) => e.visible).map((e) => {
			let t = n[e.role];
			return /* @__PURE__ */ c("div", {
				"data-page-region": e.role,
				"data-page-order": e.order,
				children: t ? t() : null
			}, e.role);
		})
	});
}
//#endregion
//#region src/react/ImpositionShell.tsx
var S = 5;
function C(e, t) {
	return e !== "bottom-bar" || t.length <= S ? t : t.slice(0, S);
}
function w({ pattern: e, destinations: t, currentId: n }) {
	return /* @__PURE__ */ c("nav", {
		"data-shell-nav": !0,
		"data-nav-pattern": e,
		"aria-label": "Primary",
		children: t.map((e) => /* @__PURE__ */ c("a", {
			"data-nav-item": !0,
			href: e.href,
			"aria-current": n === e.id ? "page" : void 0,
			children: e.label
		}, e.id))
	});
}
function T({ destinations: t, currentId: n, children: r }) {
	let { widthClass: i, heightClass: a, twoPaneCapable: o } = v(), s = e(i, a), u = C(s, t);
	return /* @__PURE__ */ l("div", {
		id: "app",
		"data-app-root": !0,
		"data-width-class": i,
		"data-height-class": a,
		"data-two-pane": o ? "true" : "false",
		"data-nav-pattern": s,
		children: [/* @__PURE__ */ c(w, {
			pattern: s,
			destinations: u,
			currentId: n
		}), /* @__PURE__ */ c("main", {
			"data-shell-main": !0,
			children: r
		})]
	});
}
//#endregion
export { T as ImpositionShell, x as PageHost, b as useContainerToken, v as useSizeClasses };
