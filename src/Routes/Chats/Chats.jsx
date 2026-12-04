import { useEffect, useState } from "react";
import useAuth from "../../Hooks/useAuth.jsx";
import { io } from "socket.io-client";
import { Outlet } from "react-router";
import styles from "./Chats.module.css";
import useChats from "../../Hooks/useChats.jsx";
import { NavLink } from "react-router";
import { useContext } from "react";
import Error from "../../Components/Error/Error.jsx";
import ChatContext from "../../Contexts/ChatContext.jsx";
import ConnectionContext from "../../Contexts/ConnectionContext.jsx";
import UserIcon from "../../Components/UserIcon/UserIcon.jsx";
function Chats() {
  const [socket, setSocket] = useState(null);
  const auth = useAuth();
  const { chats, setChats, isPending, error } = useChats();
  const { setConnected, setConnectionError, connectionError } =
    useContext(ConnectionContext);
  useEffect(() => {
    function initSocket() {
      const url = import.meta.env.VITE_DEV_MESSAGING_BASE;

      const socket = io(url, {
        autoConnect: false,
        extraHeaders: { Authorization: `Bearer ${auth.token.token}` },
      });
      socket.connect();
      setSocket(socket);
      setConnected(true);
    }

    initSocket();

    return () => {
      if (socket) {
        socket.disconnect();
        setConnected(false);
      }
    };
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on("connect_error", (err) => {
        setConnectionError(err);
        setConnected(false);
      });
    }
  });

  return (
    <section className={styles["chats"]}>
      {error ? <Error error={error} /> : null}
      {connectionError ? (
        <p className={styles["connection-error"]}>{connectionError.message}</p>
      ) : null}
      <ChatContext value={{ chats, setChats, socket, isPending, error }}>
        <section className={styles["chat-selection"]}>
          {/* <FormSearch /> */}
          <ChatList />
        </section>
        <Outlet />
      </ChatContext>
    </section>
  );
}

/*
const FormSearch = () => {
  const [searchedUsers, setSearchedUsers] = useState(null);
  const [error, setError] = useState(null);
  const [isPending, setPending] = useState(null);

  async function handleSearch(e) {
    try {
      e.preventDefault();
      const search = e.target.querySelector("input").value;
      const result = await api.user.getUsers(search);
      if (result.users) {
        setSearchedUsers(result.users);
      }
      if (result.error) {
        setError(result.error);
      }
      setPending(false);
    } catch (err) {
      setError(err);
    }
  }

  return (
    <form onSubmit={handleSearch}>
      {error ? <Error error={error} /> : null}
      <section className={styles["searched-users"]}>
        {searchedUsers ? <h2>Search Results</h2> : null}
        {searchedUsers ? <ChatList users={searchedUsers} /> : null}
      </section>
      <input
        type="search"
        className={styles["search-bar"]}
        placeholder="Search a username"
      />
      {isPending ? (
        <button disabled>
          <span className="material-symbols-outlined">search</span>
        </button>
      ) : (
        <button>
          <span className="material-symbols-outlined">search</span>
        </button>
      )}
    </form>
  );
};*/
const ChatList = () => {
  const { chats, setChats, isPending, socket } = useContext(ChatContext);

  return (
    <ul className={styles["chat-list"]}>
      {isPending ? <p>Pending</p> : null}
      {chats
        ? Object.keys(chats).map((key) => {
            socket.on(key + "online", () => {
              setChats({ ...chats, [key]: { ...chats[key], connected: true } });
            });

            socket.on(key + "offline", () => {
              setChats({
                ...chats,
                [key]: { ...chats[key], connected: false },
              });
            });

            const lastChat =
              chats[key].messages[chats[key].messages.length - 1].content;
            const { name, lastname, profilepicurl, connected } =
              chats[key].with;
            return (
              <NavLink
                to={key}
                onClick={() => console.log("hola")}
                className={({ isActive, isPending }) =>
                  isPending ? "pending" : isActive ? styles["active"] : ""
                }
              >
                <section className={styles["select-chat"]}>
                  <UserIcon
                    name={name}
                    lastName={lastname}
                    profilePicUrl={profilepicurl}
                    connected={connected}
                  />
                  <span className={styles["last-message"]}>
                    <span
                      className={styles["with"]}
                    >{`${name} ${lastname}`}</span>
                    <span className={styles["content"]}>{lastChat}</span>
                  </span>
                </section>
                <section className={styles["last-messages"]}></section>
              </NavLink>
            );
          })
        : null}
    </ul>
  );
};

export default Chats;
export { ChatContext };
