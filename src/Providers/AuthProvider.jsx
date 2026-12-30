import { useState } from "react";
import AuthContext from "../Contexts/AuthContext.jsx";
import api from "../api/api.js";
import isValidToken from "../lib/isValidToken.js";
import router from "../router.jsx";

function AuthProvider({ children }) {
  const localUser = localStorage.getItem("user");
  const localToken = localStorage.getItem("token");

  const [user, setUser] = useState(localUser ? JSON.parse(localUser) : null);
  const [token, setToken] = useState(
    localToken ? JSON.parse(localToken) : null,
  );
  const [isPending, setPending] = useState(false);
  const [error, setError] = useState(null);

  if (token && !isValidToken(token)) {
    console.log("not valid token");
    setUser(null);
    setToken(null);
  }

  async function signup(username, name, lastName, password, profilePic) {
    try {
      setPending(true);
      setError(null);
      const result = await api.user.signup(
        username,
        name,
        lastName,
        password,
        profilePic,
      );
      if (result.error) {
        setError(result.error);
        setUser(null);
        setToken(null);
        setPending(false);
      } else {
        localStorage.setItem("user", JSON.stringify(result.user));
        localStorage.setItem("token", JSON.stringify(result.token));
        setError(null);
        setUser(result.user);
        setToken(result.token);
        setPending(false);
        router.navigate("/chats");
      }
    } catch (err) {
      setError(err);
      setUser(null);
      setToken(null);
      setPending(false);
    }
  }

  async function login(credentials) {
    try {
      setPending(true);
      setError(null);
      const result = await api.user.login(credentials);
      if (result.error) {
        setError(result.error);
        setUser(null);
        setToken(null);
        setPending(false);
      } else {
        localStorage.setItem("user", JSON.stringify(result.user));
        localStorage.setItem("token", JSON.stringify(result.token));
        setError(null);
        setUser(result.user);
        setToken(result.token);
        setPending(false);
        router.navigate("/chats");
      }
    } catch (err) {
      setError(err);
      setUser(null);
      setToken(null);
      setPending(false);
    }
  }

  async function logout() {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    setUser(null);
    setToken(null);
    setError(null);

    router.navigate("/");
  }

  return (
    <AuthContext
      value={{
        user,
        setUser,
        token,
        error,
        isPending,
        setPending,
        login,
        logout,
        signup,
      }}
    >
      {children}
    </AuthContext>
  );
}

export default AuthProvider;
