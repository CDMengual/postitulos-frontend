import { InputAdornment, TextField, useMediaQuery, useTheme } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";

interface Props {
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}

export default function SearchField({ placeholder, value, onChange }: Props) {
  const theme = useTheme();
  const compact = useMediaQuery(theme.breakpoints.down("sm"));
  const hint = placeholder.replace(/^Buscar por /, "");
  return (
    <TextField
      size="small"
      type="search"
      placeholder={compact ? hint.charAt(0).toUpperCase() + hint.slice(1) : placeholder}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      sx={{
        flex: "2 1 280px",
        minWidth: 0,
        "& input::placeholder": { color: "#657687", opacity: 1 },
      }}
      slotProps={{
        htmlInput: { "aria-label": placeholder },
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" />
            </InputAdornment>
          ),
        },
      }}
    />
  );
}
