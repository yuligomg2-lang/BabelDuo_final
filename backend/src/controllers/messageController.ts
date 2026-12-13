import type { Request, Response } from "express";
import mongoose from "mongoose";
import Message from "../models/Message.js";
import Room from "../models/Room.js";
import User from "../models/User.js";

// Método para obtener los mensajes de una sala
export const getMessagesByRoom = async (req: Request, res: Response) => {
  try {
    const { roomId } = req.params;

    // Verificar que se haya enviado el ID de la sala
    if (!roomId) {
      return res.status(400).json({
        message: "El ID de la sala es obligatorio",
      });
    }

    // Verificar que el ID tenga un formato válido
    if (!mongoose.Types.ObjectId.isValid(roomId)) {
      return res.status(400).json({
        message: "El ID de la sala no es válido.",
      });
    }

    // Buscar los mensajes de la sala
    const messages = await Message.find({
      roomId,
    }).sort({ createdAt: 1 });

    // Adaptar los mensajes al formato que utiliza frontend
    const formattedMessages = messages.map((message) => ({
      id: message._id.toString(),
      roomId: message.roomId.toString(),
      senderId: message.senderId.toString(),
      clientMessageId: message.clientMessageId,
      senderName: message.senderName,
      senderLanguage: message.senderLanguage,
      text: message.text,
      translations: Object.fromEntries(message.translations),
      createdAt: message.createdAt,
      readBy: message.readBy,
      audioData: message.audioData,
      isAudioTranscription: message.isAudioTranscription,
    }));

    // Devolver los mensajes
    return res.status(200).json(formattedMessages);
  } catch (error) {
    console.error("Error al obtener los mensajes de la sala:", error);

    return res.status(500).json({
      message: "Error interno del servidor.",
    });
  }
};

// Método para crear un mensaje
export const createMessage = async (req: Request, res: Response) => {
  try {
    // Obtener los datos enviados por el frontend
    const {
      roomId,
      senderId,
      clientMessageId,
      senderName,
      senderLanguage,
      text,
      translations,
      audioData,
      isAudioTranscription,
    } = req.body;

    // Válidar los datos obligatorios
    if (!roomId || !senderId || !senderName || !text) {
      return res.status(400).json({
        message:
          "El ID de la sala, el usuario, el nombre del remitente y el texto son obligatorios.",
      });
    }

    // Verificar que roomId y senderId tengan un formato válido
    if (
      !mongoose.Types.ObjectId.isValid(roomId) ||
      !mongoose.Types.ObjectId.isValid(senderId)
    ) {
      return res.status(400).json({
        message: "EL ID de la sala o del usuario no es válido.",
      });
    }

    // Buscar la sala
    const room = await Room.findById(roomId);

    if (!room) {
      return res.status(404).json({
        message: "la sala no exite.",
      });
    }

    // Buscar el usuario
    const user = await User.findById(senderId);

    if (!user) {
      return res.status(404).json({
        message: "El usuario no exite",
      });
    }

    // Verificar que el usuario pertenezca a la sala
    const isMember = room.members.some(
      (member) => member.toString() === senderId,
    );

    if (!isMember) {
      return res.status(403).json({
        message: "El usuario no pertenece a esta sala.",
      });
    }

    // Comprobar si el mensaje ya fue registrado
    if (clientMessageId) {
      const existingMessage = await Message.findOne({
        senderId,
        clientMessageId,
      });

      if (existingMessage) {
        const formattedMessage = {
          id: existingMessage._id.toString(),
          roomId: existingMessage.roomId.toString(),
          senderId: existingMessage.senderId.toString(),
          senderName: existingMessage.senderName,
          senderLanguage: existingMessage.senderLanguage,
          text: existingMessage.text,
          translations: Object.fromEntries(existingMessage.translations),
          createdAt: existingMessage.createdAt.toISOString(),
          readBy: existingMessage.readBy.map((userId) => userId.toString()),
          audioData: existingMessage.audioData,
          isAudioTranscription: existingMessage.isAudioTranscription,
        };

        return res.status(200).json({
          message: "El mensaje ya había sido registrado.",
          data: formattedMessage,
        });
      }
    }

    // Crear el mensaje
    const newMessage = await Message.create({
      roomId,
      senderId,
      clientMessageId,
      senderName: senderName.trim(),
      senderLanguage: senderLanguage || "es",
      text: text.trim(),
      translations: translations || {},
      readBy: [senderId],
      audioData,
      isAudioTranscription: Boolean(isAudioTranscription),
    });

    // Adaptar el mensaje al formato que usa el frontend
    const formattedMessage = {
      id: newMessage._id.toString(),
      roomId: newMessage.roomId.toString(),
      senderId: newMessage.senderId.toString(),
      clientMessageId: newMessage.clientMessageId,
      senderName: newMessage.senderName,
      senderLanguage: newMessage.senderLanguage,
      text: newMessage.text,
      translations: Object.fromEntries(newMessage.translations),
      createdAt: newMessage.createdAt.toISOString(),
      readBy: newMessage.readBy.map((userId) => userId.toString()),
      audioData: newMessage.audioData,
      isAudioTranscription: newMessage.isAudioTranscription,
    };

    // Devolver el mensaje creado
    return res.status(201).json({
      message: "mensaje creado correctamente.",
      data: formattedMessage,
    });
  } catch (error: unknown) {
    console.error("Error al crear el mensaje.", error);

    // Comprobar si MongoDB detectó un mensaje duplicado
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === 11000
    ) {
      const { senderId, clientMessageId, roomId } = req.body;

      if (senderId && clientMessageId && roomId) {
        const existingMessage = await Message.findOne({
          senderId,
          clientMessageId,
          roomId,
        });

        if (existingMessage) {
          const formattedMessage = {
            id: existingMessage._id.toString(),
            roomId: existingMessage.roomId.toString(),
            senderId: existingMessage.senderId.toString(),
            clientMessageId: existingMessage.clientMessageId,
            senderName: existingMessage.senderName,
            senderLanguage: existingMessage.senderLanguage,
            text: existingMessage.text,
            translations: Object.fromEntries(existingMessage.translations),
            createdAt: existingMessage.createdAt.toISOString(),
            readBy: existingMessage.readBy.map((userId) => userId.toString()),
            audioData: existingMessage.audioData,
            isAudioTranscription: existingMessage.isAudioTranscription,
          };

          return res.status(200).json({
            message: "El mensaje ya había sido registrado.",
            data: formattedMessage,
          });
        }
      }
    }

    const errorMessage =
      error instanceof Error
        ? error.message
        : "Error desconocido al crear el mensaje.";

    return res.status(500).json({
      message: "Error interno del servidor.",
      detail: errorMessage,
    });
  }
};

