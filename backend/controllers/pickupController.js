
const mongoose = require('mongoose');
const PickupRequest = require('../models/PickupRequest');
const ScrapListing = require('../models/ScrapListing');
const ScrapCategory = require('../models/ScrapCategory');
const Transaction = require('../models/Transaction');
const Wallet = require('../models/Wallet');
const { successResponse, errorResponse } = require('../utils/responseHelper');

// Check whether an agent owns the pickup.
// Admins can still manage pickups through admin routes.
const checkAgentOwnership = (pickup, req, res) => {
  if (
    req.user.role === 'agent' &&
    (!pickup.agent || pickup.agent.toString() !== req.user.id)
  ) {
    errorResponse(res, 'You are not assigned to this pickup', 403);
    return false;
  }

  return true;
};

// @desc Get pickups for logged-in customer
const getMyPickups = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const total = await PickupRequest.countDocuments({
      customer: req.user.id,
    });

    const pickups = await PickupRequest.find({
      customer: req.user.id,
    })
      .populate('agent', 'name phone')
      .populate({
        path: 'listing',
        populate: {
          path: 'items.category',
          select: 'name pricePerKg',
        },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return successResponse(
      res,
      {
        pickups,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      },
      'Pickups retrieved successfully'
    );
  } catch (error) {
    next(error);
  }
};

// @desc Get pickups assigned to logged-in agent
const getAgentPickups = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = { agent: req.user.id };

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const total = await PickupRequest.countDocuments(filter);

    const pickups = await PickupRequest.find(filter)
      .populate('customer', 'name phone email')
      .populate({
        path: 'listing',
        populate: {
          path: 'items.category',
          select: 'name pricePerKg unit',
        },
      })
      .sort({ scheduledDate: 1 })
      .skip(skip)
      .limit(limit);

    return successResponse(
      res,
      {
        pickups,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      },
      'Agent pickups retrieved successfully'
    );
  } catch (error) {
    next(error);
  }
};

// @desc Find available pickups matching selected materials
// @route GET /api/pickups/available
const getAvailablePickups = async (req, res, next) => {
  try {
    const categories = req.query.categories
      ? req.query.categories.split(',').filter(Boolean)
      : [];

    if (categories.length === 0) {
      return errorResponse(
        res,
        'Please select at least one material category',
        400
      );
    }

    const invalidIds = categories.some(
      (id) => !mongoose.Types.ObjectId.isValid(id)
    );

    if (invalidIds) {
      return errorResponse(res, 'Invalid category ID', 400);
    }

    const activeCategories = await ScrapCategory.find({
      _id: { $in: categories },
      isActive: true,
    }).select('_id');

    const activeCategoryIds = activeCategories.map((category) =>
      category._id.toString()
    );

    if (activeCategoryIds.length === 0) {
      return errorResponse(
        res,
        'No active selected categories were found',
        400
      );
    }

    // Only requests that have not been claimed by another agent.
    const available = await PickupRequest.find({
      status: 'assigned',
      $or: [
        { agent: null },
        { agent: { $exists: false } },
      ],
    })
      .populate('customer', 'name phone')
      .populate({
        path: 'listing',
        match: { status: { $in: ['pending', 'confirmed'] } },
        populate: {
          path: 'items.category',
          select: 'name pricePerKg unit',
        },
      })
      .sort({ scheduledDate: 1 });

    // Keep listings containing at least one selected material.
    const matchingPickups = available.filter((pickup) => {
      if (!pickup.listing) return false;

      return pickup.listing.items.some((item) => {
        return (
          item.category &&
          activeCategoryIds.includes(item.category._id.toString())
        );
      });
    });

    return successResponse(
      res,
      { pickups: matchingPickups },
      'Available matching pickups retrieved successfully'
    );
  } catch (error) {
    next(error);
  }
};

// @desc Agent accepts an available pickup
// @route POST /api/pickups/:id/accept
const acceptPickup = async (req, res, next) => {
  try {
    const pickup = await PickupRequest.findOneAndUpdate(
      {
        _id: req.params.id,
        status: 'assigned',
        $or: [
          { agent: null },
          { agent: { $exists: false } },
        ],
      },
      {
        $set: {
          agent: req.user.id,
          status: 'accepted',
        },
      },
      { new: true, runValidators: true }
    )
      .populate('customer', 'name phone email')
      .populate({
        path: 'listing',
        populate: {
          path: 'items.category',
          select: 'name pricePerKg unit',
        },
      });

    if (!pickup) {
      return errorResponse(
        res,
        'This pickup is no longer available. Another agent may have accepted it.',
        409
      );
    }

    return successResponse(
      res,
      { pickup },
      'Pickup accepted and assigned successfully'
    );
  } catch (error) {
    next(error);
  }
};

