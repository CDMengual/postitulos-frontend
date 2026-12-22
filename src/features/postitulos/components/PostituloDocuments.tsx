"use client";

import { Box, Link, Typography } from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import type { Postitulo } from "../model/types";
import { getHttpDocumentUrl } from "../model/documents";

type Documents = Pick<
  Postitulo,
  | "resolucionNumero"
  | "resolucion"
  | "resolucionPuntajeNumero"
  | "resolucionPuntaje"
  | "dictamenNumero"
  | "dictamen"
  | "programa"
  | "planEstudios"
>;

export function PostituloDocumentLink({
  url,
  identifier,
  fallback,
}: {
  url?: string | null;
  identifier?: string | null;
  fallback: string;
}) {
  const href = getHttpDocumentUrl(url);
  const text = identifier?.trim() || (href ? fallback : "No disponible");
  return href ? (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      underline="hover"
      sx={{
        display: "inline-flex",
        alignItems: "baseline",
        gap: 0.75,
        fontWeight: 500,
        overflowWrap: "anywhere",
        maxWidth: "100%",
      }}
    >
      <span>{text}</span>
      <OpenInNewIcon sx={{ fontSize: 15, flexShrink: 0 }} />
    </Link>
  ) : (
    <>{text}</>
  );
}

export default function PostituloDocuments({
  postitulo,
  showHeading = true,
  outlined = true,
}: {
  postitulo?: Documents | null;
  showHeading?: boolean;
  outlined?: boolean;
}) {
  const items = documentItems(postitulo);
  if (!items.length) return null;
  return (
    <Box>
      {showHeading && (
        <Typography variant="subtitle2" fontWeight={600} mb={1.5}>
          Documentos del postítulo
        </Typography>
      )}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
          gap: 2,
        }}
      >
        {items.map(({ label, ...document }) => (
          <Box
            key={label}
            sx={{
              p: outlined ? 2 : 0,
              border: outlined ? "1px solid" : "none",
              borderColor: "divider",
              borderRadius: outlined ? 2 : 0,
              minWidth: 0,
            }}
          >
            <Typography variant="body2" color="text.secondary" mb={0.75}>
              {label}
            </Typography>
            <Typography component="div">
              <PostituloDocumentLink {...document} />
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
export function documentItems(postitulo?: Documents | null) {
  return [
    {
      label: "Resolución",
      identifier: postitulo?.resolucionNumero,
      url: postitulo?.resolucion,
      fallback: "Ver resolución",
    },
    {
      label: "Resolución de puntaje",
      identifier: postitulo?.resolucionPuntajeNumero,
      url: postitulo?.resolucionPuntaje,
      fallback: "Ver resolución de puntaje",
    },
    {
      label: "Dictamen",
      identifier: postitulo?.dictamenNumero?.trim()
        ? "Dictamen N.º " + postitulo.dictamenNumero.trim()
        : null,
      url: postitulo?.dictamen,
      fallback: "Ver dictamen",
    },
    {
      label: "Programa",
      url: getHttpDocumentUrl(postitulo?.programa) || postitulo?.planEstudios,
      fallback: "Ver programa",
    },
  ].filter((item) => item.identifier?.trim() || getHttpDocumentUrl(item.url));
}
