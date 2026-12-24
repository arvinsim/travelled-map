import type { FeatureCollection } from "geojson";
import { useEffect, useState } from "react";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import atlasUrl from "world-atlas/countries-50m.json?url";
import { visitedCountryCodes } from "./places";
import { withoutOverseasFrance } from "./withoutOverseasFrance";

/** Loads country outlines after the map, so they don't slow down first paint. */
export function useVisitedCountryShapes(): FeatureCollection | null {
	const [shapes, setShapes] = useState<FeatureCollection | null>(null);

	useEffect(() => {
		const controller = new AbortController();

		async function load() {
			const response = await fetch(atlasUrl, { signal: controller.signal });
			if (!response.ok) throw new Error(`HTTP ${response.status}`);
			const atlas: Topology<{ countries: GeometryCollection }> =
				await response.json();
			const { features } = feature(atlas, atlas.objects.countries);
			setShapes({
				type: "FeatureCollection",
				features: features
					.filter((f) => visitedCountryCodes.has(String(f.id)))
					.map(withoutOverseasFrance),
			});
		}

		load().catch((error) => {
			if (!controller.signal.aborted) {
				console.error("Could not load country shapes", error);
			}
		});
		return () => controller.abort();
	}, []);

	return shapes;
}
