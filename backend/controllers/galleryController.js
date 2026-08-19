const Gallery = require('../models/Gallery');
const { cloudinary } = require('../config/cloudinary');
const mongoose = require('mongoose');
const { generateUniqueSlug } = require('../utils/slugify');

// @desc    Get all gallery items with filtering
// @route   GET /api/gallery
// @access  Public
const getGalleryItems = async (req, res) => {
  try {
    const { category, limit = 12, page = 1, sort = '-date' } = req.query;
    
    // Build query
    const query = { 
      isActive: true,
      title: { $ne: 'Category Placeholder' } // Exclude placeholder items from public view
    };
    if (category && category !== 'all') {
      query.category = category;
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Execute query with pagination
    const galleryItems = await Gallery.find(query)
      .populate('createdBy', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination
    const totalCount = await Gallery.countDocuments(query);
    const totalPages = Math.ceil(totalCount / limit);

    res.status(200).json({
      success: true,
      data: galleryItems,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems: totalCount,
        itemsPerPage: parseInt(limit),
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Error fetching gallery items:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch gallery items',
      error: error.message
    });
  }
};

// @desc    Get single gallery item
// @route   GET /api/gallery/:id
// @access  Public
const getGalleryItem = async (req, res) => {
  try {
    const param = req.params.id;
    let galleryItem = await Gallery.findOne({ slug: param }).populate('createdBy', 'name email');
    if (!galleryItem && mongoose.isValidObjectId(param)) {
      galleryItem = await Gallery.findById(param).populate('createdBy', 'name email');
    }

    if (!galleryItem) {
      return res.status(404).json({
        success: false,
        message: 'Gallery item not found'
      });
    }

    res.status(200).json({
      success: true,
      data: galleryItem
    });
  } catch (error) {
    console.error('Error fetching gallery item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch gallery item',
      error: error.message
    });
  }
};

// @desc    Create new gallery item
// @route   POST /api/gallery
// @access  Private (Admin)
const createGalleryItem = async (req, res) => {
  try {
    const { title, description, category, date, location, readMoreLink } = req.body;

    // Validate required fields
    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, description, and category'
      });
    }

    // Category validation removed - allow any category

    // Check if image was uploaded
    if (!req.files || !req.files['image'] || !req.files['image'][0]) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a main image'
      });
    }

    const imageFile = req.files['image'][0];
    const additionalFiles = req.files['additionalImages'] || [];

    const additionalImages = additionalFiles.map(file => ({
        url: file.path,
        publicId: file.filename
    }));

    // Parse date and check if valid
    const galleryDate = date ? new Date(date) : new Date();
    if (isNaN(galleryDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid date'
      });
    }

    // Create gallery item
    const galleryItem = await Gallery.create({
      title,
      slug: await generateUniqueSlug(Gallery, title),
      description,
      category,
      date: galleryDate,
      location: location || '',
      readMoreLink: readMoreLink || '',
      image: {
        url: imageFile.path,
        publicId: imageFile.filename
      },
      additionalImages,
      createdBy: req.user._id
    });

    // Populate createdBy field for response
    await galleryItem.populate({
      path: 'createdBy',
      select: 'name email'
    });

    res.status(201).json({
      success: true,
      message: 'Gallery item created successfully',
      data: galleryItem
    });
  } catch (error) {
    console.error('Error creating gallery item:', error);
    
    // Clean up uploaded image if creation failed
    if (req.files) {
      try {
        if (req.files['image']) {
             await cloudinary.uploader.destroy(req.files['image'][0].filename);
        }
        if (req.files['additionalImages']) {
            for (const file of req.files['additionalImages']) {
                await cloudinary.uploader.destroy(file.filename);
            }
        }
      } catch (cloudinaryError) {
        console.error('Error deleting image from Cloudinary:', cloudinaryError);
      }
    }

    // Provide more specific error message if it's a validation error
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to create gallery item',
      error: error.message
    });
  }
};

// @desc    Update gallery item
// @route   PUT /api/gallery/:id
// @access  Private (Admin)
const updateGalleryItem = async (req, res) => {
  try {
    const { title, description, category, date, location, readMoreLink, isActive } = req.body;

    // Find existing gallery item
    let galleryItem = await Gallery.findById(req.params.id);

    if (!galleryItem) {
      return res.status(404).json({
        success: false,
        message: 'Gallery item not found'
      });
    }

    // Category validation removed - allow any category

    // Store old image info in case we need to delete it
    const oldImagePublicId = galleryItem.image.publicId;

    // Update fields
    if (title) galleryItem.title = title;
    if (description) galleryItem.description = description;
    if (category) galleryItem.category = category;
    if (date) galleryItem.date = date;
    if (location !== undefined) galleryItem.location = location;
    if (readMoreLink !== undefined) galleryItem.readMoreLink = readMoreLink;
    if (isActive !== undefined) galleryItem.isActive = isActive;

    // Backfill a slug for older records that predate the slug field.
    // Not regenerated when the title changes, so existing indexed
    // /blog/:slug URLs never break.
    if (!galleryItem.slug) {
      galleryItem.slug = await generateUniqueSlug(Gallery, galleryItem.title, galleryItem._id);
    }

    // Handle new image upload
    if (req.files && req.files['image']) {
      galleryItem.image = {
        url: req.files['image'][0].path,
        publicId: req.files['image'][0].filename
      };
    }

    if (req.files && req.files['additionalImages']) {
         const newImages = req.files['additionalImages'].map(file => ({
            url: file.path,
            publicId: file.filename
        }));
        galleryItem.additionalImages.push(...newImages);
    }

    await galleryItem.save();

    // Populate createdBy field for response
    await galleryItem.populate({
      path: 'createdBy',
      select: 'name email'
    });

    // Delete old image from Cloudinary if new image was uploaded
    if (req.files && req.files['image'] && oldImagePublicId) {
      try {
        await cloudinary.uploader.destroy(oldImagePublicId);
      } catch (cloudinaryError) {
        console.error('Error deleting old image from Cloudinary:', cloudinaryError);
      }
    }

    res.status(200).json({
      success: true,
      message: 'Gallery item updated successfully',
      data: galleryItem
    });
  } catch (error) {
    console.error('Error updating gallery item:', error);

    // Clean up uploaded images if update failed
    if (req.files) {
      try {
        if (req.files['image']) {
             await cloudinary.uploader.destroy(req.files['image'][0].filename);
        }
        if (req.files['additionalImages']) {
            for (const file of req.files['additionalImages']) {
                await cloudinary.uploader.destroy(file.filename);
            }
        }
      } catch (cloudinaryError) {
        console.error('Error deleting image from Cloudinary:', cloudinaryError);
      }
    }

    // Provide more specific error message if it's a validation error
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to update gallery item',
      error: error.message
    });
  }
};

