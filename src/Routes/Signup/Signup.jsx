import { useRef, useState } from "react";
import Button from "../../Components/Button/Button";
import styles from "./Signup.module.css";
import useAuth from "../../Hooks/useAuth.jsx";
import Error from "../../Components/Error/Error.jsx";

function Signup() {
  const auth = useAuth();
  const formRef = useRef();
  const labelProfilePic = useRef();
  const [name, setName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [profilePic, setProfilePic] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();
    auth.setPending(true);
    auth.signup(username, name, lastName, password, profilePic);
  }

  function handleChangeProfile(e) {
    if (labelProfilePic.current) {
      setProfilePic(e.target.files[0]);
    }
  }

  return (
    <section className={styles["signup"]}>
      {auth.error ? <Error error={auth.error} /> : null}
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
            placeholder="name"
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>
        <label htmlFor="name">
          Last Name
          <input
            id="lasName"
            type="text"
            placeholder="name"
            onChange={(e) => setLastName(e.target.value)}
          />
        </label>
        <label htmlFor="username">
          Username
          <input
            id="username"
            type="text"
            placeholder="username"
            onChange={(e) => setUserName(e.target.value)}
            required
          />
        </label>

        <label htmlFor="password">
          Password
          <input
            id="password"
            type="text"
            placeholder="password"
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {auth.isPending ? (
          <Button className={"disabled"}>Submit</Button>
        ) : (
          <Button>Submit</Button>
        )}
      </form>
    </section>
  );
}
export default Signup;
