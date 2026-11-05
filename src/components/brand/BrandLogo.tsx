/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * FUNDI BRAND LOGO & SEAL
 * Official Keystone F Mark & Multi-Product Lockups.
 * Completely unified under FUNDI brand architecture.
 */

import React from 'react';

export type FundiProduct =
  | 'build'
  | 'vault'
  | 'market'
  | 'site'
  | 'homes'
  | 'safe'
  | 'pro'
  | 'admin';

interface BrandLogoProps {
  variant?: 'full' | 'mark' | 'stamp' | 'compact' | 'homes';
  product?: FundiProduct;
  theme?: 'dark' | 'light';
  className?: string;
  subtext?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'full',
  product,
  theme = 'light',
  className = '',
  subtext,
}) => {
  const isDark = theme === 'dark';
  const textColor = isDark ? 'text-white' : 'text-[#0B1B2B]';
  const mutedColor = isDark ? 'text-[#D9DEE3]/75' : 'text-[#2B4560]/75';

  // Architectural Keystone F Mark SVG
  const KeystoneMark = (
    <div className="relative shrink-0 flex items-center justify-center">
      <svg
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-9 h-9 sm:w-10 sm:h-10 transition-transform group-hover:scale-105 duration-200"
        aria-label="FUNDI Keystone Architectural Seal"
      >
        {/* Outer Hexagonal Foundation Frame */}
        <polygon
          points="22,3 39,12 39,32 22,41 5,32 5,12"
          className={
            isDark
              ? 'fill-[#07131F] stroke-[#1F6FEB]/60'
              : 'fill-[#0B1B2B] stroke-[#1F6FEB]/40'
          }
          strokeWidth="1.5"
        />

        {/* CAD Crosshairs / Drafting Grid Lines */}
        <line
          x1="22"
          y1="3"
          x2="22"
          y2="41"
          stroke="#1F6FEB"
          strokeWidth="0.75"
          strokeDasharray="2 2"
          strokeOpacity="0.4"
        />
        <line
          x1="5"
          y1="22"
          x2="39"
          y2="22"
          stroke="#1F6FEB"
          strokeWidth="0.75"
          strokeDasharray="2 2"
          strokeOpacity="0.4"
        />

        {/* Keystone F Monogram */}
        <path
          d="M16 12V32"
          stroke="#F4F1EA"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M16 14H30L27 20H16"
          fill="#C8A24A"
          stroke="#C8A24A"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path
          d="M16 23H26"
          stroke="#1F6FEB"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Central Escrow Node / Key Vault Lock */}
        <circle cx="22" cy="37" r="1.75" fill="#1E9E6A" />
      </svg>
    </div>
  );

  // Homes-specific Gabled Mark
  const HomesMark = (
    <div className="relative shrink-0 flex items-center justify-center">
      <svg
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-9 h-9 sm:w-10 sm:h-10 transition-transform group-hover:scale-105 duration-200"
        aria-label="FUNDI Homes Seal"
      >
        <polygon
          points="22,3 39,12 39,32 22,41 5,32 5,12"
          className={
            isDark
              ? 'fill-[#07131F] stroke-[#1E9E6A]/60'
              : 'fill-[#0B1B2B] stroke-[#1E9E6A]/40'
          }
          strokeWidth="1.5"
        />
        <path
          d="M10 18L22 9L34 18"
          stroke="#C8A24A"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M18 34V24C18 21.8 19.8 20 22 20C24.2 20 26 21.8 26 24V34"
          fill="#1E9E6A"
          fillOpacity="0.3"
          stroke="#1E9E6A"
          strokeWidth="1.5"
        />
        <circle cx="22" cy="23" r="1.5" fill="#C8A24A" />
      </svg>
    </div>
  );

  if (variant === 'mark') {
    return (
      <div className={`inline-flex items-center ${className}`}>
        {product === 'homes' ? HomesMark : KeystoneMark}
      </div>
    );
  }

  if (variant === 'stamp') {
    return (
      <div
        className={`inline-flex items-center gap-3 p-2.5 sm:p-3 rounded-xl border border-[#C8A24A]/40 bg-[#0B1B2B]/95 text-white font-mono text-[11px] ${className}`}
      >
        <div className="w-10 h-10 rounded-full border-2 border-dashed border-[#C8A24A] flex items-center justify-center p-1 shrink-0">
          <span className="text-[8px] font-bold text-[#C8A24A] text-center uppercase tracking-tighter leading-none">
            BORAQS
            <br />
            EBK
            <br />
            NCA
          </span>
        </div>
        <div className="border-l border-[#C8A24A]/30 pl-3">
          <div className="font-bold text-[#C8A24A] uppercase tracking-wider text-[10px]">
            FUNDI VAULT · ESCROW CERTIFIED
          </div>
          <div className="text-[9px] text-[#D9DEE3]/80">
            CBK REGULATED CUSTODIAN · VERIFIED MILESTONE
          </div>
          <div className="text-[8px] text-[#1F6FEB] mt-0.5">
            KENYA BS 8110 / EUROCODE 2 / NCA ACT COMPLIANT
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={`inline-flex items-center gap-2 ${className}`}>
        {KeystoneMark}
        <div className="flex flex-col">
          <span
            className={`font-display font-extrabold text-base tracking-tight ${textColor}`}
          >
            FUNDI
            {product && (
              <span className="text-[#1F6FEB] ml-1 uppercase text-xs font-mono">
                {product}
              </span>
            )}
          </span>
          <span className="text-[9px] font-mono tracking-wider text-[#C8A24A] uppercase -mt-0.5">
            VAULT VERIFIED
          </span>
        </div>
      </div>
    );
  }

  if (variant === 'homes') {
    return (
      <div className={`inline-flex items-center gap-2.5 sm:gap-3 group ${className}`}>
        {HomesMark}
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span
              className={`font-display font-extrabold text-lg sm:text-xl tracking-tight ${textColor}`}
            >
              FUNDI<span className="text-[#1E9E6A] ml-1">HOMES</span>
            </span>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold bg-[#1E9E6A]/10 text-[#1E9E6A] border border-[#1E9E6A]/20">
              VAULT DEPOSITS
            </span>
          </div>
          <span
            className={`text-[10px] font-medium tracking-wide uppercase -mt-0.5 ${mutedColor}`}
          >
            {subtext || 'Verified Rentals · Pre-Booking · Move-In Inspections'}
          </span>
        </div>
      </div>
    );
  }

  // Full default lockup
  const productLabels: Record<FundiProduct, { title: string; color: string; badge: string }> = {
    build: { title: 'BUILD', color: 'text-[#1F6FEB]', badge: 'PROJECTS' },
    vault: { title: 'VAULT', color: 'text-[#C8A24A]', badge: 'CBK CUSTODY' },
    market: { title: 'MARKET', color: 'text-[#FF6B2C]', badge: 'MATERIALS & ARTISANS' },
    site: { title: 'SITE', color: 'text-[#1E9E6A]', badge: 'IOT & STORIES' },
    homes: { title: 'HOMES', color: 'text-[#1E9E6A]', badge: 'RENTALS & BOOKING' },
    safe: { title: 'SAFE', color: 'text-[#D64545]', badge: 'DOSHS & STOP-WORK' },
    pro: { title: 'PRO', color: 'text-[#C8A24A]', badge: 'EBK & BORAQS' },
    admin: { title: 'ADMIN', color: 'text-[#1F6FEB]', badge: 'CONTROL ROOM' },
  };

  const currentProd = product ? productLabels[product] : null;

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 group ${className}`}>
      {KeystoneMark}
      <div className="flex flex-col">
        <div className="flex items-center gap-1.5">
          <span
            className={`font-display font-extrabold text-lg sm:text-xl tracking-tight ${textColor}`}
          >
            FUNDI
            {currentProd ? (
              <span className={`ml-1 text-sm sm:text-base font-bold ${currentProd.color}`}>
                .{currentProd.title}
              </span>
            ) : (
              <span className="text-[#1F6FEB]">.</span>
            )}
          </span>
          <span className="hidden sm:inline-block px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold bg-[#1F6FEB]/10 text-[#1F6FEB] border border-[#1F6FEB]/20">
            {currentProd ? currentProd.badge : 'BUILD · VAULT · MARKET · HOMES'}
          </span>
        </div>
        <span
          className={`text-[10px] font-medium tracking-wide uppercase -mt-0.5 ${mutedColor}`}
        >
          {subtext || 'Kenyan Construction Ecosystem & Escrow Vault'}
        </span>
      </div>
    </div>
  );
};
