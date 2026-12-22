import { Link } from "@mui/material";
const email = "postituloseducacionsuperior@abc.gob.ar";
export default function ContactLink() {
  return (
    <Link href={"mailto:" + email} sx={{ color: "#006b78", overflowWrap: "anywhere" }}>
      {email}
    </Link>
  );
}
