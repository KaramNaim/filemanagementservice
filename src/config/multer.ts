import multer from "multer";
import { allowedFileTypes, limitedFileSize } from "../constants";

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: limitedFileSize },
  fileFilter: (req, file, cb) => {
    if (allowedFileTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type") as any, false);
    }
  },
});

export { upload };
