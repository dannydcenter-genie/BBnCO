import React, { useState, useMemo, useEffect } from 'react';
import { 
  LayoutDashboard, 
  BedDouble, 
  CalendarDays, 
  Users, 
  Search, 
  CheckCircle2, 
  XCircle, 
  LogOut, 
  LogIn,
  MoreVertical,
  Brush,
  Wrench,
  DollarSign,
  Filter
} from 'lucide-react';

// --- Constants & Helper Functions ---

const FLOORS = [
  { id: 'G', label: 'Ground Floor', range: [2, 5], prefix: '00' },
  { id: '1', label: '1st Floor', range: [1, 8], prefix: '10' },
  { id: '2', label: '2nd Floor', range: [1, 8], prefix: '20' },
  { id: '3', label: '3rd Floor', range: [1, 8], prefix: '30', exclude: ['307'] },
];

// Helper to generate initial room state based on specific requirements
const generateRooms = () => {
  let rooms = [];
  
  // Ground: 002-005
  for (let i = 2; i <= 5; i++) {
    rooms.push({ id: `00${i}`, number: `00${i}`, floor: 'G', status: 'available', type: 'Standard', price: 80, guest: null });
  }

  // Floors 1, 2, 3
  [1, 2, 3].forEach(floor => {
    for (let i = 1; i <= 8; i++) {
      const numStr = `${floor}0${i}`;
      // Exclude 307
      if (numStr === '307') continue;
      
      let price = 100; // Standard price
      let type = 'Deluxe';
      
      rooms.push({
        id: numStr,
        number: numStr,
        floor: floor.toString(),
        status: Math.random() > 0.7 ? 'occupied' : (Math.random() > 0.8 ? 'cleaning' : 'available'), // Random initial state
        type: type,
        price: price,
        guest: null
      });
    }
  });
  
  // Mock some guest data for occupied rooms
  return rooms.map(room => {
    if (room.status === 'occupied') {
      return {
        ...room,
        guest: {
          name: 'John Doe',
          checkIn: new Date().toISOString().split('T')[0],
          nights: 3
        }
      };
    }
    return room;
  });
};

const STATUS_COLORS = {
  available: 'bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-200',
  occupied: 'bg-rose-100 text-rose-800 border-rose-200 hover:bg-rose-200',
  cleaning: 'bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-200',
  maintenance: 'bg-slate-100 text-slate-800 border-slate-200 hover:bg-slate-200',
};

const STATUS_LABELS = {
  available: 'Available',
  occupied: 'Occupied',
  cleaning: 'Cleaning',
  maintenance: 'Maintenance',
};

// --- Components ---

const StatCard = ({ title, value, subtext, icon: Icon, color }) => (
  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-start justify-between">
    <div>
      <p className="text-slate-500 text-sm font-medium mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
      {subtext && <p className="text-xs text-slate-400 mt-1">{subtext}</p>}
    </div>
    <div className={`p-3 rounded-lg ${color}`}>
      <Icon size={20} />
    </div>
  </div>
);

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center p-4 border-b border-slate-100 bg-slate-50/50">
          <h3 className="font-semibold text-lg text-slate-800">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <XCircle size={24} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

import { loadRooms, saveRooms, clearRooms } from '../utils/storage';

