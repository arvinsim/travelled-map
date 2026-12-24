import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import { describe, expect, it } from "vitest";
import { formatVisit, isoCodes, places } from "./places";
import { withoutOverseasFrance } from "./withoutOverseasFrance";

const atlasPath = createRequire(import.meta.url).resolve(
	"world-atlas/countries-50m.json",
);
const atlas: Topology<{ countries: GeometryCollection }> = JSON.parse(
	readFileSync(atlasPath, "utf8"),
);
const shapes = feature(atlas, atlas.objects.countries).features;

/** Every [lng, lat] pair in a country's outline. */
function outline(country: string): [number, number][] {
	const shape = shapes.find((s) => s.id === isoCodes[country]);
	if (!shape || !("coordinates" in shape.geometry)) return [];
	const flat = shape.geometry.coordinates.flat(3 as number) as number[];
	return flat.flatMap((lng, i) =>
		i % 2 === 0 ? [[lng, flat[i + 1]] as [number, number]] : [],
	);
}

describe("my_travel.json", () => {
	it("has no duplicate places", () => {
		const keys = places.map((p) => `${p.name}, ${p.country}`);
		expect(keys.filter((key, i) => keys.indexOf(key) !== i)).toEqual([]);
	});

	it.each(places)("$name, $country is valid", (place) => {
		expect(
			isoCodes[place.country],
			`add "${place.country}" to src/data/countries.json`,
		).toBeDefined();

		const points = outline(place.country);
		expect(points.length, "country code not found on the map").toBeGreaterThan(
			0,
		);

		// Catches swapped or mistyped coordinates; the margin allows for coasts.
		const lngs = points.map(([lng]) => lng);
		const lats = points.map(([, lat]) => lat);
		expect(place.lng).toBeGreaterThan(Math.min(...lngs) - 1);
		expect(place.lng).toBeLessThan(Math.max(...lngs) + 1);
		expect(place.lat).toBeGreaterThan(Math.min(...lats) - 1);
		expect(place.lat).toBeLessThan(Math.max(...lats) + 1);

		for (const visit of place.visited ?? []) {
			expect(visit).toMatch(/^\d{4}(-(0[1-9]|1[0-2]))?$/);
		}
	});
});

describe("withoutOverseasFrance", () => {
	it("keeps only the European part of France", () => {
		const france = shapes.find((s) => s.id === isoCodes.France);
		if (!france) throw new Error("France is missing from the atlas");
		const { geometry } = withoutOverseasFrance(france);
		if (geometry.type !== "MultiPolygon") throw new Error("Unexpected shape");

		const points = geometry.coordinates.flat(2);
		expect(points.length).toBeGreaterThan(0);
		for (const [lng, lat] of points) {
			expect(lng).toBeGreaterThan(-6);
			expect(lng).toBeLessThan(10);
			expect(lat).toBeGreaterThan(41);
		}
	});

	it("leaves other countries alone", () => {
		const usa = shapes.find((s) => s.id === isoCodes.USA);
		if (!usa) throw new Error("USA is missing from the atlas");
		expect(withoutOverseasFrance(usa)).toBe(usa);
	});
});

describe("formatVisit", () => {
	it("formats months and leaves years alone", () => {
		expect(formatVisit("2024-05")).toBe("May 2024");
		expect(formatVisit("2024")).toBe("2024");
	});
});
