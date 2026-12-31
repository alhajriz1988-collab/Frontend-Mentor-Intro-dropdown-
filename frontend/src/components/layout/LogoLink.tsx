import Image from "next/image";
import Link from "next/link";

export default function LogoLink() {
  return (
    <Link href="/" className="inline-block shrink-0">
      <Image src="/images/logo-snap.png" alt="snap" width={84} height={27} />
    </Link>
  );
}
