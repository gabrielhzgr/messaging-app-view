import useAuth from "../../Hooks/useAuth.jsx";

function Fallback({ children }) {
  const auth = useAuth();
  if (!auth.user) {
    return <section>Log in to see your chats</section>;
  } else {
    return <>{children}</>;
  }
}
export default Fallback;
