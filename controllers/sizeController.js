const SizeProfile = require('../models/SizeProfile');
// const { convertToCM } = require('../utils/sizeConverter'); 

// Add new Size Profile
const addSizeProfile = async (req, res) => {
  try {
    const {
      profileName,
      gender,
      sizeUnit,
      chest,
      shoulder,
      armLength,
      armFit,
      neck,
      height,
      weight,
      waist,
      hips,
      inseam,
      thigh,
      rise,
      shoeSize,
      shoeSizeUnit,
    } = req.body;

    const userId = req.user.id;

    // Basic validation
    if (!profileName || !sizeUnit) {
      return res.status(400).json({ error: 'Profile name and size unit are required' });
    }

    // Create record
    const sizeProfile = await SizeProfile.create({
      userId,
      profileName,
      gender,
      sizeUnit,
      chest,
      shoulder,
      armLength,
      armFit,
      neck,
      height,
      weight,
      waist,
      hips,
      inseam,
      thigh,
      rise,
      shoeSize,
      shoeSizeUnit,
    });

    res.status(201).json({
      message: 'Size profile added successfully',
      sizeProfile,
    });
  } catch (err) {
    console.error('Error adding size profile:', err);
    res.status(500).json({ error: 'Server error adding size profile' });
  }
};

// Get all profiles for the logged-in user
const getSizeProfiles = async (req, res) => {
  try {
    const userId = req.params.id;
    const sizeProfiles = await SizeProfile.findAll({ where: { userId } });
    res.json({ sizeProfiles });
  } catch (err) {
    console.error('Error fetching size profiles:', err);
    res.status(500).json({ error: 'Server error fetching size profiles' });
  }
};

// Update existing size profile
const updateSizeProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const sizeProfile = await SizeProfile.findOne({ where: { id, userId } });
    if (!sizeProfile) {
      return res.status(404).json({ error: 'Size profile not found' });
    }

    await sizeProfile.update(req.body); // updates all provided fields dynamically

    res.json({ message: 'Size profile updated successfully', sizeProfile });
  } catch (err) {
    console.error('Error updating size profile:', err);
    res.status(500).json({ error: 'Server error updating size profile' });
  }
};

//   Delete size profile
const deleteSizeProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const sizeProfile = await SizeProfile.findOne({ where: { id, userId } });
    if (!sizeProfile) {
      return res.status(404).json({ error: 'Size profile not found' });
    }

    await sizeProfile.destroy();
    res.json({ message: 'Size profile deleted successfully' });
  } catch (err) {
    console.error('Error deleting size profile:', err);
    res.status(500).json({ error: 'Server error deleting size profile' });
  }
};

module.exports = {
  addSizeProfile,
  getSizeProfiles,
  updateSizeProfile,
  deleteSizeProfile,
};