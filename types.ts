export enum UserRole {
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  username?: string; // For students
}

export interface Room {
  id: string;
  name: string;
  hostId: string;
  participants: User[];
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  senderName: string;
  senderRole: UserRole;
  content: string;
  timestamp: number;
  isAi?: boolean;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
}

// Mock structure for teachers.json
export interface TeacherRecord {
  code: string;
  name: string;
}