export const env = (key: string, fallback = ""): string => {
    return import.meta.env[`VITE_${key}`] ?? fallback;
};
