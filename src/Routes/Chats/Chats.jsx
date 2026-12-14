import { useEffect, useState } from "react";
import useAuth from "../../Hooks/useAuth.jsx";
import { io } from "socket.io-client";
import { Outlet, useNavigate } from "react-router";
import styles from "./Chats.module.css";
import useChats from "../../Hooks/useChats.jsx";
import { NavLink } from "react-router";
import { useContext } from "react";
import Error from "../../Components/Error/Error.jsx";
import ChatContext from "../../Contexts/ChatContext.jsx";
import ConnectionContext from "../../Contexts/ConnectionContext.jsx";
import UserIcon from "../../Components/UserIcon/UserIcon.jsx";
import api from "../../api/api.js";
import ProfileBar from "../../Components/ProfileBar/ProfileBar.jsx";
function Chats() {
  const [socket, setSocket] = useState(null);
  const auth = useAuth();
  const [selectedUsername, setSelectedUsername] = useState(null);
  const { chats, setChats, isPending, error } = useChats();
  const { setConnected, setConnectionError, connectionError } =
    useContext(ConnectionContext);

  useEffect(() => {
    function incomingMessage(fromUser, message) {
      if (!chats.get(fromUser.username)) {
        let unread = selectedUsername == fromUser.username ? 0 : 1;
        let newChat = {
          with: { ...fromUser },
          messages: [message],
          unread,
        };
        let clone = new Map([
          [fromUser.username, newChat],
          ...Array.from(chats),
        ]);
        setChats(clone);
      } else {
        const updatedChat = {
          ...chats.get(fromUser.username),
          messages: [...chats.get(fromUser.username).messages, message],
        };
        let clone = new Map(chats);
        if (chats.size == 1) {
          clone.set(fromUser.username, updatedChat);
          setChats(clone);
        } else {
          clone.delete(fromUser.username);
          setChats(
            new Map([[fromUser.username, updatedChat], ...Array.from(clone)]),
          );
        }
      }
    }

    if (chats && socket) {
      socket.on(auth.user.username, incomingMessage);
      socket.on(`online_${auth.user.username}`, () => {
        socket.emit(`online_${auth.user.username}`);
      });
    }

    return () => {
      if (chats && socket) {
        socket.off(auth.user.username, incomingMessage);
      }
    };
  }, [chats, socket]);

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
      <ChatContext
        value={{
          chats,
          setChats,
          selectedUsername,
          setSelectedUsername,
          socket,
          isPending,
          error,
        }}
      >
        <section className={styles["chat-selection"]}>
          <FormSearch />
          <OnlineUsers />
          <ChatList />
        </section>
        <Outlet />
      </ChatContext>
    </section>
  );
}

const OnlineUsers = () => {
  const [showing, setShowing] = useState(true);
  const [onlineUsers, setOnlineUsers] = useState(null);
  const { chats, socket, setChats, setSelectedUsername } =
    useContext(ChatContext);
  const auth = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    function tellActive() {
      let { id, username, name, lastName, profilePicUrl } = auth.user;
      socket.emit("active", { id, username, name, lastName, profilePicUrl });
    }

    function getActive(user) {
      setOnlineUsers((users) => {
        if (!users) {
          setOnlineUsers({ [user.username]: user });
        } else {
          setOnlineUsers({ ...users, [user.username]: user });
        }
      });
      console.log(onlineUsers);
    }

    function removeActive(user) {
      setOnlineUsers((onlineUsers) => {
        let clone = { ...onlineUsers };
        delete clone[user.username];
        return clone;
      });
    }

    if (socket) {
      socket.on("online", tellActive);
      socket.on("active", getActive);
      socket.on("offline", removeActive);
    }

    return () => {
      if (socket) {
        socket.off("online", tellActive);
        socket.off("active", getActive);
        socket.off("offline", removeActive);
      }
    };
  }, [socket]);

  function handleSelectSearch(user) {
    if (!chats.get(user.username)) {
      let newChat = {
        with: { ...user },
        messages: [],
        unread: 0,
      };
      let clone = new Map([[user.username, newChat], ...Array.from(chats)]);
      setChats(clone);
      navigate(`/chats/${user.username}`);
    } else {
      navigate(`/chats/${user.username}`);
    }
    setShowing(false);
    setSelectedUsername(user.username);
  }

  if (!showing) {
    return (
      <section
        className={`${styles["online-section"]} ${styles["hidden"]}`}
        onClick={() => setShowing(!showing)}
      >
        <section className={styles["online-title"]}>
          <span
            title={showing ? "Hide search" : "Show search"}
            className={`material-symbols-outlined ${styles["arrow-icon"]}`}
          >
            keyboard_arrow_down
          </span>
          <span>Online Users</span>
        </section>
      </section>
    );
  } else {
    return (
      <section className={styles["online-section"]}>
        <section className={styles["online-title"]}>
          <span
            title={showing ? "Hide search" : "Show search"}
            className={`material-symbols-outlined ${styles["arrow-icon"]}`}
            onClick={() => setShowing(!showing)}
          >
            keyboard_arrow_up
          </span>
          <span>Online Users</span>
        </section>
        {!onlineUsers ? (
          <span className={styles["no-online"]}>No online users</span>
        ) : null}
        {onlineUsers ? (
          <ul className={styles["online-users"]}>
            {Object.keys(onlineUsers).map((username) => {
              let user = onlineUsers[username];
              return (
                <ProfileBar
                  key={username}
                  user={user}
                  connected={true}
                  onClick={() => handleSelectSearch(user)}
                />
              );
            })}
          </ul>
        ) : null}
      </section>
    );
  }
};

