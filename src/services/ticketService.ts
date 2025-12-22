import api from './api';

// פתיחת פנייה חדשה - משתמשים ב-subject כפי שהשרת דורש
export const createTicket = async (ticketData: { subject: string, description: string, priority: string }) => {
    const response = await api.post('/tickets', ticketData);
    return response.data;
};

// קבלת כל הפניות
export const getTickets = async () => {
    const response = await api.get('/tickets');
    return response.data;
};

// קבלת פנייה ספציפית לפי ID
export const getTicketById = async (id: string) => {
    const response = await api.get(`/tickets/${id}`);
    return response.data;
};

export const updateTicket = async (id: string | number, updateData: any) => {
    try {
        // ודאי שה-URL תואם למה שמופיע ב-Swagger של המורה
        // אם PATCH לא עובד, נסי לשנות ל-PUT
        const response = await api.patch(`/tickets/${id}`, updateData); 
        return response.data;
    } catch (error) {
        console.error("Update failed:", error);
        throw error;
    }
};

// ticketService.ts
export const addComment = async (ticketId: string, commentBody: string) => {
    try {
        // שינוי המפתח מ-text ל-content כדי להתאים לדרישות השרת
        const response = await api.post(`/tickets/${ticketId}/comments`, { 
            content: commentBody 
        });
        return response.data;
    } catch (error) {
        console.error("Comment Error:", error);
        throw error;
    }
};
// import api from './api';

// // קבלת כל הסטטוסים הקיימים בשרת
// export const getStatuses = async () => {
//     const response = await api.get('/statuses');
//     return response.data;
// };

// // הוספת סטטוס חדש (Admin Only)
// export const createStatus = async (name: string) => {
//     const response = await api.post('/statuses', { name });
//     return response.data;
// };

// // הוספת דחיפות חדשה (Admin Only)
// export const createPriority = async (name: string) => {
//     const response = await api.post('/priorities', { name });
//     return response.data;
// };

// // עדכון טיקט - חשוב לשלוח status_id ולא רק שם
// export const updateTicket = async (id: string | number, updateData: { status_id?: number, assigned_to?: number }) => {
//     const response = await api.patch(`/tickets/${id}`, updateData);
//     return response.data;
// };