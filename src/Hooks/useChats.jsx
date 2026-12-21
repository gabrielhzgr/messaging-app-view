import { useEffect, useState } from "react";
import api from "../api/api.js";
import useAuth from "./useAuth.jsx";
function useChats() {
  const [isPending, setPending] = useState(true);
  const [chats, setChats] = useState(null);
  const [error, setError] = useState(null);
  const auth = useAuth();
  useEffect(() => {
    async function getMessages() {
      console.log("getting messages");

      try {
        const result = await api.messages.getMessages();
        if (result.error) {
          setError(result.error);
        }

        if (result.messages) {
          const chats = new Map();
          for (const chat of result.messages) {
            let key, chatObj;
            if (chat[0].authorId == auth.user.id) {
              key = chat[0].chatId;
              let {
                recipientId,
                recipientName,
                recipientLastName,
                recipientUsername,
                recipientProfilePicUrl,
              } = chat[0];

              chatObj = {
                unread: 0,
                with: {
                  id: recipientId,
                  name: recipientName,
                  lastName: recipientLastName,
                  username: recipientUsername,
                  profilePicUrl: recipientProfilePicUrl,
                  connected: false,
                },
                messages: chat,
              };
              chats.set(key, chatObj);
            } else {
              key = chat[0].chatId;
              let {
                authorId,
                authorName,
                authorLastName,
                authorUsername,
                authorProfilePicUrl,
              } = chat[0];
              chatObj = {
                unread: 0,
                with: {
                  id: authorId,
                  name: authorName,
                  lastName: authorLastName,
                  username: authorUsername,
                  profilePicUrl: authorProfilePicUrl,
                  connected: false,
                },
                messages: chat,
              };
              chats.set(key, chatObj);
            }
          }

          setChats(chats);
        }
        setPending(false);
      } catch (err) {
        setError(err);
        setPending(false);
      }
    }
    getMessages();
  }, []);

  return { chats, setChats, isPending, setPending, error };
}

export default useChats;
