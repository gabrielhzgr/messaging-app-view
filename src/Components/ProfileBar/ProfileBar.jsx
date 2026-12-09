import styles from "./ProfileBar.module.css";
import UserIcon from "../UserIcon/UserIcon";
function ProfileBar({ user, connected, onClick }) {
  let { name, lastname, username } = user;

  return (
    <section className={styles["profile-bar"]} onClick={onClick}>
      <UserIcon
        profilePicUrl={user.profilePicUrl}
        name={user.name}
        lastName={user.lastName}
        connected={connected}
      />
      <span>{`${name} ${lastname ?? ""} (${username})`} </span>
    </section>
  );
}

export default ProfileBar;
