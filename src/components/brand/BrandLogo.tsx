/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * FUNDI BRAND LOGO
 * Architectural Keystone F Mark in Deep Charcoal & Construction Safety Orange.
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
  const textColor = isDark ? 'text-white' : 'text-[#111827]';
  const mutedColor = isDark ? 'text-[#9CA3AF]' : 'text-[#6B7280]';

  const KeystoneMark = (
    <div className="relative shrink-0 flex items-center justify-center">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-8 h-8 sm:w-9 sm:h-9 transition-transform group-hover:scale-105 duration-200"
        aria-label="FUNDI Mark"
      >
        <rect
          x="2"
          y="2"
          width="36"
          height="36"
          rx="8"
          className={isDark ? 'fill-[#EA580C]' : 'fill-[#121417]'}
        />
        <path
          d="M13 11V29"
          stroke="#FFFFFF"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M13 12.5H27.5L25 17.5H13"
          fill={isDark ? '#121417' : '#EA580C'}
        />
        <path
          d="M13 21.5H23"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );

  const HomesMark = (
    <div className="relative shrink-0 flex items-center justify-center">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-8 h-8 sm:w-9 sm:h-9 transition-transform group-hover:scale-105 duration-200"
        aria-label="FUNDI Homes Mark"
      >
        <rect
          x="2"
          y="2"
          width="36"
          height="36"
          rx="8"
          className={isDark ? 'fill-[#EA580C]' : 'fill-[#121417]'}
        />
        <path
          d="M10 20L20 11L30 20"
          stroke="#EA580C"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M14 20V29H26V20"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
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
        className={`inline-flex items-center gap-3 px-3.5 py-2.5 rounded-lg border border-white/15 bg-[#1A1D23] text-white text-xs ${className}`}
      >
        <div className="w-8 h-8 rounded-md bg-[#EA580C] text-white font-display font-bold flex items-center justify-center shrink-0">
          F
        </div>
        <div>
          <div className="font-semibold text-white">
            Verified Kenyan Construction Platform
          </div>
          <div className="text-[11px] text-[#9CA3AF]">
            Registered Pros · Direct Milestones · Transparent Procurement
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={`inline-flex items-center gap-2 ${className}`}>
        {KeystoneMark}
        <span className={`font-display font-extrabold text-base tracking-tight ${textColor}`}>
          FUNDI
          {product && (
            <span className="text-[#EA580C] ml-1 uppercase text-xs font-mono">
              {product}
            </span>
          )}
        </span>
      </div>
    );
  }

  if (variant === 'homes') {
    return (
      <div className={`inline-flex items-center gap-2.5 group ${className}`}>
        {HomesMark}
        <div className="flex flex-col">
          <span className={`font-display font-extrabold text-lg tracking-tight ${textColor}`}>
            FUNDI <span className="text-[#EA580C]">HOMES</span>
          </span>
          <span className={`text-[10px] font-medium tracking-wide uppercase -mt-0.5 ${mutedColor}`}>
            {subtext || 'Verified Rentals · Pre-Booking · Move-In Checks'}
          </span>
        </div>
      </div>
    );
  }

  const productLabels: Record<FundiProduct, string> = {
    build: 'BUILD',
    vault: 'VAULT',
    market: 'MARKET',
    site: 'SITE',
    homes: 'HOMES',
    safe: 'SAFE',
    pro: 'PRO',
    admin: 'ADMIN',
  };

  return (
    <div className={`inline-flex items-center gap-2.5 group ${className}`}>
      {KeystoneMark}
      <div className="flex flex-col">
        <span className={`font-display font-extrabold text-lg sm:text-xl tracking-tight leading-none ${textColor}`}>
          FUNDI
          {product ? (
            <span className="text-[#EA580C] ml-1 text-sm font-bold">
              {productLabels[product]}
            </span>
          ) : (
            <span className="text-[#EA580C]">.</span>
          )}
        </span>
        {subtext !== undefined ? (
          subtext ? (
            <span className={`text-[10px] font-medium tracking-wide mt-0.5 ${mutedColor}`}>
              {subtext}
            </span>
          ) : null
        ) : (
          <span className={`text-[10px] font-medium tracking-wide mt-0.5 hidden sm:block ${mutedColor}`}>
            Construction & Building Platform
          </span>
        )}
      </div>
    </div>
  );
};
