import styles from "./Chat.module.css";
import { useParams } from "react-router";
import ChatContext from "../../Contexts/ChatContext.jsx";
import { memo, useContext, useEffect, useRef, useState } from "react";
import ProfileBar from "../../Components/ProfileBar/ProfileBar.jsx";
import { useNavigate } from "react-router";
import useAuth from "../../Hooks/useAuth.jsx";
import Error from "../../Components/Error/Error.jsx";
import api from "../../api/api.js";
function Chat() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const messagesRef = useRef(null);
  const inputRef = useRef(null);
  const inputCaptionRef = useRef(null);
  const { chats, socket } = useContext(ChatContext);
  const [image, setImage] = useState(false);
  const [error, setError] = useState(null);
  //const [isPending, setPending] = useState(false);
  const auth = useAuth();

  const chatLength =
    chats && chats.get(chatId) && chats.get(chatId).messages.length;

  useEffect(() => {
    if (!chats || !chats.get(chatId)) {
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
    try {
      console.log("sending message");

      let { id, username, name, lastName, profilePicUrl } = auth.user;
      // setPending(true);
      e.preventDefault();
      const message = inputRef.current.value;
      socket.emit(
        "chat",
        chatId,
        { id, username, name, lastName, profilePicUrl },
        chats.get(chatId).with,
        message,
        "TEXT",
      );
    } catch (err) {
      setError(err);
    }
  }

  function handleChangeImage(e) {
    setImage(e.target.files[0]);
  }

  async function handleSendImage() {
    try {
      console.log("sending image");
      let { id, username, name, lastName, profilePicUrl } = auth.user;
      let results;
      setImage(null);
      results = await api.messages.uploadImage(
        chats.get(chatId).with.id,
        image,
        inputCaptionRef.current.value,
      );

      if (results.error) {
        setError(results.error);
      } else {
        socket.emit(
          "chat",
          chatId,
          { id, username, name, lastName, profilePicUrl },
          chats.get(chatId).with,
          results.message,
          "IMAGE",
        );
      }
    } catch (err) {
      setError(err);
      setImage(null);
    }
  }

  if (chats && chats.get(chatId)) {
    return (
      <section className={styles["chat"]}>
        {error ? <Error error={error} /> : null}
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
                ref={inputCaptionRef}
                className={styles["input"]}
                placeholder="caption"
              />
              <button
                className={`${styles["button"]} ${styles["send-button"]}`}
                onClick={handleSendImage}
              >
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
            <section className={styles["send-message-section"]}>
              <label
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
              </label>
              <form
                className={styles["send-form"]}
                onSubmit={handleSendMessage}
              >
                <label
                  htmlFor={`input-image-${chatId}`}
                  title="Send an image"
                ></label>

                <input
                  ref={inputRef}
                  className={styles["input"]}
                  type="text"
                  placeholder="Send message..."
                  required
                />
                <button
                  className={`${styles["button"]} ${styles["send-button"]}`}
                >
                  <span className="material-symbols-outlined">send</span>
                </button>
              </form>
            </section>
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
        className={`${styles["content"]} ${message.authorId == auth.user.id ? styles["from-me"] : styles["to-me"]} ${message.kind == "IMAGE" ? styles["content-image"] : ""}`}
      >
        {message.kind == "IMAGE" ? <img src={message.imageUrl} /> : null}
        {message.content}
      </span>
    </article>
  );
};

export { DefaultChat };
export default memo(Chat);
