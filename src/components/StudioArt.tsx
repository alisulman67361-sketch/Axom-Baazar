import React, { useState } from 'react';
import { CategoryId, Product } from '../types';

export const ShopEaseLogo: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const dims = size === 'lg' ? 'w-14 h-14' : size === 'sm' ? 'w-7 h-7' : 'w-9 h-9';
  return (
    <svg
      viewBox="0 0 64 64"
      className={`${dims} shrink-0`}
      fill="none"
      aria-hidden="true"
    >
      {/* Handle */}
      <path
        d="M22 20V15C22 9.47715 26.4772 5 32 5C37.5228 5 42 9.47715 42 15V20"
        stroke="#5B21B6"
        strokeWidth="4.5"
        strokeLinecap="round"
        className="dark:stroke-violet-400"
      />
      {/* Bag Body */}
      <path
        d="M13 21C13 18.7909 14.7909 17 17 17H47C49.2091 17 51 18.7909 51 21L54.5 52C54.7761 54.4426 52.8669 56.5 50.4092 56.5H13.5908C11.1331 56.5 9.22386 54.4426 9.5 52L13 21Z"
        fill="url(#shopease-bag-grad)"
      />
      {/* Shopping Cart Inside */}
      <path
        d="M21 29H24.5L27.2 41.5H40.5L43 32.5H26"
        stroke="white"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="29" cy="46.5" r="2.2" fill="white" />
      <circle cx="39" cy="46.5" r="2.2" fill="white" />
      <defs>
        <linearGradient id="shopease-bag-grad" x1="12" y1="17" x2="52" y2="57" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7C3AED" />
          <stop offset="1" stopColor="#4C1D95" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export const CategoryArtwork: React.FC<{ categoryId: CategoryId; className?: string }> = ({
  categoryId,
  className = 'w-14 h-14',
}) => {
  switch (categoryId) {
    case 'fashion':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path
            d="M26 16L13 25L19 37L26 33V64H54V33L61 37L67 25L54 16C51 20 46 22 40 22C34 22 29 20 26 16Z"
            fill="#F43F5E"
          />
          <path
            d="M32 16C34 19 37 20.5 40 20.5C43 20.5 46 19 48 16"
            stroke="#FFE4E6"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'electronics':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path
            d="M20 44V38C20 26.9543 28.9543 18 40 18C51.0457 18 60 26.9543 60 38V44"
            stroke="#1E1B4B"
            strokeWidth="6"
            strokeLinecap="round"
            className="dark:stroke-indigo-200"
          />
          <rect x="14" y="39" width="12" height="22" rx="6" fill="#312E81" />
          <rect x="54" y="39" width="12" height="22" rx="6" fill="#312E81" />
          <rect x="17" y="42" width="6" height="16" rx="3" fill="#6366F1" />
          <rect x="57" y="42" width="6" height="16" rx="3" fill="#6366F1" />
        </svg>
      );
    case 'home':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <rect x="14" y="28" width="52" height="24" rx="8" fill="#D97706" />
          <rect x="11" y="38" width="10" height="18" rx="4" fill="#B45309" />
          <rect x="59" y="38" width="10" height="18" rx="4" fill="#B45309" />
          <rect x="19" y="42" width="42" height="13" rx="3" fill="#F59E0B" />
          <path d="M21 56V62M59 56V62" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'beauty':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <rect x="20" y="34" width="18" height="28" rx="4" fill="#FB7185" />
          <rect x="24" y="24" width="10" height="10" rx="2" fill="#FDA4AF" />
          <rect x="44" y="38" width="16" height="24" rx="2.5" fill="#1F2937" />
          <rect x="46" y="31" width="12" height="7" fill="#D97706" />
          <path d="M47 31V21L57 17V31H47Z" fill="#E11D48" />
        </svg>
      );
    case 'sports':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="23" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <polygon points="40,30 49,37 46,47 34,47 31,37" fill="#1E293B" />
          <path d="M40 17V30M49 37L61 33M46 47L54 58M34 47L26 58M31 37L19 33" stroke="#1E293B" strokeWidth="2.2" />
        </svg>
      );
    case 'books':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path d="M14 23C24 20 33 22 40 27V58C33 53 24 51 14 54V23Z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
          <path d="M66 23C56 20 47 22 40 27V58C47 53 56 51 66 54V23Z" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" />
          <path d="M21 31H33M21 38H33M21 45H30" stroke="#7DD3FC" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M47 31H59M47 38H59M47 45H55" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'footwear':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path
            d="M15 49C15 44 19 39 24 38L33 34L41 25L49 35L62 41C66 43 67 47 66 52H15V49Z"
            fill="#FFFFFF"
            stroke="#3730A3"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect x="14" y="51" width="53" height="6" rx="3" fill="#4338CA" />
          <path d="M35 38L44 43" stroke="#4338CA" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'accessories':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <rect x="13" y="30" width="23" height="17" rx="6" fill="#0F172A" />
          <rect x="44" y="30" width="23" height="17" rx="6" fill="#0F172A" />
          <path d="M36 35C38 33 42 33 44 35" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
          <path d="M18 35L24 41" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
          <path d="M49 35L55 41" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
};

