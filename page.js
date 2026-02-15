'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Phone, MapPin, Camera, Video, ChevronLeft, FileText, Users, Check, Upload, Wifi, Search, Plus, Calendar, PoundSterling, Send, X, Navigation, MessageCircle, ChevronDown, ChevronUp, Loader2, AlertCircle } from 'lucide-react';

const windowTypes = [
  { id: "centre-pivot", name: "Centre Pivot" },
  { id: "top-hung", name: "Top Hung" },
  { id: "sun-tunnel", name: "Sun Tunnel" },
  { id: "replacement", name: "Replacement" },
];

const windowSizes = {
  "centre-pivot": [
    { code: "CK02", size: "55x78cm", price: 650 },
    { code: "CK04", size: "55x98cm", price: 750 },
    { code: "MK04", size: "78x98cm", price: 850 },
    { code: "MK06", size: "78x118cm", price: 950 },
    { code: "MK08", size: "78x140cm", price: 1050 },
    { code: "SK06", size: "114x118cm", price: 1150 },
    { code: "SK08", size: "114x140cm", price: 1250 },
    { code: "UK04", size: "134x98cm", price: 1350 },
    { code: "UK08", size: "134x140cm", price: 1450 },
  ],
  "top-hung": [
    { code: "CK02", size: "55x78cm", price: 700 },
    { code: "CK04", size: "55x98cm", price: 800 },
    { code: "MK04", size: "78x98cm", price: 900 },
    { code: "MK06", size: "78x118cm", price: 1000 },
    { code: "MK08", size: "78x140cm", price: 1100 },
    { code: "SK06", size: "114x118cm", price: 1200 },
  ],
  "sun-tunnel": [
    { code: "TWR", size: "Rigid 35cm", price: 450 },
    { code: "TWF", size: "Flexible 35cm", price: 380 },
    { code: "TCR", size: "Rigid 25cm", price: 420 },
    { code: "TCF", size: "Flexible 25cm", price: 350 },
  ],
  "replacement": [
    { code: "CK02", size: "55x78cm", price: 550 },
    { code: "CK04", size: "55x98cm", price: 650 },
    { code: "MK04", size: "78x98cm", price: 750 },
    { code: "MK06", size: "78x118cm", price: 850 },
    { code: "MK08", size: "78x140cm", price: 950 },
    { code: "SK06", size: "114x118cm", price: 1050 },
    { code: "SK08", size: "114x140cm", price: 1150 },
  ],
};

const blindTypes = [
  { id: "blackout", name: "Blackout Blind", price: 120 },
  { id: "pleated", name: "Pleated Blind", price: 95 },
  { id: "venetian", name: "Venetian Blind", price: 145 },
  { id: "solar", name: "Solar Powered Blind", price: 285 },
];

const extras = [
  { id: "flashing", name: "Flashing Kit", price: 85 },
  { id: "insulation", name: "Insulation Collar", price: 65 },
  { id: "loftladder", name: "Loft Ladder", price: 380 },
  { id: "remote", name: "Remote Control Kit", price: 195 },
];

const travelZones = { "Belfast": 0, "Lisburn": 0, "Bangor": 25, "Derry": 45, "Other": 35 };

const stageColors = {
  'appointmentscheduled': 'bg-red-500',
  'qualifiedtobuy': 'bg-blue-500',
  'closedwon': 'bg-green-500',
  'closedlost': 'bg-gray-400',
  'default': 'bg-gray-400',
};

