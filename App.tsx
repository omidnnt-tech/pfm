import React, { useState, useEffect } from 'react';
import { User, UserRole, Room as RoomType } from './types';
import { TEACHERS_DB } from './data/teachers';
import { Room } from './components/Room';
import { Button } from './components/Button';
import { Input } from './components/Input';

// Main App Component acting as Router and State Manager
export default function App() {
  // Views: 'auth', 'dashboard', 'room'
  const [view, setView] = useState<'auth' | 'dashboard' | 'room'>('auth');
  
  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Room State
  const [currentRoom, setCurrentRoom] = useState<RoomType | null>(null);

  // --- Auth Handlers ---
  
  // Simulated Backend Logic for Login/Signup
  const handleTeacherLogin = (code: string) => {
    const teacher = TEACHERS_DB.find(t => t.code === code);
    if (teacher) {
      setCurrentUser({
        id: `T-${code}`,
        name: teacher.name,
        role: UserRole.TEACHER
      });
      setView('dashboard');
    } else {
      alert("کد معلم نامعتبر است. لطفاً فایل teachers.json را بررسی کنید.");
    }
  };

  const handleStudentLogin = (username: string, pass: string) => {
    // Simple mock check against localStorage or just allow demo access
    const storedUsers = JSON.parse(localStorage.getItem('pfm_students') || '[]');
    const user = storedUsers.find((u: any) => u.username === username && u.password === pass);
    
    if (user) {
      setCurrentUser({
        id: `S-${Date.now()}`,
        name: user.name,
        username: user.username,
        role: UserRole.STUDENT
      });
      setView('dashboard');
    } else {
      alert("نام کاربری یا رمز عبور اشتباه است.");
    }
  };

  const handleStudentSignup = (name: string, username: string, pass: string) => {
    const storedUsers = JSON.parse(localStorage.getItem('pfm_students') || '[]');
    if (storedUsers.find((u: any) => u.username === username)) {
      alert("این نام کاربری قبلاً گرفته شده است.");
      return false;
    }
    
    storedUsers.push({ name, username, password: pass });
    localStorage.setItem('pfm_students', JSON.stringify(storedUsers));
    
    // Auto login
    setCurrentUser({
      id: `S-${Date.now()}`,
      name: name,
      username: username,
      role: UserRole.STUDENT
    });
    setView('dashboard');
    return true;
  };

  // --- Room Handlers ---

  const createRoom = (roomName: string) => {
    if (!currentUser) return;
    
    const newRoom: RoomType = {
      id: Math.random().toString(36).substring(2, 9).toUpperCase(),
      name: roomName,
      hostId: currentUser.id,
      createdAt: Date.now(),
      participants: [currentUser]
    };

    // Save active room to local storage simulation
    const activeRooms = JSON.parse(localStorage.getItem('pfm_rooms') || '[]');
    activeRooms.push(newRoom);
    localStorage.setItem('pfm_rooms', JSON.stringify(activeRooms));

    setCurrentRoom(newRoom);
    setView('room');
  };

  const joinRoom = (roomId: string) => {
    if (!currentUser) return;
    
    const activeRooms = JSON.parse(localStorage.getItem('pfm_rooms') || '[]');
    const targetRoomIndex = activeRooms.findIndex((r: RoomType) => r.id === roomId);

    if (targetRoomIndex !== -1) {
      const targetRoom = activeRooms[targetRoomIndex];
      // Add user to room if not already there
      if (!targetRoom.participants.find((p: User) => p.id === currentUser.id)) {
         targetRoom.participants.push(currentUser);
         activeRooms[targetRoomIndex] = targetRoom;
         localStorage.setItem('pfm_rooms', JSON.stringify(activeRooms));
      }
      setCurrentRoom(targetRoom);
      setView('room');
    } else {
      alert("اتاقی با این شناسه یافت نشد.");
    }
  };

  const leaveRoom = () => {
    if (currentRoom && currentUser) {
       // Remove user from room in storage
       const activeRooms = JSON.parse(localStorage.getItem('pfm_rooms') || '[]');
       const rIdx = activeRooms.findIndex((r: RoomType) => r.id === currentRoom.id);
       if (rIdx !== -1) {
         activeRooms[rIdx].participants = activeRooms[rIdx].participants.filter((p: User) => p.id !== currentUser.id);
         // Clean up empty rooms? Maybe not for now to keep it persistent for others
         localStorage.setItem('pfm_rooms', JSON.stringify(activeRooms));
       }
    }
    setCurrentRoom(null);
    setView('dashboard');
  };

  // --- Render Logic ---

  if (view === 'room' && currentUser && currentRoom) {
    return <Room user={currentUser} room={currentRoom} onLeave={leaveRoom} />;
  }

  return (
    <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center flex items-center justify-center p-4 relative">
      <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm"></div>
      
      {view === 'auth' ? (
        <AuthScreen 
          onTeacherLogin={handleTeacherLogin}
          onStudentLogin={handleStudentLogin}
          onStudentSignup={handleStudentSignup}
        />
      ) : (
        <Dashboard 
          user={currentUser!} 
          onCreateRoom={createRoom}
          onJoinRoom={joinRoom}
          onLogout={() => { setCurrentUser(null); setView('auth'); }}
        />
      )}
    </div>
  );
}

