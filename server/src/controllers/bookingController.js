/**
 * Booking Controller
 */
const bookingService = require("../services/bookingService");

const createBooking = async (req, res, next) => {
  try {
    const { roomId, date, timeSlot, purpose, eFormDetails } = req.body;
    
    // Extract strict context from token 
    const userId = req.user.uid;
    const userRole = req.userRole;

    if (!roomId || !date || !timeSlot) {
      return res.status(400).json({
        success: false,
        message: "roomId, date, and timeSlot are required."
      });
    }

    const booking = await bookingService.createBooking(userId, userRole, {
      roomId,
      date,
      timeSlot,
      purpose,
      eFormDetails
    });

    return res.status(201).json({
      success: true,
      message: "Booking submitted successfully and is pending approval.",
      data: booking
    });
  } catch (error) {
    return next(error);
  }
};

const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getMyBookings(req.user.uid);
    return res.status(200).json({
      success: true,
      data: bookings,
      count: bookings.length
    });
  } catch (error) {
    return next(error);
  }
};

const getAllBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getAllBookings();
    return res.status(200).json({
      success: true,
      data: bookings,
      count: bookings.length
    });
  } catch (error) {
    return next(error);
  }
};

const getPendingBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getPendingBookings();
    return res.status(200).json({
      success: true,
      data: bookings,
      count: bookings.length
    });
  } catch (error) {
    return next(error);
  }
};

const getBusySlots = async (req, res, next) => {
  try {
    const { roomId, date } = req.query;
    if (!roomId || !date) return res.json({ success: true, busySlots: [] });
    // Fetch busy slots from backend Service
    const busySlots = await bookingService.getBusySlots(roomId, date);
    return res.status(200).json({ success: true, busySlots });
  } catch (error) {
    return next(error);
  }
};

module.exports = { createBooking, getMyBookings, getAllBookings, getPendingBookings, getBusySlots };
