/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * FUNDI HOMES - Verified Rentals & Upcoming Vacancy Pre-Booking
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  CheckCircle2,
  Clock,
  MapPin,
  Car,
  Droplet,
  Zap,
  Shield,
  Eye,
  Check,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import { APP_IMAGES } from '../lib/images';
import { FundiHomeUnit } from '../types';
import { AtmosphericSubHero, StaggerGrid, StaggerItem } from '../components/motion/ScrollPrimitives';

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

  useEffect(() => {
    api.getHomes().then(setUnits);
  }, []);

  const formatMoney = (minorUnits: number) => api.formatMoney(minorUnits, currency);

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

  const fallbackPhotos = [
    APP_IMAGES.heroHomesTwilight,
    APP_IMAGES.projectKarenVilla,
    APP_IMAGES.projectKilimaniApartments,
    APP_IMAGES.projectModernApartments,
  ];

  return (
    <div className="min-h-screen bg-[#F7F7F5] w-full max-w-full overflow-x-clip">
      <AtmosphericSubHero
        kicker="FUNDI Homes · Verified Rentals & Move-Out Pre-Booking"
        title="Verified Apartments & Upcoming Vacancies Without Broker Markups"
        subtitle="Browse vacant and upcoming units built or verified on FUNDI, inspect digital move-in condition checklists upfront, and pre-book directly with verified landlords."
        imageSrc={APP_IMAGES.heroHomesTwilight}
        imageAlt="Modern Nairobi apartment residences at twilight"
        metrics={[
          { label: 'Listed Units', value: `${units.length || 6} Residences`, hint: 'Kilimani · Karen · Westlands' },
          { label: 'Broker Fees', value: '0% Markup', hint: 'Direct landlord tenancy', accent: 'emerald' },
          { label: 'Inspection', value: 'Digital Sign-Off', hint: 'Move-in checklists', accent: 'orange' },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* Filter & Search Bar */}
        <div className="glass-panel-light rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Kilimani, Karen, Westlands..."
                className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-white border border-[#E5E7EB] rounded-lg focus:outline-[#EA580C]"
              />
            </div>

            <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
              {['all', 'Modern Minimalist', 'Old Money Colonial', 'Italian Tuscan Villa', 'Scandinavian Warm'].map(
                (style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setSelectedAesthetic(style)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      selectedAesthetic === style
                        ? 'bg-[#121417] text-white font-semibold'
                        : 'bg-[#F7F7F5] text-[#4B5563] hover:text-[#111827]'
                    }`}
                  >
                    {style === 'all' ? 'All Styles' : style}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-t border-[#E5E7EB] pt-3">
            {[
              { id: 'all', label: 'All Units' },
              { id: 'bedsitter', label: 'Bedsitter / Studio' },
              { id: 'one_bedroom', label: '1 Bedroom' },
              { id: 'two_bedroom', label: '2 Bedroom' },
              { id: 'three_bedroom', label: '3+ Bed / Villa' },
              { id: 'duplex_penthouse', label: 'Duplex Penthouse' },
              { id: 'student_hostel_pod', label: 'Student Hostel Pod' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedType(tab.id)}
                className={`px-3 py-1.5 text-xs rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                  selectedType === tab.id
                    ? 'bg-[#EA580C] text-white font-semibold'
                    : 'bg-white border border-[#E5E7EB] text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Property Grid */}
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUnits.map((unit, idx) => {
            const isUpcoming = unit.status === 'UPCOMING_VACANCY';
            const imgSrc = unit.photos[0] || fallbackPhotos[idx % fallbackPhotos.length];

            return (
              <StaggerItem key={unit.id}>
                <div className="bg-white rounded-xl border border-[#E5E7EB] hover:border-[#121417]/40 hover:-translate-y-0.5 hover:shadow-md transition-all overflow-hidden flex flex-col justify-between h-full group">
                  <div>
                    <div className="relative h-52 w-full bg-[#121417] overflow-hidden">
                      <img
                        src={imgSrc}
                        alt={unit.propertyName}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = fallbackPhotos[idx % fallbackPhotos.length];
                        }}
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#121417]/65 via-transparent to-transparent" />
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        {isUpcoming ? (
                          <span className="px-2.5 py-1 rounded text-[10px] font-mono font-bold bg-[#EA580C] text-white flex items-center gap-1">
                            <Clock className="w-3 h-3" /> VACATING IN {unit.daysUntilMoveOut} DAYS
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded text-[10px] font-mono font-bold bg-[#16A34A] text-white flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> VACANT NOW
                          </span>
                        )}
                        <span className="px-2 py-1 rounded text-[10px] font-mono font-medium glass-nav-obsidian text-white border border-white/15 tabular-nums">
                          {unit.floorPlanSqm} m²
                        </span>
                      </div>
                      <div className="absolute bottom-3 left-3 text-[11px] font-mono text-white/95 font-medium">
                        {unit.aestheticStyle}
                      </div>
                    </div>

                    <div className="p-5 space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-display font-bold text-base text-[#111827]">
                            {unit.propertyName} · {unit.unitNumber}
                          </h3>
                          <p className="text-xs text-[#4B5563] flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3.5 h-3.5 text-[#EA580C]" />
                            {unit.areaNeighborhood}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-mono font-bold text-base text-[#111827] tabular-nums">
                            {formatMoney(unit.monthlyRentMinor)}
                          </div>
                          <span className="text-[10px] font-mono text-[#4B5563]">per month</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] text-[#4B5563]">
                        <div className="flex items-center gap-1.5">
                          <Droplet className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
                          <span className="truncate">{unit.amenities.showerType}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Car className="w-3.5 h-3.5 text-[#111827] shrink-0" />
                          <span className="truncate">{unit.amenities.parking}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Shield className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                          <span className="truncate">{unit.amenities.security}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Zap className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
                          <span className="truncate">{unit.amenities.powerBackup}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 pt-3 border-t border-[#E5E7EB] flex items-center justify-between gap-2 bg-[#F7F7F5]/60">
                    <button
                      type="button"
                      onClick={() => setSelectedUnit(unit)}
                      className="px-3 py-2 rounded-lg border border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#F7F7F5] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#EA580C]" /> Checklist
                    </button>

                    <button
                      type="button"
                      onClick={() => setBookingModalUnit(unit)}
                      className={`flex-1 py-2 px-3 text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer ${
                        isUpcoming
                          ? 'bg-[#EA580C] hover:bg-[#C2410C]'
                          : 'bg-[#121417] hover:bg-[#EA580C]'
                      }`}
                    >
                      {isUpcoming
                        ? `Pre-Book (${formatMoney(unit.holdingDepositMinor)})`
                        : 'Book Viewing / Reserve'}
                    </button>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>

      {/* Booking Modal */}
      <AnimatePresence>
        {bookingModalUnit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
            onClick={() => setBookingModalUnit(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-2xl max-w-lg w-full p-6 border border-[#E5E7EB] shadow-2xl relative"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setBookingModalUnit(null)}
                className="absolute top-4 right-4 text-[#4B5563] hover:text-[#111827] cursor-pointer"
                aria-label="Close booking dialog"
              >
                <X className="w-5 h-5" />
              </button>

              {bookingSuccess ? (
                <div className="text-center py-8 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#16A34A]/15 text-[#16A34A] flex items-center justify-center mx-auto">
                    <Check className="w-6 h-6" />
                  </div>
                  <h3 className="font-display font-bold text-xl text-[#111827]">
                    Reservation Confirmed
                  </h3>
                  <p className="text-xs text-[#4B5563]">
                    Your reservation for {bookingModalUnit.propertyName} ({bookingModalUnit.unitNumber}) with refundable holding deposit{' '}
                    {formatMoney(bookingModalUnit.holdingDepositMinor)} is recorded. Move-in availability: {bookingModalUnit.availableDate}.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleConfirmPreBooking} className="space-y-4">
                  <div>
                    <span className="text-xs font-mono font-bold text-[#EA580C] uppercase">
                      Direct Tenancy Reservation
                    </span>
                    <h3 className="font-display font-bold text-lg text-[#111827] mt-0.5">
                      {bookingModalUnit.propertyName} · Unit {bookingModalUnit.unitNumber}
                    </h3>
                    <p className="text-xs text-[#4B5563]">
                      {bookingModalUnit.areaNeighborhood} · Available {bookingModalUnit.availableDate}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#F7F7F5] border border-[#E5E7EB] text-xs space-y-2">
                    <div className="flex justify-between font-semibold text-[#111827]">
                      <span>Refundable Holding Deposit:</span>
                      <span className="font-mono text-[#EA580C] tabular-nums">
                        {formatMoney(bookingModalUnit.holdingDepositMinor)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#4B5563]">
                      <span>Monthly Rent:</span>
                      <span className="font-mono tabular-nums">{formatMoney(bookingModalUnit.monthlyRentMinor)}</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#111827] mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={applicantName}
                        onChange={(e) => setApplicantName(e.target.value)}
                        placeholder="e.g., Kevin Otieno"
                        className="w-full px-3 py-2 text-xs border border-[#E5E7EB] rounded-lg focus:outline-[#EA580C]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#111827] mb-1">
                        M-Pesa Phone Number
                      </label>
                      <input
                        type="text"
                        required
                        value={applicantPhone}
                        onChange={(e) => setApplicantPhone(e.target.value)}
                        placeholder="+254 712 345 678"
                        className="w-full px-3 py-2 text-xs border border-[#E5E7EB] rounded-lg focus:outline-[#EA580C]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Confirm Direct Reservation
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Condition Checklist Modal */}
      <AnimatePresence>
        {selectedUnit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
            onClick={() => setSelectedUnit(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-2xl max-w-lg w-full p-6 border border-[#E5E7EB] shadow-2xl relative max-h-[85vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedUnit(null)}
                className="absolute top-4 right-4 text-[#4B5563] hover:text-[#111827] cursor-pointer"
                aria-label="Close inspection checklist"
              >
                <X className="w-5 h-5" />
              </button>

              <span className="text-xs font-mono font-bold text-[#EA580C] uppercase block mb-1">
                Move-In Condition Checklist
              </span>
              <h3 className="font-display font-bold text-lg text-[#111827]">
                {selectedUnit.propertyName} · Unit {selectedUnit.unitNumber}
              </h3>
              <p className="text-xs text-[#4B5563] mb-4">
                Condition items inspected before tenant handover.
              </p>

              <div className="space-y-3">
                {selectedUnit.inspectionChecklist.map((chk, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-[#F7F7F5] border border-[#E5E7EB] flex items-start justify-between gap-3 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-[#111827] block">{chk.item}</span>
                      <span className="text-[11px] text-[#4B5563]">{chk.notes}</span>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-[#16A34A] shrink-0">
                      {chk.status}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-[#E5E7EB] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedUnit(null);
                    setBookingModalUnit(selectedUnit);
                  }}
                  className="px-4 py-2 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Reserve This Unit
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
