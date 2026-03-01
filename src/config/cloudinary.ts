import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'your_cloud_name',
    api_key: process.env.CLOUDINARY_API_KEY || 'your_api_key',
    api_secret: process.env.CLOUDINARY_API_SECRET || 'your_api_secret',
});

const uploadToCloudinary = (fileBuffer: Buffer, folder: string = 'applywizz_resumes'): Promise<string> => {
    return new Promise((resolve, reject) => {
        // Convert buffer to Base64 for a more reliable upload of PDFs
        const base64File = `data:application/pdf;base64,${fileBuffer.toString('base64')}`;

        cloudinary.uploader.upload(
            base64File,
            {
                folder,
                resource_type: 'image', // Best for browser viewing
                format: 'pdf',          // Explicitly set format
                flags: 'attachment',    // Force download/attachment mode to bypass 401 security
            },
            (error, result) => {
                if (error) {
                    console.error('Cloudinary Upload Error:', error);
                    reject(error);
                } else {
                    resolve(result?.secure_url as string);
                }
            }
        );
    });
};

export { cloudinary, uploadToCloudinary };
