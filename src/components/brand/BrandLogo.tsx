/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export type BrandProduct =
  | 'build'
  | 'pay'
  | 'market'
  | 'site'
  | 'homes'
  | 'safe'
  | 'pro'
  | 'admin';

interface BrandLogoProps {
  variant?: 'full' | 'mark' | 'stamp' | 'compact' | 'homes';
  product?: BrandProduct;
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

  const GridMark = (
    <div className="relative shrink-0 flex items-center justify-center">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-8 h-8 sm:w-9 sm:h-9 transition-transform group-hover:scale-105 duration-200"
        aria-label="BuildGrid Logo"
      >
        <rect
          x="2"
          y="2"
          width="36"
          height="36"
          rx="9"
          className={isDark ? 'fill-[#EA580C]' : 'fill-[#121417]'}
        />
        <rect x="9" y="9" width="9.5" height="9.5" rx="2" fill="#FFFFFF" />
        <rect
          x="21.5"
          y="9"
          width="9.5"
          height="9.5"
          rx="2"
          fill={isDark ? '#121417' : '#EA580C'}
        />
        <rect x="9" y="21.5" width="9.5" height="9.5" rx="2" fill="#FFFFFF" opacity="0.85" />
        <rect x="21.5" y="21.5" width="9.5" height="9.5" rx="2" fill="#FFFFFF" />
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
        aria-label="BuildGrid Homes Logo"
      >
        <rect
          x="2"
          y="2"
          width="36"
          height="36"
          rx="9"
          className={isDark ? 'fill-[#EA580C]' : 'fill-[#121417]'}
        />
        <path
          d="M10 20L20 11L30 20"
          stroke={isDark ? '#FFFFFF' : '#EA580C'}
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
        {product === 'homes' ? HomesMark : GridMark}
      </div>
    );
  }

  if (variant === 'stamp') {
    return (
      <div
        className={`inline-flex items-center gap-3 px-3.5 py-2.5 rounded-lg border border-white/15 bg-[#1A1D23] text-white text-xs ${className}`}
      >
        <div className="w-8 h-8 rounded-md bg-[#EA580C] text-white font-display font-bold flex items-center justify-center shrink-0">
          BG
        </div>
        <div>
          <div className="font-semibold text-white">
            BuildGrid Construction &amp; Property Platform
          </div>
          <div className="text-[11px] text-[#9CA3AF]">
            Verified Pros · Paystack Milestones · Global Scale
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={`inline-flex items-center gap-2 ${className}`}>
        {GridMark}
        <span className={`font-display font-extrabold text-base tracking-tight ${textColor}`}>
          BUILDGRID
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
            BUILDGRID <span className="text-[#EA580C]">HOMES</span>
          </span>
          <span className={`text-[10px] font-medium tracking-wide uppercase -mt-0.5 ${mutedColor}`}>
            {subtext || 'Buy · Rent · Short Let · Verified Listings'}
          </span>
        </div>
      </div>
    );
  }

  const productLabels: Record<BrandProduct, string> = {
    build: 'PLAN',
    pay: 'PAY',
    market: 'MARKET',
    site: 'SITE',
    homes: 'HOMES',
    safe: 'SAFE',
    pro: 'PRO',
    admin: 'ADMIN',
  };

  return (
    <div className={`inline-flex items-center gap-2.5 group ${className}`}>
      {GridMark}
      <div className="flex flex-col">
        <span className={`font-display font-extrabold text-lg sm:text-xl tracking-tight leading-none ${textColor}`}>
          BUILDGRID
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
            Plan · Hire · Source · Homes
          </span>
        )}
      </div>
    </div>
  );
};
