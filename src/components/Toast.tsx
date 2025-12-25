import { createContext, useContext, useCallback, type ReactNode } from 'react';
import Swal from 'sweetalert2';

interface ToastContextType {
    showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
    showConfirm: (options: ConfirmOptions) => Promise<boolean>;
}

interface ConfirmOptions {
    title: string;
    text?: string;
    confirmText?: string;
    cancelText?: string;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within ToastProvider');
    }
    return context;
};

export const ToastProvider = ({ children }: { children: ReactNode }) => {
    
    const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
        const bgColor = {
            success: 'linear-gradient(135deg, #374151 0%, #4b5563 100%)',
            error: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
            info: 'linear-gradient(135deg, #374151 0%, #4b5563 100%)'
        };

        const iconColor = {
            success: '#10b981',
            error: '#ef4444',
            info: '#3b82f6'
        };

        const iconEmoji = {
            success: '✓',
            error: '✕',
            info: 'ℹ'
        };

        Swal.fire({
            html: `
                <div style="display: flex; align-items: center; gap: 12px; direction: rtl; white-space: nowrap; justify-content: center;">
                    <span style="font-size: 15px; font-weight: 500; margin-right: 20px">${message}</span>
                    <div style="
                        width: 28px; 
                        height: 28px; 
                        min-width: 28px;
                        background: ${iconColor[type]}; 
                        border-radius: 50%; 
                        display: flex; 
                        align-items: center; 
                        justify-content: center;
                        font-size: 13px;
                        font-weight: bold;
                        color: white;
                    ">${iconEmoji[type]}</div>
                </div>
            `,
            toast: true,
            position: 'top',
            showConfirmButton: false,
            timer: 2500,
            timerProgressBar: true,
            background: bgColor[type],
            color: '#fff',
            padding: '20px 40px',
            width: 'auto',
            showClass: {
                popup: 'swal2-show'
            },
            hideClass: {
                popup: 'swal2-hide'
            },
            customClass: {
                popup: 'mini-toast',
                timerProgressBar: 'mini-toast-progress'
            }
        });
    }, []);

    const showConfirm = useCallback(async (options: ConfirmOptions): Promise<boolean> => {
        const result = await Swal.fire({
            html: `
                <div style="text-align: center; direction: rtl; padding: 15px 10px;">
                    <div style="font-size: 40px; margin-bottom: 16px;">👋</div>
                    <h3 style="margin: 0 0 10px; font-size: 20px; font-weight: 700; color: #1f2937;">${options.title}</h3>
                    <p style="margin: 0; font-size: 15px; color: #6b7280; line-height: 1.5;">${options.text || ''}</p>
                </div>
            `,
            showCancelButton: true,
            confirmButtonText: options.confirmText || 'אישור',
            cancelButtonText: options.cancelText || 'ביטול',
            reverseButtons: true,
            buttonsStyling: false,
            customClass: {
                popup: 'confirm-popup',
                confirmButton: 'confirm-btn-yes',
                cancelButton: 'confirm-btn-no',
                actions: 'confirm-actions'
            }
        });

        return result.isConfirmed;
    }, []);

    return (
        <ToastContext.Provider value={{ showToast, showConfirm }}>
            {children}
        </ToastContext.Provider>
    );
};
