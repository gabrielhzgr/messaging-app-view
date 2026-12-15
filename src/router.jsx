import { createBrowserRouter } from "react-router";
import App from "./App/App.jsx";
import Login from "./Routes/Login/Login.jsx";
import Signup from "./Routes/Signup/Signup.jsx";
import Chats from "./Routes/Chats/Chats.jsx";
import Chat from "./Routes/Chat/Chat.jsx";
import { DefaultChat } from "./Routes/Chat/Chat.jsx";
import ProfileUpdate from "./Routes/ProfileUpdate/ProfileUpdate.jsx";
import ErrorPage from "./Routes/ErrorPage/ErrorPage.jsx";
import Fallback from "./Components/Fallback/Fallback.jsx";
const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: ":chatType",
        element: (
          <Fallback>
            <Chats />
          </Fallback>
        ),

        children: [
          { index: true, element: <DefaultChat /> },
          { path: ":chatId", element: <Chat /> },
        ],
      },

      { path: "log-in", element: <Login /> },
      { path: "sign-up", element: <Signup /> },
      { path: "profile-update", element: <ProfileUpdate /> },
    ],
  },
]);

export default router;
