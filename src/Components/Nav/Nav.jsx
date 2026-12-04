import Link from "../Link/Link.jsx";
import { useContext } from "react";
import ThemeContext from "../../Contexts/ThemeContext.jsx";
import useAuth from "../../Hooks/useAuth.jsx";
import { useRef } from "react";
import Button from "../Button/Button.jsx";
import UserIcon from "../UserIcon/UserIcon.jsx";
import styles from "./Nav.module.css";
import ConnectionContext from "../../Contexts/ConnectionContext.jsx";
function Nav() {
  const { theme, changeTheme } = useContext(ThemeContext);
  const auth = useAuth();
  const userInfoRef = useRef(null);
  const { connected } = useContext(ConnectionContext);

  function handleInfoClick(e) {
    e.preventDefault();
    e.stopPropagation();
    userInfoRef.current.classList.toggle(styles["active"]);
    userInfoRef.current.focus();
  }

  function handleLogout() {
    auth.logout();
  }

  console.log(connected);

  return (
    <nav className={`${styles["nav"]}`}>
      <h1 className={styles["main-title"]}>
        <Link to={"/chats"}>Messaging App</Link>
      </h1>

      <ul className={styles["actions"]}>
        <Link to={"#"}>
          <span
            onClick={changeTheme}
            className={`material-symbols-outlined clickable icon ${styles["theme-link"]} ${styles[theme]}`}
          >
            {theme == "light" ? "dark_mode" : "light_mode"}
          </span>
        </Link>

        {auth.user ? (
          <Link onClick={handleInfoClick}>
            <UserIcon
              profilePicUrl={auth.user.profilePicUrl}
              name={auth.user.name}
              lastName={auth.user.lastName}
              connected={connected}
            />
            {auth.user.username}
          </Link>
        ) : (
          <Link to={"log-in"}>Log in</Link>
        )}
      </ul>
      {auth.user ? (
        <nav className={styles["user-info"]} ref={userInfoRef}>
          <Button onClick={handleLogout}>Logout</Button>
        </nav>
      ) : null}
    </nav>
  );
}

export default Nav;
