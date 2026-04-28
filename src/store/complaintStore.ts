import { create } from 'zustand';
import { supabase } from '../lib/supabase';

export type ComplaintStatus = 'received' | 'in_progress' | 'resolved';

export interface LocationData {
  areaName: string;
  lat?: number;
  lng?: number;
  hideExact: boolean; // hide exact coords for safety
  verified: boolean;  // true if GPS was used
}

export interface Update {
  id: string;
  complaint_id: string;
  message: string;
  proof_url?: string;
  created_at: string;
}

export interface Complaint {
  id: string;
  text: string;
  summary: string;
  is_anonymous: boolean;
  is_sensitive: boolean;
  status: ComplaintStatus;
  verification_count: number;
  upvotes: string[];
  downvotes: string[];
  location?: LocationData;
  created_at: string;
  updates: Update[];
}

interface ComplaintStore {
  complaints: Complaint[];
  addComplaint: (complaint: Omit<Complaint, 'id' | 'status' | 'verification_count' | 'upvotes' | 'downvotes' | 'created_at' | 'updates'>) => Promise<string>;
  voteComplaint: (id: string, userId: string, type: 'up' | 'down') => Promise<void>;
  updateStatus: (id: string, status: ComplaintStatus, message: string, proof_url?: string) => Promise<void>;
  fetchComplaints: () => Promise<void>;
}

const generateId = () => Math.random().toString(36).substr(2, 9);

export const useComplaintStore = create<ComplaintStore>((set, get) => ({
  complaints: [],

  addComplaint: async (complaintData) => {
    const newComplaint: Complaint = {
      ...complaintData,
      id: generateId(),
      status: 'received',
      verification_count: 0,
      upvotes: [],
      downvotes: [],
      created_at: new Date().toISOString(),
      updates: [
        {
          id: generateId(),
          complaint_id: '',
          message: 'Complaint Received ✅',
          created_at: new Date().toISOString()
        }
      ]
    };
    newComplaint.updates[0].complaint_id = newComplaint.id;

    set((state) => ({ complaints: [newComplaint, ...state.complaints] }));
    return newComplaint.id;
  },

  voteComplaint: async (id: string, userId: string, type: 'up' | 'down') => {
    set((state) => ({
      complaints: state.complaints.map(c => {
        if (c.id !== id) return c;
        let newUpvotes = c.upvotes.filter(u => u !== userId);
        let newDownvotes = c.downvotes.filter(u => u !== userId);
        
        if (type === 'up' && !c.upvotes.includes(userId)) {
          newUpvotes.push(userId);
        } else if (type === 'down' && !c.downvotes.includes(userId)) {
          newDownvotes.push(userId);
        }
        
        return {
          ...c,
          upvotes: newUpvotes,
          downvotes: newDownvotes,
          verification_count: newUpvotes.length - newDownvotes.length
        };
      })
    }));
  },

  updateStatus: async (id: string, status: ComplaintStatus, message: string, proof_url?: string) => {
    const newUpdate: Update = {
      id: generateId(),
      complaint_id: id,
      message,
      proof_url,
      created_at: new Date().toISOString()
    };

    set((state) => ({
      complaints: state.complaints.map(c =>
        c.id === id ? { ...c, status, updates: [...c.updates, newUpdate] } : c
      )
    }));
  },

  fetchComplaints: async () => {
    // Mock — no-op
  }
}));
