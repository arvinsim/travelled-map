import { createFileRoute } from "@tanstack/react-router";
import StatsPanel from "@/components/StatsPanel";
import TravelMap from "@/components/TravelMap";

export const Route = createFileRoute("/")({
	component: App,
});

function App() {
	return (
		<main className="relative">
			<TravelMap />
			<StatsPanel />
		</main>
	);
}
