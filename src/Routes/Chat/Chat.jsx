import styles from "./Chat.module.css";
import { useParams } from "react-router";
import { ChatContext } from "../Chats/Chats.jsx";
import { memo, useContext, useEffect, useRef } from "react";
import ProfileBar from "../../Components/ProfileBar/ProfileBar.jsx";
import { useNavigate } from "react-router";
import useAuth from "../../Hooks/useAuth.jsx";

function Chat() {
  const { toUsername } = useParams();
  const navigate = useNavigate();
  const { chats, socket, selectedUsername, setSelectedUsername } =
    useContext(ChatContext);
  const auth = useAuth();
  const inputRef = useRef();
  const messagesRef = useRef();

  useEffect(() => {
    /*
    if (chats && selectedUsername == toUsername) {
      inputRef.current.value = "";
      messagesRef.current.scrollTo(0, messagesRef.current.scrollHeight);
    }
      */
  }, [chats]);

  function handleSendMessage(e) {
    let { id, username, name, lastName, profilePicUrl } = auth.user;
    e.preventDefault();
    const message = e.target.querySelector("input").value;
    socket.emit(
      "chat",
      { id, username, name, lastName, profilePicUrl },
      { ...chats.get(toUsername).with },
      message,
    );
  }

  useEffect(() => {
    if (!(chats && chats.get(toUsername))) {
      navigate("/chats");
    }
    if (toUsername !== selectedUsername && chats.get(toUsername).unread > 0) {
      let clone = new Map(chats);
      clone.set(toUsername, { ...chats[toUsername], unread: 0 });
    }

    setSelectedUsername(toUsername);
  }, [toUsername]);

  if (chats && chats.get(toUsername)) {
    return (
      <section className={styles["chat"]}>
        <ProfileBar
          user={chats.get(toUsername).with}
          connected={chats.get(toUsername).with.connected}
        />
        <section ref={messagesRef} className={styles["messages"]}>
          {chats.get(toUsername).messages.map((message) => {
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