// @desc    Delete gallery item
// @route   DELETE /api/gallery/:id
// @access  Private (Admin)
const deleteGalleryItem = async (req, res) => {
  try {
    const galleryItem = await Gallery.findById(req.params.id);

    if (!galleryItem) {
      return res.status(404).json({
        success: false,
        message: 'Gallery item not found'
      });
    }

    // Delete image from Cloudinary
    if (galleryItem.image.publicId) {
      try {
        await cloudinary.uploader.destroy(galleryItem.image.publicId);
      } catch (cloudinaryError) {
        console.error('Error deleting image from Cloudinary:', cloudinaryError);
      }
    }

    await galleryItem.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Gallery item deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting gallery item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete gallery item',
      error: error.message
    });
  }
};

// @desc    Get gallery statistics
// @route   GET /api/gallery/stats
// @access  Private (Admin)
const getGalleryStats = async (req, res) => {
  try {
    const stats = await Gallery.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          category: '$_id',
          count: 1,
          _id: 0
        }
      }
    ]);

    const totalItems = await Gallery.countDocuments();
    const activeItems = await Gallery.countDocuments({ isActive: true });

    res.status(200).json({
      success: true,
      data: {
        totalItems,
        activeItems,
        categoryStats: stats
      }
    });
  } catch (error) {
    console.error('Error fetching gallery stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch gallery statistics',
      error: error.message
    });
  }
};

// @desc    Get all unique categories
// @route   GET /api/gallery/categories
// @access  Public
const getCategories = async (req, res) => {
  try {
    // Get unique categories from the database (including inactive items)
    const categories = await Gallery.distinct('category');
    
    // Also get categories from recently created items (even if placeholder was deleted)
    // We'll maintain a separate collection or use a different approach
    const defaultCategories = ['Fests', 'Awards', 'Fun Activities', 'Team Moments'];
    
    // Combine existing categories with defaults, removing duplicates
    const allCategories = [...new Set([...categories, ...defaultCategories])];
    
    // Sort categories alphabetically
    allCategories.sort();

    res.status(200).json({
      success: true,
      data: allCategories
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories',
      error: error.message
    });
  }
};

// @desc    Create new category
// @route   POST /api/gallery/categories
// @access  Private (Admin)
const createCategory = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required'
      });
    }

    const trimmedName = name.trim();
    
    // Check if category already exists (including placeholder items)
    const existingCategory = await Gallery.findOne({ 
      category: trimmedName,
      title: 'Category Placeholder'
    });
    
    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: 'Category already exists'
      });
    }

    // Create a persistent placeholder gallery item with the new category
    // This item will remain to track the category existence
    const placeholderItem = await Gallery.create({
      title: 'Category Placeholder',
      description: 'Placeholder item for category tracking - do not delete',
      category: trimmedName,
      image: {
        url: 'placeholder',
        publicId: 'placeholder'
      },
      createdBy: req.user.id,
      isActive: false, // Make it inactive so it doesn't show in public gallery
      order: -1 // Use negative order to keep placeholders at the bottom
    });

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: trimmedName
    });
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create category',
      error: error.message
    });
  }
};

// @desc    Delete category
// @route   DELETE /api/gallery/categories/:name
// @access  Private (Admin)
const deleteCategory = async (req, res) => {
  try {
    const { name } = req.params;
    
    // Check if there are any gallery items using this category (excluding placeholder)
    const itemsCount = await Gallery.countDocuments({ 
      category: name, 
      title: { $ne: 'Category Placeholder' }
    });
    
    if (itemsCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category. There are ${itemsCount} gallery items (active or inactive) using this category. Please delete or reassign them first.`
      });
    }

    // Find and delete the placeholder item for this category
    await Gallery.deleteMany({ 
      category: name, 
      title: 'Category Placeholder' 
    });

    res.status(200).json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete category',
      error: error.message
    });
  }
};

module.exports = {
  getGalleryItems,
  getGalleryItem,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
  getGalleryStats,
  getCategories,
  createCategory,
  deleteCategory
};