/**
 * Room Controller — Request Handling Layer
 * -------------------------------------------
 */

const roomService = require("../services/roomService");

/**
 * POST /api/rooms
 * Restricted to Admins.
 */
const createRoom = async (req, res, next) => {
  try {
    const { name, type, capacity, location } = req.body;

    if (!name || !type || capacity === undefined) {
      return res.status(400).json({
        success: false,
        message: "name, type, and capacity are required",
      });
    }

    const newRoom = await roomService.createRoom({
      name,
      type,
      capacity,
      location,
    });

    return res.status(201).json({
      success: true,
      message: "Room created successfully",
      data: newRoom,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/rooms/:roomId
 */
const deleteRoom = async (req, res, next) => {
  try {
    await roomService.deleteRoom(req.params.roomId);
    return res.status(200).json({ success: true, message: "Room deleted" });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/rooms
 * Available to all approved users.
 */
const getAllRooms = async (_req, res, next) => {
  try {
    const rooms = await roomService.getAllRooms();
    return res.status(200).json({
      success: true,
      data: rooms,
      count: rooms.length,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/rooms/available
 * Query: ?date=YYYY-MM-DD&timeSlot=9:00 AM - 11:00 AM
 */
const getAvailableRooms = async (req, res, next) => {
  try {
    const { date, timeSlot } = req.query;
    if (!date || !timeSlot) {
      return res.status(400).json({ success: false, message: "Date and timeSlot are required to check availability." });
    }
    const rooms = await roomService.getAvailableRooms(date, timeSlot);
    return res.status(200).json({ success: true, count: rooms.length, data: rooms });
  } catch (error) {
    return next(error);
  }
};

const updateRoom = async (req, res, next) => {
  try {
    const { roomId } = req.params;
    const { name, type, capacity, location } = req.body;
    const room = await roomService.updateRoom(roomId, { name, type, capacity, location });
    return res.status(200).json({ success: true, message: "Room updated successfully", data: room });
  } catch (error) {
    return next(error);
  }
};

module.exports = { createRoom, getAllRooms, deleteRoom, getAvailableRooms, updateRoom };
