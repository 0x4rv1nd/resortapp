'use client';

import React, { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { resortAPI, managementAPI, roomAPI, managerAPI, setAuthToken } from '@/lib/api';
import { formatRupee } from '@/lib/formatRupee';
import { getPlaceholderImage } from '@/lib/images';
import { 
  Edit, 
  Delete, 
  Add,
  HomeWork,
  Inventory,
  CheckCircle,
  Pending,
  Close as CloseIcon,
  People,
  KingBed,
  MeetingRoom,
  PersonAdd,
  SupervisorAccount
} from '@mui/icons-material';
import { 
  CircularProgress, 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  IconButton,
  Button,
  TextField,
  Box
} from '@mui/material';
import Link from 'next/link';
import Image from 'next/image';
import PageSkeleton from '@/components/PageSkeleton';

export default function ManageResorts() {
  const { data: session } = useSession();
  const [resorts, setResorts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Room/Inventory Modal State
  const [inventoryModalOpen, setInventoryModalOpen] = useState(false);
  const [inventoryLoading, setInventoryLoading] = useState(false);
  const [inventoryData, setInventoryData] = useState<any[]>([]); // Array of rooms
  const [selectedResort, setSelectedResort] = useState<any>(null);
  
  // Add/Edit Room State
  const [roomFormOpen, setRoomFormOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<any>(null);
  const [roomFormData, setRoomFormData] = useState({
    type: '',
    price: '',
    capacity: 2,
    totalRooms: 1,
    amenities: ''
  });

  // Managers Modal State
  const [managersModalOpen, setManagersModalOpen] = useState(false);
  const [managersLoading, setManagersLoading] = useState(false);
  const [managersData, setManagersData] = useState<any[]>([]);
  const [managerResort, setManagerResort] = useState<any>(null);
  const [addManagerOpen, setAddManagerOpen] = useState(false);
  const [newManagerEmail, setNewManagerEmail] = useState('');

  useEffect(() => {
    const token = (session as any)?.accessToken;
    if (!token) return;
    setAuthToken(token);

    const fetchResorts = async () => {
      try {
        setLoading(true);
        const response = await managementAPI.getResorts();
        const data = response.data?.data || response.data;
        setResorts(Array.isArray(data) ? data : []);
      } catch (error: any) {
        if (error?.response?.status === 401) signOut({ callbackUrl: '/login' });
      } finally {
        setLoading(false);
      }
    };

    fetchResorts();
  }, [session]);

  const handleDeleteResort = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this resort?')) return;
    try {
      await resortAPI.delete(id);
      setResorts(prev => prev.filter(r => (r.id || r._id) !== id));
    } catch (err) { alert('Failed to delete resort'); }
  };

  const handleOpenInventory = async (resort: any) => {
    const id = resort.id || resort._id;
    setSelectedResort(resort);
    setInventoryModalOpen(true);
    setInventoryLoading(true);
    try {
      const res = await roomAPI.getAllByResort(id);
      setInventoryData(res.data?.data || res.data || []);
    } catch (err) {
      console.error('Failed to fetch rooms:', err);
    } finally {
      setInventoryLoading(false);
    }
  };

  const handleSaveRoom = async () => {
    if (!selectedResort) return;
    const resortId = selectedResort.id || selectedResort._id;
    
    try {
      const payload = {
        ...roomFormData,
        price: Number(roomFormData.price),
        resortId
      };

      if (editingRoom) {
        const res = await roomAPI.update(editingRoom.id || editingRoom._id, payload);
        setInventoryData(prev => prev.map(r => (r.id || r._id) === (editingRoom.id || editingRoom._id) ? res.data?.data || res.data : r));
      } else {
        const res = await roomAPI.create(payload);
        setInventoryData(prev => [...prev, res.data?.data || res.data]);
      }
      setRoomFormOpen(false);
      setEditingRoom(null);
    } catch (err) {
      alert('Failed to save room details');
    }
  };

  const handleDeleteRoom = async (roomId: string) => {
    if (!window.confirm('Delete this room type?')) return;
    try {
      await roomAPI.delete(roomId);
      setInventoryData(prev => prev.filter(r => (r.id || r._id) !== roomId));
    } catch (err) { alert('Failed to delete room'); }
  };

  const handleOpenManagers = async (resort: any) => {
    setManagerResort(resort);
    setManagersModalOpen(true);
    setManagersLoading(true);
    try {
      const res = await managerAPI.getManagers(resort.id || resort._id);
      setManagersData(res.data?.data || res.data || []);
    } catch (err) {
      console.error('Failed to fetch managers:', err);
      setManagersData([]);
    } finally {
      setManagersLoading(false);
    }
  };

  const handleAddManager = async () => {
    if (!newManagerEmail || !managerResort) return;
    try {
      const res = await managerAPI.assignManager({ 
        userEmail: newManagerEmail, 
        resortId: managerResort.id || managerResort._id 
      });
      setManagersData(prev => [...prev, res.data?.data]);
      setNewManagerEmail('');
      setAddManagerOpen(false);
    } catch (err) { alert('Failed to add manager'); }
  };

  const handleRemoveManager = async (managerId: string) => {
    if (!window.confirm('Remove this manager?')) return;
    const resortId = managerResort?.id || managerResort?._id;
    if (!resortId) return;
    try {
      await managerAPI.removeManager(managerId, resortId);
      setManagersData(prev => prev.filter(m => (m.id || m._id) !== managerId));
    } catch (err) { alert('Failed to remove manager'); }
  };

  if (loading) return <PageSkeleton />;

  return (
    <div className="max-w-[1400px] mx-auto px-6 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="text-[36px] font-black text-[#111827] tracking-tighter">Your Properties</h1>
          <p className="text-text-muted text-[16px] mt-1 font-medium italic">Advanced Management Console</p>
        </div>
        <Link 
          href="/owner/dashboard/resorts/new"
          className="bg-black text-white px-8 py-4 rounded-[20px] font-black hover:bg-gray-800 transition-all flex items-center gap-3 shadow-xl shadow-gray-200"
        >
          <Add sx={{ fontSize: 24 }} />
          Add Property
        </Link>
      </div>

      {resorts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {resorts.map((resort) => {
            const id = resort.id || resort._id;
            return (
              <div key={id} className="bg-white border-2 border-border-light rounded-[32px] overflow-hidden group hover:border-[#111827] transition-all relative">
                <div className="relative h-64 overflow-hidden">
                  <Image 
                    src={resort.images?.[0] || resort.image || getPlaceholderImage()} 
                    alt={resort.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-4 py-2 rounded-xl border border-gray-100 flex items-center gap-2 shadow-sm">
                    {resort.status === 'approved' ? (
                      <CheckCircle sx={{ fontSize: 16 }} className="text-emerald-500" />
                    ) : (
                      <Pending sx={{ fontSize: 16 }} className="text-orange-500" />
                    )}
                    <span className={`text-[12px] font-black uppercase tracking-wider ${resort.status === 'approved' ? 'text-emerald-600' : 'text-orange-600'}`}>
                      {resort.status === 'approved' ? 'Verified' : 'Pending'}
                    </span>
                  </div>
                  <div className="absolute top-4 right-4 flex gap-2">
                     <Link href={`/owner/dashboard/resorts/edit/${id}`} className="bg-white/90 p-2 rounded-xl text-blue-600 hover:bg-blue-600 hover:text-white transition-all">
                        <Edit sx={{ fontSize: 18 }} />
                     </Link>
                     <button onClick={() => handleDeleteResort(id)} className="bg-white/90 p-2 rounded-xl text-red-500 hover:bg-red-500 hover:text-white transition-all">
                        <Delete sx={{ fontSize: 18 }} />
                     </button>
                  </div>
                </div>

                <div className="p-8">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-[20px] font-bold text-text-main line-clamp-1">{resort.name}</h3>
                    <p className="text-[18px] font-black text-text-main tracking-tighter">{formatRupee(resort.pricePerNight)}<span className="text-[12px] font-bold opacity-30"> /night</span></p>
                  </div>
                  <p className="text-text-muted text-[14px] font-medium mb-8 italic">{resort.location}</p>
                  
                  <div className="flex gap-3">
                    <Link href={`/resorts/${id}`} className="flex-1 bg-bg-offset text-text-main py-4 rounded-2xl font-black text-center text-[12px] uppercase tracking-widest hover:bg-gray-100 transition-all">Preview</Link>
                    <button 
                      onClick={() => handleOpenManagers(resort)}
                      className="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-black text-center text-[12px] uppercase tracking-widest hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                    >
                      Managers
                      <SupervisorAccount sx={{ fontSize: 16 }} />
                    </button>
                    {resort.enableRoomManagement && (
                      <button 
                        onClick={() => handleOpenInventory(resort)}
                        className="flex-1 bg-black text-white py-4 rounded-2xl font-black text-center text-[12px] uppercase tracking-widest hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
                      >
                        Inventory
                        <Inventory sx={{ fontSize: 16 }} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="py-32 text-center bg-bg-offset rounded-[40px] border-4 border-dashed border-border-light">
          <HomeWork sx={{ fontSize: 64, mb: 4 }} className="text-text-muted opacity-20" />
          <h2 className="text-[24px] font-black text-text-main mb-2 tracking-tight">No Active Assets</h2>
          <p className="text-text-muted mb-10 max-w-sm mx-auto">List your first property to start earning through our enterprise platform.</p>
          <Link href="/owner/dashboard/resorts/new" className="bg-black text-white px-10 py-4 rounded-2xl font-black shadow-xl shadow-gray-200">Start Listing</Link>
        </div>
      )}

      {/* Advanced Inventory Modal */}
      <Dialog 
        open={inventoryModalOpen} 
        onClose={() => setInventoryModalOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ style: { borderRadius: '32px', padding: '16px' } }}
      >
        <DialogTitle className="flex justify-between items-center border-b border-border-light pb-6">
          <div>
            <span className="font-black text-[24px] text-[#111827] tracking-tighter">Rooms & Inventory</span>
            <p className="text-[12px] text-text-muted italic">{selectedResort?.name}</p>
          </div>
          <IconButton onClick={() => setInventoryModalOpen(false)}><CloseIcon /></IconButton>
        </DialogTitle>
        <DialogContent className="py-8">
          <div className="flex justify-between items-center mb-8">
             <h3 className="text-[18px] font-black text-[#111827] uppercase tracking-wider">Unit Categories</h3>
             <Button 
               onClick={() => { setEditingRoom(null); setRoomFormData({ type: '', price: '', capacity: 2, totalRooms: 1, amenities: '' }); setRoomFormOpen(true); }}
               variant="contained" 
               startIcon={<Add />}
               sx={{ bgcolor: 'black', borderRadius: '12px', '&:hover': { bgcolor: '#333' } }}
             >Add Room Category</Button>
          </div>

          {inventoryLoading ? (
            <div className="flex justify-center py-20"><CircularProgress sx={{ color: 'black' }} /></div>
          ) : (
            <div className="space-y-4">
              {inventoryData.map((room) => (
                <div key={room.id || room._id} className="p-6 bg-bg-offset rounded-3xl flex items-center gap-6 group hover:bg-gray-100 transition-all border border-transparent hover:border-gray-200">
                   <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-text-main shadow-sm group-hover:scale-110 transition-transform">
                      <KingBed sx={{ fontSize: 28 }} />
                   </div>
                   <div className="flex-1">
                      <p className="font-black text-[18px] text-text-main tracking-tighter">{room.type}</p>
                      <div className="flex items-center gap-4 mt-1 opacity-60">
                        <div className="flex items-center gap-1"><People sx={{ fontSize: 14 }} /><span className="text-[12px] font-bold">{room.capacity} Guests</span></div>
                        <div className="flex items-center gap-1"><MeetingRoom sx={{ fontSize: 14 }} /><span className="text-[12px] font-bold">{room.totalRooms} Units</span></div>
                      </div>
                   </div>
                   <div className="text-right">
                      <p className="font-black text-[20px] text-text-main tracking-tighter">{formatRupee(room.price)}</p>
                      <div className="flex gap-2 mt-2">
                        <IconButton size="small" onClick={() => { setEditingRoom(room); setRoomFormData({ type: room.type, price: room.price.toString(), capacity: room.capacity, totalRooms: room.totalRooms, amenities: room.amenities?.join(', ') || '' }); setRoomFormOpen(true); }}><Edit sx={{ fontSize: 18 }} /></IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDeleteRoom(room.id || room._id)}><Delete sx={{ fontSize: 18 }} /></IconButton>
                      </div>
                   </div>
                </div>
              ))}
              {inventoryData.length === 0 && (
                <div className="text-center py-20 opacity-30 italic">No room categories created for this property.</div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Add/Edit Room Modal */}
      <Dialog 
        open={roomFormOpen} 
        onClose={() => setRoomFormOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ style: { borderRadius: '24px', padding: '8px' } }}
      >
        <DialogTitle className="font-black text-[20px] text-[#111827]">{editingRoom ? 'Modify Unit' : 'New Unit Category'}</DialogTitle>
        <DialogContent className="pt-4">
          <div className="grid grid-cols-12 gap-6 mt-2">
            <div className="col-span-12">
              <TextField 
                fullWidth label="Room Type (e.g. Deluxe Suite)" 
                value={roomFormData.type}
                onChange={(e) => setRoomFormData({...roomFormData, type: e.target.value})}
              />
            </div>
            <div className="col-span-12">
              <TextField 
                fullWidth label="Price per Night" 
                type="number"
                value={roomFormData.price}
                onChange={(e) => setRoomFormData({...roomFormData, price: e.target.value})}
              />
            </div>
            <div className="col-span-6">
              <TextField 
                fullWidth label="Capacity" type="number" 
                value={roomFormData.capacity}
                onChange={(e) => setRoomFormData({...roomFormData, capacity: Number(e.target.value)})}
              />
            </div>
            <div className="col-span-6">
              <TextField 
                fullWidth label="Units" type="number"
                value={roomFormData.totalRooms}
                onChange={(e) => setRoomFormData({...roomFormData, totalRooms: Number(e.target.value)})}
              />
            </div>
          </div>
        </DialogContent>
        <Box sx={{ p: 4, display: 'flex', gap: 2 }}>
           <Button fullWidth onClick={() => setRoomFormOpen(false)} variant="outlined" sx={{ borderRadius: '12px', borderWeight: 2 }}>Cancel</Button>
           <Button fullWidth onClick={handleSaveRoom} variant="contained" sx={{ bgcolor: 'black', borderRadius: '12px', '&:hover': { bgcolor: '#333' } }}>Save Changes</Button>
        </Box>
      </Dialog>

      {/* Managers Modal */}
      <Dialog 
        open={managersModalOpen} 
        onClose={() => setManagersModalOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ style: { borderRadius: '32px', padding: '16px' } }}
      >
        <DialogTitle className="flex justify-between items-center border-b border-border-light pb-6">
          <div>
            <span className="font-black text-[24px] text-[#111827] tracking-tighter">Resort Managers</span>
            <p className="text-[12px] text-text-muted italic">{managerResort?.name}</p>
          </div>
          <IconButton onClick={() => setManagersModalOpen(false)}><CloseIcon /></IconButton>
        </DialogTitle>
        <DialogContent className="py-8">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-[18px] font-black text-[#111827] uppercase tracking-wider">Assigned Managers</h3>
            <Button 
              onClick={() => setAddManagerOpen(true)}
              variant="contained" 
              startIcon={<PersonAdd />}
              sx={{ bgcolor: '#2563eb', borderRadius: '12px', '&:hover': { bgcolor: '#1d4ed8' } }}
            >Add Manager</Button>
          </div>

          {managersLoading ? (
            <div className="flex justify-center py-20"><CircularProgress sx={{ color: 'black' }} /></div>
          ) : managersData.length > 0 ? (
            <div className="space-y-4">
              {managersData.map((manager) => (
                <div key={manager.id || manager._id} className="p-4 border border-gray-200 rounded-xl flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                    <People sx={{ fontSize: 20 }} />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-[#0a0a0a]">{manager.name || manager.user?.name || 'Manager'}</p>
                    <p className="text-sm text-[#737373]">{manager.email || manager.user?.email}</p>
                  </div>
                  <Button 
                    color="error" 
                    size="small"
                    onClick={() => handleRemoveManager(manager.id || manager._id)}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <SupervisorAccount sx={{ fontSize: 48, color: '#d1d5db', mb: 2 }} />
              <p className="text-[#737373] mb-4">No managers assigned yet</p>
              <p className="text-sm text-[#737373]">Add managers to help manage this resort</p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Manager Dialog */}
      <Dialog 
        open={addManagerOpen} 
        onClose={() => setAddManagerOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ style: { borderRadius: '24px', padding: '16px' } }}
      >
        <DialogTitle className="font-black text-[20px] text-[#111827]">Add New Manager</DialogTitle>
        <DialogContent className="pt-4">
          <TextField
            fullWidth
            label="Manager Email"
            type="email"
            value={newManagerEmail}
            onChange={(e) => setNewManagerEmail(e.target.value)}
            placeholder="manager@example.com"
          />
        </DialogContent>
        <Box sx={{ p: 4, display: 'flex', gap: 2 }}>
          <Button fullWidth onClick={() => setAddManagerOpen(false)} variant="outlined" sx={{ borderRadius: '12px' }}>Cancel</Button>
          <Button fullWidth onClick={handleAddManager} variant="contained" sx={{ bgcolor: '#2563eb', borderRadius: '12px', '&:hover': { bgcolor: '#1d4ed8' } }}>Add Manager</Button>
        </Box>
      </Dialog>
    </div>
  );
}
