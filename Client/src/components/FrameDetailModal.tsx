import React, { useEffect, useRef } from "react";

export interface Dimensions {
  height: number;
  width: number;
  unit?: "in" | "cm" | "mm";
}

export interface Item {
  _id?: string; // Changed ObjectId to string for frontend serialization
  title: string;
  imageUrl: string;
  price: number;
  size: Dimensions;
  collectionId?: string | null;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

interface FrameDetailModalProps {
  item: Item | null;
  isOpen: boolean;
  onClose: () => void;
  currencySymbol?: string;
}

export const FrameDetailModal: React.FC<FrameDetailModalProps> = ({
  item,
  isOpen,
  onClose,
  currencySymbol = "₹", // Defaulted to INR, override with "$" etc. as needed
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && item) {
      if (!dialog.open) dialog.showModal();
    } else {
      if (dialog.open) dialog.close();
    }
  }, [isOpen, item]);

  // Handle Escape key or backdrop click cleanly
  const handleClose = () => {
    onClose();
  };

  if (!item) return null;

  const unit = item.size.unit || "in";

  return (
    <dialog
      ref={dialogRef}
      onClose={handleClose}
      className="modal modal-bottom sm:modal-middle"
    >
      <div className="modal-box p-0 overflow-hidden bg-base-100 max-w-lg w-full">
        {/* Top Close Button (Floating over image) */}
        <button
          onClick={handleClose}
          aria-label="Close modal"
          className="btn btn-sm btn-circle bg-base-100/80 backdrop-blur-sm border-none absolute right-3 top-3 z-10 shadow-md hover:bg-base-100"
        >
          ✕
        </button>

        {/* Frame Image Preview */}
        <div className="relative w-full h-64 sm:h-80 bg-base-200 flex items-center justify-center overflow-hidden">
          <img
            src={item.imageUrl}
            alt={item.title}
            className="w-full h-full object-contain p-4"
          />
          {/* Status Badge */}
          <div className="absolute left-3 top-3">
            <span
              className={`badge badge-sm font-medium shadow-sm ${
                item.isActive ? "badge-success text-white" : "badge-error text-white"
              }`}
            >
              {item.isActive ? "Available" : "Unavailable"}
            </span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {/* Title & Price Header */}
          <div className="flex justify-between items-start gap-4">
            <h3 className="text-xl sm:text-2xl font-bold text-base-content leading-tight">
              {item.title}
            </h3>
            <div className="text-xl sm:text-2xl font-extrabold text-primary whitespace-nowrap">
              {currencySymbol}
              {item.price.toLocaleString()}
            </div>
          </div>

          <div className="divider my-1"></div>

          {/* Dimensions Grid */}
          <div>
            <p className="text-xs uppercase tracking-wider text-base-content/60 font-semibold mb-2">
              Frame Dimensions
            </p>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-base-200/70 rounded-xl p-3">
                <span className="block text-xs text-base-content/60">Width</span>
                <span className="text-base sm:text-lg font-bold">
                  {item.size.width} <span className="text-xs font-normal">{unit}</span>
                </span>
              </div>

              <div className="bg-base-200/70 rounded-xl p-3">
                <span className="block text-xs text-base-content/60">Height</span>
                <span className="text-base sm:text-lg font-bold">
                  {item.size.height} <span className="text-xs font-normal">{unit}</span>
                </span>
              </div>

              <div className="bg-base-200/70 rounded-xl p-3">
                <span className="block text-xs text-base-content/60">Unit</span>
                <span className="text-base sm:text-lg font-bold uppercase">
                  {unit}
                </span>
              </div>
            </div>
          </div>

          {/* Mobile-friendly Action Button */}
          <div className="modal-action mt-4">
            <button
              onClick={handleClose}
              className="btn btn-primary w-full sm:w-auto"
            >
              Close Details
            </button>
          </div>
        </div>
      </div>

      {/* Clicking outside closes the modal */}
      <form method="dialog" className="modal-backdrop">
        <button onClick={handleClose}>close</button>
      </form>
    </dialog>
  );
};