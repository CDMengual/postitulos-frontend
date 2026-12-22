"use client";

import { useState } from "react";
import { Box, Menu, MenuItem, CircularProgress } from "@mui/material";
import { KeyboardArrowDown } from "@mui/icons-material";
import { getEstadoCohorteMeta, getEstadoCursanteMeta } from "@/constants/pillColor";
import Pill from "./Pill";

interface Option {
  label: string;
  value: string;
  color: string;
}

interface PillMenuProps {
  value: string;
  options: Option[];
  onChange: (newValue: string) => Promise<void> | void;
  filled?: boolean;
  disabled?: boolean;
}

export default function PillMenu({
  value,
  options,
  onChange,
  filled,
  disabled = false,
}: PillMenuProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [loading, setLoading] = useState(false);

  const current =
    options.find((o) => o.value === value) ??
    (value === "CANCELADA" ? getEstadoCohorteMeta(value) : getEstadoCursanteMeta(value));

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    if (!loading && !disabled) setAnchorEl(event.currentTarget);
  };

  const handleSelect = async (val: string) => {
    setAnchorEl(null);
    if (val === value) return;
    setLoading(true);

    try {
      await onChange(val);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Pill
        label={
          loading ? (
            <CircularProgress size={14} color="inherit" />
          ) : (
            <Box
              component="span"
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.5,
                verticalAlign: "middle",
              }}
            >
              {current.label}
              {!disabled && <KeyboardArrowDown sx={{ fontSize: 16 }} />}
            </Box>
          )
        }
        color={current.color}
        variant={filled ? "filled" : "outlined"}
        onClick={handleClick}
        aria-haspopup="menu"
        aria-expanded={Boolean(anchorEl)}
        disabled={disabled || loading}
      />

      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
        {options.map((opt) => (
          <MenuItem
            key={opt.value}
            onClick={() => handleSelect(opt.value)}
            selected={opt.value === value}
          >
            {opt.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