// Método para marcar como leídos los mensajes de una sala
export const markMessagesAsRead = async (req: Request, res: Response) => {
  try {
    const { roomId } = req.params;
    const { userId } = req.body;

    // Validar datos obligatorios
    if (!roomId || !userId) {
      return res.status(400).json({
        message: "El ID de la sala y el usuario son obligatorios.",
      });
    }

    // Validar ObjectId
    if (
      !mongoose.Types.ObjectId.isValid(roomId) ||
      !mongoose.Types.ObjectId.isValid(userId)
    ) {
      return res.status(400).json({
        message: "El ID de la sala o del usuario no es válido.",
      });
    }

    // Verificar que la sala exista
    const room = await Room.findById(roomId);

    if (!room) {
      return res.status(404).json({
        message: "La sala no existe.",
      });
    }

    // Verificar que el usuario pertenezca a la sala
    const isMember = room.members.some(
      (member) => member.toString() === userId,
    );

    if (!isMember) {
      return res.status(403).json({
        message: "El usuario no pertenece a esta sala.",
      });
    }

    // Agregar el usuario a readBy de los mensajes
    // que todavía no haya leído.
    await Message.updateMany(
      {
        roomId,
        senderId: { $ne: userId },
        readBy: { $ne: userId },
      },
      {
        $addToSet: {
          readBy: userId,
        },
      },
    );

    return res.status(200).json({
      message: "Mensajes marcados como leídos.",
    });
  } catch (error) {
    console.error("Error al marcar mensajes como leídos:", error);

    return res.status(500).json({
      message: "Error interno del servidor.",
    });
  }
};

// Método para guardar la traducción de un mensaje
export const saveMessageTranslation = async (req: Request, res: Response) => {
  try {
    const { messageId } = req.params;
    const { userId, targetLanguage, translatedText } = req.body;

    // Validar datos obligatorios
    if (!messageId || !userId || !targetLanguage || !translatedText?.trim()) {
      return res.status(400).json({
        message: "Los datos de la traducción son obligatorios.",
      });
    }

    // Validar identificadores
    if (
      !mongoose.Types.ObjectId.isValid(messageId) ||
      !mongoose.Types.ObjectId.isValid(userId)
    ) {
      return res.status(400).json({
        message: "El ID del mensaje o del usuario no es válido.",
      });
    }

    // Buscar el mensaje
    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({
        message: "El mensaje no existe.",
      });
    }

    // Verificar que el usuario pertenezca a la sala
    const room = await Room.findById(message.roomId);

    if (!room) {
      return res.status(404).json({
        message: "La sala no existe.",
      });
    }

    const isMember = room.members.some(
      (member) => member.toString() === userId,
    );

    if (!isMember) {
      return res.status(403).json({
        message: "El usuario no pertenece a esta sala.",
      });
    }

    // Guardar la traducción sin eliminar las anteriores
    message.set(`translations.${targetLanguage}`, translatedText.trim());

    await message.save();

    return res.status(200).json({
      message: "Traducción guardada correctamente.",
      data: {
        id: message._id.toString(),
        translations: Object.fromEntries(message.translations),
      },
    });
  } catch (error) {
    console.error("Error al guardar la traducción:", error);

    return res.status(500).json({
      message: "Error interno del servidor.",
    });
  }
};
