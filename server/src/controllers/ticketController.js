const model = require('../models/ticketModel');
const messageStore = require('../shared/messageStore');
const logger = require('../logger.js');

module.exports.createAsset = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const asset = await model.addTicketAsset({
      contentId: req.body.contentId,
      fileName: req.file.originalname,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      filePath: req.file.path,
      metaData: req.file.fileMetadata,
    });

    return res.status(201).json(asset);
  } catch (error) {
    console.error('Error creating asset:', error);
    return res.status(500).json({ error: 'Failed to create asset' });
  }
};

module.exports.createAssetSocket = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const asset = await model.addTicketAsset({
      contentId: messageStore.getCurrentMessageId(),
      fileName: req.file.originalname,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      filePath: req.file.path,
      metaData: req.file.fileMetadata,
    });

    messageStore.addPendingUpload(asset);

    return res.status(201).json(asset);
  } catch (error) {
    console.error('Error creating asset:', error);
    return res.status(500).json({ error: 'Failed to create asset' });
  }
};

module.exports.createMultipleAssets = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    console.log(req.filesMetadata);

    const assets = await Promise.all(
      req.files.map((file, idx) =>
        model.addTicketAsset({
          contentId: req.body.contentId,
          fileName: file.originalname,
          fileType: file.mimetype,
          fileSize: file.size,
          filePath: file.path,
          metaData: req.filesMetadata[idx],
        })
      )
    );

    return res.status(201).json(assets);
  } catch (error) {
    console.error('Error creating multiple assets:', error);
    return res.status(500).json({ error: 'Failed to create assets' });
  }
};

module.exports.getAssetById = async (req, res) => {
  try {
    const asset = await model.getTicketAssetById(req.params.id);
    if (!asset) {
      return res.status(404).json({ error: 'Asset not found' });
    }

    return res.json(asset);
  } catch (error) {
    console.error('Error getting asset:', error);
    return res.status(500).json({ error: 'Failed to get asset' });
  }
};

module.exports.deleteAsset = async (req, res) => {
  try {
    const result = await model.deleteTicketAsset(req.params.id);
    if (!result) {
      return res.status(404).json({ error: 'Asset not found' });
    }

    return res.json({ message: 'Asset deleted successfully' });
  } catch (error) {
    console.error('Error deleting asset:', error);
    return res.status(500).json({ error: 'Failed to delete asset' });
  }
};

module.exports.serveFile = async (req, res) => {
  try {
    const asset = await model.getTicketAssetById(req.params.id);
    if (!asset) {
      return res.status(404).json({ error: 'Asset not found' });
    }

    res.sendFile(asset.filePath);
  } catch (error) {
    console.error('Error serving file:', error);
    return res.status(500).json({ error: 'Failed to serve file' });
  }
};
