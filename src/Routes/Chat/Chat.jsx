import styles from "./Chat.module.css";
import { useParams } from "react-router";
import { ChatContext } from "../Chats/Chats.jsx";
import { memo, useContext, useEffect, useRef } from "react";
import ProfileBar from "../../Components/ProfileBar/ProfileBar.jsx";
import { useNavigate } from "react-router";
import useAuth from "../../Hooks/useAuth.jsx";

function Chat() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const messagesRef = useRef(null);
  const inputRef = useRef(null);
  const {
    chats,
    socket,
    chatType,
    setChatType,
    selectedChat,
    setSelectedChat,
  } = useContext(ChatContext);
  const auth = useAuth();

  const chatLength =
    chats && chats.get(chatId) && chats.get(chatId).messages.length;

  useEffect(() => {
    if (chatType == "chats") {
      if (chats && !chats.get(chatId)) {
        navigate("/chats");
      } else {
        setChatType("chats");
        setSelectedChat(chatId);
      }
    }
  }, [chatId]);

  useEffect(() => {
    if (chatLength) {
      if (chatType == "chats" && selectedChat == chatId) {
        messagesRef.current.scrollTo(0, messagesRef.current.scrollHeight);
        inputRef.current.scrollTo(0, inputRef.current.scrollHeight);
      }
    }
  }, [chatLength]);

  function handleSendMessage(e) {
    let { id, username, name, lastName, profilePicUrl } = auth.user;
    e.preventDefault();
    const message = e.target.querySelector("input").value;
    socket.emit(
      "chat",
      chatId,
      { id, username, name, lastName, profilePicUrl },
      { ...chats.get(chatId).with },
      message,
    );
  }

  if (chats && chats.get(chatId)) {
    return (
      <section className={styles["chat"]}>
        <ProfileBar
          user={chats.get(chatId).with}
          connected={chats.get(chatId).with.connected}
        />
        <section ref={messagesRef} className={styles["messages"]}>
          {chats.get(chatId).messages.map((message) => {
            return <Message message={message} />;
          })}
        </section>
        <form className={styles["send-form"]} onSubmit={handleSendMessage}>
          <input
            ref={inputRef}
            type="text"
            placeholder="Send message..."
            required
          />
          <button>
            <span className="material-symbols-outlined">send</span>
          </button>
        </form>
      </section>
    );
  } else {
    return (
      <section className={styles["chat"]}>
        <span>Pending</span>
      </section>
    );
  }
}

const DefaultChat = () => {
  return <section className={styles["chat"]}>Select a chat</section>;
};

const Message = ({ message }) => {
  const auth = useAuth();
  return (
    <article className={`${styles["message"]} `}>
      <span
        className={`${styles["content"]} ${message.authorId == auth.user.id ? styles["from-me"] : styles["to-me"]}`}
      >
        {message.content}
      </span>
    </article>
  );
};

export { DefaultChat };
export default memo(Chat);
