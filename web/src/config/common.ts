import ExcelJS from 'exceljs';
import moment from 'moment-timezone';
import Swal from "sweetalert2";

//  Removes all session storage data related to the admin.
export function removeSessionStorageData(): void {
    const keys = [
        "AdminTimezone",
        "AdminLogin",
        "AdminToken",
        "AdminID",
        "AdminName",
        "AdminEmail",
        "AdminImage",
        "AdminData",
    ];

    keys.forEach((key) => sessionStorage.removeItem(key));
}

// Sets admin session storage data
export function setSessionStorageData(data: { token: string; name: string; email: string; role: string; id: string; profile_image?: string; password?: string }): void {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    sessionStorage.setItem("AdminTimezone", timeZone);
    sessionStorage.setItem("AdminLogin", "true");
    sessionStorage.setItem("AdminToken", data.token);
    sessionStorage.setItem("AdminName", data.name);
    sessionStorage.setItem("AdminEmail", data.email);
    sessionStorage.setItem("AdminRole", data.role);
    sessionStorage.setItem("AdminID", data.id);

    if (data.profile_image) {
        sessionStorage.setItem("AdminImage", data.profile_image);
    }

    const { password, ...dataWithoutPassword } = data;

    sessionStorage.setItem("AdminData", JSON.stringify(dataWithoutPassword));
}

// Displays an error alert.
export function ErrorAlert(message?: string, fallbackMessage?: string): void {
    Swal.fire({
        position: "top-end",
        icon: "error",
        title: message || fallbackMessage || "An error occurred",
        toast: true,
        showConfirmButton: false,
        timer: 1500,
    });
}

// Displays a success alert.
export function SuccessAlert(message?: string, fallbackMessage?: string): void {
    Swal.fire({
        position: "top-end",
        icon: "success",
        title: message || fallbackMessage || "Success!",
        toast: true,
        showConfirmButton: false,
        timer: 1500,
    });
}


// Displays a simple alert.
export function SimpleAlert(message?: string, fallbackMessage?: string): void {
    Swal.fire({
        position: "top-end",
        icon: "warning",
        title: message || fallbackMessage || "Alert!",
        toast: true,
        showConfirmButton: false,
        timer: 1500,
    });
}

/**
 * Shows a confirmation alert before changing status.
 * @returns A Promise that resolves to true if confirmed, false otherwise.
 */
export function confirmChangeStatus(): Promise<boolean> {
    return Swal.fire({
        title: 'Are you sure you want to delete?',
        text: "You won't be able to revert this!",
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#02C9D6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!',
    }).then((result) => result.isConfirmed);
}

/**
 * Converts a date to a specific timezone and format.
 * @param ConvertDate - The date to convert.
 * @param Format - The desired format.
 * @returns The formatted date string.
 */
export function dateTimeConvert(ConvertDate: string | Date, Format: string): string {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return moment(ConvertDate).tz(timeZone).format(Format);
}

/**
 * Uploads and processes an Excel file.
 * @param file - The Excel file to upload.
 * @returns A promise that resolves to an array of row values.
 */
export function excelUpload(file: File): Promise<any[]> {
    const workbook = new ExcelJS.Workbook();
    const reader = new FileReader();

    return new Promise((resolve, reject) => {
        reader.onload = async (event) => {
            if (!event.target?.result) {
                return reject(new Error('File read error'));
            }

            const arrayBuffer = event.target.result as ArrayBuffer;
            const data = new Uint8Array(arrayBuffer);

            try {
                await workbook.xlsx.load(data);

                // Assuming the first sheet is the one you want to read
                const sheet = workbook.getWorksheet(1);
                if (!sheet) {
                    return reject(new Error('Sheet not found in Excel file'));
                }

                const dataArray: any[] = [];

                // Iterate through rows and collect data
                sheet.eachRow((row, rowNumber) => {
                    if (rowNumber !== 1) {
                        dataArray.push(row.values);
                    }
                });

                resolve(dataArray);
            } catch (error) {
                const err = error as Error;
                reject(new Error(`Error reading Excel file: ${err.message}`));
            }
        };

        reader.onerror = () => reject(new Error('Error reading file'));

        reader.readAsArrayBuffer(file);
    });
}

export function uploadImageS3(params) {
    return new Promise((resolve, reject) => {

        if (params.file != undefined) {

            const s3 = new AWS.S3({
                accessKeyId: process.env.REACT_APP_S3_ACCESS_KEY,
                secretAccessKey: process.env.REACT_APP_S3_SECRET_KEY,
                region: process.env.REACT_APP_S3_REGION,
            });

            const file = params.file;
            const fileExtension = file.name.split('.').pop(); // Extracts the file extension
            const newfile = `${new Date().getTime()}.${fileExtension}`; // Adds the extension to the new file name



            const uploadParams = {
                Bucket: process.env.REACT_APP_S3_NAME,
                Key: `${params.dirName}/${newfile}`,
                Body: file,
                ACL: 'public-read', // or your preferred ACL
                ContentType: file.type,
            };

            s3.upload(uploadParams, (err, data) => {
                if (err) {
                    console.error('Error uploading file: ', err);
                    resolve(null); // Reject the promise with the error
                } else {
                    console.log('Successfully uploaded file: ', data.Location);
                    resolve(newfile); // Resolve the promise with the new file name
                }
            });

        } else {
            resolve('default.png');
        }
    });
}