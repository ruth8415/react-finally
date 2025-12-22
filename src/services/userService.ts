import api from './api';
import { type User } from '../types/user';

// שליפת כל המשתמשים שהם Agents
export const getAgents = async (): Promise<User[]> => {
    try {
        const response = await api.get('/users');
        // סינון המשתמשים כך שיוצגו רק אלו שתפקידם agent
        const allUsers: User[] = response.data;
        return allUsers.filter(u => u.role === 'agent');
    } catch (error) {
        console.error("Error fetching agents", error);
        throw error;
    }
};