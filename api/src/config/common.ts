import moment from 'moment';
import nodemailer from 'nodemailer';
import axios from 'axios';
import { logger } from '@utils/logger.js';
import { GLOBALS } from '@config/constants.js';
import twilio from 'twilio';


const accountSid: string = GLOBALS.ACCOUNT_SID;
const authToken: string = GLOBALS.AUTH_TOKEN;
const fromNumber: string = GLOBALS.FROM_NUMBER;

const client = twilio(accountSid, authToken);


// export async function settingDetails() {
//     return handleDatabaseOperation(async () => {
//         const result = await setting.find().exec();
//         if (result.length > 0) {
//             const settings: Record<string, any> = {};
//             result.forEach((item) => {
//                 settings[item.title] = item.value;
//             });
//             return settings;
//         }
//         logger.error("Setting Error: No settings found");
//         return null;
//     }, "Setting Error");
// }


/*
** Common function to get otp
*/
export async function getOTPCode(length: number, type: string): Promise<number> {
    const min = Math.pow(10, length - 1);
    const max = Math.pow(10, length) - 1;

    const code = Math.floor(min + Math.random() * (max - min + 1));

    switch (type) {
        case 'signup':
            return 1234; // Predefined code for signup
        case 'resend':
            return 1111; // Predefined code for resend
        case 'forgot':
            return 2222; // Predefined code for forgot
        default:
            return code;
    }
}

/*
** Common function to send sms
*/
export async function sendSMS(phone: string, message: string, otp_code: number): Promise<boolean> {
    try {
        const apiKey = 'ae4cb7e8-4793-11f0-a562-0200cd936042';  // Replace with your actual API key
        const senderId = 'TXTLCL';
        // Your DLT-approved sender ID
        console.log(phone, 'phone');

        if (phone && phone.trim() !== '') {
            const url = `https://2factor.in/API/V1/${apiKey}/ADDON_SERVICES/SEND/PSMS`;

            const response = await axios.get(url, {
                params: {
                    to: senderId,
                    To: phone,     // Must include 91 prefix, like 919999999999
                    Msg: message,
                },
            });

            console.log('SMS Response:', response.data);
            return true;
        } else {
            console.error('Phone number is missing or invalid.');
            return false;
        }
    } catch (error: any) {
        console.error('Error sending SMS:', error.response?.data || error.message);
        return false;
    }
}


export async function sendEmail(sub: string, toEmail: string | undefined, message: string): Promise<boolean> {
    try {
        const transporter = nodemailer.createTransport({
            host: 'smtp.gmail.com',
            port: 587,
            secure: false,
            auth: {
                user: GLOBALS.EMAIL_ID,
                pass: GLOBALS.EMAIL_PASSWORD,
            },
        });

        const mailOptions: any = {
            from: `${GLOBALS.EMAIL_ID} ${GLOBALS.APP_NAME}`,
            to: toEmail,
            subject: sub,
            html: message,
            priority: "high", // Marks the email as high priority
            headers: {
                "X-Priority": "1", // Sets highest priority (1 = highest, 5 = lowest)
                "X-MSMail-Priority": "High", // For Outlook & Microsoft email clients
                "Importance": "high" // Additional priority indicator
            }
        };

        const result = await transporter.sendMail(mailOptions);

        return result !== null;
    } catch (error) {
        logger.error(error);
        return false;
    }
}

function getAttachmentPath(jobTitle: string): string | null {

    // Define __dirname correctly for ESM
    // const __dirname = path.dirname(fileURLToPath(import.meta.url));
    // const baseDir = path.join(__dirname, "../assets/cv/");
    const baseUrl = GLOBALS.ADMIN_BASE_URL + "assets/data/cv/";

    const files: any = {
        mern_stack: "Dhanji_Bhagat_MERN_Stack.pdf",
        nodejs: "Dhanji_Bhagat_NodeJS.pdf",
        php: "Dhanji_Bhagat_PHP.pdf",
        reactjs: "Dhanji_Bhagat_React.pdf",
        full_stack: "Dhanji_Bhagat_MERN_Stack.pdf",
        backend: "Dhanji_Bhagat_NodeJS.pdf",
        frontend: "Dhanji_Bhagat_React.pdf",
    };

    for (const key in files) {
        // if (jobTitle.toLowerCase().includes(key.toLowerCase())) {
        //     return path.join(baseDir, files[key]);
        // }
        if (jobTitle.toLowerCase().includes(key.toLowerCase())) {
            return `${baseUrl}${files[key]}`;
        }
    }

    return null;
}


