/**
 * ConfirmModal Component
 * A reusable confirmation modal for delete/action confirmations
 */

import { X } from 'lucide-react';
import Button from './Button';

const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'default', // 'default', 'danger', 'warning', 'primary'
  loading = false,
  isLoading = false, // Alternative prop name
  confirmVariant = null, // Override type for confirm button
  children
}) => {
  if (!isOpen) return null;

  const isActuallyLoading = loading || isLoading;
  const buttonType = confirmVariant || type;

  // Map type to Button variant
  const getButtonVariant = () => {
    switch (buttonType) {
      case 'danger':
        return 'danger';
      case 'warning':
        return 'danger'; // Use danger as warning isn't in Button variants
      case 'primary':
        return 'primary';
      default:
        return 'primary';
    }
  };

  const handleConfirm = () => {
    if (!isActuallyLoading) {
      onConfirm();
    }
  };

  const handleClose = () => {
    if (!isActuallyLoading) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">
              {title}
            </h3>
            <button
              onClick={handleClose}
              disabled={isActuallyLoading}
              className="text-gray-400 hover:text-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            <p className="text-sm text-gray-600 mb-4">
              {message}
            </p>
            {children}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
            <Button
              onClick={handleClose}
              disabled={isActuallyLoading}
              variant="outline"
              className="min-w-[80px]"
            >
              {cancelText}
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={isActuallyLoading}
              variant={getButtonVariant()}
              loading={isActuallyLoading}
              className="min-w-[80px]"
            >
              {confirmText}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;

