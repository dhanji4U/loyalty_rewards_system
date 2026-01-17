declare module "cryptlib" {
    export function encrypt(plainText: string, key: string, iv: string): string;
    export function decrypt(
        encryptedText: string,
        key: string,
        iv: string,
    ): string;
    export function getHashSha256(input: string, length: number): string;
}