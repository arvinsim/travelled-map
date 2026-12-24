import type { FeatureCollection, Point } from "geojson";
import countryCodes from "@/data/countries.json";
import travelData from "@/data/my_travel.json";

export interface Place {
	name: string;
	country: string;
	lat: number;
	lng: number;
	/** When you were there, as "YYYY" or "YYYY-MM". */
	visited?: string[];
	notes?: string;
}

export const places: Place[] = travelData;

/** Country name (as written in my_travel.json) to ISO 3166-1 numeric code. */
export const isoCodes: Record<string, string | undefined> = countryCodes;

export const visitedCountries = [...new Set(places.map((p) => p.country))];

export const visitedCountryCodes = new Set(
	visitedCountries.map((country) => isoCodes[country]),
);

/** `index` points back into `places`, so a clicked dot can find its place. */
export const placesGeoJson: FeatureCollection<
	Point,
	{ index: number; name: string }
> = {
	type: "FeatureCollection",
	features: places.map(({ name, lat, lng }, index) => ({
		type: "Feature",
		geometry: { type: "Point", coordinates: [lng, lat] },
		properties: { index, name },
	})),
};

/** [west, south, east, north] around every place. */
export const placesBounds: [number, number, number, number] = [
	Math.min(...places.map((p) => p.lng)),
	Math.min(...places.map((p) => p.lat)),
	Math.max(...places.map((p) => p.lng)),
	Math.max(...places.map((p) => p.lat)),
];

function median(values: number[]): number {
	return [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
}

/** The middle of the places, unaffected by a few far-away trips. */
export const placesCenter = {
	longitude: median(places.map((p) => p.lng)),
	latitude: median(places.map((p) => p.lat)),
};

/** "2024-05" becomes "May 2024"; "2024" stays as it is. */
export function formatVisit(visit: string): string {
	const [year, month] = visit.split("-");
	if (!month) return year;
	return new Date(Date.UTC(Number(year), Number(month) - 1)).toLocaleDateString(
		"en",
		{ month: "long", year: "numeric", timeZone: "UTC" },
	);
}
