import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router';
import {
  FiUploadCloud,
  FiImage,
  FiCheckCircle,
  FiTrash2,
  FiSave,
  FiRefreshCw,
  FiArrowLeft,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import axios from 'axios';
import { CreateSlug } from '../utils/CreateSlug';

interface CollectionData {
  _id?: string;
  id?: string;
  title: string;
  slug?: string;
  imageUrl: string;
  isActive: boolean;
}

interface UpdateCollectionPayload {
  title: string;
  imageUrl: string;
  isActive: boolean;
}

const EditCollectionPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Initial Fetch States
  const [isLoadingInitial, setIsLoadingInitial] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Form & File States
  const [title, setTitle] = useState<string>('');
  const [isActive, setIsActive] = useState<boolean>(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Tracks active Cloudinary URL (starts as existing DB imageUrl, updates on new upload)
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>('');
  const [initialData, setInitialData] = useState<CollectionData | null>(null);

  // Execution Flow States
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Fetch existing collection on mount
  useEffect(() => {
    const fetchCollection = async () => {
      if (!id) {
        setLoadError('Collection ID is missing in URL.');
        setIsLoadingInitial(false);
        return;
      }

      setIsLoadingInitial(true);
      setLoadError(null);
      try {
        let apiBaseUrl
        if (import.meta.env.VITE_DEVELOPEMENT !== 'local') {
          apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
        } else {
          apiBaseUrl = 'http://localhost:5000/api'
        }
        const res = await axios.get(`${apiBaseUrl}/collections/${id}`);

        if (!res.data?.ok) {
          const msg = res.data?.error || 'Failed to load collection details.';
          setLoadError(msg);
          toast.error(msg);
          return;
        }

        const collection: CollectionData = res.data.data;
        setInitialData(collection);
        setTitle(collection.title || '');
        setIsActive(collection.isActive ?? true);
        setUploadedImageUrl(collection.imageUrl || '');
        setPreviewUrl(collection.imageUrl || null);
      } catch (error: any) {
        console.error('Fetch Collection Error:', error);
        const msg = error.response?.data?.error || 'Failed to load collection details.';
        setLoadError(msg);
        toast.error(msg);
      } finally {
        setIsLoadingInitial(false);
      }
    };

    fetchCollection();
  }, [id]);

  // Cleanup blob object URLs only
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // Derived Validation States
  const trimmedTitle = title.trim();
  const generatedSlug = trimmedTitle ? CreateSlug(trimmedTitle) : '';
  const hasNewFileSelected = selectedFile !== null;
  const isNewFileUploaded = hasNewFileSelected && Boolean(uploadedImageUrl);

  const canUpload =
    trimmedTitle.length >= 3 &&
    hasNewFileSelected &&
    !uploadedImageUrl &&
    !isUploading &&
    !isSaving;

  const hasChanges =
    initialData !== null &&
    (trimmedTitle !== initialData.title.trim() ||
      uploadedImageUrl !== initialData.imageUrl ||
      isActive !== initialData.isActive);

  const canSave =
    trimmedTitle.length >= 3 &&
    Boolean(uploadedImageUrl) &&
    !isUploading &&
    !isSaving &&
    hasChanges;

  const isBusy = isUploading || isSaving;

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast.error('Only JPG, PNG, or WEBP images are allowed.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setUploadedImageUrl('');
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setUploadedImageUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleChooseAnotherImage = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  // Step 1: Upload Replacement Image to Cloudinary
  const handleCloudinaryUpload = async () => {
    if (!selectedFile || !canUpload) return;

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
      toast.success('Collection Image is Uploaded , Click Update Button to Save');
    } catch (error: any) {
      console.error('Cloudinary Upload Error:', error);
      toast.error(error.response?.data?.error?.message || 'Failed to upload image.');
    } finally {
      setIsUploading(false);
    }
  };

  // Step 2: Update Collection in MongoDB via Backend API
  const handleUpdateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave || !id) return;

    setIsSaving(true);
    const payload: UpdateCollectionPayload = {
      title: trimmedTitle,
      imageUrl: uploadedImageUrl,
      isActive,
    };

    try {
      let apiBaseUrl
      if (import.meta.env.VITE_DEVELOPEMENT !== 'local') {
        apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
      } else {
        apiBaseUrl = 'http://localhost:5000/api'
      }
      const res = await axios.put(`${apiBaseUrl}/collections/${id}`, payload);

      if (!res.data?.ok) {
        toast.error(res.data?.error || 'Failed to update collection.');
        return;
      }

      const updated: CollectionData = res.data.data || { ...initialData, ...payload };
      setInitialData(updated);
      setUploadedImageUrl(updated.imageUrl);
      setPreviewUrl(updated.imageUrl);
      setSelectedFile(null);
      toast.success('Collection updated successfully!');
    } catch (error: any) {
      console.error('Update Collection Error:', error);
      toast.error(error.response?.data?.error || 'Failed to update collection.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoadingInitial) {
    return (
      <div className="max-w-2xl mx-auto px-3 py-12 flex flex-col items-center justify-center gap-3">
        <span className="loading loading-spinner loading-lg text-primary"></span>
        <p className="text-sm text-base-content/70">Loading collection...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-2xl mx-auto px-3 py-6">
        <div className="alert alert-error shadow-md">
          <span>{loadError}</span>
          <button type="button" onClick={() => navigate(-1)} className="btn btn-sm btn-ghost">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-3 py-4 sm:p-6">
      <div className="rounded-2xl p-4 sm:p-6 bg-base-100 shadow-xl border border-base-300">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h2 className="text-xl sm:text-2xl font-bold">Edit Collection</h2>
          <button
            type="button"
            onClick={() => navigate(-1)}
            disabled={isBusy}
            className="btn btn-ghost btn-sm gap-1.5"
          >
            <FiArrowLeft className="w-4 h-4" />
            Back
          </button>
        </div>
        <p className="text-xs sm:text-sm text-base-content/70 mb-5">
          Update the collection title, visibility status, or replace its cover image.
        </p>

        <form onSubmit={handleUpdateCollection} className="space-y-5">
          {/* Title Input */}
          <div className="form-control w-full min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-sm font-semibold">Collection Title *</span>
              <span className="text-xs text-base-content/60 shrink-0">Min 3 chars</span>
            </div>
            <input
              type="text"
              placeholder="e.g., Vintage Wooden Frames"
              className="input input-bordered w-full min-h-11 focus:input-primary text-sm sm:text-base"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isBusy}
            />
            {generatedSlug && (
              <div className="mt-2 w-full min-w-0 rounded-lg bg-base-200/70 px-3 py-1.5">
                <span className="block text-xs text-info font-mono break-all leading-relaxed">
                  Slug preview: /{generatedSlug}
                </span>
              </div>
            )}
          </div>

          {/* Active Status Toggle */}
          <div className="form-control w-full">
            <label className="label cursor-pointer justify-between rounded-xl border border-base-300 px-3.5 py-2.5 bg-base-200/30">
              <div>
                <span className="text-sm font-semibold block">Active Collection</span>
                <span className="text-xs text-base-content/60">
                  Show this collection on the storefront
                </span>
              </div>
              <input
                type="checkbox"
                className="toggle toggle-primary"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                disabled={isBusy}
              />
            </label>
          </div>

          {/* Image Upload & Exact Preview Zone */}
          <div className="form-control w-full min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-sm font-semibold">Collection Cover Image *</span>
              {uploadedImageUrl && (
                <span className="badge badge-success gap-1 text-xs shrink-0">
                  <FiCheckCircle /> {isNewFileUploaded ? 'New Image Uploaded' : 'Current Image'}
                </span>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />

            {!previewUrl ? (
              <div
                onClick={() => !isBusy && fileInputRef.current?.click()}
                className="border-2 border-dashed border-base-300 hover:border-primary rounded-xl p-7 sm:p-10 flex flex-col items-center justify-center cursor-pointer transition-colors bg-base-200/40 text-center"
              >
                <FiImage className="w-10 h-10 sm:w-12 sm:h-12 text-base-content/50 mb-2.5" />
                <p className="font-medium text-sm">Click to select new collection image</p>
                <p className="text-xs text-base-content/60 mt-1">PNG, JPG, or WEBP (Max 5MB)</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="relative rounded-xl overflow-hidden border border-base-300 bg-base-200">
                  <img
                    src={previewUrl}
                    alt="Collection Preview"
                    className="w-full h-56 sm:h-64 object-contain bg-base-300/30"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    disabled={isBusy}
                    className="btn btn-circle btn-sm btn-error absolute top-3 right-3 shadow-md"
                    title="Remove Image"
                  >
                    <FiTrash2 />
                  </button>
                </div>

                {uploadedImageUrl && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-base-200/70 px-3 py-2 text-xs">
                    <span className="text-base-content/75">
                      Want a different cover photo? Select a new file to replace it.
                    </span>
                    <button
                      type="button"
                      onClick={handleChooseAnotherImage}
                      disabled={isBusy}
                      className="btn btn-xs btn-outline gap-1.5"
                    >
                      <FiRefreshCw className="w-3.5 h-3.5" />
                      Change Image
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Two-Step Action Buttons */}
          <div className="divider text-xs">Execution Steps</div>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 sm:justify-end">
            <button
              type="button"
              onClick={handleCloudinaryUpload}
              disabled={!canUpload}
              className="btn btn-secondary w-full sm:w-auto min-h-12 sm:min-h-11 px-5 text-sm font-medium"
            >
              {isUploading ? (
                <>
                  <span className="loading loading-spinner loading-sm"></span>
                  Updating Image...
                </>
              ) : isNewFileUploaded ? (
                <>
                  <FiCheckCircle className="w-5 h-5 shrink-0" />
                  Image Updated
                </>
              ) : (
                <>
                  <FiUploadCloud className="w-5 h-5 shrink-0" />
                  1. Update Image
                </>
              )}
            </button>

            <button
              type="submit"
              disabled={!canSave}
              className="btn btn-primary w-full sm:w-auto min-h-12 sm:min-h-11 px-5 text-sm font-medium"
            >
              {isSaving ? (
                <>
                  <span className="loading loading-spinner loading-sm"></span>
                  Updating...
                </>
              ) : (
                <>
                  <FiSave className="w-5 h-5 shrink-0" />
                  2. Update Collection
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditCollectionPage;