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
  const [selectedChat, setSelectedChat] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [chatType, setChatType] = useState("chats");

  const { chats, setChats, isPending, error } = useChats();
  const { setConnected, setConnectionError, connectionError } =
    useContext(ConnectionContext);

  useEffect(() => {
    function incomingMessage(chatId, fromUser, toUser, message) {
      if (!chats.get(chatId)) {
        let unread =
          chatType == "chats" && selectedChat == chatId
            ? 0
            : chats.get(chatId).unread + 1;

        let newChat = {
          with: fromUser.id == auth.user.id ? toUser : fromUser,
          messages: [message],
          unread,
        };
        let clone = new Map([[chatId, newChat], ...Array.from(chats)]);
        setChats(clone);
      } else {
        const updatedChat = {
          ...chats.get(chatId),
          messages: [...chats.get(chatId).messages, message],
        };
        let clone = new Map(chats);
        if (chats.size == 1) {
          clone.set(chatId, updatedChat);
          setChats(clone);
        } else {
          clone.delete(chatId);
          setChats(new Map([[chatId, updatedChat], ...Array.from(clone)]));
        }
      }
    }

    if (chats && socket) {
      socket.on("chat", incomingMessage);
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
          setChatType,
          setChats,
          selectedChat,
          setSelectedChat,
          selectedGroup,
          setSelectedGroup,
          chatType,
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
              onClick={() => {
                setChatType("chats");
                setSelectedGroup(null);
              }}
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
                setChatType("groups");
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
          {chatType == "chats" ? <ChatList /> : <GroupList />}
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
          setOnlineUsers({ [user.id]: user });
        } else {
          setOnlineUsers({ ...users, [user.id]: user });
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

    function tellActiveChat() {
      socket.emit(`confirmOnline_${auth.user.id}`);
    }

    if (socket) {
      socket.emit("isOnline");
      socket.emit(`confirmOnline_${auth.user.id}`);
      socket.on("isOnline", tellActive);
      socket.on("active", getActive);
      socket.on(`confirmOnline_${auth.user.id}`, tellActiveChat);
      socket.on("offline", removeActive);
    }

    return () => {
      if (socket) {
        socket.off("isOnline", tellActive);
        socket.off("active", getActive);
        socket.off(`confirmOnline_${auth.user.id}`, tellActiveChat);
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

const GroupList = () => {
  return <>Groups</>;
};

const ChatList = () => {
  const { chats, setChats, setSelectedChat, isPending, socket } =
    useContext(ChatContext);

  return (
    <ul className={styles["chat-list"]}>
      {isPending ? <p>Pending</p> : null}

      {chats && chats.size == 0 ? <span>No messages</span> : null}
      {chats
        ? chats
            .keys()
            .toArray()
            .map((chatId) => {
              socket.emit("joinPriv", chatId);

              socket.emit("isUserOnline", chats.get(chatId).with.id);

              socket.on(`active_${chats.get(chatId).with.id}`, () => {
                const clone = new Map(chats);
                clone.set(chatId, {
                  ...clone.get(chatId),
                  with: { ...clone.get(chatId).with, connected: true },
                });

                setChats(clone);
              });

              socket.on(`offline_${chats.get(chatId).with.id}`, () => {
                const clone = new Map(chats);
                clone.set(chatId, {
                  ...clone.get(chatId),
                  with: { ...clone.get(chatId).with, connected: false },
                });

                setChats(clone);
              });

              const lastChat =
                chats.get(chatId).messages.length > 0
                  ? chats.get(chatId).messages[
                      chats.get(chatId).messages.length - 1
                    ].content
                  : "";
              const { name, lastName, profilePicUrl, connected } =
                chats.get(chatId).with;

              const { unread } = chats.get(chatId);
              return (
                <NavLink
                  key={chatId}
                  to={chatId}
                  onClick={() => {
                    console.log(chatId);
                    setSelectedChat(chatId);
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
