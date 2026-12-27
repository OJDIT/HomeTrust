import Image from "next/image";
import Link from "next/link";

export function Brand({ inverse = false }: { inverse?: boolean }) {
  return <Link className="brand" href="/"><span className="brand-mark"><Image src="/brand-mark.png" alt="" width={35} height={35} priority /></span><span className={inverse ? "brand-name brand-inverse" : "brand-name"}>HomeTrust<span className="brand-sub">by TheArkitecktsHub</span></span></Link>;
}