export default function RSWSurveyApp() {
  const [currentView, setCurrentView] = useState('surveys');
  const [selectedContact, setSelectedContact] = useState(null);
  const [expandedSurvey, setExpandedSurvey] = useState(null);
  const [windows, setWindows] = useState([{ id: 1, type: '', size: '', qty: 1, blind: '' }]);
  const [selectedExtras, setSelectedExtras] = useState([]);
  const [surveyData, setSurveyData] = useState({ notes: '', photos: [], videos: [] });
  const [showHubSpotSync, setShowHubSpotSync] = useState(false);
  const [syncStatus, setSyncStatus] = useState('idle');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTown, setFilterTown] = useState('All');
  const [contacts, setContacts] = useState([]);
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hubspotConnected, setHubspotConnected] = useState(false);

  const photoInputRef = useRef(null);
  const videoInputRef = useRef(null);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const contactsRes = await fetch('/api/contacts');
      if (contactsRes.ok) {
        const contactsData = await contactsRes.json();
        setContacts(contactsData.contacts || []);
        setHubspotConnected(true);
      } else { throw new Error('Failed to fetch contacts'); }
      const dealsRes = await fetch('/api/deals');
      if (dealsRes.ok) {
        const dealsData = await dealsRes.json();
        setDeals(dealsData.deals || []);
      }
    } catch (err) {
      console.error('Error:', err);
      setError('Could not connect to HubSpot. Check your API token.');
      setHubspotConnected(false);
    } finally { setLoading(false); }
  };

  const todaysSurveys = deals.filter(d => d.dateLabel === 'Today');
  const tomorrowsSurveys = deals.filter(d => d.dateLabel === 'Tomorrow');
  const towns = ['All', ...new Set(contacts.map(c => c.town).filter(Boolean))];
  const getNearbyContacts = (survey) => contacts.filter(c => c.town === survey.town && c.id !== survey.contactId);
  const filteredContacts = contacts.filter(c => {
    const matchesTown = filterTown === 'All' || c.town === filterTown;
    const matchesSearch = c.name?.toLowerCase().includes(searchTerm.toLowerCase()) || c.address?.toLowerCase().includes(searchTerm.toLowerCase()) || c.postcode?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesTown && matchesSearch;
  });

  const dayOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date().getDay()];
  const addWindow = () => setWindows([...windows, { id: Date.now(), type: '', size: '', qty: 1, blind: '' }]);
  const updateWindow = (id, field, value) => setWindows(windows.map(w => w.id === id ? { ...w, [field]: value } : w));
  const removeWindow = (id) => { if (windows.length > 1) setWindows(windows.filter(w => w.id !== id)); };

  const calculateTotal = () => {
    let total = 0;
    windows.forEach(w => {
      if (w.type && w.size) { const sizeData = windowSizes[w.type]?.find(s => s.code === w.size); if (sizeData) total += sizeData.price * w.qty; }
      if (w.blind) { const blindData = blindTypes.find(b => b.id === w.blind); if (blindData) total += blindData.price * w.qty; }
    });
    selectedExtras.forEach(extId => { const ext = extras.find(e => e.id === extId); if (ext) total += ext.price; });
    if (windows.reduce((sum, w) => sum + w.qty, 0) >= 3) total = total * 0.95;
    if (selectedContact) total += travelZones[selectedContact.town] || travelZones["Other"];
    return Math.round(total);
  };

  const handlePhotoCapture = (e) => { const file = e.target.files?.[0]; if (file) setSurveyData(prev => ({ ...prev, photos: [...prev.photos, { id: Date.now(), file, name: file.name }] })); };
  const handleVideoCapture = (e) => { const file = e.target.files?.[0]; if (file) setSurveyData(prev => ({ ...prev, videos: [...prev.videos, { id: Date.now(), file, name: file.name }] })); };

  const submitToHubSpot = async () => {
    setShowHubSpotSync(true);
    setSyncStatus('syncing');
    try {
      setSyncStatus('contact');
      await new Promise(r => setTimeout(r, 500));
      setSyncStatus('deal');
      const lineItems = [];
      windows.forEach(w => {
        if (w.type && w.size) {
          const windowType = windowTypes.find(t => t.id === w.type);
          const sizeData = windowSizes[w.type]?.find(s => s.code === w.size);
          if (sizeData) lineItems.push({ name: `${windowType?.name} ${w.size}`, quantity: w.qty, price: sizeData.price });
          if (w.blind) { const blindData = blindTypes.find(b => b.id === w.blind); if (blindData) lineItems.push({ name: blindData.name, quantity: w.qty, price: blindData.price }); }
        }
      });
      selectedExtras.forEach(extId => { const ext = extras.find(e => e.id === extId); if (ext) lineItems.push({ name: ext.name, quantity: 1, price: ext.price }); });
      const dealResponse = await fetch('/api/deals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contactId: selectedContact?.id, dealName: `Survey - ${selectedContact?.name || 'Unknown'}`, amount: calculateTotal(), deposit: Math.round(calculateTotal() / 2), lineItems, notes: surveyData.notes, stage: 'appointmentscheduled' }),
      });
      const dealData = await dealResponse.json();
      setSyncStatus('lineItems');
      await new Promise(r => setTimeout(r, 800));
      setSyncStatus('files');
      const allFiles = [...surveyData.photos, ...surveyData.videos];
      for (const fileData of allFiles) {
        const formData = new FormData();
        formData.append('file', fileData.file);
        formData.append('dealId', dealData.dealId);
        formData.append('fileType', surveyData.photos.includes(fileData) ? 'photo' : 'video');
        await fetch('/api/files', { method: 'POST', body: formData });
      }
      await new Promise(r => setTimeout(r, 500));
      setSyncStatus('complete');
      fetchData();
    } catch (error) { console.error('Error:', error); setSyncStatus('error'); }
  };

  const resetSurvey = () => { setWindows([{ id: 1, type: '', size: '', qty: 1, blind: '' }]); setSelectedExtras([]); setSurveyData({ notes: '', photos: [], videos: [] }); setShowHubSpotSync(false); setSyncStatus('idle'); };
  const formatWhatsAppLink = (phone) => `https://wa.me/44${(phone || '').replace(/\s/g, '').replace(/^0/, '')}`;
  const getWhatsAppMessage = (contact) => encodeURIComponent(`Hi ${contact?.name?.split(' ')[0] || ''}, it's Mark from Roof Window Specialists. I'm in ${contact?.town || 'your area'} this ${dayOfWeek} — would you be available for a quick survey?`);
  const getStageColor = (stage) => stageColors[stage] || stageColors.default;

  if (loading) return (<div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="text-center"><Loader2 className="w-12 h-12 text-red-500 animate-spin mx-auto mb-4" /><p className="text-gray-500">Connecting to HubSpot...</p></div></div>);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-zinc-900 px-4 py-3 sticky top-0 z-50">
        <div className="flex items-center justify-between">
          <div><h1 className="font-bold text-white text-lg">Roof Window <span className="text-red-500">Specialists</span></h1><p className="text-xs text-gray-400">VELUX® Certified Installers</p></div>
          <div className="flex items-center gap-1 bg-zinc-800 px-2 py-1 rounded-full text-xs"><Wifi className={`w-3 h-3 ${hubspotConnected ? 'text-green-500' : 'text-red-500'}`} /><span className="text-gray-300">HubSpot</span><span className={`w-2 h-2 ${hubspotConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'} rounded-full`}></span></div>
        </div>
      </div>

      {error && (<div className="bg-red-50 border-b border-red-200 px-4 py-3 flex items-center gap-2"><AlertCircle className="w-5 h-5 text-red-500" /><p className="text-red-700 text-sm">{error}</p><button onClick={fetchData} className="ml-auto text-red-600 font-medium text-sm">Retry</button></div>)}

      <div className="pb-24">
        {currentView === 'surveys' && !selectedContact && (
          <div className="p-4">
            <div className="mb-5"><h2 className="text-2xl font-bold text-gray-900">Today's Surveys</h2><p className="text-gray-500">{dayOfWeek}, {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}</p></div>
            <div className="grid grid-cols-3 gap-2 mb-5">
              <div className="bg-white rounded-xl p-3 text-center shadow-sm border border-gray-100"><div className="text-2xl font-bold text-red-500">{todaysSurveys.length}</div><div className="text-xs text-gray-500">Today</div></div>
              <div className="bg-white rounded-xl p-3 text-center shadow-sm border border-gray-100"><div className="text-2xl font-bold text-blue-600">{tomorrowsSurveys.length}</div><div className="text-xs text-gray-500">Tomorrow</div></div>
              <div className="bg-white rounded-xl p-3 text-center shadow-sm border border-gray-100"><div className="text-2xl font-bold text-gray-700">{contacts.length}</div><div className="text-xs text-gray-500">Contacts</div></div>
            </div>

            {todaysSurveys.length > 0 ? todaysSurveys.map((survey, index) => {
              const nearbyContacts = getNearbyContacts(survey);
              const isExpanded = expandedSurvey === survey.id;
              return (
                <div key={survey.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-4">
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-red-500 rounded-xl flex items-center justify-center text-xl font-bold text-white">{index + 1}</div>
                        <div><h3 className="font-semibold text-lg text-gray-900">{survey.name}</h3><p className="text-sm text-gray-500">{survey.address}</p><p className="text-sm text-gray-400">{survey.town}, {survey.postcode}</p></div>
                      </div>
                      <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-medium">{survey.surveyTime || 'TBC'}</span>
                    </div>
                    {survey.notes && <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded-lg mb-3">📝 {survey.notes}</p>}
                    <div className="flex gap-2 mb-3">
                      <a href={`tel:${survey.phone}`} className="flex-1 flex items-center justify-center gap-2 bg-gray-100 text-gray-700 py-3 rounded-xl font-medium"><Phone className="w-5 h-5" />Call</a>
                      <a href={`${formatWhatsAppLink(survey.phone)}?text=${getWhatsAppMessage(survey)}`} className="flex-1 flex items-center justify-center gap-2 bg-green-500 text-white py-3 rounded-xl font-medium"><MessageCircle className="w-5 h-5" />WhatsApp</a>
                      <a href={`https://maps.google.com/?q=${encodeURIComponent((survey.address || '') + ', ' + (survey.town || ''))}`} target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-2 bg-blue-500 text-white py-3 rounded-xl font-medium"><Navigation className="w-5 h-5" />Directions</a>
                    </div>
                    <button onClick={() => setSelectedContact(survey)} className="w-full flex items-center justify-center gap-2 bg-red-500 text-white py-3 rounded-xl font-medium"><FileText className="w-5 h-5" />Start Survey</button>
                  </div>
                  {nearbyContacts.length > 0 && (
                    <div className="border-t border-gray-100">
                      <button onClick={() => setExpandedSurvey(isExpanded ? null : survey.id)} className="w-full bg-red-50 px-4 py-3 flex items-center justify-between"><div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-red-500" /><span className="font-semibold text-red-600 text-sm">{nearbyContacts.length} more in {survey.town}</span></div>{isExpanded ? <ChevronUp className="w-5 h-5 text-red-500" /> : <ChevronDown className="w-5 h-5 text-red-500" />}</button>
                      {isExpanded && (
                        <div className="bg-red-50 p-4 space-y-3">
                          <div className="bg-white border border-green-200 rounded-lg p-3"><p className="text-green-700 text-sm"><span className="font-semibold">📞 Script:</span> "Hi, I'm in {survey.town} this {dayOfWeek} — could I pop round?"</p></div>
                          {nearbyContacts.map(contact => (
                            <div key={contact.id} className="bg-white rounded-xl p-3 shadow-sm">
                              <div className="flex items-start justify-between mb-2"><div><p className="font-semibold text-gray-900">{contact.name}</p><p className="text-sm text-gray-500">{contact.address}</p></div><span className={`${getStageColor(contact.status)} text-white px-2 py-1 rounded-full text-xs`}>{contact.status || 'Lead'}</span></div>
                              <div className="flex gap-2">
                                <a href={`tel:${contact.phone}`} className="flex-1 flex items-center justify-center gap-1 bg-gray-100 text-gray-700 py-2 rounded-lg text-sm"><Phone className="w-4 h-4" />Call</a>
                                <a href={`${formatWhatsAppLink(contact.phone)}?text=${getWhatsAppMessage(contact)}`} className="flex-1 flex items-center justify-center gap-1 bg-green-500 text-white py-2 rounded-lg text-sm"><MessageCircle className="w-4 h-4" />WhatsApp</a>
                                <a href={`https://maps.google.com/?q=${encodeURIComponent((contact.address || '') + ', ' + (contact.town || ''))}`} target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-1 bg-blue-500 text-white py-2 rounded-lg text-sm"><MapPin className="w-4 h-4" />Map</a>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            }) : (
              <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-gray-100"><Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" /><h3 className="text-lg font-semibold text-gray-500">No surveys booked today</h3><p className="text-sm text-gray-400 mt-1">Check Contacts tab to find leads</p></div>
            )}
          </div>
        )}

        {currentView === 'contacts' && !selectedContact && (
          <div className="p-4">
            <div className="mb-4"><h2 className="text-2xl font-bold text-gray-900">All Contacts</h2><p className="text-gray-500">{contacts.length} contacts from HubSpot</p></div>
            <div className="relative mb-4"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><input type="text" placeholder="Search..." className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
            <div className="flex gap-2 overflow-x-auto pb-2 mb-4">{towns.map(town => (<button key={town} onClick={() => setFilterTown(town)} className={`px-4 py-2 rounded-full text-sm whitespace-nowrap font-medium ${filterTown === town ? 'bg-red-500 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>{town}</button>))}</div>
            <div className="space-y-3">
              {filteredContacts.map(contact => (
                <div key={contact.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                  <div className="flex items-start justify-between mb-3"><div><h3 className="font-semibold text-gray-900">{contact.name}</h3><p className="text-sm text-gray-500">{contact.address}</p><p className="text-sm text-gray-400">{contact.town}, {contact.postcode}</p></div><span className={`${getStageColor(contact.status)} text-white px-3 py-1 rounded-full text-xs`}>{contact.status || 'New'}</span></div>
                  <div className="flex gap-2">
                    <a href={`tel:${contact.phone}`} className="flex-1 flex items-center justify-center gap-1 bg-gray-100 text-gray-700 py-2.5 rounded-xl text-sm"><Phone className="w-4 h-4" />Call</a>
                    <a href={`${formatWhatsAppLink(contact.phone)}?text=${getWhatsAppMessage(contact)}`} className="flex-1 flex items-center justify-center gap-1 bg-green-500 text-white py-2.5 rounded-xl text-sm"><MessageCircle className="w-4 h-4" />WhatsApp</a>
                    <a href={`https://maps.google.com/?q=${encodeURIComponent((contact.address || '') + ', ' + (contact.town || ''))}`} target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-1 bg-blue-500 text-white py-2.5 rounded-xl text-sm"><MapPin className="w-4 h-4" />Map</a>
                    <button onClick={() => setSelectedContact(contact)} className="flex items-center justify-center gap-1 bg-red-500 text-white py-2.5 px-4 rounded-xl text-sm"><FileText className="w-4 h-4" />Survey</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {selectedContact && (
          <div className="p-4">
            <button onClick={() => { setSelectedContact(null); resetSurvey(); }} className="flex items-center gap-2 text-red-500 mb-4 font-medium"><ChevronLeft className="w-5 h-5" />Back</button>
            <div className="bg-white rounded-2xl p-5 mb-4 shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-900 mb-1">{selectedContact.name}</h2>
              <p className="text-gray-500">{selectedContact.address}</p>
              <p className="text-gray-400 mb-4">{selectedContact.town}, {selectedContact.postcode}</p>
              <div className="grid grid-cols-3 gap-2">
                <a href={`tel:${selectedContact.phone}`} className="flex items-center justify-center gap-2 bg-gray-100 text-gray-700 py-3 rounded-xl font-medium"><Phone className="w-5 h-5" />Call</a>
                <a href={`${formatWhatsAppLink(selectedContact.phone)}?text=${getWhatsAppMessage(selectedContact)}`} className="flex items-center justify-center gap-2 bg-green-500 text-white py-3 rounded-xl font-medium"><MessageCircle className="w-5 h-5" />WhatsApp</a>
                <a href={`https://maps.google.com/?q=${encodeURIComponent((selectedContact.address || '') + ', ' + (selectedContact.town || ''))}`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 bg-blue-500 text-white py-3 rounded-xl font-medium"><Navigation className="w-5 h-5" />Directions</a>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-4">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-900"><FileText className="w-5 h-5 text-red-500" />VELUX® Survey</h3>
              {windows.map((window, index) => (
                <div key={window.id} className="mb-4 pb-4 border-b border-gray-100">
                  <div className="flex items-center justify-between mb-3"><span className="text-sm font-medium text-red-500">Window {index + 1}</span>{windows.length > 1 && <button onClick={() => removeWindow(window.id)} className="text-red-400 text-xs">Remove</button>}</div>
                  <div className="grid grid-cols-4 gap-2 mb-3">{windowTypes.map(type => (<button key={type.id} onClick={() => updateWindow(window.id, 'type', type.id)} className={`p-2 rounded-lg text-xs font-medium ${window.type === type.id ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-700'}`}>{type.name}</button>))}</div>
                  {window.type && (<div className="mb-3"><label className="block text-xs text-gray-500 mb-2">Size</label><div className="grid grid-cols-3 gap-2">{windowSizes[window.type]?.map(size => (<button key={size.code} onClick={() => updateWindow(window.id, 'size', size.code)} className={`p-2 rounded-lg text-xs ${window.size === size.code ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-700'}`}><div className="font-bold">{size.code}</div><div className="text-[10px] opacity-70">{size.size}</div><div className="text-[10px]">£{size.price}</div></button>))}</div></div>)}
                  <div className="flex items-center gap-4 mb-3"><label className="text-xs text-gray-500">Qty:</label><div className="flex items-center gap-2"><button onClick={() => updateWindow(window.id, 'qty', Math.max(1, window.qty - 1))} className="w-8 h-8 bg-gray-100 rounded-lg font-bold">-</button><span className="w-8 text-center font-bold">{window.qty}</span><button onClick={() => updateWindow(window.id, 'qty', window.qty + 1)} className="w-8 h-8 bg-gray-100 rounded-lg font-bold">+</button></div></div>
                  <div><label className="block text-xs text-gray-500 mb-2">Blind</label><div className="grid grid-cols-2 gap-2">{blindTypes.map(blind => (<button key={blind.id} onClick={() => updateWindow(window.id, 'blind', window.blind === blind.id ? '' : blind.id)} className={`p-2 rounded-lg text-xs flex justify-between ${window.blind === blind.id ? 'bg-red-50 border-2 border-red-500 text-red-700' : 'bg-gray-100 border-2 border-transparent text-gray-700'}`}><span>{blind.name}</span><span>+£{blind.price}</span></button>))}</div></div>
                </div>
              ))}
              <button onClick={addWindow} className="w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 mb-4 flex items-center justify-center gap-2"><Plus className="w-4 h-4" />Add Window</button>
              <div className="mb-4"><label className="block text-sm text-gray-500 mb-2">Extras</label><div className="grid grid-cols-2 gap-2">{extras.map(extra => (<button key={extra.id} onClick={() => setSelectedExtras(prev => prev.includes(extra.id) ? prev.filter(id => id !== extra.id) : [...prev, extra.id])} className={`p-3 rounded-xl text-sm flex justify-between ${selectedExtras.includes(extra.id) ? 'bg-red-50 border-2 border-red-500 text-red-700' : 'bg-gray-100 border-2 border-transparent text-gray-700'}`}><span className="flex items-center gap-2">{selectedExtras.includes(extra.id) && <Check className="w-4 h-4" />}{extra.name}</span><span className="font-semibold">£{extra.price}</span></button>))}</div></div>
              <div className="mb-4"><label className="block text-sm text-gray-500 mb-2">Photos & Video</label><div className="grid grid-cols-2 gap-3"><input type="file" accept="image/*" capture="environment" ref={photoInputRef} onChange={handlePhotoCapture} className="hidden" /><button onClick={() => photoInputRef.current?.click()} className="flex flex-col items-center gap-2 bg-gray-100 p-4 rounded-xl"><Camera className="w-8 h-8 text-amber-500" /><span className="text-sm">Photo</span>{surveyData.photos.length > 0 && <span className="bg-amber-500 text-white text-xs px-2 rounded-full">{surveyData.photos.length}</span>}</button><input type="file" accept="video/*" capture="environment" ref={videoInputRef} onChange={handleVideoCapture} className="hidden" /><button onClick={() => videoInputRef.current?.click()} className="flex flex-col items-center gap-2 bg-gray-100 p-4 rounded-xl"><Video className="w-8 h-8 text-red-500" /><span className="text-sm">Video</span>{surveyData.videos.length > 0 && <span className="bg-red-500 text-white text-xs px-2 rounded-full">{surveyData.videos.length}</span>}</button></div></div>
              <div><label className="block text-sm text-gray-500 mb-2">Notes</label><textarea placeholder="Access issues, roof pitch..." className="w-full bg-gray-100 border border-gray-200 rounded-xl p-3 text-sm min-h-[80px]" value={surveyData.notes} onChange={(e) => setSurveyData(prev => ({ ...prev, notes: e.target.value }))} /></div>
            </div>

            {calculateTotal() > 0 && (
              <div className="bg-red-500 rounded-2xl p-5 mb-4 text-white">
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2"><PoundSterling className="w-5 h-5" />Quote</h3>
                <div className="space-y-2 text-sm">
                  {windows.map(w => { if (!w.type || !w.size) return null; const sizeData = windowSizes[w.type]?.find(s => s.code === w.size); const blindData = blindTypes.find(b => b.id === w.blind); const windowType = windowTypes.find(t => t.id === w.type); return (<div key={w.id}><div className="flex justify-between"><span>{w.qty}x {windowType?.name} {w.size}</span><span>£{(sizeData?.price || 0) * w.qty}</span></div>{blindData && <div className="flex justify-between text-red-100 ml-4"><span>+ {blindData.name}</span><span>£{blindData.price * w.qty}</span></div>}</div>); })}
                  {selectedExtras.map(extId => { const ext = extras.find(e => e.id === extId); return ext && <div key={ext.id} className="flex justify-between text-red-100"><span>{ext.name}</span><span>£{ext.price}</span></div>; })}
                  <div className="border-t border-white/30 pt-2 mt-2 flex justify-between text-xl font-bold"><span>Total</span><span>£{calculateTotal()}</span></div>
                  <div className="flex justify-between text-red-100"><span>50% Deposit</span><span>£{Math.round(calculateTotal() / 2)}</span></div>
                </div>
              </div>
            )}

            {calculateTotal() > 0 && (<button onClick={submitToHubSpot} disabled={syncStatus !== 'idle'} className="w-full bg-zinc-900 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 disabled:opacity-50">{syncStatus !== 'idle' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}Submit to HubSpot</button>)}

            {showHubSpotSync && (
              <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
                  <h3 className="text-lg font-bold text-gray-900 mb-6">Syncing to HubSpot</h3>
                  <div className="space-y-4">
                    {[{ key: 'contact', label: 'Updating Contact', icon: Users },{ key: 'deal', label: 'Creating Deal', icon: FileText },{ key: 'lineItems', label: 'Adding Line Items', icon: PoundSterling },{ key: 'files', label: `Uploading ${surveyData.photos.length + surveyData.videos.length} files`, icon: Upload }].map(step => {
                      const stepOrder = ['syncing', 'contact', 'deal', 'lineItems', 'files', 'complete', 'error'];
                      const currentIndex = stepOrder.indexOf(syncStatus);
                      const stepIndex = stepOrder.indexOf(step.key);
                      const isComplete = currentIndex > stepIndex;
                      const isActive = syncStatus === step.key;
                      return (<div key={step.key} className={`flex items-center gap-3 p-3 rounded-xl ${isComplete ? 'bg-green-50' : isActive ? 'bg-gray-100' : 'bg-gray-50'}`}><div className={`w-8 h-8 rounded-full flex items-center justify-center ${isComplete ? 'bg-green-500 text-white' : isActive ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-200 text-gray-400'}`}>{isComplete ? <Check className="w-4 h-4" /> : <step.icon className="w-4 h-4" />}</div><span className={isComplete ? 'text-green-700' : isActive ? 'text-red-600' : 'text-gray-400'}>{step.label}</span></div>);
                    })}
                  </div>
                  {syncStatus === 'complete' && (<div className="mt-6 text-center"><div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4"><Check className="w-8 h-8 text-white" /></div><h4 className="text-xl font-bold text-gray-900 mb-2">Survey Complete!</h4><p className="text-gray-500 text-sm mb-4">Deal created. Ready to invoice.</p><p className="text-2xl font-bold text-red-500">£{calculateTotal()}</p><button onClick={() => { setShowHubSpotSync(false); setSelectedContact(null); resetSurvey(); setCurrentView('surveys'); }} className="mt-4 bg-red-500 text-white px-6 py-2 rounded-xl">Done</button></div>)}
                  {syncStatus === 'error' && (<div className="mt-6 text-center"><div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4"><X className="w-8 h-8 text-white" /></div><h4 className="text-xl font-bold text-gray-900 mb-2">Error</h4><button onClick={() => { setShowHubSpotSync(false); setSyncStatus('idle'); }} className="mt-4 bg-red-500 text-white px-6 py-2 rounded-xl">Close</button></div>)}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {!selectedContact && (<a href="https://wa.me/442890183690" target="_blank" rel="noopener noreferrer" className="fixed bottom-24 right-4 bg-green-500 text-white p-4 rounded-full shadow-lg z-40 flex items-center gap-2"><MessageCircle className="w-6 h-6" /><span className="font-medium pr-1">WhatsApp</span></a>)}

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-3 shadow-lg z-50">
        <div className="flex justify-around">
          <button onClick={() => { setCurrentView('surveys'); setSelectedContact(null); resetSurvey(); }} className={`flex flex-col items-center gap-1 px-6 py-2 ${currentView === 'surveys' ? 'text-red-500' : 'text-gray-400'}`}><Calendar className="w-6 h-6" /><span className="text-xs font-medium">Surveys</span></button>
          <button onClick={() => { setCurrentView('contacts'); setSelectedContact(null); resetSurvey(); }} className={`flex flex-col items-center gap-1 px-6 py-2 ${currentView === 'contacts' ? 'text-red-500' : 'text-gray-400'}`}><Users className="w-6 h-6" /><span className="text-xs font-medium">Contacts</span></button>
        </div>
      </div>
    </div>
  );
}
