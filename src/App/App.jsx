import Nav from "../Components/Nav/Nav.jsx";
import { useContext, useEffect } from "react";
import ThemeContext from "../Contexts/ThemeContext.jsx";
import AuthContext from "../Contexts/AuthContext.jsx";
import { Outlet, useNavigate, useLocation } from "react-router";
import Footer from "../Components/Footer/Footer.jsx";
import { ViewTransition } from "react";

import styles from "./App.module.css";

function App() {
  const { theme } = useContext(ThemeContext);
  const auth = useContext(AuthContext);
  console.log(auth);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (location.pathname == "/") {
      navigate("/chats");
    }
  }, []);

  return (
    <div className={`${styles["app"]} ${styles[theme]}`}>
      <Nav></Nav>
      <ViewTransition>
        <main>
          <Outlet></Outlet>
        </main>
      </ViewTransition>
      <Footer></Footer>
    </div>
  );
}

export default App;
