function e(e, t, n) {
	let r = e / n, i = t / n, a;
	a = r >= 52.5 ? "expanded" : r >= 37.5 ? "medium" : "compact";
	let o = i >= 30 ? "regular" : "compact";
	return {
		widthClass: a,
		heightClass: o,
		twoPaneCapable: a === "expanded" && o !== "compact"
	};
}
function t(e, t) {
	switch (e) {
		case "compact": return "bottom-bar";
		case "medium": return "drawer";
		case "expanded": return t === "compact" ? "drawer" : "inline-row";
	}
}
//#endregion
//#region src/core/resolvePage.ts
function n(e, n) {
	let r = t(n.widthClass, n.heightClass), { twoPaneIntent: i } = e, a = i !== void 0 && n.twoPaneCapable ? "two-pane" : "single-pane", o = i !== void 0 && !n.twoPaneCapable ? i.secondary : null, s = [...e.regions].sort((e, t) => e.priority - t.priority).map((e, t) => ({
		role: e.role,
		visible: e.role !== o,
		order: t
	}));
	return {
		page: e.page,
		arrangement: a,
		navPattern: r,
		regions: s
	};
}
//#endregion
//#region src/core/bucketToken.ts
function r(e, t, n) {
	let r = e / t;
	for (let e of n) if (r >= e.minEm) return e.token;
	let i = n[n.length - 1];
	if (!i) throw Error("bucketToken: bands must be non-empty");
	return i.token;
}
//#endregion
export { t as i, n, e as r, r as t };
