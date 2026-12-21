import { useContext, useEffect, useState } from "react";
import ChatContext from "../../Contexts/ChatContext.jsx";
import styles from "./UserIcon.module.css";
function UserIcon({ id, name, lastName, profilePicUrl, connected = false }) {
  const [online, setOnline] = useState(false);

  let icon;

  console.log(id);

  const chats = useContext(ChatContext);

  useEffect(() => {
    function online() {
      setOnline(connected);
    }

    online();
  }, [connected]);

  useEffect(() => {
    function userIsOnline() {
      setOnline(true);
    }

    function userIsOffline() {
      setOnline(false);
    }
    if (chats && id) {
      let { socket } = chats;
      socket.emit("askUserOnline", id);

      socket.on(`online_${id}`, userIsOnline);

      socket.on(`offline_${id}`, userIsOffline);
    }

    return () => {
      if (chats && id) {
        let { socket } = chats;
        socket.off(`online_${id}`, userIsOnline);

        socket.off(`offline_${id}`, userIsOffline);
      }
    };
  }, []);

  if (profilePicUrl) {
    icon = <img src={profilePicUrl} className={styles["user-icon"]} />;
  } else {
    icon = (
      <span
        className={styles["user-icon"]}
      >{`${name.slice(0, 1).toUpperCase()}${lastName ? lastName.slice(0, 1).toUpperCase() : ""}`}</span>
    );
  }
  return (
    <div className={styles["user-icon-wrap"]}>
      {icon}
      <div
        title={online ? "online" : "offline"}
        className={`${styles["status-dot"]} ${online ? styles["connected"] : styles["offline"]}`}
      ></div>
    </div>
  );
}
export default UserIcon;
