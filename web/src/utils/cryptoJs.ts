import CryptoJS from 'crypto-js';
import GLOBALS from '../config/contants';

const key = CryptoJS.enc.Utf8.parse(GLOBALS.KEY);
const iv = CryptoJS.enc.Utf8.parse(GLOBALS.IV);

// Encryption Function
export const encryptData = (data: any, isStringify: boolean): string => {

    // console.log("Encryption Request", data)

    const payload = isStringify ? JSON.stringify(data) : data;
    const encrypted = CryptoJS.AES.encrypt(payload, key, { iv }).toString();
    
    return encrypted;
};

// Decryption Function
export const decryptData = (cipherText: string): string => {
    const decrypted = CryptoJS.AES.decrypt(cipherText, key, { iv });

    return decrypted.toString(CryptoJS.enc.Utf8);
};