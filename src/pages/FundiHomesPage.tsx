/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * FUNDI HOMES - Verified Housing, Upcoming Vacancy Pre-Booking & Vault Escrow Deposits
 * Solves rental fraud, deposit withholding, and apartment hunting in Kenya.
 */

import React, { useState, useEffect } from 'react';
import { 
  Home, 
  Search, 
  Filter, 
  Calendar, 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  DollarSign, 
  Sparkles, 
  Bed, 
  Car, 
  Droplet, 
  Zap, 
  Shield, 
  Wifi, 
  Layers,
  ArrowRight,
  Eye,
  Check,
  X
} from 'lucide-react';
import { api } from '../lib/api';
import { FundiHomeUnit, RentalUnitType } from '../types';

interface FundiHomesPageProps {
  currency: 'KES' | 'USD';
}

export const FundiHomesPage: React.FC<FundiHomesPageProps> = ({ currency }) => {
  const [units, setUnits] = useState<FundiHomeUnit[]>([]);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedAesthetic, setSelectedAesthetic] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUnit, setSelectedUnit] = useState<FundiHomeUnit | null>(null);
  const [bookingModalUnit, setBookingModalUnit] = useState<FundiHomeUnit | null>(null);
  const [applicantName, setApplicantName] = useState('');
  const [applicantPhone, setApplicantPhone] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [showAestheticGenerator, setShowAestheticGenerator] = useState(false);
  const [activeAestheticPrompt, setActiveAestheticPrompt] = useState('Modern Minimalist');

  useEffect(() => {
    api.getHomes().then(setUnits);
  }, []);

  const formatMoney = (minorUnits: number) => {
    const kes = minorUnits / 100;
    if (currency === 'USD') {
      const usd = Math.round(kes / 130);
      return `$${usd.toLocaleString()}`;
    }
    return `KES ${kes.toLocaleString()}`;
  };

  const filteredUnits = units.filter((u) => {
    const matchesType = selectedType === 'all' || u.unitType === selectedType;
    const matchesAesthetic = selectedAesthetic === 'all' || u.aestheticStyle === selectedAesthetic;
    const matchesQuery = 
      u.propertyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.areaNeighborhood.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.unitNumber.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesAesthetic && matchesQuery;
  });

  const handleConfirmPreBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingModalUnit || !applicantName) return;

    await api.preBookHome(bookingModalUnit.id, applicantName, bookingModalUnit.holdingDepositMinor);
    setBookingSuccess(true);
    setTimeout(() => {
      setBookingSuccess(false);
      setBookingModalUnit(null);
      setApplicantName('');
      setApplicantPhone('');
      api.getHomes().then(setUnits);
    }, 2000);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Hero Header */}
      <div className="bg-[#0B1B2B] text-white rounded-3xl p-6 sm:p-10 border border-[#1F6FEB]/30 shadow-xl relative overflow-hidden mb-10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#1E9E6A]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1E9E6A]/20 border border-[#1E9E6A]/30 text-[#1E9E6A] font-mono text-xs font-semibold uppercase tracking-wider mb-4">
            <ShieldCheck className="w-4 h-4" /> FUNDI Homes Ecosystem · CBK Vault Deposits
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-5xl tracking-tight text-white leading-tight">
            Rent without scams.<br />
            Pre-book upcoming vacancies in <span className="text-[#1E9E6A]">Vault Escrow</span>.
          </h1>
          <p className="text-sm sm:text-base text-[#D9DEE3]/80 mt-3 leading-relaxed">
            Eliminating broker markups and fake landlords across Nairobi. Every tenancy deposit is held securely in licensed bank escrow and released only after joint digital move-in condition verification.
          </p>

          <div className="flex flex-wrap items-center gap-4 mt-6 pt-6 border-t border-[#2B4560]/40 text-xs text-[#D9DEE3]/90">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#1E9E6A]" /> 100% Verified Landlords
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#C8A24A]" /> Move-Out Notice Pre-Booking
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#1F6FEB]" /> Digital Move-In Checklist
            </span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 border border-[#2B4560]/15 shadow-xs mb-8 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          {/* Search Input */}
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-[#2B4560]/60 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by neighborhood (Kilimani, Karen, Westlands)..."
              className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-[#F4F1EA]/60 border border-[#2B4560]/20 rounded-xl outline-hidden focus:border-[#1F6FEB] text-[#0B1B2B]"
            />
          </div>

          {/* Aesthetic Style Selector */}
          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
            <span className="text-xs font-semibold text-[#2B4560] whitespace-nowrap">Aesthetic:</span>
            {['all', 'Modern Minimalist', 'Old Money Colonial', 'Italian Tuscan Villa', 'Scandinavian Warm'].map((style) => (
              <button
                key={style}
                onClick={() => setSelectedAesthetic(style)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  selectedAesthetic === style
                    ? 'bg-[#0B1B2B] text-white font-bold'
                    : 'bg-[#F4F1EA] text-[#2B4560] hover:bg-[#2B4560]/10'
                }`}
              >
                {style === 'all' ? 'All Styles' : style}
              </button>
            ))}
          </div>
        </div>

        {/* Unit Type Navigation */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-t border-[#2B4560]/10 pt-3">
          {[
            { id: 'all', label: 'All Units' },
            { id: 'bedsitter', label: 'Bedsitter / Studio' },
            { id: 'one_bedroom', label: '1 Bedroom' },
            { id: 'two_bedroom', label: '2 Bedroom' },
            { id: 'three_bedroom', label: '3 Bedroom / Villa' },
            { id: 'duplex_penthouse', label: 'Duplex Penthouse' },
            { id: 'student_hostel_pod', label: 'Student Hostel Pod' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedType(tab.id)}
              className={`px-3 py-1 text-xs rounded-full whitespace-nowrap transition-colors cursor-pointer ${
                selectedType === tab.id
                  ? 'bg-[#1E9E6A] text-white font-bold'
                  : 'bg-white border border-[#2B4560]/20 text-[#2B4560] hover:bg-[#F4F1EA]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Property Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {filteredUnits.map((unit) => {
          const isUpcoming = unit.status === 'UPCOMING_VACANCY';

          return (
            <div
              key={unit.id}
              className="bg-white rounded-2xl border border-[#2B4560]/15 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
            >
              {/* Photo & Status Badge */}
              <div className="relative h-48 w-full bg-[#0B1B2B]">
                <img
                  src={unit.photos[0]}
                  alt={unit.propertyName}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  {isUpcoming ? (
                    <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-bold bg-[#FF6B2C] text-white flex items-center gap-1 shadow-sm">
                      <Clock className="w-3 h-3" /> VACATING IN {unit.daysUntilMoveOut} DAYS
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-bold bg-[#1E9E6A] text-white flex items-center gap-1 shadow-sm">
                      <CheckCircle2 className="w-3 h-3" /> VACANT NOW
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-medium bg-black/60 text-white backdrop-blur-xs">
                    {unit.floorPlanSqm} m²
                  </span>
                </div>

                <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded text-[10px] font-mono bg-white/90 text-[#0B1B2B] font-bold">
                  {unit.aestheticStyle}
                </div>
              </div>

              {/* Property Details */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display font-bold text-base text-[#0B1B2B]">
                        {unit.propertyName} · {unit.unitNumber}
                      </h3>
                      <p className="text-xs text-[#2B4560]/80 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-[#1F6FEB]" />
                        {unit.areaNeighborhood}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="font-display font-extrabold text-base text-[#0B1B2B]">
                        {formatMoney(unit.monthlyRentMinor)}
                      </div>
                      <span className="text-[10px] font-mono text-[#2B4560]/70">per month</span>
                    </div>
                  </div>

                  {/* Amenities Highlights */}
                  <div className="grid grid-cols-2 gap-2 mt-4 text-[11px] text-[#2B4560]">
                    <div className="flex items-center gap-1.5">
                      <Droplet className="w-3.5 h-3.5 text-[#1F6FEB]" />
                      <span className="truncate">{unit.amenities.showerType}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Car className="w-3.5 h-3.5 text-[#C8A24A]" />
                      <span className="truncate">{unit.amenities.parking}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-[#1E9E6A]" />
                      <span className="truncate">{unit.amenities.security}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-[#FF6B2C]" />
                      <span className="truncate">{unit.amenities.powerBackup}</span>
                    </div>
                  </div>
                </div>

                {/* Vault Escrow Pre-Booking Action */}
                <div className="pt-3 border-t border-[#2B4560]/10 flex items-center justify-between gap-2">
                  <button
                    onClick={() => setSelectedUnit(unit)}
                    className="px-3 py-1.5 rounded-lg border border-[#2B4560]/20 text-[#0B1B2B] hover:bg-[#F4F1EA] text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#1F6FEB]" /> Checklist
                  </button>

                  {isUpcoming ? (
                    <button
                      onClick={() => setBookingModalUnit(unit)}
                      className="flex-1 py-1.5 px-3 bg-[#FF6B2C] hover:bg-[#e0581d] text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer shadow-2xs"
                    >
                      Pre-Book in Vault ({formatMoney(unit.holdingDepositMinor)})
                    </button>
                  ) : (
                    <button
                      onClick={() => setBookingModalUnit(unit)}
                      className="flex-1 py-1.5 px-3 bg-[#0B1B2B] hover:bg-[#1F6FEB] text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer shadow-2xs"
                    >
                      Reserve Unit (Vault Escrow)
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pre-Booking Modal with Holding Deposit in Vault */}
      {bookingModalUnit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-[#2B4560]/20 shadow-2xl relative">
            <button
              onClick={() => setBookingModalUnit(null)}
              className="absolute top-4 right-4 text-[#2B4560]/60 hover:text-[#0B1B2B]"
            >
              <X className="w-5 h-5" />
            </button>

            {bookingSuccess ? (
              <div className="text-center py-8 space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#1E9E6A]/20 text-[#1E9E6A] flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-xl text-[#0B1B2B]">
                  Holding Deposit Secured in Vault!
                </h3>
                <p className="text-xs text-[#2B4560]/80">
                  Your holding deposit of {formatMoney(bookingModalUnit.holdingDepositMinor)} is now locked in CBK-compliant escrow custody. The current tenant moves out on {bookingModalUnit.availableDate}.
                </p>
                <span className="text-[11px] font-mono text-[#1F6FEB] block">
                  Reference: PREBOOK-{bookingModalUnit.unitNumber} · 100% Refundable Guarantee
                </span>
              </div>
            ) : (
              <form onSubmit={handleConfirmPreBooking} className="space-y-4">
                <div className="flex items-center gap-2 text-[#FF6B2C] font-mono text-xs font-bold uppercase">
                  <ShieldCheck className="w-4 h-4" /> FUNDI Vault Escrow Pre-Booking
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg text-[#0B1B2B]">
                    {bookingModalUnit.propertyName} · Unit {bookingModalUnit.unitNumber}
                  </h3>
                  <p className="text-xs text-[#2B4560]/70">
                    {bookingModalUnit.areaNeighborhood} · Available {bookingModalUnit.availableDate}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#F4F1EA] border border-[#2B4560]/10 text-xs space-y-2">
                  <div className="flex justify-between font-semibold">
                    <span>Holding Deposit to Lock:</span>
                    <span className="font-mono text-[#1F6FEB]">{formatMoney(bookingModalUnit.holdingDepositMinor)}</span>
                  </div>
                  <div className="flex justify-between text-[#2B4560]/80">
                    <span>Monthly Rent:</span>
                    <span className="font-mono">{formatMoney(bookingModalUnit.monthlyRentMinor)}</span>
                  </div>
                  <div className="text-[11px] text-[#2B4560]/70 pt-2 border-t border-[#2B4560]/10">
                    * If the landlord fails the move-in condition inspection checklist, your holding deposit is automatically refunded in full by FUNDI Vault.
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1B2B] mb-1">
                      Tenant Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      placeholder="e.g., Kevin Otieno"
                      className="w-full px-3 py-2 text-xs border border-[#2B4560]/20 rounded-lg outline-hidden focus:border-[#1F6FEB]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0B1B2B] mb-1">
                      M-Pesa Phone Number (For Escrow Lock)
                    </label>
                    <input
                      type="text"
                      required
                      value={applicantPhone}
                      onChange={(e) => setApplicantPhone(e.target.value)}
                      placeholder="+254 712 345 678"
                      className="w-full px-3 py-2 text-xs border border-[#2B4560]/20 rounded-lg outline-hidden focus:border-[#1F6FEB]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#0B1B2B] hover:bg-[#1F6FEB] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-sm"
                >
                  Authorize Escrow Lock & Pre-Book Unit
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Condition Inspection Checklist Drawer */}
      {selectedUnit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-[#2B4560]/20 shadow-2xl relative max-h-[85vh] overflow-y-auto">
            <button
              onClick={() => setSelectedUnit(null)}
              className="absolute top-4 right-4 text-[#2B4560]/60 hover:text-[#0B1B2B]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-[#1F6FEB] font-mono text-xs font-bold uppercase mb-1">
              <CheckCircle2 className="w-4 h-4" /> Move-In Digital Condition Checklist
            </div>
            <h3 className="font-display font-bold text-lg text-[#0B1B2B]">
              {selectedUnit.propertyName} · Unit {selectedUnit.unitNumber}
            </h3>
            <p className="text-xs text-[#2B4560]/70 mb-4">
              Baseline inventory and inspection audited before tenancy hand-over.
            </p>

            <div className="space-y-3">
              {selectedUnit.inspectionChecklist.map((chk, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-[#F4F1EA] border border-[#2B4560]/10 flex items-start justify-between gap-3 text-xs">
                  <div>
                    <span className="font-semibold text-[#0B1B2B] block">{chk.item}</span>
                    <span className="text-[11px] text-[#2B4560]/75">{chk.notes}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#1E9E6A]/20 text-[#1E9E6A] shrink-0">
                    {chk.status}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-[#2B4560]/10 flex items-center justify-between">
              <span className="text-[11px] font-mono text-[#2B4560]/70">
                Audited by Registered BORAQS Inspector
              </span>
              <button
                onClick={() => {
                  setSelectedUnit(null);
                  setBookingModalUnit(selectedUnit);
                }}
                className="px-3 py-1.5 bg-[#0B1B2B] hover:bg-[#1F6FEB] text-white text-xs font-semibold rounded-lg"
              >
                Pre-Book This Unit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
