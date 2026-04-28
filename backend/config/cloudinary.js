const path = await import("path");
const fs = (await import("fs")).default;

// Check if Cloudinary credentials are present
const hasCloudinary = 
  process.env.CLOUDINARY_API_KEY && 
  process.env.CLOUDINARY_CLOUD_NAME && 
  process.env.CLOUDINARY_API_SECRET;

let storage;
let cloudinary = null;

if (hasCloudinary) {
    // Load Cloudinary and configure it  
    const module = await import("cloudinary");
    cloudinary = module.v2 || module.default;
    
    try {
      cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
       });

      const multerStorageModule = await import("multer-storage-cloudinary");
      const CloudinaryStorage = multerStorageModule.CloudinaryStorage || multerStorageModule;

      storage = new CloudinaryStorage({
        cloudinary: { v2: cloudinary },
        params: {
          folder: "swadkart_products",
          allowed_formats: ["jpg", "png", "jpeg", "webp"],
         },
       });
      
      console.log("☁️ Cloudinary storage configured");
     } catch (err) {
      console.error("Cloudinary config failed, falling back to local storage:", err.message);
      throw new Error(`Cloudinary configuration error: ${err.message}`);
     }
   } else {
    // Graceful degradation: use local disk storage instead of crashing  
    const multerModule = await import("multer");
    const multer = multerModule.default;
    
    const uploadDir = path.default.resolve(process.cwd(), 'uploads/menu');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
     }
    
    storage = multer({
      dest: uploadDir,
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit  
      fileFilter: (req, file, cb) => {
        const allowed = /jpg|jpeg|png|webp/;
        if (!allowed.test(file.mimetype.split('/')[1])) {
          return cb(new Error('Only image files are allowed'));
         }
        cb(null, true);
       },
     }).single('image');
  
    console.log("💾 Using local disk storage for images (Cloudinary not configured)");
   }

export { cloudinary, storage };
