import React, { useState } from 'react';
import { Lock, Globe, Users, UserCheck, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { createPortal } from 'react-dom';
import { A, BIZ_LABEL } from '@/features/courses/components/holes/analytical/tokens';

export type VisibilityValue = 'public' | 'followers' | 'friends' | 'private';

/** Presentation order only. Never derive privacy ranking from this array. */
const VISIBILITY_OPTIONS = [
  { value: 'public' as VisibilityValue, label: 'Everyone', icon: Globe },
  { value: 'followers' as VisibilityValue, label: 'Followers & Friends', icon: Users },
  { value: 'friends' as VisibilityValue, label: 'Friends only', icon: UserCheck },
  { value: 'private' as VisibilityValue, label: 'Only me', icon: Lock },
];

/** Canonical privacy ranking, most public → most private. Used for safe fallbacks. */
const PRIVACY_ORDER: VisibilityValue[] = ['public', 'followers', 'friends', 'private'];

/** The sheet still names itself; the CONTROL no longer repeats its own label. */
const SHEET_TITLE = 'Visible to';

interface VisibilityDropdownProps {
  value: VisibilityValue;
  onChange: (value: VisibilityValue) => void;
  disabled?: boolean;
  className?: string;
  /**
   * Which values this control offers. Omitted = all four, exactly as before.
   * A stored value outside the set collapses to the most private offered
   * option for display only — nothing is written back.
   */
  allow?: VisibilityValue[];
}

/**
 * A quiet action, not a pill: icon, value, chevron. The words "Visible to"
 * live in the LABEL beside it - once per section, never inside the control.
 */
export const VisibilityDropdown: React.FC<VisibilityDropdownProps> = ({
  value,
  onChange,
  disabled = false,
  className,
  allow,
}) => {
  const [open, setOpen] = useState(false);
  const options = allow?.length
    ? VISIBILITY_OPTIONS.filter(o => allow.includes(o.value))
    : VISIBILITY_OPTIONS;
  // A stored value the control no longer offers reads as the most private
  // option available (display only — never written back).
  const effectiveValue = options.some(o => o.value === value)
    ? value
    : (options.length
        ? PRIVACY_ORDER.slice().reverse().find(v => options.some(o => o.value === v)) || 'private'
        : 'private');
  const selectedOption = options.find(o => o.value === effectiveValue) || options[0] || VISIBILITY_OPTIONS[VISIBILITY_OPTIONS.length - 1];
  const Icon = selectedOption.icon;

  const handleSelect = (val: VisibilityValue) => {
    onChange(val);
    setOpen(false);
  };

  return (
    <>
      <div className={className}>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`${SHEET_TITLE}: ${selectedOption.label}`}
          className={cn(
            'flex items-center gap-1.5 bg-transparent border-0 p-0',
            disabled && 'opacity-50 pointer-events-none'
          )}
          style={{ ...BIZ_LABEL, color: A.INK, minHeight: 44, whiteSpace: 'nowrap' }}
        >
          <Icon size={9} strokeWidth={3} />
          <span style={{ ...BIZ_LABEL, color: A.INK }}>{selectedOption.label}</span>
          <ChevronDown size={9} strokeWidth={3} />
        </button>
      </div>


      {createPortal(
        <AnimatePresence>
          {open && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 bg-black/40 z-[300]"
                onClick={() => setOpen(false)}
              />
              {/* Sheet */}
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 28, stiffness: 300 }}
                className="fixed bottom-0 left-0 right-0 z-[301] bg-[#0A0A0C] border-t border-white/[.08] rounded-t-2xl pb-[env(safe-area-inset-bottom)]"
              >
                {/* Handle */}
                <div className="flex justify-center pt-3 pb-1">
                  <div className="w-9 h-1 rounded-full bg-white/[.18]" />
                </div>

                {/* Title */}
                <p className="text-sm font-semibold text-[#F8FAFC] text-center py-2">
                  {SHEET_TITLE}
                </p>

                {/* Options */}
                <div className="pb-4">
                  {options.map((option) => {
                    const OptionIcon = option.icon;
                    const isSelected = option.value === effectiveValue;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => handleSelect(option.value)}
                        className={cn(
                          'w-full flex items-center gap-3 px-4 py-3 text-left transition-colors active:bg-white/[.08] min-h-[52px]',
                          isSelected && 'bg-white/[.08]'
                        )}
                      >
                        <OptionIcon className="h-5 w-5 text-[rgba(248,250,252,.62)]" />
                        <span className="flex-1 text-sm font-medium text-[#F8FAFC]">
                          {option.label}
                        </span>
                        {isSelected && (
                          <span className="text-primary font-semibold text-sm">✓</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
};

export const visibilityLabel = (v: VisibilityValue) =>
  VISIBILITY_OPTIONS.find(o => o.value === v)?.label || 'Everyone';

/**
 * The visibility ROW: LABEL "Visible to" on the left, the quiet control on the
 * right. This is what keeps the heading and the value on one line each.
 */
export const VisibilityRow: React.FC<{
  value: VisibilityValue;
  onChange: (v: VisibilityValue) => void;
  disabled?: boolean;
  /** Omitted = all four options, exactly as before. */
  allow?: VisibilityValue[];
}> = ({ value, onChange, disabled, allow }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      minHeight: 44,
    }}
  >
    <span style={BIZ_LABEL}>{SHEET_TITLE}</span>
    <VisibilityDropdown value={value} onChange={onChange} disabled={disabled} allow={allow} />
  </div>
);
