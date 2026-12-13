'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  CalendarHeart,
  CheckCircle2,
  Hotel,
  PartyPopper,
  Plus,
  UserPlus,
  X,
} from 'lucide-react';
import { dashboardService } from '@/services/catalog.service';
import { HotelFullForm } from '@/components/HotelFullForm';
import { cn } from '@/lib/utils';

export type CreateEntityTab = 'user' | 'hotel' | 'venue' | 'banquet';

export function AdminCreateModal({
  initialTab,
  onClose,
  onCreated,
}: {
  initialTab: CreateEntityTab | null;
  onClose: () => void;
  onCreated?: (msg: string) => void;
}) {
  const qc = useQueryClient();
  const [mounted, setMounted] = useState(false);
  const [tab, setTab] = useState<CreateEntityTab>('user');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  // User fields
  const [uName, setUName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uPhone, setUPhone] = useState('');
  const [uPass, setUPass] = useState('');
  const [uRole, setURole] = useState('CUSTOMER');
  const [uBusiness, setUBusiness] = useState('');
  const [uCity, setUCity] = useState('Bhubaneswar');
  const [uState, setUState] = useState('Odisha');

  // Hotel fields
  const [hName, setHName] = useState('');
  const [hCat, setHCat] = useState('LUXURY_HOTEL');
  const [hStar, setHStar] = useState('4');
  const [hCity, setHCity] = useState('Puri');
  const [hState, setHState] = useState('Odisha');
  const [hAddr, setHAddr] = useState('');
  const [hPrice, setHPrice] = useState('');
  const [hImg, setHImg] = useState('');
  const [hDesc, setHDesc] = useState('');
  const [hWedding, setHWedding] = useState(false);
  const [hBanquet, setHBanquet] = useState(false);
  const [hFeatured, setHFeatured] = useState(false);

  // Wedding Venue fields
  const [vName, setVName] = useState('');
  const [vStyle, setVStyle] = useState('BEACH');
  const [vCity, setVCity] = useState('Puri');
  const [vState, setVState] = useState('Odisha');
  const [vLoc, setVLoc] = useState('');
  const [vMin, setVMin] = useState('100');
  const [vMax, setVMax] = useState('500');
  const [vPrice, setVPrice] = useState('');
  const [vDesc, setVDesc] = useState('');

  // Banquet fields
  const [bName, setBName] = useState('');
  const [bType, setBType] = useState('INDOOR_BALLROOM');
  const [bCity, setBCity] = useState('Bhubaneswar');
  const [bState, setBState] = useState('Odisha');
  const [bSeat, setBSeat] = useState('250');
  const [bFloat, setBFloat] = useState('400');
  const [bPrice, setBPrice] = useState('');
  const [bDesc, setBDesc] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!initialTab) return;
    setTab(initialTab);
    setFeedback(null);
    setErrMsg(null);
  }, [initialTab]);

  useEffect(() => {
    if (!initialTab) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [initialTab, onClose]);

  const createUserMut = useMutation({
    mutationFn: () =>
      dashboardService.createAdminUser({
        fullName: uName,
        email: uEmail,
        phone: uPhone,
        password: uPass,
        role: uRole,
        businessName: uBusiness,
        city: uCity,
        state: uState,
      }),
    onSuccess: (res) => {
      const msg = res?.message || 'User created successfully.';
      setFeedback(msg);
      setErrMsg(null);
      setUName('');
      setUEmail('');
      setUPhone('');
      setUPass('');
      setUBusiness('');
      qc.invalidateQueries({ queryKey: ['admin-users'] });
      qc.invalidateQueries({ queryKey: ['admin-partners'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
      onCreated?.(msg);
    },
    onError: (e) => setErrMsg((e as Error).message),
  });

  const createHotelMut = useMutation({
    mutationFn: () =>
      dashboardService.createAdminHotel({
        name: hName,
        category: hCat,
        starRating: Number(hStar),
        city: hCity,
        state: hState,
        address: hAddr,
        startingPrice: Number(hPrice) || 0,
        coverImageUrl: hImg,
        description: hDesc,
        hasWeddingFacilities: hWedding,
        hasBanquetFacilities: hBanquet,
        isFeatured: hFeatured,
      }),
    onSuccess: (res) => {
      const msg = res?.message || 'Hotel added and published.';
      setFeedback(msg);
      setErrMsg(null);
      setHName('');
      setHAddr('');
      setHPrice('');
      setHImg('');
      setHDesc('');
      qc.invalidateQueries({ queryKey: ['admin-hotels'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
      qc.invalidateQueries({ queryKey: ['hotels'] });
      onCreated?.(msg);
    },
    onError: (e) => setErrMsg((e as Error).message),
  });

  const createVenueMut = useMutation({
    mutationFn: () =>
      dashboardService.createAdminVenue({
        name: vName,
        style: vStyle,
        city: vCity,
        state: vState,
        location: vLoc || vCity,
        guestCapacityMin: Number(vMin) || 50,
        guestCapacityMax: Number(vMax) || 500,
        startingPackagePrice: Number(vPrice) || undefined,
        description: vDesc,
      }),
    onSuccess: (res) => {
      const msg = res?.message || 'Wedding venue added.';
      setFeedback(msg);
      setErrMsg(null);
      setVName('');
      setVLoc('');
      setVPrice('');
      setVDesc('');
      qc.invalidateQueries({ queryKey: ['admin-weddings'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
      onCreated?.(msg);
    },
    onError: (e) => setErrMsg((e as Error).message),
  });

  const createBanquetMut = useMutation({
    mutationFn: () =>
      dashboardService.createAdminBanquet({
        name: bName,
        spaceType: bType,
        city: bCity,
        state: bState,
        seatingCapacity: Number(bSeat) || 150,
        floatingCapacity: Number(bFloat) || 250,
        startingPrice: Number(bPrice) || undefined,
        description: bDesc,
      }),
    onSuccess: (res) => {
      const msg = res?.message || 'Banquet hall added.';
      setFeedback(msg);
      setErrMsg(null);
      setBName('');
      setBPrice('');
      setBDesc('');
      qc.invalidateQueries({ queryKey: ['admin-weddings'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
      onCreated?.(msg);
    },
    onError: (e) => setErrMsg((e as Error).message),
  });

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {initialTab && (
        <div className="fixed inset-0 z-[100] !m-0 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-2xl bg-white h-full shadow-2xl border-l border-ivory-deep flex flex-col"
          >
            <div className="bg-forest-dark text-white px-6 py-5 flex items-start justify-between gap-4 border-b border-gold/30">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300 flex items-center gap-1.5">
                  <Plus className="h-3.5 w-3.5" /> Admin Quick Create
                </p>
                <h2 className="font-serif text-2xl font-bold text-white mt-0.5">
                  Add Users, Hotels, Venues &amp; Banquets
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-md bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="bg-ivory border-b border-ivory-deep px-5 flex gap-1.5 pt-2 overflow-x-auto no-scrollbar">
              {[
                { id: 'user' as CreateEntityTab, label: 'Add User', icon: UserPlus },
                { id: 'hotel' as CreateEntityTab, label: 'Add Hotel', icon: Hotel },
                { id: 'venue' as CreateEntityTab, label: 'Wedding Venue', icon: CalendarHeart },
                { id: 'banquet' as CreateEntityTab, label: 'Banquet Hall', icon: PartyPopper },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setTab(t.id);
                      setFeedback(null);
                      setErrMsg(null);
                    }}
                    className={cn(
                      'inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors',
                      tab === t.id
                        ? 'border-gold text-forest bg-white rounded-t-md'
                        : 'border-transparent text-muted hover:text-forest',
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#FAF8F4]">
              {feedback && (
                <p className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-900 w-full">
                  <CheckCircle2 className="h-4 w-4 shrink-0" /> {feedback}
                </p>
              )}
              {errMsg && (
                <p className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-800">
                  {errMsg}
                </p>
              )}

              {/* TAB 1: ADD USER */}
              {tab === 'user' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    createUserMut.mutate();
                  }}
                  className="bg-white border border-ivory-deep rounded-xl p-5 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="label-luxury">Full Name *</label>
                      <input required value={uName} onChange={(e) => setUName(e.target.value)} className="input-luxury h-10 text-xs" />
                    </div>
                    <div>
                      <label className="label-luxury">Account Role *</label>
                      <select value={uRole} onChange={(e) => setURole(e.target.value)} className="input-luxury h-10 text-xs font-semibold">
                        <option value="CUSTOMER">Customer / Traveler</option>
                        <option value="HOTEL_PARTNER">Hotel Partner / Business Owner</option>
                        <option value="WEDDING_VENDOR">Wedding Vendor</option>
                        <option value="SALES_EXECUTIVE">Sales Executive</option>
                        <option value="OPERATIONS_MANAGER">Operations Manager</option>
                        <option value="ADMIN">Admin</option>
                        <option value="SUPER_ADMIN">Super Admin</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="label-luxury">Email Address *</label>
                      <input required type="email" value={uEmail} onChange={(e) => setUEmail(e.target.value)} className="input-luxury h-10 text-xs" />
                    </div>
                    <div>
                      <label className="label-luxury">Phone</label>
                      <input value={uPhone} onChange={(e) => setUPhone(e.target.value)} placeholder="+91 ..." className="input-luxury h-10 text-xs" />
                    </div>
                  </div>
                  <div>
                    <label className="label-luxury">Temporary Password (min 6 chars) *</label>
                    <input required minLength={6} type="password" value={uPass} onChange={(e) => setUPass(e.target.value)} className="input-luxury h-10 text-xs" />
                  </div>
                  {(uRole === 'HOTEL_PARTNER' || uRole === 'WEDDING_VENDOR') && (
                    <div>
                      <label className="label-luxury">Business Name</label>
                      <input value={uBusiness} onChange={(e) => setUBusiness(e.target.value)} placeholder="e.g. Royal Palm Resorts" className="input-luxury h-10 text-xs" />
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label-luxury">City</label>
                      <input value={uCity} onChange={(e) => setUCity(e.target.value)} className="input-luxury h-10 text-xs" />
                    </div>
                    <div>
                      <label className="label-luxury">State</label>
                      <input value={uState} onChange={(e) => setUState(e.target.value)} className="input-luxury h-10 text-xs" />
                    </div>
                  </div>
                  <button type="submit" disabled={createUserMut.isPending} className="btn-gold h-10 px-6 text-xs uppercase tracking-wider">
                    <UserPlus className="h-4 w-4" /> {createUserMut.isPending ? 'Creating...' : 'Create User Account'}
                  </button>
                </form>
              )}

              {/* TAB 2: ADD HOTEL — COMPLETE FORM */}
              {tab === 'hotel' && (
                <HotelFullForm
                  mode="admin"
                  onSuccess={(msg) => {
                    setFeedback(msg);
                    setErrMsg(null);
                    onCreated?.(msg);
                  }}
                />
              )}

              {/* TAB 3: ADD WEDDING VENUE */}
              {tab === 'venue' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    createVenueMut.mutate();
                  }}
                  className="bg-white border border-ivory-deep rounded-xl p-5 space-y-4"
                >
                  <div>
                    <label className="label-luxury">Venue Name *</label>
                    <input required value={vName} onChange={(e) => setVName(e.target.value)} className="input-luxury h-10 text-xs" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label-luxury">Wedding Style</label>
                      <select value={vStyle} onChange={(e) => setVStyle(e.target.value)} className="input-luxury h-10 text-xs">
                        <option value="BEACH">Beach Wedding</option>
                        <option value="PALACE">Palace / Heritage</option>
                        <option value="GARDEN">Garden / Lawn</option>
                        <option value="LAKEFRONT">Lakefront</option>
                        <option value="LUXURY_RESORT">Luxury Resort</option>
                      </select>
                    </div>
                    <div>
                      <label className="label-luxury">Starting Package (₹)</label>
                      <input type="number" value={vPrice} onChange={(e) => setVPrice(e.target.value)} className="input-luxury h-10 text-xs" />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="label-luxury">Location</label>
                      <input value={vLoc} onChange={(e) => setVLoc(e.target.value)} placeholder="Marine Drive" className="input-luxury h-10 text-xs" />
                    </div>
                    <div>
                      <label className="label-luxury">City *</label>
                      <input required value={vCity} onChange={(e) => setVCity(e.target.value)} className="input-luxury h-10 text-xs" />
                    </div>
                    <div>
                      <label className="label-luxury">State</label>
                      <input value={vState} onChange={(e) => setVState(e.target.value)} className="input-luxury h-10 text-xs" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label-luxury">Min Guests</label>
                      <input type="number" value={vMin} onChange={(e) => setVMin(e.target.value)} className="input-luxury h-10 text-xs" />
                    </div>
                    <div>
                      <label className="label-luxury">Max Guests</label>
                      <input type="number" value={vMax} onChange={(e) => setVMax(e.target.value)} className="input-luxury h-10 text-xs" />
                    </div>
                  </div>
                  <div>
                    <label className="label-luxury">Description *</label>
                    <textarea required rows={3} value={vDesc} onChange={(e) => setVDesc(e.target.value)} className="input-luxury text-xs" />
                  </div>
                  <button type="submit" disabled={createVenueMut.isPending} className="btn-gold h-10 px-6 text-xs uppercase tracking-wider">
                    <CalendarHeart className="h-4 w-4" /> {createVenueMut.isPending ? 'Adding...' : 'Add Wedding Venue'}
                  </button>
                </form>
              )}

              {/* TAB 4: ADD BANQUET HALL */}
              {tab === 'banquet' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    createBanquetMut.mutate();
                  }}
                  className="bg-white border border-ivory-deep rounded-xl p-5 space-y-4"
                >
                  <div>
                    <label className="label-luxury">Banquet Hall Name *</label>
                    <input required value={bName} onChange={(e) => setBName(e.target.value)} className="input-luxury h-10 text-xs" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label-luxury">Space Type</label>
                      <select value={bType} onChange={(e) => setBType(e.target.value)} className="input-luxury h-10 text-xs">
                        <option value="INDOOR_BALLROOM">Indoor Ballroom</option>
                        <option value="OUTDOOR_LAWN">Outdoor Lawn</option>
                        <option value="ROOFTOP">Rooftop Venue</option>
                        <option value="CONFERENCE_HALL">Conference Hall</option>
                      </select>
                    </div>
                    <div>
                      <label className="label-luxury">Starting Tariff (₹)</label>
                      <input type="number" value={bPrice} onChange={(e) => setBPrice(e.target.value)} className="input-luxury h-10 text-xs" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label-luxury">City *</label>
                      <input required value={bCity} onChange={(e) => setBCity(e.target.value)} className="input-luxury h-10 text-xs" />
                    </div>
                    <div>
                      <label className="label-luxury">State</label>
                      <input value={bState} onChange={(e) => setBState(e.target.value)} className="input-luxury h-10 text-xs" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label-luxury">Seating Capacity</label>
                      <input type="number" value={bSeat} onChange={(e) => setBSeat(e.target.value)} className="input-luxury h-10 text-xs" />
                    </div>
                    <div>
                      <label className="label-luxury">Floating Capacity</label>
                      <input type="number" value={bFloat} onChange={(e) => setBFloat(e.target.value)} className="input-luxury h-10 text-xs" />
                    </div>
                  </div>
                  <div>
                    <label className="label-luxury">Description *</label>
                    <textarea required rows={3} value={bDesc} onChange={(e) => setBDesc(e.target.value)} className="input-luxury text-xs" />
                  </div>
                  <button type="submit" disabled={createBanquetMut.isPending} className="btn-gold h-10 px-6 text-xs uppercase tracking-wider">
                    <PartyPopper className="h-4 w-4" /> {createBanquetMut.isPending ? 'Adding...' : 'Add Banquet Hall'}
                  </button>
                </form>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
