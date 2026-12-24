import { places, visitedCountries } from "@/lib/places";

export default function StatsPanel() {
	return (
		<header className="pointer-events-none absolute top-3 left-3 rounded-lg bg-white/90 px-4 py-3 shadow-md">
			<h1 className="font-semibold text-gray-900">
				Places I have travelled to
			</h1>
			<p className="text-sm text-gray-600">
				{visitedCountries.length} countries, {places.length} places
			</p>
		</header>
	);
}
