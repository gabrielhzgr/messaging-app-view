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
      try {
        const result = await api.messages.getMessages();
        if (result.error) {
          setError(result.error);
        }

        if (result.messages) {
          const chats = new Map();
          for (const chat of result.messages) {
            let key, chatObj;
            if (chat[0].authorid == auth.user.id) {
              key = chat[0].recipientid;
              let {
                recipientid,
                recipientname,
                recipientlastname,
                recipientusername,
                recipientprofilepicurl,
              } = chat[0];

              chatObj = {
                with: {
                  id: recipientid,
                  name: recipientname,
                  lastname: recipientlastname,
                  username: recipientusername,
                  profilepicurl: recipientprofilepicurl,
                },
                messages: chat,
              };
              chats.set(key, chatObj);
            } else {
              key = chat[0].authorid;
              let {
                authorid,
                authorname,
                authorlastname,
                authorusername,
                authorprofilepicurl,
              } = chat[0];
              chatObj = {
                with: {
                  id: authorid,
                  name: authorname,
                  lastname: authorlastname,
                  username: authorusername,
                  profilepicurl: authorprofilepicurl,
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
