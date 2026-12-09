import styles from "./UserIcon.module.css";
function UserIcon({ name, lastName, profilePicUrl, connected }) {
  let icon;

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
        title={connected ? "online" : "offline"}
        className={`${styles["status-dot"]} ${connected ? styles["connected"] : styles["offline"]}`}
      ></div>
    </div>
  );
}
export default UserIcon;
