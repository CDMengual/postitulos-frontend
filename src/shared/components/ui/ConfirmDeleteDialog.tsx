"use client";
import { Button, Typography } from "@mui/material";
import { useState } from "react";
import DeleteOutline from "@mui/icons-material/DeleteOutline";
import FormDialog from "./FormDialog";
interface ConfirmDeleteDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title?: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmColor?: "primary" | "error" | "warning" | "info" | "success";
  highlightText?: string;
}

export default function ConfirmDeleteDialog({
  open,
  onClose,
  onConfirm,
  title = "Confirmar acción",
  message = "¿Estás seguro de realizar esta acción?",
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  confirmColor = "error",
  highlightText,
}: ConfirmDeleteDialogProps) {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    try {
      setLoading(true);
      await Promise.resolve(onConfirm());
    } finally {
      setLoading(false);
    }
  };

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title={title}
      icon={<DeleteOutline />}
      destructive
      busy={loading}
      maxWidth="xs"
      cancelLabel={cancelLabel}
      actions={
        <Button loading={loading} onClick={handleConfirm} color={confirmColor} variant="contained">
          {confirmLabel}
        </Button>
      }
    >
      <Typography>
        {message.replace(/\?$/, "")}
        {highlightText && <strong> {highlightText}</strong>}?
      </Typography>
    </FormDialog>
  );
}