// --- Sub-components for Auth & Dashboard (Internal to keep file count low per instructions, but clean) ---

const AuthScreen = ({ 
  onTeacherLogin, 
  onStudentLogin, 
  onStudentSignup 
}: { 
  onTeacherLogin: (c: string) => void,
  onStudentLogin: (u: string, p: string) => void,
  onStudentSignup: (n: string, u: string, p: string) => any
}) => {
  const [activeTab, setActiveTab] = useState<'teacher' | 'student'>('student'); // Default to student
  const [isLoginMode, setIsLoginMode] = useState(true); // For students: Login vs Signup

  // Teacher Form State
  const [teacherCode, setTeacherCode] = useState('');

  // Student Form State
  const [sName, setSName] = useState('');
  const [sUser, setSUser] = useState('');
  const [sPass, setSPass] = useState('');

  return (
    <div className="w-full max-w-md bg-slate-900/90 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden relative z-10 animate-fade-in-up">
      {/* Header */}
      <div className="p-8 text-center bg-gradient-to-b from-slate-800 to-slate-900 border-b border-slate-800">
        <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 mb-2 font-sans">PFM</h1>
        <p className="text-slate-400 text-sm">پلتفرم آموزش آنلاین و تعاملی</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-700">
        <button 
          onClick={() => setActiveTab('teacher')}
          className={`flex-1 py-4 text-sm font-bold transition-colors ${activeTab === 'teacher' ? 'bg-slate-800 text-blue-400 border-b-2 border-blue-500' : 'text-slate-500 hover:text-slate-300'}`}
        >
          <i className="fa-solid fa-chalkboard-user ml-2"></i>
          ورود معلمان
        </button>
        <button 
          onClick={() => setActiveTab('student')}
          className={`flex-1 py-4 text-sm font-bold transition-colors ${activeTab === 'student' ? 'bg-slate-800 text-blue-400 border-b-2 border-blue-500' : 'text-slate-500 hover:text-slate-300'}`}
        >
          <i className="fa-solid fa-user-graduate ml-2"></i>
          پنل دانش‌آموز
        </button>
      </div>

      <div className="p-8">
        {activeTab === 'teacher' ? (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 text-amber-200 text-xs flex items-start">
              <i className="fa-solid fa-info-circle ml-2 mt-1"></i>
              <span>کد دسترسی ۷ رقمی خود را وارد کنید. (تعریف شده در فایل teachers.json)</span>
            </div>
            <Input 
              label="کد امنیتی معلم"
              placeholder="مثلاً: 1234567"
              value={teacherCode}
              onChange={(e) => setTeacherCode(e.target.value)}
              type="password"
              className="tracking-widest text-center text-lg"
              maxLength={7}
            />
            <Button onClick={() => onTeacherLogin(teacherCode)} className="w-full h-12 text-lg">
              ورود به سیستم
            </Button>
          </div>
        ) : (
          <div className="space-y-4 animate-fade-in">
            {/* Toggle Login/Signup */}
            <div className="flex bg-slate-800 p-1 rounded-lg mb-6">
              <button 
                onClick={() => setIsLoginMode(true)}
                className={`flex-1 py-1 rounded text-sm transition-all ${isLoginMode ? 'bg-blue-600 text-white shadow' : 'text-slate-400'}`}
              >ورود</button>
              <button 
                onClick={() => setIsLoginMode(false)}
                className={`flex-1 py-1 rounded text-sm transition-all ${!isLoginMode ? 'bg-blue-600 text-white shadow' : 'text-slate-400'}`}
              >ثبت نام</button>
            </div>

            {!isLoginMode && (
              <Input 
                label="نام و نام خانوادگی"
                placeholder="نام کامل خود را وارد کنید"
                value={sName}
                onChange={(e) => setSName(e.target.value)}
              />
            )}
            <Input 
              label="نام کاربری"
              placeholder="Username"
              dir="ltr"
              value={sUser}
              onChange={(e) => setSUser(e.target.value)}
            />
            <Input 
              label="رمز عبور"
              type="password"
              placeholder="******"
              dir="ltr"
              value={sPass}
              onChange={(e) => setSPass(e.target.value)}
            />
            
            <Button 
              onClick={() => isLoginMode ? onStudentLogin(sUser, sPass) : onStudentSignup(sName, sUser, sPass)} 
              className="w-full mt-4 h-12"
            >
              {isLoginMode ? 'ورود به حساب' : 'ایجاد حساب کاربری'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

const Dashboard = ({ 
  user, 
  onCreateRoom, 
  onJoinRoom, 
  onLogout 
}: { 
  user: User, 
  onCreateRoom: (n: string) => void, 
  onJoinRoom: (id: string) => void,
  onLogout: () => void 
}) => {
  const [roomName, setRoomName] = useState('');
  const [roomIdToJoin, setRoomIdToJoin] = useState('');

  return (
    <div className="w-full max-w-4xl z-10 animate-fade-in">
       {/* Navbar */}
       <div className="bg-slate-900/90 backdrop-blur border border-slate-700 rounded-2xl p-4 flex justify-between items-center mb-8 shadow-xl">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold text-white shadow-lg ${user.role === UserRole.TEACHER ? 'bg-gradient-to-br from-amber-500 to-orange-600' : 'bg-gradient-to-br from-blue-500 to-purple-600'}`}>
              {user.name[0]}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{user.name}</h2>
              <span className={`text-xs px-2 py-0.5 rounded border ${user.role === UserRole.TEACHER ? 'border-amber-500 text-amber-500 bg-amber-500/10' : 'border-blue-500 text-blue-500 bg-blue-500/10'}`}>
                {user.role === UserRole.TEACHER ? 'معلم' : 'دانش‌جو'}
              </span>
            </div>
          </div>
          <Button variant="secondary" onClick={onLogout}>
            <i className="fa-solid fa-power-off ml-2"></i> خروج
          </Button>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Create Room Card */}
          <div className="bg-slate-800/80 backdrop-blur border border-slate-700 rounded-2xl p-6 hover:border-blue-500/50 transition-colors shadow-lg group">
             <div className="w-14 h-14 bg-blue-600/20 rounded-xl flex items-center justify-center text-blue-400 mb-4 group-hover:scale-110 transition-transform">
                <i className="fa-solid fa-plus text-2xl"></i>
             </div>
             <h3 className="text-xl font-bold mb-2 text-white">ساخت کلاس جدید</h3>
             <p className="text-slate-400 text-sm mb-6">یک لابی جدید بسازید و شناسه آن را به اشتراک بگذارید.</p>
             
             <div className="space-y-3">
               <Input 
                 placeholder="نام کلاس (مثلاً: ریاضی ۱)"
                 value={roomName}
                 onChange={(e) => setRoomName(e.target.value)}
                 className="bg-slate-900"
               />
               <Button onClick={() => roomName && onCreateRoom(roomName)} disabled={!roomName} className="w-full">
                 ایجاد کلاس
               </Button>
             </div>
          </div>

          {/* Join Room Card */}
          <div className="bg-slate-800/80 backdrop-blur border border-slate-700 rounded-2xl p-6 hover:border-purple-500/50 transition-colors shadow-lg group">
             <div className="w-14 h-14 bg-purple-600/20 rounded-xl flex items-center justify-center text-purple-400 mb-4 group-hover:scale-110 transition-transform">
                <i className="fa-solid fa-door-open text-2xl"></i>
             </div>
             <h3 className="text-xl font-bold mb-2 text-white">ورود به کلاس</h3>
             <p className="text-slate-400 text-sm mb-6">شناسه کلاس را وارد کنید تا وارد جلسه شوید.</p>
             
             <div className="space-y-3">
               <Input 
                 placeholder="شناسه کلاس (مثلاً: X7K9P2)"
                 dir="ltr"
                 className="text-center tracking-widest bg-slate-900"
                 value={roomIdToJoin}
                 onChange={(e) => setRoomIdToJoin(e.target.value)}
               />
               <Button onClick={() => roomIdToJoin && onJoinRoom(roomIdToJoin)} disabled={!roomIdToJoin} variant="secondary" className="w-full border-slate-600 hover:bg-slate-700">
                 پیوستن
               </Button>
             </div>
          </div>
       </div>

       {/* Features Badge */}
       <div className="mt-12 flex justify-center gap-6 text-slate-500 text-sm">
         <span className="flex items-center gap-2"><i className="fa-solid fa-shield-halved"></i> امنیت بالا</span>
         <span className="flex items-center gap-2"><i className="fa-solid fa-bolt"></i> سرعت بی‌نهایت</span>
         <span className="flex items-center gap-2"><i className="fa-solid fa-wand-magic-sparkles"></i> هوش مصنوعی</span>
       </div>
    </div>
  );
};