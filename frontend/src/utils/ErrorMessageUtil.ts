export interface getErrorMessageProps {
    error: string;
};

export default function getErrorMessage({ error }: getErrorMessageProps): string {
    if (typeof error === 'object' && error !== null && 'data' in error) {
        const data = (error as { data?: { message?: string | string[] } }).data;
        if (typeof data?.message === 'string') {
            return data.message;
        }
        if (Array.isArray(data?.message)) {
            return data.message.join(', ');
        }
    }
    return 'Unable to update your cart. Please try again.';
}