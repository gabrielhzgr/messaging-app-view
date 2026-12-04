import { useRouteError } from "react-router";
import styles from "./ErrorPage.module.css";
import Link from "../../Components/Link/Link";
import { useNavigate } from "react-router";
function ErrorPage() {
  const error = useRouteError();
  const env = import.meta.env.VITE_ENV;
  const navigate = useNavigate();

  return (
    <section className={styles["error-page"]}>
      <h1>{error.name || error.status}</h1>
      <p>{error.message || error.statusText}</p>
      {error.status == 401 ? (
        <Link to={"login"}>Login</Link>
      ) : (
        <Link
          onClick={(e) => {
            e.preventDefault();
            navigate(-1);
          }}
        >
          Go back
        </Link>
      )}
      {env == "dev" ? error.stack : null}
    </section>
  );
}

export default ErrorPage;
