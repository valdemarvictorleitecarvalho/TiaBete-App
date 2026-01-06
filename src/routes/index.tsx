import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { routes } from "./config/routes-config";

const router = createBrowserRouter(
  routes.map((route) => ({
    path: route.path,
    element: route.element,
  }))
);

export function Routes() {
  return <RouterProvider router={router} />;
}