// @desc Get a single pickup request
const getPickupById = async (req, res, next) => {
  try {
    const pickup = await PickupRequest.findById(req.params.id)
      .populate('customer', 'name email phone addresses')
      .populate('agent', 'name email phone')
      .populate({
        path: 'listing',
        populate: {
          path: 'items.category',
          select: 'name description pricePerKg unit',
        },
      });

    if (!pickup) {
      return errorResponse(res, 'Pickup request not found', 404);
    }

    if (!checkAgentOwnership(pickup, req, res)) return;

    return successResponse(
      res,
      { pickup },
      'Pickup request retrieved successfully'
    );
  } catch (error) {
    next(error);
  }
};

// @desc Update pickup status
const updateStatus = async (req, res, next) => {
  try {
    const { status, agentNotes } = req.body;

    const validStatuses = [
      'assigned',
      'accepted',
      'on_the_way',
      'arrived',
      'scrap_collected',
      'completed',
      'cancelled',
    ];

    if (!validStatuses.includes(status)) {
      return errorResponse(res, 'Invalid status value', 400);
    }

    const pickup = await PickupRequest.findById(req.params.id);

    if (!pickup) {
      return errorResponse(res, 'Pickup request not found', 404);
    }

    if (!checkAgentOwnership(pickup, req, res)) return;

    pickup.status = status;

    if (agentNotes) {
      pickup.agentNotes = agentNotes;
    }

    if (status === 'completed') {
      pickup.completedAt = new Date();

      await ScrapListing.findByIdAndUpdate(pickup.listing, {
        status: 'completed',
      });
    }

    if (status === 'scrap_collected' && pickup.actualValue) {
      await Transaction.create({
        customer: pickup.customer,
        pickupRequest: pickup._id,
        type: 'credit',
        amount: pickup.actualValue,
        description: `Payment for scrap collected from pickup #${pickup._id}`,
        status: 'completed',
      });

      await Wallet.findOneAndUpdate(
        { user: pickup.customer },
        { $inc: { balance: pickup.actualValue } },
        { new: true, upsert: true }
      );

      await ScrapListing.findByIdAndUpdate(pickup.listing, {
        status: 'collected',
      });
    }

    await pickup.save();

    return successResponse(
      res,
      { pickup },
      'Pickup status updated successfully'
    );
  } catch (error) {
    next(error);
  }
};

// @desc Agent updates actual weight and calculates value
const updateWeight = async (req, res, next) => {
  try {
    const { actualWeight } = req.body;

    if (!actualWeight || actualWeight <= 0) {
      return errorResponse(res, 'Valid actual weight is required', 400);
    }

    const pickup = await PickupRequest.findById(req.params.id).populate({
      path: 'listing',
      populate: {
        path: 'items.category',
        select: 'pricePerKg',
      },
    });

    if (!pickup) {
      return errorResponse(res, 'Pickup request not found', 404);
    }

    if (!checkAgentOwnership(pickup, req, res)) return;

    let totalPricePerKg = 0;
    let categoryCount = 0;

    if (pickup.listing && pickup.listing.items) {
      pickup.listing.items.forEach((item) => {
        if (item.category && item.category.pricePerKg) {
          totalPricePerKg += item.category.pricePerKg;
          categoryCount++;
        }
      });
    }

    const avgPricePerKg =
      categoryCount > 0 ? totalPricePerKg / categoryCount : 0;

    const actualValue = actualWeight * avgPricePerKg;

    pickup.actualWeight = actualWeight;
    pickup.actualValue = actualValue;

    await pickup.save();

    return successResponse(
      res,
      { pickup },
      'Actual weight and value updated successfully'
    );
  } catch (error) {
    next(error);
  }
};

// @desc Agent uploads verification images
const uploadVerificationImages = async (req, res, next) => {
  try {
    const pickup = await PickupRequest.findById(req.params.id);

    if (!pickup) {
      return errorResponse(res, 'Pickup request not found', 404);
    }

    if (!checkAgentOwnership(pickup, req, res)) return;

    if (!req.files || req.files.length === 0) {
      return errorResponse(res, 'No images uploaded', 400);
    }

    const imagePaths = req.files.map(
      (file) => `/uploads/${file.filename}`
    );

    pickup.verificationImages.push(...imagePaths);

    await pickup.save();

    return successResponse(
      res,
      { verificationImages: pickup.verificationImages },
      'Verification images uploaded successfully'
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyPickups,
  getAgentPickups,
  getAvailablePickups,
  acceptPickup,
  getPickupById,
  updateStatus,
  updateWeight,
  uploadVerificationImages,
};
