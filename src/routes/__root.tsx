import { createRootRoute, Outlet } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

// Only loaded in development, so the devtools stay out of the public build
const Devtools = import.meta.env.DEV
	? lazy(() => import("../components/Devtools"))
	: null;

export const Route = createRootRoute({
	component: () => (
		<>
			<Outlet />
			{Devtools && (
				<Suspense fallback={null}>
					<Devtools />
				</Suspense>
			)}
		</>
	),
});
