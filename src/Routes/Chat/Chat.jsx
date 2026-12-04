import styles from "./Chat.module.css";
import { useParams } from "react-router";
import { ChatContext } from "../Chats/Chats.jsx";
import { useContext, useLayoutEffect } from "react";
import ProfileBar from "../../Components/ProfileBar/ProfileBar.jsx";
import { useNavigate } from "react-router";
import useAuth from "../../Hooks/useAuth.jsx";
function Chat() {
  const { id } = useParams();
  const navigate = useNavigate();
  console.log(id);
  const { chats } = useContext(ChatContext);

  useLayoutEffect(() => {
    if (!(chats && chats[id])) {
      navigate("/chats");
    }
  }, [id]);

  if (chats && chats[id]) {
    return (
      <section className={styles["chat"]}>
        <ProfileBar user={chats[id].with} />
        {chats[id].messages.map((message) => {
          return <Message message={message} />;
        })}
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
        className={`${styles["content"]} ${message.authorid == auth.user.id ? styles["from-me"] : styles["to-me"]}`}
      >
        {message.content}
      </span>
    </article>
  );
};

export { DefaultChat };
export default Chat;
