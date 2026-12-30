import { useRef, useState } from "react";
import Button from "../../Components/Button/Button";
import styles from "../Signup/Signup.module.css";
import Error from "../../Components/Error/Error.jsx";
import api from "../../api/api.js";
import { useNavigate } from "react-router";

import useAuth from "../../Hooks/useAuth.jsx";
function ProfileUpdate() {
  const auth = useAuth();
  const formRef = useRef();
  const labelProfilePic = useRef();
  const [name, setName] = useState(auth.user.name ?? "");
  const [lastName, setLastName] = useState(auth.user.lastName ?? "");
  const [username, setUserName] = useState(auth.user.username ?? "");
  const [profilePic, setProfilePic] = useState(null);
  const [isPending, setPending] = useState(false);
  const [error, setError] = useState(false);

  console.log(auth.user);

  const navigate = useNavigate();

  async function handleSubmit(e) {
    try {
      e.preventDefault();
      setPending(true);

      const result = await api.user.updateUser(
        auth.user.id,
        username,
        name,
        lastName,
        profilePic,
      );
      setPending(false);
      if (result.error) {
        setError(result.error);
      } else if (result.user) {
        auth.setUser(result.user);
        navigate("/chats");
      }
    } catch (err) {
      setError(err);
    }
  }

  function handleChangeProfile(e) {
    if (labelProfilePic.current) {
      setProfilePic(e.target.files[0]);
    }
  }
  return (
    <section className={styles["signup"]}>
      {error ? <Error error={error} /> : null}
      <form
        ref={formRef}
        className={`${styles["form"]}`}
        onSubmit={handleSubmit}
      >
        <h2>Sign Up</h2>
        <h3>Select a profile picture</h3>
        <label
          htmlFor="profilePic"
          className={styles["profile-pic"]}
          ref={labelProfilePic}
        >
          {profilePic ? (
            <img src={URL.createObjectURL(profilePic)} alt="profile picture" />
          ) : auth.user.profilePicUrl ? (
            <img src={auth.user.profilePicUrl} alt="" />
          ) : (
            <span
              className={`material-symbols-outlined ${styles["default-profile"]}`}
            >
              person
            </span>
          )}

          <input
            type="file"
            name="profilePic"
            id="profilePic"
            title="Profile picture"
            onChange={handleChangeProfile}
            accept="image/*"
          />
        </label>
        <label htmlFor="name">
          Name
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={name}
            required
          />
        </label>
        <label htmlFor="lastName">
          Last Name
          <input
            id="lasName"
            value={lastName}
            type="text"
            placeholder={"last name"}
            onChange={(e) => setLastName(e.target.value)}
          />
        </label>
        <label htmlFor="username">
          Username
          <input
            id="username"
            type="text"
            value={username}
            placeholder={"username"}
            onChange={(e) => setUserName(e.target.value)}
            required
          />
        </label>

        {isPending ? (
          <Button className={"disabled"}>Submit</Button>
        ) : (
          <Button>Submit</Button>
        )}
      </form>
    </section>
  );
}

export default ProfileUpdate;