/*
** Function for send email
*/
export async function sendJobEmail(sub: string, job: any, user: any, message: string): Promise<boolean> {
    try {
        const transporter = nodemailer.createTransport({
            host: 'smtp.gmail.com',
            port: 587,
            secure: false,
            auth: {
                user: GLOBALS.EMAIL_ID,
                pass: GLOBALS.EMAIL_PASSWORD,
            },
        });

        const attachmentPath = getAttachmentPath(job.position);
        console.log("attachmentPath", attachmentPath);

        // const attachments = attachmentPath && fs.existsSync(attachmentPath) ? [{ filename: path.basename(attachmentPath), path: attachmentPath }] : [];

        const attachments = attachmentPath ? [{ filename: attachmentPath.split("/").pop(), path: attachmentPath }] : [];

        const mailOptions: any = {
            from: `${user.name} <${user.email}>`,
            replyTo: user.email,
            to: job.email,
            subject: sub,
            html: message,
            attachments,
            priority: "high", // Marks the email as high priority
            headers: {
                "X-Priority": "1", // Sets highest priority (1 = highest, 5 = lowest)
                "X-MSMail-Priority": "High", // For Outlook & Microsoft email clients
                "Importance": "high" // Additional priority indicator
            }
        };

        const result = await transporter.sendMail(mailOptions);

        return result !== null;
    } catch (error) {
        logger.error(error);
        return false;
    }
}

/*
** Common function get where condition for filtering
*/
export async function getFilterCondition(request: any): Promise<any> {
    let wherecondition: any = {};

    if (request.search !== undefined && request.search !== null && request.search !== '') {
        wherecondition.$or = [
            { name: { $regex: request.search, $options: 'i' } },
            { email: { $regex: request.search, $options: 'i' } },
            { description: { $regex: request.search, $options: 'i' } },
            { address: { $regex: request.search, $options: 'i' } },
            { title: { $regex: request.search, $options: 'i' } },
            { url: { $regex: request.search, $options: 'i' } },
            { position: { $regex: request.search, $options: 'i' } },
            { company_name: { $regex: request.search, $options: 'i' } },
            { location: { $regex: request.search, $options: 'i' } },
        ];
    }

    if (request.start_date !== undefined && request.start_date !== '' && request.start_date !== null) {
        const formattedStartDate = moment(request.start_date).startOf('day').toDate();
        wherecondition.created_at = { $gte: formattedStartDate };
    }

    if (request.end_date !== undefined && request.end_date !== '' && request.end_date !== null) {
        const formattedEndDate = moment(request.end_date).endOf('day').toDate();
        if (wherecondition.created_at) {
            wherecondition.created_at.$lte = formattedEndDate;
        } else {
            wherecondition.created_at = { $lte: formattedEndDate };
        }
    }

    if (request.is_active !== undefined && request.is_active !== null) {
        wherecondition.is_active = request.is_active;
    }

    if (request.login_status !== undefined && request.login_status !== null) {
        wherecondition.login_status = request.login_status;
    }

    return wherecondition;
}

/*
** Function for check unique field for admin
*/
// export async function checkUniqueFields(Schema: any, user_id: string, request: any): Promise<{ code: number; message: object; unique: boolean }> {
//     try {
//         const emailResult = await checkUniqueEmail(Schema, user_id, request);
//         if (emailResult.unique === false) {
//             return emailResult;
//         } else {
//             const phoneResult = await checkUniquePhone(Schema, user_id, request);
//             return phoneResult;
//         }
//     } catch (error) {
//         logger.error(error);
//         return { code: CODE.ERROR_CODE, message: { keyword: 'rest_keywords_somethingwrong_check_uniquefields', components: {} }, unique: false };
//     }
// }

