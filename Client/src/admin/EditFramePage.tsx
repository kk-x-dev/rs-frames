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

type SizeUnit = 'in' | 'cm' | 'mm';

interface FrameDimensions {
  height: number;
  width: number;
  unit?: SizeUnit;
}

interface FrameData {
  id: string;
  title: string;
  imageUrl: string;
  price: number;
  size: FrameDimensions;
  isActive: boolean;
}

const DUMMY_FRAMES: Record<string, FrameData> = {
  f1: {
    id: 'f1',
    title: 'Oak Classic 8x10',
    imageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80',
    price: 499,
    size: { height: 10, width: 8, unit: 'in' },
    isActive: true,
  },
  f2: {
    id: 'f2',
    title: 'Walnut Gallery Frame',
    imageUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=800&q=80',
    price: 799,
    size: { height: 16, width: 12, unit: 'in' },
    isActive: true,
  },
  f3: {
    id: 'f3',
    title: 'Minimal Matte Black',
    imageUrl: 'https://images.unsplash.com/photo-1582582621959-48d27397dc69?auto=format&fit=crop&w=800&q=80',
    price: 599,
    size: { height: 30, width: 20, unit: 'cm' },
    isActive: true,
  },
};

const EditFramePage: React.FC = () => {
  const { frameId } = useParams<{ id: string; frameId: string }>();
  const navigate = useNavigate();

  const initialFrame: FrameData = (frameId && DUMMY_FRAMES[frameId]) || {
    id: frameId || 'f1',
    title: 'Oak Classic 8x10',
    imageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80',
    price: 499,
    size: { height: 10, width: 8, unit: 'in' },
    isActive: true,
  };

  // Form & File States
  const [initialData, setInitialData] = useState<FrameData>(initialFrame);
  const [title, setTitle] = useState<string>(initialFrame.title);
  const [price, setPrice] = useState<string>(String(initialFrame.price));
  const [height, setHeight] = useState<string>(String(initialFrame.size.height));
  const [width, setWidth] = useState<string>(String(initialFrame.size.width));
  const [unit, setUnit] = useState<SizeUnit>(initialFrame.size.unit ?? 'in');
  const [isActive, setIsActive] = useState<boolean>(initialFrame.isActive);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialFrame.imageUrl);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>(initialFrame.imageUrl);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync dummy frame if route param changes
  useEffect(() => {
    const next = (frameId && DUMMY_FRAMES[frameId]) || {
      id: frameId || 'f1',
      title: 'Oak Classic 8x10',
      imageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80',
      price: 499,
      size: { height: 10, width: 8, unit: 'in' as SizeUnit },
      isActive: true,
    };
    setInitialData(next);
    setTitle(next.title);
    setPrice(String(next.price));
    setHeight(String(next.size.height));
    setWidth(String(next.size.width));
    setUnit(next.size.unit ?? 'in');
    setIsActive(next.isActive);
    setUploadedImageUrl(next.imageUrl);
    setPreviewUrl(next.imageUrl);
    setSelectedFile(null);
  }, [frameId]);

  // Cleanup blob object URLs only
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // Derived Validation States (same flow as EditCollectionPage)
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
  const hasNewFileSelected = selectedFile !== null;
  const isNewFileUploaded = hasNewFileSelected && Boolean(uploadedImageUrl);

  const canUpload =
    trimmedTitle.length >= 3 &&
    isPriceValid &&
    isSizeValid &&
    hasNewFileSelected &&
    !uploadedImageUrl;

  const hasChanges =
    trimmedTitle !== initialData.title.trim() ||
    parsedPrice !== initialData.price ||
    parsedHeight !== initialData.size.height ||
    parsedWidth !== initialData.size.width ||
    unit !== (initialData.size.unit ?? 'in') ||
    uploadedImageUrl !== initialData.imageUrl ||
    isActive !== initialData.isActive;

  const canSave =
    trimmedTitle.length >= 3 &&
    isPriceValid &&
    isSizeValid &&
    Boolean(uploadedImageUrl) &&
    hasChanges;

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

  // Step 1: Dummy Image Upload Step
  const handleImageUpload = () => {
    if (!selectedFile || !canUpload || !previewUrl) return;
    setUploadedImageUrl(previewUrl);
    toast.success('Frame image is uploaded, click Update Frame to save');
  };

  // Step 2: Dummy Save Step
  const handleUpdateFrame = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;

    const updated: FrameData = {
      id: initialData.id,
      title: trimmedTitle,
      imageUrl: uploadedImageUrl,
      price: parsedPrice,
      size: {
        height: parsedHeight,
        width: parsedWidth,
        unit,
      },
      isActive,
    };

    setInitialData(updated);
    setSelectedFile(null);
    toast.success('Frame updated successfully!');
  };

  return (
    <div className="max-w-2xl mx-auto px-3 py-4 sm:p-6">
      <div className="rounded-2xl p-4 sm:p-6 bg-base-100 shadow-xl border border-base-300">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h2 className="text-xl sm:text-2xl font-bold">Edit Frame</h2>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn btn-ghost btn-sm gap-1.5"
          >
            <FiArrowLeft className="w-4 h-4" />
            Back
          </button>
        </div>
        <p className="text-xs sm:text-sm text-base-content/70 mb-5">
          Update the frame title, price, size, visibility status, or replace its image.
        </p>

        <form onSubmit={handleUpdateFrame} className="space-y-5">
          {/* Title Input */}
          <div className="form-control w-full min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-sm font-semibold">Frame Title *</span>
              <span className="text-xs text-base-content/60 shrink-0">Min 3 chars</span>
            </div>
            <input
              type="text"
              placeholder="e.g., Oak Classic 8x10"
              className="input input-bordered w-full min-h-11 focus:input-primary text-sm sm:text-base"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {/* Price Input */}
          <div className="form-control w-full min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-sm font-semibold">Price *</span>
              <span className="text-xs text-base-content/60 shrink-0">Non-negative amount</span>
            </div>
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="e.g., 499"
              className="input input-bordered w-full min-h-11 focus:input-primary text-sm sm:text-base"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>

          {/* Size Inputs (Height, Width, Unit) */}
          <div className="form-control w-full min-w-0">
            <span className="text-sm font-semibold block mb-1.5">Size (Dimensions) *</span>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <span className="block text-xs font-medium text-base-content/70 mb-1">
                  Height *
                </span>
                <input
                  type="number"
                  min="0.1"
                  step="any"
                  placeholder="e.g., 10"
                  className="input input-bordered w-full min-h-11 focus:input-primary text-sm sm:text-base"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-base-content/70 mb-1">
                  Width *
                </span>
                <input
                  type="number"
                  min="0.1"
                  step="any"
                  placeholder="e.g., 8"
                  className="input input-bordered w-full min-h-11 focus:input-primary text-sm sm:text-base"
                  value={width}
                  onChange={(e) => setWidth(e.target.value)}
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-base-content/70 mb-1">
                  Unit
                </span>
                <select
                  className="select select-bordered w-full min-h-11 focus:select-primary text-sm sm:text-base"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as SizeUnit)}
                >
                  <option value="in">Inches (in)</option>
                  <option value="cm">Centimeters (cm)</option>
                  <option value="mm">Millimeters (mm)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Active Status Toggle */}
          <div className="form-control w-full">
            <label className="label cursor-pointer justify-between rounded-xl border border-base-300 px-3.5 py-2.5 bg-base-200/30">
              <div>
                <span className="text-sm font-semibold block">Active Frame</span>
                <span className="text-xs text-base-content/60">
                  Show this frame on the storefront
                </span>
              </div>
              <input
                type="checkbox"
                className="toggle toggle-primary"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
            </label>
          </div>

          {/* Image Upload & Preview Zone */}
          <div className="form-control w-full min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-sm font-semibold">Frame Image *</span>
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
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-base-300 hover:border-primary rounded-xl p-7 sm:p-10 flex flex-col items-center justify-center cursor-pointer transition-colors bg-base-200/40 text-center"
              >
                <FiImage className="w-10 h-10 sm:w-12 sm:h-12 text-base-content/50 mb-2.5" />
                <p className="font-medium text-sm">Click to select new frame image</p>
                <p className="text-xs text-base-content/60 mt-1">PNG, JPG, or WEBP (Max 5MB)</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="relative rounded-xl overflow-hidden border border-base-300 bg-base-200">
                  <img
                    src={previewUrl}
                    alt="Frame Preview"
                    className="w-full h-56 sm:h-64 object-contain bg-base-300/30"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="btn btn-circle btn-sm btn-error absolute top-3 right-3 shadow-md"
                    title="Remove Image"
                  >
                    <FiTrash2 />
                  </button>
                </div>

                {uploadedImageUrl && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-base-200/70 px-3 py-2 text-xs">
                    <span className="text-base-content/75">
                      Want a different photo? Select a new file to replace it.
                    </span>
                    <button
                      type="button"
                      onClick={handleChooseAnotherImage}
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
              onClick={handleImageUpload}
              disabled={!canUpload}
              className="btn btn-secondary w-full sm:w-auto min-h-12 sm:min-h-11 px-5 text-sm font-medium"
            >
              {isNewFileUploaded ? (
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
              <FiSave className="w-5 h-5 shrink-0" />
              2. Update Frame
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditFramePage;
