const cloudinary = require('cloudinary').v2;
const streamifier = require('streamifier');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure:     true,
});

const uploadToCloudinary = (fileBuffer, options = {}) => {
  return new Promise((resolve, reject) => {
    const uploadOptions = {
      folder:        options.folder || 'syncspace/files',
      resource_type: options.resourceType || 'auto',
      timestamp:     Math.round(Date.now() / 1000),
      type:          'upload',   // ← makes file publicly accessible
      access_mode:   'public',   // ← ensures public access
    };

    if (options.public_id) uploadOptions.public_id = options.public_id;
    if (options.pages)     uploadOptions.pages     = options.pages;

    const uploadStream = cloudinary.uploader.upload_stream(
      uploadOptions,
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    streamifier.createReadStream(fileBuffer).pipe(uploadStream);
  });
};

const deleteFromCloudinary = async (publicId, resourceType = 'raw') => {
  return cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
    type:          'upload',
  });
};

const getSignedUrl = (publicId, options = {}) => {
  return cloudinary.url(publicId, {
    sign_url:   true,
    type:       'authenticated',
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    ...options,
  });
};

module.exports = { uploadToCloudinary, deleteFromCloudinary, getSignedUrl };