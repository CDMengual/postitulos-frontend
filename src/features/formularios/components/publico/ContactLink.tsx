import { Link } from "@mui/material";
export const contactEmail = "postituloseducacionsuperior@abc.gob.ar";
export default function ContactLink() {
  return (
    <Link href={"mailto:" + contactEmail} sx={{ color: "#006b78", overflowWrap: "anywhere" }}>
      {contactEmail}
    </Link>
  );
}
