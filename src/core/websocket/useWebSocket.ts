import { useEffect, useRef, useState } from "react";


export function useWebSocket(
  path: string | null,
  token: string | null,
  onMessage: (data: any) => void
) {

  const socketRef = useRef<WebSocket | null>(null);

  const heartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const reconnectAttempts = useRef(0);

  const [socket, setSocket] = useState<WebSocket | null>(null);


  const MAX_RECONNECT = 10;



  useEffect(() => {

    if (!path || !token) return;



    let isMounted = true;



    const connect = () => {

      if (!isMounted) return;


      // evitar duplicados
      if (

        socketRef.current &&

        socketRef.current.readyState === WebSocket.OPEN

      ) {

        return;

      }


      const wsUrl = `ws://localhost:8000${path}?token=${token}`;


      console.log("🔄 Connecting WS:", wsUrl);


      const ws = new WebSocket(wsUrl);


      socketRef.current = ws;



      ws.onopen = () => {

        console.log("🟢 WS conectado:", path);


        reconnectAttempts.current = 0;


        setSocket(ws);



        // ❤️ heartbeat
        heartbeatRef.current = setInterval(() => {

          if (ws.readyState === WebSocket.OPEN) {

            ws.send(JSON.stringify({ type: "ping" }));

          }

        }, 30000);

      };



      ws.onmessage = (event) => {

        try {

          const data = JSON.parse(event.data);

          onMessage(data);

        }

        catch (err) {

          console.error("❌ WS parse error", err);

        }

      };



      ws.onerror = (err) => {

        console.error("❌ WS error", err);

        ws.close();

      };



      ws.onclose = () => {

        console.log("🔴 WS cerrado:", path);


        setSocket(null);


        if (heartbeatRef.current) {

          clearInterval(heartbeatRef.current);

        }


        // reconectar
        if (reconnectAttempts.current < MAX_RECONNECT) {

          const delay = Math.min(

            1000 * 2 ** reconnectAttempts.current,

            30000

          );


          reconnectAttempts.current++;


          console.log(`Reconnecting in ${delay / 1000}s`);


          setTimeout(connect, delay);

        }

      };

    };



    connect();



    return () => {

      isMounted = false;


      heartbeatRef.current &&

        clearInterval(heartbeatRef.current);


      socketRef.current?.close();

    };


  }, [path, token]);



  return {

    socket,

  };

}
