import styles from "./Chat.module.css";
import { useParams } from "react-router";
import ChatContext from "../../Contexts/ChatContext.jsx";
import { memo, useContext, useEffect, useRef, useState } from "react";
import ProfileBar from "../../Components/ProfileBar/ProfileBar.jsx";
import { useNavigate } from "react-router";
import useAuth from "../../Hooks/useAuth.jsx";

function Chat() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const messagesRef = useRef(null);
  const inputRef = useRef(null);
  const { chats, socket } = useContext(ChatContext);
  const [image, setImage] = useState(false);

  console.log(socket);

  const auth = useAuth();

  const chatLength =
    chats && chats.get(chatId) && chats.get(chatId).messages.length;

  useEffect(() => {
    if (chats && !chats.get(chatId)) {
      navigate("/chats");
    }
  }, [chatId]);

  useEffect(() => {
    if (chatLength) {
      messagesRef.current.scrollTo(0, messagesRef.current.scrollHeight);
      inputRef.current.scrollTo(0, inputRef.current.scrollHeight);
      inputRef.current.value = "";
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
      chats.get(chatId).with,
      message,
    );
  }

  function handleChangeImage(e) {
    setImage(e.target.files[0]);
  }

  function handleSendImage() {
    let { id, username, name, lastName, profilePicUrl } = auth.user;
    socket.emit(
      "chat_image",
      chatId,
      { id, username, name, lastName, profilePicUrl },
      chats.get(chatId).with,
      image,
    );
  }

  if (chats && chats.get(chatId)) {
    return (
      <section className={styles["chat"]}>
        {image ? (
          <section className={styles["send-image-wrapper"]}>
            <img
              src={URL.createObjectURL(image)}
              className={styles["send-image"]}
              alt={image.name}
            />

            <section className={styles["section-caption"]}>
              <input
                type="text"
                className={styles["input"]}
                placeholder="caption"
              />
              <button className={styles["button"]} onClick={handleSendImage}>
                <span className="material-symbols-outlined">send</span>
              </button>
            </section>
          </section>
        ) : (
          <>
            <ProfileBar
              user={chats.get(chatId).with}
              connected={chats.get(chatId).with.connected}
            />
            <section ref={messagesRef} className={styles["messages"]}>
              {chats.get(chatId).messages.map((message) => {
                return <Message key={message.id} message={message} />;
              })}
            </section>
            <form className={styles["send-form"]} onSubmit={handleSendMessage}>
              <label htmlFor={`input-image-${chatId}`} title="Send an image">
                <span
                  className={`${styles["image-icon"]} material-symbols-outlined`}
                >
                  image
                  <input
                    id={`input-image-${chatId}`}
                    onChange={handleChangeImage}
                    className={styles["input-image"]}
                    type="file"
                    accept="image/*"
                  />
                </span>
              </label>

              <input
                ref={inputRef}
                className={styles["input"]}
                type="text"
                placeholder="Send message..."
                required
              />
              <button className={styles["button"]}>
                <span className="material-symbols-outlined">send</span>
              </button>
            </form>
          </>
        )}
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
