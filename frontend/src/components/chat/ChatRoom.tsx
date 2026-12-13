import React, { useState, useEffect, useRef, useCallback } from "react";
import type { Room, UserProfile, Message, OnlineUser } from "../../types";
import { Share2, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ChatHeader from "./ChatHeader";
import ChatMessages from "./ChatMessages";
import { API_URL } from "../../services/api";
import ShareRoomModal from "./ShareRoomModal";
import ChatInput from "./ChatInput";
import RoomDetails from "./RoomDetails";
import { RoomDeleteModal } from "../rooms/RoomDeleteModal";
import { useChatMessages } from "../../hooks/useChatMessages";
import { socket } from "../../services/socket";
import { translateMessage } from "../../services/translator";
import { detectMessageLanguage } from "../../services/languageDetector";

export type ChatRoomTourAction = "open-share" | "close-share";

interface ChatRoomProps {
  room: Room;
  user: UserProfile;
  onBack: () => void;
  onUserUpdate: (user: UserProfile | null) => void;
  onRoomDeleted: (roomId: string) => void;
  tourActionRef?: React.MutableRefObject<
    ((action: ChatRoomTourAction) => void) | null
  >;
}

const getPendingMessagesKey = (userId: string): string => {
  return `babel_duo_pending_messages_${userId}`;
};

// Recuperar mensajes pendientes del usuario
const getPendingMessages = (userId: string): Message[] => {
  try {
    const storedMessages = localStorage.getItem(getPendingMessagesKey(userId));

    if (!storedMessages) {
      return [];
    }

    return JSON.parse(storedMessages) as Message[];
  } catch (error) {
    console.error("Error al recuperar mensajes pendientes:", error);
    return [];
  }
};

// Guardar un mensaje pendiente
const savePendingMessage = (message: Message): void => {
  try {
    const pendingMessages = getPendingMessages(message.senderId);

    const messageExists = pendingMessages.some(
      (item) => item.id === message.id,
    );

    if (!messageExists) {
      pendingMessages.push(message);
    }

    localStorage.setItem(
      getPendingMessagesKey(message.senderId),
      JSON.stringify(pendingMessages),
    );
  } catch (error) {
    console.error("Error al guardar el mensaje pendiente:", error);
    throw error;
  }
};

// Eliminar un mensaje después de confirmar su envío
const deletePendingMessage = (userId: string, messageId: string): void => {
  try {
    const pendingMessages = getPendingMessages(userId);

    const updatedMessages = pendingMessages.filter(
      (item) => item.id !== messageId,
    );

    localStorage.setItem(
      getPendingMessagesKey(userId),
      JSON.stringify(updatedMessages),
    );
  } catch (error) {
    console.error("Error al eliminar el mensaje pendiente:", error);
    throw error;
  }
};

export const ChatRoom = ({
  room,
  user,
  onBack,
  onUserUpdate,
  onRoomDeleted,
  tourActionRef,
}: ChatRoomProps) => {
  const {
    messages,
    setMessages,
    inputText,
    setInputText,
    typingUsers,
    setTypingUsers,
    // error,
    setError,
  } = useChatMessages();

  const [loadingAction, setLoadingAction] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const handleTourAction = useCallback(
    (action: "open-share" | "close-share") => {
      if (action === "open-share") {
        setIsShareModalOpen(true);
      }

      if (action === "close-share") {
        setIsShareModalOpen(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (!tourActionRef) return;

    tourActionRef.current = handleTourAction;

    return () => {
      if (tourActionRef.current === handleTourAction) {
        tourActionRef.current = null;
      }
    };
  }, [tourActionRef, handleTourAction]);

  // const [isTTSLoading, setIsTTSLoading] = useState<string | null>(null); // messageId
  const [ttsReadyMap] = useState<Record<string, string>>({}); // messageId -> blobUrl
  const [micStatus, setMicStatus] = useState<
    "prompt" | "granted" | "denied" | "unknown"
  >("unknown");
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);

  // Custom right sidebar and aesthetic styling states modeled after your Canva mock
  const [themeMode, setThemeMode] = useState<"classic" | "modern">("classic");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [copiedCodeFeedback, setCopiedCodeFeedback] = useState(false);
  const [isUpdatingLang, setIsUpdatingLang] = useState(false);

  // Estado para controlar las traducciones
  const translatingMessagesRef = useRef<Set<string>>(new Set());

  // Control de mensajes pendientes de envío
  const pendingMessagesRef = useRef<Set<string>>(new Set());

  // Id de la sala actual
  const roomId = room.id;

  // Enviar un mensaje pendiente al backend
  const sendPendingMessage = useCallback(
    async (message: Message) => {
      if (pendingMessagesRef.current.has(message.id)) return;

      pendingMessagesRef.current.add(message.id);

      try {
        const response = await fetch(`${API_URL}/api/messages`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            roomId: message.roomId,
            senderId: message.senderId,
            clientMessageId: message.clientMessageId,
            senderName: message.senderName,
            senderLanguage: message.senderLanguage,
            text: message.text,
            translations: {},
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "No se pudo enviar el mensaje.");
        }

        // Confirmar el mensaje recibido del servidor
        const createdMessage: Message = {
          ...data.data,
          clientMessageId: message.clientMessageId,
          status: "sent",
        };

        // Reemplazar el mensaje provisional por el confirmado
        setMessages((previousMessages) =>
          previousMessages.map((item) =>
            item.id === message.id ||
            item.clientMessageId === message.clientMessageId
              ? createdMessage
              : item,
          ),
        );

        // Eliminar el mensaje del almacenamiento local
        try {
          deletePendingMessage(message.senderId, message.id);
        } catch (storageError) {
          console.error(
            "El mensaje fue enviado, pero no se pudo limpiar el almacenamiento local:",
            storageError,
          );
        }

        // Informar a los demás usuarios de la sala
        socket.emit("send-message", createdMessage);

        window.dispatchEvent(
          new CustomEvent("babelduo-message-sent", {
            detail: createdMessage,
          }),
        );
      } catch (error) {
        console.error("Error al enviar el mensaje pendiente:", error);

        setMessages((previousMessages) =>
          previousMessages.map((item) =>
            item.id === message.id ? { ...item, status: "error" } : item,
          ),
        );
      } finally {
        pendingMessagesRef.current.delete(message.id);
      }
    },
    [setMessages],
  );

  // Reintentar el envío de mensajes pendientes al entrar a la sala
  useEffect(() => {
    if (!isOnline || !roomId) {
      return;
    }

    const pendingMessages = getPendingMessages(user.id);

    pendingMessages.forEach((message) => {
      if (message.roomId === roomId) {
        void sendPendingMessage(message);
      }
    });
  }, [isOnline, roomId, user.id, sendPendingMessage]);

  // Detectar cambios en la conexión a Internet
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      console.log("Conexión a Internet restablecida.");

      // Recuperar los mensajes pendientes del usuario
      const pendingMessages = getPendingMessages(user.id);

      // Reintentar el envío de los mensajes de esta sala
      pendingMessages.forEach((message) => {
        if (message.roomId === roomId) {
          void sendPendingMessage(message);
        }
      });
    };

    const handleOffline = () => {
      setIsOnline(false);
      console.log("Se perdió la conexión a Internet.");
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [user.id, roomId, sendPendingMessage]);

  // Miembros de la sala
  const [roomMembers, setRoomMembers] = useState<UserProfile[]>([]);
  // Audio Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  const [currentTranscript, setCurrentTranscript] = useState("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingIntervalRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const recognitionRef = useRef<any>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Audio Unlocker for browser policies
    const unlockAudio = () => {
      const audio = new Audio();
      audio.src =
        "data:audio/wav;base64,UklGRigAAABXQVZFWm51bQAAAAADAAEAQO8AAEAfAABAAgAAAgAAAA==";
      audio
        .play()
        .then(() => {
          window.removeEventListener("click", unlockAudio);
          window.removeEventListener("touchstart", unlockAudio);
        })
        .catch(() => {});
    };

    window.addEventListener("click", unlockAudio);
    window.addEventListener("touchstart", unlockAudio);

    return () => {
      window.removeEventListener("click", unlockAudio);
      window.removeEventListener("touchstart", unlockAudio);
    };
  }, []);

  /**
   * Obtiene la información de los usuarios que pertenecen
   * a la sala de conversación a partir de los identificadores
   * almacenados en room.members.
   */
  useEffect(() => {
    const loadRoomMembers = async () => {
      try {
        const response = await fetch(`${API_URL}/api/rooms/${room.id}/members`);

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "No se pudieron cargar los miembros");
        }

        setRoomMembers(data.members);
      } catch (error) {
        console.error("Error al cargar los miembros de la sala:", error);
      }
    };

    loadRoomMembers();
  }, [room.id]);

  // Verifica si el usuario autenticado es el creador de la sala
  const isOwner = room.createdBy === user.id;

  useEffect(() => {
    const isInIframe = window.self !== window.top;
    console.log(
      "Mic system initialized. Context:",
      isInIframe ? "Iframe" : "Main Tab",
    );

    if (navigator.permissions && (navigator.permissions as any).query) {
      navigator.permissions
        .query({ name: "microphone" as any })
        .then((permissionStatus) => {
          setMicStatus(permissionStatus.state as any);
          console.log("Mic status initial state:", permissionStatus.state);
          permissionStatus.onchange = () => {
            console.log("Mic status changed to:", permissionStatus.state);
            setMicStatus(permissionStatus.state as any);
          };
        })
        .catch((e) => {
          console.warn("navigator.permissions.query failed:", e);
          // Don't set to denied automatically, let's keep it unknown
          setMicStatus("unknown");
        });
    }
  }, []);

  const requestMicPermissionManually = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      setMicStatus("granted");
      alert("✅ Micrófono activado con éxito.");
    } catch (err: any) {
      console.error("Manual permission request failed:", err);
      if (
        err.name === "NotAllowedError" ||
        err.name === "PermissionDeniedError"
      ) {
        setMicStatus("denied");
        alert(
          "❌ El permiso fue denegado. Por favor, actívalo en los ajustes de tu navegador.",
        );
      } else {
        alert("❌ No se pudo activar el micrófono: " + err.message);
      }
    }
  };

  /**
   * Mantiene el chat desplazado automáticamente
   * al último mensaje cuando cambia la conversación.
   */
  useEffect(() => {
    if (scrollRef.current)
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  useEffect(() => {
    const handleUserTyping = ({
      userId,
      userName,
    }: {
      userId: string;
      userName: string;
    }) => {
      setTypingUsers((prev) => ({
        ...prev,
        [userId]: userName,
      }));
    };

    const handleUserStopTyping = ({ userId }: { userId: string }) => {
      setTypingUsers((prev) => {
        const updated = { ...prev };

        delete updated[userId];

        return updated;
      });
    };

    socket.on("user-typing", handleUserTyping);
    socket.on("user-stop-typing", handleUserStopTyping);

    return () => {
      socket.off("user-typing", handleUserTyping);
      socket.off("user-stop-typing", handleUserStopTyping);
    };
  }, [setTypingUsers]);

  /**
   * Obtiene la información de los mensajes enviados
   */
  useEffect(() => {
    const loadMessages = async () => {
      try {
        const response = await fetch(`${API_URL}/api/messages/${roomId}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error("Error al cargar los mensajes.");
        }

        // Obtener los mensajes pendientes del usuario
        const localPendingMessages = getPendingMessages(user.id);

        // Conservar únicamente los mensajes de esta sala
        const roomPendingMessages = localPendingMessages.filter(
          (message) => message.roomId === roomId,
        );

        // Combinar el historial del servidor con los mensajes pendientes
        const combinedMessages: Message[] = [...data];

        // Revisar los mensajes pendientes almacenados localmente
        roomPendingMessages.forEach((pendingMessage) => {
          const savedMessage = combinedMessages.find(
            (message) =>
              message.clientMessageId &&
              message.clientMessageId === pendingMessage.clientMessageId,
          );

          if (savedMessage) {
            // El servidor ya tiene el mensaje: eliminar la copia pendiente
            try {
              deletePendingMessage(user.id, pendingMessage.id);
            } catch (error) {
              console.error(
                "No se pudo limpiar el mensaje pendiente sincronizado:",
                error,
              );
            }

            return;
          }

          // Si todavía no está en el servidor, conservarlo en el chat
          combinedMessages.push(pendingMessage);
        });

        // Actualizar el historial una sola vez
        setMessages(combinedMessages);
      } catch (error) {
        console.error("Error al cargar mensajes:", error);
      }
    };

    if (roomId) {
      loadMessages();
    }
  }, [roomId, user.id, setMessages]);

  // Escuchar y solicitar la lista de usuarios conectados
  useEffect(() => {
    const handleOnlineUsers = (users: OnlineUser[]) => {
      setOnlineUsers(users);
    };

    const requestOnlineUsers = () => {
      socket.emit("get-online-users", {
        roomId: room.id,
      });
    };

    socket.on("online-users", handleOnlineUsers);
    socket.on("connect", requestOnlineUsers);

    // Solicitar la lista si Socket.IO ya está conectado
    if (socket.connected) {
      requestOnlineUsers();
    }

    return () => {
      socket.off("online-users", handleOnlineUsers);
      socket.off("connect", requestOnlineUsers);
    };
  }, [room.id]);

  /**
   *Actualizar el idioma del usuario
   * desde los detalles
   */
  const handleUpdateUserLanguage = async (newCode: string) => {
    if (isUpdatingLang) return;

    setIsUpdatingLang(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/${user.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...user,
          language: newCode,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "No fue posible actualizar el idioma");
      }

      // Actualizar la sesión almacenada en el navegador
      localStorage.setItem("babel_duo_user", JSON.stringify(data.user));

      // Actualizar el usuario en toda la aplicación
      onUserUpdate(data.user);
      setRoomMembers((prevMembers) =>
        prevMembers.map((member) =>
          member.id === data.user.id ? { ...member, ...data.user } : member,
        ),
      );
    } catch (error: unknown) {
      console.error("Error al actualizar el idioma:", error);
    } finally {
      setIsUpdatingLang(false);
    }
  };

  /**
   * Maneja el envío de mensajes en
   * tiempo real mediante Socket.io.
   */

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    const text = inputText.trim();

    if (!text || !roomId) return;

    // Detener indicador de escritura
    socket.emit("stop-typing", {
      roomId,
      userId: user.id,
    });

    // Detectar el idioma del mensaje
    let senderLanguage = user.language || "es";

    try {
      const detectedLanguage = await detectMessageLanguage(text);

      if (detectedLanguage) {
        senderLanguage = detectedLanguage;
      }
    } catch (detectionError) {
      console.warn(
        "No se pudo detectar el idioma. Se utilizará el idioma preferido del usuario:",
        detectionError,
      );
    }

    // Generar un identificador único para el mensaje
    const clientMessageId = crypto.randomUUID();

    // Crear un mensaje provisional en el chat
    const pendingMessage: Message = {
      id: clientMessageId,
      clientMessageId: clientMessageId,
      roomId,
      senderId: user.id,
      senderName: user.displayName,
      senderLanguage,
      text,
      translations: {},
      createdAt: new Date().toISOString(),
      readBy: [user.id],
      status: "pending",
    };

    // Guardar el mensaje en el almacenamiento local
    try {
      savePendingMessage(pendingMessage);
    } catch (error) {
      console.error("No se pudo guardar el mensaje pendiente:", error);

      setError(
        "No se pudo guardar el mensaje. Comprueba el almacenamiento del navegador e inténtalo nuevamente.",
      );

      return;
    }
    // Mostrar inmediatamente el mensaje
    setMessages((previousMessages) => [...previousMessages, pendingMessage]);

    // Limpiar el campo de escritura
    setInputText("");

    window.dispatchEvent(
      new CustomEvent("babelduo-message-sent", {
        detail: pendingMessage,
      }),
    );

    // Intentar enviarlo al servidor si hay conexión
    if (navigator.onLine) {
      await sendPendingMessage(pendingMessage);
    } else {
      console.log("Mensaje guardado temporalmente. No hay conexión.");
    }
  };

  const startRecording = async () => {
    const isInIframe = window.self !== window.top;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert(
        "Tu navegador no soporta la grabación de audio o está bloqueada por la configuración de seguridad.",
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      // GRABACIÓN DE AUDIO
      const mimeTypes = ["audio/webm", "audio/ogg", "audio/mp4"];
      const supportedType =
        mimeTypes.find((type) => MediaRecorder.isTypeSupported(type)) || "";

      const mediaRecorder = new MediaRecorder(
        stream,
        supportedType ? { mimeType: supportedType } : {},
      );

      const handleAudioSend = async (audioBlob: Blob) => {
        if (!roomId || audioBlob.size === 0) {
          setError("No se pudo obtener el audio grabado.");
          return;
        }

        // Limitar inicialmente el audio a 5 MB antes de convertirlo a Base64.
        const MAX_AUDIO_SIZE = 5 * 1024 * 1024;

        if (audioBlob.size > MAX_AUDIO_SIZE) {
          setError(
            "El audio supera los 5 MB. Graba un mensaje más corto e inténtalo nuevamente.",
          );
          return;
        }

        try {
          const audioData: string = await new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onloadend = () => {
              if (typeof reader.result === "string") {
                resolve(reader.result);
              } else {
                reject(new Error("No se pudo convertir el audio."));
              }
            };

            reader.onerror = () => {
              reject(new Error("Error al leer el archivo de audio."));
            };

            reader.readAsDataURL(audioBlob);
          });

          const response = await fetch(`${API_URL}/api/messages`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              roomId,
              senderId: user.id,
              senderName: user.displayName,
              senderLanguage: user.language,
              text: "🎤 Mensaje de audio",
              translations: {},
              audioData,
              isAudioTranscription: false,
            }),
          });

          // Leer como texto para evitar errores si el servidor devuelve HTML.
          const responseText = await response.text();

          let data: any;

          try {
            data = JSON.parse(responseText);
          } catch {
            if (response.status === 413) {
              throw new Error(
                "El servidor rechazó el audio porque supera el tamaño permitido.",
              );
            }

            throw new Error(
              `El servidor devolvió una respuesta inesperada (${response.status}).`,
            );
          }

          if (!response.ok) {
            throw new Error(data.message || "No se pudo enviar el audio.");
          }

          const createdMessage: Message = data.data;

          // Mostrar el audio en el chat del remitente.
          setMessages((prev) => [...prev, createdMessage]);

          // Enviar el mensaje a los demás usuarios de la sala.
          socket.emit("send-message", createdMessage);

          window.dispatchEvent(
            new CustomEvent("babelduo-message-sent", {
              detail: createdMessage,
            }),
          );

          console.log("Audio guardado correctamente:", createdMessage);
        } catch (error) {
          console.error("Error al enviar el audio:", error);

          setError(
            error instanceof Error
              ? error.message
              : "No se pudo enviar el audio.",
          );
        }
      };
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        try {
          const audioBlob = new Blob(audioChunksRef.current, {
            type: mediaRecorder.mimeType || supportedType || "audio/webm",
          });

          await handleAudioSend(audioBlob);
        } catch (error) {
          console.error("Error al procesar la grabación:", error);
        } finally {
          stream.getTracks().forEach((track) => track.stop());
          audioChunksRef.current = [];
        }
      };

      mediaRecorder.start();

      // RECONOCIMIENTO DE VOZ LOCAL
      const SpeechRecognition =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();

        recognition.lang = user.language || "es-ES";
        recognition.continuous = true;
        recognition.interimResults = false;

        recognition.onstart = () => {
          console.log("SpeechRecognition iniciado");
        };

        recognition.onerror = (event: any) => {
          console.error("SpeechRecognition error:", event);
        };

        recognition.onend = () => {
          console.log("SpeechRecognition finalizado");
        };

        recognition.onresult = (event: any) => {
          let finalText = "";

          for (let i = 0; i < event.results.length; i++) {
            finalText += event.results[i][0].transcript + " ";
          }

          console.log("RECONOCIMIENTO:", finalText);

          setCurrentTranscript(finalText.trim());
        };

        recognition.start();

        recognitionRef.current = recognition;
      }

      setIsRecording(true);
      setRecordDuration(0);

      recordingIntervalRef.current = setInterval(() => {
        setRecordDuration((prev) => prev + 1);
      }, 1000);
    } catch (err: any) {
      console.error("Mic access denied:", err);

      const isSecurityError =
        err.name === "NotAllowedError" ||
        err.name === "SecurityError" ||
        err.name === "PermissionDeniedError";

      if (isSecurityError) {
        setMicStatus("denied");
      }

      if (isInIframe && isSecurityError) {
        console.warn("Recording blocked by iframe security policy.");
      } else if (isSecurityError) {
        setError(
          "Acceso al micrófono denegado. Revisa los permisos del navegador.",
        );

        setTimeout(() => setError(null), 5000);
      } else {
        alert("No se pudo acceder al micrófono: " + err.message);
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }

    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    setIsRecording(false);

    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
    }

    console.log("Texto reconocido:", currentTranscript);
  };

  /**
   * Convierte una duración en segundos al formato mm:ss.
   */
  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds,
    ).padStart(2, "0")}`;
  };

  const handleSpeak = async (text: string) => {
    try {
      speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);

      utterance.lang = "es-ES";
      utterance.rate = 1;
      utterance.pitch = 1;

      speechSynthesis.speak(utterance);
    } catch (err) {
      console.error("TTS failed:", err);
    }
  };

  const handleTyping = () => {
    socket.emit("typing", {
      roomId,
      userId: user.id,
      userName: user.displayName,
    });
  };

  const handleStopTyping = () => {
    socket.emit("stop-typing", {
      roomId,
      userId: user.id,
    });
  };

  // const playReadyAudio = (messageId: string) => {
  //   const url = ttsReadyMap[messageId];
  //   if (!url) return;

  //   const audio = new Audio(url);
  //   audio.play().catch((err) => {
  //     console.error("Manual play failed:", err);
  //     if (err.name === "NotAllowedError") {
  //       alert("Haz clic una vez en la página y vuelve a intentar el sonido.");
  //     }
  //   });
  // };

  // Se ejecuta cuando se pulsa la papelera del Header
  const handleDeleteRoom = () => {
    setIsDeleteModalOpen(true);
  };

  // Hace la petición DELETE al backend
  const deleteRoom = async (roomId: string, userId: string) => {
    const response = await fetch(`${API_URL}/api/rooms/${roomId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "No se pudo eliminar la sala");
    }

    return data;
  };

  const confirmDeleteRoom = async () => {
    setLoadingAction(true);

    try {
      await deleteRoom(room.id, user.id);

      // RoomList que esta sala fue eliminada
      onRoomDeleted(room.id);

      // Cerrar el modal
      setIsDeleteModalOpen(false);

      // Volver al listado
      onBack();
    } catch (error: any) {
      alert(error.message || "Error al eliminar la sala");
    } finally {
      setLoadingAction(false);
    }
  };

  const handleLeaveRoom = async () => {
    if (
      !window.confirm(
        "¿Estás seguro de que deseas salir de esta sala? Ya no tendrás acceso a menos que uses el código de invitación de nuevo.",
      )
    ) {
      return;
    }

    setLoadingAction(true);

    try {
      const response = await fetch(`${API_URL}/api/rooms/${room.id}/leave`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "No fue posible salir de la sala.");
      }

      console.log("Sala abandonada correctamente:", data);

      onBack();
    } catch (err: any) {
      console.error("Error leaving room:", err);
      alert(err.message || "Error al salir de la sala");
    } finally {
      setLoadingAction(false);
    }
  };

  const handleSendInviteCodeToChat = () => {
    if (!roomId) return;
    socket.emit("send-message", {
      roomId: roomId,
      senderId: user.id,
      senderName: user.displayName,
      senderLanguage: user.language,
      text: `🎟️ ¡SALA DE CHAT! El código de invitación para unirse a esta conversación es: ${room.inviteCode || room.id}. Compártelo con quienes quieras traducir en tiempo real.`,
    });
  };

  const getTranslation = useCallback(
    async (message: Message) => {
      // No traducir mensajes que todavía no han sido enviados
      if (message.status === "pending" || message.status === "error") {
        return;
      }

      const sourceLanguage = message.senderLanguage || "es";
      const targetLanguage = user.language || "es";

      // No traducir si el mensaje ya está en el idioma configurado
      if (sourceLanguage === targetLanguage) return;

      // No traducir si ya existe una traducción guardada
      if (message.translations?.[targetLanguage]) return;

      // Identificar cada traducción por mensaje e idioma de destino
      const translationKey = `${message.id}-${targetLanguage}`;

      // Evitar traducciones duplicadas simultáneamente
      if (translatingMessagesRef.current.has(translationKey)) return;

      translatingMessagesRef.current.add(translationKey);

      try {
        // Traducir el mensaje
        const translatedText = await translateMessage(
          message.text,
          sourceLanguage,
          targetLanguage,
        );

        console.log("========== TRADUCCIÓN GENERADA ==========");
        console.log("Mensaje original:", message.text);
        console.log("Idioma de origen:", sourceLanguage);
        console.log("Idioma de destino:", targetLanguage);
        console.log("Texto traducido:", translatedText);
        console.log("=========================================");

        // Guardar la traducción en el backend
        const response = await fetch(
          `${API_URL}/api/messages/${message.id}/translation`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              userId: user.id,
              targetLanguage,
              translatedText,
            }),
          },
        );

        if (!response.ok) {
          throw new Error("No se pudo guardar la traducción.");
        }

        // Actualizar el mensaje sin crear un registro nuevo
        setMessages((previousMessages) =>
          previousMessages.map((item) =>
            item.id === message.id
              ? {
                  ...item,
                  translations: {
                    ...item.translations,
                    [targetLanguage]: translatedText,
                  },
                }
              : item,
          ),
        );
      } catch (error) {
        console.error("Error al traducir el mensaje:", error);

        setError(
          error instanceof Error
            ? error.message
            : "No se pudo traducir el mensaje.",
        );
      } finally {
        // Liberar el control de traducción
        translatingMessagesRef.current.delete(translationKey);
      }
    },
    [user.id, user.language, setError, setMessages],
  );

  // Recibir mensajes nuevos mediante Socket.IO
  useEffect(() => {
    const handleReceiveMessage = (message: Message) => {
      console.log("📩 Mensaje recibido:", message);

      setMessages((previousMessages) => {
        // Evitar agregar el mismo mensaje dos veces
        const alreadyExists = previousMessages.some(
          (item) =>
            item.id === message.id ||
            (item.clientMessageId &&
              message.clientMessageId &&
              item.clientMessageId === message.clientMessageId),
        );

        if (alreadyExists) {
          return previousMessages;
        }

        return [...previousMessages, message];
      });

      // Intentar traducir automáticamente el mensaje recibido
      void getTranslation(message);
    };

    socket.on("receive-message", handleReceiveMessage);

    return () => {
      socket.off("receive-message", handleReceiveMessage);
    };
  }, [getTranslation, setMessages]);

  // Traducir automáticamente los mensajes existentes,
  // los mensajes propios y los nuevos cuando cambia el idioma.
  useEffect(() => {
    messages.forEach((message) => {
      void getTranslation(message);
    });
  }, [messages, user.language, getTranslation]);

  return (
    <div className="flex-1 flex flex-row h-full overflow-hidden bg-white">
      {/* Área principal donde se muestra la conversación activa */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        <AnimatePresence>
          {/* Modal para compartir la sala */}
          <ShareRoomModal
            isOpen={isShareModalOpen}
            room={room}
            onClose={() => setIsShareModalOpen(false)}
            onSendInviteCode={handleSendInviteCodeToChat}
          />
        </AnimatePresence>

        {/* Header del chat */}
        <ChatHeader
          room={room}
          onlineUsers={onlineUsers}
          isOwner={isOwner}
          isSidebarOpen={isSidebarOpen}
          loadingAction={loadingAction}
          onBack={onBack}
          onShare={() => setIsShareModalOpen(true)}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          onDeleteRoom={handleDeleteRoom}
          onLeaveRoom={handleLeaveRoom}
        />

        {/* Modal para compartir la sala */}
        <RoomDeleteModal
          isOpen={isDeleteModalOpen}
          loading={loadingAction}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={confirmDeleteRoom}
        />

        {/* Mensajes */}
        <ChatMessages
          messages={messages}
          user={user}
          roomMembers={roomMembers}
          themeMode="classic"
          scrollRef={scrollRef}
          ttsReadyMap={ttsReadyMap}
          isTTSLoading={null}
          getTranslation={getTranslation}
          handleSpeak={handleSpeak}
        />

        {/* const color = getUserColor(msg.senderId); */}
        {/* Typing Indicator */}
        <AnimatePresence>
          {Object.keys(typingUsers).length > 0 && (
            <motion.div className="px-6 py-1 bg-white/70 backdrop-blur-sm text-[10px] text-gray-500 italic select-none">
              {Object.values(typingUsers).join(", ")} está escribiendo...
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Input Drawer styled like WhatsApp Input Dock */}
        <div>
          {window.self !== window.top ? (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              className="mb-2 p-2.5 bg-[#e1f3ff] border border-sky-100 rounded-xl flex items-start gap-2.5 text-sky-950 text-xs"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#0a3d70]" />
              <div className="flex-1">
                <p className="font-bold mb-0.5">
                  Casi listo para traducir voz...
                </p>
                <p className="leading-relaxed mb-1.5 opacity-80 text-[10px]">
                  Los navegadores bloquean el micrófono en previsualizaciones.
                  Abre la app en su propia pestaña para hablar:
                </p>
                <button
                  onClick={() => window.open(window.location.href, "_blank")}
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-[#0a3d70] hover:bg-[#082a4d] text-white rounded-lg font-bold transition-all text-[9px]"
                >
                  <Share2 className="w-2.5 h-2.5" />
                  ABRIR EN PESTAÑA NUEVA
                </button>
              </div>
            </motion.div>
          ) : (
            micStatus === "denied" && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                className="mb-2 p-2.5 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2.5 text-red-950 text-xs"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-600" />
                <div className="flex-1">
                  <p className="font-bold mb-0.5">
                    Permiso del Micrófono Denegado
                  </p>
                  <p className="leading-relaxed opacity-80 text-[10px] mb-2">
                    Desbloquea pulsando el candado 🔒 en tu navegador y permite
                    el micrófono.
                  </p>
                  <button
                    onClick={requestMicPermissionManually}
                    className="px-3 py-1 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 transition-all text-[10px]"
                  >
                    Reintentar
                  </button>
                </div>
              </motion.div>
            )
          )}

          {/* Campo para escribir y enviar mensajes */}
          <ChatInput
            inputText={inputText}
            setInputText={setInputText}
            handleSendMessage={handleSendMessage}
            loadingAction={loadingAction}
            onTyping={handleTyping}
            onStopTyping={handleStopTyping}
            isOnline={isOnline}
            isRecording={isRecording}
            recordDuration={recordDuration}
            startRecording={startRecording}
            stopRecording={stopRecording}
            formatDuration={formatDuration}
          />
        </div>
      </div>

      {/* Panel lateral derecho con detalles de la sala */}
      <RoomDetails
        isOpen={isSidebarOpen}
        room={room}
        user={user}
        roomMembers={roomMembers}
        isOwner={isOwner}
        themeMode={themeMode}
        setThemeMode={setThemeMode}
        isUpdatingLang={isUpdatingLang}
        handleUpdateUserLanguage={handleUpdateUserLanguage}
        copiedCodeFeedback={copiedCodeFeedback}
        setCopiedCodeFeedback={setCopiedCodeFeedback}
        loadingAction={loadingAction}
        handleDeleteRoom={handleDeleteRoom}
        handleLeaveRoom={handleLeaveRoom}
        onClose={() => setIsSidebarOpen(false)}
      />
    </div>
  );
};
