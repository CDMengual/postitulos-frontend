"use client";
import { useId, useState, type ReactNode } from "react";
import { Box, Paper, Tabs, Tab } from "@mui/material";
import { panelStyle } from "@/shared/theme/gestion";
type Section = { label: string; content: ReactNode };
export default function DetailTabs({ sections }: { sections: (Section | false | undefined)[] }) {
  const id = useId();
  const [index, setIndex] = useState(0);
  const items = sections.filter((item): item is Section => !!item);
  const active = index < items.length ? index : 0;
  return (
    <Paper variant="outlined" sx={{ ...panelStyle, minWidth: 0 }}>
      <Tabs
        variant="scrollable"
        allowScrollButtonsMobile
        aria-label="Secciones de la ficha"
        value={active}
        onChange={(_, value) => setIndex(value)}
        sx={{ borderBottom: 1, borderColor: "divider", px: 1 }}
      >
        {items.map(({ label }, i) => (
          <Tab key={label} label={label} id={id + "-tab-" + i} aria-controls={id + "-panel-" + i} />
        ))}
      </Tabs>
      {items.map(({ label, content }, i) => (
        <Box
          key={label}
          hidden={active !== i}
          role="tabpanel"
          id={id + "-panel-" + i}
          aria-labelledby={id + "-tab-" + i}
          sx={{ p: { xs: 2, sm: 3 }, overflowWrap: "anywhere" }}
        >
          {active === i && content}
        </Box>
      ))}
    </Paper>
  );
}
