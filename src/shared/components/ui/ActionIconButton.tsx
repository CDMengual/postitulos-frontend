"use client";
import { IconButton, Tooltip, type IconButtonProps } from "@mui/material";
type Props = IconButtonProps & { "aria-label": string };
export default function ActionIconButton(props: Props) {
  const button = <IconButton {...props} />;
  return props.disabled ? button : <Tooltip title={props["aria-label"]}>{button}</Tooltip>;
}
