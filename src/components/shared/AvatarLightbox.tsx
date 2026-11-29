/**
 * AvatarLightbox - Fullscreen avatar/profile photo viewer with pinch-zoom
 */

import React, { useEffect, useCallback, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, PanInfo, useDragControls } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { lockBodyScroll, unlockBodyScroll } from '@/lib/bodyScrollLock';
import { getAvatarFallbackGradient } from '@/lib/avatarFallback';
import { usePinchZoomPointer } from '@/hooks/usePinchZoomPointer';

export interface AvatarLightboxProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  altText?: string;
  shape?: 'circle' | 'squircle';
  fallbackInitial?: string;
  /** Subject's id. THE fallback key; altText is a last resort. */
  subjectId?: string | null;
  /** MEMBER OR ENTITY — both now share the one canonical dark fallback fill.
   *  The prop stays so callers need not change. */
  subject?: 'member' | 'entity';
}

export const AvatarLightbox: React.FC<AvatarLightboxProps> = ({
  isOpen,
  onClose,
  imageUrl,
  altText = 'Profile photo',
  shape = 'squircle',
  fallbackInitial,
  subjectId,
  subject = 'member',
}) => {
  const fallbackKey = subjectId || altText;
  const fallbackFill = getAvatarFallbackGradient(fallbackKey);
  const [imgFailed, setImgFailed] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const { ref: zoomRef, imgRef, style: zoomStyle, scale, reset: resetZoom } = usePinchZoomPointer({ restTouchAction: 'none' });
  const isZoomed = scale > 1;
  // Brief 58 §7: swipe-to-dismiss starts only from ONE finger at 1x. A second
  // finger mid-swipe ends the swipe without closing and hands over to pinch.
  const dragControls = useDragControls();
  const activePointers = useRef<Set<number>>(new Set());
  const pinchedDuringDrag = useRef(false);

  const handlePointerDown = (e: React.PointerEvent) => {
    activePointers.current.add(e.pointerId);
    if (activePointers.current.size === 1) {
      pinchedDuringDrag.current = false;
      if (!isZoomed) dragControls.start(e);
    } else {
      pinchedDuringDrag.current = true;
      dragControls.stop();
    }
  };
  const handlePointerEnd = (e: React.PointerEvent) => {
    activePointers.current.delete(e.pointerId);
  };

  useEffect(() => {
    setImgFailed(false);
    resetZoom();
  }, [imageUrl, resetZoom]);

  const handleEscape = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    document.addEventListener('keydown', handleEscape);
    lockBodyScroll();
    requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });
    return () => {
      document.removeEventListener('keydown', handleEscape);
      unlockBodyScroll();
    };
  }, [isOpen, handleEscape]);

  useEffect(() => {
    if (!isOpen) return;
    window.history.pushState({ lightbox: true }, '');
    const handlePop = () => onClose();
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, [isOpen, onClose]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (pinchedDuringDrag.current || activePointers.current.size > 1) return;
    if (info.offset.y > 100 || info.velocity.y > 500) onClose();
  };

  const shapeClass = shape === 'circle' ? 'rounded-r-pill' : 'rounded-r-avatar';
  const showFallback = !imageUrl || imgFailed;

  const content = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[9999] flex items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={altText}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/90"
            onClick={handleBackdropClick}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Close button */}
          <motion.button
            ref={closeBtnRef}
            className="absolute right-4 z-50 w-11 h-11 flex items-center justify-center text-white/80 hover:text-white bg-black/30 rounded-full transition-colors"
            style={{ top: 'max(16px, env(safe-area-inset-top, 16px))' }}
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.1 }}
            aria-label="Close"
          >
            <X className="w-6 h-6" />
          </motion.button>

          {/* Avatar container - draggable for swipe dismiss, disabled when zoomed */}
          <motion.div
            data-testid="avatar-lightbox-frame"
            data-zoomed={isZoomed ? 'true' : 'false'}
            className={cn(
              'relative shadow-2xl',
              'w-72 h-72 sm:w-80 sm:h-80 md:w-96 md:h-96',
              // Zoomed: the frame stops clipping so the photo can grow past it.
              isZoomed ? 'overflow-visible rounded-none' : cn('overflow-hidden', shapeClass)
            )}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            drag={isZoomed ? false : "y"}
            dragControls={dragControls}
            dragListener={false}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={0.7}
            onDragEnd={handleDragEnd}
            style={{ touchAction: 'none' }}
          >
            {showFallback ? (
              fallbackInitial ? (
                <div
                  className="w-full h-full flex items-center justify-center"
                  style={{ background: fallbackFill }}
                >
                  <span className="text-6xl sm:text-7xl md:text-8xl font-bold text-white">
                    {fallbackInitial}
                  </span>
                </div>
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center"
                  style={{ background: fallbackFill }}
                >
                  <span className="text-white/70 text-sm">No image</span>
                </div>
              )
            ) : (
              <div ref={zoomRef} style={zoomStyle} className="w-full h-full">
                <img
                  ref={imgRef}
                  src={imageUrl}
                  alt={altText}
                  className="w-full h-full object-cover"
                  draggable={false}
                  onError={() => setImgFailed(true)}
                />
              </div>
            )}
          </motion.div>

          {/* Hint text */}
          <motion.p
            className="absolute left-0 right-0 text-center text-white/50 text-sm"
            style={{ bottom: 'max(24px, calc(env(safe-area-inset-bottom, 0px) + 16px))' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.3 }}
          >
            {isZoomed ? 'Double-tap to reset zoom' : 'Tap outside or swipe down to close'}
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return createPortal(content, document.body);
};

export default AvatarLightbox;
