import Link from "../Link/Link.jsx";
import { useContext } from "react";
import { useNavigate } from "react-router";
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
  const navigate = useNavigate();

  function handleInfoClick(e) {
    e.preventDefault();
    e.stopPropagation();
    userInfoRef.current.classList.toggle(styles["active"]);
    userInfoRef.current.focus();
  }

  function handleUpdateProfile() {
    navigate("/profile-update");
  }

  function handleLogout() {
    auth.logout();
  }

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
          <Button onClick={handleUpdateProfile}>Update profile</Button>
          <Button onClick={handleLogout}>Logout</Button>
        </nav>
      ) : null}
    </nav>
  );
}

export default Nav;
