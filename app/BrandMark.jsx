import Image from 'next/image';
export default function BrandMark({size=42}) {
  return <picture>
    <source media="(prefers-color-scheme: dark)" srcSet="/face_recognition_logo_escuro.png" />
    <Image className="brand-mark" src="/face_recognition_logo_claro.png" unoptimized width={size} height={size} alt="" loading="eager" />
  </picture>;
}
