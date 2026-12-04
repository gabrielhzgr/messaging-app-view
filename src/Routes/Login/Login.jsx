import { useRef } from "react";
import Button from "../../Components/Button/Button";
import Link from "../../Components/Link/Link.jsx";
import styles from "./Login.module.css";
import useAuth from "../../Hooks/useAuth.jsx";
import Error from "../../Components/Error/Error.jsx";
function Login() {
  const auth = useAuth();
  const formRef = useRef();

  function handleSubmit(e) {
    e.preventDefault();
    auth.setPending(true);
    const username = formRef.current.querySelector("#username").value;
    const password = formRef.current.querySelector("#password").value;
    auth.login({ username, password });
  }

  return (
    <section className={styles["login"]}>
      {auth.error ? <Error error={auth.error} /> : null}
      <form
        ref={formRef}
        className={`${styles["form"]}`}
        onSubmit={handleSubmit}
      >
        <h2>Log In</h2>
        <label htmlFor="username">
          Username
          <input id="username" type="text" placeholder="username" required />
        </label>

        <label htmlFor="password">
          Password
          <input id="password" type="text" placeholder="password" required />
        </label>
        {auth.isPending ? (
          <Button className={"disabled"}>Submit</Button>
        ) : (
          <Button>Submit</Button>
        )}
      </form>
      <p>
        Don' have an account? <Link to={"/sign-up"}>Sign up</Link>
      </p>
    </section>
  );
}
export default Login;