const FormSearch = () => {
  const [showing, setShowing] = useState(true);
  const [searchedUsers, setSearchedUsers] = useState(null);
  const [error, setError] = useState(null);
  const [isPending, setPending] = useState(null);
  const { chats, setChats } = useContext(ChatContext);
  const navigate = useNavigate();

  async function handleSearch(e) {
    try {
      e.preventDefault();
      setPending(true);
      const input = e.target.querySelector("input");
      const search = input.value;
      if (search !== "") {
        const result = await api.user.getUsers(search);
        if (result.users) {
          setSearchedUsers(result.users);
        }
        if (result.error) {
          setError(result.error);
        }
        input.value = "";
        setPending(false);
      }
    } catch (err) {
      setPending(false);
      setError(err);
    }
  }

  function handleSelectSearch(user) {
    if (!chats.get(user.chatid)) {
      let newChat = {
        with: { ...user },
        messages: [],
        unread: 0,
      };
      let clone = new Map([[user.username, newChat], ...Array.from(chats)]);
      setChats(clone);
      navigate(`/chats/${user.chatid}`);
    } else {
      navigate(`/chats/${user.chatid}`);
    }
    setSearchedUsers(null);
  }

  if (!showing) {
    return (
      <section
        className={styles["hidden"]}
        onClick={() => setShowing(!showing)}
      >
        <span
          title={showing ? "Hide search" : "Show search"}
          className={`material-symbols-outlined ${styles["arrow-icon"]}`}
        >
          keyboard_arrow_down
        </span>
        <span>Search for users</span>
      </section>
    );
  } else {
    return (
      <section>
        <form onSubmit={handleSearch} className={styles["form-search"]}>
          {error ? <Error error={error} /> : null}
          <span
            onClick={() => setShowing(!showing)}
            title={showing ? "Hide search" : "Show search"}
            className={`material-symbols-outlined ${styles["arrow-icon"]}`}
          >
            keyboard_arrow_up
          </span>
          <input
            type="search"
            className={styles["search-bar"]}
            placeholder="Search users"
          />
          {isPending ? (
            <button disabled>
              <span className="material-symbols-outlined">search</span>
            </button>
          ) : (
            <button className={styles["button-search"]}>
              <span className="material-symbols-outlined">search</span>
            </button>
          )}
        </form>
        {isPending ? <span>Searching...</span> : null}
        {searchedUsers && searchedUsers.length > 0 ? (
          <section className={styles["searched-title"]}>
            <h2>Search Results</h2>
            <span
              onClick={() => setSearchedUsers(null)}
              className={styles["clear"]}
            >
              Clear
            </span>
          </section>
        ) : null}
        {searchedUsers && searchedUsers.length == 0 ? (
          <span>No results</span>
        ) : null}
        {searchedUsers ? (
          <ul className={styles["search-results"]}>
            {searchedUsers.map((user) => {
              return (
                <ProfileBar
                  user={user}
                  online={false}
                  onClick={() => handleSelectSearch(user)}
                />
              );
            })}
          </ul>
        ) : null}
      </section>
    );
  }
};
const ChatList = () => {
  const { chats, setChats, isPending, socket, setSelectedUsername } =
    useContext(ChatContext);

  return (
    <ul className={styles["chat-list"]}>
      {isPending ? <p>Pending</p> : null}

      {chats && chats.size == 0 ? <span>No messages</span> : null}
      {chats
        ? chats
            .keys()
            .toArray()
            .map((key) => {
              socket.emit("isOnline", key);

              socket.on(`active_${key}`, () => {
                const clone = new Map(chats);
                clone.set(key, {
                  ...clone.get(key),
                  with: { ...clone.get(key).with, connected: true },
                });

                setChats(clone);
              });

              socket.on(`offline_${key}`, () => {
                const clone = new Map(chats);
                clone.set(key, {
                  ...clone.get(key),
                  with: { ...clone.get(key).with, connected: false },
                });

                setChats(clone);
              });

              const lastChat =
                chats.get(key).messages.length > 0
                  ? chats.get(key).messages[chats.get(key).messages.length - 1]
                      .content
                  : "";
              const { name, lastName, profilePicUrl, connected } =
                chats.get(key).with;

              const { unread } = chats.get(key).unread;
              return (
                <NavLink
                  key={key}
                  to={key}
                  onClick={() => {
                    setSelectedUsername(key);
                  }}
                  className={({ isActive, isPending }) =>
                    isPending ? "pending" : isActive ? styles["active"] : ""
                  }
                >
                  <section className={styles["select-chat"]}>
                    <UserIcon
                      name={name}
                      lastName={lastName}
                      profilePicUrl={profilePicUrl}
                      connected={connected}
                    />
                    <span className={styles["last-message"]}>
                      <span
                        className={styles["with"]}
                      >{`${name ? name : ""} ${lastName ? lastName : ""}`}</span>
                      <span className={styles["content"]}>{lastChat}</span>
                    </span>
                    {unread > 0 ? (
                      <span className={styles["unread-number"]}>{unread}</span>
                    ) : null}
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