export default function HotelPMS() {
  // initialize from storage when available
  const [rooms, setRooms] = useState(() => {
    const stored = loadRooms();
    if (stored && Array.isArray(stored) && stored.length > 0) return stored;
    const generated = generateRooms();
    saveRooms(generated);
    return generated;
  });
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterFloor, setFilterFloor] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Track active tab
  const [activeTab, setActiveTab] = useState('dashboard');

  // Form State
  const [guestName, setGuestName] = useState('');
  const [checkInDate, setCheckInDate] = useState('');
  const [nights, setNights] = useState(1);

  // Stats
  const stats = useMemo(() => {
    const total = rooms.length;
    const occupied = rooms.filter(r => r.status === 'occupied').length;
    const available = rooms.filter(r => r.status === 'available').length;
    const cleaning = rooms.filter(r => r.status === 'cleaning').length;
    const maintenance = rooms.filter(r => r.status === 'maintenance').length;
    const occupancyRate = Math.round((occupied / total) * 100);
    
    // Simple revenue projection
    const revenue = rooms.reduce((acc, curr) => {
      return curr.status === 'occupied' ? acc + curr.price : acc;
    }, 0);

    return { total, occupied, available, cleaning, maintenance, occupancyRate, revenue };
  }, [rooms]);

  const filteredRooms = rooms.filter(room => {
    const statusMatch = filterStatus === 'all' || room.status === filterStatus;
    const floorMatch = filterFloor === 'all' || room.floor === filterFloor;
    return statusMatch && floorMatch;
  });

  const handleRoomClick = (room) => {
    setSelectedRoom(room);
    setGuestName(room.guest?.name || '');
    setCheckInDate(room.guest?.checkIn || new Date().toISOString().split('T')[0]);
    setNights(room.guest?.nights || 1);
    setIsModalOpen(true);
  };

  const updateRoomStatus = (roomId, newStatus, guestData = null) => {
    setRooms(prev => prev.map(r => {
      if (r.id === roomId) {
        return { ...r, status: newStatus, guest: guestData };
      }
      return r;
    }));
    setIsModalOpen(false);
  };

  const handleCheckIn = () => {
    updateRoomStatus(selectedRoom.id, 'occupied', {
      name: guestName,
      checkIn: checkInDate,
      nights: Number(nights)
    });
  };

  const handleCheckOut = () => {
    // Move to cleaning after checkout
    updateRoomStatus(selectedRoom.id, 'cleaning', null);
  };

  const handleQuickStatus = (status) => {
    updateRoomStatus(selectedRoom.id, status, selectedRoom.guest);
  };

  // persist rooms to localStorage whenever they change
  useEffect(() => {
    saveRooms(rooms);
  }, [rooms]);

  const NavItem = ({ id, icon: Icon, label }) => (
    <button 
      onClick={() => setActiveTab(id)}
      className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition-colors ${
        activeTab === id 
          ? 'bg-indigo-600/10 text-indigo-400 font-medium' 
          : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
      }`}
    >
      <Icon size={18} /> {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-900">
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <LayoutDashboard className="text-indigo-500" />
            Nexus PMS
          </h1>
          <p className="text-xs text-slate-500 mt-1">Property: Downtown Inn</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          <NavItem id="dashboard" icon={LayoutDashboard} label="Dashboard" />
          <NavItem id="bookings" icon={CalendarDays} label="Bookings" />
          <NavItem id="guests" icon={Users} label="Guests" />
          <NavItem id="financials" icon={DollarSign} label="Financials" />
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="bg-slate-800 rounded-lg p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">System Status</p>
            <div className="flex items-center gap-2 text-sm text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Online
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen bg-slate-50">
        <div className="max-w-7xl mx-auto p-4 md:p-8">
          
          {/* DASHBOARD VIEW */}
          {activeTab === 'dashboard' && (
            <div className="animate-in fade-in duration-300">
              {/* Top Bar */}
              <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Room Operations</h2>
                  <p className="text-slate-500">Manage check-ins, housekeeping, and maintenance.</p>
                </div>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="text" 
                      placeholder="Search room or guest..." 
                      className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64"
                    />
                  </div>
                  <button
                    onClick={() => {
                      // clear storage and reset rooms to generated defaults
                      clearRooms();
                      const regenerated = generateRooms();
                      setRooms(regenerated);
                    }}
                    className="ml-2 px-3 py-2 rounded-lg bg-slate-100 text-sm text-slate-700 hover:bg-slate-200"
                  >
                    Reset Stored Rooms
                  </button>
                </div>
              </header>

              {/* Stats Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatCard 
                  title="Occupancy" 
                  value={`${stats.occupancyRate}%`} 
                  subtext={`${stats.occupied} / ${stats.total} Rooms`}
                  icon={BedDouble} 
                  color="bg-blue-100 text-blue-600"
                />
                <StatCard 
                  title="Available" 
                  value={stats.available} 
                  subtext="Ready for check-in"
                  icon={CheckCircle2} 
                  color="bg-emerald-100 text-emerald-600"
                />
                <StatCard 
                  title="Need Attention" 
                  value={stats.cleaning + stats.maintenance} 
                  subtext={`${stats.cleaning} Cleaning, ${stats.maintenance} Maint.`}
                  icon={Brush} 
                  color="bg-amber-100 text-amber-600"
                />
                <StatCard 
                  title="Daily Revenue" 
                  value={`$${stats.revenue}`} 
                  subtext="Projected today"
                  icon={DollarSign} 
                  color="bg-indigo-100 text-indigo-600"
                />
              </div>

              {/* Filters */}
              <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-wrap gap-4 items-center">
                <div className="flex items-center gap-2 text-slate-500 mr-2">
                  <Filter size={18} />
                  <span className="font-medium">Filters:</span>
                </div>
                
                <select 
                  className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  <option value="available">Available</option>
                  <option value="occupied">Occupied</option>
                  <option value="cleaning">Cleaning</option>
                  <option value="maintenance">Maintenance</option>
                </select>

                <select 
                  className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={filterFloor}
                  onChange={(e) => setFilterFloor(e.target.value)}
                >
                  <option value="all">All Floors</option>
                  <option value="G">Ground Floor</option>
                  <option value="1">1st Floor</option>
                  <option value="2">2nd Floor</option>
                  <option value="3">3rd Floor</option>
                </select>

                <div className="ml-auto text-sm text-slate-400">
                  Showing {filteredRooms.length} of {rooms.length} rooms
                </div>
              </div>

              {/* Room Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
                {filteredRooms.map((room) => (
                  <button 
                    key={room.id}
                    onClick={() => handleRoomClick(room)}
                    className={`
                      relative p-4 rounded-xl border-2 text-left transition-all duration-200 hover:scale-[1.02] hover:shadow-md group
                      flex flex-col h-32 justify-between
                      ${STATUS_COLORS[room.status]}
                    `}
                  >
                    <div className="flex justify-between items-start w-full">
                      <span className="text-xl font-bold tracking-tight">{room.number}</span>
                      {room.status === 'occupied' && <Users size={16} className="opacity-70" />}
                      {room.status === 'cleaning' && <Brush size={16} className="opacity-70" />}
                      {room.status === 'maintenance' && <Wrench size={16} className="opacity-70" />}
                    </div>
                    
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider opacity-70 mb-1">
                        {room.status}
                      </div>
                      {room.status === 'occupied' && room.guest && (
                        <div className="text-xs truncate font-medium opacity-90">
                          {room.guest.name}
                        </div>
                      )}
                      {room.status === 'available' && (
                        <div className="text-xs font-medium opacity-80">
                          ${room.price} / night
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              {/* Empty State */}
              {filteredRooms.length === 0 && (
                <div className="text-center py-20 text-slate-400">
                  <p className="text-lg">No rooms match your filters.</p>
                </div>
              )}
            </div>
          )}

          {/* OTHER TABS (Placeholders) */}
          {activeTab !== 'dashboard' && (
            <div className="flex flex-col items-center justify-center h-96 text-slate-400 animate-in fade-in zoom-in duration-300">
               <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 text-center max-w-md">
                  <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                    {activeTab === 'bookings' && <CalendarDays size={32} />}
                    {activeTab === 'guests' && <Users size={32} />}
                    {activeTab === 'financials' && <DollarSign size={32} />}
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 capitalize mb-2">{activeTab} Module</h3>
                  <p className="text-sm">This module is currently under development. <br/>Functionality will be added in the next sprint.</p>
                  <button 
                    onClick={() => setActiveTab('dashboard')}
                    className="mt-6 text-indigo-600 font-medium hover:text-indigo-800"
                  >
                    Return to Dashboard
                  </button>
               </div>
            </div>
          )}

        </div>
      </main>

      {/* Action Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title={`Room ${selectedRoom?.number} - ${selectedRoom ? STATUS_LABELS[selectedRoom.status] : ''}`}
      >
        {selectedRoom && (
          <div className="space-y-6">
            
            {/* Status Change Controls (Admin override) */}
            <div className="flex gap-2 pb-4 border-b border-slate-100 overflow-x-auto">
               {['available', 'occupied', 'cleaning', 'maintenance'].map(status => (
                 <button
                    key={status}
                    onClick={() => handleQuickStatus(status)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border ${selectedRoom.status === status ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'}`}
                 >
                   Set {STATUS_LABELS[status]}
                 </button>
               ))}
            </div>

            {/* Scenario: Check In */}
            {selectedRoom.status === 'available' && (
              <div className="animate-in fade-in slide-in-from-bottom-2">
                <h4 className="font-medium text-slate-900 mb-4 flex items-center gap-2">
                  <LogIn size={20} className="text-indigo-600" /> New Check-in
                </h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Guest Name</label>
                    <input 
                      type="text" 
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      placeholder="Enter guest full name"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                     <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Check-in Date</label>
                      <input 
                        type="date" 
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        value={checkInDate}
                        onChange={(e) => setCheckInDate(e.target.value)}
                      />
                     </div>
                     <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Nights</label>
                      <input 
                        type="number" 
                        min="1"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        value={nights}
                        onChange={(e) => setNights(e.target.value)}
                      />
                     </div>
                  </div>
                  
                  <div className="bg-slate-50 p-4 rounded-lg flex justify-between items-center text-sm">
                    <span className="text-slate-600">Total Estimate:</span>
                    <span className="font-bold text-slate-900 text-lg">${selectedRoom.price * nights}</span>
                  </div>

                  <button 
                    onClick={handleCheckIn}
                    disabled={!guestName || !checkInDate}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Confirm Check-In
                  </button>
                </div>
              </div>
            )}

            {/* Scenario: Occupied / Check Out */}
            {selectedRoom.status === 'occupied' && selectedRoom.guest && (
              <div className="animate-in fade-in slide-in-from-bottom-2">
                 <h4 className="font-medium text-slate-900 mb-4 flex items-center gap-2">
                  <LogOut size={20} className="text-rose-600" /> Guest Details
                </h4>
                <div className="bg-slate-50 p-4 rounded-lg space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-slate-500 text-sm">Guest</span>
                    <span className="font-medium text-slate-900">{selectedRoom.guest.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 text-sm">Check In</span>
                    <span className="font-medium text-slate-900">{selectedRoom.guest.checkIn}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 text-sm">Duration</span>
                    <span className="font-medium text-slate-900">{selectedRoom.guest.nights} Nights</span>
                  </div>
                  <div className="pt-3 border-t border-slate-200 flex justify-between items-center">
                    <span className="text-slate-900 font-medium">Total Bill</span>
                    <span className="text-indigo-600 font-bold text-xl">
                      ${selectedRoom.price * selectedRoom.guest.nights}
                    </span>
                  </div>
                </div>
                <button 
                    onClick={handleCheckOut}
                    className="w-full bg-rose-600 hover:bg-rose-700 text-white font-medium py-2.5 rounded-lg transition-colors"
                  >
                    Check Out & Mark for Cleaning
                </button>
              </div>
            )}

            {/* Scenario: Cleaning / Maintenance */}
            {(selectedRoom.status === 'cleaning' || selectedRoom.status === 'maintenance') && (
              <div className="text-center py-6 animate-in fade-in slide-in-from-bottom-2">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${selectedRoom.status === 'cleaning' ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-600'}`}>
                  {selectedRoom.status === 'cleaning' ? <Brush size={32} /> : <Wrench size={32} />}
                </div>
                <p className="text-slate-600 mb-6">
                  This room is currently under {selectedRoom.status}.<br/>
                  Is it ready for the next guest?
                </p>
                <button 
                  onClick={() => updateRoomStatus(selectedRoom.id, 'available')}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-6 py-2.5 rounded-lg transition-colors"
                >
                  Mark as Available
                </button>
              </div>
            )}

          </div>
        )}
      </Modal>
    </div>
  );
}
