import { Avatar, Box, Stack, Typography } from "@mui/material";

interface Person {
  nombre: string;
  apellido: string;
  email?: string | null;
}

const colors = [
  ["#e5f7f9", "#006b78"],
  ["#f4f3ff", "#5925dc"],
  ["#eff8ff", "#175cd3"],
  ["#ecfdf3", "#067647"],
  ["#fffaeb", "#b54708"],
];

export default function PersonCell({ person }: { person: Person }) {
  const { nombre, apellido, email } = person;
  const fullName = [apellido, nombre].filter(Boolean).join(", ");
  const initials = [nombre, apellido]
    .map((part) => part?.trim()[0])
    .join("")
    .toUpperCase();
  const index = Array.from(fullName).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const [bgcolor, color] = colors[index % colors.length];
  return (
    <Stack direction="row" alignItems="center" gap={1.25} height="100%">
      <Avatar
        aria-hidden="true"
        sx={{ width: 34, height: 34, fontSize: 13, fontWeight: 600, bgcolor, color }}
      >
        {initials}
      </Avatar>
      <Box minWidth={0}>
        <Typography variant="body2" noWrap fontWeight={600} title={fullName}>
          {fullName}
        </Typography>
        {email && (
          <Typography variant="caption" component="div" noWrap color="text.secondary" title={email}>
            {email}
          </Typography>
        )}
      </Box>
    </Stack>
  );
}
