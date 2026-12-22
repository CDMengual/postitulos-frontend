import { useId, useRef, useState } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import { UploadFileOutlined, DeleteOutline, InsertDriveFileOutlined } from "@mui/icons-material";

interface Props {
  label: string;
  required?: boolean;
  file: File | null;
  onChange: (file: File | null) => void;
}

export default function AttachmentField({ label, required, file, onChange }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState("");
  const id = useId();
  function choose(files: FileList | null) {
    if (!files?.length) return;
    if (files.length !== 1 || !/\.(pdf|jpe?g|png)$/i.test(files[0].name)) {
      setError(
        "Elegí un solo archivo PDF, JPG o PNG." + (file ? " Se conserva el archivo anterior." : "")
      );
      return;
    }
    setError("");
    onChange(files[0]);
  }
  return (
    <Stack spacing={1} role="group" aria-labelledby={id}>
      <Typography id={id} fontWeight={600}>
        {label}
        {required ? " *" : ""}
      </Typography>
      <Box
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          choose(e.dataTransfer.files);
        }}
        sx={{
          p: 2,
          border: "1px dashed",
          borderColor: over ? "primary.dark" : "#9aafbb",
          bgcolor: over ? "#e5f7f9" : "#f8fafc",
          borderRadius: "12px",
          textAlign: "center",
        }}
      >
        <input
          hidden
          ref={input}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={(e) => {
            choose(e.target.files);
            e.target.value = "";
          }}
        />
        <Button
          onClick={() => input.current?.click()}
          startIcon={<UploadFileOutlined />}
          sx={{ color: "#006b78" }}
          aria-describedby={id}
        >
          {file ? "Cambiar archivo" : "Seleccionar archivo"}
        </Button>
        <Typography variant="body2" color="text.secondary">
          También podés arrastrar un PDF, JPG o PNG acá.
        </Typography>
      </Box>
      {file && (
        <Stack direction="row" alignItems="center" gap={1}>
          <InsertDriveFileOutlined color="action" />
          <Typography flex={1} minWidth={0} variant="body2">
            {file.name}
          </Typography>
          <Button
            color="error"
            startIcon={<DeleteOutline />}
            onClick={() => {
              setError("");
              onChange(null);
            }}
          >
            Quitar
          </Button>
        </Stack>
      )}
      {error && (
        <Typography role="alert" color="error" variant="body2">
          {error}
        </Typography>
      )}
    </Stack>
  );
}
