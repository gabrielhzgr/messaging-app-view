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
import getChatRoom from "../../lib/getChatRoom.js";
import ProfileBar from "../../Components/ProfileBar/ProfileBar.jsx";
function Chats() {
  const [socket, setSocket] = useState(null);
  const auth = useAuth();
  const [selectedChat, setSelectedChat] = useState(null);

  const { chats, setChats, isPending, error } = useChats();
  const { setConnected, setConnectionError, connectionError } =
    useContext(ConnectionContext);

  useEffect(() => {
    function incomingMessage(chatId, fromUser, toUser, message) {
      console.log("incoming message");

      if (!chats.get(chatId)) {
        setChats((chats) => {
          let newChat = {
            with: fromUser.id == auth.user.id ? toUser : fromUser,
            messages: [message],
          };
          let clone = new Map([[chatId, newChat], ...Array.from(chats)]);
          return clone;
        });
      } else {
        if (chats.size == 1) {
          setChats((chats) => {
            const updatedChat = {
              ...chats.get(chatId),
              messages: [...chats.get(chatId).messages, message],
            };
            let clone = new Map(chats);
            clone.set(chatId, updatedChat);
            return clone;
          });
        } else {
          setChats((chats) => {
            let clone = new Map(chats);
            const updatedChat = {
              ...chats.get(chatId),
              messages: [...chats.get(chatId).messages, message],
            };
            clone.delete(chatId);
            return new Map([[chatId, updatedChat], ...Array.from(clone)]);
          });
        }
      }
    }

    function askedOnline() {
      console.log("got asked particularly");

      socket.emit(`online_${auth.user.id}`);
    }

    if (chats && socket) {
      socket.on("chat", incomingMessage);
      socket.on(`askOnline_${auth.user.id}`, askedOnline);
    }

    return () => {
      if (chats && socket) {
        socket.off("chat", incomingMessage);
        socket.off(`askOnline_${auth.user.id}`, askedOnline);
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
          selectedChat,
          setSelectedChat,
          socket,
          isPending,
          error,
        }}
      >
        <section className={styles["chat-selection"]}>
          <FormSearch />
          <OnlineUsers />
          <ul className={styles["tab-section"]}>
            <NavLink
              to={"/chats"}
              className={({ isActive, isPending }) =>
                isPending
                  ? "pending"
                  : isActive
                    ? `${styles["active"]} ${styles["tab"]}`
                    : ""
              }
            >
              Chats
            </NavLink>
            <NavLink
              to={"/groups"}
              onClick={() => {
                setSelectedChat(null);
              }}
              className={({ isActive, isPending }) =>
                isPending
                  ? "pending"
                  : isActive
                    ? `${styles["active"]} ${styles["tab"]}`
                    : ""
              }
            >
              Groups
            </NavLink>
          </ul>
          {chats ? <ChatList /> : null}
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
    function removeOnline(removeUser) {
      setOnlineUsers((users) => {
        if (users) {
          let clone = { ...users };
          for (const [key, user] of Object.entries(users)) {
            if (user.id == removeUser.id) {
              delete clone[key];
            }
          }
          return clone;
        }
      });
    }
    function confirmOnline(user) {
      const chatId = getChatRoom(auth.user.id, user.id);
      setOnlineUsers((users) => {
        if (!users) {
          return { [chatId]: user };
        } else {
          return { ...users, [chatId]: user };
        }
      });
    }

    function askedOnline() {
      let { id, username, name, lastName, profilePicUrl } = auth.user;
      socket.emit("confirmOnline", {
        id,
        username,
        name,
        lastName,
        profilePicUrl,
      });
    }
    if (socket) {
      socket.on("askOnline", askedOnline); //Got asked if online
      socket.on("online", confirmOnline); //Got user online
      socket.on("offline", removeOnline); // Got user disconneced
    }

    return () => {
      if (socket) {
        socket.off("askOnline", askedOnline);
        socket.off("online", confirmOnline);
        socket.off("offline", removeOnline);
      }
    };
  }, [socket]);

  function handleSelectSearch(user, chatId) {
    console.log("handle select online");

    if (!chats.get(chatId)) {
      setChats((chats) => {
        let newChat = {
          with: { ...user },
          messages: [],
        };
        let clone = new Map([[chatId, newChat], ...Array.from(chats)]);
        return clone;
      });
      navigate(`/chats/${chatId}`);
    } else {
      navigate(`/chats/${chatId}`);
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
            {Object.keys(onlineUsers).map((chatId) => {
              let user = onlineUsers[chatId];
              return (
                <ProfileBar
                  key={user.id}
                  user={user}
                  connected={true}
                  onClick={() => handleSelectSearch(user, chatId)}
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
  const [isPending, setPending] = useState(false);
  const { chats, setChats } = useContext(ChatContext);
  const navigate = useNavigate();

  async function handleSearch(e) {
    try {
      e.preventDefault();
      setSearchedUsers(null);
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
    if (!chats.get(user.chatId)) {
      let newChat = {
        with: { ...user },
        messages: [],
      };
      let clone = new Map([[user.chatId, newChat], ...Array.from(chats)]);
      setChats(clone);
      navigate(`/chats/${user.chatId}`);
    } else {
      navigate(`/chats/${user.chatId}`);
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
              onClick={() => {
                setSearchedUsers(null);
                setError(null);
                setPending(false);
              }}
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
  const { chats, isPending } = useContext(ChatContext);

  return (
    <ul className={styles["chat-list"]}>
      {isPending ? <p>Pending</p> : null}

      {chats && chats.size == 0 ? <span>No messages</span> : null}
      {chats
        ? chats
            .keys()
            .toArray()
            .map((chatId) => {
              const lastChat =
                chats.get(chatId).messages.length > 0
                  ? chats.get(chatId).messages[
                      chats.get(chatId).messages.length - 1
                    ].content
                  : "";
              const { id, name, lastName, profilePicUrl } =
                chats.get(chatId).with;

              return (
                <NavLink
                  key={chatId}
                  to={chatId}
                  className={({ isActive, isPending }) =>
                    isPending ? "pending" : isActive ? styles["active"] : ""
                  }
                >
                  <section className={styles["select-chat"]}>
                    <UserIcon
                      id={id}
                      name={name}
                      lastName={lastName}
                      profilePicUrl={profilePicUrl}
                    />
                    <span className={styles["last-message"]}>
                      <span
                        className={styles["with"]}
                      >{`${name ? name : ""} ${lastName ? lastName : ""}`}</span>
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