export const ProductIllustration: React.FC<{
  kind: NonNullable<Product['illustrationKey']>;
  className?: string;
}> = ({ kind, className = 'w-full h-full' }) => {
  switch (kind) {
    case 'hoodie':
      return (
        <svg viewBox="0 0 320 240" className={className} fill="none" aria-hidden="true">
          <rect width="320" height="240" fill="#F4F3F8" className="dark:fill-slate-900" />
          <ellipse cx="160" cy="206" rx="78" ry="12" fill="#000000" fillOpacity="0.06" />
          <path
            d="M124 46C124 30 140 20 160 20C180 20 196 30 196 46L205 64L244 86L230 166L206 162L210 104V196H110V104L114 162L90 166L76 86L115 64L124 46Z"
            fill="#1F2430"
          />
          <path d="M135 52C143 60 177 60 185 52C182 34 172 28 160 28C148 28 138 34 135 52Z" fill="#141720" />
          <path d="M148 56V84M172 56V84" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M126 140H194L200 172H120L126 140Z" fill="#2A3040" />
        </svg>
      );
    case 'sofa':
      return (
        <svg viewBox="0 0 320 240" className={className} fill="none" aria-hidden="true">
          <rect width="320" height="240" fill="#FAF6EE" className="dark:fill-slate-900" />
          <ellipse cx="160" cy="196" rx="96" ry="12" fill="#000000" fillOpacity="0.07" />
          <rect x="64" y="72" width="192" height="76" rx="22" fill="#D99B38" />
          <rect x="48" y="104" width="32" height="62" rx="12" fill="#C48625" />
          <rect x="240" y="104" width="32" height="62" rx="12" fill="#C48625" />
          <rect x="78" y="122" width="80" height="44" rx="10" fill="#E8B254" />
          <rect x="162" y="122" width="80" height="44" rx="10" fill="#E8B254" />
          <rect x="54" y="160" width="212" height="16" rx="6" fill="#B5791E" />
          <path d="M76 176L72 195M244 176L248 195" stroke="#5C3D18" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );
    case 'lamp':
      return (
        <svg viewBox="0 0 320 240" className={className} fill="none" aria-hidden="true">
          <rect width="320" height="240" fill="#F5F3EE" className="dark:fill-slate-900" />
          <ellipse cx="160" cy="198" rx="64" ry="10" fill="#000000" fillOpacity="0.07" />
          <path d="M124 192C124 184 140 180 160 180C180 180 196 184 196 192H124Z" fill="#1E293B" />
          <path d="M156 180L136 105L188 58" stroke="#334155" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M168 54L216 74L198 112L156 84L168 54Z" fill="#D97706" />
          <ellipse cx="182" cy="100" rx="28" ry="12" fill="#FDE68A" fillOpacity="0.45" />
        </svg>
      );
    case 'serum':
      return (
        <svg viewBox="0 0 320 240" className={className} fill="none" aria-hidden="true">
          <rect width="320" height="240" fill="#FDF2F4" className="dark:fill-slate-900" />
          <ellipse cx="160" cy="196" rx="82" ry="10" fill="#000000" fillOpacity="0.06" />
          <rect x="94" y="88" width="54" height="102" rx="14" fill="#FB7185" />
          <rect x="103" y="108" width="36" height="52" rx="6" fill="#FFF1F2" />
          <rect x="109" y="64" width="24" height="24" rx="4" fill="#1E293B" />
          <rect x="115" y="44" width="12" height="22" rx="6" fill="#334155" />
          <rect x="174" y="108" width="44" height="82" rx="6" fill="#1E293B" />
          <rect x="180" y="90" width="32" height="18" fill="#D97706" />
          <path d="M184 90V58L208 46V90H184Z" fill="#E11D48" />
        </svg>
      );
    case 'football':
      return (
        <svg viewBox="0 0 320 240" className={className} fill="none" aria-hidden="true">
          <rect width="320" height="240" fill="#F2F7F4" className="dark:fill-slate-900" />
          <ellipse cx="160" cy="196" rx="68" ry="11" fill="#000000" fillOpacity="0.08" />
          <circle cx="160" cy="116" r="70" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4" />
          <polygon points="160,86 188,106 178,138 142,138 132,106" fill="#1E293B" />
          <path d="M160 46V86M188 106L226 92M178 138L202 172M142 138L118 172M132 106L94 92" stroke="#1E293B" strokeWidth="3.5" />
          <polygon points="160,46 178,56 160,64 142,56" fill="#1E293B" />
        </svg>
      );
    case 'racket':
      return (
        <svg viewBox="0 0 320 240" className={className} fill="none" aria-hidden="true">
          <rect width="320" height="240" fill="#F1F6F5" className="dark:fill-slate-900" />
          <g transform="rotate(-32 160 120)">
            <ellipse cx="160" cy="84" rx="44" ry="56" stroke="#4C1D95" strokeWidth="9" fill="none" />
            <path d="M134 50V118M151 34V134M169 34V134M186 50V118" stroke="#CBD5E1" strokeWidth="2" />
            <path d="M120 68H200M118 84H202M120 100H200" stroke="#CBD5E1" strokeWidth="2" />
            <path d="M144 136L156 168H164L176 136" stroke="#4C1D95" strokeWidth="7" strokeLinejoin="round" />
            <rect x="153" y="168" width="14" height="48" rx="4" fill="#1E293B" />
          </g>
        </svg>
      );
    case 'book':
      return (
        <svg viewBox="0 0 320 240" className={className} fill="none" aria-hidden="true">
          <rect width="320" height="240" fill="#F1F6FB" className="dark:fill-slate-900" />
          <ellipse cx="160" cy="198" rx="84" ry="10" fill="#000000" fillOpacity="0.06" />
          <rect x="92" y="44" width="136" height="148" rx="10" fill="#312E81" />
          <rect x="92" y="44" width="18" height="148" rx="4" fill="#1E1B4B" />
          <rect x="128" y="72" width="76" height="46" rx="6" fill="#A78BFA" />
          <rect x="128" y="132" width="60" height="8" rx="4" fill="#E0E7FF" />
          <rect x="128" y="148" width="44" height="6" rx="3" fill="#818CF8" />
        </svg>
      );
    case 'sneaker_blue':
      return (
        <svg viewBox="0 0 320 240" className={className} fill="none" aria-hidden="true">
          <rect width="320" height="240" fill="#F2F3FA" className="dark:fill-slate-900" />
          <ellipse cx="160" cy="186" rx="92" ry="12" fill="#000000" fillOpacity="0.07" />
          <path
            d="M66 156C66 136 80 120 98 116L134 104L160 72L192 108L238 128C252 134 256 148 252 166H66V156Z"
            fill="#FFFFFF"
            stroke="#312E81"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect x="64" y="164" width="190" height="18" rx="8" fill="#3730A3" />
          <path d="M138 118L174 136" stroke="#4F46E5" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );
    case 'sunglasses':
      return (
        <svg viewBox="0 0 320 240" className={className} fill="none" aria-hidden="true">
          <rect width="320" height="240" fill="#F3F4F8" className="dark:fill-slate-900" />
          <ellipse cx="160" cy="176" rx="86" ry="10" fill="#000000" fillOpacity="0.06" />
          <rect x="54" y="88" width="90" height="62" rx="20" fill="#0F172A" />
          <rect x="176" y="88" width="90" height="62" rx="20" fill="#0F172A" />
          <path d="M144 106C154 98 166 98 176 106" stroke="#0F172A" strokeWidth="8" strokeLinecap="round" />
          <path d="M72 104L96 130M194 104L218 130" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'tote':
      return (
        <svg viewBox="0 0 320 240" className={className} fill="none" aria-hidden="true">
          <rect width="320" height="240" fill="#F7F4EF" className="dark:fill-slate-900" />
          <ellipse cx="160" cy="202" rx="72" ry="10" fill="#000000" fillOpacity="0.06" />
          <path d="M128 84V56C128 38 142 26 160 26C178 26 192 38 192 56V84" stroke="#78350F" strokeWidth="8" strokeLinecap="round" />
          <path d="M88 84H232L222 192H98L88 84Z" fill="#E7DFD3" stroke="#C4B5A0" strokeWidth="3" />
          <rect x="132" y="114" width="56" height="44" rx="6" fill="#D6C9B6" />
        </svg>
      );
    case 'earbuds':
      return (
        <svg viewBox="0 0 320 240" className={className} fill="none" aria-hidden="true">
          <rect width="320" height="240" fill="#F3F2FA" className="dark:fill-slate-900" />
          <ellipse cx="160" cy="196" rx="68" ry="10" fill="#000000" fillOpacity="0.06" />
          <rect x="108" y="76" width="104" height="106" rx="34" fill="#1E293B" />
          <path d="M108 118H212" stroke="#475569" strokeWidth="3" />
          <circle cx="160" cy="134" r="4" fill="#A78BFA" />
          <circle cx="136" cy="96" r="14" fill="#0F172A" />
          <circle cx="184" cy="96" r="14" fill="#0F172A" />
        </svg>
      );
    case 'jacket':
      return (
        <svg viewBox="0 0 320 240" className={className} fill="none" aria-hidden="true">
          <rect width="320" height="240" fill="#F4F5F7" className="dark:fill-slate-900" />
          <path
            d="M120 44L160 56L200 44L244 82L226 164L204 160L208 100V192H112V100L116 160L94 164L76 82L120 44Z"
            fill="#475569"
          />
          <path d="M160 56V192" stroke="#1E293B" strokeWidth="3" />
          <rect x="124" y="96" width="24" height="28" rx="4" fill="#334155" />
          <rect x="172" y="96" width="24" height="28" rx="4" fill="#334155" />
        </svg>
      );
  }
};

export const ProductMedia: React.FC<{
  imageUrl?: string;
  illustrationKey?: Product['illustrationKey'];
  alt: string;
  className?: string;
}> = ({ imageUrl, illustrationKey, alt, className = 'w-full h-full object-cover' }) => {
  const [failed, setFailed] = useState(false);

  if (imageUrl && !failed) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={className}
      />
    );
  }

  if (illustrationKey) {
    return <ProductIllustration kind={illustrationKey} className="w-full h-full object-cover" />;
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-violet-50 to-slate-100 dark:from-violet-950/40 dark:to-slate-900 flex flex-col items-center justify-center p-4 text-center">
      <ShopEaseLogo size="md" />
      <span className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400 line-clamp-2">
        {alt}
      </span>
    </div>
  );
};
