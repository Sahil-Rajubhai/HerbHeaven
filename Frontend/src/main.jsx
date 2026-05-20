import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import "./index.css";
import ExplorePlants from "./ExplorePlants/ExplorePlants.jsx";
import LandingModel from "./Landing/LandingModel.jsx";
import ModelViewer from "./Landing/ModelViewer.jsx";
import PlantDetails from "./ExplorePlants/PlantDetails.jsx";
import ComingSoon from "./ComingSoon.jsx";
import PlantIdentifier from "./PlantIdentification/PlantIdentifier.jsx";
import SageChat from "./Sage/SageChat.jsx";
import Login from "./Auth/Login.jsx";
import Signup from "./Auth/Signup.jsx";
import Profile from "./Profile/Profile.jsx";
import NotesBookmarks from "./Notes/NotesBookmarks.jsx";
import AdminDashboard from "./Admin/AdminDashboard.jsx";
import { ChatProvider } from "./contexts/ChatContext.jsx";
import { LanguageProvider } from "./contexts/LanguageContext.jsx";
import { AuthProvider } from "./contexts/AuthContext.jsx";

const router = createBrowserRouter([
  {
    path: "",
    element: <App />,
    children: [
      {
        path: "",
        element: <LandingModel />,
      },
      {
        path: "explore-plants",
        children: [
          {
            path: "",
            loader: async () => {
              try {
                const response = await fetch("/plant.json");
                if (!response.ok)
                  throw Error("Unable to load local plant.json");
                const data = await response.json();
                // Expecting shape: { plants: [...] }
                const plants = Array.isArray(data?.plants) ? data.plants : [];
                // Show all plants
                return plants;
              } catch (err) {
                console.error(err.message);
                return [];
              }
            },
            element: <ExplorePlants />,
          },
          {
            path: ":plantsID",
            loader: async ({ params }) => {
              try {
                const response = await fetch("/plant.json");
                if (!response.ok)
                  throw Error("Unable to load local plant.json");
                const data = await response.json();
                const plants = Array.isArray(data?.plants) ? data.plants : [];
                const match = plants.find(
                  (p) => String(p.plant_id) === String(params.plantsID)
                );
                if (!match) throw Error("Plant not found");
                return match;
              } catch (err) {
                console.error(err.message);
                return {};
              }
            },
            element: <PlantDetails />,
            // errorElement: "Something Went Wrong"
          },
        ],
      },
      // {
      //   path: "/virtual-farm",
      //   element: <ComingSoon />
      // },
      {
        path: "/identify",
        element: <PlantIdentifier />,
      },
      {
        path: "/sage",
        element: <SageChat />,
      },
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/signup",
        element: <Signup />,
      },
      {
        path: "/profile",
        element: <Profile />,
      },
      {
        path: "/my-learning",
        element: <NotesBookmarks />,
      },
      {
        path: "/admin",
        element: <AdminDashboard />,
      },
    ],
  },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <LanguageProvider>
      <AuthProvider>
        <ChatProvider>
          <RouterProvider router={router} />
        </ChatProvider>
      </AuthProvider>
    </LanguageProvider>
  </StrictMode>
);
