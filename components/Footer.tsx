import Link from "next/link";
import CurrentYear from "@/components/CurrentYear";

export default function Footer() {
  return (
    <footer>
      <Link href="/" className="logo">
        LYNK<span>.</span>
      </Link>
      <p>Shorten links. Simplify sharing.</p>
      <p>
        © <CurrentYear /> LYNK
      </p>
    </footer>
  );
}
