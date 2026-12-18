import React, { useState, useEffect, useRef } from 'react';
import { FiUploadCloud, FiImage, FiCheckCircle, FiTrash2, FiSave } from 'react-icons/fi';
import toast from 'react-hot-toast';
import axios from 'axios';
import { useParams } from 'react-router';

type SizeUnit = 'in' | 'cm' | 'mm';

interface FrameDimensions {
  height: number;
  width: number;
  unit?: SizeUnit;
}

interface FrameItemPayload {
  collectionId: string;
  title: string;
  imageUrl: string;
  price: number;
  size: FrameDimensions;
  isActive: boolean;
}

export const CreateCollectionFrameItemPage: React.FC = () => {
  const { id: collectionId } = useParams<{ id: string }>();
  console.log(" our id from frontend is : ", collectionId)
  // Form & File States
  const [title, setTitle] = useState<string>('');
  const [price, setPrice] = useState<string>('');
  const [height, setHeight] = useState<string>('');
  const [width, setWidth] = useState<string>('');
  const [unit, setUnit] = useState<SizeUnit>('in');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Execution Flow States
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>('');
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Derived Validation States
  const trimmedTitle = title.trim();
  const parsedPrice = Number(price);
  const parsedHeight = Number(height);
  const parsedWidth = Number(width);
  const isPriceValid = price.trim() !== '' && Number.isFinite(parsedPrice) && parsedPrice >= 0;
  const isSizeValid =
    height.trim() !== '' &&
    width.trim() !== '' &&
    Number.isFinite(parsedHeight) &&
    Number.isFinite(parsedWidth) &&
    parsedHeight > 0 &&
    parsedWidth > 0;
  const hasCollectionId = Boolean(collectionId && collectionId.trim().length > 0);
  const isFormValid =
    hasCollectionId &&
    trimmedTitle.length >= 2 &&
    isPriceValid &&
    isSizeValid &&
    selectedFile !== null;
  const canUpload = isFormValid && !uploadedImageUrl && !isUploading;
  const canSave =
    hasCollectionId &&
    Boolean(uploadedImageUrl) &&
    trimmedTitle.length >= 2 &&
    isPriceValid &&
    isSizeValid &&
    !isSaving;

  // Cleanup object URL to prevent memory leaks
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type & size (max 5MB)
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
      setUploadedImageUrl(response.data.secure_url);
      toast.success('Image uploaded to Cloudinary!');
    } catch (error) {
      console.error('Cloudinary Upload Error:', error);
      toast.error('Failed to upload image. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  // Step 2: Save Frame Item to Backend API
  const handleSaveFrameItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave || !collectionId) return;

    setIsSaving(true);
    const payload: FrameItemPayload = {
      collectionId,
      title: trimmedTitle,
      imageUrl: uploadedImageUrl,
      price: parsedPrice,
      size: {
        height: parsedHeight,
        width: parsedWidth,
        unit,
      },
      isActive: true,
    };

    try {
      let apiBaseUrl
      if (import.meta.env.VITE_DEVELOPEMENT !== 'local') {
        apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
      } else {
        apiBaseUrl = 'http://localhost:5000/api'
      }
      // Adjust endpoint path if your backend nests items under /collections/:id/items
      const response = await axios.post(`${apiBaseUrl}/collections/${collectionId}/frame-items`, payload);
      const body = response.data;
      if (!body.ok) {
        toast.error(body.error || 'Failed to save frame item.');
        return;
      }
      toast.success('Frame item added to collection!');

      // Reset form
      setTitle('');
      setPrice('');
      setHeight('');
      setWidth('');
      setUnit('in');
      handleRemoveImage();
    } catch (error: any) {
      console.error('Save Frame Item Error:', error);
      const errMsg =
        error.response?.data?.error ||
        error.message ||
        'Failed to save frame item.';
      toast.error(errMsg);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-3 py-4 sm:p-6">
      <div className="rounded-2xl p-4 sm:p-6 bg-base-100 shadow-xl border border-base-300">
        <div>
          <h2 className="card-title text-xl sm:text-2xl font-bold mb-2">Add Frame Item</h2>
          <p className="text-xs sm:text-sm text-base-content/70 mb-6">
            Add frame details and image to collection{' '}
            <span className="font-mono text-xs">{collectionId ?? 'unknown'}</span>.
          </p>

          {!hasCollectionId && (
            <div className="alert alert-error mb-6 text-sm">
              Missing collection ID in route parameters.
            </div>
          )}

          <form onSubmit={handleSaveFrameItem} className="space-y-5">
            {/* Name Input */}
            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-semibold">Frame Item Name *</span>
                <span className="label-text-alt text-base-content/60">Min 2 chars</span>
              </label>
              <input
                type="text"
                placeholder="e.g., Oak Classic 8x10"
                className="input input-bordered w-full min-h-11 focus:input-primary text-sm sm:text-base"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isUploading || isSaving || !hasCollectionId}
              />
            </div>

            {/* Price Input */}
            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-semibold">Price *</span>
                <span className="label-text-alt text-base-content/60">Non-negative amount</span>
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="e.g., 499"
                className="input input-bordered w-full min-h-11 focus:input-primary text-sm sm:text-base"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                disabled={isUploading || isSaving || !hasCollectionId}
              />
            </div>

            {/* Size Inputs (Height, Width, Unit) */}
            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-semibold">Size (Dimensions) *</span>
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="label py-1">
                    <span className="label-text-alt font-medium">Height *</span>
                  </label>
                  <input
                    type="number"
                    min="0.1"
                    step="any"
                    placeholder="e.g., 10"
                    className="input input-bordered w-full min-h-11 focus:input-primary text-sm sm:text-base"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    disabled={isUploading || isSaving || !hasCollectionId}
                  />
                </div>

                <div>
                  <label className="label py-1">
                    <span className="label-text-alt font-medium">Width *</span>
                  </label>
                  <input
                    type="number"
                    min="0.1"
                    step="any"
                    placeholder="e.g., 8"
                    className="input input-bordered w-full min-h-11 focus:input-primary text-sm sm:text-base"
                    value={width}
                    onChange={(e) => setWidth(e.target.value)}
                    disabled={isUploading || isSaving || !hasCollectionId}
                  />
                </div>

                <div>
                  <label className="label py-1">
                    <span className="label-text-alt font-medium">Unit</span>
                  </label>
                  <select
                    className="select select-bordered w-full min-h-11 focus:select-primary text-sm sm:text-base"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as SizeUnit)}
                    disabled={isUploading || isSaving || !hasCollectionId}
                  >
                    <option value="in">Inches (in)</option>
                    <option value="cm">Centimeters (cm)</option>
                    <option value="mm">Millimeters (mm)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Image Upload & Preview Zone */}
            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-semibold">Frame Item Image *</span>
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
                  <p className="font-medium text-sm">Click to select frame item image</p>
                  <p className="text-xs text-base-content/60 mt-1">PNG, JPG, or WEBP (Max 5MB)</p>
                </div>
              ) : (
                <div className="relative rounded-xl overflow-hidden border border-base-300 bg-base-200">
                  <img
                    src={previewUrl}
                    alt="Frame Item Preview"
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

              {/* Step 2: Save to Backend Button */}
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
                    2. Save Frame Item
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

export default CreateCollectionFrameItemPage;