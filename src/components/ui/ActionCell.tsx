import React, { useState, useEffect, useRef, useCallback } from "react";
import { FaEye } from "react-icons/fa6";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import { TfiMore } from "react-icons/tfi";
import {
  useFloating,
  offset,
  flip,
  shift,
  autoUpdate,
  FloatingPortal,
} from "@floating-ui/react";

interface ActionCellProps {
  rowId: number | string;
  onEdit?: (id: number | string) => void;
  onDelete?: (id: number | string) => void;
  onView?: (id: number | string) => void;
  toggleAction?: () => void;
  canView?: boolean;
  otherActions?: OtherActionProps[];
}

export interface OtherActionProps {
  name: string;
  icon?: React.ReactNode;
  action: () => void;
}

const ActionCell: React.FC<ActionCellProps> = ({
  rowId,
  onEdit,
  onDelete,
  onView,
  canView = false,
  otherActions = [],
  toggleAction,
}) => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { refs, floatingStyles } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: "bottom-end",
    middleware: [offset(6), flip(), shift()],
    whileElementsMounted: autoUpdate,
  });

  const setReferenceRef = useCallback(
    (node: HTMLButtonElement | null) => {
      refs.setReference(node);
    },
    [refs],
  );

  const setFloatingRef = useCallback(
    (node: HTMLDivElement | null) => {
      refs.setFloating(node);
    },
    [refs],
  );

  // Handle clicking outside since Portal moves it out of the local DOM tree
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        // Only close if the click isn't inside the floating element itself
        const floatingEl = refs.floating.current;
        if (floatingEl && floatingEl.contains(event.target as Node)) return;

        setOpen(false);
      }
    };

    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open, refs.floating]);

  return (
    <div ref={dropdownRef}>
      <button
        type="button"
        ref={setReferenceRef}
        aria-label="Row actions"
        aria-haspopup="menu"
        aria-expanded={open}
        className={`flex h-8 items-center justify-center gap-1 rounded-md border border-primary/5 bg-white px-2 text-[11px] font-medium text-primary hover:bg-primary/10 ${open ? "bg-primary/20" : ""}`}
        onClick={() => {
          setOpen(!open);
          if (toggleAction) {
            toggleAction();
          }
        }}
      >
        <TfiMore size={16} className="rotate-90 text-primary" />
      </button>

      {/* 2. Wrap the menu in FloatingPortal */}
      {open && (
        <FloatingPortal>
          <div
            ref={setFloatingRef}
            style={{ ...floatingStyles, zIndex: 9999 }}
            className="flex flex-col bg-white rounded-lg shadow-xl border border-gray-100 min-w-28 text-[10px]"
          >
            {(canView || onView) && (
              <button
                className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 cursor-pointer border-b border-b-primary/10"
                onClick={() => {
                  onView?.(rowId);
                  setOpen(false);
                }}
              >
                <FaEye /> View
              </button>
            )}
            {onEdit && (
              <button
                className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 cursor-pointer"
                onClick={() => {
                  onEdit(rowId);
                  setOpen(false);
                }}
              >
                <FiEdit /> Edit
              </button>
            )}
            {onDelete && (
              <button
                className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 cursor-pointer text-red-600 border-t border-gray-50"
                onClick={() => {
                  onDelete(rowId);
                  setOpen(false);
                }}
              >
                <FiTrash2 /> Delete
              </button>
            )}
            {otherActions.map((action, index) => (
              <button
                key={index}
                onClick={() => {
                  action.action();
                  setOpen(false);
                }}
                className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 cursor-pointer border-t border-gray-50 text-xs"
              >
                {action.icon && (
                  <span className="text-inherit">{action.icon}</span>
                )}
                {action.name}
              </button>
            ))}
          </div>
        </FloatingPortal>
      )}
    </div>
  );
};

export default ActionCell;
