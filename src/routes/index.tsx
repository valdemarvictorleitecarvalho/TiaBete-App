import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { routes } from "./config/routes-config";
import { PrivateRoute } from "./components/private-route";
import { RootLayout } from "./components/route-layout";

const router = createBrowserRouter([
  {
    element: <RootLayout />, 
    children: routes.map((route) => ({
      path: route.path,
      element: route.protected ? (
        <PrivateRoute>{route.element}</PrivateRoute>
      ) : (
        route.element
      ),
    })),
  },
]);

/** Every route sits under `RootLayout`, so the onboarding redirect also sees unprotected paths. */
export function Routes() {
  return <RouterProvider router={router} />;
}
