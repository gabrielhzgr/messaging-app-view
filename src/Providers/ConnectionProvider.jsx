import ConnectionContext from "../Contexts/ConnectionContext";
import { useState } from "react";
function ConnectionProvider({ children }) {
  const [connected, setConnected] = useState(false);
  const [connectionError, setConnectionError] = useState(null);
  return (
    <ConnectionContext
      value={{ connectionError, setConnectionError, connected, setConnected }}
    >
      {children}
    </ConnectionContext>
  );
}
export default ConnectionProvider;
