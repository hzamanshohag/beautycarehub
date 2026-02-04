import Image from "next/image";

export default function Logo() {
  return (
    <div className="relative w-17.5 h-17.5">
      <Image
        src="/images/logo.png"
        alt="beautycarehubbd-logo"
        fill
        priority
        className="object-contain"
      />
    </div>
  );
}
