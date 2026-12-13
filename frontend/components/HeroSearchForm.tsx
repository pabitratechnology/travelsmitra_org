'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, MapPin, Calendar, Users } from 'lucide-react';

export function HeroSearchForm() {
  const router = useRouter();
  const [destination, setDestination] = useState('');
  const [guests, setGuests] = useState('2');
  const [category, setCategory] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (destination.trim()) params.set('search', destination.trim());
    if (guests) params.set('guests', guests);
    if (category) params.set('category', category);
    router.push(`/hotels${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-sm shadow-luxury border border-gold/30 p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end"
    >
      <div className="lg:col-span-4">
        <label htmlFor="hero-dest" className="label-luxury flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-gold-dark" /> Destination or Hotel
        </label>
        <input
          id="hero-dest"
          type="text"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          placeholder="Puri, Bhubaneswar, Chilika, Goa..."
          className="input-luxury"
        />
      </div>

      <div className="lg:col-span-3">
        <label htmlFor="hero-category" className="label-luxury flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-gold-dark" /> Experience Type
        </label>
        <select
          id="hero-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="input-luxury"
        >
          <option value="">All Stays &amp; Resorts</option>
          <option value="LUXURY_HOTEL">Luxury Hotel</option>
          <option value="LUXURY_RESORT">Luxury Resort</option>
          <option value="BEACH_RESORT">Beach Resort</option>
          <option value="HERITAGE_HOTEL">Heritage Hotel</option>
          <option value="WEDDING_RESORT">Wedding Resort</option>
          <option value="FAMILY_HOTEL">Family Hotel</option>
        </select>
      </div>

      <div className="lg:col-span-2">
        <label htmlFor="hero-guests" className="label-luxury flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5 text-gold-dark" /> Guests
        </label>
        <select
          id="hero-guests"
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
          className="input-luxury"
        >
          <option value="1">1 Guest</option>
          <option value="2">2 Guests</option>
          <option value="3">3 Guests</option>
          <option value="4">4 Guests</option>
          <option value="6">6+ Group</option>
        </select>
      </div>

      <div className="lg:col-span-3">
        <button type="submit" className="btn-primary w-full py-2.5">
          <Search className="h-4 w-4 text-gold" />
          Search Stays
        </button>
      </div>
    </form>
  );
}
