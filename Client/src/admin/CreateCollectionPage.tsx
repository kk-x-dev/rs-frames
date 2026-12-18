import React, { useState, useEffect, useRef } from 'react';
import { FiUploadCloud, FiImage, FiCheckCircle, FiTrash2, FiSave } from 'react-icons/fi';
import toast from 'react-hot-toast';
import axios from 'axios';
import { CreateSlug } from '../utils/CreateSlug';

interface CollectionPayload {
  title: string;
  slug?: string;
  imageUrl: string;
  isActive: boolean
}

export const CreateCollectionPage: React.FC = () => {
  // Form & File States
  const [title, setTitle] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Execution Flow States
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>('');
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Derived Validation States
  const trimmedTitle = title.trim();
  const generatedSlug = trimmedTitle ? CreateSlug(trimmedTitle) : '';
  const isFormValid = trimmedTitle.length >= 3 && selectedFile !== null;
  const canUpload = isFormValid && !uploadedImageUrl && !isUploading;
  const canSave = Boolean(uploadedImageUrl) && trimmedTitle.length >= 3 && !isSaving;

  // Cleanup object URL to prevent memory leaks
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type & size (e.g., max 5MB)
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast.error('Only JPG, PNG, or WEBP images are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB.');
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    // Reset previously uploaded URL if user picks a new image
    setUploadedImageUrl('');
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setUploadedImageUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Step 1: Upload to Cloudinary
  const handleCloudinaryUpload = async () => {
    if (!selectedFile || !isFormValid) return;

    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      toast.error('Cloudinary environment variables are missing.');
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('upload_preset', uploadPreset);

    try {
      const response = await axios.post(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        formData
      );
      console.log(response.data)
      setUploadedImageUrl(response.data.secure_url);
      toast.success('Image uploaded to Cloudinary!');
    } catch (error) {
      console.error('Cloudinary Upload Error:', error);
      toast.error('Failed to upload image. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  // Step 2: Save Collection to MongoDB via Backend API
  const handleSaveCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;

    setIsSaving(true);
    const payload: CollectionPayload = {
      title: trimmedTitle,
      imageUrl: uploadedImageUrl,
      isActive: true
    };

    try {
      let apiBaseUrl
      if (import.meta.env.VITE_DEVELOPEMENT !== 'local') {
        apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
      } else {
        apiBaseUrl = 'http://localhost:5000/api'
      }
      const response = await axios.post(`${apiBaseUrl}/collections`, payload);
      const body = response.data;
      if (!body.ok) {
        toast.error(body.error || "Failed to save collection.");
        return;
      }
      toast.success("Collection saved successfully!");

      // Reset entire form
      setTitle("");
      handleRemoveImage();
    } catch (error: any) {
      console.error("Save Collection Error:", error);
      const errMsg =
        error.response?.data?.error ||
        error.message ||
        "Failed to save collection.";
      toast.error(errMsg);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="p-4 bg-base-100 shadow-xl border border-base-300">
        <div className="">
          <h2 className="card-title text-2xl font-bold mb-2">Create New Collection</h2>
          <p className="text-sm text-base-content/70 mb-6">
            Add a title and cover image, upload the asset to cloud storage, and save to catalog.
          </p>

          <form onSubmit={handleSaveCollection} className="space-y-6">
            {/* Title Input */}
            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-semibold">Collection Title *</span>
                <span className="label-text-alt text-base-content/60">Min 3 chars</span>
              </label>
              <input
                type="text"
                placeholder="e.g., Vintage Wooden Frames"
                className="input input-bordered w-full focus:input-primary"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isUploading || isSaving}
              />
              {generatedSlug && (
                <label className="label">
                  <span className="label-text-alt text-info font-mono">
                    Slug: /{generatedSlug}
                  </span>
                </label>
              )}
            </div>

            {/* Image Upload & Exact Preview Zone */}
            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-semibold">Collection Cover Image *</span>
                {uploadedImageUrl && (
                  <span className="badge badge-success gap-1 text-xs">
                    <FiCheckCircle /> Uploaded
                  </span>
                )}
              </label>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="hidden"
              />

              {!previewUrl ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-base-300 hover:border-primary rounded-xl p-10 flex flex-col items-center justify-center cursor-pointer transition-colors bg-base-200/40"
                >
                  <FiImage className="w-12 h-12 text-base-content/50 mb-3" />
                  <p className="font-medium text-sm">Click to select collection image</p>
                  <p className="text-xs text-base-content/60 mt-1">PNG, JPG, or WEBP (Max 5MB)</p>
                </div>
              ) : (
                <div className="relative rounded-xl overflow-hidden border border-base-300 bg-base-200">
                  <img
                    src={previewUrl}
                    alt="Collection Preview"
                    className="w-full h-64 object-contain bg-base-300/30"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    disabled={isUploading || isSaving}
                    className="btn btn-circle btn-sm btn-error absolute top-3 right-3 shadow-md"
                    title="Remove Image"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              )}
            </div>

            {/* Two-Step Action Buttons */}
            <div className="divider">Execution Steps</div>

            <div className="flex flex-col sm:flex-row gap-4 justify-end">
              {/* Step 1: Upload Button */}
              <button
                type="button"
                onClick={handleCloudinaryUpload}
                disabled={!canUpload}
                className="btn btn-secondary flex-1 sm:flex-initial"
              >
                {isUploading ? (
                  <>
                    <span className="loading loading-spinner loading-sm"></span>
                    Uploading...
                  </>
                ) : uploadedImageUrl ? (
                  <>
                    <FiCheckCircle className="w-5 h-5" />
                    Uploaded
                  </>
                ) : (
                  <>
                    <FiUploadCloud className="w-5 h-5" />
                    1. Upload Image
                  </>
                )}
              </button>

              {/* Step 2: Save to MongoDB Button */}
              <button
                type="submit"
                disabled={!canSave}
                className="btn btn-primary flex-1 sm:flex-initial"
              >
                {isSaving ? (
                  <>
                    <span className="loading loading-spinner loading-sm"></span>
                    Saving...
                  </>
                ) : (
                  <>
                    <FiSave className="w-5 h-5" />
                    2. Save Collection
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateCollectionPage;