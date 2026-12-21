import styles from "./ProfileBar.module.css";
import UserIcon from "../UserIcon/UserIcon";
function ProfileBar({ user, onClick, connected = false }) {
  let { id, name, lastName, username, profilePicUrl } = user;

  return (
    <section className={styles["profile-bar"]} onClick={onClick}>
      <UserIcon
        id={id}
        name={name}
        lastName={lastName}
        connected={connected}
        profilePicUrl={profilePicUrl}
      />
      <span>{`${name} ${lastName ?? ""} (${username})`} </span>
    </section>
  );
}

export default ProfileBar;
