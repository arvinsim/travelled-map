import type { Feature } from "geojson";

const FRANCE = "250";

/**
 * The outline data counts places like French Guiana and Réunion as part of
 * France. This keeps only the European part, including Corsica.
 */
export function withoutOverseasFrance(country: Feature): Feature {
	const { geometry } = country;
	if (country.id !== FRANCE || geometry.type !== "MultiPolygon") return country;

	return {
		...country,
		geometry: {
			...geometry,
			// All of European France is north of 40°N, and nothing overseas is
			coordinates: geometry.coordinates.filter(([ring]) => ring[0][1] > 40),
		},
	};
}
