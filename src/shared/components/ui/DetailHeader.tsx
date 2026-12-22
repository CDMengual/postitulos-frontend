import type { ComponentProps } from "react";
import Link from "next/link";
import { Breadcrumbs, Link as MuiLink, Typography } from "@mui/material";
import { menuGroups } from "@/constants/menu";
import PageHeader from "./PageHeader";

interface Props extends ComponentProps<typeof PageHeader> {
  section: string;
  parent?: { href: string; label: string };
}
export default function DetailHeader({ section, parent, ...props }: Props) {
  const path = "/gestion/" + section;
  const item = menuGroups.flatMap((group) => group.items).find((entry) => entry.path === path);
  const links = [
    { href: "/gestion", label: "Inicio" },
    { href: path, label: item?.label ?? section },
    ...(parent ? [parent] : []),
  ];
  return (
    <PageHeader
      {...props}
      icon={item && <item.icon />}
      breadcrumbs={
        <Breadcrumbs aria-label="Ruta de navegación" sx={{ fontSize: 14 }}>
          {links.map(({ href, label }) => (
            <MuiLink key={href} component={Link} href={href} underline="hover" color="primary.dark">
              {label}
            </MuiLink>
          ))}
          <Typography variant="body2">Detalle</Typography>
        </Breadcrumbs>
      }
    />
  );
}