/*
** Function to check email uniqueness for admin
*/
// export async function checkUniqueEmail(Schema: any, user_id: string, request: any): Promise<{ code: number; message: object; unique: boolean }> {
//     try {
//         if (request.email !== undefined && request.email !== '') {
//             const query: FilterQuery<Document> = { email: request.email, is_deleted: 0 };

//             if (user_id !== undefined && user_id !== '' && user_id) {
//                 query._id = { $ne: user_id };
//             }

//             const adminprofile = await Schema.findOne(query);

//             return adminprofile !== null
//                 ? { code: CODE.ERROR_CODE, message: { keyword: 'rest_keywords_duplicate_email', components: {} }, unique: false }
//                 : { code: CODE.SUCCESS_CODE, message: { keyword: 'rest_keywords_success', components: {} }, unique: true };
//         } else {
//             return { code: CODE.SUCCESS_CODE, message: { keyword: 'rest_keywords_success', components: {} }, unique: true };
//         }
//     } catch (error) {
//         logger.error(error);
//         return { code: CODE.ERROR_CODE, message: { keyword: 'rest_keywords_failed_to_check_duplicate_email', components: {} }, unique: false };
//     }
// }

/*
** Function to check phone uniqueness
*/
// export async function checkUniquePhone(Schema: any, user_id: string, request: any): Promise<{ code: number; message: object; unique: boolean }> {
//     try {
//         if (request.country_code !== undefined && request.country_code !== '' && request.phone !== undefined && request.phone !== '') {
//             const query: FilterQuery<Document> = { phone: request.phone, is_deleted: 0 };

//             if (user_id !== undefined && user_id !== '' && user_id) {
//                 query._id = { $ne: user_id };
//             }

//             const adminprofile = await Schema.findOne(query);

//             return adminprofile !== null
//                 ? { code: CODE.ERROR_CODE, message: { keyword: 'rest_keywords_duplicate_phonenumber', components: {} }, unique: false }
//                 : { code: CODE.SUCCESS_CODE, message: { keyword: 'rest_keywords_success', components: {} }, unique: true };
//         } else {
//             return { code: CODE.SUCCESS_CODE, message: { keyword: 'rest_keywords_success', components: {} }, unique: true };
//         }
//     } catch (error) {
//         logger.error(error);
//         return { code: CODE.ERROR_CODE, message: { keyword: 'rest_keywords_failed_to_check_duplicate_phonenumber', components: {} }, unique: false };
//     }
// }

export function calculateRewardPoints(fuel_quantity: number): number {
    const pointsPerLitre = 15; // 15 points per litre of fuel
    return parseFloat((fuel_quantity * pointsPerLitre).toFixed(2));
}

export async function sendWhatsAppMessage(to: string, contentSid: string, contentVariables: object ): Promise<boolean> {
    // const contentVariables = JSON.stringify(variables);

    try {
        const message = await client.messages.create({
            from: fromNumber,
            to: `whatsapp:${to}`,
            // body: body,
            // contentSid: "HXb4e6b204b2defe2c926e37c2122ebd7f",  // Your template SID
            contentVariables: JSON.stringify(contentVariables), // Example: {"1":"John","2":"Your order is ready"}
            contentSid,
            // contentVariables,
        });
        console.log('Message SID:', message);
        return true;
    } catch (error) {
        logger.error(error);
        console.log('Error sending WhatsApp message:', error);

        return false;
    }

    // client.messages
    //     .create({
    //         from: fromNumber,
    //         to: `whatsapp:${to}`,
    //         contentSid: contentSid,
    //         contentVariables: contentVariables,
    //     })
    //     .then((message) => console.log('Message SID:', message.sid))
    //     .catch((error) => console.error('Error sending message:', error));
}