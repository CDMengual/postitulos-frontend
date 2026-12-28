"use client";

import ActionIconButton from "@/shared/components/ui/ActionIconButton";
import { useId, useState, type ReactNode } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
  type DialogProps,
} from "@mui/material";
import { Close, WarningAmberRounded } from "@mui/icons-material";

interface Props {
  open: boolean;
  onClose: () => void;
  onExited?: () => void;
  title: string;
  description?: string;
  icon: ReactNode;
  busy: boolean;
  dirty?: boolean;
  children: ReactNode;
  actions: ReactNode;
  maxWidth?: DialogProps["maxWidth"];
  cancelLabel?: string;
  destructive?: boolean;
}

export default function FormDialog({
  open,
  onClose,
  onExited,
  title,
  description,
  icon,
  busy,
  dirty,
  children,
  actions,
  maxWidth = "sm",
  cancelLabel = "Cancelar",
  destructive,
}: Props) {
  const [confirm, setConfirm] = useState(false);
  const compact = useMediaQuery(useTheme().breakpoints.down("sm"));
  const heading = useId();
  const discardHeading = useId();
  const requestClose = () => {
    if (busy) return;
    if (dirty) setConfirm(true);
    else onClose();
  };
  return (
    <>
      <Dialog
        open={open}
        onClose={requestClose}
        fullWidth
        maxWidth={maxWidth}
        fullScreen={compact && maxWidth !== "xs"}
        aria-labelledby={heading}
        slotProps={{
          transition: { onExited },
          paper: {
            sx: {
              p: 0,
              borderRadius: compact && maxWidth !== "xs" ? 0 : "20px",
              maxHeight: compact && maxWidth !== "xs" ? "100%" : undefined,
            },
          },
        }}
      >
        <DialogTitle
          component="div"
          sx={{ display: "flex", alignItems: "center", gap: 1.5, p: { xs: 2, sm: 2.5 } }}
        >
          <Box
            sx={{
              display: "grid",
              placeItems: "center",
              width: 44,
              height: 44,
              flexShrink: 0,
              borderRadius: 3,
              bgcolor: destructive ? "#fef3f2" : "#e5f7f9",
              color: destructive ? "error.dark" : "primary.dark",
            }}
          >
            {icon}
          </Box>
          <Box flex={1} minWidth={0}>
            <Typography component="h2" id={heading} variant="h6">
              {title}
            </Typography>
            {description && (
              <Typography variant="body2" color="text.secondary">
                {description}
              </Typography>
            )}
          </Box>
          <ActionIconButton aria-label="Cerrar" onClick={requestClose} disabled={busy}>
            <Close fontSize="small" />
          </ActionIconButton>
        </DialogTitle>
        <DialogContent
          dividers
          aria-busy={busy}
          sx={{ p: { xs: 2, sm: 3 }, overflowWrap: "anywhere" }}
        >
          {children}
        </DialogContent>
        <DialogActions
          disableSpacing
          sx={{ px: { xs: 2, sm: 3 }, py: 2, flexWrap: "wrap", gap: 1, bgcolor: "#f8fafc" }}
        >
          <Button onClick={requestClose} disabled={busy} sx={{ color: "text.secondary" }}>
            {cancelLabel}
          </Button>
          {actions}
        </DialogActions>
      </Dialog>
      <Dialog
        open={open && confirm}
        onClose={() => setConfirm(false)}
        maxWidth="xs"
        fullWidth
        aria-labelledby={discardHeading}
      >
        <DialogTitle id={discardHeading}>
          <Stack component="span" direction="row" gap={1} alignItems="center">
            <WarningAmberRounded color="warning" />
            ¿Descartar cambios?
          </Stack>
        </DialogTitle>
        <DialogContent>Si salís ahora, se perderán los cambios sin guardar.</DialogContent>
        <DialogActions sx={{ flexWrap: "wrap" }}>
          <Button autoFocus onClick={() => setConfirm(false)}>
            Seguir editando
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => {
              setConfirm(false);
              onClose();
            }}
          >
            Descartar
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
