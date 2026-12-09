import styles from "./Chat.module.css";
import { useParams } from "react-router";
import { ChatContext } from "../Chats/Chats.jsx";
import { useContext, useEffect } from "react";
import ProfileBar from "../../Components/ProfileBar/ProfileBar.jsx";
import { useNavigate } from "react-router";
import useAuth from "../../Hooks/useAuth.jsx";
function Chat() {
  const { toUsername } = useParams();
  const navigate = useNavigate();
  const { chats, socket, selectedUsername, setSelectedUsername } =
    useContext(ChatContext);
  const auth = useAuth();

  function handleSendMessage(e) {
    let { username, name, lastName, profilePicUrl } = auth.user;
    e.preventDefault();
    const message = e.querySelector("input").value;
    socket.emit(
      "chat",
      { username, name, lastName, profilePicUrl },
      toUsername,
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
        <ProfileBar user={chats.get(toUsername).with} />
        <section className={styles["messages"]}>
          {chats.get(toUsername).messages.map((message) => {
            return <Message message={message} />;
          })}
        </section>
        <form className={styles["send-form"]} onSubmit={handleSendMessage}>
          <input type="text" placeholder="Send message..." required />
          <button>
            <span classN="material-symbols-outlined">send</span>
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
        className={`${styles["content"]} ${message.authortoUsername == auth.user.toUsername ? styles["from-me"] : styles["to-me"]}`}
      >
        {message.content}
      </span>
    </article>
  );
};

export { DefaultChat };
export default Chat;
