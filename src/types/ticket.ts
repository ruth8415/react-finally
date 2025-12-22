import { type User } from './user';

export interface Comment {
    id: number; 
    text: string;
    user: User;
    createdAt: string;
}

export interface Ticket {
    id: number;
    subject: string;
    description: string;
    status: 'open' | 'in-progress' | 'closed'; 
    priority: 'low' | 'medium' | 'high';
    customer: User;
    agent?: User;
    comments: Comment[];
    createdAt: string;
}
