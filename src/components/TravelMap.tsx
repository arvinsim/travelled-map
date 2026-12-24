import { useState } from "react";
import {
	Layer,
	type LayerProps,
	type MapLayerMouseEvent,
	Map as MapView,
	NavigationControl,
	Popup,
	Source,
} from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";

import {
	formatVisit,
	type Place,
	places,
	placesBounds,
	placesCenter,
	placesGeoJson,
} from "@/lib/places";
import { useVisitedCountryShapes } from "@/lib/useVisitedCountryShapes";

const ACCENT = "#EA4335";

// A phone screen is too narrow to fit the whole world, so start where most of
// the places are instead.
const initialViewState =
	window.innerWidth < 640
		? { ...placesCenter, zoom: 2.5 }
		: { bounds: placesBounds, fitBoundsOptions: { padding: 60 } };

const countryLayer: LayerProps = {
	id: "visited-countries",
	type: "fill",
	// Drawn under the base map's borders and labels
	beforeId: "boundary_3",
	paint: {
		"fill-color": ACCENT,
		// Fades out up close, where the simplified outlines stop matching the map
		"fill-opacity": ["interpolate", ["linear"], ["zoom"], 5, 0.25, 9, 0],
	},
};

const dotLayer: LayerProps = {
	id: "places",
	type: "circle",
	paint: {
		"circle-radius": ["interpolate", ["linear"], ["zoom"], 1, 3.5, 4, 6, 8, 10],
		"circle-color": ACCENT,
		"circle-stroke-color": "#FFFFFF",
		"circle-stroke-width": 1.5,
	},
};

const labelLayer: LayerProps = {
	id: "place-labels",
	type: "symbol",
	layout: {
		"text-field": ["get", "name"],
		// Must be a font that the base map's server has
		"text-font": ["Noto Sans Bold"],
		"text-size": 13,
		// Tries each side of the dot before hiding a label that doesn't fit
		"text-variable-anchor": ["top", "bottom", "left", "right"],
		"text-radial-offset": 0.8,
		"text-justify": "auto",
	},
	paint: {
		"text-color": "#1F2937",
		"text-halo-color": "#FFFFFF",
		"text-halo-width": 2,
	},
};

export default function TravelMap() {
	const countryShapes = useVisitedCountryShapes();
	const [selected, setSelected] = useState<Place | null>(null);
	const [isHovering, setIsHovering] = useState(false);

	function handleClick(event: MapLayerMouseEvent) {
		const index = event.features?.[0]?.properties.index;
		setSelected(index === undefined ? null : places[index]);
	}

	return (
		<MapView
			initialViewState={initialViewState}
			style={{ width: "100%", height: "100dvh" }}
			mapStyle="https://tiles.openfreemap.org/styles/positron"
			interactiveLayerIds={["places", "place-labels"]}
			cursor={isHovering ? "pointer" : undefined}
			onMouseEnter={() => setIsHovering(true)}
			onMouseLeave={() => setIsHovering(false)}
			onClick={handleClick}
		>
			<NavigationControl position="top-right" showCompass={false} />

			{countryShapes && (
				<Source type="geojson" data={countryShapes}>
					<Layer {...countryLayer} />
				</Source>
			)}

			<Source type="geojson" data={placesGeoJson}>
				<Layer {...dotLayer} />
				<Layer {...labelLayer} />
			</Source>

			{selected && (
				<Popup
					key={`${selected.name}, ${selected.country}`}
					longitude={selected.lng}
					latitude={selected.lat}
					offset={12}
					closeOnClick={false}
					onClose={() => setSelected(null)}
				>
					<div className="pr-4 text-sm text-gray-600">
						<h2 className="text-base font-semibold text-gray-900">
							{selected.name}
						</h2>
						<p>{selected.country}</p>
						{selected.visited && (
							<p className="mt-1">
								{selected.visited.map(formatVisit).join(", ")}
							</p>
						)}
						{selected.notes && <p className="mt-1">{selected.notes}</p>}
					</div>
				</Popup>
			)}
		</MapView>
	);
}
