/**
 * Handles secure client-side upload to ImageKit.io
 * @param {File} imageFile - The file object from a form input
 * @returns {Promise<string|null>} - The public URL of the uploaded image
 */
async function handleUpload(imageFile) {
  if (!imageFile) return null;

  try {
    // 1. Get Authentication Parameters from your backend/edge function
    // Note: ImageKit requires these for secure client-side uploads
    const authRes = await fetch(`${import.meta.env.VITE_BASE_URL}/get-ik-signature`);
    
    if (!authRes.ok) {
      throw new Error("Failed to fetch ImageKit authentication signature");
    }

    const { signature, expire, token } = await authRes.json();

    // 2. Prepare the Multi-part Form Data
    const formData = new FormData();
    formData.append("file", imageFile);
    formData.append("fileName", `edustream_${Date.now()}_${imageFile.name}`);
    formData.append("folder", "/EduStream_AI/uploads"); // Organized folder structure
    formData.append("signature", signature);
    formData.append("token", token);
    formData.append("expire", expire);
    formData.append("publicKey", import.meta.env.VITE_IMAGEKIT_PUBLIC_KEY);

    // 3. Execute the Upload Request directly to ImageKit
    const uploadRes = await fetch(
      "https://upload.imagekit.io/api/v1/files/upload",
      {
        method: "POST",
        body: formData,
      },
    );

    const uploadData = await uploadRes.json();

    if (uploadRes.ok) {
      // Returns the direct URL (e.g., https://ik.imagekit.io/your_id/...)
      return uploadData.url;
    } else {
      // Log the specific ImageKit error for debugging
      throw new Error(uploadData.message || "ImageKit upload failed");
    }
  } catch (error) {
    console.error("Critical Upload Error:", error.message);
    // Returning null allows the calling component to show a toast or error state
    return null; 
  }
}

export default handleUpload;