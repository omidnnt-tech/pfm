import React, { useState, useEffect, useRef } from 'react';
import { User, Room as RoomType, UserRole } from '../types';
import { Button } from './Button';
import { AIAssistant } from './AIAssistant';

interface RoomProps {
  user: User;
  room: RoomType;
  onLeave: () => void;
}

export const Room: React.FC<RoomProps> = ({ user, room, onLeave }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [micActive, setMicActive] = useState(false);
  const [camActive, setCamActive] = useState(false);
  const [screenShareActive, setScreenShareActive] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  
  // PDF State
  const [pdfFile, setPdfFile] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Chat State
  const [messages, setMessages] = useState<{sender: string, text: string, time: string}[]>([]);
  const [chatInput, setChatInput] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      const url = URL.createObjectURL(file);
      setPdfFile(url);
    } else {
      alert("لطفاً فقط فایل PDF انتخاب کنید.");
    }
  };

  const sendMessage = () => {
    if(!chatInput.trim()) return;
    const time = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit'});
    setMessages([...messages, { sender: user.name, text: chatInput, time }]);
    setChatInput('');
  };

  return (
    <div className="flex h-screen w-full bg-slate-950 text-slate-100 overflow-hidden relative">
      
      {/* Sidebar (Participants & Chat) */}
      <div className={`${sidebarOpen ? 'w-80' : 'w-0'} transition-all duration-300 bg-slate-900 border-l border-slate-800 flex flex-col flex-shrink-0 z-20`}>
        {sidebarOpen && (
          <>
            <div className="p-4 border-b border-slate-800 bg-slate-900/50">
              <h2 className="font-bold text-lg text-blue-400 mb-1">{room.name}</h2>
              <p className="text-xs text-slate-500">شناسه: {room.id}</p>
            </div>

            {/* User List */}
            <div className="flex-1 overflow-y-auto p-4 border-b border-slate-800 h-1/3">
              <h3 className="text-xs font-bold text-slate-400 uppercase mb-3 flex items-center justify-between">
                <span>کاربران آنلاین ({room.participants.length})</span>
                <i className="fa-solid fa-users"></i>
              </h3>
              <ul className="space-y-2">
                {room.participants.map(p => (
                  <li key={p.id} className="flex items-center gap-3 p-2 hover:bg-slate-800 rounded-lg transition-colors group">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${p.role === UserRole.TEACHER ? 'bg-amber-600' : 'bg-blue-600'}`}>
                      {p.name[0]}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{p.name} {p.id === user.id && '(شما)'}</p>
                      <p className="text-[10px] text-slate-400">{p.role === UserRole.TEACHER ? 'استاد' : 'دانش‌جو'}</p>
                    </div>
                    {p.role === UserRole.TEACHER && <i className="fa-solid fa-chalkboard-user text-amber-500 text-xs"></i>}
                  </li>
                ))}
              </ul>
            </div>

            {/* Public Chat */}
            <div className="flex-1 flex flex-col bg-slate-900 h-2/3">
              <div className="p-2 bg-slate-800/50 text-xs font-bold text-slate-400 border-y border-slate-800">چت عمومی</div>
              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                 {messages.length === 0 && <p className="text-center text-slate-600 text-xs mt-4">هنوز پیامی ارسال نشده است.</p>}
                 {messages.map((m, i) => (
                   <div key={i} className="flex flex-col">
                     <div className="flex justify-between items-baseline mb-1">
                        <span className="font-bold text-xs text-blue-300">{m.sender}</span>
                        <span className="text-[10px] text-slate-600">{m.time}</span>
                     </div>
                     <p className="text-sm text-slate-200 bg-slate-800 p-2 rounded-lg rounded-tr-none">{m.text}</p>
                   </div>
                 ))}
              </div>
              <div className="p-3 border-t border-slate-800 flex gap-2">
                <input 
                  className="flex-1 bg-slate-800 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="پیام..."
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendMessage()}
                />
                <button onClick={sendMessage} className="text-blue-500 hover:text-blue-400 px-2"><i className="fa-solid fa-paper-plane"></i></button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative bg-slate-950">
        
        {/* Top Bar */}
        <div className="h-14 border-b border-slate-800 flex items-center justify-between px-4 bg-slate-900/80 backdrop-blur-sm">
          <div className="flex items-center gap-3">
             <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-slate-400 hover:text-white transition-colors">
               <i className={`fa-solid ${sidebarOpen ? 'fa-indent' : 'fa-outdent'} text-xl`}></i>
             </button>
             <span className="text-red-500 font-bold text-xs flex items-center gap-2 px-2 py-1 bg-red-500/10 rounded border border-red-500/20 animate-pulse">
               <i className="fa-solid fa-circle text-[8px]"></i> در حال ضبط
             </span>
          </div>
          <Button variant="danger" onClick={onLeave} className="!py-1 !text-sm">
            خروج از کلاس
            <i className="fa-solid fa-right-from-bracket mr-2"></i>
          </Button>
        </div>

        {/* Stage / Presentation Area */}
        <div className="flex-1 p-4 flex items-center justify-center overflow-hidden relative">
          {pdfFile ? (
            <div className="w-full h-full bg-slate-800 rounded-xl overflow-hidden shadow-2xl relative border border-slate-700">
               {/* Using object tag for native PDF rendering - very reliable without libraries */}
               <object data={pdfFile} type="application/pdf" className="w-full h-full">
                  <div className="flex flex-col items-center justify-center h-full text-slate-400">
                     <p>مرورگر شما از نمایش PDF پشتیبانی نمی‌کند.</p>
                     <a href={pdfFile} target="_blank" rel="noreferrer" className="text-blue-400 underline mt-2">دانلود فایل</a>
                  </div>
               </object>
               {user.role === UserRole.TEACHER && (
                  <button 
                    onClick={() => setPdfFile(null)}
                    className="absolute top-4 right-4 bg-red-600 text-white p-2 rounded shadow hover:bg-red-700 z-10"
                    title="بستن ارائه"
                  >
                    <i className="fa-solid fa-times"></i>
                  </button>
               )}
            </div>
          ) : (
            <div className="text-center p-10 border-2 border-dashed border-slate-700 rounded-3xl bg-slate-900/50 max-w-2xl w-full">
               <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
                 <i className="fa-solid fa-presentation-screen text-4xl text-slate-500"></i>
               </div>
               <h3 className="text-2xl font-bold text-slate-200 mb-2">تخته هوشمند PFM</h3>
               
               {user.role === UserRole.TEACHER ? (
                 <div className="mt-8">
                   <p className="text-slate-400 mb-6">برای شروع تدریس، یک فایل PDF بارگذاری کنید</p>
                   <input 
                      type="file" 
                      accept="application/pdf" 
                      className="hidden" 
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                   />
                   <Button onClick={() => fileInputRef.current?.click()} className="mx-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 border-0">
                     <i className="fa-solid fa-upload ml-2"></i>
                     بارگذاری ارائه (PDF)
                   </Button>
                 </div>
               ) : (
                 <p className="text-slate-400 mt-4">منتظر بمانید تا استاد ارائه را شروع کند...</p>
               )}
            </div>
          )}
        </div>

        {/* Bottom Control Bar */}
        <div className="h-20 bg-slate-900 border-t border-slate-800 flex items-center justify-center gap-4 relative z-30">
           <button 
             onClick={() => setMicActive(!micActive)}
             className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${micActive ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.5)]' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
           >
             <i className={`fa-solid ${micActive ? 'fa-microphone' : 'fa-microphone-slash'} text-lg`}></i>
           </button>
           
           <button 
             onClick={() => setCamActive(!camActive)}
             className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${camActive ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.5)]' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
           >
             <i className={`fa-solid ${camActive ? 'fa-video' : 'fa-video-slash'} text-lg`}></i>
           </button>

           {user.role === UserRole.TEACHER && (
             <button 
               onClick={() => setScreenShareActive(!screenShareActive)}
               className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${screenShareActive ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
               title="اشتراک گذاری صفحه"
             >
               <i className="fa-solid fa-desktop text-lg"></i>
             </button>
           )}

           <div className="w-px h-8 bg-slate-700 mx-2"></div>

           <button 
             onClick={() => setHandRaised(!handRaised)}
             className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${handRaised ? 'bg-amber-500 text-white animate-bounce' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
             title="اجازه گرفتن"
           >
             <i className="fa-solid fa-hand text-lg"></i>
           </button>
        </div>

      </div>

      {/* AI Assistant Overlay */}
      <AIAssistant />
    </div>
  );
};