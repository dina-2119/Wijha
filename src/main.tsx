import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createHashHistory, createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import "./styles.css";

// VITE_HISTORY=memory is for embedded previews that do not support URLs.
const history = import.meta.env["VITE_HISTORY"] === "memory" ? createMemoryHistory({ initialEntries: ["/"] }) : createHashHistory();
// Hash URLs (…/#/home) keep refresh and deep links working on GitHub Pages without a server.
const router = createRouter({ routeTree, history, scrollRestoration: true });
declare module "@tanstack/react-router" {
  interface Register { router: typeof router }
}
const root = document.getElementById("root");
if (root) createRoot(root).render(<StrictMode><RouterProvider router={router} /></StrictMode>);
