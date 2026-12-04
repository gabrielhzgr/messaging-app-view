import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";

import "./index.css";

import router from "./router.jsx";
import ThemeProvider from "./Providers/ThemeProvider.jsx";
import AuthProvider from "./Providers/AuthProvider.jsx";
import ConnectionProvider from "./Providers/ConnectionProvider.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <ThemeProvider>
        <ConnectionProvider>
          <RouterProvider router={router}></RouterProvider>
        </ConnectionProvider>
      </ThemeProvider>
    </AuthProvider>
  </StrictMode>,
);
