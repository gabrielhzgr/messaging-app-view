import styles from "./ProfileBar.module.css";
import UserIcon from "../UserIcon/UserIcon";
function ProfileBar({ user, online }) {
  return (
    <section className={styles["profile-bar"]}>
      <UserIcon
        profilePicUrl={user.profilePicUrl}
        name={user.name}
        lastName={user.lastName}
        online={online}
      />
      <span>{user.username}</span>
    </section>
  );
}

export default ProfileBar;
